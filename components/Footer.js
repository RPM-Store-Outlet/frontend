import Link from "next/link";
import Image from "next/image";

export default function Footer({ settings: siteConfig, categories }) {
  return (
    <footer className="relative mt-10 border-t border-white/10 bg-gradient-to-b from-[#0b0b0b] to-black overflow-hidden">
      <div className="absolute left-1/2 -translate-x-1/2 -top-32 w-[700px] h-64 rounded-full bg-brand-red/15 blur-[100px]" />

      <div className="container-page relative py-14 grid grid-cols-2 md:grid-cols-12 gap-10">
        <div className="col-span-2 md:col-span-4">
          <div className="flex items-center gap-3">
            <Image src="/images/logo-circle.jpg" alt={siteConfig.name} width={52} height={52} className="rounded-full ring-2 ring-brand-red/60" />
            <div className="leading-none">
              <p className="font-heading text-2xl">
                RPM <span className="text-brand-red">Sports</span>
              </p>
              <p className="text-[10px] tracking-[0.45em] text-white/50 font-semibold">OUTLET</p>
            </div>
          </div>
          <p className="text-sm text-white/50 mt-4 max-w-xs">
            {siteConfig.tagline} Everything you need for every sport — under one roof.
          </p>
          <div className="flex gap-2 mt-5">
            {[
              [siteConfig.instagram, "IG"],
              [siteConfig.facebook, "FB"],
              [`https://wa.me/${siteConfig.whatsapp}`, "WA"],
            ].map(([href, label]) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-full glass flex items-center justify-center text-xs font-bold hover:bg-brand-red hover:border-brand-red transition-colors"
              >
                {label}
              </a>
            ))}
          </div>
        </div>

        <div className="md:col-span-3">
          <h5 className="text-xs font-bold uppercase tracking-[0.2em] text-white/40 mb-4">Shop</h5>
          <ul className="space-y-2.5 text-sm">
            {categories.map((c) => (
              <li key={c.slug}>
                <Link href={`/category/${c.slug}`} className="text-white/70 hover:text-brand-red transition-colors">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="md:col-span-2">
          <h5 className="text-xs font-bold uppercase tracking-[0.2em] text-white/40 mb-4">Company</h5>
          <ul className="space-y-2.5 text-sm">
            {[
              ["/about", "About Us"],
              ["/contact", "Contact"],
              ["/products", "All Products"],
              ["/cart", "My Cart"],
              ["/orders", "My Orders"],
            ].map(([href, label]) => (
              <li key={href}>
                <Link href={href} className="text-white/70 hover:text-brand-red transition-colors">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="col-span-2 md:col-span-3">
          <h5 className="text-xs font-bold uppercase tracking-[0.2em] text-white/40 mb-4">Visit us</h5>
          <ul className="space-y-3 text-sm text-white/70">
            <li className="flex gap-3"><span>📍</span>{siteConfig.address}</li>
            <li className="flex gap-3"><span>📞</span>{siteConfig.phone}</li>
            <li className="flex gap-3"><span>✉️</span>{siteConfig.email}</li>
            <li className="flex gap-3"><span>🕒</span>{siteConfig.hours}</li>
          </ul>
        </div>
      </div>

      <div className="relative container-page">
        <p className="font-heading text-[18vw] md:text-[12rem] leading-none text-center text-outline opacity-40 select-none pb-2">
          RPM SPORTS
        </p>
      </div>
      <div className="relative border-t border-white/10 py-5 text-center text-xs text-white/40">
        © {new Date().getFullYear()} {siteConfig.name}. All rights reserved.
      </div>
    </footer>
  );
}
