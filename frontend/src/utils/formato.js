/**
 * Formateo de los valores numéricos que llegan de la API.
 * Centralizado para que todas las vistas muestren las mismas unidades y
 * decimales (y para que ningún componente reviente si un campo viene null).
 */

const SIN_DATO = '—';

export function formatearKm(km) {
  return typeof km === 'number' ? `${km.toFixed(1)} km` : SIN_DATO;
}

/** 95 min → "1 h 35 min"; 42 min → "42 min". */
export function formatearDuracion(minutos) {
  if (typeof minutos !== 'number') return SIN_DATO;
  const total = Math.round(minutos);
  if (total < 60) return `${total} min`;
  const horas = Math.floor(total / 60);
  const resto = total % 60;
  return resto === 0 ? `${horas} h` : `${horas} h ${resto} min`;
}

export function formatearCO2(kg) {
  return typeof kg === 'number' ? `${kg.toFixed(1)} kg` : SIN_DATO;
}

export function formatearAltitud(metros) {
  return typeof metros === 'number' ? `${Math.round(metros).toLocaleString('es-EC')} msnm` : SIN_DATO;
}

export function formatearRiesgo(riesgo) {
  return typeof riesgo === 'number' ? `${riesgo.toFixed(0)}%` : SIN_DATO;
}

export function formatearPuntaje(puntaje) {
  return typeof puntaje === 'number' ? puntaje.toFixed(1) : SIN_DATO;
}

export function formatearCoordenada(punto) {
  if (!punto || typeof punto.lat !== 'number' || typeof punto.lng !== 'number') return SIN_DATO;
  return `${punto.lat.toFixed(5)}, ${punto.lng.toFixed(5)}`;
}

export function formatearFecha(valor) {
  if (!valor) return SIN_DATO;
  const fecha = new Date(valor);
  if (Number.isNaN(fecha.getTime())) return SIN_DATO;
  return fecha.toLocaleString('es-EC', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatearMilisegundos(ms) {
  return typeof ms === 'number' ? `${ms.toFixed(ms < 10 ? 2 : 1)} ms` : SIN_DATO;
}

export function formatearEntero(n) {
  return typeof n === 'number' ? n.toLocaleString('es-EC') : SIN_DATO;
}
