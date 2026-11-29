import React from 'react';
import Icono from '../ui/Icono';
import { Seleccion } from '../ui/Campo';
import { GrupoSegmentado } from '../ui/Chip';
import { Aviso } from '../ui/Estados';
import { COLAS_DIJKSTRA, CRITERIOS_GRAFO } from '../../utils/criterios';
import { describirMotor } from '../../utils/motores';
import { formatearEntero, formatearMilisegundos } from '../../utils/formato';

/**
 * Detalle del motor que resolvió la ruta en pantalla.
 *
 * Con Dijkstra muestra las métricas que devuelve el backend en
 * `resultado.dijkstra` (tamaño del grafo, nodos visitados, relajaciones,
 * tiempo) y permite cambiar los dos parámetros que SÍ obligan a recalcular:
 *   - criterio: cómo se pondera el costo de cada arista del grafo.
 *   - cola: min-heap O((V+E) log V) frente a arreglo simple O(V² + E).
 *
 * Con OSRM no hay grafo propio ni métricas de algoritmo, así que esos controles
 * no se muestran: el camino lo elige OSRM y el proyecto solo puntúa y ordena.
 */
export default function DetalleAlgoritmo({
  motor,
  totalRutas,
  dijkstra,
  criterioGrafo,
  onCambiarCriterio,
  cola,
  onCambiarCola,
  onRecalcular,
  cargando,
}) {
  const esDijkstra = motor !== 'osrm';
  const metricas = dijkstra?.metricas;
  const { etiqueta } = describirMotor(motor);

  return (
    <details className="group rounded-md bg-surface-container-low" open>
      <summary className="flex cursor-pointer select-none items-center justify-between p-3.5 text-label-md font-semibold text-primary">
        <span className="flex items-center gap-2">
          <Icono nombre="memory" tamano={18} className="text-outline" />
          Motor de cálculo: {etiqueta}
        </span>
        <Icono nombre="expand_more" tamano={18} className="text-outline transition-transform group-open:rotate-180" />
      </summary>

      <div className="flex flex-col gap-space-sm border-t border-surface-container-high/60 p-3.5 pt-space-sm text-body-sm">
        {esDijkstra ? (
          <>
            {dijkstra?.disponible === false && (
              <Aviso nivel="warn" icono="warning">
                Dijkstra no pudo ejecutarse ({dijkstra.motivo}). Se muestra la ruta con mejor puntaje
                ecológico entre las que devolvió OSRM.
              </Aviso>
            )}

            {metricas && (
              <dl className="flex flex-col gap-1.5">
                <Fila etiqueta="Grafo construido">
                  {formatearEntero(metricas.nodos)} nodos · {formatearEntero(metricas.aristas)} aristas
                </Fila>
                <Fila etiqueta="Nodos visitados">{formatearEntero(metricas.nodosVisitados)}</Fila>
                <Fila etiqueta="Relajaciones de aristas">{formatearEntero(metricas.relajaciones)}</Fila>
                <Fila etiqueta="Tiempo del algoritmo">{formatearMilisegundos(metricas.tiempoMs)}</Fila>
                <Fila etiqueta="Cola de prioridad">
                  {metricas.cola === 'arreglo' ? 'Arreglo simple — O(V² + E)' : 'Min-heap — O((V+E) log V)'}
                </Fila>
                {typeof dijkstra.costo === 'number' && (
                  <Fila etiqueta="Costo del camino">{dijkstra.costo.toFixed(4)}</Fila>
                )}
                {typeof dijkstra.nodosDelCamino === 'number' && (
                  <Fila etiqueta="Nodos del camino elegido">{formatearEntero(dijkstra.nodosDelCamino)}</Fila>
                )}
                {dijkstra.coincideCon && <Fila etiqueta="Coincide con">{dijkstra.coincideCon} (ruta de OSRM)</Fila>}
              </dl>
            )}

            <div className="flex flex-col gap-space-sm border-t border-surface-container-high/60 pt-space-sm">
              <label className="flex flex-col gap-1">
                <span className="text-label-sm uppercase tracking-wider text-outline">
                  Criterio de costo del grafo
                </span>
                <Seleccion
                  value={criterioGrafo}
                  onChange={(e) => onCambiarCriterio(e.target.value)}
                  className="py-1.5 text-body-sm"
                >
                  {CRITERIOS_GRAFO.map((c) => (
                    <option key={c.key} value={c.key}>
                      {c.etiqueta}
                    </option>
                  ))}
                </Seleccion>
              </label>

              <div className="flex flex-wrap items-center justify-between gap-space-sm">
                <span className="text-label-sm uppercase tracking-wider text-outline">Cola de prioridad</span>
                <GrupoSegmentado
                  opciones={COLAS_DIJKSTRA.map((c) => ({
                    key: c.key,
                    etiqueta: c.etiqueta,
                    descripcion: c.complejidad,
                  }))}
                  valor={cola}
                  onCambiar={onCambiarCola}
                />
              </div>
            </div>
          </>
        ) : (
          <>
            <dl className="flex flex-col gap-1.5">
              <Fila etiqueta="Rutas propuestas por OSRM">{formatearEntero(totalRutas)}</Fila>
              <Fila etiqueta="Elección del camino">La hace OSRM</Fila>
              <Fila etiqueta="Trabajo del proyecto">Evaluar, puntuar y ordenar (MergeSort)</Fila>
            </dl>

            <Aviso nivel="ok" icono="info">
              Este motor no construye grafo propio: compara las alternativas que ya propone OSRM. Por eso
              no hay métricas de Dijkstra ni opciones de criterio o de cola de prioridad. Cambia a{' '}
              <strong>Dijkstra</strong> en los parámetros del viaje para verlas.
            </Aviso>
          </>
        )}

        <button
          type="button"
          onClick={onRecalcular}
          disabled={cargando}
          className="flex items-center justify-center gap-1.5 rounded-md bg-surface-container px-3 py-2
            text-label-md font-semibold text-primary transition-colors hover:bg-surface-container-high
            disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Icono nombre="refresh" tamano={16} />
          {cargando ? 'Recalculando…' : 'Recalcular con estos parámetros'}
        </button>

        {esDijkstra && (
          <p className="text-label-sm leading-relaxed text-outline">
            Cambiar el criterio altera el peso de cada arista, así que hay que volver a ejecutar el
            algoritmo. La cola no cambia el resultado: sirve para comparar tiempos entre las dos
            implementaciones.
          </p>
        )}
      </div>
    </details>
  );
}

function Fila({ etiqueta, children }) {
  return (
    <div className="flex items-baseline justify-between gap-space-sm">
      <dt className="text-outline">{etiqueta}</dt>
      <dd className="numero-tabular text-right font-medium text-primary">{children}</dd>
    </div>
  );
}
