"use client";

import { catchError, type ErrorInfo } from "next/error";

/**
 * Fallback del error boundary. Va exportado aparte para poder testearlo.
 * No muestra `error.message`: en producción los errores de Server Components
 * llegan con un mensaje genérico (para no filtrar detalles del servidor).
 */
export function UserDirectoryErrorFallback(_props: object, { retry }: Pick<ErrorInfo, "retry">) {
  return (
    <div role="alert" className="flex flex-col items-start gap-3">
      <p className="text-red-600">No se pudieron cargar los usuarios.</p>
      <button
        type="button"
        onClick={() => retry()}
        className="rounded-md border border-zinc-300 px-3 py-1.5 text-sm dark:border-zinc-700"
      >
        Reintentar
      </button>
    </div>
  );
}

/** Error boundary a nivel componente: si falla el directorio, el resto de la página sigue en pie. */
export const UserDirectoryErrorBoundary = catchError(UserDirectoryErrorFallback);
