import type { UserCardData } from "./types";

/** Minúsculas y sin tildes: "José" y "jose" tienen que coincidir. */
export function normalize(text: string): string {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();
}

/** Función pura: filtra por nombre, cargo o ubicación. Consulta vacía = todos. */
export function filterUsers(users: UserCardData[], query: string): UserCardData[] {
  const needle = normalize(query);
  if (needle === "") return users;
  return users.filter((user) =>
    [user.fullName, user.role, user.location].some((field) => normalize(field).includes(needle)),
  );
}
