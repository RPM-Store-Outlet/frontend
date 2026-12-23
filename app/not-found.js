import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container-page py-28 text-center">
      <p className="font-heading text-[8rem] sm:text-[12rem] leading-none text-red-gradient">404</p>
      <h1 className="section-title text-4xl mt-2">Out of bounds!</h1>
      <p className="text-white/50 mt-3 mb-8">This page went outside the line. Let&apos;s get you back in the game.</p>
      <Link href="/" className="btn-primary">
        Back to Home
      </Link>
    </div>
  );
}
