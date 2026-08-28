import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { PhotoLightboxGrid } from "@/components/PhotoLightboxGrid";
import { toLightboxPhoto } from "@/lib/photo-display";

const CATEGORIES = [
  { value: "MILITARY", label: "Militär" },
  { value: "COMMERCIAL", label: "Kommerziell" },
  { value: "PRIVATE", label: "Privat" },
] as const;

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}): Promise<Metadata> {
  const { category } = await searchParams;
  const label = CATEGORIES.find((c) => c.value === category)?.label;
  return { title: label ? `Aviation — ${label}` : "Aviation" };
}

export default async function AviationOverviewPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;

  if (category) {
    const photos = await prisma.photo.findMany({
      where: { status: "READY", operatorCategory: category as "MILITARY" | "COMMERCIAL" | "PRIVATE" | "OTHER" },
      orderBy: { createdAt: "desc" },
      take: 60,
      include: {
        aircraftType: true,
        airline: true,
        visit: { include: { location: true } },
      },
    });
    const label = CATEGORIES.find((c) => c.value === category)?.label ?? category;

    return (
      <main className="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-10">
        <Link href="/aviation" className="text-sm text-gray-500">
          ← Aviation
        </Link>
        <h1 className="text-2xl font-semibold">Kategorie: {label}</h1>
        <PhotoLightboxGrid
          photos={photos.map((p) =>
            toLightboxPhoto(p, p.visit ? `${p.visit.location.name}, ${new Date(p.visit.date).toLocaleDateString("de-CH")}` : undefined),
          )}
        />
      </main>
    );
  }

  const locations = await prisma.location.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { visits: true } } },
  });
  const chLocations = locations.filter((l) => l.countryCode === "CH");
  const intlLocations = locations.filter((l) => l.countryCode !== "CH");

  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-8 px-4 py-10">
      <h1 className="text-2xl font-semibold">Aviation</h1>

      <div className="flex gap-3">
        {CATEGORIES.map((c) => (
          <Link
            key={c.value}
            href={`/aviation?category=${c.value}`}
            className="rounded border px-3 py-1.5 text-sm hover:bg-gray-50"
          >
            {c.label}
          </Link>
        ))}
      </div>

      <section>
        <h2 className="mb-3 text-lg font-medium">Schweiz</h2>
        <LocationList locations={chLocations} />
      </section>

      <section>
        <h2 className="mb-3 text-lg font-medium">International</h2>
        <LocationList locations={intlLocations} />
      </section>
    </main>
  );
}

function LocationList({
  locations,
}: {
  locations: { id: string; slug: string; name: string; countryCode: string; _count: { visits: number } }[];
}) {
  if (locations.length === 0) {
    return <p className="text-sm text-gray-500">Noch keine Orte.</p>;
  }
  return (
    <ul className="flex flex-col divide-y rounded border">
      {locations.map((location) => (
        <li key={location.id}>
          <Link
            href={`/aviation/${location.slug}`}
            className="flex items-center justify-between px-4 py-3 hover:bg-gray-50"
          >
            <span>{location.name}</span>
            <span className="text-sm text-gray-500">{location._count.visits} Besuche</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
