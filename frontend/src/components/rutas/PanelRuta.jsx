import React from 'react';
import Icono from '../ui/Icono';
import Pildora from '../ui/Pildora';
import Boton from '../ui/Boton';
import { Aviso, Cargando, EstadoVacio } from '../ui/Estados';
import PanelParametros from './PanelParametros';
import TarjetaRutaGanadora from './TarjetaRutaGanadora';
import SelectorCriterios from './SelectorCriterios';
import ListaRutas from './ListaRutas';
import DetalleAlgoritmo from './DetalleAlgoritmo';
import { describirCriterio } from '../../utils/criterios';
import { describirMotor } from '../../utils/motores';
import { formatearCoordenada, formatearMilisegundos } from '../../utils/formato';

/**
 * Panel flotante de "Planificar ruta": concentra los parámetros del viaje y el
 * resultado de la evaluación. Recibe ya resuelto todo el estado (hook
 * useEvaluacionRutas) y solo se encarga de componer las secciones.
 */
export default function PanelRuta({ evaluacion, fincas, plantas, productos, onMinimizar }) {
  const {
    producto,
    setProducto,
    motor,
    setMotor,
    motorResultado,
    origen,
    destino,
    definirPuntos,
    limpiarTodo,
    resultado,
    rutasEvaluadas,
    rutaRecomendada,
    rutaActiva,
    rutasPorCriterio,
    criterioActivo,
    cargando,
    error,
    criterioGrafo,
    setCriterioGrafo,
    cola,
    setCola,
    evaluarPorCoordenadas,
    evaluarPorRegistros,
    seleccionarRuta,
    seleccionarCriterio,
  } = evaluacion;

  const hayResultado = Boolean(resultado);
  /** Nombre e icono del producto elegido, tal como los declara su perfil. */
  const perfilProducto = productos.describir(producto);
  const esRecomendadaLaActiva = rutaActiva?.id === rutaRecomendada?.id;

  /** Texto que explica por qué está en pantalla la ruta activa. */
  const motivoSeleccion = (() => {
    if (!rutaActiva) return null;
    const criterio = describirCriterio(criterioActivo);
    if (criterio) return `Mejor ruta según: ${criterio.etiqueta}`;
    if (esRecomendadaLaActiva) {
      if (motorResultado === 'osrm') {
        return 'Mejor puntaje ecológico entre las alternativas de OSRM';
      }
      return resultado?.dijkstra?.disponible
        ? 'Elegida por Dijkstra sobre el grafo de la red vial'
        : 'Elegida por el mejor puntaje ecológico combinado';
    }
    return 'Seleccionada manualmente';
  })();

  return (
    <div className="flex h-full flex-col">
      <header className="flex-shrink-0 border-b border-outline-variant/40 bg-gradient-to-b from-surface-container-low/80 to-transparent p-4">
        <div className="mb-2 flex items-center justify-between gap-2">
          {hayResultado ? (
            <Pildora nivel="ok" pulsante>
              {rutasEvaluadas.length} rutas evaluadas
            </Pildora>
          ) : (
            <Pildora nivel="warn" conPunto={false}>
              Sin calcular
            </Pildora>
          )}

          {motorResultado && (
            <span className="flex items-center gap-1 text-label-sm text-outline">
              <Icono nombre="bolt" tamano={14} />
              {describirMotor(motorResultado).corta}
              {resultado?.dijkstra?.metricas?.tiempoMs !== undefined &&
                ` en ${formatearMilisegundos(resultado.dijkstra.metricas.tiempoMs)}`}
            </span>
          )}
        </div>

        <div className="flex items-start justify-between gap-space-sm">
          <h1 className="text-headline-md text-primary">Planificar ruta</h1>
          {onMinimizar && (
            <button
              type="button"
              onClick={onMinimizar}
              title="Minimizar el panel para ver el mapa completo"
              aria-label="Minimizar el panel"
              className="-mr-1 flex-shrink-0 rounded-md p-1.5 text-outline transition-colors
                hover:bg-surface-container hover:text-primary"
            >
              <Icono nombre="chevron_left" tamano={22} />
            </button>
          )}
        </div>
        <p className="mt-0.5 text-body-sm text-on-surface-variant">
          Transporte de {perfilProducto.nombre.toLowerCase()} entre la finca y la planta de
          procesamiento.
        </p>

        {(origen || destino) && (
          <div className="relative mt-3 flex flex-col gap-2.5 pl-6">
            <span className="absolute bottom-2.5 left-2.5 top-2.5 w-0.5 bg-outline-variant/60" />
            <Parada rotulo="Origen (finca)" punto={origen} clase="bg-primary ring-primary-fixed-dim" />
            <Parada rotulo="Destino (planta)" punto={destino} clase="bg-secondary ring-secondary-fixed" />
          </div>
        )}
      </header>

      <div className="scroll-suave flex-1 space-y-4 overflow-y-auto p-4">
        {/* Parámetros: abiertos mientras no haya resultado, plegados después */}
        <details className="group rounded-md bg-surface-container-low" open={!hayResultado}>
          <summary className="flex cursor-pointer select-none items-center justify-between p-3.5 text-label-md font-semibold text-primary">
            <span className="flex items-center gap-2">
              <Icono nombre="tune" tamano={18} className="text-outline" />
              Parámetros del viaje
            </span>
            <Icono nombre="expand_more" tamano={18} className="text-outline transition-transform group-open:rotate-180" />
          </summary>
          <div className="border-t border-surface-container-high/60 p-3.5">
            <PanelParametros
              producto={producto}
              onCambiarProducto={setProducto}
              productos={productos}
              motor={motor}
              onCambiarMotor={setMotor}
              origen={origen}
              destino={destino}
              onDefinirPuntos={definirPuntos}
              onLimpiar={limpiarTodo}
              fincas={fincas}
              plantas={plantas}
              cargando={cargando}
              error={error}
              onEvaluarPorCoordenadas={evaluarPorCoordenadas}
              onEvaluarPorRegistros={evaluarPorRegistros}
            />
          </div>
        </details>

        {cargando && <Cargando texto="Consultando red vial, clima y altitud…" />}

        {!cargando && !hayResultado && (
          <EstadoVacio
            icono="alt_route"
            titulo="Todavía no hay rutas calculadas"
            descripcion="Marca la finca y la planta en el mapa (o elígelas de los registros) y pulsa “Calcular ruta más ecológica”."
          />
        )}

        {hayResultado && !cargando && (
          <>
            {/* El motor elegido cambió después de calcular: el resultado es del anterior. */}
            {motorResultado && motor !== motorResultado && (
              <Aviso nivel="warn" icono="sync_problem">
                Estas rutas las calculó <strong>{describirMotor(motorResultado).etiqueta}</strong>. Has
                seleccionado <strong>{describirMotor(motor).etiqueta}</strong>: vuelve a calcular para
                aplicarlo.
              </Aviso>
            )}

            <TarjetaRutaGanadora
              ruta={rutaActiva}
              esRecomendada={esRecomendadaLaActiva}
              motivo={motivoSeleccion}
              producto={perfilProducto}
            />

            <SelectorCriterios
              rutasPorCriterio={rutasPorCriterio}
              criterioActivo={criterioActivo}
              onSeleccionar={seleccionarCriterio}
            />

            <ListaRutas
              rutas={rutasEvaluadas}
              rutaRecomendadaId={rutaRecomendada?.id}
              rutaSeleccionadaId={rutaActiva?.id}
              onSeleccionar={seleccionarRuta}
            />

            <DetalleAlgoritmo
              motor={motorResultado}
              totalRutas={rutasEvaluadas.length}
              dijkstra={resultado.dijkstra}
              criterioGrafo={criterioGrafo}
              onCambiarCriterio={setCriterioGrafo}
              cola={cola}
              onCambiarCola={setCola}
              onRecalcular={evaluarPorCoordenadas}
              cargando={cargando}
            />
          </>
        )}
      </div>

      {hayResultado && (
        <footer className="flex-shrink-0 border-t border-outline-variant/40 bg-surface-container-lowest p-4">
          <Boton variante="utilidad" tamano="md" icono="restart_alt" className="w-full" onClick={limpiarTodo}>
            Planificar una ruta nueva
          </Boton>
        </footer>
      )}
    </div>
  );
}

function Parada({ rotulo, punto, clase }) {
  return (
    <div className="relative flex items-center justify-between gap-2">
      <span className={`absolute -left-6 h-3 w-3 rounded-full ring-4 ${clase}`} />
      <div className="flex min-w-0 flex-col">
        <span className="text-[10px] uppercase tracking-wider text-outline">{rotulo}</span>
        <span className="numero-tabular truncate text-label-md text-on-surface">
          {punto ? formatearCoordenada(punto) : 'sin marcar'}
        </span>
      </div>
    </div>
  );
}
