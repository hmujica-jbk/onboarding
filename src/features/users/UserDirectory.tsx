import { connection } from "next/server";
import { getUserCards } from "./getUserCards";
import { UserSearch } from "./UserSearch";

/**
 * Server Component (sin "use client"): trae los datos en el servidor y
 * le pasa a la isla de cliente solo datos serializables, ya formateados.
 * No hay estado de carga ni de error acá: los resuelven <Suspense> y el
 * error boundary que lo envuelven en la página.
 */
export async function UserDirectory() {
  // La edad depende del día de hoy: se calcula por request, no en el build.
  await connection();
  const users = await getUserCards();

  return <UserSearch users={users} />;
}
