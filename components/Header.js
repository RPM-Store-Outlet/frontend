"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useCart } from "@/lib/cart-context";
import { useAuth } from "@/lib/auth-context";
import { useStore } from "./StoreProvider";

export default function Header() {
  const { totalCount, openDrawer } = useCart();
  const { user, isLoaded: authLoaded, logout } = useAuth();
  const { categories, settings: siteConfig } = useStore();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [query, setQuery] = useState("");
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  function handleSearch(e) {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/products?q=${encodeURIComponent(query.trim())}`);
      setMenuOpen(false);
    }
  }

  const navLink = (href) =>
    `relative whitespace-nowrap px-1 py-1 text-[13px] font-semibold transition-colors ${
      pathname === href ? "text-white" : "text-white/60 hover:text-white"
    }`;

  return (
    <header className="sticky top-0 z-50">
      {/* Main bar */}
      <div
        className={`transition-all duration-300 border-b ${
          scrolled
            ? "bg-black/70 backdrop-blur-xl border-white/10 shadow-[0_10px_40px_-15px_rgba(0,0,0,0.9)]"
            : "bg-black/40 backdrop-blur-md border-transparent"
        }`}
      >
        <div className={`container-page flex items-center gap-4 lg:gap-8 transition-all duration-300 ${scrolled ? "py-2" : "py-3"}`}>
          <Link href="/" className="flex items-center gap-2.5 shrink-0 group">
            <span className="relative">
              <span className="absolute inset-0 rounded-full bg-brand-red blur-md opacity-50 group-hover:opacity-90 transition-opacity" />
              <Image
                src="/images/logo-circle.jpg"
                alt={siteConfig.name}
                width={44}
                height={44}
                className="relative rounded-full ring-2 ring-brand-red/70 w-10 h-10 sm:w-11 sm:h-11"
                priority
              />
            </span>
            <span className="leading-none">
              <span className="font-heading text-lg sm:text-xl block">
                RPM <span className="text-brand-red">Sports</span>
              </span>
              <span className="text-[9px] tracking-[0.45em] text-white/50 font-semibold">OUTLET</span>
            </span>
          </Link>

          <nav className="hidden lg:flex items-center gap-5">
            <Link href="/" className={navLink("/")}>Home</Link>
            <Link href="/products" className={navLink("/products")}>Shop</Link>
            <div className="relative group/menu">
              <button className="text-[13px] font-semibold text-white/60 hover:text-white flex items-center gap-1">
                Sports <span className="text-[10px] transition-transform group-hover/menu:rotate-180">▼</span>
              </button>
              <div className="invisible opacity-0 translate-y-2 group-hover/menu:visible group-hover/menu:opacity-100 group-hover/menu:translate-y-0 transition-all duration-200 absolute left-1/2 -translate-x-1/2 top-full pt-4">
                <div className="rounded-2xl p-3 grid grid-cols-2 gap-1 w-[440px] bg-[#0e0e0e] border border-white/10 shadow-[0_30px_80px_-10px_rgba(0,0,0,0.95)] ring-1 ring-black">
                  {categories.map((c) => (
                    <Link
                      key={c.slug}
                      href={`/category/${c.slug}`}
                      className="flex items-center gap-3 rounded-xl px-3 py-2.5 hover:bg-white/5 transition-colors group/item"
                    >
                      <span className="relative w-10 h-10 rounded-lg overflow-hidden shrink-0">
                        <Image src={c.image} alt="" fill sizes="40px" className="object-cover" />
                        <span className="absolute inset-0 bg-black/30 flex items-center justify-center text-lg">{c.icon}</span>
                      </span>
                      <span className="text-sm font-semibold group-hover/item:text-brand-red transition-colors">{c.name}</span>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
            <Link href="/about" className={navLink("/about")}>About</Link>
            <Link href="/contact" className={navLink("/contact")}>Contact</Link>
          </nav>

          <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-sm ml-auto relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40 text-sm">🔍</span>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search bats, balls, shoes..."
              className="input !rounded-full !pl-10 !py-2"
            />
          </form>

          <div className="ml-auto md:ml-0 flex items-center gap-2">
            {authLoaded &&
              (user ? (
                <div className="relative group/acc hidden sm:block">
                  <Link
                    href="/account"
                    className="flex h-10 sm:h-11 pl-1.5 pr-4 rounded-full glass items-center gap-2 text-sm font-semibold hover:border-white/30 transition-colors"
                  >
                    <span className="w-8 h-8 rounded-full bg-brand-red flex items-center justify-center font-bold">
                      {user.name.charAt(0).toUpperCase()}
                    </span>
                    <span className="max-w-[90px] truncate">{user.name.split(" ")[0]}</span>
                  </Link>
                  <div className="invisible opacity-0 group-hover/acc:visible group-hover/acc:opacity-100 transition-opacity absolute right-0 top-full pt-2">
                    <div className="rounded-xl p-1.5 w-44 text-sm bg-[#0e0e0e] border border-white/10 shadow-[0_30px_80px_-10px_rgba(0,0,0,0.95)]">
                      <Link href="/account" className="block px-3 py-2 rounded-lg hover:bg-white/5">👤 My Account</Link>
                      <Link href="/orders" className="block px-3 py-2 rounded-lg hover:bg-white/5">📦 My Orders</Link>
                      <button onClick={logout} className="w-full text-left px-3 py-2 rounded-lg hover:bg-white/5 text-red-400">↩ Log out</button>
                    </div>
                  </div>
                </div>
              ) : (
                <Link
                  href={`/login?next=${encodeURIComponent(pathname)}`}
                  className="hidden sm:flex h-10 sm:h-11 px-5 rounded-full glass items-center text-sm font-semibold hover:border-white/30 transition-colors"
                >
                  Login
                </Link>
              ))}
            {authLoaded && (
              <Link
                href={user ? "/account" : `/login?next=${encodeURIComponent(pathname)}`}
                className="sm:hidden w-10 h-10 rounded-full glass flex items-center justify-center text-sm font-bold"
                aria-label={user ? "My account" : "Login"}
              >
                {user ? user.name.charAt(0).toUpperCase() : "👤"}
              </Link>
            )}
            <button
              type="button"
              onClick={openDrawer}
              className="relative w-10 h-10 sm:w-11 sm:h-11 rounded-full glass flex items-center justify-center hover:border-brand-red/60 transition-colors"
              aria-label="Open cart"
            >
              <span className="text-lg">🛒</span>
              {totalCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-brand-red text-white text-[10px] rounded-full min-w-[20px] h-5 px-1 flex items-center justify-center font-bold shadow-[0_0_12px_rgba(227,6,19,0.8)]">
                  {totalCount}
                </span>
              )}
            </button>
            <button
              className="lg:hidden w-10 h-10 sm:w-11 sm:h-11 rounded-full glass flex flex-col items-center justify-center gap-[5px]"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="Toggle menu"
              aria-expanded={menuOpen}
            >
              <span className={`block h-0.5 w-5 bg-white rounded transition-transform ${menuOpen ? "translate-y-[7px] rotate-45" : ""}`} />
              <span className={`block h-0.5 w-5 bg-white rounded transition-opacity ${menuOpen ? "opacity-0" : ""}`} />
              <span className={`block h-0.5 w-5 bg-white rounded transition-transform ${menuOpen ? "-translate-y-[7px] -rotate-45" : ""}`} />
            </button>
          </div>
        </div>
      </div>

      {/* Mobile drawer */}
      <div
        className={`lg:hidden absolute inset-x-0 top-full h-[100dvh] bg-[#070707] transition-all duration-300 overflow-y-auto ${
          menuOpen ? "opacity-100 visible" : "opacity-0 invisible pointer-events-none"
        }`}
      >
        <div className="container-page pt-5 pb-32 space-y-6">
          <form onSubmit={handleSearch} className="md:hidden relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40 text-sm">🔍</span>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search products..."
              className="input !rounded-full !pl-10"
            />
          </form>

          <div className="grid grid-cols-2 gap-3">
            {categories.map((c, i) => (
              <Link
                key={c.slug}
                href={`/category/${c.slug}`}
                className="relative h-24 rounded-xl overflow-hidden border border-white/10"
                style={{
                  transition: "transform .4s ease, opacity .4s ease",
                  transitionDelay: menuOpen ? `${i * 40}ms` : "0ms",
                  transform: menuOpen ? "none" : "translateY(12px)",
                  opacity: menuOpen ? 1 : 0,
                }}
              >
                <Image src={c.image} alt="" fill sizes="50vw" className="object-cover" />
                <span className="absolute inset-0 bg-gradient-to-t from-black/90 to-black/20" />
                <span className="absolute bottom-2 left-3 font-heading text-lg leading-none">
                  {c.icon} {c.name}
                </span>
              </Link>
            ))}
          </div>

          <div className="flex flex-col divide-y divide-white/10 border-y border-white/10">
            {[
              ["/", "Home"],
              ["/products", "Shop All Products"],
              ["/orders", "My Orders"],
              ["/cart", "Cart"],
              ...(user ? [["/account", "My Account"]] : [["/login", "Login / Sign up"]]),
              ["/about", "About Us"],
              ["/contact", "Contact"],
            ].map(([href, label]) => (
              <Link key={href} href={href} className="py-3.5 font-semibold flex justify-between items-center">
                {label} <span className="text-brand-red">→</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </header>
  );
}
