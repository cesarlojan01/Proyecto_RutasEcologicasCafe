import React from 'react';
import Icono from './Icono';

/**
 * Chip/pastilla seleccionable. Se usa para los criterios de comparación, los
 * filtros de sector y el conmutador de algoritmo de ordenamiento.
 */
export default function Chip({ activo = false, icono, children, className = '', ...props }) {
  return (
    <button
      type="button"
      aria-pressed={activo}
      className={`inline-flex flex-shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5
        text-label-sm transition-colors
        ${
          activo
            ? 'bg-primary-container font-semibold text-on-primary shadow-panel'
            : 'bg-surface-container text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface'
        } ${className}`}
      {...props}
    >
      {icono && <Icono nombre={icono} tamano={14} />}
      {children}
    </button>
  );
}

/**
 * Grupo de chips mutuamente excluyentes con aspecto de conmutador segmentado
 * (el selector "MergeSort / QuickSort" del diseño del historial).
 */
export function GrupoSegmentado({ opciones, valor, onCambiar, className = '' }) {
  return (
    <div className={`inline-flex rounded-md bg-surface-container p-0.5 ${className}`}>
      {opciones.map((opcion) => {
        const activo = opcion.key === valor;
        return (
          <button
            key={opcion.key}
            type="button"
            aria-pressed={activo}
            onClick={() => onCambiar(opcion.key)}
            title={opcion.descripcion}
            className={`rounded px-2.5 py-1 text-label-sm transition-colors
              ${
                activo
                  ? 'bg-surface-container-lowest font-semibold text-primary shadow-panel'
                  : 'text-on-surface-variant hover:text-primary'
              }`}
          >
            {opcion.etiqueta}
          </button>
        );
      })}
    </div>
  );
}
