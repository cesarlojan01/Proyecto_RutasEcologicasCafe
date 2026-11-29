/**
 * Soporte de presentación del catálogo de productos.
 *
 * El catálogo lo sirve el backend en GET /api/productos (una entrada por
 * archivo de backend/src/data/productos/), así que aquí NO hay ninguna lista de
 * productos: todo se deriva de lo que llega por la API. Añadir un producto
 * nuevo no requiere tocar este archivo.
 */

/**
 * Colores para distinguir productos en el mapa y en las fichas.
 *
 * Están elegidos para seguir siendo legibles sobre las teselas de
 * OpenStreetMap y para no confundirse entre sí a tamaño de marcador.
 */
export const PALETA_PRODUCTOS = [
  '#1b7f4f', // verde
  '#c9870a', // ámbar
  '#b5329b', // magenta
  '#1668b8', // azul
  '#8a4b2a', // marrón
  '#0f8f8f', // turquesa
  '#d0566f', // rosa
  '#5c6bc0', // índigo
  '#6a7f1f', // oliva
  '#7b4fa8', // violeta
];

/** Finca registrada sin producto asignado (las creadas antes de esta función). */
export const COLOR_SIN_PRODUCTO = '#8d9b95';

/** Hash estable de un texto (variante de djb2). Mismo slug → mismo número. */
function hash(texto) {
  let h = 5381;
  for (let i = 0; i < texto.length; i += 1) {
    h = ((h << 5) + h + texto.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

/**
 * Asigna un color a cada producto del catálogo.
 *
 * El color sale del hash del slug, no de su posición en la lista: así "cafe"
 * conserva su color aunque después se añadan productos que lo precedan
 * alfabéticamente. Si dos slugs caen en el mismo sitio de la paleta, el segundo
 * avanza al siguiente hueco libre (sondeo lineal), de modo que no hay dos
 * productos del mismo color mientras el catálogo no supere los 10.
 *
 * @param {Array<{slug: string}>} productos
 * @returns {Map<string, string>} slug → color hex
 */
export function asignarColores(productos = []) {
  const colores = new Map();
  const ocupados = new Set();

  // Orden fijo por slug: el resultado no depende del orden en que llegó la lista.
  const ordenados = [...productos].filter((p) => p?.slug).sort((a, b) => a.slug.localeCompare(b.slug));

  for (const { slug } of ordenados) {
    const inicio = hash(slug) % PALETA_PRODUCTOS.length;
    let indice = inicio;
    // Si la paleta ya está llena se reutiliza el color del hash sin sondear.
    if (ocupados.size < PALETA_PRODUCTOS.length) {
      while (ocupados.has(indice)) {
        indice = (indice + 1) % PALETA_PRODUCTOS.length;
      }
      ocupados.add(indice);
    }
    colores.set(slug, PALETA_PRODUCTOS[indice]);
  }

  return colores;
}

/** Descriptor vacío, para fincas sin producto o slugs que ya no existen. */
export const PRODUCTO_DESCONOCIDO = {
  slug: null,
  nombre: 'Sin producto asignado',
  icono: '•',
  color: COLOR_SIN_PRODUCTO,
  descripcion: null,
  conocido: false,
};

/**
 * Busca un producto del catálogo y le añade su color.
 *
 * @param {Array} productos  catálogo recibido de la API
 * @param {Map<string,string>} colores  resultado de asignarColores
 * @param {string|null} slug
 */
export function describirProducto(productos, colores, slug) {
  if (!slug) return PRODUCTO_DESCONOCIDO;
  const producto = productos.find((p) => p.slug === slug);
  if (!producto) {
    // Un slug guardado en una finca cuyo archivo de perfil se borró después.
    return { ...PRODUCTO_DESCONOCIDO, slug, nombre: slug };
  }
  return {
    ...producto,
    color: colores.get(slug) || COLOR_SIN_PRODUCTO,
    conocido: true,
  };
}
