import { afterEach, describe, expect, test } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import Home from "@/app/page";

afterEach(() => {
  cleanup();
});

describe("Home page", () => {
  test("renderiza el encabezado principal", () => {
    render(<Home />);

    const heading = screen.getByRole("heading", { level: 1 });
    expect(heading.textContent).toContain("To get started, edit the");
  });

  test("muestra los enlaces a Templates y Learning", () => {
    render(<Home />);

    expect(screen.getByRole("link", { name: "Templates" }).getAttribute("href")).toContain(
      "vercel.com/templates",
    );
    expect(screen.getByRole("link", { name: "Learning" }).getAttribute("href")).toContain(
      "nextjs.org/learn",
    );
  });
});
