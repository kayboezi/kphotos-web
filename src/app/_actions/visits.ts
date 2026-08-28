"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";

export async function createVisit(locationId: string, formData: FormData) {
  const date = String(formData.get("date") ?? "");
  const note = String(formData.get("note") ?? "").trim();

  if (!date) {
    throw new Error("Datum ist erforderlich.");
  }

  const visit = await prisma.visit.create({
    data: {
      locationId,
      date: new Date(date),
      note: note || null,
    },
  });

  revalidatePath(`/admin/locations/${locationId}`);
  redirect(`/admin/visits/${visit.id}`);
}

export async function updateVisit(id: string, formData: FormData) {
  const date = String(formData.get("date") ?? "");
  const note = String(formData.get("note") ?? "").trim();

  const visit = await prisma.visit.update({
    where: { id },
    data: { date: new Date(date), note: note || null },
  });

  revalidatePath(`/admin/visits/${id}`);
  revalidatePath(`/admin/locations/${visit.locationId}`);
}

export async function deleteVisit(id: string) {
  const visit = await prisma.visit.delete({ where: { id } });
  revalidatePath(`/admin/locations/${visit.locationId}`);
  redirect(`/admin/locations/${visit.locationId}`);
}
