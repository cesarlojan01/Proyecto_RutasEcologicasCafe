import React, { useCallback, useEffect, useState } from 'react';
import SidebarNav, { ANCHO_COLAPSADA, ANCHO_EXTENDIDA, BarraInferior, VISTAS } from './SidebarNav';
import Icono from '../components/ui/Icono';

/**
 * Armazón de la aplicación: barra lateral fija en escritorio, barra inferior en
 * móvil y un área de contenido donde se monta la vista activa.
 *
 * `pantallaCompleta` quita el relleno del contenido: lo usa "Planificar ruta",
 * cuyo mapa ocupa todo el alto disponible.
 */

const CLAVE_ALMACEN = 'rutaEcologica.menuColapsado';

/**
 * Recuerda si el menú quedó colapsado.
 *
 * Va en try/catch porque localStorage lanza en ventanas privadas y con las
 * cookies de sitio bloqueadas; si falla, simplemente se arranca extendido.
 */
function leerPreferencia() {
  try {
    return window.localStorage.getItem(CLAVE_ALMACEN) === '1';
  } catch {
    return false;
  }
}

export default function AppShell({ vistaActiva, onCambiarVista, estadoApi, pantallaCompleta = false, children }) {
  const vista = VISTAS.find((v) => v.key === vistaActiva);
  const [colapsada, setColapsada] = useState(leerPreferencia);

  useEffect(() => {
    try {
      window.localStorage.setItem(CLAVE_ALMACEN, colapsada ? '1' : '0');
    } catch {
      // Sin almacenamiento el menú funciona igual, solo no recuerda el estado.
    }
  }, [colapsada]);

  const alternar = useCallback(() => setColapsada((previo) => !previo), []);

  return (
    <div className="min-h-screen bg-surface">
      <SidebarNav
        vistaActiva={vistaActiva}
        onCambiarVista={onCambiarVista}
        estadoApi={estadoApi}
        colapsada={colapsada}
        onAlternar={alternar}
      />

      {/* Encabezado solo para móvil: en escritorio el contexto lo da la barra lateral */}
      <header className="sticky top-0 z-30 flex h-14 items-center gap-space-sm border-b border-outline-variant/40 bg-surface-container-lowest/95 px-space-md backdrop-blur-md lg:hidden">
        <span className="flex h-8 w-8 items-center justify-center rounded bg-primary-container text-on-primary">
          <Icono nombre="eco" tamano={18} relleno />
        </span>
        <span className="truncate text-headline-sm text-primary">{vista?.etiqueta ?? 'Ruta Ecológica Café'}</span>
      </header>

      {/*
        El hueco de la barra lateral es MARGEN, no relleno.
        Antes era `lg:pl-[260px]` junto a `lg:px-margin-desktop`: Tailwind emite
        `pl` después de `px`, así que el relleno izquierdo se perdía y el
        contenido quedaba pegado a la barra mientras sobraba aire a la derecha.
        Con margen para el hueco y relleno para el aire, los dos conviven.
      */}
      <main
        style={{ '--hueco-menu': `${colapsada ? ANCHO_COLAPSADA : ANCHO_EXTENDIDA}px` }}
        className={`min-h-[calc(100vh-3.5rem)] pb-[56px] transition-[margin] duration-200 ease-out
          lg:ml-[var(--hueco-menu)] lg:min-h-screen lg:pb-0
          ${pantallaCompleta ? '' : 'px-space-md py-space-md lg:px-margin-desktop lg:py-space-lg'}`}
      >
        {children}
      </main>

      <BarraInferior vistaActiva={vistaActiva} onCambiarVista={onCambiarVista} />
    </div>
  );
}
