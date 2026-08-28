export default function Loading() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-10">
      <div className="h-8 w-56 animate-pulse rounded bg-gray-200" />
      <div className="mt-4 flex flex-col gap-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-14 animate-pulse rounded border bg-gray-100" />
        ))}
      </div>
    </main>
  );
}
