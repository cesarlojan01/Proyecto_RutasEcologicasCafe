import React from 'react';
import { COLOR_RUTA_RECOMENDADA } from '../../utils/routeColors';
import useSinPropagacion from './useSinPropagacion';

/**
 * Simbología del mapa (esquina inferior derecha del diseño). Explica los
 * marcadores, el trazo de la ruta recomendada y el semáforo del estado de vía.
 *
 * `productos` es el catálogo con su color ya asignado (ver utils/productos.js).
 * Sin él la sección de productos no se dibuja, de modo que el mismo componente
 * sirve en los mapas donde no hay fincas que colorear.
 */
export default function LeyendaMapa({ productos = [], className = '' }) {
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

      {/* Producto de cada finca registrada. La lista sale del catálogo del
          backend, así que un producto nuevo aparece aquí por sí solo. */}
      {productos.length > 0 && (
        <div className="border-t border-surface-container-high pt-1.5">
          <span className="mb-1 block text-[10px] uppercase tracking-wider text-outline">
            Producto de la finca
          </span>
          <div className="flex flex-wrap gap-x-3 gap-y-1">
            {productos.map((producto) => (
              <span
                key={producto.slug}
                className="flex items-center gap-1.5 text-body-sm text-on-surface-variant"
              >
                <span
                  className="h-2.5 w-2.5 flex-shrink-0 rounded-full border-2 bg-surface-container-lowest"
                  style={{ borderColor: producto.color }}
                />
                <span className="truncate">
                  {producto.icono} {producto.nombre}
                </span>
              </span>
            ))}
          </div>
        </div>
      )}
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
