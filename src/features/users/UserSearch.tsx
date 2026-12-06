"use client";

import { useId, useState } from "react";
import { filterUsers } from "./filterUsers";
import type { UserCardData } from "./types";
import { UserList } from "./UserList";

type UserSearchProps = {
  users: UserCardData[];
};

/**
 * Isla de cliente: lo único interactivo de la página (el input de búsqueda).
 * Recibe los datos por props; no sabe de dónde vienen ni cómo se cargan.
 */
export function UserSearch({ users }: UserSearchProps) {
  const [query, setQuery] = useState("");
  const inputId = useId();
  const visible = filterUsers(users, query);
  const hasQuery = query.trim() !== "";

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <label htmlFor={inputId} className="text-sm font-medium">
          Buscar por nombre, cargo o ciudad
        </label>
        <input
          id={inputId}
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Ej.: Engineering"
          className="rounded-md border border-zinc-300 px-3 py-2 dark:border-zinc-700 dark:bg-zinc-900"
        />
      </div>
      <p aria-live="polite" className="text-sm text-zinc-600 dark:text-zinc-400">
        {visible.length} de {users.length} usuarios
      </p>
      {hasQuery && visible.length === 0 ? (
        <p className="text-zinc-500">Ningún usuario coincide con «{query.trim()}».</p>
      ) : (
        <UserList users={visible} />
      )}
    </section>
  );
}
