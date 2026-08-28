import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { PhotoLightboxGrid } from "@/components/PhotoLightboxGrid";
import { toLightboxPhoto } from "@/lib/photo-display";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ tripSlug: string }>;
}): Promise<Metadata> {
  const { tripSlug } = await params;
  const trip = await prisma.trip.findUnique({
    where: { slug: tripSlug },
    select: { name: true, description: true },
  });
  if (!trip) return {};
  return { title: trip.name, description: trip.description ?? undefined };
}

export default async function TripPage({
  params,
}: {
  params: Promise<{ tripSlug: string }>;
}) {
  const { tripSlug } = await params;
  const trip = await prisma.trip.findUnique({
    where: { slug: tripSlug },
    include: {
      photos: {
        where: { status: "READY" },
        orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
        include: { aircraftType: true, airline: true },
      },
    },
  });

  if (!trip) notFound();

  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-10">
      <Link href="/trips" className="text-sm text-gray-500">
        ← Trips
      </Link>
      <div>
        <h1 className="text-2xl font-semibold">{trip.name}</h1>
        {trip.description && <p className="mt-2 text-gray-600">{trip.description}</p>}
      </div>

      <PhotoLightboxGrid photos={trip.photos.map((p) => toLightboxPhoto(p))} />
    </main>
  );
}
