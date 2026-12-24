"use client";

import { useState } from "react";
import PageHero from "@/components/PageHero";
import { useStore } from "@/components/StoreProvider";
import { api } from "@/lib/api";
import { mobileInput } from "@/lib/phone";

const FIELD_LABEL = "block text-xs font-semibold uppercase tracking-wider text-white/50 mb-2";
const EMPTY = { name: "", phone: "", email: "", message: "", website: "" };

export default function ContactPage() {
  const { settings: siteConfig, categories } = useStore();
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState({ state: "idle", message: "" }); // idle | sending | sent | error

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: name === "phone" ? mobileInput(value) : value }));
    if (errors[e.target.name]) setErrors((er) => ({ ...er, [e.target.name]: undefined }));
  }

  function validate() {
    const e = {};
    if (form.name.trim().length < 2) e.name = "Please enter your name";
    if (!/^[6-9]\d{9}$/.test(form.phone.replace(/\D/g, "").slice(-10))) e.phone = "Enter a valid 10-digit mobile number";
    if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) e.email = "Enter a valid email or leave it empty";
    if (form.message.trim().length < 5) e.message = "Please write a little more";
    return e;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setStatus({ state: "sending", message: "" });
    try {
      await api("/contact", {
        method: "POST",
        auth: false,
        body: { name: form.name.trim(), phone: form.phone, email: form.email.trim() || null, message: form.message.trim(), website: form.website },
      });
      setStatus({ state: "sent", message: "" });
      setForm(EMPTY);
    } catch (err) {
      if (err.fields) setErrors(err.fields);
      setStatus({ state: "error", message: err.message });
    }
  }

  const whatsappHref = `https://wa.me/${siteConfig.whatsapp}?text=${encodeURIComponent(
    `Hi ${siteConfig.name || "RPM Sports Outlet"}, my name is ${form.name || "—"} (${form.phone || "—"}).\n\n${form.message}`
  )}`;

  const details = [
    ["📍", "Visit", siteConfig.address],
    ["📞", "Call", siteConfig.phone],
    ["✉️", "Email", siteConfig.email],
    ["🕒", "Hours", siteConfig.hours],
  ];

  return (
    <div>
      <PageHero
        eyebrow="We're here to help"
        title="Contact"
        accent="Us"
        subtitle="Questions about a product, bulk orders or team kits? Drop us a message — we usually reply within minutes."
        image={categories.find((c) => c.slug === "football")?.image}
      />

      <div className="container-page py-12 sm:py-16 grid lg:grid-cols-5 gap-8">
        <form onSubmit={handleSubmit} noValidate className="card p-6 sm:p-8 space-y-5 lg:col-span-3">
          <h2 className="font-heading text-3xl">Send a message</h2>
          {status.state === "sent" ? (
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-5">
              <p className="font-semibold text-emerald-300">✓ Message sent!</p>
              <p className="text-sm text-white/70 mt-1">Thanks — we&apos;ll get back to you soon by call or WhatsApp.</p>
              <button type="button" onClick={() => setStatus({ state: "idle", message: "" })} className="btn-ghost mt-4 !py-2">
                Send another message
              </button>
            </div>
          ) : (
            <>
              <div className="grid sm:grid-cols-2 gap-4">
                <label className="block">
                  <span className={FIELD_LABEL}>Your name</span>
                  <input name="name" value={form.name} onChange={handleChange} className="input" placeholder="Enter your name" autoComplete="name" />
                  {errors.name && <span className="mt-1 block text-xs text-red-400">{errors.name}</span>}
                </label>
                <label className="block">
                  <span className={FIELD_LABEL}>Phone number</span>
                  <input name="phone" type="tel" inputMode="numeric" value={form.phone} onChange={handleChange} className="input" placeholder="10-digit mobile number" autoComplete="tel" />
                  {errors.phone && <span className="mt-1 block text-xs text-red-400">{errors.phone}</span>}
                </label>
              </div>
              <label className="block">
                <span className={FIELD_LABEL}>Email (optional)</span>
                <input name="email" type="email" value={form.email} onChange={handleChange} className="input" placeholder="you@email.com" autoComplete="email" />
                {errors.email && <span className="mt-1 block text-xs text-red-400">{errors.email}</span>}
              </label>
              {/* hidden from people; spam bots fill it in */}
              <input name="website" value={form.website} onChange={handleChange} tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
              <label className="block">
                <span className={FIELD_LABEL}>Message</span>
                <textarea name="message" value={form.message} onChange={handleChange} rows={5} maxLength={2000} className="input resize-none" placeholder="Tell us what you're looking for..." />
                {errors.message && <span className="mt-1 block text-xs text-red-400">{errors.message}</span>}
              </label>
              {status.state === "error" && (
                <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/30 rounded-lg px-3 py-2">{status.message}</p>
              )}
              <div className="flex flex-col sm:flex-row gap-3">
                <button type="submit" disabled={status.state === "sending"} className="btn-primary sm:w-auto disabled:opacity-60">
                  {status.state === "sending" ? "Sending…" : "✉️ Send message"}
                </button>
                <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="btn-ghost sm:w-auto">
                  💬 Or chat on WhatsApp
                </a>
              </div>
            </>
          )}
        </form>

        <div className="lg:col-span-2 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
            {details.map(([icon, label, value]) => (
              <div key={label} className="card p-4 flex gap-4 items-center">
                <span className="w-11 h-11 shrink-0 rounded-xl bg-gradient-to-br from-brand-red to-[#7a020a] flex items-center justify-center text-lg">
                  {icon}
                </span>
                <div className="min-w-0">
                  <p className="text-[11px] uppercase tracking-wider text-white/40">{label}</p>
                  <p className="text-sm font-medium break-words">{value}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="rounded-2xl overflow-hidden h-60 border border-white/10">
            <iframe
              title="Store location"
              src={`https://www.google.com/maps?q=${encodeURIComponent(siteConfig.address || "sports shop")}&output=embed`}
              className="w-full h-full border-0 grayscale invert-[0.9] contrast-[0.9]"
              loading="lazy"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
