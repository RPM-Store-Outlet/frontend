import Image from "next/image";
import Link from "next/link";
import PageHero from "@/components/PageHero";
import Reveal from "@/components/Reveal";
import TiltCard from "@/components/TiltCard";
import CategoryCard from "@/components/CategoryCard";
import { getCatalog } from "@/lib/store-data";

export const revalidate = 60;

export const metadata = {
  title: "About Us — RPM Sports Outlet",
  description: "Learn more about RPM Sports Outlet and what we stand for.",
};

export default async function AboutPage() {
  const { categories } = await getCatalog();
  return (
    <div>
      <PageHero
        eyebrow="Our story"
        title="Built for"
        accent="Players"
        subtitle="Your one-stop shop for every sport — from the cricket crease to the badminton court, the football field to the home gym."
        image={categories[0].image}
      />

      <section className="container-page py-16 sm:py-24 grid lg:grid-cols-2 gap-12 items-center">
        <Reveal className="scene">
          <TiltCard className="relative mx-auto w-64 sm:w-80 aspect-square rounded-full" max={12}>
            <div className="absolute -inset-6 rounded-full bg-brand-red/30 blur-3xl animate-glow" />
            <div className="relative w-full h-full rounded-full overflow-hidden ring-4 ring-brand-red/60 shadow-[0_40px_100px_-30px_rgba(227,6,19,0.8)]">
              <Image src="/images/logo-circle.jpg" alt="RPM Sports Outlet" fill sizes="320px" className="object-cover" />
            </div>
          </TiltCard>
        </Reveal>

        <Reveal delay={120} className="space-y-5 text-white/70 leading-relaxed">
          <h2 className="section-title text-4xl sm:text-5xl text-white">
            More than a <span className="text-red-gradient">sports shop</span>
          </h2>
          <p>
            RPM Sports Outlet was started with one simple goal: to make quality sports equipment easily
            accessible to every player, at every level — from weekend gully cricketers to serious club athletes.
          </p>
          <p>
            We stock everything you need across cricket, badminton, football, basketball, volleyball, table
            tennis, tennis and fitness — carefully chosen for durability, performance and value.
          </p>
          <p>
            Kitting out a whole team or buying your first racket? Our team will help you pick the right
            gear — just message us on WhatsApp or drop by the store.
          </p>
          <Link href="/contact" className="btn-primary !mt-8">Get in touch →</Link>
        </Reveal>
      </section>

      <section className="container-page pb-16 sm:pb-24 grid sm:grid-cols-3 gap-4 sm:gap-6">
        {[
          ["🏆", "Quality First", "Every product is checked for build quality before it reaches our shelves."],
          ["💰", "Honest Pricing", "No hidden costs — just fair prices on genuine sports equipment."],
          ["🤝", "Personal Service", "Need advice on what to buy? We're one WhatsApp message away."],
        ].map(([icon, title, text], i) => (
          <Reveal key={title} delay={i * 100}>
            <TiltCard className="card p-6 sm:p-8 h-full" max={10}>
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-brand-red to-[#7a020a] flex items-center justify-center text-2xl shadow-[0_12px_30px_-10px_rgba(227,6,19,0.8)] depth-2">
                {icon}
              </div>
              <h3 className="font-heading text-2xl mt-5 depth-1">{title}</h3>
              <p className="text-sm text-white/50 mt-2 depth-1">{text}</p>
            </TiltCard>
          </Reveal>
        ))}
      </section>

      <section className="container-page pb-20">
        <Reveal>
          <span className="eyebrow">What we stock</span>
          <h2 className="section-title text-4xl sm:text-5xl mt-3 mb-8">
            Every <span className="text-red-gradient">sport</span>
          </h2>
        </Reveal>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-5">
          {categories.map((c, i) => (
            <Reveal key={c.slug} delay={(i % 4) * 80}>
              <CategoryCard category={c} />
            </Reveal>
          ))}
        </div>
      </section>
    </div>
  );
}
