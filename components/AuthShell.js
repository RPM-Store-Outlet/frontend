import Image from "next/image";
import Link from "next/link";
import { categories } from "@/lib/products";

// Two-column layout shared by the login and signup pages.
export default function AuthShell({ title, subtitle, children, footer }) {
  const photo = categories.find((c) => c.slug === "cricket")?.image;

  return (
    <div className="container-page py-8 sm:py-14">
      <div className="mx-auto max-w-5xl grid lg:grid-cols-2 rounded-3xl overflow-hidden border border-white/10 bg-[#0d0d0d] shadow-[0_40px_100px_-40px_rgba(227,6,19,0.45)]">
        {/* Visual side */}
        <div className="relative hidden lg:flex flex-col justify-between p-10 min-h-[560px]">
          {photo && <Image src={photo} alt="" fill sizes="50vw" className="object-cover opacity-50" priority />}
          <div className="absolute inset-0 bg-gradient-to-br from-brand-red/70 via-black/70 to-black" />
          <Link href="/" className="relative flex items-center gap-3">
            <Image src="/images/logo-circle.jpg" alt="RPM Sports Outlet" width={48} height={48} className="rounded-full ring-2 ring-white/40" />
            <span className="font-heading text-2xl">RPM <span className="text-white/80">Sports</span></span>
          </Link>
          <div className="relative">
            <h2 className="section-title text-5xl leading-[0.95]">
              Gear up.<br />Play hard.
            </h2>
            <ul className="mt-6 space-y-2 text-sm text-white/80">
              <li>✓ Track all your orders in one place</li>
              <li>✓ Faster checkout with saved details</li>
              <li>✓ Cash on Delivery & UPI</li>
            </ul>
          </div>
        </div>

        {/* Form side */}
        <div className="p-6 sm:p-10 flex flex-col justify-center">
          <div className="lg:hidden flex justify-center mb-6">
            <Image src="/images/logo-circle.jpg" alt="RPM Sports Outlet" width={64} height={64} className="rounded-full ring-2 ring-brand-red/60" />
          </div>
          <h1 className="section-title text-4xl sm:text-5xl text-center lg:text-left">{title}</h1>
          {subtitle && <p className="text-white/55 text-sm mt-2 text-center lg:text-left">{subtitle}</p>}
          <div className="mt-8">{children}</div>
          {footer && <div className="mt-6 text-center text-sm text-white/60">{footer}</div>}
        </div>
      </div>
    </div>
  );
}
