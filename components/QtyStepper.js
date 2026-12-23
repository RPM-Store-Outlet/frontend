"use client";

export default function QtyStepper({ value, onChange, max = 99, size = "sm" }) {
  const btn = size === "sm" ? "w-8 h-8" : "w-11 h-11";
  return (
    <div className="inline-flex items-center rounded-lg border border-white/15 bg-white/5">
      <button
        type="button"
        onClick={() => onChange(value - 1)}
        className={`${btn} font-bold text-white/80 hover:text-brand-red`}
        aria-label="Decrease quantity"
      >
        −
      </button>
      <span className="w-7 text-center text-sm font-bold">{value}</span>
      <button
        type="button"
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        className={`${btn} font-bold text-white/80 hover:text-brand-red disabled:opacity-30`}
        aria-label="Increase quantity"
      >
        +
      </button>
    </div>
  );
}
