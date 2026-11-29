import React, { useCallback, useEffect, useState } from 'react';
import AppShell from './layout/AppShell';
import PlanificarRutaView from './views/PlanificarRutaView';
import FincasView from './views/FincasView';
import PlantasView from './views/PlantasView';
import HistorialView from './views/HistorialView';
import useEvaluacionRutas from './hooks/useEvaluacionRutas';
import useEstadoApi from './hooks/useEstadoApi';
import useProductos from './hooks/useProductos';
import { useFincas, usePlantas } from './hooks/useCatalogos';

/**
 * Raíz de la aplicación: decide qué vista se muestra y mantiene el estado que
 * se comparte entre varias (los catálogos de fincas y plantas y la evaluación
 * de rutas en curso).
 *
 * La navegación es por estado, no por URL: la app es una sola pantalla de
 * operación y no necesita enrutador. Si en el futuro hiciera falta compartir
 * enlaces a una vista concreta, este es el único archivo que habría que tocar.
 */
export default function App() {
  const [vistaActiva, setVistaActiva] = useState('planificar');

  const estadoApi = useEstadoApi();
  const productos = useProductos();
  const fincas = useFincas();
  const plantas = usePlantas();
  const evaluacion = useEvaluacionRutas();

  // Se extraen antes del efecto para que este dependa solo de un texto y de una
  // funcion estable, y no del objeto que devuelve el hook (nuevo en cada render).
  const { producto: productoActivo, setProducto } = evaluacion;

  /**
   * El producto por defecto del hook es "cafe", el mismo que asume el backend.
   * Si el catálogo no lo trae (alguien renombró o quitó ese perfil), se pasa al
   * primero disponible: así el selector nunca queda apuntando a un slug que el
   * servidor rechazaría al evaluar.
   */
  useEffect(() => {
    if (productos.cargando || productos.items.length === 0) return;
    if (productos.items.some((p) => p.slug === productoActivo)) return;
    setProducto(productos.items[0].slug);
  }, [productos.cargando, productos.items, productoActivo, setProducto]);

  /** Desde el directorio de fincas: usar una finca como origen y ir a planificar. */
  const usarFincaComoOrigen = useCallback(
    (finca) => {
      if (!finca?.ubicacion) return;
      evaluacion.definirPuntos({ origen: finca.ubicacion, destino: evaluacion.destino });
      setVistaActiva('planificar');
    },
    [evaluacion]
  );

  /** Desde el directorio de plantas: usar una planta como destino y ir a planificar. */
  const usarPlantaComoDestino = useCallback(
    (planta) => {
      if (!planta?.ubicacion) return;
      evaluacion.definirPuntos({ origen: evaluacion.origen, destino: planta.ubicacion });
      setVistaActiva('planificar');
    },
    [evaluacion]
  );

  return (
    <AppShell
      vistaActiva={vistaActiva}
      onCambiarVista={setVistaActiva}
      estadoApi={estadoApi}
      pantallaCompleta={vistaActiva === 'planificar'}
    >
      {vistaActiva === 'planificar' && (
        <PlanificarRutaView
          evaluacion={evaluacion}
          fincas={fincas.items}
          plantas={plantas.items}
          productos={productos}
        />
      )}

      {vistaActiva === 'fincas' && (
        <FincasView fincas={fincas} productos={productos} onUsarComoOrigen={usarFincaComoOrigen} />
      )}

      {vistaActiva === 'plantas' && <PlantasView plantas={plantas} onUsarComoDestino={usarPlantaComoDestino} />}

      {vistaActiva === 'historial' && <HistorialView />}
    </AppShell>
  );
}
