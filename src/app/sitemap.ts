import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";
import { SITE_URL } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [locations, visits, trips, aircraftTypes, airlines] = await Promise.all([
    prisma.location.findMany({ select: { slug: true, updatedAt: true } }),
    prisma.visit.findMany({
      where: { photos: { some: { status: "READY" } } },
      select: { date: true, updatedAt: true, location: { select: { slug: true } } },
    }),
    prisma.trip.findMany({
      where: { photos: { some: { status: "READY" } } },
      select: { slug: true, updatedAt: true },
    }),
    prisma.aircraftType.findMany({
      where: { photos: { some: { status: "READY" } } },
      select: { icaoCode: true },
    }),
    prisma.airline.findMany({
      where: { photos: { some: { status: "READY" } } },
      select: { slug: true },
    }),
  ]);

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: SITE_URL, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/aviation`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/trips`, changeFrequency: "weekly", priority: 0.7 },
    { url: `${SITE_URL}/about`, changeFrequency: "monthly", priority: 0.3 },
  ];

  return [
    ...staticRoutes,
    ...locations.map((l) => ({
      url: `${SITE_URL}/aviation/${l.slug}`,
      lastModified: l.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    ...visits.map((v) => ({
      url: `${SITE_URL}/aviation/${v.location.slug}/${v.date.toISOString().slice(0, 10)}`,
      lastModified: v.updatedAt,
      changeFrequency: "yearly" as const,
      priority: 0.5,
    })),
    ...trips.map((t) => ({
      url: `${SITE_URL}/trips/${t.slug}`,
      lastModified: t.updatedAt,
      changeFrequency: "yearly" as const,
      priority: 0.5,
    })),
    ...aircraftTypes.map((a) => ({
      url: `${SITE_URL}/aviation/type/${a.icaoCode}`,
      changeFrequency: "monthly" as const,
      priority: 0.4,
    })),
    ...airlines.map((a) => ({
      url: `${SITE_URL}/aviation/airline/${a.slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.4,
    })),
  ];
}
