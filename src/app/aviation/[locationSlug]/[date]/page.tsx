import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { PhotoLightboxGrid } from "@/components/PhotoLightboxGrid";
import { toLightboxPhoto } from "@/lib/photo-display";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locationSlug: string; date: string }>;
}): Promise<Metadata> {
  const { locationSlug, date } = await params;
  const location = await prisma.location.findUnique({
    where: { slug: locationSlug },
    select: { name: true },
  });
  if (!location) return {};
  const formatted = new Date(date).toLocaleDateString("de-CH");
  return { title: `${location.name} — ${formatted}` };
}

export default async function VisitPage({
  params,
}: {
  params: Promise<{ locationSlug: string; date: string }>;
}) {
  const { locationSlug, date } = await params;

  const location = await prisma.location.findUnique({ where: { slug: locationSlug } });
  if (!location) notFound();

  const parsedDate = new Date(date);
  if (Number.isNaN(parsedDate.getTime())) notFound();

  const visit = await prisma.visit.findUnique({
    where: { locationId_date: { locationId: location.id, date: parsedDate } },
    include: {
      photos: {
        where: { status: "READY" },
        orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
        include: { aircraftType: true, airline: true },
      },
    },
  });

  if (!visit) notFound();

  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-10">
      <Link href={`/aviation/${location.slug}`} className="text-sm text-gray-500">
        ← {location.name}
      </Link>
      <h1 className="text-2xl font-semibold">
        {location.name} — {new Date(visit.date).toLocaleDateString("de-CH")}
      </h1>
      {visit.note && <p className="text-gray-600">{visit.note}</p>}

      <PhotoLightboxGrid photos={visit.photos.map((p) => toLightboxPhoto(p))} />
    </main>
  );
}
