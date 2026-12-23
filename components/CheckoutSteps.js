const STEPS = ["Cart", "Details", "Confirmed"];

export default function CheckoutSteps({ current = 1 }) {
  return (
    <ol className="flex flex-wrap items-center gap-1.5 min-[375px]:gap-2 sm:gap-3 text-xs sm:text-sm">
      {STEPS.map((label, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <li key={label} className="flex items-center gap-1.5 min-[375px]:gap-2 sm:gap-3">
            <span
              className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold border ${
                done
                  ? "bg-brand-red border-brand-red text-white"
                  : active
                  ? "border-brand-red text-brand-red"
                  : "border-white/20 text-white/40"
              }`}
            >
              {done ? "✓" : i + 1}
            </span>
            <span className={active || done ? "text-white font-semibold" : "text-white/40"}>{label}</span>
            {i < STEPS.length - 1 && <span className="w-3 min-[375px]:w-6 sm:w-10 h-px bg-white/20" />}
          </li>
        );
      })}
    </ol>
  );
}
