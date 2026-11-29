import React from 'react';
import { clasesDeNivel } from '../../utils/estados';

/**
 * Píldora de estado con punto indicador (la "badge" del design system).
 * El nivel decide el color: 'ok' | 'warn' | 'bad'.
 */
export default function Pildora({ nivel = 'ok', children, conPunto = true, pulsante = false, className = '' }) {
  const clases = clasesDeNivel(nivel);
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-label-sm font-semibold ${clases.clasePildora} ${className}`}
    >
      {conPunto && (
        <span className={`h-2 w-2 flex-shrink-0 rounded-full ${clases.clasePunto} ${pulsante ? 'animate-pulse' : ''}`} />
      )}
      {children}
    </span>
  );
}
