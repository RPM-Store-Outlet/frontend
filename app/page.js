import Link from "next/link";
import Image from "next/image";
import CategoryCard from "@/components/CategoryCard";
import ProductCard from "@/components/ProductCard";
import Hero3D from "@/components/Hero3D";
import Reveal from "@/components/Reveal";
import Counter from "@/components/Counter";
import { BUDGETS, inBudget } from "@/lib/budgets";
import { getCatalog, getStoreSettings } from "@/lib/store-data";

export const revalidate = 60;

function SectionHead({ eyebrow, title, accent, href, linkLabel = "View all" }) {
  return (
    <Reveal className="flex items-end justify-between gap-4 mb-6 sm:mb-8">
      <div>
        <span className="eyebrow">{eyebrow}</span>
        <h2 className="section-title text-4xl sm:text-5xl lg:text-6xl mt-2">
          {title} <span className="text-red-gradient">{accent}</span>
        </h2>
      </div>
      {href && (
        <Link href={href} className="text-sm font-bold text-white/60 hover:text-white shrink-0">
          {linkLabel} →
        </Link>
      )}
    </Reveal>
  );
}

// Horizontally scrolling row of products (swipe on mobile).
function ProductRow({ items }) {
  return (
    <div className="flex gap-3 sm:gap-5 overflow-x-auto no-scrollbar snap-x snap-mandatory -mx-4 px-4 sm:mx-0 sm:px-0 pb-2">
      {items.map((p) => (
        <div key={p.id} className="snap-start shrink-0 w-[46%] sm:w-[31%] lg:w-[23.5%]">
          <ProductCard product={p} />
        </div>
      ))}
    </div>
  );
}

function PromoBanner({ href, image, eyebrow, title, text, cta, align = "left" }) {
  return (
    <Link
      href={href}
      className="group relative block h-full overflow-hidden rounded-3xl border border-white/10 min-h-[240px] sm:min-h-[300px]"
    >
      {image && (
        <Image
          src={image}
          alt=""
          fill
          sizes="(max-width: 768px) 100vw, 50vw"
          className="object-cover transition-transform duration-700 group-hover:scale-105"
        />
      )}
      <div
        className={`absolute inset-0 ${
          align === "left"
            ? "bg-gradient-to-r from-black via-black/75 to-black/10"
            : "bg-gradient-to-l from-black via-black/75 to-black/10"
        }`}
      />
      <div className={`relative h-full p-6 sm:p-10 flex flex-col justify-center max-w-sm ${align === "right" ? "ml-auto text-right items-end" : ""}`}>
        <span className="eyebrow">{eyebrow}</span>
        <h3 className="section-title text-4xl sm:text-5xl mt-3 leading-[0.95]">{title}</h3>
        <p className="text-sm text-white/70 mt-3">{text}</p>
        <span className="btn-primary mt-6 self-start !py-2.5 !px-5 text-sm" style={align === "right" ? { alignSelf: "flex-end" } : undefined}>
          {cta} →
        </span>
      </div>
    </Link>
  );
}

const buildFaqs = (siteConfig) => [
  [
    "How do I place an order?",
    "Add products to your cart, tap Checkout, log in (or create an account), enter your address and pick a payment method. Your order is then sent to us on WhatsApp and we confirm it by call or message.",
  ],
  [
    "Which payment methods do you accept?",
    "Cash on Delivery, or UPI (GPay, PhonePe, Paytm and others). For store pickup you can pay at the shop.",
  ],
  [
    "How much is delivery?",
    `Home delivery is free on orders of ${siteConfig.currency}${siteConfig.freeShippingThreshold} and above. Below that it's ${siteConfig.currency}${siteConfig.deliveryCharge}. Store pickup is always free.`,
  ],
  [
    "Can I pick up my order from the shop?",
    `Yes — choose “Store Pickup” at checkout and collect it from ${siteConfig.address} (${siteConfig.hours}).`,
  ],
  [
    "Do you take bulk or team orders?",
    "Yes. Message us on WhatsApp with what you need — team kits, club equipment or school orders — and we'll share a quote.",
  ],
  [
    "Can't find a product on the website?",
    "We stock more in the shop than we list online. Send us a WhatsApp message and we'll check availability for you.",
  ],
];

