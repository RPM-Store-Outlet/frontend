# RPM Sports Outlet — Website (frontend)

Next.js 14 (App Router, JavaScript) + Tailwind CSS. Talks to the API in `../backend`.

## Run locally

1. Start the backend first — see `../backend/README.md`.
2. Then (optional — only needed if the API is NOT on http://localhost:4000):
   create a file named `.env.local` in this folder containing
   `NEXT_PUBLIC_API_URL=https://your-api-address/api`

```bash
npm install
npm run dev                        # http://localhost:3000
```

Production: `npm run build && npm run start`.

## Where things come from

| What | Source |
| --- | --- |
| Products, categories, prices, stock | Backend (`/api/catalog`) — pages refresh at most once a minute, so admin changes show up within ~60 s |
| Store phone, address, WhatsApp, UPI, delivery charge | Backend (`/api/settings`) |
| Login / signup, cart, orders, saved addresses | Backend |
| `lib/products.js`, `lib/site-config.js` | Built-in copies used **only if the backend can't be reached**, so the site still shows products |

## Key files

- `lib/api.js` — API client (adds the login token automatically)
- `lib/store-data.js` — server-side loading of catalogue + settings (with fallback)
- `lib/auth-context.js` — login state (`useAuth()`)
- `lib/cart-context.js` — cart (`useCart()`): browser cart for guests, server cart after login (merged on login)
- `lib/orders.js` — order API calls, WhatsApp + UPI links, status labels
- `components/StoreProvider.js` — live settings/categories for client components (`useStore()`)
- `components/RequireAuth.js` — sends logged-out visitors to /login

## Pages

`/` home · `/products` shop · `/category/[slug]` · `/products/[slug]` · `/cart` · `/checkout` 🔒 ·
`/order-success` 🔒 · `/orders` 🔒 (track & cancel) · `/account` 🔒 · `/login` · `/signup` · `/about` · `/contact`

## Notes

- `notifyShopOnWhatsApp` in `lib/site-config.js` (default `true`) also opens WhatsApp with the
  order details after checkout. Orders are saved in the backend either way — switch it off once
  the shop is using the admin panel.
- Product photos are free stock photos per category. Give a product its own photo by setting its
  `image` URL (admin panel / `PATCH /api/admin/products/:id`).
