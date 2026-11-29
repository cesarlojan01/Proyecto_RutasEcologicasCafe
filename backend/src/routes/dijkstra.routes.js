const express = require('express');
const router = express.Router();
const { evaluarRutasConDijkstra, CRITERIOS } = require('../services/dijkstraService');
const { cargarPerfil } = require('../services/productoService');
const RutaHistorial = require('../models/RutaHistorial');
const Finca = require('../models/Finca');
const Planta = require('../models/Planta');

/**
 * Rutas con Dijkstra. Reciben el mismo cuerpo y devuelven el mismo formato que
 * /api/rutas/evaluar y /api/rutas/evaluar-por-ids, así el frontend solo cambia la URL.
 *
 * Campos opcionales extra en el cuerpo:
 *   criterio: 'ecologico' (por defecto) | 'distancia' | 'tiempo' | 'co2'
 *   cola:     'heap' (por defecto) | 'arreglo'   (solo para comparar tiempos)
 *
 * La respuesta agrega el campo "dijkstra" con las métricas del algoritmo.
 */

function validarOpciones(body) {
  const { criterio, cola } = body;
  if (criterio && !CRITERIOS.includes(criterio)) {
    return `criterio no válido. Use: ${CRITERIOS.join(', ')}`;
  }
  if (cola && cola !== 'heap' && cola !== 'arreglo') {
    return 'cola no válida. Use: heap o arreglo';
  }
  return null;
}

/**
 * Guarda la evaluación en el historial, igual que /api/rutas. Si la BD falla, solo avisa.
 *
 * Se comprueba el estado de la conexión ANTES de create(): sin conexión, Mongoose encola
 * la operación y la rechaza recién a los 10 s (bufferTimeoutMS).
 */
async function guardarHistorial({ finca, planta, origen, destino, resultado }) {
  if (RutaHistorial.db.readyState !== 1) {
    console.warn('Histórico no guardado: BD no conectada.');
    return;
  }
  try {
    await RutaHistorial.create({
      finca: finca || undefined,
      planta: planta || undefined,
      // Snapshot del producto, mismo formato que /api/rutas (ver models/RutaHistorial.js).
      producto: {
        slug: resultado.producto.slug,
        nombre: resultado.producto.nombre,
        version: resultado.producto.version,
      },
      origen,
      destino,
      rutasEvaluadas: resultado.rutasEvaluadas.map((r) => ({
        resumen: r.resumen,
        distanciaKm: r.distanciaKm,
        duracionMin: r.duracionMin,
        altitudPromedio: r.altitudPromedio,
        clima: r.clima,
        estadoCarretera: r.estadoCarretera,
        riesgoDeterioro: r.riesgoDeterioro,
        emisionesCO2Kg: r.emisionesCO2Kg,
        puntajeEcologico: r.puntajeEcologico,
      })),
      rutaSeleccionada: {
        resumen: resultado.rutaRecomendada.resumen,
        puntajeEcologico: resultado.rutaRecomendada.puntajeEcologico,
      },
    });
  } catch (dbError) {
    console.warn('No se pudo guardar el histórico de la ruta (BD no disponible):', dbError.message);
  }
}

/**
 * POST /api/dijkstra/evaluar
 * Body: { origen: {lat,lng}, destino: {lat,lng}, fincaId?, plantaId?, productoSlug?, criterio?, cola? }
 */
router.post('/evaluar', async (req, res, next) => {
  try {
    const { origen, destino, fincaId, plantaId, productoSlug, producto, criterio, cola } = req.body;

    if (!origen?.lat || !origen?.lng || !destino?.lat || !destino?.lng) {
      return res.status(400).json({ error: true, mensaje: 'Se requieren origen y destino con lat y lng' });
    }
    const errorOpciones = validarOpciones(req.body);
    if (errorOpciones) return res.status(400).json({ error: true, mensaje: errorOpciones });

    // `producto` es el nombre que usaba el contrato anterior; se acepta como alias
    // para no romper a quien ya llamaba a este endpoint. Lanza 400 si el slug no existe.
    const perfil = cargarPerfil(productoSlug ?? producto);

    const resultado = await evaluarRutasConDijkstra(origen, destino, perfil, { criterio, cola });
    await guardarHistorial({ finca: fincaId, planta: plantaId, origen, destino, resultado });
    res.json(resultado);
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/dijkstra/evaluar-por-ids
 * Body: { fincaId, plantaId, productoSlug?, criterio?, cola? }
 */
router.post('/evaluar-por-ids', async (req, res, next) => {
  try {
    const { fincaId, plantaId, productoSlug, producto, criterio, cola } = req.body;
    if (!fincaId || !plantaId) {
      return res.status(400).json({ error: true, mensaje: 'fincaId y plantaId son obligatorios' });
    }
    const errorOpciones = validarOpciones(req.body);
    if (errorOpciones) return res.status(400).json({ error: true, mensaje: errorOpciones });

    // Antes de consultar la BD: un slug inválido no debe costar dos consultas.
    const perfil = cargarPerfil(productoSlug ?? producto);

    const [finca, planta] = await Promise.all([Finca.findById(fincaId), Planta.findById(plantaId)]);
    if (!finca) return res.status(404).json({ error: true, mensaje: 'Finca no encontrada' });
    if (!planta) return res.status(404).json({ error: true, mensaje: 'Planta no encontrada' });

    const resultado = await evaluarRutasConDijkstra(finca.ubicacion, planta.ubicacion, perfil, { criterio, cola });
    await guardarHistorial({
      finca: finca._id,
      planta: planta._id,
      origen: finca.ubicacion,
      destino: planta.ubicacion,
      resultado,
    });
    res.json(resultado);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
