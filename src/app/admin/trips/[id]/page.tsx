import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { updateTrip, deleteTrip } from "@/app/_actions/trips";
import { PhotoGrid } from "@/app/admin/_components/PhotoGrid";

export default async function TripDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [trip, aircraftTypes, airlines] = await Promise.all([
    prisma.trip.findUnique({
      where: { id },
      include: { photos: { orderBy: { createdAt: "desc" } } },
    }),
    prisma.aircraftType.findMany({ orderBy: { displayName: "asc" } }),
    prisma.airline.findMany({ orderBy: { name: "asc" } }),
  ]);

  if (!trip) notFound();

  const updateTripWithId = updateTrip.bind(null, trip.id);
  const deleteTripWithId = deleteTrip.bind(null, trip.id);

  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col gap-6 px-4 py-10">
      <Link href="/admin/trips" className="text-sm text-gray-500">
        ← Trips
      </Link>
      <h1 className="text-xl font-semibold">{trip.name}</h1>

      <form action={updateTripWithId} className="flex flex-col gap-3 rounded border p-4">
        <input name="name" defaultValue={trip.name} required className="rounded border px-3 py-2" />
        <div className="flex gap-3">
          <input
            type="date"
            name="startDate"
            defaultValue={trip.startDate?.toISOString().slice(0, 10) ?? ""}
            className="flex-1 rounded border px-3 py-2"
          />
          <input
            type="date"
            name="endDate"
            defaultValue={trip.endDate?.toISOString().slice(0, 10) ?? ""}
            className="flex-1 rounded border px-3 py-2"
          />
        </div>
        <textarea
          name="description"
          defaultValue={trip.description ?? ""}
          className="rounded border px-3 py-2"
        />
        <button type="submit" className="rounded bg-black px-3 py-2 text-white">
          Speichern
        </button>
      </form>

      <form action={deleteTripWithId}>
        <button type="submit" className="text-sm text-red-600">
          Trip löschen
        </button>
      </form>

      <Link
        href={`/admin/upload?tripId=${trip.id}`}
        className="w-fit rounded bg-black px-4 py-2 text-white"
      >
        Fotos hinzufügen
      </Link>

      <PhotoGrid photos={trip.photos} aircraftTypes={aircraftTypes} airlines={airlines} />
    </main>
  );
}
