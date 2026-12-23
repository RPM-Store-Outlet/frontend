"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { DELIVERY_METHODS, getOrder, orderWhatsAppUrl, upiPayUrl, paymentLabel } from "@/lib/orders";
import { formatPrice } from "@/lib/site-config";
import { useStore } from "@/components/StoreProvider";
import CheckoutSteps from "@/components/CheckoutSteps";
import CartThumb from "@/components/CartThumb";
import RequireAuth from "@/components/RequireAuth";
import { StatusTracker } from "@/components/OrderStatus";

function SuccessContent() {
  const id = useSearchParams().get("id");
  const { settings } = useStore();
  const [order, setOrder] = useState(undefined);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!id) return setOrder(null);
    getOrder(id)
      .then(setOrder)
      .catch(() => setOrder(null));
  }, [id]);

  if (order === undefined) return <div className="container-page py-24 text-center text-white/50">Loading…</div>;

  if (!order) {
    return (
      <div className="container-page py-24 text-center">
        <h1 className="section-title text-4xl">Order not found</h1>
        <p className="text-white/50 mt-2 mb-6">We couldn&apos;t find this order in your account.</p>
        <Link href="/orders" className="btn-primary">View my orders</Link>
      </div>
    );
  }

  const c = order.customer;

  function copyUpi() {
    navigator.clipboard?.writeText(settings.upiId).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  }

  return (
    <div className="container-page py-8 sm:py-12 max-w-3xl">
      <div className="flex justify-center mb-8">
        <CheckoutSteps current={3} />
      </div>

      <div className="text-center">
        <div className="relative w-20 h-20 mx-auto">
          <div className="absolute inset-0 rounded-full bg-emerald-500/30 blur-xl" />
          <div className="relative w-full h-full rounded-full bg-emerald-500 flex items-center justify-center text-4xl text-white font-bold">✓</div>
        </div>
        <h1 className="section-title text-4xl sm:text-5xl mt-6">Order placed!</h1>
        <p className="text-white/60 mt-2">
          Thank you, {c.name.split(" ")[0]}. Your order ID is <span className="font-mono font-bold text-white">{order.orderNumber}</span>
        </p>
        <p className="text-sm text-white/50 mt-1">We&apos;ll confirm it shortly by call or WhatsApp.</p>
      </div>

      <div className="card p-5 sm:p-6 mt-8">
        <StatusTracker status={order.status} deliveryMethod={order.deliveryMethod} />
      </div>

      {order.paymentMethod === "upi" && order.paymentStatus !== "paid" && (
        <div className="card p-5 sm:p-6 mt-4">
          <p className="font-semibold">💳 Pay {formatPrice(order.total)} via UPI</p>
          <p className="text-sm text-white/60 mt-1">
            Tap the button on your phone to open a UPI app, or pay to the UPI ID below. Add your order ID in the note.
          </p>
          <div className="mt-4 flex flex-col sm:flex-row gap-3">
            <a href={upiPayUrl(order, settings)} className="btn-primary flex-1">Pay with UPI app</a>
            <button type="button" onClick={copyUpi} className="btn-ghost flex-1 font-mono">
              {copied ? "✓ Copied" : settings.upiId}
            </button>
          </div>
        </div>
      )}

      <div className="grid sm:grid-cols-2 gap-4 mt-4">
        <div className="card p-5">
          <p className="text-xs uppercase tracking-wider text-white/40 mb-2">{DELIVERY_METHODS[order.deliveryMethod]?.label}</p>
          <p className="font-semibold">{c.name}</p>
          <p className="text-sm text-white/60">{c.phone}</p>
          {order.deliveryMethod === "home" ? (
            <p className="text-sm text-white/60 mt-1">
              {c.address}
              {c.landmark ? `, ${c.landmark}` : ""}, {c.city} - {c.pincode}
            </p>
          ) : (
            <p className="text-sm text-white/60 mt-1">Collect from: {settings.address}</p>
          )}
        </div>
        <div className="card p-5">
          <p className="text-xs uppercase tracking-wider text-white/40 mb-2">Payment</p>
          <p className="font-semibold">{paymentLabel(order)}</p>
          <p className="text-sm text-white/60">Total: {formatPrice(order.total)}</p>
          <p className="text-sm text-white/60 mt-1">
            Placed on {new Date(order.createdAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
          </p>
        </div>
      </div>

      <div className="card p-5 mt-4">
        <p className="text-xs uppercase tracking-wider text-white/40 mb-3">Items</p>
        <ul className="space-y-3">
          {order.items.map((i) => (
            <li key={`${i.productId}-${i.name}`} className="flex gap-3 items-center">
              <CartThumb item={i} size={48} />
              <span className="flex-1 text-sm line-clamp-1">
                {i.name} <span className="text-white/40">× {i.quantity}</span>
              </span>
              <span className="text-sm font-semibold">{formatPrice(i.lineTotal)}</span>
            </li>
          ))}
        </ul>
        <div className="border-t border-white/10 mt-4 pt-3 text-sm space-y-1">
          <div className="flex justify-between text-white/60"><span>Subtotal</span><span>{formatPrice(order.subtotal)}</span></div>
          <div className="flex justify-between text-white/60"><span>Delivery</span><span>{order.shipping ? formatPrice(order.shipping) : "FREE"}</span></div>
          <div className="flex justify-between font-bold text-base pt-1"><span>Total</span><span>{formatPrice(order.total)}</span></div>
        </div>
      </div>

      <a
        href={orderWhatsAppUrl(order, settings)}
        target="_blank"
        rel="noopener noreferrer"
        className="block text-center text-sm text-white/60 hover:text-white mt-6"
      >
        💬 Questions about this order? Message us on WhatsApp
      </a>

      <div className="flex flex-col sm:flex-row gap-3 mt-6">
        <Link href="/orders" className="btn-ghost flex-1">Track in My Orders</Link>
        <Link href="/products" className="btn-primary flex-1">Continue shopping</Link>
      </div>
    </div>
  );
}

export default function OrderSuccessPage() {
  return (
    <Suspense fallback={<div className="container-page py-24 text-center text-white/50">Loading…</div>}>
      <RequireAuth>
        <SuccessContent />
      </RequireAuth>
    </Suspense>
  );
}
