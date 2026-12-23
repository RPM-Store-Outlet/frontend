"use client";

import Link from "next/link";
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { safeNext } from "@/lib/safe-next";
import AuthShell from "@/components/AuthShell";
import PasswordInput from "@/components/PasswordInput";
import { useStore } from "@/components/StoreProvider";

const label = "block text-xs font-semibold uppercase tracking-wider text-white/50 mb-1.5";

function ErrorText({ children }) {
  if (!children) return null;
  return <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/30 rounded-lg px-3 py-2">{children}</p>;
}

// Shown when the account has no email (or email isn't set up): the shop resets it by hand.
function AskTheShop({ identifier, settings, reason }) {
  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-white/10 bg-white/[0.04] p-4 text-sm text-white/70">
        {reason === "no-email"
          ? "There's no email saved on this account, so we can't send a code."
          : "We can't send emails right now."}{" "}
        Message the shop from your registered mobile number and we&apos;ll set a new password for you.
      </div>
      <a
        href={`https://wa.me/${settings.whatsapp}?text=${encodeURIComponent(
          `Hi ${settings.name || "RPM Sports Outlet"}, I forgot my website password. My registered mobile number is ${identifier}. Please reset it.`
        )}`}
        target="_blank"
        rel="noopener noreferrer"
        className="btn-primary w-full"
      >
        💬 Ask on WhatsApp
      </a>
      <p className="text-center text-xs text-white/40">
        Or call us at{" "}
        <a href={`tel:${String(settings.phone || "").replace(/\s/g, "")}`} className="underline">
          {settings.phone}
        </a>
        . Tip: add your email in My Account so you can reset it yourself next time.
      </p>
    </div>
  );
}

function ForgotForm() {
  const { requestPasswordReset, resetPassword } = useAuth();
  const { settings } = useStore();
  const router = useRouter();
  const params = useSearchParams();
  const next = safeNext(params.get("next"));

  const [step, setStep] = useState("ask"); // ask → code → (done) | shop
  const [identifier, setIdentifier] = useState(params.get("id") || "");
  const [sentTo, setSentTo] = useState("");
  const [reason, setReason] = useState("");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [resent, setResent] = useState(false);

  async function sendCode(e) {
    e?.preventDefault();
    setError("");
    if (identifier.trim().length < 3) return setError("Enter the mobile number or email you signed up with.");
    setBusy(true);
    try {
      const r = await requestPasswordReset(identifier.trim());
      if (r.sent) {
        setSentTo(r.email);
        setStep("code");
        if (e === undefined) setResent(true);
      } else {
        setReason(r.reason);
        setStep("shop");
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function submitCode(e) {
    e.preventDefault();
    setError("");
    if (!/^\d{6}$/.test(code.trim())) return setError("Enter the 6-digit code from the email.");
    if (password.length < 6) return setError("New password must be at least 6 characters.");
    if (password !== confirm) return setError("The two passwords don't match.");
    setBusy(true);
    try {
      await resetPassword({ identifier: identifier.trim(), code: code.trim(), password });
      router.replace(next);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <AuthShell
      title="Forgot password?"
      subtitle={
        step === "code"
          ? `We've emailed a 6-digit code to ${sentTo}.`
          : step === "shop"
          ? "We'll help you get back in."
          : "We'll email you a code to set a new password."
      }
      footer={
        <>
          Remembered it?{" "}
          <Link href={`/login?next=${encodeURIComponent(next)}`} className="text-brand-red font-semibold hover:underline">
            Back to log in
          </Link>
        </>
      }
    >
      {step === "ask" && (
        <form onSubmit={sendCode} noValidate className="space-y-4">
          <label className="block">
            <span className={label}>Mobile number or email</span>
            <input
              className="input"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              autoComplete="username"
              placeholder="98765 43210 or you@email.com"
              autoFocus
            />
          </label>
          <ErrorText>{error}</ErrorText>
          <button type="submit" disabled={busy} className="btn-primary w-full text-base disabled:opacity-60">
            {busy ? "Sending…" : "Email me a code"}
          </button>
        </form>
      )}

      {step === "code" && (
        <form onSubmit={submitCode} noValidate className="space-y-4">
          <label className="block">
            <span className={label}>6-digit code</span>
            <input
              className="input text-center font-mono text-2xl tracking-[0.5em]"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
              inputMode="numeric"
              autoComplete="one-time-code"
              placeholder="••••••"
              autoFocus
            />
          </label>
          <div>
            <span className={label}>New password</span>
            <PasswordInput value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Min 6 characters" autoComplete="new-password" />
          </div>
          <div>
            <span className={label}>New password again</span>
            <PasswordInput value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="Re-enter password" autoComplete="new-password" />
          </div>
          <ErrorText>{error}</ErrorText>
          <button type="submit" disabled={busy} className="btn-primary w-full text-base disabled:opacity-60">
            {busy ? "Saving…" : "Set new password & log in"}
          </button>
          <p className="text-center text-xs text-white/50">
            No email? Check spam, or{" "}
            <button type="button" onClick={() => sendCode()} disabled={busy} className="text-brand-red font-semibold hover:underline">
              send it again
            </button>
            {resent && " — sent (wait a minute between tries)."}
          </p>
        </form>
      )}

      {step === "shop" && <AskTheShop identifier={identifier.trim()} settings={settings} reason={reason} />}
    </AuthShell>
  );
}

export default function ForgotPasswordPage() {
  return (
    <Suspense fallback={<div className="container-page py-24 text-center text-white/50">Loading…</div>}>
      <ForgotForm />
    </Suspense>
  );
}