export default async function HomePage() {
  const [{ categories, products }, siteConfig] = await Promise.all([getCatalog(), getStoreSettings()]);
  const catImage = (slug) => categories.find((c) => c.slug === slug)?.image;
  const getProductsByCategory = (slug) => products.filter((p) => p.category === slug);
  const FAQS = buildFaqs(siteConfig);
  const bestsellers = products.filter((p) => p.badge === "Bestseller").slice(0, 8);
  const deals = [...products]
    .filter((p) => p.mrp)
    .sort((a, b) => (b.mrp - b.price) / b.mrp - (a.mrp - a.price) / a.mrp)
    .slice(0, 8);
  const topRated = [...products].sort((a, b) => b.rating - a.rating || b.reviews - a.reviews).slice(0, 8);
  const cricket = getProductsByCategory("cricket");
  const racketSports = [
    ...getProductsByCategory("badminton"),
    ...getProductsByCategory("tennis"),
    ...getProductsByCategory("table-tennis"),
  ];
  const fitness = getProductsByCategory("fitness");

  return (
    <div>
      {/* ================= HERO ================= */}
      <section className="relative overflow-hidden">
        <div className="absolute -top-40 -left-40 w-[520px] h-[520px] rounded-full bg-brand-red/20 blur-[120px]" />
        <div className="container-page relative grid lg:grid-cols-2 items-center gap-8 lg:gap-10 pt-8 pb-16 sm:pt-14 lg:min-h-[calc(100vh-100px)] lg:py-16">
          <div className="text-center lg:text-left order-2 lg:order-1">
            <Reveal>
              <span className="inline-flex items-center gap-2 glass rounded-full pl-1.5 pr-4 py-1.5 text-xs sm:text-sm font-semibold">
                <span className="badge-sale">New</span> Season stock just landed
              </span>
            </Reveal>
            <Reveal delay={100}>
              <h1 className="section-title mt-6 text-[3.6rem] leading-[0.9] sm:text-8xl xl:text-[8.5rem]">
                <span className="text-gradient block">Gear Up.</span>
                <span className="text-red-gradient block">Play Hard.</span>
                <span className="text-outline block text-[2.6rem] sm:text-6xl xl:text-7xl mt-1">Win Big.</span>
              </h1>
            </Reveal>
            <Reveal delay={200}>
              <p className="text-white/65 max-w-lg mx-auto lg:mx-0 mt-6 text-base sm:text-lg leading-relaxed">
                Cricket, badminton, football, fitness and more — genuine gear at honest prices. Order online,
                pay cash on delivery or pick up from our shop.
              </p>
            </Reveal>
            <Reveal delay={300}>
              <div className="flex flex-col sm:flex-row gap-3 justify-center lg:justify-start mt-8">
                <Link href="/products" className="btn-primary !px-8 !py-4 text-base">Shop Now →</Link>
                <Link href="/category/cricket" className="btn-ghost !px-8 !py-4 text-base">🏏 Cricket Gear</Link>
              </div>
            </Reveal>
            <Reveal delay={400}>
              <div className="mt-10 grid grid-cols-3 gap-3 max-w-lg mx-auto lg:mx-0">
                {[
                  [products.length, "+", "Products"],
                  [categories.length, "", "Sports"],
                  [siteConfig.freeShippingThreshold, "", "Free delivery above ₹"],
                ].map(([n, s, label]) => (
                  <div key={label} className="glass rounded-2xl px-3 py-3 text-center lg:text-left">
                    <p className="font-heading text-2xl sm:text-3xl">
                      {label.endsWith("₹") ? "₹" : ""}
                      <Counter to={n} suffix={s} />
                    </p>
                    <p className="text-[10px] sm:text-xs text-white/50 uppercase tracking-wider">{label.replace(" ₹", "")}</p>
                  </div>
                ))}
              </div>
            </Reveal>
          </div>
          <div className="order-1 lg:order-2 px-6 pt-6 sm:px-12 lg:px-0 lg:pt-0">
            <Hero3D categories={categories} />
          </div>
        </div>
      </section>

      {/* ================= TRUST BAR ================= */}
      <section className="border-y border-white/10 bg-white/[0.02]">
        <div className="container-page grid grid-cols-2 lg:grid-cols-4 divide-white/10 lg:divide-x">
          {[
            ["🚚", "Fast delivery", `Free above ${siteConfig.currency}${siteConfig.freeShippingThreshold}`],
            ["💵", "Cash on Delivery", "Or pay with any UPI app"],
            ["🏬", "Store pickup", "Collect from our shop — free"],
            ["💬", "WhatsApp support", "Quick replies, real people"],
          ].map(([icon, title, sub]) => (
            <div key={title} className="flex items-center gap-3 py-5 lg:px-6">
              <span className="text-2xl sm:text-3xl">{icon}</span>
              <div>
                <p className="font-bold text-sm sm:text-base">{title}</p>
                <p className="text-[11px] sm:text-xs text-white/50">{sub}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ================= CATEGORIES ================= */}
      <section className="container-page py-16 sm:py-24">
        <SectionHead eyebrow="Shop by sport" title="Pick Your" accent="Game" href="/products" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-5">
          {categories.map((c, i) => (
            <Reveal key={c.slug} delay={(i % 4) * 70} className="h-full">
              <CategoryCard category={c} />
            </Reveal>
          ))}
        </div>
      </section>

      {/* ================= PROMO BANNERS ================= */}
      <section className="container-page pb-16 sm:pb-24">
        <div className="grid md:grid-cols-2 gap-4 sm:gap-6">
          <Reveal>
            <PromoBanner
              href="/category/cricket"
              image={catImage("cricket")}
              eyebrow="Cricket season"
              title="Own the crease"
              text="English & Kashmir willow bats, leather balls, pads, gloves and full kits."
              cta="Shop cricket"
            />
          </Reveal>
          <Reveal delay={120}>
            <PromoBanner
              href="/category/badminton"
              image={catImage("badminton")}
              eyebrow="Court ready"
              title="Smash harder"
              text="Carbon rackets, feather & nylon shuttles and non-marking court shoes."
              cta="Shop badminton"
              align="right"
            />
          </Reveal>
        </div>
      </section>

      {/* ================= BESTSELLERS ================= */}
      <section className="container-page pb-16 sm:pb-24">
        <SectionHead eyebrow="Players' choice" title="Best" accent="Sellers" href="/products" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          {bestsellers.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* ================= SHOP BY BUDGET ================= */}
      <section className="container-page pb-16 sm:pb-24">
        <SectionHead eyebrow="Something for every pocket" title="Shop by" accent="Budget" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          {BUDGETS.map((b, i) => {
            const count = products.filter((p) => inBudget(p.price, b.slug)).length;
            return (
              <Reveal key={b.slug} delay={i * 80}>
                <Link
                  href={`/products?budget=${b.slug}`}
                  className="group card block p-5 sm:p-7 h-full overflow-hidden hover:-translate-y-1 transition-transform"
                >
                  <div className="absolute -right-8 -top-8 w-32 h-32 rounded-full bg-brand-red/20 blur-2xl group-hover:bg-brand-red/40 transition-colors" />
                  <p className="relative text-xs uppercase tracking-[0.2em] text-white/40">
                    {b.max === Infinity ? "Premium" : "Under"}
                  </p>
                  <p className="relative font-heading text-3xl sm:text-5xl mt-2">
                    {b.max === Infinity ? "₹2,500+" : `₹${(b.max + 1).toLocaleString("en-IN")}`}
                  </p>
                  <p className="relative text-xs sm:text-sm text-white/55 mt-2">{count} products</p>
                  <span className="relative inline-block mt-4 text-sm font-bold text-brand-red group-hover:translate-x-1 transition-transform">
                    Shop →
                  </span>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* ================= CRICKET CORNER ================= */}
      <section className="container-page pb-16 sm:pb-24">
        <SectionHead eyebrow={`${cricket.length} products`} title="Cricket" accent="Corner 🏏" href="/category/cricket" />
        <ProductRow items={cricket} />
      </section>

      {/* ================= TEAM KITS BANNER ================= */}
      <section className="container-page pb-16 sm:pb-24">
        <Reveal>
          <div className="relative overflow-hidden rounded-[2rem] border border-white/10">
            <Image src={catImage("football")} alt="" fill sizes="100vw" className="object-cover" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#4a0106] via-black/85 to-black/30" />
            <div className="relative grid lg:grid-cols-2 gap-8 p-8 sm:p-12 lg:p-16">
              <div>
                <span className="eyebrow">For schools, clubs & academies</span>
                <h2 className="section-title text-5xl sm:text-6xl lg:text-7xl mt-3 leading-[0.92]">
                  Team kits &<br />
                  <span className="text-red-gradient">bulk orders</span>
                </h2>
                <p className="text-white/70 mt-4 max-w-md">
                  Jerseys, balls, bats, nets and training gear for the whole squad. Tell us what you need and
                  we&apos;ll share a quote on WhatsApp.
                </p>
                <a
                  href={`https://wa.me/${siteConfig.whatsapp}?text=${encodeURIComponent("Hi RPM Sports Outlet! I'd like a quote for a team / bulk order.")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary mt-8 !px-8 !py-4"
                >
                  💬 Get a quote
                </a>
              </div>
              <ul className="grid grid-cols-2 gap-3 self-center">
                {[
                  ["👕", "Team jerseys"],
                  ["⚽", "Match balls"],
                  ["🏏", "Club cricket kits"],
                  ["🏸", "Academy rackets"],
                  ["🥅", "Nets & stumps"],
                  ["🏋️", "Gym equipment"],
                ].map(([i, t]) => (
                  <li key={t} className="glass rounded-2xl px-4 py-4 flex items-center gap-3 text-sm font-semibold">
                    <span className="text-2xl">{i}</span>
                    {t}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Reveal>
      </section>

      {/* ================= RACKET SPORTS ================= */}
      <section className="container-page pb-16 sm:pb-24">
        <SectionHead eyebrow="Badminton · Tennis · Table Tennis" title="Racket" accent="Sports 🏸" href="/category/badminton" />
        <ProductRow items={racketSports} />
      </section>

      {/* ================= HOT DEALS ================= */}
      {deals.length > 0 && (
        <section className="container-page pb-16 sm:pb-24">
          <SectionHead eyebrow="Biggest discounts" title="Hot" accent="Deals 🔥" href="/products" />
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {deals.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* ================= FITNESS BANNER + ROW ================= */}
      <section className="container-page pb-16 sm:pb-24">
        <div className="grid lg:grid-cols-3 gap-4 sm:gap-6 items-stretch">
          <Reveal className="h-full">
            <PromoBanner
              href="/category/fitness"
              image={catImage("fitness")}
              eyebrow="Home gym"
              title="Train anywhere"
              text="Dumbbells, kettlebells, yoga mats, resistance bands and more."
              cta="Shop fitness"
            />
          </Reveal>
          <div className="lg:col-span-2 grid grid-cols-2 gap-3 sm:gap-5">
            {fitness.slice(0, 4).map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      </section>

      {/* ================= TOP RATED ================= */}
      <section className="container-page pb-16 sm:pb-24">
        <SectionHead eyebrow="Highest rated" title="Top" accent="Rated ⭐" href="/products" />
        <ProductRow items={topRated} />
      </section>

      {/* ================= HOW TO ORDER ================= */}
      <section className="container-page pb-16 sm:pb-24">
        <SectionHead eyebrow="Simple & quick" title="How to" accent="Order" />
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          {[
            ["🛒", "Add to cart", "Pick your gear and tap “+ Add” or “Buy Now”."],
            ["👤", "Log in", "Create a free account in 30 seconds."],
            ["📝", "Checkout", "Add your address, choose delivery or pickup, COD or UPI."],
            ["✅", "Get it", "We confirm on WhatsApp and deliver to your door."],
          ].map(([icon, title, text], i) => (
            <Reveal key={title} delay={i * 90}>
              <div className="card p-5 sm:p-6 h-full">
                <div className="flex items-center justify-between">
                  <span className="w-12 h-12 rounded-2xl bg-gradient-to-br from-brand-red to-[#7a020a] flex items-center justify-center text-xl">
                    {icon}
                  </span>
                  <span className="font-heading text-5xl text-white/10">0{i + 1}</span>
                </div>
                <h3 className="font-bold text-lg mt-4">{title}</h3>
                <p className="text-sm text-white/55 mt-1">{text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ================= FAQ ================= */}
      <section className="container-page pb-16 sm:pb-24">
        <div className="grid lg:grid-cols-3 gap-8">
          <Reveal>
            <span className="eyebrow">Got questions?</span>
            <h2 className="section-title text-5xl sm:text-6xl mt-2">
              Frequently <span className="text-red-gradient">asked</span>
            </h2>
            <p className="text-white/55 mt-4 text-sm">
              Still unsure? Call us at {siteConfig.phone} or drop a message on WhatsApp.
            </p>
          </Reveal>
          <div className="lg:col-span-2 space-y-3">
            {FAQS.map(([q, a], i) => (
              <details key={q} className="card group p-0" open={i === 0}>
                <summary className="cursor-pointer list-none flex items-center justify-between gap-4 p-5 font-semibold [&::-webkit-details-marker]:hidden">
                  {q}
                  <span className="w-8 h-8 shrink-0 rounded-full border border-white/15 flex items-center justify-center text-brand-red transition-transform group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="px-5 pb-5 -mt-1 text-sm text-white/65 leading-relaxed">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ================= VISIT STORE ================= */}
      <section className="container-page pb-20">
        <Reveal>
          <div className="grid lg:grid-cols-2 rounded-[2rem] overflow-hidden border border-white/10 bg-gradient-to-br from-[#1a0204] to-black">
            <div className="p-8 sm:p-12">
              <span className="eyebrow">Come say hi</span>
              <h2 className="section-title text-5xl sm:text-6xl mt-2">
                Visit our <span className="text-red-gradient">store</span>
              </h2>
              <p className="text-white/60 mt-4">
                Try bats, feel the grip of a racket, find your shoe size — our team will help you pick the right gear.
              </p>
              <ul className="mt-6 space-y-3 text-sm">
                <li className="flex gap-3"><span>📍</span>{siteConfig.address}</li>
                <li className="flex gap-3"><span>🕒</span>{siteConfig.hours}</li>
                <li className="flex gap-3"><span>📞</span>{siteConfig.phone}</li>
              </ul>
              <div className="flex flex-col sm:flex-row gap-3 mt-8">
                <a href={`tel:${siteConfig.phone.replace(/\s/g, "")}`} className="btn-primary">📞 Call now</a>
                <a
                  href={`https://wa.me/${siteConfig.whatsapp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-ghost"
                >
                  💬 WhatsApp
                </a>
              </div>
            </div>
            <div className="min-h-[280px] lg:min-h-full">
              <iframe
                title="Store location"
                src={`https://www.google.com/maps?q=${encodeURIComponent(siteConfig.address)}&output=embed`}
                className="w-full h-full min-h-[280px] border-0 grayscale invert-[0.9] contrast-[0.9]"
                loading="lazy"
              />
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
