import React from 'react';
import Icono from '../ui/Icono';
import { formatearDuracion, formatearKm } from '../../utils/formato';

/**
 * Versión plegada del panel de "Planificar ruta".
 *
 * En portátiles de pantalla pequeña el panel de 460 px tapa buena parte del
 * trazado, así que se puede minimizar: queda esta barra compacta, que mantiene
 * a la vista los datos clave de la ruta activa y el botón para desplegarlo.
 */
export default function PanelMinimizado({ ruta, onExpandir }) {
  return (
    <button
      type="button"
      onClick={onExpandir}
      title="Mostrar el panel de planificación"
      className="flex items-center gap-space-sm rounded-xl border border-outline-variant/50
        bg-surface-container-lowest/95 px-3 py-2.5 text-left shadow-flotante backdrop-blur-xl
        transition-colors hover:bg-surface-container-low"
    >
      <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-md bg-primary-container text-on-primary">
        <Icono nombre="alt_route" tamano={20} />
      </span>

      <span className="flex min-w-0 flex-col">
        <span className="text-label-sm uppercase tracking-wider text-outline">Planificar ruta</span>
        {ruta ? (
          <span className="numero-tabular truncate text-label-md text-primary">
            {formatearKm(ruta.distanciaKm)} · {formatearDuracion(ruta.duracionMin)} · Eco-Score{' '}
            {ruta.puntajeEcologico}
          </span>
        ) : (
          <span className="truncate text-label-md text-primary">Panel minimizado</span>
        )}
      </span>

      <Icono nombre="chevron_right" tamano={22} className="flex-shrink-0 text-outline" />
    </button>
  );
}
