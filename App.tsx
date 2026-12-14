import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { useMigrations } from 'drizzle-orm/expo-sqlite/migrator';
import migrations from './drizzle/migrations';
import { db } from './src/db/cliente';
import { categorias, cuentas } from './src/db/schema';
import { sembrarDatosIniciales } from './src/db/semilla';

export default function App() {
  const { success, error } = useMigrations(db, migrations);
  const [conteo, setConteo] = useState<{ categorias: number; cuentas: number } | null>(null);
  const [errorSemilla, setErrorSemilla] = useState<string | null>(null);

  useEffect(() => {
    if (!success) return;
    (async () => {
      try {
        await sembrarDatosIniciales();
        const cats = await db.select().from(categorias);
        const cts = await db.select().from(cuentas);
        setConteo({ categorias: cats.length, cuentas: cts.length });
      } catch (e) {
        setErrorSemilla(String(e));
      }
    })();
  }, [success]);

  if (error || errorSemilla) {
    return (
      <View style={estilos.centro}>
        <Text>Error: {error?.message ?? errorSemilla}</Text>
      </View>
    );
  }

  if (!conteo) {
    return (
      <View style={estilos.centro}>
        <ActivityIndicator />
      </View>
    );
  }

  return (
    <View style={estilos.centro}>
      <Text style={estilos.titulo}>Base de datos lista</Text>
      <Text>{conteo.categorias} categorías · {conteo.cuentas} cuentas</Text>
    </View>
  );
}

const estilos = StyleSheet.create({
  centro: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  titulo: { fontSize: 20, fontWeight: '700', marginBottom: 8 },
});
