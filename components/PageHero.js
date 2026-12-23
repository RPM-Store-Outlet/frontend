import Image from "next/image";

// Shared banner for inner pages: photo backdrop, red glow and a big title.
export default function PageHero({ eyebrow, title, accent, subtitle, image, icon, children }) {
  return (
    <section className="relative overflow-hidden border-b border-white/10">
      {image && (
        <Image src={image} alt="" fill sizes="100vw" priority className="object-cover opacity-30 scale-105" />
      )}
      <div className="absolute inset-0 bg-gradient-to-r from-black via-black/85 to-black/40" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#060606] via-transparent to-transparent" />
      <div className="absolute -right-24 -top-24 w-96 h-96 rounded-full bg-brand-red/25 blur-[110px]" />

      <div className="container-page relative py-12 sm:py-20">
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <div className="flex items-center gap-4 mt-3">
          {icon && (
            <span className="hidden sm:flex w-20 h-20 rounded-3xl glass items-center justify-center text-5xl shadow-[0_20px_50px_-15px_rgba(227,6,19,0.6)] rotate-[-6deg]">
              {icon}
            </span>
          )}
          <h1 className="section-title text-5xl sm:text-7xl">
            <span className="text-gradient">{title}</span> {accent && <span className="text-red-gradient">{accent}</span>}
          </h1>
        </div>
        {subtitle && <p className="text-white/60 mt-4 max-w-xl text-sm sm:text-base">{subtitle}</p>}
        {children}
      </div>
    </section>
  );
}
