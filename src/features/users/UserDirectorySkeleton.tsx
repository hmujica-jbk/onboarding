/** Fallback de <Suspense>: se ve mientras el servidor trae los usuarios. */
export function UserDirectorySkeleton() {
  return (
    <div role="status" aria-label="Cargando usuarios" className="flex flex-col gap-4">
      <div className="h-16 animate-pulse rounded-md bg-zinc-100 dark:bg-zinc-800" />
      <ul className="grid gap-4 sm:grid-cols-2" aria-hidden="true">
        {Array.from({ length: 4 }, (_, i) => (
          <li
            key={i}
            className="h-28 animate-pulse rounded-lg border border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900"
          />
        ))}
      </ul>
    </div>
  );
}
