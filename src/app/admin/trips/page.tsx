import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { createTrip } from "@/app/_actions/trips";

export default async function TripsPage() {
  const trips = await prisma.trip.findMany({
    orderBy: { startDate: "desc" },
    include: { _count: { select: { photos: true } } },
  });

  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col gap-6 px-4 py-10">
      <Link href="/admin" className="text-sm text-gray-500">
        ← Dashboard
      </Link>
      <h1 className="text-xl font-semibold">Trips</h1>

      <ul className="flex flex-col divide-y rounded border">
        {trips.map((trip) => (
          <li key={trip.id}>
            <Link
              href={`/admin/trips/${trip.id}`}
              className="flex items-center justify-between px-4 py-3 hover:bg-gray-50"
            >
              <span>{trip.name}</span>
              <span className="text-sm text-gray-500">{trip._count.photos} Fotos</span>
            </Link>
          </li>
        ))}
        {trips.length === 0 && (
          <li className="px-4 py-3 text-sm text-gray-500">Noch keine Trips angelegt.</li>
        )}
      </ul>

      <form action={createTrip} className="flex flex-col gap-3 rounded border p-4">
        <h2 className="font-medium">Neuer Trip</h2>
        <input name="name" placeholder="Name" required className="rounded border px-3 py-2" />
        <div className="flex gap-3">
          <input type="date" name="startDate" className="flex-1 rounded border px-3 py-2" />
          <input type="date" name="endDate" className="flex-1 rounded border px-3 py-2" />
        </div>
        <textarea
          name="description"
          placeholder="Beschreibung (optional)"
          className="rounded border px-3 py-2"
        />
        <button type="submit" className="rounded bg-black px-3 py-2 text-white">
          Anlegen
        </button>
      </form>
    </main>
  );
}
