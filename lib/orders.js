// Orders now live in the backend. These helpers wrap the API and build the
// WhatsApp / UPI links shown after checkout.
import { api } from "./api";
import { formatPrice, siteConfig } from "./site-config";

export const DELIVERY_METHODS = {
  home: { label: "Home Delivery", note: "Delivered to your address in 1–3 days" },
  pickup: { label: "Store Pickup", note: "Collect from our shop — free" },
};

export const PAYMENT_METHODS = {
  cod: { label: "Cash on Delivery", note: "Pay in cash when you receive the order" },
  upi: { label: "UPI (GPay / PhonePe / Paytm)", note: "Pay now with any UPI app" },
};

// "Cash on Delivery" reads wrong for a pickup order, where the customer pays at the counter.
export function paymentLabel(order) {
  if (order.paymentMethod === "cod" && order.deliveryMethod === "pickup") return "Pay at Store";
  return PAYMENT_METHODS[order.paymentMethod]?.label || order.paymentMethod;
}

export const ORDER_STATUS = {
  pending: { label: "Order placed", tone: "amber", text: "Waiting for the shop to confirm" },
  confirmed: { label: "Confirmed", tone: "blue", text: "The shop has confirmed your order" },
  packed: { label: "Packed", tone: "blue", text: "Your order is packed" },
  shipped: { label: "Out for delivery", tone: "blue", text: "Your order is on the way" },
  delivered: { label: "Delivered", tone: "green", text: "Delivered — enjoy your gear!" },
  cancelled: { label: "Cancelled", tone: "red", text: "This order was cancelled" },
};

// The normal journey of an order (used for the progress tracker).
export const STATUS_STEPS = ["pending", "confirmed", "packed", "shipped", "delivered"];

export const placeOrder = (body) => api("/orders", { method: "POST", body });
export const getOrders = (page = 1) => api(`/orders?page=${page}&limit=20`);
export const getOrder = (orderNumber) => api(`/orders/${encodeURIComponent(orderNumber)}`);
export const cancelOrder = (orderNumber, reason) =>
  api(`/orders/${encodeURIComponent(orderNumber)}/cancel`, { method: "POST", body: reason ? { reason } : {} });
export const getAddresses = () => api("/addresses");

export function orderWhatsAppUrl(order, s = siteConfig) {
  const lines = order.items
    .map((i, n) => `${n + 1}. ${i.name} × ${i.quantity} = ${formatPrice(i.price * i.quantity)}`)
    .join("\n");
  const c = order.customer;
  const where =
    order.deliveryMethod === "pickup"
      ? "Store Pickup"
      : `Home Delivery\n${c.address}${c.landmark ? `, ${c.landmark}` : ""}\n${c.city} - ${c.pincode}`;

  const text = [
    `🛒 *New Order — ${s.storeName || s.name}*`,
    `Order ID: *${order.orderNumber}*`,
    "",
    lines,
    "",
    `Subtotal: ${formatPrice(order.subtotal)}`,
    `Delivery: ${order.shipping === 0 ? "FREE" : formatPrice(order.shipping)}`,
    `*Total: ${formatPrice(order.total)}*`,
    "",
    `👤 ${c.name}`,
    `📞 ${c.phone}`,
    `📦 ${where}`,
    `💳 Payment: ${paymentLabel(order)}`,
    order.note ? `📝 Note: ${order.note}` : null,
  ]
    .filter((l) => l !== null)
    .join("\n");

  return `https://wa.me/${s.whatsapp}?text=${encodeURIComponent(text)}`;
}

export function upiPayUrl(order, s = siteConfig) {
  const params = new URLSearchParams({
    pa: s.upiId,
    pn: s.upiName,
    am: String(order.total),
    cu: "INR",
    tn: `Order ${order.orderNumber}`,
  });
  return `upi://pay?${params.toString()}`;
}
