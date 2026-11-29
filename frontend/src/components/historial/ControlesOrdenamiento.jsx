import React from 'react';
import Icono from '../ui/Icono';
import { Seleccion } from '../ui/Campo';
import { GrupoSegmentado } from '../ui/Chip';
import { formatearEntero, formatearMilisegundos } from '../../utils/formato';
import { ALGORITMOS, ORDENES } from '../../hooks/useHistorialOrdenado';

/**
 * Barra de ordenamiento del historial.
 *
 * El orden NO se hace en el navegador: se delega en /api/ordenamiento, que
 * ejecuta el MergeSort o el QuickSort propios del backend y devuelve además sus
 * métricas. Esta barra muestra esas métricas para poder comparar los dos
 * algoritmos sobre los mismos datos.
 */
export default function ControlesOrdenamiento({ orden, onCambiarOrden, algoritmo, onCambiarAlgoritmo, metricas }) {
  return (
    <div className="flex flex-col gap-space-sm rounded-md bg-surface-container-low p-space-sm lg:flex-row lg:items-center lg:justify-between">
      <div className="flex flex-wrap items-center gap-space-md">
        <label className="flex items-center gap-space-xs">
          <span className="text-label-sm font-semibold text-primary">Ordenar por:</span>
          <Seleccion value={orden} onChange={(e) => onCambiarOrden(e.target.value)} className="w-auto py-1.5 text-label-md">
            {ORDENES.map((o) => (
              <option key={o.key} value={o.key}>
                {o.etiqueta}
              </option>
            ))}
          </Seleccion>
        </label>

        <div className="flex items-center gap-space-xs">
          <span className="text-label-sm font-semibold text-primary">Algoritmo:</span>
          <GrupoSegmentado
            opciones={ALGORITMOS.map((a) => ({ key: a.key, etiqueta: a.etiqueta, descripcion: a.descripcion }))}
            valor={algoritmo}
            onCambiar={onCambiarAlgoritmo}
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-space-xs">
        {metricas.map((m) => (
          <span
            key={m.algoritmo}
            className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-label-sm text-primary"
            title={`Criterios aplicados: ${m.criterios}`}
          >
            <Icono nombre="bolt" tamano={13} />
            <span>
              <strong>{m.algoritmo}</strong> · {formatearMilisegundos(m.tiempoMs)} ·{' '}
              {formatearEntero(m.comparaciones)} comparaciones · n = {formatearEntero(m.n)}
              {m.verificado === false && ' · ⚠️ sin verificar'}
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}
