import {
  collection,
  doc,
  onSnapshot,
  query,
  where,
  orderBy,
  getDocs,
  getFirestore,
} from "firebase/firestore";
import { getFunctions, httpsCallable } from "firebase/functions";
import app, { db, auth } from "./firebase";
import { legacyGuestAuth } from "./auth";
import { fulfillmentFields } from "./fulfillment";
import { recoverGuestSubmission, submitOrderOnce } from "./order-submission";

export function getCampaignStatus(id) {
  return orderCallable("campaignStatus")({ id });
}

function orderCallable(name, firebaseApp = app) {
  const call = httpsCallable(getFunctions(firebaseApp, "europe-west1"), name, { timeout: 30000 });
  return async (data) => (await call(data)).data;
}

/**
 * Create a new order document in Firestore.
 * Payload matches mobile `src/firebase/orders.js`.
 *
 * @param {Object} orderData
 * @param {Array} cartItems
 * @returns {Promise<{id: string, orderNumber: string, orderDate: string, notes: string}>} Confirmed server order
 */
export async function createOrder(orderData, cartItems, reward = {}) {
  const fulfillment = fulfillmentFields(orderData);
  await auth.authStateReady();
  const user = auth.currentUser;
  const guest = user?.isAnonymous ? auth : await legacyGuestAuth();
  const prior = await recoverGuestSubmission({
    user: guest.currentUser,
    storage: localStorage,
    send: orderCallable("submitCustomerOrder", guest.app),
  });
  if (prior) return prior;
  if (!user || user.isAnonymous) {
    throw Object.assign(new Error("Sign in to place an order"), { details: { reason: "account-required" } });
  }
  if (!user.phoneNumber && !localStorage.getItem("pending-order-v1:" + user.uid)) {
    throw Object.assign(new Error("Verify mobile"), { details: { reason: "phone-required" } });
  }
  const orderDoc = {
    channel: "web",
    ...reward,
    ...fulfillment,
    notes: (orderData.notes ?? "").trim(),
    paymentMethod: orderData.paymentMethod ?? "cash",
    cashAmount: orderData.paymentMethod === "cardOnDelivery" ? 0 : orderData.cashAmount ?? 0,
    changeAmount: orderData.paymentMethod === "cardOnDelivery" ? 0 : orderData.changeAmount ?? 0,
    needsChange: orderData.paymentMethod === "cardOnDelivery" ? false : orderData.needsChange ?? true,
    restaurantId: orderData.restaurantId ?? null,
    restaurantName: orderData.restaurantName ?? "",
    estimatedTime: orderData.estimatedTime ?? 15,
    items: cartItems.map((item) => ({
      itemId: item.id ?? null,
      nameEn: item.nameEn ?? item.name ?? "",
      nameAr: item.nameAr ?? item.name ?? "",
      price: item.price ?? 0,
      quantity: item.quantity ?? 1,
      notes: item.notes || "",
      ...(item.selectedSize && { selectedSize: item.selectedSize }),
      ...(item.selectedCookingOption && {
        selectedCookingOption: item.selectedCookingOption,
      }),
      ...(item.selectedExtras?.length > 0 && {
        selectedExtras: item.selectedExtras,
      }),
      ...(item.offerGroupId && {
        offerGroupId: item.offerGroupId,
        offerId: item.offerId ?? null,
        offerQty: item.offerQty,
        offerLineIndex: item.offerLineIndex,
        offerTitleEn: item.offerTitleEn ?? "",
        offerTitleAr: item.offerTitleAr ?? "",
      }),
      subtotal: item.price * item.quantity,
    })),
    total: cartItems.reduce((sum, i) => sum + i.price * i.quantity, 0),
  };

  return submitOrderOnce({
    userId: user.uid,
    payload: orderDoc,
    storage: localStorage,
    createRequestId: () => doc(collection(db, "orders")).id,
    send: orderCallable("submitCustomerOrder"),
  });
}

export function subscribeToOrder(docId, callback, onError) {
  let closed = false;
  let unsubscribe;
  function subscribe(database, acceptLegacy) {
    if (closed) return;
    unsubscribe = onSnapshot(doc(database, "orders", docId), (snapshot) => {
      callback(snapshot.exists() ? { id: snapshot.id, ...snapshot.data() } : null);
    }, async (error) => {
      if (acceptLegacy && error.code === "permission-denied") {
        try {
          const legacy = await legacyGuestAuth();
          if (legacy.currentUser?.isAnonymous) {
            subscribe(getFirestore(legacy.app), false);
            return;
          }
        } catch { /* Report the original permission error. */ }
      }
      if (!closed) onError?.(error);
    });
  }
  void auth.authStateReady().then(() => subscribe(db, true));
  return () => {
    closed = true;
    unsubscribe?.();
  };
}

export async function fetchUserOrders() {
  const uid = auth.currentUser?.uid;
  if (!uid) return [];

  const q = query(
    collection(db, "orders"),
    where("userId", "==", uid),
    orderBy("createdAt", "desc"),
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function changeExistingOrder(order, operation, patch, reason = "", requestId) {
  const legacy = await legacyGuestAuth();
  const firebaseApp = legacy.currentUser?.isAnonymous && legacy.currentUser.uid === order.userId ? legacy.app : app;
  return orderCallable("changeCustomerOrder", firebaseApp)({ orderId: order.id, expectedRevision: order.revision || 0, operation, patch: patch || {}, reason, requestId });
}
