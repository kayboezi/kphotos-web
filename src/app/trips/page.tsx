import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Trips",
};

export default async function TripsPage() {
  const trips = await prisma.trip.findMany({
    orderBy: { startDate: "desc" },
    include: { _count: { select: { photos: { where: { status: "READY" } } } } },
  });
  const visibleTrips = trips.filter((t) => t._count.photos > 0);

  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-10">
      <h1 className="text-2xl font-semibold">Trips</h1>

      <ul className="flex flex-col divide-y rounded border">
        {visibleTrips.map((trip) => (
          <li key={trip.id}>
            <Link
              href={`/trips/${trip.slug}`}
              className="flex items-center justify-between px-4 py-3 hover:bg-gray-50"
            >
              <span>{trip.name}</span>
              <span className="text-sm text-gray-500">{trip._count.photos} Fotos</span>
            </Link>
          </li>
        ))}
        {visibleTrips.length === 0 && (
          <li className="px-4 py-3 text-sm text-gray-500">Noch keine Trips.</li>
        )}
      </ul>
    </main>
  );
}
