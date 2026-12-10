"use client";

import Link from "next/link";
import { useState, useRef } from "react";
import PhoneVerification from "@/components/PhoneVerification";
import { useAuth } from "@/hooks/useAuth";
import { useCart } from "@/hooks/useCart";
import { deleteSignedInCustomer, signInWithApple } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { LAST_ORDER_KEY, SAVED_CAR_KEY } from "@/lib/utils";

export default function DeleteAccountPage() {
  const { t } = useI18n();
  const { user, loading, isFullAccount } = useAuth();
  const { clearCart } = useCart();
  const [confirmedUid, setConfirmedUid] = useState(null);
  const [busy, setBusy] = useState(false);
  const [complete, setComplete] = useState(false);
  const [error, setError] = useState("");
  const lock = useRef(false);
  const confirmed = !!user && confirmedUid === user.uid;

  async function act(action) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setError("");
    try {
      await action();
    } catch (failure) {
      const reason = failure?.details?.reason;
      if (failure?.code !== "auth/popup-closed-by-user") {
        setError(reason === "active-orders" ? "deleteAccountActiveOrder" :
          reason === "recent-sign-in-required" ? "deleteAccountSignInAgain" :
          isFullAccount ? "deleteAccountFailed" : "authError");
      }
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  function submit(event) {
    event.preventDefault();
    if (!confirmed || !user) return;
    return act(async () => {
      await deleteSignedInCustomer(user.uid);
      setComplete(true);
      clearCart();
      try {
        for (const key of [LAST_ORDER_KEY, SAVED_CAR_KEY, `pending-order-v1:${user.uid}`]) localStorage.removeItem(key);
      } catch { /* The account is already deleted. */ }
    });
  }

  return (
    <div className="mx-auto max-w-lg space-y-5 px-4 py-12">
      <h1 className="display text-3xl font-bold text-primary-dark">{t.deleteAccountTitle}</h1>
      {complete ? <p role="status">{t.deleteAccountSuccess}</p> : loading ? <p>{t.loading}</p> : !isFullAccount ? (
        <>
          <p className="text-sm text-muted-foreground">{t.deleteAccountVerify}</p>
          <fieldset disabled={busy} className="space-y-3">
            <PhoneVerification allowAlternative />
            <button type="button" onClick={() => act(signInWithApple)}
              className="min-h-11 w-full rounded-full bg-black px-5 py-3 text-sm font-bold text-white disabled:opacity-60">
              {t.signInWithApple}
            </button>
          </fieldset>
        </>
      ) : (
        <form onSubmit={submit} className="clay-panel space-y-5 rounded-3xl p-6">
          <p className="text-sm font-semibold"><bdi>{user.email || user.phoneNumber || user.displayName}</bdi></p>
          <p className="text-sm leading-relaxed">{t.deleteAccountWarning}</p>
          <label className="flex items-start gap-3 text-sm">
            <input type="checkbox" checked={confirmed} onChange={(event) => setConfirmedUid(event.target.checked ? user.uid : null)} disabled={busy} required />
            {t.deleteAccountConfirm}
          </label>
          <button type="submit" disabled={!confirmed || busy}
            className="min-h-11 w-full rounded-full bg-destructive px-5 py-3 text-sm font-bold text-white disabled:opacity-60">
            {busy ? t.deletingAccount : t.deleteAccountTitle}
          </button>
        </form>
      )}
      {!!error && <p role="alert" className="text-sm font-semibold text-destructive">{t[error]}</p>}
      {!busy && <Link href={complete ? "/menu" : "/account"} className="inline-flex min-h-11 items-center text-sm font-bold text-primary">
        {complete ? t.backToMenu : t.navAccount}
      </Link>}
    </div>
  );
}
