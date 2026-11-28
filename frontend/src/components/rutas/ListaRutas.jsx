import React from 'react';
import Icono from '../ui/Icono';
import { Rotulo } from '../ui/Panel';
import { obtenerColorRuta } from '../../utils/routeColors';
import { describirEstadoVia } from '../../utils/estados';
import { formatearCO2, formatearDuracion, formatearKm } from '../../utils/formato';

/**
 * Lista compacta de todas las rutas evaluadas, para compararlas de un vistazo.
 * Al hacer clic en una, el padre la selecciona y el mapa la resalta.
 */
export default function ListaRutas({ rutas, rutaRecomendadaId, rutaSeleccionadaId, onSeleccionar }) {
  if (!rutas || rutas.length === 0) return null;

  return (
    <div className="flex flex-col gap-2">
      <Rotulo>Opciones evaluadas ({rutas.length})</Rotulo>

      {rutas.map((ruta, index) => {
        const esRecomendada = ruta.id === rutaRecomendadaId;
        const seleccionada = ruta.id === rutaSeleccionadaId;
        const via = describirEstadoVia(ruta.estadoCarretera);

        return (
          <button
            key={ruta.id}
            type="button"
            onClick={() => onSeleccionar(ruta.id)}
            aria-pressed={seleccionada}
            className={`flex flex-col gap-1 rounded-md p-3 text-left shadow-panel transition-all
              ${
                seleccionada
                  ? 'bg-secondary-fixed/50 ring-1 ring-secondary/40'
                  : 'bg-surface-container-lowest hover:bg-surface-container-low'
              }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2">
                <span
                  className="h-2.5 w-2.5 flex-shrink-0 rounded-full"
                  style={{ backgroundColor: obtenerColorRuta(index, esRecomendada) }}
                />
                <span className={`truncate text-label-lg ${esRecomendada ? 'font-bold text-primary' : 'text-on-surface'}`}>
                  {ruta.resumen}
                </span>
              </div>

              {esRecomendada ? (
                <span className="flex flex-shrink-0 items-center gap-1 text-[11px] font-semibold uppercase text-secondary">
                  <Icono nombre="verified" tamano={13} />
                  Recomendada
                </span>
              ) : (
                seleccionada && (
                  <span className="flex-shrink-0 text-[11px] font-semibold uppercase text-secondary">Seleccionada</span>
                )
              )}
            </div>

            <div className="numero-tabular flex flex-wrap items-center gap-x-2 gap-y-0.5 pl-4 text-body-sm text-on-surface-variant">
              <span className="font-semibold text-primary">{formatearKm(ruta.distanciaKm)}</span>
              <Separador />
              <span>{formatearDuracion(ruta.duracionMin)}</span>
              <Separador />
              <span className="text-ok">{formatearCO2(ruta.emisionesCO2Kg)} CO₂</span>
              <Separador />
              <span>Riesgo {ruta.riesgoDeterioro}/100</span>
              <Separador />
              <span className={via.nivel === 'ok' ? 'text-ok' : via.nivel === 'warn' ? 'text-warn' : 'text-bad'}>
                Vía {via.corta.toLowerCase()}
              </span>
            </div>
          </button>
        );
      })}
    </div>
  );
}

function Separador() {
  return <span className="text-outline-variant">•</span>;
}
