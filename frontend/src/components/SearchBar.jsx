import React from "react";
import { Search, X } from "lucide-react";

export default function SearchBar({ value, onChange, placeholder = "Search stories, places, moods..." }) {
  return (
    <div className="relative w-full">
      <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full bg-white border border-line rounded-full pl-11 pr-10 py-3 text-sm placeholder:text-muted/80 focus:outline-none focus:border-teal-400 focus:ring-2 focus:ring-teal-400/20 transition-shadow"
      />
      {value && (
        <button
          onClick={() => onChange("")}
          aria-label="Clear search"
          className="absolute right-3.5 top-1/2 -translate-y-1/2 w-6 h-6 flex items-center justify-center rounded-full hover:bg-ink/5"
        >
          <X size={14} />
        </button>
      )}
    </div>
  );
}
