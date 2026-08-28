import { randomUUID } from "crypto";
import { NextResponse } from "next/server";
import { createDerivedImages } from "@/lib/image";
import { prisma } from "@/lib/prisma";
import { getObjectBuffer, putObject } from "@/lib/r2";

type ProcessRequestBody = {
  key?: string;
  visitId?: string;
  tripId?: string;
  caption?: string;
  aircraftRegistration?: string;
  aircraftTypeId?: string;
  airlineId?: string;
  operatorCategory?: "MILITARY" | "COMMERCIAL" | "PRIVATE" | "OTHER";
  isHighlight?: boolean;
};

export async function POST(request: Request) {
  const body = (await request.json()) as ProcessRequestBody;
  const { key, visitId, tripId, ...metadata } = body;

  if (!key) {
    return NextResponse.json({ error: "key is required" }, { status: 400 });
  }

  if ((visitId && tripId) || (!visitId && !tripId)) {
    return NextResponse.json(
      { error: "exactly one of visitId or tripId is required" },
      { status: 400 },
    );
  }

  const original = await getObjectBuffer(key);
  const derived = await createDerivedImages(original);

  const baseId = randomUUID();
  const thumbKey = `derived/${baseId}/thumb.webp`;
  const mediumKey = `derived/${baseId}/medium.webp`;
  const largeKey = `derived/${baseId}/large.webp`;

  await Promise.all([
    putObject(thumbKey, derived.thumb, "image/webp"),
    putObject(mediumKey, derived.medium, "image/webp"),
    putObject(largeKey, derived.large, "image/webp"),
  ]);

  const photo = await prisma.photo.create({
    data: {
      visitId: visitId ?? null,
      tripId: tripId ?? null,
      storageKeyOriginal: key,
      storageKeyThumb: thumbKey,
      storageKeyMedium: mediumKey,
      storageKeyLarge: largeKey,
      width: derived.width,
      height: derived.height,
      status: "READY",
      ...metadata,
    },
  });

  return NextResponse.json({ photo });
}
