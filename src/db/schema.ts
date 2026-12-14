import { sql } from 'drizzle-orm';
import {
  sqliteTable, text, integer, index, check, type AnySQLiteColumn,
} from 'drizzle-orm/sqlite-core';

// ---------- Valores permitidos (una sola fuente de verdad) ----------
export const GRUPOS = ['gastos', 'gustos', 'ahorro'] as const;
export const TIPOS_MOVIMIENTO = ['gasto', 'sueldo', 'extra', 'transferencia'] as const;
export const DIRECCIONES = ['preste', 'debo'] as const;

// ---------- Helpers para no repetir código ----------
const id = () => text('id').primaryKey(); // UUID generado en la app
const monto = (nombre: string) => integer(nombre).notNull(); // en céntimos
const fecha = (nombre: string) => text(nombre).notNull(); // 'AAAA-MM-DD'
const marcaTiempo = (nombre: string) =>
  text(nombre).notNull().default(sql`(datetime('now'))`);

// Genera: columna IN ('a', 'b', 'c')
const enLista = (col: AnySQLiteColumn, valores: readonly string[]) =>
  sql`${col} in (${sql.raw(valores.map((v) => `'${v}'`).join(', '))})`;

// ---------- Tablas ----------
export const categorias = sqliteTable('categorias', {
  id: id(),
  nombre: text('nombre').notNull().unique(),
  grupo: text('grupo', { enum: GRUPOS }).notNull(),
  activa: integer('activa', { mode: 'boolean' }).notNull().default(true),
  montoEstimado: integer('monto_estimado'), // v2, opcional
}, (t) => [
  check('categorias_grupo', enLista(t.grupo, GRUPOS)),
]);

export const cuentas = sqliteTable('cuentas', {
  id: id(),
  nombre: text('nombre').notNull().unique(),
  saldoInicial: integer('saldo_inicial').notNull().default(0),
  activa: integer('activa', { mode: 'boolean' }).notNull().default(true),
});

export const movimientos = sqliteTable('movimientos', {
  id: id(),
  tipo: text('tipo', { enum: TIPOS_MOVIMIENTO }).notNull(),
  monto: monto('monto'),
  fecha: fecha('fecha'),
  cuentaId: text('cuenta_id').notNull().references(() => cuentas.id),
  cuentaDestinoId: text('cuenta_destino_id').references(() => cuentas.id),
  categoriaId: text('categoria_id').references(() => categorias.id),
  grupo: text('grupo', { enum: GRUPOS }), // copia del grupo al registrar
  mesPresupuesto: text('mes_presupuesto'), // 'AAAA-MM', solo sueldos
  nota: text('nota'),
  creadoEn: marcaTiempo('creado_en'),
  actualizadoEn: marcaTiempo('actualizado_en'),
}, (t) => [
  index('movimientos_fecha').on(t.fecha),
  index('movimientos_categoria_fecha').on(t.categoriaId, t.fecha),
  check('movimientos_tipo', enLista(t.tipo, TIPOS_MOVIMIENTO)),
  check('movimientos_monto', sql`${t.monto} > 0`),
  check('movimientos_gasto', sql`${t.tipo} <> 'gasto' or (${t.categoriaId} is not null and ${t.grupo} is not null)`),
  check('movimientos_sueldo', sql`${t.tipo} <> 'sueldo' or ${t.mesPresupuesto} is not null`),
  check('movimientos_transferencia', sql`${t.tipo} <> 'transferencia' or (${t.cuentaDestinoId} is not null and ${t.cuentaDestinoId} <> ${t.cuentaId})`),
]);

export const atajos = sqliteTable('atajos', {
  id: id(),
  nombre: text('nombre').notNull(),
  categoriaId: text('categoria_id').notNull().references(() => categorias.id),
  cuentaId: text('cuenta_id').notNull().references(() => cuentas.id),
  montoSugerido: monto('monto_sugerido'),
  orden: integer('orden').notNull().default(0),
}, (t) => [
  check('atajos_monto', sql`${t.montoSugerido} > 0`),
]);

export const presupuestosMes = sqliteTable('presupuestos_mes', {
  mes: text('mes').primaryKey(), // 'AAAA-MM'
  pctGastos: integer('pct_gastos').notNull().default(50),
  pctGustos: integer('pct_gustos').notNull().default(30),
  pctAhorro: integer('pct_ahorro').notNull().default(20),
}, (t) => [
  check('presupuestos_suma_100', sql`${t.pctGastos} + ${t.pctGustos} + ${t.pctAhorro} = 100`),
]);

export const prestamos = sqliteTable('prestamos', {
  id: id(),
  direccion: text('direccion', { enum: DIRECCIONES }).notNull(),
  persona: text('persona').notNull(),
  monto: monto('monto'),
  fecha: fecha('fecha'),
  fechaLimite: text('fecha_limite'),
  cuentaId: text('cuenta_id').notNull().references(() => cuentas.id),
  nota: text('nota'),
  creadoEn: marcaTiempo('creado_en'),
}, (t) => [
  check('prestamos_direccion', enLista(t.direccion, DIRECCIONES)),
  check('prestamos_monto', sql`${t.monto} > 0`),
  check('prestamos_fecha_limite', sql`${t.fechaLimite} is null or ${t.fechaLimite} >= ${t.fecha}`),
]);

export const pagosPrestamo = sqliteTable('pagos_prestamo', {
  id: id(),
  prestamoId: text('prestamo_id').notNull()
    .references(() => prestamos.id, { onDelete: 'cascade' }),
  monto: monto('monto'),
  fecha: fecha('fecha'),
  cuentaId: text('cuenta_id').notNull().references(() => cuentas.id),
}, (t) => [
  index('pagos_prestamo_prestamo').on(t.prestamoId),
  check('pagos_monto', sql`${t.monto} > 0`),
]);

// ---------- Tipos para TypeScript (gratis, salen del esquema) ----------
export type Categoria = typeof categorias.$inferSelect;
export type Cuenta = typeof cuentas.$inferSelect;
export type Movimiento = typeof movimientos.$inferSelect;
export type NuevoMovimiento = typeof movimientos.$inferInsert;
export type Atajo = typeof atajos.$inferSelect;
export type PresupuestoMes = typeof presupuestosMes.$inferSelect;
export type Prestamo = typeof prestamos.$inferSelect;
export type PagoPrestamo = typeof pagosPrestamo.$inferSelect;
export type Grupo = (typeof GRUPOS)[number];