import React from "react";
import { Link } from "react-router-dom";

export default function Logo({ className = "", light = false }) {
  return (
    <Link
      to="/"
      className={`inline-flex items-center gap-2 group select-none ${className}`}
      aria-label="Travel Diaries home"
    >
      <svg width="26" height="26" viewBox="0 0 26 26" fill="none" className="shrink-0">
        <circle
          cx="13"
          cy="13"
          r="11.5"
          stroke={light ? "#FBF8F3" : "#245A4C"}
          strokeWidth="1.4"
        />
        <path
          d="M18 8.2 L14.4 15 L8 18 L11.6 11.2 Z"
          fill="#D69423"
          className="transition-transform duration-500 origin-center group-hover:rotate-[24deg]"
        />
      </svg>
      <span
        className={`font-display text-[1.28rem] leading-none tracking-tight ${
          light ? "text-paper" : "text-ink"
        }`}
      >
        Travel <span className="italic font-normal">Diaries</span>
      </span>
    </Link>
  );
}
