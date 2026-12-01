"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

type User = {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  image: string;
  birthDate: string;
  address: { city: string; state: string };
  company: { name: string; title: string; department: string };
};

export function UserDirectory() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(
      "https://dummyjson.com/users?limit=12&select=firstName,lastName,email,phone,image,birthDate,address,company",
    )
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<{ users: User[] }>;
      })
      .then((data) => setUsers(data.users))
      .catch((err: unknown) => setError(err instanceof Error ? err.message : "Error desconocido"))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="text-zinc-500">Cargando usuarios…</p>;
  if (error) return <p className="text-red-600">No se pudieron cargar los usuarios: {error}</p>;

  return (
    <ul className="grid gap-4 sm:grid-cols-2">
      {users.map((user) => {
        const birth = new Date(user.birthDate);
        const today = new Date();
        let age = today.getFullYear() - birth.getFullYear();
        if (
          today.getMonth() < birth.getMonth() ||
          (today.getMonth() === birth.getMonth() && today.getDate() < birth.getDate())
        ) {
          age--;
        }

        return (
          <li
            key={user.id}
            className="flex gap-4 rounded-lg border border-zinc-200 p-4 dark:border-zinc-800"
          >
            <Image
              src={user.image}
              alt={`Foto de ${user.firstName} ${user.lastName}`}
              width={64}
              height={64}
              className="size-16 rounded-full bg-zinc-100"
            />
            <div className="min-w-0">
              <h2 className="font-semibold">
                {user.firstName} {user.lastName}, {age} años
              </h2>
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                {user.company.title} · {user.company.department} en {user.company.name}
              </p>
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                {user.address.city}, {user.address.state}
              </p>
              <a className="block truncate text-sm text-blue-600" href={`mailto:${user.email}`}>
                {user.email.toLowerCase()}
              </a>
              <a className="text-sm" href={`tel:${user.phone.replace(/[^\d+]/g, "")}`}>
                {user.phone}
              </a>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
