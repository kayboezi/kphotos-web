"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/slugify";

export async function createAircraftType(formData: FormData) {
  const icaoCode = String(formData.get("icaoCode") ?? "").trim().toUpperCase();
  const displayName = String(formData.get("displayName") ?? "").trim();
  const manufacturer = String(formData.get("manufacturer") ?? "").trim();

  if (!icaoCode || !displayName) {
    throw new Error("ICAO-Code und Anzeigename sind erforderlich.");
  }

  await prisma.aircraftType.create({
    data: {
      slug: slugify(displayName),
      icaoCode,
      displayName,
      manufacturer: manufacturer || null,
    },
  });

  revalidatePath("/admin/aircraft-types");
}

export async function updateAircraftType(id: string, formData: FormData) {
  const icaoCode = String(formData.get("icaoCode") ?? "").trim().toUpperCase();
  const displayName = String(formData.get("displayName") ?? "").trim();
  const manufacturer = String(formData.get("manufacturer") ?? "").trim();

  await prisma.aircraftType.update({
    where: { id },
    data: { icaoCode, displayName, manufacturer: manufacturer || null },
  });

  revalidatePath("/admin/aircraft-types");
}

export async function deleteAircraftType(id: string) {
  await prisma.aircraftType.delete({ where: { id } });
  revalidatePath("/admin/aircraft-types");
}

export async function createAirline(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const iataCode = String(formData.get("iataCode") ?? "").trim().toUpperCase();
  const icaoCode = String(formData.get("icaoCode") ?? "").trim().toUpperCase();
  const country = String(formData.get("country") ?? "").trim();

  if (!name) {
    throw new Error("Name ist erforderlich.");
  }

  await prisma.airline.create({
    data: {
      slug: slugify(name),
      name,
      iataCode: iataCode || null,
      icaoCode: icaoCode || null,
      country: country || null,
    },
  });

  revalidatePath("/admin/airlines");
}

export async function updateAirline(id: string, formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const iataCode = String(formData.get("iataCode") ?? "").trim().toUpperCase();
  const icaoCode = String(formData.get("icaoCode") ?? "").trim().toUpperCase();
  const country = String(formData.get("country") ?? "").trim();

  await prisma.airline.update({
    where: { id },
    data: { name, iataCode: iataCode || null, icaoCode: icaoCode || null, country: country || null },
  });

  revalidatePath("/admin/airlines");
}

export async function deleteAirline(id: string) {
  await prisma.airline.delete({ where: { id } });
  revalidatePath("/admin/airlines");
}
