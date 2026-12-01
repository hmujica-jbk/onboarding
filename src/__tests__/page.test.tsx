import { afterEach, describe, expect, test, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import Home from "@/app/page";
import type { ApiUser } from "@/features/users/types";

// La página usa la fuente real por defecto: la reemplazamos para no salir a la red.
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

afterEach(() => {
  cleanup();
});

describe("Home page", () => {
  test("renderiza el encabezado principal", () => {
    render(<Home />);

    expect(screen.getByRole("heading", { level: 1, name: "Directorio de usuarios" })).toBeTruthy();
  });

  test("muestra el listado de usuarios al cargar", async () => {
    render(<Home />);

    expect(screen.getByText("Cargando usuarios…")).toBeTruthy();
    expect(await screen.findByRole("heading", { name: /^Ada Prueba, \d+ años$/ })).toBeTruthy();
  });
});
