import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CartDrawer from "@/components/CartDrawer";
import { StoreProvider } from "@/components/StoreProvider";
import { CartProvider } from "@/lib/cart-context";
import { AuthProvider } from "@/lib/auth-context";
import { getCatalog, getStoreSettings } from "@/lib/store-data";

export const revalidate = 60;

export const metadata = {
  title: "RPM Sports Outlet — Gear Up. Play Hard.",
  description:
    "RPM Sports Outlet brings you cricket, badminton, football, basketball, volleyball, table tennis, tennis and fitness gear — all in one place.",
};

export const viewport = {
  themeColor: "#060606",
};

export default async function RootLayout({ children }) {
  const [settings, { categories }] = await Promise.all([getStoreSettings(), getCatalog()]);

  return (
    <html lang="en">
      <body className="antialiased flex flex-col min-h-screen">
        <StoreProvider settings={settings} categories={categories}>
          <AuthProvider>
            <CartProvider>
              <Header />
              <main className="flex-1">{children}</main>
              <Footer settings={settings} categories={categories} />
              <CartDrawer />
            </CartProvider>
          </AuthProvider>
        </StoreProvider>
      </body>
    </html>
  );
}
