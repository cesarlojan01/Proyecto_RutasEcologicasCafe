import React from 'react';
import Icono from './Icono';

/**
 * Botón del design system.
 *
 * variante:
 *   'primaria'   → terracota, para la acción principal de la pantalla
 *   'secundaria' → verde bosque
 *   'utilidad'   → blanco con borde, para acciones de apoyo
 *   'fantasma'   → sin fondo, para acciones terciarias
 *   'peligro'    → para eliminar
 */
const VARIANTES = {
  primaria: 'bg-secondary text-on-secondary hover:bg-on-secondary-fixed-variant shadow-panel',
  secundaria: 'bg-primary-container text-on-primary hover:bg-primary shadow-panel',
  utilidad: 'bg-surface-container-lowest text-on-surface border border-outline-variant hover:bg-surface-container',
  fantasma: 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface',
  peligro: 'text-error hover:bg-error-container/50',
};

const TAMANOS = {
  sm: 'px-2.5 py-1.5 text-label-sm rounded',
  md: 'px-space-md py-2.5 text-label-lg rounded-md',
  lg: 'w-full px-space-md py-3.5 text-headline-sm rounded-md',
};

export default function Boton({
  variante = 'primaria',
  tamano = 'md',
  icono,
  children,
  className = '',
  type = 'button',
  ...props
}) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 font-semibold transition-all
        disabled:cursor-not-allowed disabled:opacity-50 active:scale-[0.99]
        ${VARIANTES[variante]} ${TAMANOS[tamano]} ${className}`}
      {...props}
    >
      {icono && <Icono nombre={icono} tamano={tamano === 'sm' ? 15 : 18} />}
      {children}
    </button>
  );
}

/** Botón cuadrado que solo lleva un icono (zoom, cerrar, editar...). */
export function BotonIcono({ icono, etiqueta, className = '', tamano = 18, ...props }) {
  return (
    <button
      type="button"
      title={etiqueta}
      aria-label={etiqueta}
      className={`inline-flex h-9 w-9 items-center justify-center rounded-md text-on-surface-variant
        transition-colors hover:bg-surface-container hover:text-primary ${className}`}
      {...props}
    >
      <Icono nombre={icono} tamano={tamano} />
    </button>
  );
}
