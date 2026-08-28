import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex max-w-md flex-col items-center gap-3 px-4 py-20 text-center">
      <h1 className="text-2xl font-semibold">Seite nicht gefunden</h1>
      <p className="text-gray-500">
        Diese Seite gibt es nicht (mehr). Vielleicht ist der Link veraltet.
      </p>
      <Link href="/" className="mt-2 rounded bg-black px-4 py-2 text-white">
        Zur Startseite
      </Link>
    </main>
  );
}
