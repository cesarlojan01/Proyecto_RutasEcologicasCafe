import React from 'react';

/**
 * Envoltura de un control de formulario: etiqueta, control y mensaje de error.
 * Centraliza los estilos de foco y la altura táctil que pide el design system
 * para uso en campo (mínimo 44-48 px).
 */
const CLASES_CONTROL = `w-full rounded-md border border-outline-variant bg-surface-container-lowest px-3 py-2.5
  text-body-md text-on-surface placeholder:text-outline transition-colors
  focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20
  disabled:bg-surface-container disabled:text-outline`;

export default function Campo({ etiqueta, obligatorio, error, ayuda, children, className = '' }) {
  return (
    <label className={`block ${className}`}>
      {etiqueta && (
        <span className="mb-1 block text-label-md text-on-surface">
          {etiqueta}
          {obligatorio && <span className="text-secondary"> *</span>}
        </span>
      )}
      {children}
      {ayuda && !error && <span className="mt-1 block text-label-sm text-outline">{ayuda}</span>}
      {error && <span className="mt-1 block text-label-sm text-error">{error}</span>}
    </label>
  );
}

export function Entrada({ className = '', ...props }) {
  return <input className={`${CLASES_CONTROL} ${className}`} {...props} />;
}

export function Seleccion({ className = '', children, ...props }) {
  return (
    <select className={`${CLASES_CONTROL} cursor-pointer appearance-none pr-8 ${className}`} {...props}>
      {children}
    </select>
  );
}
