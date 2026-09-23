import React from "react";
import { ChevronDown } from "lucide-react";

export const TRIP_TYPES = ["Solo", "Couple", "Friends", "Family"];
export const MOODS = ["Adventure", "Beach", "Mountains", "City", "Nature", "Culture"];
export const SORT_OPTIONS = [
  { value: "latest", label: "Latest" },
  { value: "popular", label: "Popular" },
  { value: "saved", label: "Most Saved" },
];

export function Pill({ active, onClick, children }) {
  return (
    <button
      onClick={onClick}
      className={`shrink-0 text-sm px-4 py-2 rounded-full border transition-colors whitespace-nowrap ${
        active
          ? "bg-teal-600 border-teal-600 text-paper"
          : "bg-white border-line text-ink/75 hover:border-ink/30"
      }`}
    >
      {children}
    </button>
  );
}

export default function FilterBar({ activeFilters, onToggleFilter, sort, onSortChange }) {
  const allFilters = [...TRIP_TYPES, ...MOODS];

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        <Pill active={activeFilters.length === 0} onClick={() => onToggleFilter(null)}>
          All
        </Pill>
        {allFilters.map((f) => (
          <Pill key={f} active={activeFilters.includes(f)} onClick={() => onToggleFilter(f)}>
            {f}
          </Pill>
        ))}
      </div>
      <div className="flex items-center justify-end">
        <div className="relative inline-block">
          <select
            value={sort}
            onChange={(e) => onSortChange(e.target.value)}
            className="appearance-none bg-white border border-line rounded-full pl-4 pr-9 py-2 text-sm focus:outline-none focus:border-teal-400 cursor-pointer"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                Sort: {opt.label}
              </option>
            ))}
          </select>
          <ChevronDown size={14} className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-muted" />
        </div>
      </div>
    </div>
  );
}
