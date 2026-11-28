module.exports = {
  slug: 'pitahaya',
  nombre: 'Pitahaya',
  icono: '🐉',
  descripcion: 'Fruta tropical fresca; requiere cuidado con la temperatura, la humedad y los golpes durante el transporte.',
  version: 1,

  // Parámetros iniciales de referencia para el modelo de transporte.
  // Conviene ajustarlos con datos técnicos de la variedad y condiciones locales.
  vidaUtilHoras: 24,
  densidadKgM3: 250,
  toleranciaFisica: 0.15,

  // Rango orientativo de transporte: evitar temperaturas demasiado bajas o altas.
  sensibilidadTermica: { optimaMin: 10, optimaMax: 12, criticaMin: 5, criticaMax: 30 },
  sensibilidadHumedad: { optimaMax: 90, criticaMax: 100 },
  lluviaCriticaMmH: 15,
  variacionAltitudCriticaM: 800,

  pesosDeterioro: {
    tiempo: 0.25,
    temperatura: 0.25,
    humedad: 0.15,
    lluvia: 0.05,
    carretera: 0.20,
    altitud: 0.10,
  },

  requiereRefrigeracion: true,
  fuentes: ['Parámetros iniciales de modelado; validar con ficha poscosecha de la variedad transportada.'],
  notas: 'Perfil inicial para pruebas del sistema. Los umbrales son orientativos y deben calibrarse con datos reales.',
};
