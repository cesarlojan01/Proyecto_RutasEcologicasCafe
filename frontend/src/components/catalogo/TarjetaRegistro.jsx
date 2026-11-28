import React from 'react';
import Icono from '../ui/Icono';
import { formatearAltitud, formatearCoordenada } from '../../utils/formato';

/**
 * Tarjeta de un registro del directorio (una finca o una planta).
 *
 * Los datos propios de cada tipo se pasan en `datos` como pares
 * { rotulo, valor, icono }, y las acciones de la esquina las decide la vista.
 */
export default function TarjetaRegistro({
  nombre,
  sector,
  ubicacion,
  altitud,
  datos = [],
  seleccionada,
  onSeleccionar,
  onEliminar,
  onTrazarRuta,
  etiquetaRuta = 'Trazar ruta',
}) {
  return (
    <article
      onClick={onSeleccionar}
      className={`cursor-pointer rounded-md border bg-surface-container-lowest p-3.5 shadow-panel transition-all
        ${seleccionada ? 'border-secondary/50 ring-1 ring-secondary/30' : 'border-outline-variant/50 hover:border-outline-variant'}`}
    >
      <header className="flex items-start justify-between gap-space-sm">
        <div className="min-w-0">
          <h3 className="truncate text-headline-sm text-primary">{nombre}</h3>
          <p className="mt-0.5 flex items-center gap-1 text-body-sm text-on-surface-variant">
            <Icono nombre="location_on" tamano={14} className="flex-shrink-0 text-outline" />
            <span className="truncate">
              {sector || 'Sector no indicado'}
              {typeof altitud === 'number' && ` · ${formatearAltitud(altitud)}`}
            </span>
          </p>
        </div>

        <div className="flex flex-shrink-0 items-center">
          {onEliminar && (
            <button
              type="button"
              title="Eliminar registro"
              aria-label={`Eliminar ${nombre}`}
              onClick={(e) => {
                e.stopPropagation();
                onEliminar();
              }}
              className="rounded p-1.5 text-outline transition-colors hover:bg-error-container/40 hover:text-error"
            >
              <Icono nombre="delete" tamano={18} />
            </button>
          )}
        </div>
      </header>

      {datos.length > 0 && (
        <dl className="mt-2.5 grid grid-cols-2 gap-x-space-sm gap-y-1.5">
          {datos.map((dato) => (
            <div key={dato.rotulo} className="min-w-0">
              <dt className="text-[10px] uppercase tracking-wider text-outline">{dato.rotulo}</dt>
              <dd className="truncate text-label-md text-on-surface">{dato.valor || '—'}</dd>
            </div>
          ))}
        </dl>
      )}

      <footer className="mt-3 flex items-center justify-between gap-space-sm border-t border-outline-variant/40 pt-2.5">
        <span className="numero-tabular truncate text-label-sm text-outline">{formatearCoordenada(ubicacion)}</span>
        {onTrazarRuta && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onTrazarRuta();
            }}
            className="inline-flex flex-shrink-0 items-center gap-1 rounded px-2.5 py-1 text-label-sm
              font-semibold text-secondary transition-colors hover:bg-secondary-fixed/60"
          >
            <Icono nombre="alt_route" tamano={15} />
            {etiquetaRuta}
          </button>
        )}
      </footer>
    </article>
  );
}
