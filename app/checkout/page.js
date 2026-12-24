"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { mobileInput } from "@/lib/phone";
import { useCart } from "@/lib/cart-context";
import { useAuth } from "@/lib/auth-context";
import { formatPrice, getShipping } from "@/lib/site-config";
import { DELIVERY_METHODS, PAYMENT_METHODS, getAddresses, orderWhatsAppUrl, placeOrder } from "@/lib/orders";
import { useStore } from "@/components/StoreProvider";
import CheckoutSteps from "@/components/CheckoutSteps";
import CartThumb from "@/components/CartThumb";
import RequireAuth from "@/components/RequireAuth";

const EMPTY = { name: "", phone: "", email: "", address: "", landmark: "", city: "", pincode: "", note: "" };

function validate(form, delivery) {
  const e = {};
  if (form.name.trim().length < 2) e.name = "Please enter your full name";
  if (!/^[6-9]\d{9}$/.test(form.phone.replace(/\D/g, "").slice(-10))) e.phone = "Enter a valid 10-digit mobile number";
  if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) e.email = "Enter a valid email, or leave it empty";
  if (delivery === "home") {
    if (form.address.trim().length < 8) e.address = "Please enter your full address";
    if (form.city.trim().length < 2) e.city = "Enter your city";
    if (!/^\d{6}$/.test(form.pincode.trim())) e.pincode = "Enter a 6-digit pincode";
  }
  return e;
}

function Field({ label, error, children, className = "" }) {
  return (
    <label className={`block ${className}`}>
      <span className="block text-xs font-semibold uppercase tracking-wider text-white/50 mb-1.5">{label}</span>
      {children}
      {error && <span className="block text-xs text-red-400 mt-1">{error}</span>}
    </label>
  );
}

function Option({ checked, onChange, title, note, right, disabled }) {
  return (
    <label
      className={`flex items-start gap-3 rounded-xl border p-4 transition-colors ${
        disabled ? "opacity-40 cursor-not-allowed border-white/10" : "cursor-pointer"
      } ${checked ? "border-brand-red bg-brand-red/10" : "border-white/10 hover:border-white/25"}`}
    >
      <input type="radio" checked={checked} onChange={onChange} disabled={disabled} className="mt-1 accent-[#e30613]" />
      <span className="flex-1">
        <span className="block font-semibold text-sm">{title}</span>
        <span className="block text-xs text-white/50 mt-0.5">{disabled ? "Not available right now" : note}</span>
      </span>
      {right && !disabled && <span className="text-sm font-semibold">{right}</span>}
    </label>
  );
}

export default function CheckoutPage() {
  return (
    <RequireAuth>
      <Checkout />
    </RequireAuth>
  );
}

