import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { PhotoLightboxGrid } from "@/components/PhotoLightboxGrid";
import { toLightboxPhoto } from "@/lib/photo-display";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ icaoCode: string }>;
}): Promise<Metadata> {
  const { icaoCode } = await params;
  const aircraftType = await prisma.aircraftType.findUnique({
    where: { icaoCode: icaoCode.toUpperCase() },
    select: { displayName: true },
  });
  return { title: aircraftType?.displayName ?? "Flugzeugtyp" };
}

export default async function AircraftTypePage({
  params,
}: {
  params: Promise<{ icaoCode: string }>;
}) {
  const { icaoCode } = await params;
  const aircraftType = await prisma.aircraftType.findUnique({
    where: { icaoCode: icaoCode.toUpperCase() },
    include: {
      photos: {
        where: { status: "READY" },
        orderBy: { createdAt: "desc" },
        include: { airline: true, visit: { include: { location: true } } },
      },
    },
  });

  if (!aircraftType) notFound();

  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-10">
      <Link href="/aviation" className="text-sm text-gray-500">
        ← Aviation
      </Link>
      <h1 className="text-2xl font-semibold">{aircraftType.displayName}</h1>

      <PhotoLightboxGrid
        photos={aircraftType.photos.map((p) =>
          toLightboxPhoto(
            p,
            p.visit ? `${p.visit.location.name}, ${new Date(p.visit.date).toLocaleDateString("de-CH")}` : undefined,
          ),
        )}
      />
    </main>
  );
}
