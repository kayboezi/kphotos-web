"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/slugify";

export async function createTrip(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const startDate = String(formData.get("startDate") ?? "");
  const endDate = String(formData.get("endDate") ?? "");
  const description = String(formData.get("description") ?? "").trim();

  if (!name) {
    throw new Error("Name ist erforderlich.");
  }

  const trip = await prisma.trip.create({
    data: {
      slug: slugify(name),
      name,
      startDate: startDate ? new Date(startDate) : null,
      endDate: endDate ? new Date(endDate) : null,
      description: description || null,
    },
  });

  revalidatePath("/admin/trips");
  redirect(`/admin/trips/${trip.id}`);
}

export async function updateTrip(id: string, formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const startDate = String(formData.get("startDate") ?? "");
  const endDate = String(formData.get("endDate") ?? "");
  const description = String(formData.get("description") ?? "").trim();

  await prisma.trip.update({
    where: { id },
    data: {
      name,
      startDate: startDate ? new Date(startDate) : null,
      endDate: endDate ? new Date(endDate) : null,
      description: description || null,
    },
  });

  revalidatePath("/admin/trips");
  revalidatePath(`/admin/trips/${id}`);
}

export async function deleteTrip(id: string) {
  await prisma.trip.delete({ where: { id } });
  revalidatePath("/admin/trips");
  redirect("/admin/trips");
}
