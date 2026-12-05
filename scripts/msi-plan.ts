import { msiInstallment, msiNumber, msiRemaining, type MsiPlan } from '../src/domain/msi';

// Cifras inventadas: compra de $10,000 a 6 meses, con corte 16
const plan: MsiPlan = { total: 1000000, months: 6, date: '2026-11-20' };
const cut = 16;

const meses = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const pesos = (c: number) => (c / 100).toLocaleString('es-MX', { style: 'currency', currency: 'MXN' });

// Recorre de octubre 2026 a junio 2027
for (let k = 2026 * 12 + 9; k <= 2027 * 12 + 5; k++) {
  const year = Math.floor(k / 12);
  const month = meses[k % 12];
  const n = msiNumber(plan, k, cut);
  console.log(
    `${month} ${year}`,
    `| mensualidad ${n}`,
    `| cobra ${pesos(msiInstallment(plan, n))}`,
    `| quedan ${pesos(msiRemaining(plan, n))}`,
  );
}