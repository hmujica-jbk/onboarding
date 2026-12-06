import { Suspense } from "react";
import { UserDirectory } from "@/features/users/UserDirectory";
import { UserDirectoryErrorBoundary } from "@/features/users/UserDirectoryErrorBoundary";
import { UserDirectorySkeleton } from "@/features/users/UserDirectorySkeleton";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-6 py-16">
      <header className="mb-8">
        <h1 className="text-3xl font-semibold tracking-tight">Directorio de usuarios</h1>
        <p className="mt-2 text-zinc-600 dark:text-zinc-400">
          Datos ficticios de la API pública{" "}
          <a
            className="text-blue-600 underline-offset-2 hover:underline"
            href="https://dummyjson.com/docs/users"
            target="_blank"
            rel="noopener noreferrer"
          >
            DummyJSON
          </a>
          .
        </p>
      </header>
      {/* Error > Suspense > datos: el boundary de error envuelve al de carga. */}
      <UserDirectoryErrorBoundary>
        <Suspense fallback={<UserDirectorySkeleton />}>
          <UserDirectory />
        </Suspense>
      </UserDirectoryErrorBoundary>
    </main>
  );
}
