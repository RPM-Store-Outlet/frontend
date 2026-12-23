"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";

// Layered 3D hero: spinning rings around the logo, photo cards floating at
// different depths, and the whole scene leaning toward the mouse.
export default function Hero3D({ categories = [] }) {
  const pick = (slug) => categories.find((c) => c.slug === slug)?.image;
  const sceneRef = useRef(null);

  useEffect(() => {
    const el = sceneRef.current;
    if (!el) return;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduced) return;

    let raf = 0;
    function onMove(e) {
      const x = e.clientX / window.innerWidth - 0.5;
      const y = e.clientY / window.innerHeight - 0.5;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        el.style.setProperty("--sry", `${-14 + x * 22}deg`);
        el.style.setProperty("--srx", `${8 - y * 14}deg`);
      });
    }
    window.addEventListener("mousemove", onMove, { passive: true });
    return () => {
      window.removeEventListener("mousemove", onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div className="scene relative mx-auto w-full max-w-[520px] aspect-square select-none">
      {/* glow */}
      <div className="absolute inset-[12%] rounded-full bg-brand-red/40 blur-[80px] animate-glow" />

      <div ref={sceneRef} className="scene-inner absolute inset-0">
        {/* rotating rings */}
        <div className="absolute inset-[14%]" style={{ transformStyle: "preserve-3d" }}>
          <div className="ring-3d animate-ring-a" />
        </div>
        <div className="absolute inset-[20%]" style={{ transformStyle: "preserve-3d" }}>
          <div className="ring-3d animate-ring-b !border-white/25 !shadow-none" />
        </div>

        {/* center logo disc */}
        <div
          className="absolute left-1/2 top-1/2 w-[42%] aspect-square"
          style={{ transform: "translate(-50%, -50%) translateZ(60px)" }}
        >
          <div className="relative w-full h-full rounded-full overflow-hidden ring-4 ring-brand-red/60 shadow-[0_30px_80px_-20px_rgba(227,6,19,0.7)]">
            <Image src="/images/logo-circle.jpg" alt="RPM Sports Outlet" fill sizes="240px" className="object-cover" priority />
            <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/10 to-white/25" />
          </div>
        </div>

        {/* floating photo cards */}
        <div
          className="float-card w-[36%] aspect-[4/5] left-[0%] top-[6%]"
          style={{ transform: "translateZ(-30px) rotateY(18deg) rotateZ(-6deg)", animationDelay: "0s" }}
        >
          <Image src={pick("cricket")} alt="Cricket bat and ball" fill sizes="200px" className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
          <span className="absolute bottom-2 left-2 sm:left-3 font-heading text-sm min-[375px]:text-base sm:text-xl">Cricket</span>
        </div>

        <div
          className="float-card w-[32%] aspect-[4/5] right-[0%] top-[2%]"
          style={{ transform: "translateZ(20px) rotateY(-16deg) rotateZ(5deg)", animationDelay: "-2.2s" }}
        >
          <Image src={pick("badminton")} alt="Badminton racket and shuttles" fill sizes="200px" className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
          <span className="absolute bottom-2 left-2 sm:left-3 font-heading text-sm min-[375px]:text-base sm:text-xl">Badminton</span>
        </div>

        <div
          className="float-card w-[38%] aspect-[5/4] right-[2%] bottom-[4%]"
          style={{ transform: "translateZ(110px) rotateY(-10deg) rotateZ(-3deg)", animationDelay: "-4s" }}
        >
          <Image src={pick("football")} alt="Football on grass" fill sizes="220px" className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
          <span className="absolute bottom-2 left-2 sm:left-3 font-heading text-sm min-[375px]:text-base sm:text-xl">Football</span>
        </div>

        <div
          className="float-card w-[30%] aspect-square left-[4%] bottom-[6%]"
          style={{ transform: "translateZ(70px) rotateY(14deg) rotateZ(4deg)", animationDelay: "-5.5s" }}
        >
          <Image src={pick("fitness")} alt="Gym dumbbells" fill sizes="180px" className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
          <span className="absolute bottom-2 left-2 sm:left-3 font-heading text-sm min-[375px]:text-base sm:text-xl">Fitness</span>
        </div>

        {/* floating chips */}
        <div
          className="absolute left-[30%] top-[-2%] glass rounded-full px-3 py-1.5 text-[11px] sm:text-xs font-bold whitespace-nowrap shadow-xl"
          style={{ transform: "translateZ(150px)", animation: "bob 6s ease-in-out infinite" }}
        >
          🔥 Up to 40% OFF
        </div>
        <div
          className="absolute right-[24%] bottom-[-3%] glass rounded-full px-3 py-1.5 text-[11px] sm:text-xs font-bold whitespace-nowrap shadow-xl"
          style={{ transform: "translateZ(170px)", animation: "bob 6s ease-in-out infinite", animationDelay: "-3s" }}
        >
          ⭐ 4.8 rated by players
        </div>
      </div>
    </div>
  );
}
