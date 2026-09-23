import React from "react";

export function CardSkeleton({ height = 260 }) {
  return (
    <div className="rounded-2xl overflow-hidden bg-white border border-line animate-pulse">
      <div className="bg-line/70" style={{ height }} />
      <div className="p-4 space-y-2.5">
        <div className="h-3.5 bg-line/80 rounded w-3/4" />
        <div className="h-3 bg-line/60 rounded w-1/2" />
        <div className="h-3 bg-line/50 rounded w-full" />
      </div>
    </div>
  );
}

export function MasonrySkeleton({ count = 8 }) {
  const heights = [260, 340, 300, 380, 240, 320, 280, 360];
  return (
    <div className="columns-1 sm:columns-2 lg:columns-3 xl:columns-4 gap-5 space-y-5">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="break-inside-avoid">
          <CardSkeleton height={heights[i % heights.length]} />
        </div>
      ))}
    </div>
  );
}
