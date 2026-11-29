const express = require('express');
const router = express.Router();
const { listarProductos } = require('../services/productoService');

/**
 * Catálogo de productos que el sistema sabe evaluar.
 *
 * Es la única fuente de verdad para el <select> del frontend: antes esa lista
 * estaba escrita a mano en el código de React y había que editarla cada vez que
 * alguien añadía un perfil. Ahora sale de backend/src/data/productos/, así que
 * basta con crear el archivo del producto para que aparezca en la interfaz.
 *
 * El catálogo se carga y se valida una sola vez al arrancar (ver
 * services/productoService.js), por eso aquí no hace falta async ni caché.
 */

/**
 * GET /api/productos
 * → [{ slug, nombre, icono, descripcion }], ordenado por nombre.
 */
router.get('/', (req, res) => {
  res.json(listarProductos());
});

module.exports = router;