function Checkout() {
  const { user } = useAuth();
  const { settings } = useStore();
  const { items, isLoaded, subtotal, hasProblems, refresh, resetAfterOrder } = useCart();
  const router = useRouter();
  const [form, setForm] = useState(EMPTY);
  const [delivery, setDelivery] = useState(settings.homeDeliveryEnabled === false ? "pickup" : "home");
  const [payment, setPayment] = useState(settings.codEnabled === false ? "upi" : "cod");
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [placing, setPlacing] = useState(false);

  // Prefill from the account and the last used address.
  useEffect(() => {
    setForm((f) => ({ ...f, name: f.name || user.name, phone: f.phone || user.phone, email: f.email || user.email || "" }));
    getAddresses()
      .then(({ items }) => {
        const a = items.find((x) => x.isDefault) || items[0];
        if (a) setForm((f) => ({ ...f, name: a.name, phone: a.phone, address: a.address, landmark: a.landmark || "", city: a.city, pincode: a.pincode }));
      })
      .catch(() => {});
  }, [user]);

  // Make sure prices/stock are fresh when the page opens.
  useEffect(() => {
    refresh();
  }, [refresh]);

  const shipping = getShipping(subtotal, delivery, settings);
  const total = subtotal + shipping;

  function set(field) {
    return (e) => {
      setForm((f) => ({ ...f, [field]: e.target.value }));
      if (errors[field]) setErrors((er) => ({ ...er, [field]: undefined }));
    };
  }

  async function submit(e) {
    e.preventDefault();
    setFormError("");
    const errs = validate(form, delivery);
    setErrors(errs);
    if (Object.keys(errs).length) {
      document.querySelector("[data-checkout-form]")?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }

    // Open the WhatsApp tab now (while we still have the click), fill it after the order is saved.
    const waTab = settings.notifyShopOnWhatsApp ? window.open("", "_blank") : null;

    setPlacing(true);
    try {
      const order = await placeOrder({
        deliveryMethod: delivery,
        paymentMethod: payment,
        name: form.name,
        phone: form.phone,
        email: form.email.trim() || null,
        ...(delivery === "home"
          ? { address: form.address, landmark: form.landmark || undefined, city: form.city, pincode: form.pincode }
          : {}),
        note: form.note || undefined,
      });
      resetAfterOrder();
      if (waTab) waTab.location.href = orderWhatsAppUrl(order, settings);
      router.push(`/order-success?id=${encodeURIComponent(order.orderNumber)}`);
    } catch (err) {
      waTab?.close();
      setPlacing(false);
      if (err.fields && Object.keys(err.fields).length) setErrors(err.fields);
      setFormError(err.message);
      if (err.status === 409) refresh(); // stock changed — show the updated cart
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  if (!isLoaded) {
    return <div className="container-page py-24 text-center text-white/50">Loading…</div>;
  }

  if (items.length === 0 && !placing) {
    return (
      <div className="container-page py-24 text-center">
        <p className="text-5xl mb-4">🛒</p>
        <h1 className="section-title text-4xl">Your cart is empty</h1>
        <p className="text-white/50 mt-2 mb-6">Add products to your cart to check out.</p>
        <Link href="/products" className="btn-primary">Shop now</Link>
      </div>
    );
  }

  const canPlace = !placing && !hasProblems;

  return (
    <div className="container-page pt-8 pb-28 sm:pt-12 lg:pb-12">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="section-title text-5xl">Checkout</h1>
          <p className="text-sm text-white/50 mt-1">
            Ordering as <b className="text-white/80">{user.name}</b> · {user.phone}
          </p>
        </div>
        <CheckoutSteps current={1} />
      </div>

      {(formError || hasProblems) && (
        <div className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {formError || "Some items in your cart are no longer available in that quantity."}{" "}
          {hasProblems && (
            <Link href="/cart" className="underline font-semibold text-white">
              Review cart →
            </Link>
          )}
        </div>
      )}

      <form onSubmit={submit} noValidate className="grid lg:grid-cols-5 gap-6 lg:gap-8 items-start" data-checkout-form>
        <div className="lg:col-span-3 space-y-6">
          <section className="card p-5 sm:p-6">
            <h2 className="font-bold text-lg mb-4">1. How do you want it?</h2>
            <div className="grid sm:grid-cols-2 gap-3">
              <Option
                checked={delivery === "home"}
                onChange={() => setDelivery("home")}
                disabled={settings.homeDeliveryEnabled === false}
                title={DELIVERY_METHODS.home.label}
                note={DELIVERY_METHODS.home.note}
                right={getShipping(subtotal, "home", settings) === 0 ? "FREE" : formatPrice(settings.deliveryCharge)}
              />
              <Option
                checked={delivery === "pickup"}
                onChange={() => setDelivery("pickup")}
                disabled={settings.pickupEnabled === false}
                title={DELIVERY_METHODS.pickup.label}
                note={DELIVERY_METHODS.pickup.note}
                right="FREE"
              />
            </div>
            {delivery === "pickup" && (
              <p className="text-xs text-white/60 mt-3">
                📍 Pickup from: {settings.address} · {settings.hours}
              </p>
            )}
          </section>

          <section className="card p-5 sm:p-6">
            <h2 className="font-bold text-lg mb-4">2. Your details</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <Field label="Full name *" error={errors.name}>
                <input className="input" value={form.name} onChange={set("name")} autoComplete="name" placeholder="Rahul Sharma" />
              </Field>
              <Field label="Mobile number *" error={errors.phone}>
                <input className="input" value={form.phone} onChange={(e) => set("phone")({ target: { value: mobileInput(e.target.value) } })} type="tel" inputMode="numeric" autoComplete="tel" placeholder="98765 43210" />
              </Field>
              <Field label="Email for order updates (optional)" error={errors.email} className="sm:col-span-2">
                <input className="input" value={form.email} onChange={set("email")} type="email" inputMode="email" autoComplete="email" placeholder="you@email.com — we'll email your bill & order status" />
              </Field>
              {delivery === "home" && (
                <>
                  <Field label="Address (house no, street, area) *" error={errors.address} className="sm:col-span-2">
                    <textarea
                      className="input resize-none"
                      rows={2}
                      value={form.address}
                      onChange={set("address")}
                      autoComplete="street-address"
                      placeholder="House 21, Gali No. 4, Indira Nagar"
                    />
                  </Field>
                  <Field label="Landmark (optional)" error={errors.landmark}>
                    <input className="input" value={form.landmark} onChange={set("landmark")} placeholder="Near City Mall" />
                  </Field>
                  <Field label="City *" error={errors.city}>
                    <input className="input" value={form.city} onChange={set("city")} autoComplete="address-level2" placeholder="Lucknow" />
                  </Field>
                  <Field label="Pincode *" error={errors.pincode}>
                    <input className="input" value={form.pincode} onChange={set("pincode")} inputMode="numeric" maxLength={6} autoComplete="postal-code" placeholder="226016" />
                  </Field>
                </>
              )}
              <Field label="Note for the shop (optional)" error={errors.note} className="sm:col-span-2">
                <input className="input" value={form.note} onChange={set("note")} maxLength={500} placeholder="e.g. bat size SH, call before delivery" />
              </Field>
            </div>
          </section>

          <section className="card p-5 sm:p-6">
            <h2 className="font-bold text-lg mb-4">3. Payment</h2>
            <div className="grid sm:grid-cols-2 gap-3">
              {Object.entries(PAYMENT_METHODS).map(([key, m]) => (
                <Option
                  key={key}
                  checked={payment === key}
                  onChange={() => setPayment(key)}
                  disabled={settings[`${key}Enabled`] === false}
                  title={key === "cod" && delivery === "pickup" ? "Pay at Store" : m.label}
                  note={key === "cod" && delivery === "pickup" ? "Pay cash or UPI when you collect" : m.note}
                />
              ))}
            </div>
          </section>
        </div>

        <aside className="lg:col-span-2 card p-5 sm:p-6 lg:sticky lg:top-24 space-y-4">
          <h2 className="font-bold text-lg">Order summary</h2>
          <ul className="space-y-3 max-h-72 overflow-y-auto pr-1">
            {items.map((i) => (
              <li key={i.id} className="flex gap-3 items-center">
                <CartThumb item={i} size={52} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm line-clamp-1">{i.name}</p>
                  <p className={`text-xs ${i.problem ? "text-amber-400" : "text-white/50"}`}>
                    {i.problem ? `⚠ ${i.problem}` : `Qty ${i.quantity}`}
                  </p>
                </div>
                <span className="text-sm font-semibold">{formatPrice(i.price * i.quantity)}</span>
              </li>
            ))}
          </ul>
          <div className="border-t border-white/10 pt-4 space-y-2 text-sm">
            <div className="flex justify-between text-white/70">
              <span>Subtotal</span>
              <span>{formatPrice(subtotal)}</span>
            </div>
            <div className="flex justify-between text-white/70">
              <span>{delivery === "pickup" ? "Store pickup" : "Delivery"}</span>
              <span>{shipping === 0 ? <span className="text-emerald-400 font-semibold">FREE</span> : formatPrice(shipping)}</span>
            </div>
          </div>
          <div className="border-t border-white/10 pt-4 flex justify-between items-end">
            <span className="font-semibold">Total</span>
            <span className="font-heading text-3xl">{formatPrice(total)}</span>
          </div>
          <button type="submit" disabled={!canPlace} className="btn-primary w-full text-base disabled:opacity-60">
            {placing ? "Placing order…" : `Place Order · ${formatPrice(total)}`}
          </button>
          <p className="text-[11px] text-white/40 text-center leading-relaxed">
            We&apos;ll confirm your order by call or WhatsApp. You can track it in My Orders.
          </p>
          <Link href="/cart" className="block text-center text-sm text-white/50 hover:text-white">
            ← Back to cart
          </Link>
        </aside>

        <div className="lg:hidden fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-black/90 backdrop-blur-xl px-4 py-3 flex items-center gap-3">
          <div className="leading-tight">
            <p className="text-[11px] text-white/50">Total</p>
            <p className="font-heading text-2xl">{formatPrice(total)}</p>
          </div>
          <button type="submit" disabled={!canPlace} className="btn-primary flex-1 disabled:opacity-60">
            {placing ? "Placing…" : "Place Order"}
          </button>
        </div>
      </form>
    </div>
  );
}
