"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { normalizePhone, useAuth } from "@/lib/auth-context";
import { safeNext } from "@/lib/safe-next";
import AuthShell from "@/components/AuthShell";
import PasswordInput from "@/components/PasswordInput";

function validate(f) {
  const e = {};
  if (f.name.trim().length < 2) e.name = "Please enter your full name";
  if (!/^[6-9]\d{9}$/.test(normalizePhone(f.phone))) e.phone = "Enter a valid 10-digit mobile number";
  if (f.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) e.email = "Enter a valid email";
  if (f.password.length < 6) e.password = "Password must be at least 6 characters";
  if (f.confirm !== f.password) e.confirm = "Passwords don't match";
  return e;
}

function Field({ label, error, children }) {
  return (
    <label className="block">
      <span className="block text-xs font-semibold uppercase tracking-wider text-white/50 mb-1.5">{label}</span>
      {children}
      {error && <span className="block text-xs text-red-400 mt-1">{error}</span>}
    </label>
  );
}

function SignupForm() {
  const { signup, isLoggedIn, isLoaded } = useAuth();
  const router = useRouter();
  const next = safeNext(useSearchParams().get("next"));
  const [form, setForm] = useState({ name: "", phone: "", email: "", password: "", confirm: "" });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (isLoaded && isLoggedIn) router.replace(next);
  }, [isLoaded, isLoggedIn, next, router]);

  const set = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    if (errors[k]) setErrors((x) => ({ ...x, [k]: undefined }));
  };

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    const errs = validate(form);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setBusy(true);
    try {
      await signup(form);
      router.replace(next);
    } catch (err) {
      if (err.fields && Object.keys(err.fields).length) setErrors(err.fields);
      setError(err.message || "Sign up failed. Please try again.");
      setBusy(false);
    }
  }

  return (
    <AuthShell
      title="Create account"
      subtitle="Takes 30 seconds. Track orders and check out faster."
      footer={
        <>
          Already have an account?{" "}
          <Link href={`/login?next=${encodeURIComponent(next)}`} className="text-brand-red font-semibold hover:underline">
            Log in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <Field label="Full name *" error={errors.name}>
          <input className="input" value={form.name} onChange={set("name")} autoComplete="name" placeholder="Rahul Sharma" />
        </Field>
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Mobile number *" error={errors.phone}>
            <input className="input" value={form.phone} onChange={set("phone")} type="tel" inputMode="numeric" autoComplete="tel" placeholder="98765 43210" />
          </Field>
          <Field label="Email (optional — for order emails and password reset)" error={errors.email}>
            <input className="input" value={form.email} onChange={set("email")} type="email" autoComplete="email" placeholder="you@email.com" />
          </Field>
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Password *" error={errors.password}>
            <PasswordInput value={form.password} onChange={set("password")} autoComplete="new-password" placeholder="Min 6 characters" />
          </Field>
          <Field label="Confirm password *" error={errors.confirm}>
            <PasswordInput value={form.confirm} onChange={set("confirm")} autoComplete="new-password" placeholder="Re-enter password" />
          </Field>
        </div>

        {error && <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/30 rounded-lg px-3 py-2">{error}</p>}

        <button type="submit" disabled={busy} className="btn-primary w-full text-base disabled:opacity-60">
          {busy ? "Creating account…" : "Sign Up"}
        </button>
      </form>
    </AuthShell>
  );
}

export default function SignupPage() {
  return (
    <Suspense fallback={<div className="container-page py-24 text-center text-white/50">Loading…</div>}>
      <SignupForm />
    </Suspense>
  );
}
