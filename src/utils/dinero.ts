// Acepta "12", "12.5", "12,50". Devuelve céntimos, o null si el texto no es válido.
const FORMATO = /^\d+([.,]\d{1,2})?$/;

export function solesACentimos(texto: string): number | null {
  const limpio = texto.trim();
  if (!FORMATO.test(limpio)) return null;
  const [enteros, decimales = ''] = limpio.replace(',', '.').split('.');
  // Sin floats: armamos los céntimos con números enteros
  return Number(enteros) * 100 + Number(decimales.padEnd(2, '0'));
}

export function formatearSoles(centimos: number): string {
  const signo = centimos < 0 ? '−' : '';
  const abs = Math.abs(centimos);
  const soles = Math.floor(abs / 100).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const cent = String(abs % 100).padStart(2, '0');
  return `${signo}S/ ${soles}.${cent}`;
}