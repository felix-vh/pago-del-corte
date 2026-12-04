import { describe, expect, it } from 'vitest';
import { effectiveCut, periodKey } from './periods';

// Ayuda para leer las pruebas: llave del periodo que termina en ese año y mes (1 a 12).
const k = (year: number, month: number) => year * 12 + (month - 1);

describe('effectiveCut', () => {
  it('usa el día de corte cuando el mes lo tiene', () => {
    expect(effectiveCut(2026, 10, 16)).toBe(16);
  });

  it('corte 31 en un mes de 30 días cae el 30', () => {
    expect(effectiveCut(2026, 3, 31)).toBe(30); // abril
  });

  it('corte 31 en febrero cae el 28', () => {
    expect(effectiveCut(2026, 1, 31)).toBe(28);
  });

  it('corte 31 en febrero de año bisiesto cae el 29', () => {
    expect(effectiveCut(2028, 1, 31)).toBe(29);
  });

  it('corte 30 en febrero también se ajusta', () => {
    expect(effectiveCut(2026, 1, 30)).toBe(28);
  });
});

describe('periodKey', () => {
  it('una compra el mismo día del corte entra en ese periodo', () => {
    expect(periodKey('2026-11-16', 16)).toBe(k(2026, 11));
  });

  it('una compra el día después del corte pasa al siguiente periodo', () => {
    expect(periodKey('2026-11-17', 16)).toBe(k(2026, 12));
  });

  it('el periodo de noviembre con corte 16 empieza el 17 de octubre', () => {
    expect(periodKey('2026-10-16', 16)).toBe(k(2026, 10));
    expect(periodKey('2026-10-17', 16)).toBe(k(2026, 11));
  });

  it('después del corte de diciembre pasa a enero del año siguiente', () => {
    expect(periodKey('2026-12-20', 16)).toBe(k(2027, 1));
  });

  it('el día 1 siempre cae en el periodo de su mes (con corte mayor a 1)', () => {
    expect(periodKey('2026-03-01', 5)).toBe(k(2026, 3));
  });

  it('con corte 31, el último día de febrero cierra el periodo de febrero', () => {
    expect(periodKey('2026-02-28', 31)).toBe(k(2026, 2));
    expect(periodKey('2026-03-01', 31)).toBe(k(2026, 3));
  });

  it('con corte 31, el 31 de enero sigue en enero', () => {
    expect(periodKey('2026-01-31', 31)).toBe(k(2026, 1));
  });

  it('con corte 31, el 31 de marzo sigue en marzo aunque abril tenga 30 días', () => {
    expect(periodKey('2026-03-31', 31)).toBe(k(2026, 3));
  });

  it('con corte 30, el 30 de enero sigue en enero aunque febrero sea más corto', () => {
    expect(periodKey('2026-01-30', 30)).toBe(k(2026, 1));
  });

  it('con corte 30 en año bisiesto, el 29 de febrero sigue en febrero', () => {
    expect(periodKey('2028-02-29', 30)).toBe(k(2028, 2));
  });

  it('lanza un error si la fecha no tiene el formato AAAA-MM-DD', () => {
    expect(() => periodKey('2026-11', 16)).toThrow('Fecha inválida');
    expect(() => periodKey('hola', 16)).toThrow('Fecha inválida');
    expect(() => periodKey('2026-11-xx', 16)).toThrow('Fecha inválida');
  });
});
