import Image from "next/image";
import type { UserCardData } from "./types";

type UserListProps = {
  users: UserCardData[];
};

/** Solo render: recibe datos ya formateados, no sabe de dónde vienen. */
export function UserList({ users }: UserListProps) {
  if (users.length === 0) return <p className="text-zinc-500">No hay usuarios para mostrar.</p>;

  return (
    <ul className="grid gap-4 sm:grid-cols-2">
      {users.map((user) => (
        <li
          key={user.id}
          className="flex gap-4 rounded-lg border border-zinc-200 p-4 dark:border-zinc-800"
        >
          <Image
            src={user.avatarUrl}
            alt={`Foto de ${user.fullName}`}
            width={64}
            height={64}
            className="size-16 rounded-full bg-zinc-100"
          />
          <div className="min-w-0">
            <h2 className="font-semibold">
              {user.fullName}, {user.age} años
            </h2>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">{user.role}</p>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">{user.location}</p>
            <a className="block truncate text-sm text-blue-600" href={`mailto:${user.email}`}>
              {user.email}
            </a>
            <a className="text-sm" href={user.phoneHref}>
              {user.phone}
            </a>
          </div>
        </li>
      ))}
    </ul>
  );
}
