/**
 * Colores de las rutas dibujadas en el mapa.
 *
 * La ruta recomendada siempre usa el terracota de marca (el color de "Ruta
 * Ecológica" en la simbología del diseño); las alternativas usan grises/azules
 * fríos para que nunca compitan con ella.
 */
export const COLOR_RUTA_RECOMENDADA = '#d46138';

export const PALETA_COLORES_RUTAS = [
  '#94a3b8', // gris azulado
  '#64748b', // gris pizarra
  '#1f77b4', // azul
  '#7c6f64', // gris cálido
  '#9467bd', // morado
  '#17becf', // cian
];

/** Color de la ruta según su posición; la recomendada siempre terracota. */
export function obtenerColorRuta(index, esRecomendada) {
  if (esRecomendada) return COLOR_RUTA_RECOMENDADA;
  return PALETA_COLORES_RUTAS[index % PALETA_COLORES_RUTAS.length];
}
