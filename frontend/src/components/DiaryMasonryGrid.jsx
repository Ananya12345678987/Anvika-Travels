import React from "react";
import DiaryCard from "./DiaryCard";
import EmptyState from "./EmptyState";
import { Compass } from "lucide-react";

export default function DiaryMasonryGrid({ diaries, emptyTitle = "No stories found", emptyText = "Try adjusting your filters or search." }) {
  if (!diaries || diaries.length === 0) {
    return <EmptyState icon={Compass} title={emptyTitle} text={emptyText} />;
  }
  return (
    <div className="columns-1 sm:columns-2 lg:columns-3 xl:columns-4 gap-5">
      {diaries.map((diary, i) => (
        <DiaryCard diary={diary} key={diary.id} index={i} />
      ))}
    </div>
  );
}
