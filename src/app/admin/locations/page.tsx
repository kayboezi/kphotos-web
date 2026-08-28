import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { createLocation } from "@/app/_actions/locations";

export default async function LocationsPage() {
  const locations = await prisma.location.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { visits: true } } },
  });

  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col gap-6 px-4 py-10">
      <Link href="/admin" className="text-sm text-gray-500">
        ← Dashboard
      </Link>
      <h1 className="text-xl font-semibold">Orte</h1>

      <ul className="flex flex-col divide-y rounded border">
        {locations.map((location) => (
          <li key={location.id}>
            <Link
              href={`/admin/locations/${location.id}`}
              className="flex items-center justify-between px-4 py-3 hover:bg-gray-50"
            >
              <span>
                {location.name}{" "}
                <span className="text-gray-400">({location.countryCode})</span>
              </span>
              <span className="text-sm text-gray-500">
                {location._count.visits} Besuche
              </span>
            </Link>
          </li>
        ))}
        {locations.length === 0 && (
          <li className="px-4 py-3 text-sm text-gray-500">
            Noch keine Orte angelegt.
          </li>
        )}
      </ul>

      <form action={createLocation} className="flex flex-col gap-3 rounded border p-4">
        <h2 className="font-medium">Neuer Ort</h2>
        <input name="name" placeholder="Name (z.B. Zürich)" required className="rounded border px-3 py-2" />
        <input name="city" placeholder="Stadt" required className="rounded border px-3 py-2" />
        <input name="country" placeholder="Land" required className="rounded border px-3 py-2" />
        <input
          name="countryCode"
          placeholder="Ländercode (z.B. CH)"
          required
          maxLength={2}
          className="rounded border px-3 py-2"
        />
        <textarea
          name="description"
          placeholder="Beschreibung (optional)"
          className="rounded border px-3 py-2"
        />
        <button type="submit" className="rounded bg-black px-3 py-2 text-white">
          Anlegen
        </button>
      </form>
    </main>
  );
}
