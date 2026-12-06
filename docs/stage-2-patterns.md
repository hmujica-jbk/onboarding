# Etapa 2 — Design Patterns: Server/Client en el directorio de usuarios

Mini-feature: el directorio de usuarios del stage 1 pasa a **traer los datos en el servidor** y suma una
**búsqueda en vivo** en el cliente, con estados de carga y error resueltos por el framework.

- **Datos:** API pública [DummyJSON](https://dummyjson.com/docs/users), usuarios ficticios.
- **Verlo funcionando:** `npm run dev` → [http://localhost:3000](http://localhost:3000)
- **Código:** [`src/features/users/`](../src/features/users/) · página: [`src/app/page.tsx`](../src/app/page.tsx)

## 1. Qué forma de problema reconocí

En el stage 1 el directorio era 100 % cliente: `UserDirectory` tenía `"use client"` y `useUsers` hacía el
`fetch` dentro de un `useEffect`, con un estado `loading | error | success` armado a mano.

Mirando la feature con la pregunta _"¿qué parte necesita el navegador?"_ aparecen dos problemas distintos
mezclados en el mismo componente cliente:

| Parte                       | ¿Depende de la interacción del usuario? | ¿Necesita el navegador?        |
| --------------------------- | --------------------------------------- | ------------------------------ |
| Traer y formatear usuarios  | No: es igual para todos al cargar       | No                             |
| Estados de carga y error    | No: son del _request_, no del usuario   | No                             |
| Filtrar mientras se escribe | Sí                                      | Sí (`useState`, `onChange`)    |
| Pintar las tarjetas         | No                                      | No (pero vive donde se filtra) |

La forma del problema: **datos de solo lectura que se conocen al hacer el request + una pieza chica de
interactividad**. Eso es exactamente lo que resuelve la separación **Server / Client Components** con una
_isla de cliente_.

## 2. Qué patrón elegí

**Server Component para los datos + isla de cliente para la interacción**, con `<Suspense>` y un error
boundary en lugar de estados manuales. Container/Presentational se mantiene, pero ahora el contenedor
corre en el servidor.

```
page.tsx (Server)
└── UserDirectoryErrorBoundary  (Client · catchError)     ← estado "error"
    └── <Suspense fallback={<UserDirectorySkeleton />}>   ← estado "loading"
        └── UserDirectory       (Server · async)          ← trae datos: getUserCards()
            └── UserSearch      (Client · "use client")   ← único estado: la consulta
                └── UserList    (presentacional)          ← solo render
```

```
src/features/users/
├── types.ts                        # contratos (sin cambios)
├── userService.ts                  # fetchUsers: DummyJSON (sin cambios)
├── formatUser.ts                   # funciones puras (sin cambios)
├── getUserCards.ts                 # NUEVO · servidor: carga + formateo, fuente y fecha inyectables
├── filterUsers.ts                  # NUEVO · función pura: filtra sin tildes ni mayúsculas
├── UserDirectory.tsx               # AHORA Server Component async (antes "use client" + hook)
├── UserSearch.tsx                  # NUEVO · isla "use client": input + lista filtrada
├── UserDirectorySkeleton.tsx       # NUEVO · fallback de Suspense
├── UserDirectoryErrorBoundary.tsx  # NUEVO · catchError + botón "Reintentar"
├── UserList.tsx                    # presentacional (sin cambios)
└── useUsers.ts                     # ELIMINADO
```

Cómo se traduce cada estado del stage 1:

| Stage 1 (cliente)                                | Stage 2 (servidor)                                                   |
| ------------------------------------------------ | -------------------------------------------------------------------- |
| `useEffect` + `fetch` después del primer render  | `await getUserCards()` en el Server Component, antes de mandar HTML  |
| `{ status: "loading" }` + `<p>Cargando…</p>`     | `<Suspense fallback={<UserDirectorySkeleton />}>`                    |
| `{ status: "error" }` + mensaje                  | `catchError` → `UserDirectoryErrorFallback` con `retry()`            |
| `cancelled = true` para evitar _race conditions_ | No hace falta: no hay efecto que cancelar                            |
| Todo el directorio en el bundle del cliente      | Solo `UserSearch` + `UserList` (y `filterUsers`) viajan al navegador |

Decisiones de detalle:

- **`"use client"` lo más abajo posible.** Solo `UserSearch` lo declara. `UserList` no tiene la directiva:
  es cliente porque la importa una isla de cliente, no porque lo necesite.
- **Solo datos serializables cruzan la frontera.** `UserSearch` recibe `UserCardData[]` ya formateado; la
  lógica de API y formateo (y la URL) se queda en el servidor.
- **`await connection()`.** La edad depende del día de hoy (`new Date()`), así que con Cache Components el
  directorio se calcula por request. El resultado en el build es un **Partial Prerender (◐)**: el encabezado
  y el esqueleto salen como HTML estático y la lista llega por streaming.
- **El error boundary envuelve al Suspense.** Si DummyJSON falla, el encabezado de la página sigue visible
  y el usuario puede reintentar (`retry()` vuelve a pedir el Server Component). No se muestra
  `error.message`: en producción los errores de Server Components llegan con un mensaje genérico.
- **DIP intacto.** `getUserCards(loadUsers = fetchUsers, today = new Date())` mantiene la inyección del
  stage 1; los tests le pasan un loader falso y una fecha fija, sin mockear `fetch`.
- **Accesibilidad.** Input con `<label>`, `type="search"`, conteo con `aria-live="polite"`, esqueleto con
  `role="status"` y error con `role="alert"`.

## 3. Qué alternativas descarté (y por qué)

### a) Mantener el custom hook `useUsers` con fetch en el cliente — descartada

Era la solución del stage 1 y funcionaba, pero para **este** problema es el lugar equivocado:

- El usuario ve primero "Cargando…" y recién después se pide la API (waterfall: HTML → JS → hidratar → fetch).
  En el servidor el fetch arranca con el request y el HTML ya trae el esqueleto.
- Manda al navegador código que no necesita ahí (servicio, formateo, máquina de estados).
- Reimplementa a mano lo que React y Next ya dan: `loading` = Suspense, `error` = error boundary, y la
  cancelación con `cancelled` desaparece.

El custom hook sigue siendo el patrón correcto cuando los datos **dependen de la interacción** (por ejemplo,
autocompletado contra `/users/search?q=` en cada tecla) o cuando hay que hacer polling. No es el caso.

### b) Un custom hook para el filtro (`useUserFilter`) — descartada ("pattern-itis")

La lógica del filtro es una **función pura** (`filterUsers`) y el estado es un solo `useState`. Envolverlo
en un hook no agregaba reutilización ni testabilidad: `filterUsers` ya se testea sin React y `UserSearch`
se testea con Testing Library. Regla aplicada: _si una función alcanza, usá la función_.

### c) Context o Zustand para la consulta de búsqueda — descartada

La consulta la lee **un solo componente** (`UserSearch`) y la lista vive dentro de él. No hay _prop
drilling_ que evitar ni varios consumidores lejanos. Context sería indirección sin beneficio, y un store
(Zustand) agregaría una dependencia para un estado local. Se reconsidera si aparece otro consumidor lejano
(por ejemplo, un contador de resultados en el header del layout).

### d) Filtrar en el servidor con `searchParams` — descartada por ahora

Un `<form method="get">` + `searchParams` daría cero JS de cliente y URLs compartibles. Lo descarté porque
los 12 usuarios ya están en memoria: un viaje al servidor por cada búsqueda empeora la respuesta del input.
Sería la opción correcta si la lista fuera paginada o muy grande (el filtrado tendría que hacerlo la API).

### e) `"use cache"` + `cacheLife("hours")` en vez de `connection()` — posible siguiente paso

Como los datos casi no cambian, cachearlos tendría sentido en producción. Lo dejé por request para que el
patrón de carga/error sea observable y porque la edad depende de la fecha. El cambio estaría contenido en
`UserDirectory` / `getUserCards`; ningún componente de UI se entera.

## 4. Cómo se ve en los tests

- [`users.test.tsx`](../src/__tests__/users.test.tsx) — `getUserCards` con loader falso (éxito y error que
  se propaga al boundary). Reemplaza a los tests de `useUsers`.
- [`user-search.test.tsx`](../src/__tests__/user-search.test.tsx) — `filterUsers` (puro, con tildes),
  `UserSearch` (filtra al escribir, conteo, "ningún usuario coincide") y el fallback de error (llama a `retry`).
- [`page.test.tsx`](../src/__tests__/page.test.tsx) — la página muestra el esqueleto mientras carga, y el
  Server Component se testea como lo que es: `render(await UserDirectory())`.

Verificación: `npx tsc --noEmit`, `npm test` (15 tests), `npm run lint` y `npm run build` (ruta `/` como ◐ Partial Prerender).
