import React from 'react';
import { COLOR_RUTA_RECOMENDADA } from '../../utils/routeColors';
import useSinPropagacion from './useSinPropagacion';

/**
 * Simbología del mapa (esquina inferior derecha del diseño). Explica los
 * marcadores, el trazo de la ruta recomendada y el semáforo del estado de vía.
 */
export default function LeyendaMapa({ className = '' }) {
  const aislar = useSinPropagacion();

  return (
    <div
      ref={aislar}
      className={`pointer-events-auto absolute bottom-4 right-4 z-[500] hidden max-w-[280px] flex-col gap-2
        rounded-md bg-surface-container-lowest/95 p-3 shadow-panel backdrop-blur-md md:flex ${className}`}
    >
      <div className="flex items-center justify-between border-b border-surface-container-high pb-1.5">
        <span className="text-label-md font-bold text-primary">Simbología</span>
        <span className="text-[10px] uppercase tracking-wider text-outline">WGS84</span>
      </div>

      <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-body-sm text-on-surface-variant">
        <Item>
          <span className="h-2.5 w-2.5 flex-shrink-0 rounded-full bg-primary" />
          Finca (origen)
        </Item>
        <Item>
          <span className="h-2.5 w-2.5 flex-shrink-0 rounded-sm bg-secondary" />
          Planta (destino)
        </Item>
        <Item>
          <span className="h-1 w-4 flex-shrink-0 rounded" style={{ background: COLOR_RUTA_RECOMENDADA }} />
          Ruta recomendada
        </Item>
        <Item>
          <span className="h-0 w-4 flex-shrink-0 border-t-2 border-dashed border-ruta-alterna" />
          Alternativas
        </Item>
      </div>

      <div className="flex items-center gap-2 pt-1 text-[11px] text-outline">
        <Punto clase="bg-ok-dot">Buena</Punto>
        <Punto clase="bg-warn-dot">Regular</Punto>
        <Punto clase="bg-bad-dot">Crítica</Punto>
      </div>
    </div>
  );
}

function Item({ children }) {
  return <div className="flex items-center gap-1.5 truncate">{children}</div>;
}

function Punto({ clase, children }) {
  return (
    <span className="inline-flex items-center gap-1">
      <span className={`h-2 w-2 rounded-full ${clase}`} />
      {children}
    </span>
  );
}
