import "server-only";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import type { SearchResult } from "@/lib/search-shared";

export async function searchAll(query: string): Promise<SearchResult[]> {
  const q = query.trim();
  if (!q) return [];

  return prisma.$queryRaw<SearchResult[]>(Prisma.sql`
    SELECT * FROM (
      SELECT 'location' AS type, id, slug AS "routeKey", name AS label, city AS sublabel,
             GREATEST(similarity(name, ${q}), similarity(city, ${q})) AS similarity
      FROM "Location"
      WHERE name % ${q} OR city % ${q}

      UNION ALL

      SELECT 'aircraftType' AS type, id, "icaoCode" AS "routeKey", "displayName" AS label, manufacturer AS sublabel,
             GREATEST(similarity("displayName", ${q}), similarity("icaoCode", ${q})) AS similarity
      FROM "AircraftType"
      WHERE "displayName" % ${q} OR "icaoCode" % ${q}

      UNION ALL

      SELECT 'airline' AS type, id, slug AS "routeKey", name AS label, country AS sublabel,
             similarity(name, ${q}) AS similarity
      FROM "Airline"
      WHERE name % ${q}

      UNION ALL

      SELECT 'trip' AS type, id, slug AS "routeKey", name AS label, NULL AS sublabel,
             similarity(name, ${q}) AS similarity
      FROM "Trip"
      WHERE name % ${q}
    ) combined
    ORDER BY similarity DESC
    LIMIT 20
  `);
}
