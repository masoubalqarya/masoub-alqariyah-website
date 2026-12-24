"use client";

import { useEffect, useState } from "react";
import {
  collection,
  onSnapshot,
  query,
  where,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { activeGift, availableCount, useCampaignClock } from "@/lib/campaign";
import { offerPreview } from "@/lib/offer-pricing";
import { docWithId } from "@/lib/menuDefaults";

export function useMenu() {
  const [categories, setCategories] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [offers, setOffers] = useState([]);
  const [sizeOptions, setSizeOptions] = useState([]);
  const [extrasOptions, setExtrasOptions] = useState([]);
  const [allergiesOptions, setAllergiesOptions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribers = [
      onSnapshot(collection(db, "categories"), (snap) => {
        setCategories(snap.docs.map(docWithId));
      }),
      onSnapshot(collection(db, "menuItems"), (snap) => {
        setMenuItems(snap.docs.map(docWithId));
      }),
      onSnapshot(
        query(collection(db, "offers"), where("isActive", "==", true)),
        (snap) => {
          setOffers(snap.docs.map(docWithId).filter(offer => offer.web !== false));
        },
      ),
      onSnapshot(collection(db, "sizeOptions"), (snap) => {
        setSizeOptions(snap.docs.map(docWithId));
      }),
      onSnapshot(collection(db, "extrasOptions"), (snap) => {
        setExtrasOptions(snap.docs.map(docWithId));
      }),
      onSnapshot(collection(db, "allergiesOptions"), (snap) => {
        setAllergiesOptions(snap.docs.map(docWithId));
        setLoading(false);
      }),
    ];

    return () => unsubscribers.forEach((u) => u());
  }, []);

  const now = useCampaignClock(offers);
  const campaigns = offers.filter(offer => activeGift(offer, menuItems, sizeOptions, now));
  return {
    campaigns,
    categories,
    menuItems,
    offers: offers.filter(offer => offer.pricingType !== "reward" ||
      (campaigns.includes(offer) && availableCount(offer) > 0))
      .map(offer => offer.pricingType === "reward" ? offer : { ...offer, ...offerPreview(offer, menuItems, sizeOptions) }),
    sizeOptions,
    extrasOptions,
    allergiesOptions,
    loading,
  };
}
