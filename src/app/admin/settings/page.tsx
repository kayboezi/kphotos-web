import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { updateAboutContent } from "@/app/_actions/about";

export default async function SettingsPage() {
  const about = await prisma.aboutContent.findUnique({ where: { id: 1 } });

  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col gap-6 px-4 py-10">
      <Link href="/admin" className="text-sm text-gray-500">
        ← Dashboard
      </Link>
      <h1 className="text-xl font-semibold">Einstellungen — About-Bio</h1>

      <form action={updateAboutContent} className="flex flex-col gap-3">
        <textarea
          name="bioMarkdown"
          defaultValue={about?.bioMarkdown ?? ""}
          rows={12}
          className="rounded border px-3 py-2 font-mono text-sm"
          placeholder={"# Über mich\n\nText hier (unterstützt # und ## Überschriften)…"}
        />
        <button type="submit" className="w-fit rounded bg-black px-3 py-2 text-white">
          Speichern
        </button>
      </form>
    </main>
  );
}
