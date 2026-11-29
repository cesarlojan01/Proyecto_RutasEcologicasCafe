/**
 * Los dos motores de cálculo que expone el backend. Ambos reciben el mismo
 * cuerpo y devuelven el mismo formato ({ rutasEvaluadas, rutaRecomendada }),
 * así que el frontend solo cambia la ruta base de la petición.
 *
 *  - 'osrm'     → POST /api/rutas/evaluar
 *      Pide a OSRM sus rutas alternativas, evalúa cada una (clima, altitud,
 *      CO₂, riesgo, estado de vía) y recomienda la de mejor puntaje ecológico.
 *      El camino lo elige OSRM; el proyecto solo lo puntúa y lo ordena.
 *
 *  - 'dijkstra' → POST /api/dijkstra/evaluar
 *      Usa los tramos de OSRM para armar un grafo propio de la red vial, le
 *      asigna un costo ecológico a cada arista y busca el camino más barato con
 *      la implementación propia de Dijkstra. Puede combinar tramos de rutas
 *      distintas, y además devuelve las métricas del algoritmo en `dijkstra`.
 *      Acepta los parámetros extra `criterio` y `cola`.
 */
export const MOTORES = [
  {
    key: 'dijkstra',
    etiqueta: 'Dijkstra',
    corta: 'Dijkstra',
    icono: 'account_tree',
    ruta: '/dijkstra',
    resumen: 'Grafo propio de la red vial con costo ecológico por tramo.',
    aceptaOpciones: true,
  },
  {
    key: 'osrm',
    etiqueta: 'OSRM',
    corta: 'OSRM',
    icono: 'alt_route',
    ruta: '/rutas',
    resumen: 'Alternativas que propone OSRM, puntuadas y ordenadas.',
    aceptaOpciones: false,
  },
];

export const MOTOR_POR_DEFECTO = 'dijkstra';

export function describirMotor(key) {
  return MOTORES.find((motor) => motor.key === key) || MOTORES[0];
}
