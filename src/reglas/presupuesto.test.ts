import { describe, expect, it } from '@jest/globals';
import { calcularLimites } from './presupuesto';

const PCT_DEFECTO = { gastos: 50, gustos: 30, ahorro: 20 };

describe('calcularLimites (RN-04)', () => {
  it('reparte S/ 1,500 en 50/30/20', () => {
    expect(calcularLimites(150000, PCT_DEFECTO))
      .toEqual({ gastos: 75000, gustos: 45000, ahorro: 30000 });
  });

  it('nunca pierde céntimos: lo que sobra del redondeo va a ahorro', () => {
    const l = calcularLimites(149999, PCT_DEFECTO);
    expect(l.gastos + l.gustos + l.ahorro).toBe(149999);
    expect(l).toEqual({ gastos: 74999, gustos: 44999, ahorro: 30001 });
  });

  it('respeta porcentajes personalizados', () => {
    expect(calcularLimites(150000, { gastos: 60, gustos: 25, ahorro: 15 }))
      .toEqual({ gastos: 90000, gustos: 37500, ahorro: 22500 });
  });

  it('sin sueldo, todos los límites son 0 (RN-12)', () => {
    expect(calcularLimites(0, PCT_DEFECTO))
      .toEqual({ gastos: 0, gustos: 0, ahorro: 0 });
  });
});