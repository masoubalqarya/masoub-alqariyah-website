import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut,
  updateProfile,
  GoogleAuthProvider,
  OAuthProvider,
  signInWithPopup,
  reauthenticateWithPopup,
  revokeAccessToken,
  EmailAuthProvider,
  getAuth,
  linkWithCredential,
  signInWithPhoneNumber,
  linkWithPhoneNumber,
  updateCurrentUser,
} from "firebase/auth";
import { doc, runTransaction, serverTimestamp } from "firebase/firestore";
import { getFunctions, httpsCallable } from "firebase/functions";
import app, { auth, db, legacyGuestApp } from "./firebase";

export async function saveCustomer(user) {
  if (!user?.uid || user.isAnonymous) return;
  const customerRef = doc(db, "customers", user.uid);
  await runTransaction(db, async (transaction) => {
    const existing = (await transaction.get(customerRef)).data();
    transaction.set(customerRef, {
      uid: user.uid,
      email: user.email || existing?.email || null,
      displayName: user.displayName || existing?.displayName || null,
      photoURL: user.photoURL || existing?.photoURL || null,
      createdAt: existing?.createdAt ?? serverTimestamp(),
    }, { merge: true });
  });
}

export async function legacyGuestAuth() {
  const legacy = getAuth(legacyGuestApp());
  await legacy.authStateReady();
  return legacy;
}

async function preserveGuestSession() {
  await auth.authStateReady();
  const user = auth.currentUser;
  if (user?.isAnonymous) {
    const legacy = await legacyGuestAuth();
    if (legacy.currentUser?.uid !== user.uid) await updateCurrentUser(legacy, user);
  }
}

export async function signInWithEmail(email, password) {
  await preserveGuestSession();
  const userCredential = await signInWithEmailAndPassword(auth, email, password);
  return userCredential.user;
}

export async function signUpWithEmail(email, password, displayName) {
  await preserveGuestSession();
  const userCredential = await createUserWithEmailAndPassword(
    auth,
    email,
    password,
  );
  if (displayName) {
    await updateProfile(userCredential.user, { displayName });
  }
  await saveCustomer(userCredential.user);
  return userCredential.user;
}

export async function signInWithGoogle() {
  // Keep popup creation in the click handler; wait for preservation before
  // calling it only when there is a legacy guest session to save.
  if (auth.currentUser?.isAnonymous) await preserveGuestSession();
  const provider = new GoogleAuthProvider();
  const userCredential = await signInWithPopup(auth, provider);
  try { await saveCustomer(userCredential.user); } catch { /* The signed-in account can still order. */ }
  return userCredential.user;
}

function appleProvider() {
  const provider = new OAuthProvider("apple.com");
  provider.addScope("email");
  provider.addScope("name");
  return provider;
}

export async function signInWithApple() {
  if (auth.currentUser?.isAnonymous) await preserveGuestSession();
  const { user } = await signInWithPopup(auth, appleProvider());
  void saveCustomer(user).catch(() => {});
  return user;
}

export async function deleteSignedInCustomer(uid) {
  const user = auth.currentUser;
  if (!user || user.isAnonymous || user.uid !== uid) throw new Error("No signed-in customer");
  const call = httpsCallable(getFunctions(app, "europe-west1"), "deleteCustomerProfile", { timeout: 300000 });
  if (user.providerData.some(({ providerId }) => providerId === "apple.com")) {
    const result = await reauthenticateWithPopup(user, appleProvider());
    const accessToken = OAuthProvider.credentialFromResult(result)?.accessToken;
    if (!accessToken) throw new Error("Apple did not return an authorization token");
    await user.getIdToken(true);
    await call({ confirmed: true, checkOnly: true });
    await revokeAccessToken(auth, accessToken);
  }
  if (auth.currentUser?.uid !== uid) throw new Error("The active account changed");
  const result = await call({ confirmed: true });
  if (result.data?.deleted !== true) throw new Error("Could not verify account deletion");
  await signOut().catch(() => {});
}

export async function sendPhoneCode(number, verifier, linkUid) {
  if (linkUid) {
    const current = auth.currentUser;
    if (current?.uid !== linkUid || current.isAnonymous || current.phoneNumber) throw new Error("Session changed");
    const confirmation = await linkWithPhoneNumber(current, number, verifier);
    return async code => {
      if (auth.currentUser?.uid !== linkUid) throw new Error("Session changed");
      const { user } = await confirmation.confirm(code);
      await user.getIdToken(true);
      return user;
    };
  }
  await preserveGuestSession();
  const confirmation = await signInWithPhoneNumber(auth, number, verifier);
  return async (code) => {
    const { user } = await confirmation.confirm(code);
    // The optional profile isn't a prerequisite for placing the order.
    void saveCustomer(user).catch(() => {});
    return user;
  };
}

export async function addEmailPassword(email, password) {
  const user = auth.currentUser;
  if (!user?.phoneNumber || user.email) throw new Error("Phone-only account required");
  const linked = await linkWithCredential(user, EmailAuthProvider.credential(email, password));
  try { await saveCustomer(linked.user); } catch { /* Credentials were already linked. */ }
  return linked.user;
}

export async function signOut() {
  await firebaseSignOut(await legacyGuestAuth());
  await firebaseSignOut(auth);
}

export function mapAuthError(code) {
  switch (code) {
    case "auth/invalid-email":
      return "invalidEmail";
    case "auth/user-not-found":
    case "auth/wrong-password":
    case "auth/invalid-credential":
      return "invalidCredentials";
    case "auth/email-already-in-use":
    case "auth/credential-already-in-use":
      return "emailInUse";
    case "auth/weak-password":
      return "weakPassword";
    default:
      return "authError";
  }
}
