"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { SEARCH_TYPE_LABELS, searchResultHref, type SearchResult } from "@/lib/search-shared";

export function SearchTypeahead() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (!query.trim()) {
      return;
    }
    debounceRef.current = setTimeout(() => {
      fetch(`/api/search?q=${encodeURIComponent(query)}`)
        .then((res) => res.json())
        .then((data) => setResults(data.results ?? []))
        .catch(() => setResults([]));
    }, 250);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [query]);

  const visibleResults = query.trim() ? results : [];

  function goTo(result: SearchResult) {
    setOpen(false);
    setQuery("");
    router.push(searchResultHref(result));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (visibleResults.length > 0) {
      goTo(visibleResults[0]);
    } else if (query.trim()) {
      setOpen(false);
      router.push(`/search?q=${encodeURIComponent(query)}`);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="relative ml-auto">
      <input
        type="search"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        placeholder="Suche…"
        className="w-48 rounded border px-3 py-1.5 text-sm"
      />
      {open && visibleResults.length > 0 && (
        <ul className="absolute right-0 z-10 mt-1 w-64 rounded border bg-[var(--background)] shadow-lg">
          {visibleResults.map((r) => (
            <li key={`${r.type}-${r.id}`}>
              <button
                type="button"
                onMouseDown={() => goTo(r)}
                className="flex w-full flex-col px-3 py-2 text-left text-sm hover:bg-gray-500/10"
              >
                <span>{r.label}</span>
                <span className="text-xs text-gray-500">
                  {SEARCH_TYPE_LABELS[r.type]}
                  {r.sublabel ? ` · ${r.sublabel}` : ""}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </form>
  );
}
