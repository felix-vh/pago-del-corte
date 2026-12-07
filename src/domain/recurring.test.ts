import { describe, expect, it } from 'vitest';
import { isCovered, recurringDate, sameDesc, shouldProject, type Purchase, type Recurring } from './recurring';

// Cifras inventadas.
const netflix: Recurring = { id: 'r-netflix', desc: 'Netflix', amount: 26900, day: 5, card: 'bbva' };
const internet: Recurring = { id: 'r-internet', desc: 'Internet', amount: 50000, day: 20, card: 'bbva' };

// Llave del periodo que termina en ese año y mes (1 a 12).
const k = (year: number, month: number) => year * 12 + (month - 1);
const CUT = 16;

describe('recurringDate', () => {
  it('si el día es antes del corte, cae en el mismo mes del cierre', () => {
    expect(recurringDate(netflix, k(2026, 12), CUT)).toBe('2026-12-05');
  });

  it('si el día es después del corte, cae en el mes anterior', () => {
    expect(recurringDate(internet, k(2026, 12), CUT)).toBe('2026-11-20');
  });

  it('el mismo día del corte todavía cuenta en el mes del cierre', () => {
    const elDiaDelCorte: Recurring = { ...netflix, day: 16 };
    expect(recurringDate(elDiaDelCorte, k(2026, 12), CUT)).toBe('2026-12-16');
  });

  it('en el periodo de enero, un día después del corte cae en diciembre del año anterior', () => {
    expect(recurringDate(internet, k(2027, 1), CUT)).toBe('2026-12-20');
  });

  it('si el mes no tiene ese día, usa el último día del mes', () => {
    const fin: Recurring = { ...internet, day: 31 };
    expect(recurringDate(fin, k(2027, 3), CUT)).toBe('2027-02-28');
  });

  it('los meses y días de un dígito llevan cero a la izquierda', () => {
    const dia3: Recurring = { ...netflix, day: 3 };
    expect(recurringDate(dia3, k(2027, 2), CUT)).toBe('2027-02-03');
  });
});

describe('sameDesc', () => {
  it('ignora mayúsculas', () => {
    expect(sameDesc('Netflix', 'NETFLIX')).toBe(true);
  });

  it('ignora espacios al inicio y al final', () => {
    expect(sameDesc('  Netflix ', 'Netflix')).toBe(true);
  });

  it('textos distintos no son iguales', () => {
    expect(sameDesc('Netflix', 'Netflix Premium')).toBe(false);
  });
});

describe('isCovered', () => {
  const realNetflix: Purchase = { id: 'p1', desc: 'netflix', date: '2026-12-05', amount: 26900, card: 'bbva' };

  it('una compra de la misma tarjeta, misma descripción y mismo periodo lo cubre', () => {
    expect(isCovered(netflix, [realNetflix], k(2026, 12), CUT)).toBe(true);
  });

  it('si la compra es de otra tarjeta, no lo cubre', () => {
    const otraTarjeta = { ...realNetflix, card: 'hsbc' };
    expect(isCovered(netflix, [otraTarjeta], k(2026, 12), CUT)).toBe(false);
  });

  it('si la compra es de otro periodo, no lo cubre', () => {
    expect(isCovered(netflix, [realNetflix], k(2027, 1), CUT)).toBe(false);
  });

  it('con el mismo recId lo cubre aunque la descripción sea distinta', () => {
    const conOtroNombre: Purchase = { ...realNetflix, desc: 'NETFLIX.COM 866-579', recId: 'r-netflix' };
    expect(isCovered(netflix, [conOtroNombre], k(2026, 12), CUT)).toBe(true);
  });

  it('una compra después del corte cuenta en el periodo siguiente', () => {
    const internetReal: Purchase = { id: 'p2', desc: 'Internet', date: '2026-11-20', amount: 50000, card: 'bbva' };
    expect(isCovered(internet, [internetReal], k(2026, 12), CUT)).toBe(true);
    expect(isCovered(internet, [internetReal], k(2026, 11), CUT)).toBe(false);
  });

  it('sin compras, no está cubierto', () => {
    expect(isCovered(netflix, [], k(2026, 12), CUT)).toBe(false);
  });
});

describe('shouldProject', () => {
  const hoy = k(2026, 12);

  it('en un periodo pasado no se proyecta', () => {
    expect(shouldProject(netflix, [], k(2026, 11), hoy, CUT)).toBe(false);
  });

  it('en el periodo de hoy se proyecta si aún no llega el cargo', () => {
    expect(shouldProject(netflix, [], hoy, hoy, CUT)).toBe(true);
  });

  it('en periodos futuros se proyecta', () => {
    expect(shouldProject(netflix, [], k(2027, 3), hoy, CUT)).toBe(true);
  });

  it('si el cargo real ya llegó, no se proyecta', () => {
    const real: Purchase = { id: 'p1', desc: 'Netflix', date: '2026-12-05', amount: 26900, card: 'bbva' };
    expect(shouldProject(netflix, [real], hoy, hoy, CUT)).toBe(false);
  });
});
