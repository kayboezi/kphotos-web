"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";

type OperatorCategory = "MILITARY" | "COMMERCIAL" | "PRIVATE" | "OTHER" | "";

type Overrides = {
  aircraftRegistration: string;
  aircraftTypeId: string;
  airlineId: string;
  operatorCategory: OperatorCategory;
  caption: string;
};

type EntryStatus = "pending" | "uploading" | "processing" | "done" | "error";

type Entry = {
  id: string;
  file: File;
  previewUrl: string;
  status: EntryStatus;
  error?: string;
  overrides: Overrides;
  expanded: boolean;
};

const EMPTY_OVERRIDES: Overrides = {
  aircraftRegistration: "",
  aircraftTypeId: "",
  airlineId: "",
  operatorCategory: "",
  caption: "",
};

const CATEGORY_LABELS: Record<string, string> = {
  MILITARY: "Militär",
  COMMERCIAL: "Kommerziell",
  PRIVATE: "Privat",
  OTHER: "Andere",
};

const STATUS_LABELS: Record<EntryStatus, string> = {
  pending: "Bereit",
  uploading: "Wird hochgeladen…",
  processing: "Wird verarbeitet…",
  done: "Fertig",
  error: "Fehler",
};

export function UploadWizard({
  visitId,
  tripId,
  aircraftTypes,
  airlines,
  backHref,
}: {
  visitId: string | null;
  tripId: string | null;
  aircraftTypes: { id: string; displayName: string }[];
  airlines: { id: string; name: string }[];
  backHref: string;
}) {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [bulk, setBulk] = useState({
    aircraftTypeId: "",
    airlineId: "",
    operatorCategory: "" as OperatorCategory,
  });
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const aircraftTypeName = (id: string) =>
    aircraftTypes.find((t) => t.id === id)?.displayName;
  const airlineName = (id: string) => airlines.find((a) => a.id === id)?.name;

  function addFiles(fileList: FileList | null) {
    if (!fileList) return;
    const newEntries: Entry[] = Array.from(fileList)
      .filter((file) => file.type.startsWith("image/"))
      .map((file) => ({
        id: crypto.randomUUID(),
        file,
        previewUrl: URL.createObjectURL(file),
        status: "pending",
        overrides: { ...EMPTY_OVERRIDES },
        expanded: false,
      }));
    setEntries((prev) => [...prev, ...newEntries]);
  }

  function applyBulkToAll() {
    setEntries((prev) =>
      prev.map((e) => ({
        ...e,
        overrides: {
          ...e.overrides,
          aircraftTypeId: bulk.aircraftTypeId,
          airlineId: bulk.airlineId,
          operatorCategory: bulk.operatorCategory,
        },
      })),
    );
  }

  function updateOverride(id: string, patch: Partial<Overrides>) {
    setEntries((prev) =>
      prev.map((e) => (e.id === id ? { ...e, overrides: { ...e.overrides, ...patch } } : e)),
    );
  }

  function toggleExpanded(id: string) {
    setEntries((prev) => prev.map((e) => (e.id === id ? { ...e, expanded: !e.expanded } : e)));
  }

  function removeEntry(id: string) {
    setEntries((prev) => prev.filter((e) => e.id !== id));
  }

  function setEntryStatus(id: string, patch: Partial<Entry>) {
    setEntries((prev) => prev.map((e) => (e.id === id ? { ...e, ...patch } : e)));
  }

  async function uploadEntry(entry: Entry) {
    setEntryStatus(entry.id, { status: "uploading", error: undefined });
    try {
      const presignRes = await fetch("/api/upload/presign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ filename: entry.file.name, contentType: entry.file.type }),
      });
      if (!presignRes.ok) throw new Error(await presignRes.text());
      const { key, uploadUrl } = await presignRes.json();

      const putRes = await fetch(uploadUrl, {
        method: "PUT",
        headers: { "Content-Type": entry.file.type },
        body: entry.file,
      });
      if (!putRes.ok) throw new Error(`R2-Upload fehlgeschlagen (${putRes.status})`);

      setEntryStatus(entry.id, { status: "processing" });

      const processRes = await fetch("/api/upload/process", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          key,
          visitId: visitId ?? undefined,
          tripId: tripId ?? undefined,
          caption: entry.overrides.caption || undefined,
          aircraftRegistration: entry.overrides.aircraftRegistration || undefined,
          aircraftTypeId: entry.overrides.aircraftTypeId || undefined,
          airlineId: entry.overrides.airlineId || undefined,
          operatorCategory: entry.overrides.operatorCategory || undefined,
        }),
      });
      if (!processRes.ok) throw new Error(await processRes.text());

      setEntryStatus(entry.id, { status: "done" });
    } catch (err) {
      setEntryStatus(entry.id, {
        status: "error",
        error: err instanceof Error ? err.message : "Unbekannter Fehler",
      });
    }
  }

  async function startUpload() {
    const queue = entries.filter((e) => e.status === "pending" || e.status === "error");
    if (queue.length === 0) return;
    setIsUploading(true);
    const concurrency = 3;
    let cursor = 0;
    async function worker() {
      while (cursor < queue.length) {
        const entry = queue[cursor++];
        await uploadEntry(entry);
      }
    }
    await Promise.all(
      Array.from({ length: Math.min(concurrency, queue.length) }, () => worker()),
    );
    setIsUploading(false);
    router.refresh();
  }

  const doneCount = entries.filter((e) => e.status === "done").length;

  return (
    <div className="flex flex-col gap-6">
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          addFiles(e.dataTransfer.files);
        }}
        onClick={() => fileInputRef.current?.click()}
        className="cursor-pointer rounded border-2 border-dashed p-8 text-center text-gray-500 hover:bg-gray-50"
      >
        Dateien hierher ziehen oder klicken zum Auswählen
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/*"
          className="hidden"
          onChange={(e) => addFiles(e.target.files)}
        />
      </div>

      {entries.length > 0 && (
        <>
          <div className="flex flex-col gap-3 rounded border p-4">
            <h2 className="font-medium">Für alle {entries.length} Fotos setzen</h2>
            <div className="flex flex-wrap gap-3">
              <select
                value={bulk.aircraftTypeId}
                onChange={(e) => setBulk((b) => ({ ...b, aircraftTypeId: e.target.value }))}
                className="rounded border px-3 py-2"
              >
                <option value="">Flugzeugtyp…</option>
                {aircraftTypes.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.displayName}
                  </option>
                ))}
              </select>
              <select
                value={bulk.airlineId}
                onChange={(e) => setBulk((b) => ({ ...b, airlineId: e.target.value }))}
                className="rounded border px-3 py-2"
              >
                <option value="">Airline…</option>
                {airlines.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>
              <select
                value={bulk.operatorCategory}
                onChange={(e) =>
                  setBulk((b) => ({ ...b, operatorCategory: e.target.value as OperatorCategory }))
                }
                className="rounded border px-3 py-2"
              >
                <option value="">Kategorie…</option>
                {Object.entries(CATEGORY_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={applyBulkToAll}
                className="rounded border px-3 py-2 text-sm"
              >
                Auf alle {entries.length} Fotos anwenden
              </button>
            </div>
          </div>

          <ul className="flex flex-col gap-3">
            {entries.map((entry) => (
              <li key={entry.id} className="rounded border p-3">
                <div className="flex items-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={entry.previewUrl}
                    alt=""
                    className="h-16 w-24 rounded object-cover"
                  />
                  <div className="flex-1">
                    <p className="text-sm font-medium">{entry.file.name}</p>
                    <p className="text-xs text-gray-500">
                      {[
                        aircraftTypeName(entry.overrides.aircraftTypeId),
                        airlineName(entry.overrides.airlineId),
                        CATEGORY_LABELS[entry.overrides.operatorCategory],
                        entry.overrides.caption,
                      ]
                        .filter(Boolean)
                        .join(" · ") || "Keine Metadaten"}
                    </p>
                    <p
                      className={`text-xs ${
                        entry.status === "error"
                          ? "text-red-600"
                          : entry.status === "done"
                            ? "text-green-600"
                            : "text-gray-500"
                      }`}
                    >
                      {STATUS_LABELS[entry.status]}
                      {entry.error ? `: ${entry.error}` : ""}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleExpanded(entry.id)}
                    className="rounded border px-2 py-1 text-sm"
                  >
                    {entry.expanded ? "Zu" : "Details"}
                  </button>
                  {entry.status === "error" && (
                    <button
                      type="button"
                      onClick={() => uploadEntry(entry)}
                      className="rounded border px-2 py-1 text-sm"
                    >
                      Erneut
                    </button>
                  )}
                  {entry.status === "pending" && (
                    <button
                      type="button"
                      onClick={() => removeEntry(entry.id)}
                      className="text-sm text-red-600"
                    >
                      Entfernen
                    </button>
                  )}
                </div>

                {entry.expanded && (
                  <div className="mt-3 flex flex-wrap gap-2 border-t pt-3">
                    <input
                      placeholder="Bildunterschrift"
                      value={entry.overrides.caption}
                      onChange={(e) => updateOverride(entry.id, { caption: e.target.value })}
                      className="rounded border px-2 py-1 text-sm"
                    />
                    <input
                      placeholder="Registration"
                      value={entry.overrides.aircraftRegistration}
                      onChange={(e) =>
                        updateOverride(entry.id, { aircraftRegistration: e.target.value })
                      }
                      className="rounded border px-2 py-1 text-sm"
                    />
                    <select
                      value={entry.overrides.aircraftTypeId}
                      onChange={(e) => updateOverride(entry.id, { aircraftTypeId: e.target.value })}
                      className="rounded border px-2 py-1 text-sm"
                    >
                      <option value="">Flugzeugtyp…</option>
                      {aircraftTypes.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.displayName}
                        </option>
                      ))}
                    </select>
                    <select
                      value={entry.overrides.airlineId}
                      onChange={(e) => updateOverride(entry.id, { airlineId: e.target.value })}
                      className="rounded border px-2 py-1 text-sm"
                    >
                      <option value="">Airline…</option>
                      {airlines.map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.name}
                        </option>
                      ))}
                    </select>
                    <select
                      value={entry.overrides.operatorCategory}
                      onChange={(e) =>
                        updateOverride(entry.id, {
                          operatorCategory: e.target.value as OperatorCategory,
                        })
                      }
                      className="rounded border px-2 py-1 text-sm"
                    >
                      <option value="">Kategorie…</option>
                      {Object.entries(CATEGORY_LABELS).map(([value, label]) => (
                        <option key={value} value={value}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={startUpload}
              disabled={isUploading}
              className="rounded bg-black px-4 py-2 text-white disabled:opacity-50"
            >
              {isUploading ? "Lädt hoch…" : "Upload starten"}
            </button>
            <span className="text-sm text-gray-500">
              {doneCount} / {entries.length} fertig
            </span>
            {doneCount === entries.length && entries.length > 0 && (
              <a href={backHref} className="text-sm underline">
                Fertig — zurück
              </a>
            )}
          </div>
        </>
      )}
    </div>
  );
}
