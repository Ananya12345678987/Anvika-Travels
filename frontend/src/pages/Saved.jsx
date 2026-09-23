import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Bookmark } from "lucide-react";
import SearchBar from "../components/SearchBar";
import DiaryMasonryGrid from "../components/DiaryMasonryGrid";
import EmptyState from "../components/EmptyState";
import Button from "../components/Button";
import { useApp } from "../context/AppContext";

export default function Saved() {
  const { savedIds, allDiaries } = useApp();
  const [query, setQuery] = useState("");

  const saved = allDiaries.filter((d) => savedIds.includes(d.id));
  const filtered = saved.filter((d) => d.title.toLowerCase().includes(query.toLowerCase()) || d.destination.toLowerCase().includes(query.toLowerCase()));

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12">
      <h1 className="font-display text-4xl sm:text-5xl text-ink">Stories I Want to Remember</h1>
      <p className="text-muted mt-3 text-lg">Every diary you've tucked away for later, in one place.</p>

      {saved.length > 0 && (
        <div className="mt-7 max-w-md">
          <SearchBar value={query} onChange={setQuery} placeholder="Search your saved stories..." />
        </div>
      )}

      <div className="mt-9">
        {saved.length === 0 ? (
          <EmptyState
            icon={Bookmark}
            title="Nothing saved yet"
            text="Tap the bookmark on any story to keep it here for later."
            action={
              <Button as={Link} to="/explore" variant="primary">
                Explore Diaries
              </Button>
            }
          />
        ) : (
          <DiaryMasonryGrid diaries={filtered} emptyTitle="No matches" emptyText="Try a different search term." />
        )}
      </div>
    </div>
  );
}
