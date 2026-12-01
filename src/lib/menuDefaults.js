import { sizePrice } from "./offer-pricing.js";

/** True when the customer must open the item screen (size and/or cooking). */
export function itemHasCustomOptions(item) {
  return (
    (item?.availableSizes?.length ?? 0) > 0 ||
    (item?.cookingOptions?.length ?? 0) > 0
  );
}

/** Cheapest valid attached size by full price, not catalog order. */
export function cheapestSizeId(item, sizeOptions = []) {
  const ids = item?.availableSizes || [];
  if (!ids.length) return null;
  let bestId = null;
  let bestAdd = Infinity;
  ids.forEach((id) => {
    const size = sizeOptions.find((entry) => entry.id === id);
    const add = size ? sizePrice(item, size) : NaN;
    if (add < bestAdd) {
      bestAdd = add;
      bestId = id;
    }
  });
  return bestId;
}

export function defaultCookingOption(item) {
  const opts = item?.cookingOptions || [];
  if (!opts.length) return null;
  return opts.find((o) => o.isDefault) || opts[0];
}

export function defaultSizeOption(item, sizeOptions = []) {
  const id = cheapestSizeId(item, sizeOptions);
  if (!id) return null;
  return sizeOptions.find((sz) => sz.id === id) || null;
}

export function optionSummary(item, isAr) {
  const parts = [];
  if (item?.selectedSize) {
    parts.push(isAr ? item.selectedSize.nameAr : item.selectedSize.nameEn);
  }
  if (item?.selectedCookingOption) {
    parts.push(
      isAr
        ? item.selectedCookingOption.nameAr
        : item.selectedCookingOption.nameEn,
    );
  }
  (item?.selectedExtras || []).forEach((ext) => {
    parts.push(isAr ? ext.nameAr : ext.nameEn);
  });
  return parts.filter(Boolean).join(" · ");
}

export function docWithId(d) {
  const data = d.data() || {};
  return { ...data, id: data.id || d.id };
}
