import { describe, expect, it } from '@jest/globals';
import { formatearSoles, solesACentimos } from './dinero';

describe('solesACentimos', () => {
  it('convierte montos válidos', () => {
    expect(solesACentimos('12')).toBe(1200);
    expect(solesACentimos('12.5')).toBe(1250);
    expect(solesACentimos('12,50')).toBe(1250);
    expect(solesACentimos('0.10')).toBe(10);
  });

  it('rechaza textos inválidos', () => {
    expect(solesACentimos('')).toBeNull();
    expect(solesACentimos('abc')).toBeNull();
    expect(solesACentimos('12.345')).toBeNull(); // más de 2 decimales
    expect(solesACentimos('-5')).toBeNull();
  });

  it('no tiene errores de float', () => {
    expect(solesACentimos('0.29')).toBe(29); // 0.29 * 100 en float da 28.999...
  });
});

describe('formatearSoles', () => {
  it('formatea con separador de miles y 2 decimales', () => {
    expect(formatearSoles(1250)).toBe('S/ 12.50');
    expect(formatearSoles(150000)).toBe('S/ 1,500.00');
    expect(formatearSoles(5)).toBe('S/ 0.05');
    expect(formatearSoles(-250)).toBe('−S/ 2.50');
  });
});