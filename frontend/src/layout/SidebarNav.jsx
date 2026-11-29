import React from 'react';
import Icono from '../components/ui/Icono';
import Pildora from '../components/ui/Pildora';

/**
 * Navegación lateral fija (260 px) del diseño de escritorio.
 * En pantallas pequeñas se convierte en una barra inferior: ver <BarraInferior />.
 */
export const VISTAS = [
  { key: 'planificar', etiqueta: 'Planificar ruta', icono: 'alt_route' },
  { key: 'fincas', etiqueta: 'Fincas', icono: 'agriculture' },
  { key: 'plantas', etiqueta: 'Plantas', icono: 'factory' },
  { key: 'historial', etiqueta: 'Historial', icono: 'history' },
];

function Marca() {
  return (
    <div className="flex h-20 items-center gap-space-sm border-b border-outline-variant/30 px-space-md">
      <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-md bg-primary-container text-on-primary">
        <Icono nombre="eco" tamano={22} relleno />
      </span>
      <div className="flex min-w-0 flex-col">
        <span className="truncate text-headline-sm tracking-tight text-primary">Ruta Ecológica Café</span>
        <span className="text-label-sm uppercase tracking-wider text-on-surface-variant">Transporte de biomasa</span>
      </div>
    </div>
  );
}

/**
 * Pie de la barra lateral: indica el motor de ruteo en uso y si el backend
 * respondió. `estadoApi` es 'ok' | 'sin-conexion' | 'verificando'.
 */
function EstadoMotor({ estadoApi }) {
  const estado = {
    ok: { nivel: 'ok', texto: 'Activa' },
    'sin-conexion': { nivel: 'bad', texto: 'Sin conexión' },
    verificando: { nivel: 'warn', texto: 'Verificando' },
  }[estadoApi] || { nivel: 'warn', texto: 'Desconocida' };

  return (
    <div className="border-t border-outline-variant/30 bg-surface-container-low/50 p-space-md">
      <div className="flex items-start gap-space-xs rounded-md border border-outline-variant/50 bg-surface-container-lowest p-space-sm">
        <Icono nombre="route" tamano={18} className="mt-0.5 flex-shrink-0 text-primary" />
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex items-center justify-between gap-space-xs">
            <span className="truncate text-label-sm font-semibold text-primary">API de ruteo</span>
            <Pildora nivel={estado.nivel} className="px-1.5 py-0.5 text-[10px]">
              {estado.texto}
            </Pildora>
          </div>
          <span className="mt-1 truncate text-label-sm text-outline" title="OSRM aporta los tramos; Dijkstra elige el camino">
            OSRM + Dijkstra propio
          </span>
        </div>
      </div>
    </div>
  );
}

export default function SidebarNav({ vistaActiva, onCambiarVista, estadoApi }) {
  return (
    <aside
      className="fixed left-0 top-0 z-40 hidden h-screen w-[260px] flex-col justify-between border-r
        border-outline-variant/40 bg-surface-container-lowest shadow-panel lg:flex"
    >
      <div className="flex flex-col">
        <Marca />
        <nav className="px-space-md pt-space-lg" aria-label="Secciones de la aplicación">
          <span className="mb-space-xs block px-space-sm text-label-sm uppercase tracking-wider text-outline">
            Operación logística
          </span>
          <ul className="flex flex-col gap-space-xs">
            {VISTAS.map((vista) => {
              const activa = vista.key === vistaActiva;
              return (
                <li key={vista.key}>
                  <button
                    type="button"
                    onClick={() => onCambiarVista(vista.key)}
                    aria-current={activa ? 'page' : undefined}
                    className={`flex w-full items-center gap-space-sm rounded-md px-space-md py-space-sm
                      text-label-lg transition-all
                      ${
                        activa
                          ? 'bg-primary-container font-semibold text-on-primary shadow-panel'
                          : 'text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface'
                      }`}
                  >
                    <Icono nombre={vista.icono} tamano={20} />
                    {vista.etiqueta}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
      <EstadoMotor estadoApi={estadoApi} />
    </aside>
  );
}

/** Navegación equivalente para móvil, anclada abajo (diseños "_m_vil"). */
export function BarraInferior({ vistaActiva, onCambiarVista }) {
  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-40 flex border-t border-outline-variant/50
        bg-surface-container-lowest/95 backdrop-blur-md lg:hidden"
      aria-label="Secciones de la aplicación"
    >
      {VISTAS.map((vista) => {
        const activa = vista.key === vistaActiva;
        return (
          <button
            key={vista.key}
            type="button"
            onClick={() => onCambiarVista(vista.key)}
            aria-current={activa ? 'page' : undefined}
            className={`flex min-h-[56px] flex-1 flex-col items-center justify-center gap-0.5 px-1 py-2
              text-label-sm transition-colors ${activa ? 'text-primary' : 'text-outline'}`}
          >
            <Icono nombre={vista.icono} tamano={22} relleno={activa} />
            <span className="truncate text-[10px] font-semibold">{vista.etiqueta}</span>
          </button>
        );
      })}
    </nav>
  );
}
