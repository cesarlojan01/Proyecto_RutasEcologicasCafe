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

/** Planta de procesamiento del catálogo: cuadrado terracota pequeño. */
export const ICONO_PLANTA_REFERENCIA = L.divIcon({
  className: '',
  html: `<span style="
    display:block;width:11px;height:11px;border-radius:2px;
    background:#a33d17;border:2px solid #ffffff;opacity:0.9;"></span>`,
  iconSize: [11, 11],
  iconAnchor: [5, 5],
  popupAnchor: [0, -8],
});

/**
 * Marcadores de finca coloreados por producto.
 *
 * El color lo decide utils/productos.js a partir del slug, y el emoji viene del
 * propio perfil del backend (campo `icono`), así que un producto nuevo recibe su
 * marcador sin que haya que registrarlo en ninguna parte.
 *
 * Los iconos se memorizan: Leaflet crea un nodo por marcador, y sin caché se
 * reconstruiría el divIcon de cada finca en cada render del mapa.
 */
const cacheFincas = new Map();

function escaparHtml(texto) {
  return String(texto).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

/**
 * @param {{color: string, emoji?: string}} opciones
 * @returns {L.DivIcon}
 */
export function obtenerIconoFinca({ color, emoji }) {
  const clave = `${color}|${emoji ?? ''}`;
  if (cacheFincas.has(clave)) return cacheFincas.get(clave);

  // Emoji sobre fondo claro con anillo del color del producto: el color permite
  // barrer el mapa de un vistazo y el emoji identifica el producto sin leyenda.
  const contenido = emoji ? escaparHtml(emoji) : '';
  const icono = L.divIcon({
    className: '',
    html: `<span style="
      display:flex;align-items:center;justify-content:center;
      width:22px;height:22px;border-radius:9999px;
      background:#ffffff;border:2.5px solid ${color};
      box-shadow:0 1px 4px rgba(22,54,40,0.35);
      font-size:11px;line-height:1;">${contenido}</span>`,
    iconSize: [22, 22],
    iconAnchor: [11, 11],
    popupAnchor: [0, -14],
  });

  cacheFincas.set(clave, icono);
  return icono;
}
