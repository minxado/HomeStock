// live: se muestra al escribir. Si no, al salir del campo o al guardar.
export type Issue = { text: string; live?: boolean } | null;
export const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

// Para buscar, no para comparar nombres: la base sí distingue las tildes
const plain = (text: string) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
export const matchesSearch = (name: string, search: string) => plain(name).includes(plain(search.trim()));

export function nameIssue(value: string, max: number, taken: string[] = []): Issue {
  if (!value.trim()) return { text: 'Escribe el nombre' };
  if (value.trim().length > max) return { text: `Máximo ${max} caracteres`, live: true };
  if (taken.some((t) => same(t, value))) return { text: 'Ya existe otro con ese nombre' };
  return null;
}
export function amountIssue(value: string, unit: string): Issue {
  const v = value.trim();
  if (!v) return { text: 'Escribe una cantidad' };
  if (!/^[0-9.,]+$/.test(v)) return { text: 'Usa solo números desde 0', live: true };
  if ((unit === 'unidad' || unit === 'paquete') && /[.,]/.test(v)) return { text: 'Esta unidad no admite cantidades decimales', live: true };
  if (!/^\d*([.,]\d*)?$/.test(v)) return { text: 'Usa un solo separador decimal', live: true };
  if (/[.,]\d{4,}$/.test(v)) return { text: 'Máximo 3 decimales', live: true };
  if (!/\d/.test(v)) return { text: 'Escribe un número' };
  if (Number(v.replace(',', '.')) >= 1e9) return { text: 'La cantidad es demasiado grande', live: true };
  return null;
}
export function codeIssue(value: string): Issue {
  if (!value.trim()) return { text: 'Escribe el código' };
  if (/[^a-z0-9\s-]/i.test(value)) return { text: 'Usa solo letras y números', live: true };
  if (value.replace(/[\s-]/g, '').length !== 12) return { text: 'El código tiene 12 caracteres' };
  return null;
}
export const visible = (issue: Issue, touched?: boolean) => (issue && (issue.live || touched) ? issue.text : '');
