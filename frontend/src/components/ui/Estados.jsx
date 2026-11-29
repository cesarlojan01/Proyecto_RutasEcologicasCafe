import React from 'react';
import Icono from './Icono';

/**
 * Estados transversales de una vista: vacío, cargando, error y aviso.
 * Las tres pantallas "vacío" de los diseños se resuelven con <EstadoVacio />.
 */
export function EstadoVacio({ icono = 'inbox', titulo, descripcion, accion, className = '' }) {
  return (
    <div
      className={`flex flex-col items-center justify-center gap-space-sm rounded-md border border-dashed
        border-outline-variant bg-surface-container-low/60 px-space-lg py-space-xl text-center ${className}`}
    >
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-surface-container-high text-primary">
        <Icono nombre={icono} tamano={28} />
      </span>
      <h3 className="text-headline-sm text-primary">{titulo}</h3>
      {descripcion && <p className="max-w-md text-body-sm text-on-surface-variant">{descripcion}</p>}
      {accion && <div className="mt-space-xs">{accion}</div>}
    </div>
  );
}

export function Cargando({ texto = 'Cargando…', className = '' }) {
  return (
    <div className={`flex items-center justify-center gap-space-sm py-space-lg text-on-surface-variant ${className}`}>
      <span className="h-4 w-4 animate-spin rounded-full border-2 border-outline-variant border-t-primary" />
      <span className="text-body-sm">{texto}</span>
    </div>
  );
}

export function MensajeError({ texto, onReintentar, className = '' }) {
  if (!texto) return null;
  return (
    <div
      className={`flex items-start gap-space-sm rounded-md border border-error/30 bg-error-container
        px-space-md py-space-sm text-on-error-container ${className}`}
      role="alert"
    >
      <Icono nombre="error" tamano={18} className="mt-0.5 flex-shrink-0" />
      <p className="flex-1 text-body-sm">{texto}</p>
      {onReintentar && (
        <button type="button" onClick={onReintentar} className="text-label-sm font-semibold underline">
          Reintentar
        </button>
      )}
    </div>
  );
}

/** Franja informativa o de precaución (el aviso ámbar del diseño). */
export function Aviso({ children, nivel = 'warn', icono = 'info', className = '' }) {
  const estilos = {
    warn: 'bg-warn-container/70 text-warn',
    ok: 'bg-ok-container/70 text-ok',
    bad: 'bg-bad-container/70 text-bad',
  };
  return (
    <div
      className={`flex items-start gap-2 rounded-md px-2.5 py-2 text-label-sm leading-relaxed ${estilos[nivel]} ${className}`}
    >
      <Icono nombre={icono} tamano={18} className="mt-0.5 flex-shrink-0" />
      <span className="flex-1">{children}</span>
    </div>
  );
}
