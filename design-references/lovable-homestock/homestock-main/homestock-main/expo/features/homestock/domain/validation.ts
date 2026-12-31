// Every rule returns a short message in Spanish, or null when the value is fine.

export type QuantityCheck = { value: number; error: null } | { value: null; error: string };

/** Quantities are whole numbers from 0 up. "1.5", "1," and "-2" are refused as soon as they are typed. */
export function checkQuantity(text: string): QuantityCheck {
  const clean = text.trim();
  if (clean === "") return { value: null, error: "Escribe una cantidad." };
  if (/^\d+$/.test(clean)) {
    const value = Number(clean);
    return value <= 9999 ? { value, error: null } : { value: null, error: "El máximo es 9999." };
  }
  if (/^\d*[.,]\d*$/.test(clean)) return { value: null, error: "Usa un número entero, sin decimales." };
  if (/^-\d*([.,]\d*)?$/.test(clean)) return { value: null, error: "La cantidad no puede ser negativa." };
  return { value: null, error: "Usa solo números." };
}

const key = (text: string) =>
  text
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

/** Search ignores capital letters and accents. */
export const matches = (text: string, query: string) => key(text).includes(key(query));

export function checkName(text: string, options: { empty: string; taken?: string[]; takenMessage?: string; max?: number }) {
  const { empty, taken = [], takenMessage = "Ese nombre ya existe.", max = 60 } = options;
  if (!text.trim()) return empty;
  if (text.trim().length > max) return `Usa ${max} caracteres o menos.`;
  if (taken.some((other) => key(other) === key(text))) return takenMessage;
  return null;
}

export function checkEmail(text: string) {
  if (!text.trim()) return "Escribe tu correo.";
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(text.trim()) ? null : "Revisa el correo. Ejemplo: ana@correo.com";
}

export function checkNewPassword(text: string) {
  if (!text) return "Escribe una contraseña.";
  return text.length >= 8 ? null : "Usa 8 caracteres o más.";
}

export const CODE_LENGTH = 8;

/** People paste codes with spaces, dashes or in lower case. */
export const cleanCode = (text: string) => text.replace(/[\s-]/g, "").toUpperCase();

export function checkCode(text: string) {
  const code = cleanCode(text);
  if (!code) return "Escribe el código de invitación.";
  if (/[^A-Z0-9]/.test(code)) return "El código solo lleva letras y números.";
  if (code.length > CODE_LENGTH) return `El código tiene ${CODE_LENGTH} caracteres.`;
  return code.length < CODE_LENGTH ? `Faltan caracteres: el código tiene ${CODE_LENGTH}.` : null;
}
