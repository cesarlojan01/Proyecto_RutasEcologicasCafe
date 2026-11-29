import axios from 'axios';
import { describirMotor, MOTOR_POR_DEFECTO } from '../utils/motores';

/**
 * Único punto de contacto con el backend. Cada función devuelve ya los datos
 * (r.data), así los componentes no manipulan respuestas de axios.
 */
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:4000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 60000, // la evaluación consulta OSRM, clima y altitud: puede tardar
});

/** Mensaje de error legible a partir de un fallo de axios. */
export function mensajeDeError(error, porDefecto = 'No se pudo completar la operación') {
  return error?.response?.data?.mensaje || error?.message || porDefecto;
}

/**
 * --- Catalogo de productos ---
 * Una entrada por archivo de backend/src/data/productos/:
 *   [{ slug, nombre, icono, descripcion }]
 * Es la fuente del <select> de producto y de los colores del mapa; el frontend
 * no mantiene ninguna lista propia.
 */
export const listarProductos = () => api.get('/productos').then((r) => r.data);

// --- Fincas ---
export const listarFincas = () => api.get('/fincas').then((r) => r.data);
export const crearFinca = (finca) => api.post('/fincas', finca).then((r) => r.data);
export const actualizarFinca = (id, finca) => api.put(`/fincas/${id}`, finca).then((r) => r.data);
export const eliminarFinca = (id) => api.delete(`/fincas/${id}`).then((r) => r.data);

// --- Plantas de procesamiento ---
export const listarPlantas = () => api.get('/plantas').then((r) => r.data);
export const crearPlanta = (planta) => api.post('/plantas', planta).then((r) => r.data);
export const actualizarPlanta = (id, planta) => api.put(`/plantas/${id}`, planta).then((r) => r.data);
export const eliminarPlanta = (id) => api.delete(`/plantas/${id}`).then((r) => r.data);

/**
 * --- Evaluación de rutas ---
 *
 * `opciones.motor` elige qué motor del backend resuelve el trayecto:
 *   'dijkstra' → /api/dijkstra/...  (grafo propio; acepta criterio y cola)
 *   'osrm'     → /api/rutas/...     (alternativas de OSRM puntuadas)
 * Ver utils/motores.js. Los dos devuelven { rutasEvaluadas, rutaRecomendada,
 * top3, producto }; solo Dijkstra añade el campo `dijkstra` con las métricas
 * del algoritmo.
 *
 * El producto viaja como `productoSlug`: es el nombre que leen los dos
 * controladores del backend (ver routes/rutas.routes.js). Si se omite, el
 * backend usa "cafe"; si el slug no existe en data/productos/, responde 400.
 */
function cuerpoDeEvaluacion(base, { motor = MOTOR_POR_DEFECTO, criterio, cola }) {
  const { aceptaOpciones } = describirMotor(motor);
  // criterio y cola solo existen en el endpoint de Dijkstra: enviarlos al otro
  // no haría nada, así que se omiten para que la petición refleje el motor real.
  return aceptaOpciones ? { ...base, criterio, cola } : base;
}

export const evaluarRutas = (origen, destino, productoSlug = 'cafe', opciones = {}) => {
  const { ruta } = describirMotor(opciones.motor ?? MOTOR_POR_DEFECTO);
  return api
    .post(`${ruta}/evaluar`, cuerpoDeEvaluacion({ origen, destino, productoSlug }, opciones))
    .then((r) => r.data);
};

export const evaluarRutasPorIds = (fincaId, plantaId, productoSlug = 'cafe', opciones = {}) => {
  const { ruta } = describirMotor(opciones.motor ?? MOTOR_POR_DEFECTO);
  return api
    .post(`${ruta}/evaluar-por-ids`, cuerpoDeEvaluacion({ fincaId, plantaId, productoSlug }, opciones))
    .then((r) => r.data);
};

// --- Historial ---
export const obtenerHistorial = () => api.get('/rutas/historial').then((r) => r.data);

/**
 * --- Ordenamiento multicriterio (MergeSort / QuickSort del backend) ---
 * Devuelve { conjunto, criterios, total, metricas, datos }, donde `metricas`
 * trae el tiempo y las comparaciones de cada algoritmo ejecutado.
 *
 * @param {'fincas'|'plantas'|'historial'} conjunto
 * @param {string} criterios  "riesgoDeterioro:asc,emisionesCO2Kg:asc"
 * @param {'merge'|'quick'|'comparar'} algoritmo
 */
export const ordenarRegistros = (conjunto, criterios, algoritmo = 'comparar', limite = 200) =>
  api
    .get(`/ordenamiento/${conjunto}`, { params: { criterios, algoritmo, limite } })
    .then((r) => r.data);

export const camposOrdenables = () => api.get('/ordenamiento/campos').then((r) => r.data);

export const verificarSalud = () => api.get('/health').then((r) => r.data);

export default api;
