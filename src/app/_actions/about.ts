"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";

export async function updateAboutContent(formData: FormData) {
  const bioMarkdown = String(formData.get("bioMarkdown") ?? "").trim();

  if (!bioMarkdown) {
    throw new Error("Bio-Text darf nicht leer sein.");
  }

  await prisma.aboutContent.upsert({
    where: { id: 1 },
    update: { bioMarkdown },
    create: { id: 1, bioMarkdown },
  });

  revalidatePath("/admin/settings");
  revalidatePath("/about");
}
