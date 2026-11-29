/**
 * Traducción entre los valores que devuelve el backend y el semáforo visual
 * del design system (óptimo / precaución / crítico).
 *
 * Tener esto en un solo archivo evita repetir condiciones `if (estado === 'malo')`
 * y clases de color dentro de los componentes.
 */

/** Niveles del semáforo y las clases de Tailwind que les corresponden. */
export const NIVELES = {
  ok: { clasePildora: 'bg-ok-container text-ok', clasePunto: 'bg-ok-dot', claseTexto: 'text-ok' },
  warn: { clasePildora: 'bg-warn-container text-warn', clasePunto: 'bg-warn-dot', claseTexto: 'text-warn' },
  bad: { clasePildora: 'bg-bad-container text-bad', clasePunto: 'bg-bad-dot', claseTexto: 'text-bad' },
};

/**
 * Estado de la vía tal como lo calcula roadConditionService.js del backend
 * ('bueno' | 'regular' | 'malo'), con la etiqueta que se muestra al usuario.
 */
export const ESTADOS_VIA = {
  bueno: { nivel: 'ok', etiqueta: 'Vía en buen estado', corta: 'Buena', icono: 'check_circle' },
  regular: { nivel: 'warn', etiqueta: 'Tránsito regular / lastrada', corta: 'Regular', icono: 'warning' },
  malo: { nivel: 'bad', etiqueta: 'Vía crítica / destapada', corta: 'Crítica', icono: 'report' },
};

/** Devuelve la descripción visual del estado de una vía (nunca falla). */
export function describirEstadoVia(estado) {
  return ESTADOS_VIA[estado] || { nivel: 'warn', etiqueta: 'Estado no disponible', corta: 'N/D', icono: 'help' };
}

/**
 * Clasifica el índice de riesgo de deterioro (0-100) según los umbrales del
 * design system: bajo < 25, moderado < 50, alto >= 50.
 */
export function nivelDeRiesgo(riesgo) {
  if (riesgo === null || riesgo === undefined) return { nivel: 'warn', etiqueta: 'Sin datos' };
  if (riesgo < 25) return { nivel: 'ok', etiqueta: 'Riesgo bajo' };
  if (riesgo < 50) return { nivel: 'warn', etiqueta: 'Riesgo moderado' };
  return { nivel: 'bad', etiqueta: 'Riesgo alto' };
}

/** Clases del semáforo a partir de un nivel ('ok' | 'warn' | 'bad'). */
export function clasesDeNivel(nivel) {
  return NIVELES[nivel] || NIVELES.warn;
}
