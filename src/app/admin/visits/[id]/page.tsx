import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { updateVisit, deleteVisit } from "@/app/_actions/visits";
import { PhotoGrid } from "@/app/admin/_components/PhotoGrid";

export default async function VisitDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [visit, aircraftTypes, airlines] = await Promise.all([
    prisma.visit.findUnique({
      where: { id },
      include: { location: true, photos: { orderBy: { createdAt: "desc" } } },
    }),
    prisma.aircraftType.findMany({ orderBy: { displayName: "asc" } }),
    prisma.airline.findMany({ orderBy: { name: "asc" } }),
  ]);

  if (!visit) notFound();

  const updateVisitWithId = updateVisit.bind(null, visit.id);
  const deleteVisitWithId = deleteVisit.bind(null, visit.id);

  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col gap-6 px-4 py-10">
      <Link href={`/admin/locations/${visit.locationId}`} className="text-sm text-gray-500">
        ← {visit.location.name}
      </Link>
      <h1 className="text-xl font-semibold">
        {visit.location.name} — {new Date(visit.date).toLocaleDateString("de-CH")}
      </h1>

      <form action={updateVisitWithId} className="flex flex-col gap-3 rounded border p-4">
        <div className="flex gap-3">
          <input
            type="date"
            name="date"
            defaultValue={visit.date.toISOString().slice(0, 10)}
            required
            className="rounded border px-3 py-2"
          />
          <input
            name="note"
            defaultValue={visit.note ?? ""}
            placeholder="Notiz"
            className="flex-1 rounded border px-3 py-2"
          />
        </div>
        <div className="flex gap-2">
          <button type="submit" className="rounded bg-black px-3 py-2 text-white">
            Speichern
          </button>
        </div>
      </form>

      <form action={deleteVisitWithId}>
        <button type="submit" className="text-sm text-red-600">
          Besuch löschen
        </button>
      </form>

      <Link
        href={`/admin/upload?visitId=${visit.id}`}
        className="w-fit rounded bg-black px-4 py-2 text-white"
      >
        Fotos hinzufügen
      </Link>

      <PhotoGrid photos={visit.photos} aircraftTypes={aircraftTypes} airlines={airlines} />
    </main>
  );
}
