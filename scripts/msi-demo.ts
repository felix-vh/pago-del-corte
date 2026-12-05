// scripts/msi-demo.ts
import { msiInstallment } from '../src/domain/msi';

const plan = { total: 15000, months: 12, date: '2026-01-16' };
for (let n = 1; n <= 12; n++) {
  console.log(n, msiInstallment(plan, n));
}