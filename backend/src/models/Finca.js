const mongoose = require('mongoose');
const { existeProducto, slugsDisponibles } = require('../services/productoService');

const FincaSchema = new mongoose.Schema(
  {
    nombre: { type: String, required: true, trim: true },
    propietario: { type: String, trim: true },

    /**
     * Producto que produce la finca, como slug del catálogo
     * (backend/src/data/productos/). Se guarda el slug y no el perfil completo
     * a propósito: el perfil son parámetros de cálculo que pueden recalibrarse,
     * y la finca debe seguir apuntando al producto, no a una copia vieja de sus
     * umbrales. El snapshot con los valores del momento se guarda en el
     * historial de cada evaluación (ver models/RutaHistorial.js).
     *
     * Es opcional: las fincas registradas antes de esta función no lo tienen, y
     * marcarlo obligatorio las dejaría sin poder actualizarse. Sin valor, la
     * interfaz las muestra como "sin producto asignado".
     */
    productoSlug: {
      type: String,
      trim: true,
      lowercase: true,
      default: undefined,
      // El <select> manda "" cuando el usuario elige "sin asignar": se guarda
      // como ausente en vez de como cadena vacia, para que la consulta
      // { productoSlug: { $exists: false } } siga siendo fiable.
      set: (valor) => (valor === '' || valor === null ? undefined : valor),
      validate: {
        // El validador vive en el esquema (y no en la ruta) para que valga
        // igual en create y en update; la ruta PUT pasa runValidators: true.
        validator: (valor) => valor == null || valor === '' || existeProducto(valor),
        message: (props) =>
          `productoSlug "${props.value}" no existe en el catálogo. Disponibles: ${slugsDisponibles().join(', ')}`,
      },
    },

    ubicacion: {
      lat: { type: Number, required: true },
      lng: { type: Number, required: true },
      direccion: { type: String, trim: true },
    },
    altitud: { type: Number }, // msnm, se puede calcular con Google Elevation API
    produccionEstimadaKgDia: { type: Number, default: 0 },
    contacto: { type: String, trim: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Finca', FincaSchema);
