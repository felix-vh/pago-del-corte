import { describe, expect, it } from 'vitest';
import { msiBase, msiInstallment, msiNumber, msiRemaining, type MsiPlan } from './msi';

// Cifras inventadas, igual que en docs/domain.md.
const conMensualidad: MsiPlan = { total: 125050, months: 6, monthly: 20900, date: '2026-11-10' };
const sinMensualidad: MsiPlan = { total: 100000, months: 3, date: '2026-11-10' };

// Llave del periodo que termina en ese año y mes (1 a 12).
const k = (year: number, month: number) => year * 12 + (month - 1);

describe('msiBase', () => {
  it('usa la mensualidad del banco cuando existe', () => {
    expect(msiBase(conMensualidad)).toBe(20900);
  });

  it('sin mensualidad, divide el total y redondea hacia abajo', () => {
    expect(msiBase(sinMensualidad)).toBe(33333);
  });
});

describe('msiInstallment', () => {
  it('de la 1 a la penúltima cobra la base', () => {
    for (let n = 1; n <= 5; n++) {
      expect(msiInstallment(conMensualidad, n)).toBe(20900);
    }
  });

  it('la última cobra lo que falta para completar el total', () => {
    expect(msiInstallment(conMensualidad, 6)).toBe(20550);
    expect(msiInstallment(sinMensualidad, 3)).toBe(33334);
  });

  it('todas las mensualidades suman exactamente el total', () => {
    let suma = 0;
    for (let n = 1; n <= 6; n++) suma += msiInstallment(conMensualidad, n);
    expect(suma).toBe(125050);
  });

  it('fuera del plan no cobra nada', () => {
    expect(msiInstallment(conMensualidad, 0)).toBe(0);
    expect(msiInstallment(conMensualidad, 7)).toBe(0);
    expect(msiInstallment(conMensualidad, -2)).toBe(0);
  });

  it('un plan de 1 mes cobra todo en la única mensualidad', () => {
    expect(msiInstallment({ total: 50000, months: 1, date: '2026-11-10' }, 1)).toBe(50000);
  });
});

describe('msiNumber', () => {
  it('la primera mensualidad cae en el periodo de la compra', () => {
    expect(msiNumber(conMensualidad, k(2026, 11), 16)).toBe(1);
  });

  it('cuenta un número por cada periodo, aunque cambie el año', () => {
    expect(msiNumber(conMensualidad, k(2026, 12), 16)).toBe(2);
    expect(msiNumber(conMensualidad, k(2027, 4), 16)).toBe(6);
  });

  it('antes de la compra da 0 o negativo', () => {
    expect(msiNumber(conMensualidad, k(2026, 10), 16)).toBe(0);
  });

  it('después de terminar el plan sigue contando (no regresa 0)', () => {
    expect(msiNumber(conMensualidad, k(2027, 6), 16)).toBe(8);
  });

  it('una compra después del corte empieza en el periodo siguiente', () => {
    const despuesDelCorte: MsiPlan = { ...conMensualidad, date: '2026-11-20' };
    expect(msiNumber(despuesDelCorte, k(2026, 11), 16)).toBe(0);
    expect(msiNumber(despuesDelCorte, k(2026, 12), 16)).toBe(1);
  });
});

describe('msiRemaining', () => {
  it('antes de la primera mensualidad se debe todo', () => {
    expect(msiRemaining(conMensualidad, 0)).toBe(125050);
  });

  it('después de cada mensualidad resta lo pagado', () => {
    expect(msiRemaining(conMensualidad, 1)).toBe(104150);
    expect(msiRemaining(conMensualidad, 5)).toBe(20550);
  });

  it('al terminar el plan ya no se debe nada', () => {
    expect(msiRemaining(conMensualidad, 6)).toBe(0);
    expect(msiRemaining(conMensualidad, 9)).toBe(0);
  });
});
