import React from "react";
import { Lightbulb } from "lucide-react";

export default function TravelTipCard({ tips }) {
  if (!tips || tips.length === 0) return null;
  return (
    <div className="bg-amber-50 rounded-2xl border border-amber-100 p-6">
      <h3 className="font-display text-xl text-ink mb-4 flex items-center gap-2">
        <Lightbulb size={19} className="text-amber-500" />
        What made the trip easier
      </h3>
      <ul className="space-y-3">
        {tips.map((tip, i) => (
          <li key={i} className="flex gap-3 text-sm text-ink/85 leading-relaxed">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 mt-1.5 shrink-0" />
            {tip}
          </li>
        ))}
      </ul>
    </div>
  );
}
