import "dotenv/config";
import { neonConfig } from "@neondatabase/serverless";
import { PrismaNeon } from "@prisma/adapter-neon";
import { PrismaClient } from "@prisma/client";
import ws from "ws";

neonConfig.webSocketConstructor = ws;

const adapter = new PrismaNeon({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

async function main() {
  const a350 = await prisma.aircraftType.upsert({
    where: { icaoCode: "A359" },
    update: {},
    create: {
      slug: "a350-900",
      icaoCode: "A359",
      displayName: "Airbus A350-900",
      manufacturer: "Airbus",
    },
  });

  const turkish = await prisma.airline.upsert({
    where: { slug: "turkish-airlines" },
    update: {},
    create: {
      slug: "turkish-airlines",
      name: "Turkish Airlines",
      iataCode: "TK",
      icaoCode: "THY",
      country: "Türkiye",
    },
  });

  const zurich = await prisma.location.upsert({
    where: { slug: "zuerich" },
    update: {},
    create: {
      slug: "zuerich",
      name: "Zürich",
      city: "Zürich",
      country: "Schweiz",
      countryCode: "CH",
      description: "Zürich-Kloten (ZRH) — Hauptspot in der Schweiz.",
    },
  });

  const visit = await prisma.visit.upsert({
    where: { locationId_date: { locationId: zurich.id, date: new Date("2026-06-01") } },
    update: {},
    create: {
      locationId: zurich.id,
      date: new Date("2026-06-01"),
      note: "Seed-Beispiel-Besuch",
    },
  });

  await prisma.photo.upsert({
    where: { id: "seed-photo-1" },
    update: {},
    create: {
      id: "seed-photo-1",
      visitId: visit.id,
      storageKeyOriginal: "seed/placeholder-original.jpg",
      storageKeyThumb: "seed/placeholder-thumb.jpg",
      storageKeyMedium: "seed/placeholder-medium.jpg",
      storageKeyLarge: "seed/placeholder-large.jpg",
      width: 4000,
      height: 2667,
      status: "READY",
      aircraftTypeId: a350.id,
      airlineId: turkish.id,
      operatorCategory: "COMMERCIAL",
      isHighlight: true,
    },
  });

  await prisma.aboutContent.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      bioMarkdown: "# Über mich\n\nPlatzhalter-Bio — im Admin-Panel bearbeitbar.",
    },
  });

  console.log("Seed abgeschlossen.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
