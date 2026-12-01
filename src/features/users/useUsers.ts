import { useEffect, useState } from "react";
import { formatUser } from "./formatUser";
import type { LoadUsers, UserCardData } from "./types";
import { fetchUsers } from "./userService";

export type UsersState =
  | { status: "loading" }
  | { status: "error"; error: string }
  | { status: "success"; users: UserCardData[] };

/**
 * Lógica de datos: pide los usuarios y los deja listos para mostrar.
 * La fuente se inyecta (DIP); por defecto usa la API real.
 */
export function useUsers(loadUsers: LoadUsers = fetchUsers): UsersState {
  const [state, setState] = useState<UsersState>({ status: "loading" });

  useEffect(() => {
    let cancelled = false;

    loadUsers()
      .then((users) => {
        if (cancelled) return;
        const today = new Date();
        setState({ status: "success", users: users.map((user) => formatUser(user, today)) });
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setState({
          status: "error",
          error: err instanceof Error ? err.message : "Error desconocido",
        });
      });

    return () => {
      cancelled = true;
    };
  }, [loadUsers]);

  return state;
}
