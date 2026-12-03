import React, { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import SearchBar from "../components/SearchBar";
import FilterBar from "../components/FilterBar";
import DiaryMasonryGrid from "../components/DiaryMasonryGrid";
import { MasonrySkeleton } from "../components/LoadingSkeleton";
import { useApp } from "../context/AppContext";

export default function Explore() {
  const { allDiaries, diariesLoading } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const destinationParam = searchParams.get("destination") || "";
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState([]);
  const [sort, setSort] = useState("latest");

  const toggleFilter = (f) => {
    if (f === null) return setFilters([]);
    setFilters((prev) => (prev.includes(f) ? prev.filter((x) => x !== f) : [...prev, f]));
  };

  const results = useMemo(() => {
    let list = [...allDiaries];

    if (destinationParam) {
      list = list.filter((d) => d.destination.toLowerCase() === destinationParam.toLowerCase());
    }

    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter(
        (d) =>
          d.title.toLowerCase().includes(q) ||
          d.destination.toLowerCase().includes(q) ||
          d.country.toLowerCase().includes(q) ||
          d.excerpt.toLowerCase().includes(q) ||
          (d.tags || []).some((t) => t.toLowerCase().includes(q))
      );
    }

    if (filters.length > 0) {
      list = list.filter((d) => {
        const tripMatch = filters.includes(d.tripType);
        const tagMatch = (d.tags || []).some((t) => filters.map((f) => f.toLowerCase()).includes(t.toLowerCase()));
        return tripMatch || tagMatch;
      });
    }

    if (sort === "popular") list.sort((a, b) => b.likes - a.likes);
    else if (sort === "saved") list.sort((a, b) => b.saves - a.saves);
    else list.sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));

    return list;
  }, [allDiaries, query, filters, sort, destinationParam]);

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12">
      <div className="max-w-2xl">
        <h1 className="font-display text-4xl sm:text-5xl text-ink">Explore Travel Stories</h1>
        <p className="text-muted mt-3 text-lg">
          Find journeys, memories and moments that inspire your next adventure.
        </p>
      </div>

      <div className="mt-8 flex flex-col gap-5">
        <div className="max-w-lg">
          <SearchBar value={query} onChange={setQuery} />
        </div>
        {destinationParam && (
          <button
            onClick={() => setSearchParams({})}
            className="self-start text-xs px-3 py-1.5 rounded-full bg-teal-50 text-teal-700 border border-teal-100"
          >
            Destination: {destinationParam} ✕
          </button>
        )}
        <FilterBar activeFilters={filters} onToggleFilter={toggleFilter} sort={sort} onSortChange={setSort} />
      </div>

      <div className="mt-9">
        {diariesLoading ? <MasonrySkeleton count={8} /> : <DiaryMasonryGrid diaries={results} />}
      </div>
    </div>
  );
}
