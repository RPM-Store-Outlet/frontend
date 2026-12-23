// Price ranges used by "Shop by Budget" on the home page and the shop filters.
export const BUDGETS = [
  { slug: "under-500", label: "Under ₹500", min: 0, max: 499 },
  { slug: "500-999", label: "₹500 – ₹999", min: 500, max: 999 },
  { slug: "1000-2499", label: "₹1,000 – ₹2,499", min: 1000, max: 2499 },
  { slug: "2500-plus", label: "₹2,500 & above", min: 2500, max: Infinity },
];

export function inBudget(price, slug) {
  const b = BUDGETS.find((x) => x.slug === slug);
  return !b || (price >= b.min && price <= b.max);
}
