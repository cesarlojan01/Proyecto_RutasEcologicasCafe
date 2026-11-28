/**
 * Criterios con los que el usuario puede elegir una ruta DESPUÉS de calcularlas.
 *
 * No se vuelve a llamar a la API: todos los indicadores de todas las rutas ya
 * viajaron en la respuesta, así que la ruta ganadora de cada criterio se calcula
 * en el cliente. `campo` es el nombre del indicador dentro de cada ruta evaluada
 * y en todos "menor = mejor".
 */
export const CRITERIOS = [
  { key: 'ecologico', etiqueta: 'Mejor puntaje ecológico', corta: 'Eco-Score', icono: 'star', campo: 'puntajeEcologico' },
  { key: 'distancia', etiqueta: 'Menor distancia', corta: 'Más corta', icono: 'straighten', campo: 'distanciaKm' },
  { key: 'tiempo', etiqueta: 'Menor tiempo', corta: 'Más rápida', icono: 'schedule', campo: 'duracionMin' },
  { key: 'co2', etiqueta: 'Menor CO₂', corta: 'Menos CO₂', icono: 'nature', campo: 'emisionesCO2Kg' },
  { key: 'riesgo', etiqueta: 'Menor riesgo de deterioro', corta: 'Menor riesgo', icono: 'vital_signs', campo: 'riesgoDeterioro' },
];

/**
 * Criterios de peso que acepta el grafo de Dijkstra en el backend
 * (ver backend/src/services/dijkstraService.js → CRITERIOS). A diferencia de los
 * de arriba, cambiarlos SÍ obliga a recalcular: alteran el costo de cada arista.
 */
export const CRITERIOS_GRAFO = [
  { key: 'ecologico', etiqueta: 'Costo ecológico combinado' },
  { key: 'distancia', etiqueta: 'Solo distancia' },
  { key: 'tiempo', etiqueta: 'Solo tiempo' },
  { key: 'co2', etiqueta: 'Solo emisiones de CO₂' },
];

/** Tipos de cola de prioridad con los que se puede ejecutar Dijkstra. */
export const COLAS_DIJKSTRA = [
  { key: 'heap', etiqueta: 'Min-heap', complejidad: 'O((V+E) log V)' },
  { key: 'arreglo', etiqueta: 'Arreglo simple', complejidad: 'O(V² + E)' },
];

/** Ruta con el valor más bajo del campo indicado. */
function rutaConMenorValor(rutas, campo) {
  let mejor = null;
  for (const ruta of rutas) {
    const valor = ruta[campo];
    if (typeof valor !== 'number') continue;
    if (!mejor || valor < mejor[campo]) mejor = ruta;
  }
  return mejor;
}

/**
 * Indexa la ruta ganadora de cada criterio para una evaluación.
 *
 * Ojo: 'ecologico' es la ruta con MENOR puntajeEcologico, que no siempre es
 * `resultado.rutaRecomendada` — cuando se evalúa con /api/dijkstra la recomendada
 * es la que eligió el algoritmo sobre el grafo. Se mantienen separadas a propósito.
 */
export function indexarRutasPorCriterio(resultado) {
  const indice = new Map();
  const rutas = resultado?.rutasEvaluadas ?? [];
  if (rutas.length === 0) return indice;

  for (const { key, campo } of CRITERIOS) {
    const ganadora = rutaConMenorValor(rutas, campo);
    if (ganadora) indice.set(key, ganadora);
  }
  return indice;
}

/** Ruta ganadora de un criterio puntual (útil fuera de React). */
export function obtenerRutaPorCriterio(rutasEvaluadas, criterioKey) {
  const criterio = CRITERIOS.find((c) => c.key === criterioKey) || CRITERIOS[0];
  return rutaConMenorValor(rutasEvaluadas ?? [], criterio.campo);
}

/** Descripción de un criterio por su key. */
export function describirCriterio(key) {
  return CRITERIOS.find((c) => c.key === key) || null;
}
