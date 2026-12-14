import { Grupo } from '../db/schema';

export type PorGrupo = Record<Grupo, number>;

export function calcularLimites(baseCentimos: number, pct: PorGrupo): PorGrupo {
    const gastos = Math.floor(baseCentimos * pct.gastos / 100);
    const gustos = Math.floor(baseCentimos * pct.gustos / 100);
    const ahorro = baseCentimos - gastos - gustos;
    return { gastos, gustos, ahorro };
}