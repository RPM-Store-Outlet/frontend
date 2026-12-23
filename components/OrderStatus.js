import { ORDER_STATUS, STATUS_STEPS } from "@/lib/orders";

const TONES = {
  amber: "bg-amber-400/10 text-amber-300 border-amber-400/30",
  blue: "bg-sky-400/10 text-sky-300 border-sky-400/30",
  green: "bg-emerald-400/10 text-emerald-300 border-emerald-400/30",
  red: "bg-red-500/10 text-red-300 border-red-500/30",
};

export function StatusBadge({ status }) {
  const s = ORDER_STATUS[status] || { label: status, tone: "amber" };
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold ${TONES[s.tone]}`}>
      {s.label}
    </span>
  );
}

// Step-by-step progress bar: Placed → Confirmed → Packed → Out for delivery → Delivered
export function StatusTracker({ status, deliveryMethod }) {
  if (status === "cancelled") {
    return <p className="text-sm text-red-300">This order was cancelled.</p>;
  }
  const steps = deliveryMethod === "pickup" ? STATUS_STEPS.filter((s) => s !== "shipped") : STATUS_STEPS;
  const current = steps.indexOf(status);
  const label = (s) => (deliveryMethod === "pickup" && s === "delivered" ? "Collected" : ORDER_STATUS[s].label);

  return (
    <ol className="flex items-start">
      {steps.map((s, i) => {
        const done = i <= current;
        return (
          <li key={s} className="flex-1 flex flex-col items-center text-center relative">
            {i > 0 && (
              <span className={`absolute top-3 right-1/2 w-full h-0.5 -z-0 ${i <= current ? "bg-brand-red" : "bg-white/15"}`} />
            )}
            <span
              className={`relative z-10 w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold border-2 ${
                done ? "bg-brand-red border-brand-red text-white" : "bg-[#0d0d0d] border-white/20 text-white/40"
              }`}
            >
              {done ? "✓" : i + 1}
            </span>
            <span className={`mt-2 text-[10px] sm:text-xs leading-tight px-1 ${done ? "text-white" : "text-white/40"}`}>{label(s)}</span>
          </li>
        );
      })}
    </ol>
  );
}
