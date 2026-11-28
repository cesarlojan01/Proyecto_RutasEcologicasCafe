import React from 'react';
import SidebarNav, { BarraInferior, VISTAS } from './SidebarNav';
import Icono from '../components/ui/Icono';

/**
 * Armazón de la aplicación: barra lateral fija en escritorio, barra inferior en
 * móvil y un área de contenido donde se monta la vista activa.
 *
 * `pantallaCompleta` quita el relleno del contenido: lo usa "Planificar ruta",
 * cuyo mapa ocupa todo el alto disponible.
 */
export default function AppShell({ vistaActiva, onCambiarVista, estadoApi, pantallaCompleta = false, children }) {
  const vista = VISTAS.find((v) => v.key === vistaActiva);

  return (
    <div className="min-h-screen bg-surface">
      <SidebarNav vistaActiva={vistaActiva} onCambiarVista={onCambiarVista} estadoApi={estadoApi} />

      {/* Encabezado solo para móvil: en escritorio el contexto lo da la barra lateral */}
      <header className="sticky top-0 z-30 flex h-14 items-center gap-space-sm border-b border-outline-variant/40 bg-surface-container-lowest/95 px-space-md backdrop-blur-md lg:hidden">
        <span className="flex h-8 w-8 items-center justify-center rounded bg-primary-container text-on-primary">
          <Icono nombre="eco" tamano={18} relleno />
        </span>
        <span className="truncate text-headline-sm text-primary">{vista?.etiqueta ?? 'Ruta Ecológica Café'}</span>
      </header>

      <main
        className={`min-h-[calc(100vh-3.5rem)] pb-[56px] lg:min-h-screen lg:pb-0 lg:pl-[260px]
          ${pantallaCompleta ? '' : 'px-space-md py-space-md lg:px-margin-desktop lg:py-space-lg'}`}
      >
        {children}
      </main>

      <BarraInferior vistaActiva={vistaActiva} onCambiarVista={onCambiarVista} />
    </div>
  );
}
