"use client";

import { useEffect, useState } from "react";

export type LightboxPhoto = {
  id: string;
  thumbUrl: string;
  largeUrl: string;
  caption?: string | null;
};

export function PhotoLightboxGrid({ photos }: { photos: LightboxPhoto[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  useEffect(() => {
    if (openIndex === null) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpenIndex(null);
      if (e.key === "ArrowLeft") setOpenIndex((i) => (i === null ? null : (i - 1 + photos.length) % photos.length));
      if (e.key === "ArrowRight") setOpenIndex((i) => (i === null ? null : (i + 1) % photos.length));
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openIndex, photos.length]);

  if (photos.length === 0) {
    return <p className="text-sm text-gray-500">Keine Fotos.</p>;
  }

  const current = openIndex !== null ? photos[openIndex] : null;

  return (
    <>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
        {photos.map((photo, i) => (
          <button
            key={photo.id}
            onClick={() => setOpenIndex(i)}
            className="block aspect-square overflow-hidden rounded"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={photo.thumbUrl}
              alt={photo.caption ?? ""}
              className="h-full w-full object-cover transition hover:scale-105"
            />
          </button>
        ))}
      </div>

      {current && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
          onClick={() => setOpenIndex(null)}
        >
          <button
            onClick={(e) => {
              e.stopPropagation();
              setOpenIndex(null);
            }}
            className="absolute right-4 top-4 text-3xl text-white"
            aria-label="Schließen"
          >
            ×
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              setOpenIndex((i) => (i === null ? null : (i - 1 + photos.length) % photos.length));
            }}
            className="absolute left-4 text-4xl text-white"
            aria-label="Vorheriges Foto"
          >
            ‹
          </button>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={current.largeUrl}
            alt={current.caption ?? ""}
            className="max-h-full max-w-full object-contain"
            onClick={(e) => e.stopPropagation()}
          />
          <button
            onClick={(e) => {
              e.stopPropagation();
              setOpenIndex((i) => (i === null ? null : (i + 1) % photos.length));
            }}
            className="absolute right-4 text-4xl text-white"
            aria-label="Nächstes Foto"
          >
            ›
          </button>
          {current.caption && (
            <p className="absolute bottom-4 left-1/2 max-w-[80%] -translate-x-1/2 text-center text-sm text-white">
              {current.caption}
            </p>
          )}
        </div>
      )}
    </>
  );
}
