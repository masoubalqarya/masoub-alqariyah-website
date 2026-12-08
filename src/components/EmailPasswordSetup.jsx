"use client";

import { useRef, useState } from "react";
import { useI18n } from "@/lib/i18n";
import { addEmailPassword, mapAuthError } from "@/lib/auth";

export default function EmailPasswordSetup({ onLinked }) {
  const { t } = useI18n();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const field = "w-full rounded-2xl border border-border bg-card px-4 py-3 text-start outline-none focus:ring-2 focus:ring-primary";
  async function submit(event) {
    event.preventDefault();
    if (lock.current) return;
    const fields = new FormData(event.currentTarget);
    lock.current = true;
    setBusy(true);
    setError("");
    try {
      await addEmailPassword(String(fields.get("email")).trim(), String(fields.get("password")));
      onLinked();
    } catch (failure) {
      setError(mapAuthError(failure?.code));
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  return (
    <form id="email-password" onSubmit={submit} className="mt-6 space-y-3 border-t border-border pt-5 text-start">
      <h2 className="display text-lg font-bold">{t.addEmailPassword}</h2>
      <p className="text-sm text-muted-foreground">{t.emailPasswordHint}</p>
      <input className={field} name="email" type="email" dir="ltr" autoComplete="email" required
        placeholder={t.emailPlaceholder} aria-label={t.emailPlaceholder} />
      <input className={field} name="password" type="password" dir="ltr" autoComplete="new-password" required
        placeholder={t.passwordPlaceholder} aria-label={t.passwordPlaceholder} />
      {!!error && <p role="alert" className="text-sm text-destructive">{t[error]}</p>}
      <button disabled={busy} className="w-full rounded-full bg-primary px-5 py-3 text-sm font-bold text-primary-foreground disabled:opacity-60">
        {busy ? t.smsBusy : t.addEmailPassword}
      </button>
    </form>
  );
}
