// Periodos de corte. Reglas en docs/domain.md, sección 1.
// Félix escribe estas funciones; las pruebas están en periods.test.ts.

/**
 * Día de corte que aplica en un mes: el menor entre `cut` y el último día del mes.
 * `month0` va de 0 (enero) a 11 (diciembre).
 */
export function effectiveCut(year: number, month0: number, cut: number): number {
  const lastDay = new Date(year, month0 + 1, 0).getDate();
  return Math.min(cut, lastDay);
}

/**
 * Llave del periodo al que pertenece una fecha `AAAA-MM-DD`:
 * año * 12 + mes0 del mes en que termina el periodo.
 */
export function periodKey(date: string, cut: number): number {
  const [year, month, day] = date.split('-').map(Number);
  if (
    year === undefined || Number.isNaN(year) ||
    month === undefined || Number.isNaN(month) ||
    day === undefined || Number.isNaN(day)
  ) {
    throw new Error(`Fecha inválida: ${date}`);
  }
  const month0 = month - 1; // Convertir a 0-11
  const key = year * 12 + month0;
  if (day <= effectiveCut(year, month0, cut)) {
    return key;
  }
    return key + 1;
}
