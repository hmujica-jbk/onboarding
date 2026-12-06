# Onboarding · Sandbox

Banco de pruebas personal con el mismo stack del proyecto real. Acá se practican las etapas del onboarding sin depender de credenciales ni del repo del cliente.

## Stack

- **Next.js 16** (App Router, Turbopack, React Compiler)
- **React 19** + **TypeScript** en modo `strict`
- **Tailwind CSS 4**
- **ESLint** + **Prettier** (con orden automático de clases de Tailwind)
- **Vitest** + **Testing Library** (jsdom)

## Empezar

Requiere Node.js 20.9 o superior.

```bash
npm install
npm run dev      # http://localhost:3000
```

## Scripts

| Comando                | Qué hace                                   |
| ---------------------- | ------------------------------------------ |
| `npm run dev`          | Servidor de desarrollo                     |
| `npm run build`        | Build de producción                        |
| `npm start`            | Sirve el build                             |
| `npm run lint`         | ESLint                                     |
| `npm test`             | Corre los tests una vez                    |
| `npm run test:watch`   | Tests en modo watch                        |
| `npm run format`       | Formatea todo con Prettier                 |
| `npm run format:check` | Verifica el formato sin modificar archivos |

## Estructura

```
src/
├── app/          # Rutas (App Router): layout, páginas y estilos globales
├── features/     # Código por feature: tipos, servicio, formateo, hooks y componentes
└── __tests__/    # Tests con Vitest + Testing Library
```

El alias `@/` apunta a `src/`. El ejercicio de SOLID (etapa 1) está explicado en [docs/stage-1-solid.md](docs/stage-1-solid.md) y el de design patterns (etapa 2) en [docs/stage-2-patterns.md](docs/stage-2-patterns.md).

## Antes de cada commit

```bash
npm run lint && npm test && npm run format:check
```

## Convenciones

Las reglas del equipo y el porqué de cada pieza del stack están en [CONVENTIONS.md](CONVENTIONS.md).

> **Regla:** solo datos sintéticos o APIs públicas de prueba. Nada de datos ni credenciales del cliente.
