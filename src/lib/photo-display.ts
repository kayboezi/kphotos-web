import { publicUrlFor } from "@/lib/r2";
import type { AircraftType, Airline, Photo } from "@prisma/client";

type PhotoWithLookups = Photo & {
  aircraftType?: AircraftType | null;
  airline?: Airline | null;
};

export function toLightboxPhoto(photo: PhotoWithLookups, extraContext?: string) {
  const parts = [
    photo.aircraftType?.displayName,
    photo.airline?.name,
    photo.aircraftRegistration,
    photo.caption,
    extraContext,
  ].filter(Boolean);

  return {
    id: photo.id,
    thumbUrl: publicUrlFor(photo.storageKeyThumb ?? photo.storageKeyOriginal),
    largeUrl: publicUrlFor(photo.storageKeyLarge ?? photo.storageKeyOriginal),
    caption: parts.length > 0 ? parts.join(" · ") : null,
  };
}
