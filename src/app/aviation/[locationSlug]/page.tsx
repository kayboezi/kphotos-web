import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locationSlug: string }>;
}): Promise<Metadata> {
  const { locationSlug } = await params;
  const location = await prisma.location.findUnique({
    where: { slug: locationSlug },
    select: { name: true, description: true },
  });
  if (!location) return {};
  return { title: location.name, description: location.description ?? undefined };
}

export default async function LocationPage({
  params,
}: {
  params: Promise<{ locationSlug: string }>;
}) {
  const { locationSlug } = await params;
  const location = await prisma.location.findUnique({
    where: { slug: locationSlug },
    include: {
      visits: {
        orderBy: { date: "desc" },
        include: { _count: { select: { photos: { where: { status: "READY" } } } } },
      },
    },
  });

  if (!location) notFound();

  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-10">
      <Link href="/aviation" className="text-sm text-gray-500">
        ← Aviation
      </Link>
      <div>
        <h1 className="text-2xl font-semibold">{location.name}</h1>
        {location.description && <p className="mt-2 text-gray-600">{location.description}</p>}
      </div>

      <ul className="flex flex-col divide-y rounded border">
        {location.visits
          .filter((v) => v._count.photos > 0)
          .map((visit) => {
            const dateStr = visit.date.toISOString().slice(0, 10);
            return (
              <li key={visit.id}>
                <Link
                  href={`/aviation/${location.slug}/${dateStr}`}
                  className="flex items-center justify-between px-4 py-3 hover:bg-gray-50"
                >
                  <span>{new Date(visit.date).toLocaleDateString("de-CH")}</span>
                  <span className="text-sm text-gray-500">{visit._count.photos} Fotos</span>
                </Link>
              </li>
            );
          })}
        {location.visits.filter((v) => v._count.photos > 0).length === 0 && (
          <li className="px-4 py-3 text-sm text-gray-500">Noch keine Fotos für diesen Ort.</li>
        )}
      </ul>
    </main>
  );
}
