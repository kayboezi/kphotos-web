import Link from "next/link";
import { prisma } from "@/lib/prisma";
import {
  createAircraftType,
  updateAircraftType,
  deleteAircraftType,
} from "@/app/_actions/lookups";

export default async function AircraftTypesPage() {
  const aircraftTypes = await prisma.aircraftType.findMany({
    orderBy: { displayName: "asc" },
  });

  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col gap-6 px-4 py-10">
      <Link href="/admin" className="text-sm text-gray-500">
        ← Dashboard
      </Link>
      <h1 className="text-xl font-semibold">Flugzeugtypen</h1>

      <ul className="flex flex-col divide-y rounded border">
        {aircraftTypes.map((type) => (
          <li key={type.id} className="px-4 py-3">
            <details>
              <summary className="flex cursor-pointer items-center justify-between">
                <span>
                  {type.displayName}{" "}
                  <span className="text-gray-400">({type.icaoCode})</span>
                </span>
              </summary>
              <form
                action={updateAircraftType.bind(null, type.id)}
                className="mt-3 flex flex-col gap-2"
              >
                <input
                  name="displayName"
                  defaultValue={type.displayName}
                  required
                  className="rounded border px-3 py-2"
                />
                <input
                  name="icaoCode"
                  defaultValue={type.icaoCode}
                  required
                  className="rounded border px-3 py-2"
                />
                <input
                  name="manufacturer"
                  defaultValue={type.manufacturer ?? ""}
                  placeholder="Hersteller"
                  className="rounded border px-3 py-2"
                />
                <div className="flex gap-2">
                  <button type="submit" className="rounded border px-3 py-1.5 text-sm">
                    Speichern
                  </button>
                </div>
              </form>
              <form action={deleteAircraftType.bind(null, type.id)} className="mt-2">
                <button type="submit" className="text-sm text-red-600">
                  Löschen
                </button>
              </form>
            </details>
          </li>
        ))}
        {aircraftTypes.length === 0 && (
          <li className="px-4 py-3 text-sm text-gray-500">Noch keine Flugzeugtypen.</li>
        )}
      </ul>

      <form action={createAircraftType} className="flex flex-col gap-3 rounded border p-4">
        <h2 className="font-medium">Neuer Flugzeugtyp</h2>
        <input name="displayName" placeholder="Anzeigename (z.B. Airbus A350-900)" required className="rounded border px-3 py-2" />
        <input name="icaoCode" placeholder="ICAO-Code (z.B. A359)" required className="rounded border px-3 py-2" />
        <input name="manufacturer" placeholder="Hersteller (optional)" className="rounded border px-3 py-2" />
        <button type="submit" className="rounded bg-black px-3 py-2 text-white">
          Anlegen
        </button>
      </form>
    </main>
  );
}
