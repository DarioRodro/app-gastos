import { randomUUID } from 'expo-crypto';
import { db } from './cliente';
import { categorias, cuentas, type Grupo } from './schema';

const CATEGORIAS_DEFECTO: [string, Grupo][] = [
  ['Mercado / alimentos', 'gastos'],
  ['Pasajes diarios', 'gastos'],
  ['Pasajes extra', 'gastos'],
  ['Servicios de casa', 'gastos'],
  ['Bienes de casa', 'gastos'],
  ['Plan de celular', 'gastos'],
  ['Salud / farmacia', 'gastos'],
  ['Educación', 'gastos'],
  ['Cuidado personal', 'gastos'],
  ['Lunita', 'gastos'],
  ['Imprevistos', 'gastos'],
  ['Comida fuera / delivery', 'gustos'],
  ['Salidas / citas', 'gustos'],
  ['Ropa / zapatillas', 'gustos'],
  ['Suscripciones', 'gustos'],
  ['Taxi / apps de transporte', 'gustos'],
  ['Regalos', 'gustos'],
  ['Ahorro', 'ahorro'],
];

const CUENTAS_DEFECTO = ['Efectivo', 'Banco', 'Yape'];

// Se puede llamar cada vez que abre la app: solo inserta si la tabla esta vacie
export async function sembrarDatosIniciales() {
  const hayCategorias = await db.select({ id: categorias.id }).from(categorias).limit(1);
  if (hayCategorias.length === 0) {
    await db.insert(categorias).values(
      CATEGORIAS_DEFECTO.map(([nombre, grupo]) => ({ id: randomUUID(), nombre, grupo })),
    );
  }

  const hayCuentas = await db.select({ id: cuentas.id }).from(cuentas).limit(1);
  if (hayCuentas.length === 0) {
    await db.insert(cuentas).values(
      CUENTAS_DEFECTO.map((nombre) => ({ id: randomUUID(), nombre })),
    );
  }
}