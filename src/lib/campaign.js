import { useEffect, useRef, useState } from "react";

// A live sell-out, pause or expiry must not silently drop a previously
// displayed gift. Send its last revision so checkout can ask before proceeding.
export function useExpectedGift(gift, branch, subtotal) {
  const previous = useRef(null);
  const request = gift?.request;
  useEffect(() => {
    if (request?.rewardId) previous.current = { branch, subtotal, request };
  }, [branch, subtotal, request]);
  return () => {
    const last = previous.current;
    if (!last || last.branch !== branch || last.subtotal !== subtotal || request?.rewardId ||
        gift?.status === "claimed" || gift?.status === "saudi") return request;
    return last.request;
  };
}

export function availableCount(offer) {
  return offer.limit - offer.reserved - offer.redeemed - offer.wasted - offer.adjustment;
}

export function activeGift(offer, menuItems, sizes, now) {
  if (offer.pricingType !== "reward" || !offer.isActive || offer.archived ||
      now < offer.startsAt || now >= offer.endsAt) return false;
  const item = menuItems.find(product => product.id === offer.productId);
  if (!item || item.isActive === false || item.inStock === false || !item.category) return false;
  if (item.availableSizes?.length ? !item.availableSizes.includes(offer.sizeId) ||
      !sizes.some(size => size.id === offer.sizeId) : !!offer.sizeId) return false;
  return item.cookingOptions?.length ? item.cookingOptions.some(choice => choice.id === offer.cookingId) : !offer.cookingId;
}

// Firestore won't emit a snapshot simply because a start or end time passes.
export function useCampaignClock(offers) {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const boundary = offers.flatMap(offer => [offer.startsAt, offer.endsAt])
      .filter(time => time > now).sort((a, b) => a - b)[0];
    if (!boundary) return;
    const timer = setTimeout(() => setNow(Date.now()), Math.min(2147483000, Math.max(1, boundary - Date.now())));
    return () => clearTimeout(timer);
  }, [offers, now]);
  return now;
}

export function useGift(offers, items, sizes, restaurantId, subtotal, user, checkStatus, cart = []) {
  const now = useCampaignClock(offers);
  const candidates = offers.filter(offer => activeGift(offer, items, sizes, now) &&
    (!restaurantId || !offer.branches.length || offer.branches.includes(restaurantId)))
    .sort((a, b) => a.endsAt - b.endsAt || a.id.localeCompare(b.id));
  const regular = cart.reduce((sum, line) => line.offerGroupId ? sum : sum + Math.round(line.price * 100) * line.quantity, 0) / 100;
  const qualifying = entry => entry.includeBundles === false ? regular : subtotal;
  const offer = candidates.find(entry => availableCount(entry) > 0 && qualifying(entry) >= entry.minimum && qualifying(entry) > 0)
    || candidates.find(entry => availableCount(entry) > 0) || candidates[0];
  const id = offer?.id;
  const key = user?.phoneNumber && id ? [id, user.uid, user.phoneNumber, offer.revision,
    offer.reserved, offer.redeemed, offer.wasted].join(":") : "";
  const [result, setResult] = useState(null);
  useEffect(() => {
    if (!key) return;
    let current = true;
    checkStatus(id).then(response => {
      if (current) setResult({ key, reason: response.reason });
    }).catch(() => { if (current) setResult({ key, reason: "unknown" }); });
    return () => { current = false; };
  }, [id, key, checkStatus]);
  if (!offer) return null;
  const count = availableCount(offer);
  const product = items.find(item => item.id === offer.productId);
  const size = sizes.find(option => option.id === offer.sizeId);
  const paid = qualifying(offer);
  const missing = Math.max(0, offer.minimum - paid);
  const reason = key && result?.key === key ? result.reason : null;
  const status = reason === "claimed" || reason === "saudi" ? reason : count <= 0 ? "unavailable" :
    !paid && offer.includeBundles === false ? "regular" : missing > 0 ? "minimum" : !key ? "verify" : result?.key !== key || reason ? "checking" : "eligible";
  const request = count > 0 && !missing && paid > 0 && !["claimed", "saudi"].includes(status)
    ? { rewardId: id, rewardRevision: offer.revision } : {};
  return { offer, product, size, count, missing, status, request };
}
