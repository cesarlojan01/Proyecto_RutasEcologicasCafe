import React from 'react';
import Pildora from '../ui/Pildora';
import DesplazamientoHorizontal from '../ui/DesplazamientoHorizontal';
import { describirEstadoVia, nivelDeRiesgo } from '../../utils/estados';
import {
  formatearCO2,
  formatearDuracion,
  formatearFecha,
  formatearKm,
  formatearPuntaje,
} from '../../utils/formato';

/**
 * Tabla del historial de rutas evaluadas. Cada fila es UNA ruta de UNA
 * evaluación (así las entrega /api/ordenamiento/historial), y al hacer clic se
 * abre su detalle en el panel lateral.
 *
 * Son ocho columnas y no caben en el panel, así que va envuelta en
 * <DesplazamientoHorizontal>, que pone una barra arriba y otra abajo: con
 * muchas filas, la barra del navegador queda al pie y obliga a bajar hasta el
 * final del listado solo para mover la tabla de lado.
 */
const COLUMNAS = [
  { clave: 'fecha', etiqueta: 'Fecha' },
  { clave: 'trayecto', etiqueta: 'Origen → Destino' },
  { clave: 'ruta', etiqueta: 'Ruta evaluada' },
  { clave: 'distancia', etiqueta: 'Dist. / tiempo', alineacion: 'text-right' },
  { clave: 'co2', etiqueta: 'CO₂', alineacion: 'text-right' },
  { clave: 'riesgo', etiqueta: 'Riesgo', alineacion: 'text-right' },
  { clave: 'via', etiqueta: 'Vía' },
  { clave: 'puntaje', etiqueta: 'Eco-Score', alineacion: 'text-right' },
];

export default function TablaHistorial({ registros, indiceSeleccionado, onSeleccionar }) {
  return (
    <DesplazamientoHorizontal etiqueta="Tabla del historial, desplazable en horizontal">
      {/* min-w: sin esto la tabla se comprime hasta caber y las columnas
          quedan ilegibles en vez de desbordar y activar las barras. */}
      <table className="w-full min-w-[920px] border-collapse text-body-sm">
        <thead>
          <tr className="bg-surface-container-high text-label-sm uppercase tracking-wider text-on-surface-variant">
            {COLUMNAS.map((columna) => (
              <th key={columna.clave} className={`whitespace-nowrap px-3 py-3 text-left ${columna.alineacion || ''}`}>
                {columna.etiqueta}
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {registros.map((registro, indice) => {
            const via = describirEstadoVia(registro.estadoCarretera);
            const riesgo = nivelDeRiesgo(registro.riesgoDeterioro);
            const seleccionada = indice === indiceSeleccionado;

            return (
              <tr
                key={`${registro.fecha}-${registro.resumen}-${indice}`}
                onClick={() => onSeleccionar(indice)}
                className={`cursor-pointer border-b border-outline-variant/40 transition-colors
                  ${seleccionada ? 'bg-secondary-fixed/40' : 'hover:bg-surface-container-low'}`}
              >
                <td className="whitespace-nowrap px-3 py-2.5 text-on-surface-variant">
                  {formatearFecha(registro.fecha)}
                </td>
                <td className="px-3 py-2.5">
                  <span className="block max-w-[220px] truncate font-semibold text-primary">{registro.finca}</span>
                  <span className="block max-w-[220px] truncate text-outline">→ {registro.planta}</span>
                </td>
                <td className="px-3 py-2.5">
                  <span className="block max-w-[200px] truncate text-on-surface">{registro.resumen}</span>
                </td>
                <td className="numero-tabular whitespace-nowrap px-3 py-2.5 text-right">
                  <span className="block font-semibold text-primary">{formatearKm(registro.distanciaKm)}</span>
                  <span className="block text-outline">{formatearDuracion(registro.duracionMin)}</span>
                </td>
                <td className="numero-tabular whitespace-nowrap px-3 py-2.5 text-right text-ok">
                  {formatearCO2(registro.emisionesCO2Kg)}
                </td>
                <td className="numero-tabular whitespace-nowrap px-3 py-2.5 text-right">
                  <span className={riesgo.nivel === 'ok' ? 'text-ok' : riesgo.nivel === 'warn' ? 'text-warn' : 'text-bad'}>
                    {registro.riesgoDeterioro}/100
                  </span>
                </td>
                <td className="px-3 py-2.5">
                  <Pildora nivel={via.nivel} className="whitespace-nowrap">
                    {via.corta}
                  </Pildora>
                </td>
                <td className="numero-tabular whitespace-nowrap px-3 py-2.5 text-right font-bold text-primary">
                  {formatearPuntaje(registro.puntajeEcologico)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </DesplazamientoHorizontal>
  );
}
