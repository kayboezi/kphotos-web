"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";

function pathForPhoto(photo: { visitId: string | null; tripId: string | null }) {
  return photo.visitId
    ? `/admin/visits/${photo.visitId}`
    : `/admin/trips/${photo.tripId}`;
}

export async function updatePhoto(id: string, formData: FormData) {
  const caption = String(formData.get("caption") ?? "").trim();
  const aircraftRegistration = String(formData.get("aircraftRegistration") ?? "").trim();
  const aircraftTypeId = String(formData.get("aircraftTypeId") ?? "");
  const airlineId = String(formData.get("airlineId") ?? "");
  const operatorCategory = String(formData.get("operatorCategory") ?? "");
  const isHighlight = formData.get("isHighlight") === "on";

  const photo = await prisma.photo.update({
    where: { id },
    data: {
      caption: caption || null,
      aircraftRegistration: aircraftRegistration || null,
      aircraftTypeId: aircraftTypeId || null,
      airlineId: airlineId || null,
      operatorCategory: (operatorCategory ||
        null) as "MILITARY" | "COMMERCIAL" | "PRIVATE" | "OTHER" | null,
      isHighlight,
    },
  });

  revalidatePath(pathForPhoto(photo));
}

export async function deletePhoto(id: string) {
  const photo = await prisma.photo.delete({ where: { id } });
  revalidatePath(pathForPhoto(photo));
}
