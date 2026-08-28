import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { UploadWizard } from "./UploadWizard";

export default async function UploadPage({
  searchParams,
}: {
  searchParams: Promise<{ visitId?: string; tripId?: string }>;
}) {
  const { visitId, tripId } = await searchParams;

  if ((visitId && tripId) || (!visitId && !tripId)) {
    notFound();
  }

  const [target, aircraftTypes, airlines] = await Promise.all([
    visitId
      ? prisma.visit.findUnique({ where: { id: visitId }, include: { location: true } })
      : prisma.trip.findUnique({ where: { id: tripId } }),
    prisma.aircraftType.findMany({ orderBy: { displayName: "asc" } }),
    prisma.airline.findMany({ orderBy: { name: "asc" } }),
  ]);

  if (!target) notFound();

  const backHref = visitId ? `/admin/visits/${visitId}` : `/admin/trips/${tripId}`;
  const title =
    "location" in target
      ? `${target.location.name} — ${new Date(target.date).toLocaleDateString("de-CH")}`
      : target.name;

  return (
    <main className="mx-auto flex min-h-screen max-w-4xl flex-col gap-6 px-4 py-10">
      <Link href={backHref} className="text-sm text-gray-500">
        ← {title}
      </Link>
      <h1 className="text-xl font-semibold">Fotos hochladen — {title}</h1>

      <UploadWizard
        visitId={visitId ?? null}
        tripId={tripId ?? null}
        aircraftTypes={aircraftTypes.map((t) => ({ id: t.id, displayName: t.displayName }))}
        airlines={airlines.map((a) => ({ id: a.id, name: a.name }))}
        backHref={backHref}
      />
    </main>
  );
}
