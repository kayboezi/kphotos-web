export default function Loading() {
  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-10">
      <div className="h-8 w-40 animate-pulse rounded bg-gray-200" />
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="aspect-square animate-pulse rounded bg-gray-200" />
        ))}
      </div>
    </main>
  );
}
