import { afterEach, describe, expect, test, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { filterUsers, normalize } from "@/features/users/filterUsers";
import { UserSearch } from "@/features/users/UserSearch";
import { UserDirectoryErrorFallback } from "@/features/users/UserDirectoryErrorBoundary";
import type { UserCardData } from "@/features/users/types";

afterEach(() => {
  cleanup();
});

// Tarjetas sintéticas ya formateadas (lo que el servidor le pasa al cliente)
function card(id: number, fullName: string, role: string, location: string): UserCardData {
  return {
    id,
    fullName,
    age: 30,
    avatarUrl: `https://dummyjson.com/icon/u${id}/128`,
    role,
    location,
    email: `u${id}@ejemplo.test`,
    phone: "+54 911-555-0000",
    phoneHref: "tel:+549115550000",
  };
}

const users = [
  card(1, "José Pérez", "Developer · Engineering en Acme", "Córdoba, Demo"),
  card(2, "Ada Prueba", "Designer · Marketing en Beta", "Rosario, Demo"),
  card(3, "Linus Demo", "Manager · Engineering en Gamma", "Mendoza, Demo"),
];

describe("filterUsers (función pura)", () => {
  test("sin consulta devuelve todos", () => {
    expect(filterUsers(users, "   ")).toEqual(users);
  });

  test("busca en nombre, cargo y ubicación", () => {
    expect(filterUsers(users, "ada").map((u) => u.id)).toEqual([2]);
    expect(filterUsers(users, "engineering").map((u) => u.id)).toEqual([1, 3]);
    expect(filterUsers(users, "mendoza").map((u) => u.id)).toEqual([3]);
  });

  test("ignora mayúsculas y tildes", () => {
    expect(normalize("  JOSÉ Córdoba ")).toBe("jose cordoba");
    expect(filterUsers(users, "jose").map((u) => u.id)).toEqual([1]);
    expect(filterUsers(users, "CORDOBA").map((u) => u.id)).toEqual([1]);
  });
});

describe("UserSearch (isla de cliente)", () => {
  test("filtra la lista mientras se escribe y anuncia el conteo", () => {
    render(<UserSearch users={users} />);
    expect(screen.getByText("3 de 3 usuarios")).toBeTruthy();

    fireEvent.change(screen.getByRole("searchbox", { name: "Buscar por nombre, cargo o ciudad" }), {
      target: { value: "engineering" },
    });

    expect(screen.getByText("2 de 3 usuarios")).toBeTruthy();
    expect(screen.getByRole("heading", { name: "José Pérez, 30 años" })).toBeTruthy();
    expect(screen.queryByRole("heading", { name: "Ada Prueba, 30 años" })).toBeNull();
  });

  test("avisa cuando ningún usuario coincide", () => {
    render(<UserSearch users={users} />);

    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "zzz" } });

    expect(screen.getByText("Ningún usuario coincide con «zzz».")).toBeTruthy();
  });
});

describe("UserDirectoryErrorFallback", () => {
  test("muestra el error sin detalles del servidor y permite reintentar", () => {
    const retry = vi.fn();
    render(UserDirectoryErrorFallback({}, { retry }));

    expect(screen.getByRole("alert").textContent).toContain("No se pudieron cargar los usuarios.");
    fireEvent.click(screen.getByRole("button", { name: "Reintentar" }));
    expect(retry).toHaveBeenCalledOnce();
  });
});
