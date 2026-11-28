import React from 'react';

/**
 * Icono de Material Symbols Outlined (la familia que usa el diseño).
 * El nombre es el ligature de Google, p. ej. "alt_route", "agriculture", "eco".
 */
export default function Icono({ nombre, tamano = 18, className = '', relleno = false, title }) {
  return (
    <span
      className={`material-symbols-outlined leading-none ${className}`}
      style={{
        fontSize: `${tamano}px`,
        ...(relleno ? { fontVariationSettings: "'FILL' 1" } : null),
      }}
      title={title}
      aria-hidden={title ? undefined : true}
    >
      {nombre}
    </span>
  );
}
