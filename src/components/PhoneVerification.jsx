"use client";

import { useEffect, useRef, useState } from "react";
import { RecaptchaVerifier } from "firebase/auth";
import { Smartphone } from "lucide-react";
import { auth } from "@/lib/firebase";
import { mapAuthError, sendPhoneCode, signInWithEmail, signInWithGoogle } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { asciiDigits, normalizePhone, phoneErrorKey, resendWaitSeconds } from "@/lib/phone-auth";

const field = "w-full rounded-2xl border border-border bg-card px-4 py-3 text-start outline-none focus:ring-2 focus:ring-primary";
const primary = "w-full rounded-full bg-primary px-5 py-3 text-sm font-bold text-primary-foreground disabled:opacity-60";
const link = "min-h-10 text-sm font-semibold text-primary underline-offset-4 hover:underline disabled:text-muted-foreground";

export default function PhoneVerification({ checkout = false, linkUid, allowAlternative = checkout && !linkUid, onVerified, onClose }) {
  const { t } = useI18n();
  const [phone, setPhone] = useState("");
  const [destination, setDestination] = useState("");
  const [code, setCode] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [alternative, setAlternative] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [seconds, setSeconds] = useState(0);
  const confirm = useRef(null);
  const input = useRef(null);
  const captcha = useRef(null);
  const resendAt = useRef(0);
  const lock = useRef(false);
  const coolingDown = seconds > 0;

  useEffect(() => {
    if (checkout || destination) input.current?.focus();
  }, [checkout, destination, alternative]);

  useEffect(() => {
    if (!coolingDown) return;
    const timer = setInterval(() => setSeconds(Math.max(0, Math.ceil((resendAt.current - Date.now()) / 1000))), 1000);
    return () => clearInterval(timer);
  }, [coolingDown]);

  async function run(action, getError = phoneErrorKey) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setError("");
    try {
      await action();
    } catch (failure) {
      setError(getError(failure));
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  function send() {
    const number = destination || normalizePhone(phone);
    if (!number) {
      setError("invalidPhone");
      return;
    }
    if (Date.now() < resendAt.current) return;
    void run(async () => {
      auth.languageCode = "ar";
      const verifier = new RecaptchaVerifier(auth, captcha.current, { size: "invisible" });
      try {
        confirm.current = await sendPhoneCode(number, verifier, linkUid);
      } finally {
        verifier.clear();
      }
      resendAt.current = Date.now() + resendWaitSeconds * 1000;
      setSeconds(resendWaitSeconds);
      setDestination(number);
      setCode("");
    });
  }

  function submit(event) {
    event.preventDefault();
    if (alternative) return run(async () => {
      await signInWithEmail(email.trim(), password);
      await onVerified?.();
    }, (failure) => mapAuthError(failure?.code));
    if (!destination) return send();
    if (code.length !== 6) return;
    return run(async () => {
      await confirm.current(code);
      await onVerified?.();
    });
  }

  function changeNumber() {
    setDestination("");
    setCode("");
    setError("");
    confirm.current = null;
  }

  const waitLabel = <>{t.resendIn} <bdi>0:{String(seconds).padStart(2, "0")}</bdi></>;
  return (
    <section className="clay-panel rounded-3xl p-5 sm:p-7" aria-label={t.phoneTitle}>
      <div className="mb-4 grid h-10 w-10 place-items-center rounded-2xl bg-secondary text-primary">
        <Smartphone aria-hidden size={20} />
      </div>
      <h2 className="display text-2xl font-bold text-primary-dark">
        {alternative ? t.alternativeSignIn : destination ? t.smsCodeTitle : checkout ? t.phoneCheckoutTitle : t.phoneTitle}
      </h2>
      <form onSubmit={submit} className="mt-3 space-y-3">
        {alternative ? (
          <>
            <input ref={input} className={field} type="email" autoComplete="email" aria-label={t.emailPlaceholder}
              placeholder={t.emailPlaceholder} dir="ltr" value={email} onChange={(event) => setEmail(event.target.value)} required disabled={busy} />
            <input className={field} type="password" autoComplete="current-password" aria-label={t.passwordPlaceholder}
              placeholder={t.passwordPlaceholder} dir="ltr" value={password} onChange={(event) => setPassword(event.target.value)} required disabled={busy} />
            <button type="submit" className={primary} disabled={busy}>{busy ? t.smsBusy : checkout ? t.signedInContinueOrder : t.signIn}</button>
            <button type="button" className={link} disabled={busy} onClick={() => run(async () => {
              await signInWithGoogle();
              await onVerified?.();
            }, (failure) => mapAuthError(failure?.code))}>{t.signInWithGoogle}</button>
            <button type="button" className={`${link} block`} disabled={busy} onClick={() => { setAlternative(false); setError(""); }}>{t.usePhoneInstead}</button>
          </>
        ) : destination ? (
          <>
            <p className="text-sm text-muted-foreground">{t.smsSentTo} <bdi>{destination}</bdi></p>
            <label className="block text-sm font-semibold">
              <span className="mb-1 block">{t.smsCodeLabel}</span>
              <input key="code" ref={input} className={`${field} font-mono text-xl tracking-[.38em]`} dir="ltr"
                inputMode="numeric" autoComplete="one-time-code" placeholder="000000" value={code}
                onChange={(event) => setCode(asciiDigits(event.target.value).replace(/\D/g, "").slice(0, 6))} disabled={busy} />
            </label>
            <button className={primary} type="submit" disabled={busy || code.length !== 6}>
              {busy ? t.smsBusy : checkout ? t.verifyAndOrder : t.verifyCode}
            </button>
            <div className="flex flex-wrap justify-between gap-2">
              <button type="button" className={link} disabled={busy} onClick={changeNumber}>{t.editPhone}</button>
              <button type="button" className={link} disabled={busy || coolingDown} onClick={send}>{coolingDown ? waitLabel : t.resendCode}</button>
            </div>
          </>
        ) : (
          <>
            <p className="text-sm text-muted-foreground">{linkUid ? t.linkCheckout : t.phoneHint}</p>
            <label className="block text-sm font-semibold">
              <span className="mb-1 block">{t.phoneNumberLabel}</span>
              <input key="phone" ref={input} className={field} dir="ltr" type="tel" autoComplete="tel"
                placeholder={t.phoneNumberExample} disabled={busy} value={phone} onChange={(event) => setPhone(event.target.value)} />
            </label>
            <button className={primary} type="submit" disabled={busy || coolingDown || !phone.trim()}>{busy ? t.smsBusy : t.sendCode}</button>
            <p className="text-xs text-muted-foreground">{t.smsPrivacyNote}</p>
            {coolingDown && <p className="text-sm text-muted-foreground">{waitLabel}</p>}
            {allowAlternative && <button type="button" className={link} disabled={busy} onClick={() => { setAlternative(true); setError(""); }}>{t.alternativeSignIn}</button>}
          </>
        )}
        {!!error && <p role="alert" className="text-sm font-semibold text-destructive">{t[error]}</p>}
      </form>
      <div ref={captcha} />
      {onClose && <button type="button" className={link} disabled={busy} onClick={onClose}>{t.back}</button>}
    </section>
  );
}
