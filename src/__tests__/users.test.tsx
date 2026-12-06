import { afterEach, describe, expect, test } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { calculateAge, formatUser, toPhoneHref } from "@/features/users/formatUser";
import { UserList } from "@/features/users/UserList";
import { getUserCards } from "@/features/users/getUserCards";
import type { ApiUser, LoadUsers } from "@/features/users/types";

afterEach(() => {
  cleanup();
});

// Datos sintéticos con la forma de DummyJSON
const apiUser: ApiUser = {
  id: 1,
  firstName: "Ada",
  lastName: "Prueba",
  email: "Ada.Prueba@X.DummyJSON.com",
  phone: "+54 911-555-0101",
  image: "https://dummyjson.com/icon/ada/128",
  birthDate: "1990-6-15",
  address: { city: "Ciudad Demo", state: "Provincia Demo" },
  company: { name: "Acme Sintética", title: "Developer", department: "Engineering" },
};

const TODAY = new Date(2026, 11, 1); // 1 de diciembre de 2026

describe("formatUser (función pura)", () => {
  test("arma la tarjeta lista para mostrar", () => {
    expect(formatUser(apiUser, TODAY)).toEqual({
      id: 1,
      fullName: "Ada Prueba",
      age: 36,
      avatarUrl: "https://dummyjson.com/icon/ada/128",
      role: "Developer · Engineering en Acme Sintética",
      location: "Ciudad Demo, Provincia Demo",
      email: "ada.prueba@x.dummyjson.com",
      phone: "+54 911-555-0101",
      phoneHref: "tel:+549115550101",
    });
  });

  test("calculateAge descuenta un año si el cumpleaños todavía no llegó", () => {
    expect(calculateAge("2000-12-2", TODAY)).toBe(25);
    expect(calculateAge("2000-12-1", TODAY)).toBe(26);
  });

  test("toPhoneHref deja solo dígitos y el +", () => {
    expect(toPhoneHref("+1 (555) 010-2030")).toBe("tel:+15550102030");
  });
});

describe("UserList (solo render)", () => {
  test("muestra los datos que recibe", () => {
    render(<UserList users={[formatUser(apiUser, TODAY)]} />);

    expect(screen.getByRole("heading", { name: "Ada Prueba, 36 años" })).toBeTruthy();
    expect(screen.getByRole("img", { name: "Foto de Ada Prueba" })).toBeTruthy();
    expect(
      screen.getByRole("link", { name: "ada.prueba@x.dummyjson.com" }).getAttribute("href"),
    ).toBe("mailto:ada.prueba@x.dummyjson.com");
  });

  test("avisa cuando no hay usuarios", () => {
    render(<UserList users={[]} />);

    expect(screen.getByText("No hay usuarios para mostrar.")).toBeTruthy();
  });
});

describe("getUserCards (fuente de datos y fecha inyectadas)", () => {
  test("devuelve los usuarios formateados", async () => {
    const loadUsers: LoadUsers = () => Promise.resolve([apiUser]);

    const cards = await getUserCards(loadUsers, TODAY);

    expect(cards).toEqual([formatUser(apiUser, TODAY)]);
  });

  test("propaga el error para que lo capture el error boundary", async () => {
    const loadUsers: LoadUsers = () => Promise.reject(new Error("HTTP 500"));

    await expect(getUserCards(loadUsers, TODAY)).rejects.toThrow("HTTP 500");
  });
});
