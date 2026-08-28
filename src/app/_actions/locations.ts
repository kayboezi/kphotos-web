"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/slugify";

export async function createLocation(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const city = String(formData.get("city") ?? "").trim();
  const country = String(formData.get("country") ?? "").trim();
  const countryCode = String(formData.get("countryCode") ?? "")
    .trim()
    .toUpperCase();
  const description = String(formData.get("description") ?? "").trim();

  if (!name || !city || !country || !countryCode) {
    throw new Error("Name, Stadt, Land und Ländercode sind erforderlich.");
  }

  const location = await prisma.location.create({
    data: {
      slug: slugify(name),
      name,
      city,
      country,
      countryCode,
      description: description || null,
    },
  });

  revalidatePath("/admin/locations");
  redirect(`/admin/locations/${location.id}`);
}

export async function updateLocation(id: string, formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const city = String(formData.get("city") ?? "").trim();
  const country = String(formData.get("country") ?? "").trim();
  const countryCode = String(formData.get("countryCode") ?? "")
    .trim()
    .toUpperCase();
  const description = String(formData.get("description") ?? "").trim();

  await prisma.location.update({
    where: { id },
    data: { name, city, country, countryCode, description: description || null },
  });

  revalidatePath("/admin/locations");
  revalidatePath(`/admin/locations/${id}`);
}

export async function deleteLocation(id: string) {
  await prisma.location.delete({ where: { id } });
  revalidatePath("/admin/locations");
  redirect("/admin/locations");
}
