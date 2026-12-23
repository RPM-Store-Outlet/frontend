"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { safeNext } from "@/lib/safe-next";
import AuthShell from "@/components/AuthShell";
import PasswordInput from "@/components/PasswordInput";

function LoginForm() {
  const { login, isLoggedIn, isLoaded } = useAuth();
  const router = useRouter();
  const params = useSearchParams();
  const next = safeNext(params.get("next"));
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (isLoaded && isLoggedIn) router.replace(next);
  }, [isLoaded, isLoggedIn, next, router]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    if (!identifier.trim() || !password) {
      setError("Please enter your mobile number / email and password.");
      return;
    }
    setBusy(true);
    try {
      await login({ identifier, password });
      router.replace(next);
    } catch (err) {
      setError(err.message || "Login failed. Please try again.");
      setBusy(false);
    }
  }

  return (
    <AuthShell
      title="Welcome back"
      subtitle={next === "/checkout" ? "Log in to place your order." : "Log in to your RPM Sports account."}
      footer={
        <>
          New here?{" "}
          <Link href={`/signup?next=${encodeURIComponent(next)}`} className="text-brand-red font-semibold hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <label className="block">
          <span className="block text-xs font-semibold uppercase tracking-wider text-white/50 mb-1.5">Mobile number or email</span>
          <input
            className="input"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            autoComplete="username"
            placeholder="98765 43210 or you@email.com"
          />
        </label>
        <div className="block">
          <span className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-white/50">Password</span>
            <Link
              href={`/forgot-password?next=${encodeURIComponent(next)}${identifier.trim() ? `&id=${encodeURIComponent(identifier.trim())}` : ""}`}
              className="text-xs font-semibold text-brand-red hover:underline"
            >
              Forgot password?
            </Link>
          </span>
          <PasswordInput value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>


        {error && <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/30 rounded-lg px-3 py-2">{error}</p>}

        <button type="submit" disabled={busy} className="btn-primary w-full text-base disabled:opacity-60">
          {busy ? "Logging in…" : "Log In"}
        </button>
      </form>
    </AuthShell>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="container-page py-24 text-center text-white/50">Loading…</div>}>
      <LoginForm />
    </Suspense>
  );
}
