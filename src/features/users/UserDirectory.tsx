"use client";

import { UserList } from "./UserList";
import { useUsers } from "./useUsers";

/** Contenedor: conecta el hook con la vista y decide qué estado mostrar. */
export function UserDirectory() {
  const state = useUsers();

  if (state.status === "loading") return <p className="text-zinc-500">Cargando usuarios…</p>;
  if (state.status === "error") {
    return <p className="text-red-600">No se pudieron cargar los usuarios: {state.error}</p>;
  }

  return <UserList users={state.users} />;
}
