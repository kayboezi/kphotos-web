import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { PhotoLightboxGrid } from "@/components/PhotoLightboxGrid";
import { toLightboxPhoto } from "@/lib/photo-display";

export default async function HomePage() {
  let highlights = await prisma.photo.findMany({
    where: { status: "READY", isHighlight: true },
    orderBy: { createdAt: "desc" },
    take: 12,
    include: { aircraftType: true, airline: true },
  });

  if (highlights.length === 0) {
    highlights = await prisma.photo.findMany({
      where: { status: "READY" },
      orderBy: { createdAt: "desc" },
      take: 12,
      include: { aircraftType: true, airline: true },
    });
  }

  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-8 px-4 py-10">
      <div>
        <h1 className="text-3xl font-semibold">kphotos</h1>
        <p className="mt-2 text-gray-600">
          Aviation- und Reisefotografie.{" "}
          <Link href="/aviation" className="underline">
            Aviation
          </Link>{" "}
          ·{" "}
          <Link href="/trips" className="underline">
            Trips
          </Link>
        </p>
      </div>

      <PhotoLightboxGrid photos={highlights.map((p) => toLightboxPhoto(p))} />
    </main>
  );
}
