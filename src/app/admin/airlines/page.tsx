import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { createAirline, updateAirline, deleteAirline } from "@/app/_actions/lookups";

export default async function AirlinesPage() {
  const airlines = await prisma.airline.findMany({ orderBy: { name: "asc" } });

  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col gap-6 px-4 py-10">
      <Link href="/admin" className="text-sm text-gray-500">
        ← Dashboard
      </Link>
      <h1 className="text-xl font-semibold">Airlines</h1>

      <ul className="flex flex-col divide-y rounded border">
        {airlines.map((airline) => (
          <li key={airline.id} className="px-4 py-3">
            <details>
              <summary className="flex cursor-pointer items-center justify-between">
                <span>
                  {airline.name}{" "}
                  {airline.iataCode && (
                    <span className="text-gray-400">({airline.iataCode})</span>
                  )}
                </span>
              </summary>
              <form
                action={updateAirline.bind(null, airline.id)}
                className="mt-3 flex flex-col gap-2"
              >
                <input
                  name="name"
                  defaultValue={airline.name}
                  required
                  className="rounded border px-3 py-2"
                />
                <input
                  name="iataCode"
                  defaultValue={airline.iataCode ?? ""}
                  placeholder="IATA-Code"
                  className="rounded border px-3 py-2"
                />
                <input
                  name="icaoCode"
                  defaultValue={airline.icaoCode ?? ""}
                  placeholder="ICAO-Code"
                  className="rounded border px-3 py-2"
                />
                <input
                  name="country"
                  defaultValue={airline.country ?? ""}
                  placeholder="Land"
                  className="rounded border px-3 py-2"
                />
                <div className="flex gap-2">
                  <button type="submit" className="rounded border px-3 py-1.5 text-sm">
                    Speichern
                  </button>
                </div>
              </form>
              <form action={deleteAirline.bind(null, airline.id)} className="mt-2">
                <button type="submit" className="text-sm text-red-600">
                  Löschen
                </button>
              </form>
            </details>
          </li>
        ))}
        {airlines.length === 0 && (
          <li className="px-4 py-3 text-sm text-gray-500">Noch keine Airlines.</li>
        )}
      </ul>

      <form action={createAirline} className="flex flex-col gap-3 rounded border p-4">
        <h2 className="font-medium">Neue Airline</h2>
        <input name="name" placeholder="Name" required className="rounded border px-3 py-2" />
        <input name="iataCode" placeholder="IATA-Code (optional)" className="rounded border px-3 py-2" />
        <input name="icaoCode" placeholder="ICAO-Code (optional)" className="rounded border px-3 py-2" />
        <input name="country" placeholder="Land (optional)" className="rounded border px-3 py-2" />
        <button type="submit" className="rounded bg-black px-3 py-2 text-white">
          Anlegen
        </button>
      </form>
    </main>
  );
}
