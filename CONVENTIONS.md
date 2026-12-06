# Convenciones del sandbox

Documento corto y vivo: qué consideramos "mantenible". Se suma una línea cada vez que se confirma un estándar del equipo.

## Stack y por qué está cada pieza

| Pieza                           | Por qué                                                                                                                                              |
| ------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| Next.js (App Router)            | Mismo framework y modelo de rutas que el proyecto real.                                                                                              |
| TypeScript `strict`             | Obliga a decidir `null`/`undefined`, la forma de los objetos y los retornos.                                                                         |
| Tailwind CSS                    | Estilos con utilidades, igual que en el proyecto real.                                                                                               |
| ESLint (`eslint-config-next`)   | Detecta errores y malas prácticas de React/Next antes de correr el código.                                                                           |
| Prettier (+ plugin de Tailwind) | Formato automático: las revisiones discuten lógica, no espacios. Ordena las clases de Tailwind.                                                      |
| Vitest + Testing Library        | Runner de tests (reemplaza a Jest: misma API `describe/test/expect`, más rápido y sin config de Babel). Testing Library prueba lo que ve el usuario. |

## Comandos que tienen que pasar antes de cada commit

```bash
npm run lint          # ESLint sin errores
npm test              # Vitest, una pasada (npm run test:watch para modo watch)
npm run format:check  # Prettier sin diferencias
npx tsc --noEmit      # tipos OK
```

## Código

- TypeScript `strict` siempre; nada de `any` ni `// @ts-ignore` sin un comentario que explique por qué.
- Componentes en PascalCase; un componente por archivo; export default solo para `page.tsx` / `layout.tsx`.
- Imports internos con el alias `@/` (apunta a `src/`).
- Server Components por defecto; `"use client"` solo cuando hace falta estado o eventos del navegador.
- Estilos con clases de Tailwind; nada de CSS suelto salvo `globals.css`.

## Estructura de una feature (SRP + DIP)

Cada feature vive en `src/features/<nombre>/` y separa responsabilidades (ejemplo: `features/users/`, ver [docs/stage-1-solid.md](docs/stage-1-solid.md)):

- **`types.ts`** — contratos (datos de la API, datos listos para mostrar, firma de la fuente de datos).
- **`*Service.ts`** — acceso a datos concreto (`fetch`). Es lo único que conoce URLs.
- **`format*.ts`** — funciones puras de formateo: sin React, sin red, fáciles de testear.
- **`get*.ts`** — carga + formateo en el servidor; recibe la fuente inyectada.
- **`use*.ts`** — custom hook solo si hay lógica de estado reutilizable en el cliente (si una función alcanza, va la función).
- **Componentes de render** — reciben por props solo lo que pintan, nunca hacen `fetch`.
- **Contenedor** — Server Component async que trae los datos y los pasa a la isla de cliente.

## Server / Client (ver [docs/stage-2-patterns.md](docs/stage-2-patterns.md))

- Datos que no dependen de la interacción se traen en un Server Component, no en `useEffect`.
- `"use client"` en la hoja interactiva más chica posible; a la frontera solo cruzan datos serializables.
- Carga con `<Suspense fallback>` y error con un error boundary (`catchError` / `error.tsx`), no estados manuales.
- Context para estado compartido que cambia poco; un store (Zustand) solo si cambia seguido y lo leen muchos.

Pregunta antes de dar un componente por terminado: ¿cuántos actores distintos podrían pedirme cambiarlo?

## Tests

- Los tests viven en `src/__tests__/` o junto al archivo como `*.test.ts(x)`.
- Se consulta por rol/texto accesible (`getByRole`, `getByText`), no por clases ni ids.
- Nombres de test en español, describiendo el comportamiento ("renderiza el encabezado principal").

## Git

- Commits chicos y con un solo propósito; mensaje en imperativo ("Agrega test de la home").
- Nunca commitear `.env*`, credenciales ni datos del cliente.

## Datos

- Solo datos sintéticos o APIs públicas de prueba. Nada de datos ni credenciales del cliente.
