import React from 'react';

/**
 * Tarjeta/superficie de nivel 1 y 2 del design system: fondo blanco, borde
 * sutil y, opcionalmente, sombra tintada de verde.
 */
export default function Panel({ children, className = '', flotante = false, as: Etiqueta = 'div', ...props }) {
  return (
    <Etiqueta
      className={`rounded-md border border-outline-variant/50 bg-surface-container-lowest
        ${flotante ? 'shadow-flotante' : 'shadow-panel'} ${className}`}
      {...props}
    >
      {children}
    </Etiqueta>
  );
}

/** Encabezado de sección con título, descripción opcional y acciones a la derecha. */
export function EncabezadoSeccion({ titulo, descripcion, icono, acciones, className = '' }) {
  return (
    <div className={`flex flex-wrap items-start justify-between gap-space-sm ${className}`}>
      <div className="min-w-0">
        <h2 className="flex items-center gap-2 text-headline-md text-primary">
          {icono}
          {titulo}
        </h2>
        {descripcion && <p className="mt-1 max-w-2xl text-body-sm text-on-surface-variant">{descripcion}</p>}
      </div>
      {acciones && <div className="flex flex-shrink-0 items-center gap-space-sm">{acciones}</div>}
    </div>
  );
}

/** Etiqueta pequeña en mayúsculas que titula un grupo de controles. */
export function Rotulo({ children, className = '' }) {
  return (
    <span className={`block text-label-sm uppercase tracking-wider text-outline ${className}`}>{children}</span>
  );
}
