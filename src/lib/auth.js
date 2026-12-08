import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut,
  updateProfile,
  GoogleAuthProvider,
  signInWithPopup,
  EmailAuthProvider,
  getAuth,
  linkWithCredential,
  signInWithPhoneNumber,
  updateCurrentUser,
} from "firebase/auth";
import { doc, runTransaction, serverTimestamp } from "firebase/firestore";
import { auth, db, legacyGuestApp } from "./firebase";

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

export async function sendPhoneCode(number, verifier) {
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
