import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { PhotoLightboxGrid } from "@/components/PhotoLightboxGrid";
import { toLightboxPhoto } from "@/lib/photo-display";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const airline = await prisma.airline.findUnique({ where: { slug }, select: { name: true } });
  return { title: airline?.name ?? "Airline" };
}

export default async function AirlinePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const airline = await prisma.airline.findUnique({
    where: { slug },
    include: {
      photos: {
        where: { status: "READY" },
        orderBy: { createdAt: "desc" },
        include: { aircraftType: true, visit: { include: { location: true } } },
      },
    },
  });

  if (!airline) notFound();

  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-10">
      <Link href="/aviation" className="text-sm text-gray-500">
        ← Aviation
      </Link>
      <h1 className="text-2xl font-semibold">{airline.name}</h1>

      <PhotoLightboxGrid
        photos={airline.photos.map((p) =>
          toLightboxPhoto(
            p,
            p.visit ? `${p.visit.location.name}, ${new Date(p.visit.date).toLocaleDateString("de-CH")}` : undefined,
          ),
        )}
      />
    </main>
  );
}
