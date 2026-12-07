// Cargos fijos (recurrentes). Reglas en docs/domain.md, sección 3.
// Félix escribe estas funciones; las pruebas están en recurring.test.ts.
import { effectiveCut, periodKey } from "./periods";


/** Un cargo que se repite cada mes en la misma tarjeta. Montos en centavos. */
export type Recurring = {
  id: string;
  desc: string;
  amount: number;
  /** Día del mes en que suele llegar el cargo (1 a 31). */
  day: number;
  /** Id de la tarjeta. */
  card: string;
};

/** Una compra real registrada en una tarjeta. */
export type Purchase = {
  id: string;
  desc: string;
  /** Fecha de cargo, `AAAA-MM-DD`. */
  date: string;
  amount: number;
  card: string;
  /** Si la compra corresponde a un cargo fijo, su id. */
  recId?: string;
};

/**
 * Fecha (`AAAA-MM-DD`) en que se espera el cargo fijo dentro del periodo `k`.
 * Si `day` es mayor que el corte, cae en el mes anterior al cierre del periodo.
 */
export function recurringDate(rec: Recurring, k: number, cut: number): string {
  const year = Math.floor(k / 12);
  const month0 = k % 12;
  let y = year;
  let m = month0;
  if (rec.day > effectiveCut(year, month0, cut)) {
    // ajustar m y y al mes anterior
    m -= 1;
    if (m < 0) {
      y -= 1;
      m = 11;
    }
  }
  // paso 3: el día, sin pasarse del último día del mes m
  const d = effectiveCut(y, m, rec.day);
  // paso 4: un solo return con el formato
  return `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

/** Compara dos descripciones sin importar mayúsculas ni espacios al inicio o al final. */
export function sameDesc(a: string, b: string): boolean {
  const aLow = a.trim().toLowerCase();
  const bLow = b.trim().toLowerCase();

  return aLow === bLow
}

/**
 * ¿Ya existe en el periodo `k` una compra real que corresponde a este cargo fijo?
 * Cuenta si es de la misma tarjeta y tiene la misma descripción o el mismo `recId`.
 */
export function isCovered(rec: Recurring, purchases: Purchase[], k: number, cut: number): boolean {
  throw new Error('Pendiente: isCovered');
}

/**
 * ¿Se debe mostrar el cargo fijo como "Esperado" en el periodo `k`?
 * Solo en el periodo de hoy o en los futuros, y solo si todavía no llegó el cargo real.
 */
export function shouldProject(
  rec: Recurring,
  purchases: Purchase[],
  k: number,
  todayKey: number,
  cut: number,
): boolean {
  throw new Error('Pendiente: shouldProject');
}
