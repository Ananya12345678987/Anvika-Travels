import React from "react";
import { formatCurrency } from "../utils/format";

const LABELS = {
  accommodation: "Accommodation",
  food: "Food",
  transport: "Transport",
  activities: "Activities",
  other: "Other",
};

const COLORS = {
  accommodation: "bg-teal-500",
  food: "bg-amber-400",
  transport: "bg-clay-400",
  activities: "bg-teal-300",
  other: "bg-line",
};

export default function BudgetCard({ budget }) {
  if (!budget) return null;
  const entries = Object.entries(budget).filter(([, v]) => v > 0);
  const total = entries.reduce((sum, [, v]) => sum + v, 0);
  if (total === 0) return null;

  return (
    <div className="bg-white rounded-2xl border border-line p-6">
      <h3 className="font-display text-xl text-ink mb-4">Trip Budget</h3>
      <div className="flex h-2.5 rounded-full overflow-hidden mb-5">
        {entries.map(([key, value]) => (
          <div key={key} className={COLORS[key]} style={{ width: `${(value / total) * 100}%` }} />
        ))}
      </div>
      <div className="space-y-2.5">
        {entries.map(([key, value]) => (
          <div key={key} className="flex items-center justify-between text-sm">
            <span className="flex items-center gap-2 text-ink/80">
              <span className={`w-2 h-2 rounded-full ${COLORS[key]}`} />
              {LABELS[key]}
            </span>
            <span className="tabular-nums text-ink">{formatCurrency(value)}</span>
          </div>
        ))}
      </div>
      <div className="flex items-center justify-between mt-4 pt-4 border-t border-line font-medium">
        <span>Total</span>
        <span className="tabular-nums">{formatCurrency(total)}</span>
      </div>
    </div>
  );
}
