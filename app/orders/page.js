"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useCart } from "@/lib/cart-context";
import { useAuth } from "@/lib/auth-context";
import { DELIVERY_METHODS, cancelOrder, getOrders, paymentLabel } from "@/lib/orders";
import { formatPrice } from "@/lib/site-config";
import { useStore } from "@/components/StoreProvider";
import CartThumb from "@/components/CartThumb";
import RequireAuth from "@/components/RequireAuth";
import { StatusBadge, StatusTracker } from "@/components/OrderStatus";

export default function OrdersPage() {
  return (
    <RequireAuth>
      <Orders />
    </RequireAuth>
  );
}

function Orders() {
  const { user } = useAuth();
  const { settings } = useStore();
  const { addItem, openDrawer } = useCart();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [open, setOpen] = useState(null);
  const [busy, setBusy] = useState(null);

  const load = useCallback(() => {
    getOrders()
      .then(setData)
      .catch((e) => setError(e.message));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function cancel(o) {
    if (!window.confirm(`Cancel order ${o.orderNumber}?`)) return;
    setBusy(o.orderNumber);
    try {
      await cancelOrder(o.orderNumber);
      load();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(null);
    }
  }

  async function reorder(o) {
    setBusy(o.orderNumber);
    for (const i of o.items) {
      if (i.productId) await addItem({ id: i.productId, ...i }, i.quantity, { openDrawer: false });
    }
    setBusy(null);
    openDrawer();
  }

  if (!data && !error) return <div className="container-page py-24 text-center text-white/50">Loading…</div>;

  const orders = data?.items || [];

  return (
    <div className="container-page py-8 sm:py-12 max-w-4xl">
      <h1 className="section-title text-5xl mb-2">My Orders</h1>
      <p className="text-sm text-white/50 mb-8">
        Your orders, {user.name.split(" ")[0]}. For any help, call {settings.phone} or message us on WhatsApp.
      </p>

      {error && <div className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">{error}</div>}

      {orders.length === 0 ? (
        <div className="card p-10 text-center">
          <p className="text-5xl mb-4">📦</p>
          <p className="font-semibold">No orders yet</p>
          <p className="text-sm text-white/50 mt-1 mb-6">When you place an order, it will show up here.</p>
          <Link href="/products" className="btn-primary">Start shopping</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((o) => (
            <div key={o.orderNumber} className="card p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-mono font-bold">{o.orderNumber}</p>
                  <p className="text-xs text-white/50 mt-0.5">
                    {new Date(o.createdAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })} ·{" "}
                    {DELIVERY_METHODS[o.deliveryMethod]?.label} · {paymentLabel(o)}
                  </p>
                </div>
                <StatusBadge status={o.status} />
              </div>

              <div className="flex gap-2 mt-4 overflow-x-auto no-scrollbar">
                {o.items.map((i) => (
                  <Link key={`${i.productId}-${i.name}`} href={`/products/${i.slug}`} title={`${i.name} × ${i.quantity}`}>
                    <CartThumb item={i} size={56} />
                  </Link>
                ))}
              </div>
              <p className="text-sm text-white/70 mt-3 line-clamp-1">{o.items.map((i) => `${i.name} × ${i.quantity}`).join(", ")}</p>

              {open === o.orderNumber && (
                <div className="mt-5 pt-5 border-t border-white/10 space-y-4">
                  <StatusTracker status={o.status} deliveryMethod={o.deliveryMethod} />
                  <div className="text-sm text-white/60">
                    {o.deliveryMethod === "home"
                      ? `Delivering to: ${o.customer.address}${o.customer.landmark ? `, ${o.customer.landmark}` : ""}, ${o.customer.city} - ${o.customer.pincode}`
                      : `Pickup from: ${settings.address}`}
                  </div>
                  <div className="text-sm space-y-1">
                    <div className="flex justify-between text-white/60"><span>Subtotal</span><span>{formatPrice(o.subtotal)}</span></div>
                    <div className="flex justify-between text-white/60"><span>Delivery</span><span>{o.shipping ? formatPrice(o.shipping) : "FREE"}</span></div>
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 mt-4 pt-4 border-t border-white/10">
                <div className="flex items-center gap-3">
                  <p className="font-heading text-2xl">{formatPrice(o.total)}</p>
                  <button onClick={() => setOpen(open === o.orderNumber ? null : o.orderNumber)} className="text-sm text-white/60 hover:text-white underline underline-offset-4">
                    {open === o.orderNumber ? "Hide details" : "Track / details"}
                  </button>
                </div>
                <div className="flex gap-2">
                  {o.canCancel && (
                    <button onClick={() => cancel(o)} disabled={busy === o.orderNumber} className="btn-ghost !py-2 !px-4 text-sm !text-red-300 disabled:opacity-50">
                      Cancel
                    </button>
                  )}
                  <button onClick={() => reorder(o)} disabled={busy === o.orderNumber} className="btn-primary !py-2 !px-4 text-sm disabled:opacity-50">
                    Order again
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
