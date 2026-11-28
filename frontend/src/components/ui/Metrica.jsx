import React from 'react';
import Icono from './Icono';
import { clasesDeNivel } from '../../utils/estados';

/**
 * "Stat chip" del design system: rótulo pequeño arriba, valor grande abajo.
 * Se usa en la matriz 2x2 de la ruta ganadora y en los KPI del historial.
 */
export default function Metrica({
  rotulo,
  valor,
  unidad,
  icono,
  nota,
  nivelNota,
  nivelValor,
  barra,
  className = '',
}) {
  const colorValor = nivelValor ? clasesDeNivel(nivelValor).claseTexto : 'text-primary';
  const colorNota = nivelNota ? clasesDeNivel(nivelNota).claseTexto : 'text-on-surface-variant';

  return (
    <div
      className={`flex flex-col rounded-md border border-outline-variant/40 bg-surface-container-lowest p-3 ${className}`}
    >
      <div className="mb-1 flex items-center justify-between gap-2 text-outline">
        <span className="truncate text-label-sm uppercase tracking-wider">{rotulo}</span>
        {icono && <Icono nombre={icono} tamano={16} className="flex-shrink-0 text-primary" />}
      </div>

      <span className={`numero-tabular text-headline-lg leading-none ${colorValor}`}>
        {valor}
        {unidad && <span className="ml-1 text-body-md font-normal text-outline">{unidad}</span>}
      </span>

      {typeof barra === 'number' && (
        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-surface-container-highest">
          <div
            className={`h-full rounded-full ${clasesDeNivel(nivelValor || 'ok').clasePunto}`}
            style={{ width: `${Math.max(0, Math.min(100, barra))}%` }}
          />
        </div>
      )}

      {nota && <span className={`mt-1 text-label-sm font-medium ${colorNota}`}>{nota}</span>}
    </div>
  );
}
