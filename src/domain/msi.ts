// Meses sin intereses. Reglas en docs/domain.md, sección 2.
// Félix escribe estas funciones; las pruebas están en msi.test.ts.

/** Un plan a meses. Montos en centavos. */
export type MsiPlan = {
  total: number;
  months: number;
  /** Fecha de cargo de la compra, `AAAA-MM-DD`. */
  date: string;
  /** Mensualidad que indica el banco, si la da. */
  monthly?: number;
};

/** Mensualidad base: `monthly` si existe; si no, `floor(total / months)`. */
export function msiBase(plan: MsiPlan): number {
  if (plan.monthly !== undefined) {
    return plan.monthly;
  }
  return Math.floor(plan.total / plan.months);
}

/** Monto de la mensualidad número `n` (1 = la primera). Fuera de 1..months regresa 0. */
export function msiInstallment(plan: MsiPlan, n: number): number {
  if (n < 1 || n > plan.months) {
    return 0;
  }
  const base = msiBase(plan);

  if (n === plan.months) {
    const previous = plan.months - 1;
    const paid = previous * base;
    return plan.total - paid;

  }
  return base;
}

/** Qué número de mensualidad cae en el periodo `k` de una tarjeta con corte `cut`. */
export function msiNumber(plan: MsiPlan, k: number, cut: number): number {
  throw new Error('Pendiente: msiNumber');
}

/** Saldo que falta por pagar después de la mensualidad `n`. */
export function msiRemaining(plan: MsiPlan, n: number): number {
  throw new Error('Pendiente: msiRemaining');
}
