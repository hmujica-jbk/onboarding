import { formatUser } from "./formatUser";
import type { LoadUsers, UserCardData } from "./types";
import { fetchUsers } from "./userService";

/**
 * Lo que antes hacía `useUsers` en el navegador, ahora en el servidor:
 * pide los usuarios y los deja listos para mostrar.
 * La fuente y la fecha se inyectan (DIP) para testear sin red ni reloj.
 */
export async function getUserCards(
  loadUsers: LoadUsers = fetchUsers,
  today: Date = new Date(),
): Promise<UserCardData[]> {
  const users = await loadUsers();
  return users.map((user) => formatUser(user, today));
}
