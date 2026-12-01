/** Forma del usuario tal como la devuelve DummyJSON (solo los campos que pedimos). */
export type ApiUser = {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  image: string;
  /** Formato "AAAA-M-D", sin ceros a la izquierda (ej. "1996-5-30"). */
  birthDate: string;
  address: { city: string; state: string };
  company: { name: string; title: string; department: string };
};

/** Forma lista para mostrar: ya formateada, sin lógica pendiente. */
export type UserCardData = {
  id: number;
  fullName: string;
  age: number;
  avatarUrl: string;
  role: string;
  location: string;
  email: string;
  phone: string;
  phoneHref: string;
};

/** Contrato de la fuente de datos: cualquier función que cumpla esto sirve. */
export type LoadUsers = () => Promise<ApiUser[]>;
