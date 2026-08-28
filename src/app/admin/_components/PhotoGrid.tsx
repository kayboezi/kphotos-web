import { publicUrlFor } from "@/lib/r2";
import { deletePhoto, updatePhoto } from "@/app/_actions/photos";
import type { AircraftType, Airline, Photo } from "@prisma/client";

export function PhotoGrid({
  photos,
  aircraftTypes,
  airlines,
}: {
  photos: Photo[];
  aircraftTypes: AircraftType[];
  airlines: Airline[];
}) {
  if (photos.length === 0) {
    return <p className="text-sm text-gray-500">Noch keine Fotos.</p>;
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      {photos.map((photo) => (
        <div key={photo.id} className="flex flex-col gap-2 rounded border p-3">
          {photo.storageKeyThumb ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={publicUrlFor(photo.storageKeyThumb)}
              alt={photo.caption ?? ""}
              className="aspect-video w-full rounded object-cover"
            />
          ) : (
            <div className="flex aspect-video w-full items-center justify-center rounded bg-gray-100 text-sm text-gray-400">
              {photo.status}
            </div>
          )}
          <form action={updatePhoto.bind(null, photo.id)} className="flex flex-col gap-2 text-sm">
            <input
              name="caption"
              defaultValue={photo.caption ?? ""}
              placeholder="Bildunterschrift"
              className="rounded border px-2 py-1"
            />
            <input
              name="aircraftRegistration"
              defaultValue={photo.aircraftRegistration ?? ""}
              placeholder="Registration"
              className="rounded border px-2 py-1"
            />
            <select
              name="aircraftTypeId"
              defaultValue={photo.aircraftTypeId ?? ""}
              className="rounded border px-2 py-1"
            >
              <option value="">Flugzeugtyp…</option>
              {aircraftTypes.map((type) => (
                <option key={type.id} value={type.id}>
                  {type.displayName}
                </option>
              ))}
            </select>
            <select name="airlineId" defaultValue={photo.airlineId ?? ""} className="rounded border px-2 py-1">
              <option value="">Airline…</option>
              {airlines.map((airline) => (
                <option key={airline.id} value={airline.id}>
                  {airline.name}
                </option>
              ))}
            </select>
            <select
              name="operatorCategory"
              defaultValue={photo.operatorCategory ?? ""}
              className="rounded border px-2 py-1"
            >
              <option value="">Kategorie…</option>
              <option value="MILITARY">Militär</option>
              <option value="COMMERCIAL">Kommerziell</option>
              <option value="PRIVATE">Privat</option>
              <option value="OTHER">Andere</option>
            </select>
            <label className="flex items-center gap-2">
              <input type="checkbox" name="isHighlight" defaultChecked={photo.isHighlight} />
              Highlight
            </label>
            <button type="submit" className="rounded border px-2 py-1">
              Speichern
            </button>
          </form>
          <form action={deletePhoto.bind(null, photo.id)}>
            <button type="submit" className="text-sm text-red-600">
              Foto löschen
            </button>
          </form>
        </div>
      ))}
    </div>
  );
}
