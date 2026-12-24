"use client";

import { useI18n } from "@/lib/i18n";
import { useCart } from "@/hooks/useCart";
import { useAuth } from "@/hooks/useAuth";
import { useGift } from "@/lib/campaign";
import { getCampaignStatus } from "@/lib/orders";
import { formatSAR } from "@/lib/utils";

export function useCheckoutGift(menu, branch, total) {
  const { user } = useAuth();
  const { items } = useCart();
  return useGift(menu.campaigns, menu.menuItems, menu.sizeOptions, branch, total, user, getCampaignStatus, items);
}

export default function CampaignGift({ gift }) {
  const { t, locale } = useI18n();
  if (!gift) return null;
  const { product, size, status, count, missing } = gift;
  const name = locale === "ar" ? "nameAr" : "nameEn";
  return <section role="status" className="my-5 space-y-1 rounded-2xl border bg-secondary p-4">
    <h2 className="font-bold">{t.gift} · {product[name]} {size?.[name]} {status === "eligible" && formatSAR(0)}</h2>
    <p>{status === "verify" && !gift.offer.saudiOnly ? t.giftAnyPhone : t["gift" + status[0].toUpperCase() + status.slice(1)]} {status === "minimum" && formatSAR(missing)}</p>
    {count > 0 && <p>{t.giftLeft}: {count}</p>}
  </section>;
}
