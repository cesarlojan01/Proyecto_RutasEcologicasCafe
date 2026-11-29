import React, { useMemo, useState } from 'react';
import MapaRutas from '../components/mapa/MapaRutas';
import PanelRuta from '../components/rutas/PanelRuta';
import PanelMinimizado from '../components/rutas/PanelMinimizado';

/**
 * Vista "Planificar ruta": mapa a sangre con el panel de resultados flotando
 * encima (escritorio) o apilado debajo (móvil).
 *
 * El panel se puede minimizar: en portátiles de pantalla pequeña sus 460 px
 * tapan parte del trazado, así que queda reducido a una barra compacta.
 *
 * Aquí no hay lógica de negocio: el estado llega del hook useEvaluacionRutas,
 * que crea App.js, y los catálogos de fincas/plantas se usan para poder elegir
 * registros ya guardados y para dibujarlos como referencia en el mapa.
 */
export default function PlanificarRutaView({ evaluacion, fincas, plantas, productos }) {
  const [minimizado, setMinimizado] = useState(false);

  /**
   * Fincas y plantas con coordenadas válidas, como puntos de contexto.
   *
   * A cada finca se le adjunta el descriptor de su producto (nombre, emoji y
   * color) para que el mapa pueda pintarla con el color que le corresponde.
   */
  const puntosReferencia = useMemo(() => {
    const conCoordenadas = (lista) =>
      lista.filter(
        (item) => typeof item?.ubicacion?.lat === 'number' && typeof item?.ubicacion?.lng === 'number'
      );

    return [
      ...conCoordenadas(fincas).map((finca) => ({
        id: `finca-${finca._id}`,
        tipo: 'finca',
        nombre: finca.nombre,
        lat: finca.ubicacion.lat,
        lng: finca.ubicacion.lng,
        producto: productos.describir(finca.productoSlug),
      })),
      ...conCoordenadas(plantas).map((planta) => ({
        id: `planta-${planta._id}`,
        tipo: 'planta',
        nombre: planta.nombre,
        lat: planta.ubicacion.lat,
        lng: planta.ubicacion.lng,
      })),
    ];
  }, [fincas, plantas, productos]);

  // `lg:relative` es imprescindible: este div es el contexto de posición del
  // mapa a sangre y del panel flotante, que en escritorio son absolutos.
  return (
    <div className="flex h-full flex-col lg:relative lg:block lg:h-screen">
      <MapaRutas
        className="h-[45vh] w-full flex-shrink-0 lg:absolute lg:inset-0 lg:h-full lg:w-full"
        origen={evaluacion.origen}
        destino={evaluacion.destino}
        rutas={evaluacion.rutasEvaluadas}
        rutaRecomendadaId={evaluacion.rutaRecomendada?.id ?? null}
        rutaSeleccionadaId={evaluacion.rutaActiva?.id ?? null}
        puntosReferencia={puntosReferencia}
        productosLeyenda={productos.conColor}
        onClicMapa={evaluacion.registrarClicMapa}
        onSeleccionarRuta={evaluacion.seleccionarRuta}
      />

      {minimizado ? (
        <div className="p-space-md lg:absolute lg:left-6 lg:top-5 lg:z-[800] lg:p-0">
          <PanelMinimizado ruta={evaluacion.rutaActiva} onExpandir={() => setMinimizado(false)} />
        </div>
      ) : (
        /* `overflow-hidden` es lo que hace visible el redondeo: sin él, los
           fondos del encabezado y del pie se pintan sobre las esquinas. */
        <aside
          className="m-space-md flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border
            border-outline-variant/50 bg-surface-container-lowest shadow-panel
            lg:absolute lg:bottom-5 lg:left-6 lg:top-5 lg:z-[800] lg:m-0 lg:w-[460px]
            lg:bg-surface-container-lowest/95 lg:shadow-flotante lg:backdrop-blur-xl"
        >
          <PanelRuta
            evaluacion={evaluacion}
            fincas={fincas}
            plantas={plantas}
            productos={productos}
            onMinimizar={() => setMinimizado(true)}
          />
        </aside>
      )}
    </div>
  );
}
