import { afterEach, describe, expect, test, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import Home from "@/app/page";
import { UserDirectory } from "@/features/users/UserDirectory";
import type { ApiUser } from "@/features/users/types";

// `connection()` solo tiene sentido dentro de un request de Next.
vi.mock("next/server", () => ({ connection: () => Promise.resolve() }));

// La fuente real sale a la red: la reemplazamos por datos sintéticos.
vi.mock("@/features/users/userService", () => ({
  fetchUsers: (): Promise<ApiUser[]> =>
    Promise.resolve([
      {
        id: 1,
        firstName: "Ada",
        lastName: "Prueba",
        email: "ada@ejemplo.test",
        phone: "+54 911-555-0101",
        image: "https://dummyjson.com/icon/ada/128",
        birthDate: "1990-6-15",
        address: { city: "Ciudad Demo", state: "Provincia Demo" },
        company: { name: "Acme Sintética", title: "Developer", department: "Engineering" },
      },
    ]),
}));

// El error boundary depende del router de Next: en la página lo dejamos pasar.
vi.mock("@/features/users/UserDirectoryErrorBoundary", () => ({
  UserDirectoryErrorBoundary: ({ children }: { children: React.ReactNode }) => children,
}));

afterEach(() => {
  cleanup();
});

describe("Home page", () => {
  test("renderiza el encabezado y el esqueleto mientras cargan los usuarios", () => {
    render(<Home />);

    expect(screen.getByRole("heading", { level: 1, name: "Directorio de usuarios" })).toBeTruthy();
    expect(screen.getByRole("status", { name: "Cargando usuarios" })).toBeTruthy();
  });
});

describe("UserDirectory (Server Component)", () => {
  test("trae los usuarios en el servidor y los entrega a la isla de búsqueda", async () => {
    // Un Server Component es una función async: se resuelve y se renderiza su resultado.
    render(await UserDirectory());

    expect(screen.getByRole("heading", { name: /^Ada Prueba, \d+ años$/ })).toBeTruthy();
    expect(
      screen.getByRole("searchbox", { name: "Buscar por nombre, cargo o ciudad" }),
    ).toBeTruthy();
  });
});
