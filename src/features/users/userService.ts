import type { ApiUser, LoadUsers } from "./types";

const USERS_URL = "https://dummyjson.com/users";
const FIELDS = "firstName,lastName,email,phone,image,birthDate,address,company";

type UsersResponse = {
  users: ApiUser[];
  total: number;
  skip: number;
  limit: number;
};

/** Implementación concreta de LoadUsers contra la API pública DummyJSON. */
export const fetchUsers: LoadUsers = async () => {
  const res = await fetch(`${USERS_URL}?limit=12&select=${FIELDS}`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = (await res.json()) as UsersResponse;
  return data.users;
};
