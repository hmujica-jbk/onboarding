import type { ApiUser, UserCardData } from "./types";

/**
 * Edad cumplida a una fecha dada. Recibe `today` en vez de leer el reloj
 * para seguir siendo pura (y testeable con fechas fijas).
 */
export function calculateAge(birthDate: string, today: Date): number {
  const [year, month, day] = birthDate.split("-").map(Number);
  let age = today.getFullYear() - year;
  const birthdayPending =
    today.getMonth() + 1 < month || (today.getMonth() + 1 === month && today.getDate() < day);
  if (birthdayPending) age--;
  return age;
}

/** Deja solo dígitos y "+" para usar en un enlace tel:. */
export function toPhoneHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}

/** Función pura: misma entrada, misma salida, sin efectos. */
export function formatUser(user: ApiUser, today: Date): UserCardData {
  return {
    id: user.id,
    fullName: `${user.firstName} ${user.lastName}`,
    age: calculateAge(user.birthDate, today),
    avatarUrl: user.image,
    role: `${user.company.title} · ${user.company.department} en ${user.company.name}`,
    location: `${user.address.city}, ${user.address.state}`,
    email: user.email.toLowerCase(),
    phone: user.phone,
    phoneHref: toPhoneHref(user.phone),
  };
}
