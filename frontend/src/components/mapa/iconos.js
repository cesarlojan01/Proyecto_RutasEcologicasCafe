import L from 'leaflet';

/**
 * Marcadores del mapa dibujados con `divIcon` (HTML) en lugar de las imágenes
 * PNG por defecto de Leaflet.
 *
 * Ventajas: usan los colores del design system (verde = finca, terracota =
 * planta) y desaparece el clásico problema de las rutas de los iconos de
 * Leaflet con Webpack, que antes se parcheaba apuntando a un CDN.
 */

function crearPin({ color, borde, forma }) {
  const radio = forma === 'cuadrado' ? '4px' : '9999px';
  return L.divIcon({
    className: '',
    html: `<span style="
      display:block;width:18px;height:18px;border-radius:${radio};
      background:${color};border:3px solid ${borde};
      box-shadow:0 2px 6px rgba(22,54,40,0.35);"></span>`,
    iconSize: [18, 18],
    iconAnchor: [9, 9],
    popupAnchor: [0, -12],
  });
}

/** Finca de origen: círculo verde bosque. */
export const ICONO_ORIGEN = crearPin({ color: '#023423', borde: '#a1d1b8', forma: 'circulo' });

/** Planta de destino: cuadrado terracota. */
export const ICONO_DESTINO = crearPin({ color: '#a33d17', borde: '#ffdbd0', forma: 'cuadrado' });

/** Punto secundario (fincas o plantas del catálogo mostradas como referencia). */
export const ICONO_REFERENCIA = L.divIcon({
  className: '',
  html: `<span style="
    display:block;width:11px;height:11px;border-radius:9999px;
    background:#1e4b38;border:2px solid #ffffff;opacity:0.85;"></span>`,
  iconSize: [11, 11],
  iconAnchor: [5, 5],
  popupAnchor: [0, -8],
});
