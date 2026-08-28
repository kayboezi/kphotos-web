import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { searchAll } from "@/lib/search";
import { searchResultHref, SEARCH_TYPE_LABELS } from "@/lib/search-shared";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}): Promise<Metadata> {
  const { q } = await searchParams;
  return { title: q ? `Suche: ${q}` : "Suche" };
}

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const query = (q ?? "").trim();

  if (!query) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-10">
        <h1 className="text-2xl font-semibold">Suche</h1>
        <p className="mt-2 text-gray-500">Bitte einen Suchbegriff eingeben.</p>
      </main>
    );
  }

  const results = await searchAll(query);

  const isClearTopHit =
    results.length === 1 ||
    (results.length >= 2 && results[0].similarity - results[1].similarity >= 0.2);

  if (isClearTopHit) {
    redirect(searchResultHref(results[0]));
  }

  return (
    <main className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="text-2xl font-semibold">Suche: &quot;{query}&quot;</h1>
      <ul className="mt-4 flex flex-col divide-y rounded border">
        {results.map((r) => (
          <li key={`${r.type}-${r.id}`}>
            <Link href={searchResultHref(r)} className="flex flex-col px-4 py-3 hover:bg-gray-50">
              <span>{r.label}</span>
              <span className="text-sm text-gray-500">
                {SEARCH_TYPE_LABELS[r.type]}
                {r.sublabel ? ` · ${r.sublabel}` : ""}
              </span>
            </Link>
          </li>
        ))}
        {results.length === 0 && (
          <li className="px-4 py-3 text-sm text-gray-500">Keine Treffer.</li>
        )}
      </ul>
    </main>
  );
}
