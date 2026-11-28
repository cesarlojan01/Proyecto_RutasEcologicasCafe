import React from 'react';
import { useMap } from 'react-leaflet';
import Icono from '../ui/Icono';
import { CAPAS } from './capas';
import useSinPropagacion from './useSinPropagacion';

/**
 * Controles flotantes sobre el mapa (esquina superior derecha del diseño):
 * selector de capa base y pila de zoom/recentrado.
 *
 * Se renderizan como hijos del MapContainer para poder usar `useMap()`, pero se
 * dibujan por encima del lienzo con posición absoluta.
 */
export default function ControlesMapa({ capaActiva, onCambiarCapa, onRecentrar }) {
  const map = useMap();
  // Evita que los clics en los botones lleguen al mapa y marquen un punto.
  const aislar = useSinPropagacion();

  return (
    <div
      ref={aislar}
      className="pointer-events-none absolute right-4 top-4 z-[500] flex flex-col items-end gap-2"
    >
      <div className="pointer-events-auto flex items-center gap-1 rounded-md bg-surface-container-lowest/95 p-1 shadow-panel backdrop-blur-md">
        {CAPAS.map((capa) => {
          const activa = capa.key === capaActiva;
          return (
            <button
              key={capa.key}
              type="button"
              onClick={() => onCambiarCapa(capa.key)}
              aria-pressed={activa}
              className={`flex items-center gap-1.5 rounded px-2.5 py-1.5 text-label-md transition-all
                ${
                  activa
                    ? 'bg-primary-container font-semibold text-on-primary shadow-panel'
                    : 'text-on-surface-variant hover:bg-surface-container-high'
                }`}
            >
              <Icono nombre={capa.icono} tamano={16} />
              <span className="hidden sm:inline">{capa.etiqueta}</span>
            </button>
          );
        })}
      </div>

      <div className="pointer-events-auto flex flex-col overflow-hidden rounded-md bg-surface-container-lowest shadow-panel">
        <BotonMapa icono="add" etiqueta="Acercar" onClick={() => map.zoomIn()} />
        <span className="h-px bg-surface-container-highest" />
        <BotonMapa icono="remove" etiqueta="Alejar" onClick={() => map.zoomOut()} />
        <span className="h-px bg-surface-container-highest" />
        <BotonMapa icono="my_location" etiqueta="Centrar en la ruta" onClick={onRecentrar} tamano={18} />
      </div>
    </div>
  );
}

function BotonMapa({ icono, etiqueta, onClick, tamano = 20 }) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={etiqueta}
      aria-label={etiqueta}
      className="flex h-10 w-10 items-center justify-center text-primary transition-colors hover:bg-surface-container"
    >
      <Icono nombre={icono} tamano={tamano} />
    </button>
  );
}
