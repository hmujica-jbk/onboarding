import type { Metadata } from "next";
import { UserDirectory } from "@/features/users/UserDirectory";

export const metadata: Metadata = {
  title: "Usuarios",
};

export default function UsuariosPage() {
  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-6 py-16">
      <h1 className="mb-8 text-3xl font-semibold tracking-tight">Usuarios</h1>
      <UserDirectory />
    </main>
  );
}
