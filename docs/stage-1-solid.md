# Etapa 1 — SOLID: antes y después

Ejercicio: tomar un componente que hace **fetch + formateo + render** y rehacerlo para que cumpla **SRP + DIP**.

- **Datos:** API pública [DummyJSON](https://dummyjson.com/docs/users) (`https://dummyjson.com/users`), usuarios ficticios, sin clave.
- **Verlo funcionando:** `npm run dev` → [http://localhost:3000](http://localhost:3000) (página principal)
- **Antes:** commit `Stage 1 (antes)` → `git show HEAD~1:src/features/users/UserDirectory.tsx`
- **Después:** commit `Stage 1 (después)` → `git log --oneline --grep "Stage 1"` (en la etapa 2 el fetch pasó al servidor, ver [stage-2-patterns.md](stage-2-patterns.md))

## Antes

Un solo componente, `UserDirectory.tsx`, que hace todo:

```tsx
export function UserDirectory() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // 1. De dónde salen los datos: fetch directo a una URL concreta
  useEffect(() => {
    fetch("https://dummyjson.com/users?limit=12&select=...")
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<{ users: User[] }>;
      })
      .then((data) => setUsers(data.users))
      .catch((err: unknown) => setError(err instanceof Error ? err.message : "Error desconocido"))
      .finally(() => setLoading(false));
  }, []);

  return (
    <ul>
      {users.map((user) => {
        // 2. Reglas de negocio: cálculo de edad mezclado con el render
        const birth = new Date(user.birthDate);
        const today = new Date();
        let age = today.getFullYear() - birth.getFullYear();
        if (/* todavía no cumplió */) age--;

        // 3. Cómo se ve: JSX + Tailwind, con más formateo adentro
        return (
          <li key={user.id}>
            <h2>{user.firstName} {user.lastName}, {age} años</h2>
            <p>{user.company.title} · {user.company.department} en {user.company.name}</p>
            <a href={`mailto:${user.email}`}>{user.email.toLowerCase()}</a>
            <a href={`tel:${user.phone.replace(/[^\d+]/g, "")}`}>{user.phone}</a>
          </li>
        );
      })}
    </ul>
  );
}
```

**Razones para cambiar que tenía:**

| Si cambia...                                  | Quién lo pide         | Hay que tocar   |
| --------------------------------------------- | --------------------- | --------------- |
| La API (URL, campos, paginación, auth, caché) | Backend / integración | `UserDirectory` |
| Cómo se calcula la edad o se arma el cargo    | Producto / negocio    | `UserDirectory` |
| El diseño de la tarjeta                       | Diseño / UI           | `UserDirectory` |
| Cómo se manejan la carga y el error           | UX                    | `UserDirectory` |

Cuatro actores distintos para un solo archivo → viola **SRP**. Y depende de `fetch` + una URL concreta → viola **DIP**:
para testearlo hay que mockear `fetch` global, y el cálculo de edad usa `new Date()` adentro, así que el
resultado del test cambia según el día en que se corre.

## Después

```
src/features/users/
├── types.ts          # contratos: ApiUser, UserCardData, LoadUsers
├── userService.ts    # fetchUsers: implementación concreta de LoadUsers (DummyJSON)
├── formatUser.ts     # funciones puras: ApiUser + fecha -> UserCardData (edad, cargo, tel:)
├── useUsers.ts       # hook: carga + estado (loading/error/success), fuente inyectable
├── UserList.tsx      # solo render: recibe UserCardData[]
└── UserDirectory.tsx # contenedor: conecta useUsers con UserList
```

| Si cambia...                            | Se toca solo                        |
| --------------------------------------- | ----------------------------------- |
| La API                                  | `userService.ts` (y `ApiUser`)      |
| El cálculo de edad o el texto del cargo | `formatUser.ts`                     |
| El diseño de la tarjeta                 | `UserList.tsx`                      |
| Cómo se manejan carga y error           | `useUsers.ts` / `UserDirectory.tsx` |

**Qué razón para cambiar tenía el "antes" que el "después" ya no tiene:** el componente ya no cambia cuando
cambia la API ni cuando cambia una regla de negocio (edad, cargo, teléfono). `UserList` solo cambia si cambia el diseño.

## Los cinco principios en este código

- **SRP** — cada archivo responde a un solo actor (tabla de arriba). `formatUser` es de negocio, `UserList` es de diseño.
- **DIP** — `useUsers(loadUsers: LoadUsers = fetchUsers)` depende del contrato `LoadUsers`, no de `fetch`.
  En los tests se le pasa `() => Promise.resolve([apiUser])` y no hay que mockear nada global.
  Lo mismo con el reloj: `formatUser(user, today)` recibe la fecha en vez de leerla.
- **LSP** — cualquier función que cumpla `LoadUsers` (DummyJSON, un fake de test, un JSON local) se puede
  usar en lugar de otra sin que el hook note la diferencia: mismo contrato, mismo comportamiento.
- **ISP** — `UserList` recibe solo `users: UserCardData[]`, con los campos que pinta. No recibe el
  `ApiUser` entero (con dirección de la empresa, coordenadas, etc.) ni flags de carga que no usa.
- **OCP** — para sumar otra fuente (por ejemplo, la búsqueda `https://dummyjson.com/users/search?q=...`) se
  escribe una nueva función `LoadUsers` y se inyecta: se extiende sin modificar `useUsers` ni `UserList`.

## Cómo se ve en los tests

[`src/__tests__/users.test.tsx`](../src/__tests__/users.test.tsx) prueba cada pieza por separado, con datos sintéticos:

- `formatUser` / `calculateAge`: entrada → salida con una fecha fija, sin render ni red.
- `UserList`: se le pasan datos y se verifica lo que ve el usuario.
- `useUsers`: se le inyecta un `LoadUsers` falso (éxito y error).

El "antes" no tenía tests: para probarlo había que mockear `fetch` global, controlar el reloj y esperar al render completo.
