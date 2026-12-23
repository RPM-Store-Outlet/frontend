// Default store details. The live values come from the backend (editable in the
// admin panel) — these are only used if the backend can't be reached.
export const siteConfig = {
  name: "RPM Sports Outlet",
  storeName: "RPM Sports Outlet",
  tagline: "Gear Up. Play Hard.",
  phone: "+91 98765 43210",
  whatsapp: "919876543210",
  email: "info@rpmsportsoutlet.com",
  address: "Shop No. 12, Sports Market, Your City, India",
  instagram: "https://instagram.com/rpmsportsoutlet",
  facebook: "https://facebook.com/rpmsportsoutlet",
  mapsUrl: "https://maps.google.com",
  hours: "Mon - Sun: 10:00 AM - 9:00 PM",
  currency: "₹",

  // Ordering
  freeShippingThreshold: 999,
  deliveryCharge: 79,
  upiId: "rpmsports@upi",
  upiName: "RPM Sports Outlet",
  codEnabled: true,
  upiEnabled: true,
  homeDeliveryEnabled: true,
  pickupEnabled: true,

  // Also open WhatsApp with the order details after checkout, so the shop gets
  // a message. Orders are saved in the backend either way; set to false once the
  // admin panel is in daily use.
  notifyShopOnWhatsApp: true,
};

export function formatPrice(amount) {
  return `${siteConfig.currency}${Math.round(amount).toLocaleString("en-IN")}`;
}

// Delivery charge for a subtotal and delivery method ("home" | "pickup").
export function getShipping(subtotal, method = "home", s = siteConfig) {
  if (method === "pickup" || subtotal === 0) return 0;
  return subtotal >= s.freeShippingThreshold ? 0 : s.deliveryCharge;
}
