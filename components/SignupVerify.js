"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth-context";

// Second step of sign up: enter the 6-digit code sent to the email.
export default function SignupVerify({ pending, onVerified, onRestart }) {
  const { verifySignup, resendSignupCode } = useAuth();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [sending, setSending] = useState(false);
  const [resendAt, setResendAt] = useState(pending.resendAt || 0);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const wait = Math.max(0, Math.ceil((resendAt - now) / 1000));

  function fail(err) {
    if (err.data?.restart) return onRestart(err.message);
    setError(err.message || "Something went wrong. Please try again.");
  }

  async function submit(e) {
    e.preventDefault();
    setError("");
    setNote("");
    if (code.length !== 6) return setError("Enter the 6-digit code from the email.");
    setBusy(true);
    try {
      await verifySignup({ signupId: pending.signupId, code });
      onVerified();
    } catch (err) {
      fail(err);
      setBusy(false);
    }
  }

  async function resend() {
    setError("");
    setNote("");
    setSending(true);
    try {
      const r = await resendSignupCode(pending.signupId);
      setResendAt(Date.now() + r.resendAfter * 1000);
      setCode("");
      setNote("New code sent. The old one no longer works.");
    } catch (err) {
      fail(err);
    } finally {
      setSending(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <label className="block">
        <span className="block text-xs font-semibold uppercase tracking-wider text-white/50 mb-1.5">6-digit code</span>
        <input
          className="input text-center font-mono text-2xl tracking-[0.4em]"
          value={code}
          onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
          inputMode="numeric"
          autoComplete="one-time-code"
          placeholder="••••••"
          autoFocus
        />
      </label>
      {error && <p role="alert" className="text-sm text-red-400 bg-red-500/10 border border-red-500/30 rounded-lg px-3 py-2">{error}</p>}
      {note && <p className="text-sm text-emerald-400">{note}</p>}
      <button type="submit" disabled={busy} className="btn-primary w-full text-base disabled:opacity-60">
        {busy ? "Checking…" : "Verify & create account"}
      </button>
      <p className="text-center text-xs text-white/50">
        No email? Check your spam folder, or{" "}
        {wait > 0 ? (
          <span>send it again in {wait}s</span>
        ) : (
          <button type="button" onClick={resend} disabled={sending} className="text-brand-red font-semibold hover:underline">
            {sending ? "sending…" : "send it again"}
          </button>
        )}
        .
      </p>
      <button type="button" onClick={() => onRestart("")} className="block mx-auto text-xs text-white/60 underline hover:text-white">
        Wrong email? Change details
      </button>
    </form>
  );
}
