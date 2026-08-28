import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { createVisit } from "@/app/_actions/visits";
import { deleteLocation, updateLocation } from "@/app/_actions/locations";

export default async function LocationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const location = await prisma.location.findUnique({
    where: { id },
    include: { visits: { orderBy: { date: "desc" }, include: { _count: { select: { photos: true } } } } },
  });

  if (!location) notFound();

  const updateLocationWithId = updateLocation.bind(null, location.id);
  const deleteLocationWithId = deleteLocation.bind(null, location.id);
  const createVisitForLocation = createVisit.bind(null, location.id);

  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col gap-6 px-4 py-10">
      <Link href="/admin/locations" className="text-sm text-gray-500">
        ← Orte
      </Link>
      <h1 className="text-xl font-semibold">{location.name}</h1>

      <form action={updateLocationWithId} className="flex flex-col gap-3 rounded border p-4">
        <h2 className="font-medium">Bearbeiten</h2>
        <input name="name" defaultValue={location.name} required className="rounded border px-3 py-2" />
        <input name="city" defaultValue={location.city} required className="rounded border px-3 py-2" />
        <input name="country" defaultValue={location.country} required className="rounded border px-3 py-2" />
        <input
          name="countryCode"
          defaultValue={location.countryCode}
          required
          maxLength={2}
          className="rounded border px-3 py-2"
        />
        <textarea
          name="description"
          defaultValue={location.description ?? ""}
          className="rounded border px-3 py-2"
        />
        <div className="flex gap-2">
          <button type="submit" className="rounded bg-black px-3 py-2 text-white">
            Speichern
          </button>
        </div>
      </form>

      <form action={deleteLocationWithId}>
        <button type="submit" className="text-sm text-red-600">
          Ort löschen
        </button>
      </form>

      <h2 className="font-medium">Besuche</h2>
      <ul className="flex flex-col divide-y rounded border">
        {location.visits.map((visit) => (
          <li key={visit.id}>
            <Link
              href={`/admin/visits/${visit.id}`}
              className="flex items-center justify-between px-4 py-3 hover:bg-gray-50"
            >
              <span>{new Date(visit.date).toLocaleDateString("de-CH")}</span>
              <span className="text-sm text-gray-500">{visit._count.photos} Fotos</span>
            </Link>
          </li>
        ))}
        {location.visits.length === 0 && (
          <li className="px-4 py-3 text-sm text-gray-500">Noch keine Besuche.</li>
        )}
      </ul>

      <form action={createVisitForLocation} className="flex flex-col gap-3 rounded border p-4">
        <h2 className="font-medium">Neuer Besuch</h2>
        <input type="date" name="date" required className="rounded border px-3 py-2" />
        <input name="note" placeholder="Notiz (optional)" className="rounded border px-3 py-2" />
        <button type="submit" className="rounded bg-black px-3 py-2 text-white">
          Anlegen
        </button>
      </form>
    </main>
  );
}
