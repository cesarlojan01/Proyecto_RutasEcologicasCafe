import React from 'react';
import Icono from '../components/ui/Icono';
import Pildora from '../components/ui/Pildora';

/**
 * Navegación lateral fija del diseño de escritorio.
 *
 * Tiene dos anchos: extendida (260 px, con rótulos) y colapsada (72 px, solo
 * iconos), para dejar sitio al contenido en portátiles pequeños. El estado lo
 * guarda AppShell, que es quien también desplaza el área de contenido.
 *
 * En pantallas pequeñas se convierte en una barra inferior: ver <BarraInferior />.
 */
export const VISTAS = [
  { key: 'planificar', etiqueta: 'Planificar ruta', icono: 'alt_route' },
  { key: 'fincas', etiqueta: 'Fincas', icono: 'agriculture' },
  { key: 'plantas', etiqueta: 'Plantas', icono: 'factory' },
  { key: 'historial', etiqueta: 'Historial', icono: 'history' },
];

/** Anchos de la barra. AppShell los reutiliza para desplazar el contenido. */
export const ANCHO_EXTENDIDA = 260;
export const ANCHO_COLAPSADA = 72;

function Marca({ colapsada }) {
  return (
    <div
      className={`flex h-20 items-center border-b border-outline-variant/30
        ${colapsada ? 'justify-center px-0' : 'gap-space-sm px-space-md'}`}
    >
      <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-md bg-primary-container text-on-primary">
        <Icono nombre="eco" tamano={22} relleno />
      </span>

      {/* Al colapsar el texto se oculta, no se encoge: así el nombre no queda
          partido a mitad de la transición. */}
      {!colapsada && (
        <div className="flex min-w-0 flex-col">
          <span className="truncate text-headline-sm tracking-tight text-primary">Ruta Ecológica Café</span>
          <span className="text-label-sm uppercase tracking-wider text-on-surface-variant">
            Transporte de biomasa
          </span>
        </div>
      )}
    </div>
  );
}

/**
 * Pie de la barra lateral: indica si el backend responde.
 * `estadoApi` es 'ok' | 'sin-conexion' | 'verificando'.
 */
function EstadoServidor({ estadoApi, colapsada }) {
  const estado = {
    ok: { nivel: 'ok', texto: 'Activa' },
    'sin-conexion': { nivel: 'bad', texto: 'Sin conexión' },
    verificando: { nivel: 'warn', texto: 'Verificando' },
  }[estadoApi] || { nivel: 'warn', texto: 'Desconocida' };

  const claseDelPunto =
    estado.nivel === 'ok' ? 'bg-ok-dot' : estado.nivel === 'bad' ? 'bg-bad-dot' : 'bg-warn-dot';

  // Colapsada no cabe el rótulo: queda el icono con un punto de color, y el
  // texto completo en el title para quien pase el ratón por encima.
  if (colapsada) {
    return (
      <div className="flex justify-center border-t border-outline-variant/30 bg-surface-container-low/50 py-space-md">
        <span
          title={`Conexión con el servidor: ${estado.texto}`}
          className="relative flex h-10 w-10 items-center justify-center rounded-md border border-outline-variant/50 bg-surface-container-lowest"
        >
          <Icono nombre="cloud" tamano={18} className="text-primary" />
          <span
            className={`absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full ring-2 ring-surface-container-lowest ${claseDelPunto}`}
          />
        </span>
      </div>
    );
  }

  return (
    <div className="border-t border-outline-variant/30 bg-surface-container-low/50 p-space-md">
      <div className="flex items-center gap-space-xs rounded-md border border-outline-variant/50 bg-surface-container-lowest p-space-sm">
        <Icono nombre="cloud" tamano={18} className="flex-shrink-0 text-primary" />
        <div className="flex min-w-0 flex-1 items-center justify-between gap-space-xs">
          <span className="truncate text-label-sm font-semibold text-primary">Conexión con el servidor</span>
          <Pildora nivel={estado.nivel} className="flex-shrink-0 px-1.5 py-0.5 text-[10px]">
            {estado.texto}
          </Pildora>
        </div>
      </div>
    </div>
  );
}

export default function SidebarNav({ vistaActiva, onCambiarVista, estadoApi, colapsada = false, onAlternar }) {
  return (
    <aside
      // El ancho va en style y no en una clase: son dos valores fijos del
      // layout que AppShell tiene que replicar, y así hay una sola fuente.
      style={{ width: colapsada ? ANCHO_COLAPSADA : ANCHO_EXTENDIDA }}
      className="fixed left-0 top-0 z-40 hidden h-screen flex-col justify-between border-r
        border-outline-variant/40 bg-surface-container-lowest shadow-panel
        transition-[width] duration-200 ease-out lg:flex"
    >
      <div className="flex min-h-0 flex-col">
        <Marca colapsada={colapsada} />

        <nav
          className={`pt-space-lg ${colapsada ? 'px-space-sm' : 'px-space-md'}`}
          aria-label="Secciones de la aplicación"
        >
          {!colapsada && (
            <span className="mb-space-xs block px-space-sm text-label-sm uppercase tracking-wider text-outline">
              Operación logística
            </span>
          )}

          <ul className="flex flex-col gap-space-xs">
            {VISTAS.map((vista) => {
              const activa = vista.key === vistaActiva;
              return (
                <li key={vista.key}>
                  <button
                    type="button"
                    onClick={() => onCambiarVista(vista.key)}
                    aria-current={activa ? 'page' : undefined}
                    // Colapsada el icono es la única pista visible, así que el
                    // nombre pasa a title y a aria-label para no perderlo.
                    title={colapsada ? vista.etiqueta : undefined}
                    aria-label={vista.etiqueta}
                    className={`flex w-full items-center rounded-md py-space-sm text-label-lg transition-all
                      ${colapsada ? 'justify-center px-0' : 'gap-space-sm px-space-md'}
                      ${
                        activa
                          ? 'bg-primary-container font-semibold text-on-primary shadow-panel'
                          : 'text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface'
                      }`}
                  >
                    <Icono nombre={vista.icono} tamano={20} />
                    {!colapsada && vista.etiqueta}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>

      <div className="flex flex-col">
        {onAlternar && (
          <button
            type="button"
            onClick={onAlternar}
            aria-expanded={!colapsada}
            title={colapsada ? 'Expandir el menú' : 'Dejar solo los iconos'}
            className={`flex items-center border-t border-outline-variant/30 py-space-sm text-label-md
              text-outline transition-colors hover:bg-surface-container-high hover:text-primary
              ${colapsada ? 'justify-center px-0' : 'gap-space-sm px-space-md'}`}
          >
            <Icono nombre={colapsada ? 'chevron_right' : 'chevron_left'} tamano={20} />
            {!colapsada && 'Colapsar menú'}
          </button>
        )}

        <EstadoServidor estadoApi={estadoApi} colapsada={colapsada} />
      </div>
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
