import React, { useState } from "react";
import DestinationCard from "../components/DestinationCard";
import SearchBar from "../components/SearchBar";
import { destinations } from "../data/destinations";

export default function Destinations() {
  const [query, setQuery] = useState("");
  const filtered = destinations.filter(
    (d) =>
      d.name.toLowerCase().includes(query.toLowerCase()) ||
      d.country.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12">
      <div className="max-w-2xl">
        <h1 className="font-display text-4xl sm:text-5xl text-ink">Destinations</h1>
        <p className="text-muted mt-3 text-lg">
          Sixteen places, hundreds of stories. Pick one and see where it takes you.
        </p>
      </div>
      <div className="mt-7 max-w-md">
        <SearchBar value={query} onChange={setQuery} placeholder="Search a destination..." />
      </div>
      <div className="mt-9 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
        {filtered.map((d, i) => (
          <DestinationCard destination={d} key={d.id} index={i} />
        ))}
      </div>
      {filtered.length === 0 && (
        <p className="text-muted text-center py-16">No destinations match "{query}" yet.</p>
      )}
    </div>
  );
}
