/**
 * Temas visuales por producto.
 * El backend solo envía datos; los colores y el branding viven en el frontend.
 */
export const TEMAS = {
  cafe: {
    nombre: 'Pulpa de Café',
    kicker: '☕ Logística cafetera',
    titulo: 'Ruta Ecológica para Transporte de Pulpa de Café',
    descripcion: 'Calcula la ruta más ecológica para transportar pulpa de café, considerando clima, altitud, estado de la vía, emisiones de CO₂ y riesgo de deterioro.',
    icono: '☕',
    colores: {
      '--cafe-950': '#2a1810',
      '--cafe-900': '#3b2418',
      '--cafe-800': '#4b2e1e',
      '--cafe-700': '#5b3a29',
      '--cafe-600': '#7a4f36',
      '--cafe-500': '#8a5a3c',
      '--cafe-caramelo': '#c9822e',
      '--cafe-caramelo-claro': '#e0a458',
      '--crema-100': '#fff8ec',
      '--crema-200': '#f7ecd9',
      '--crema-300': '#efe0c4',
    },
  },
  banano: {
    nombre: 'Banano',
    kicker: '🍌 Logística bananera',
    titulo: 'Ruta Ecológica para Transporte de Banano',
    descripcion: 'Calcula la ruta más ecológica para transportar banano, considerando clima, altitud, estado de la vía, emisiones de CO₂ (incluyendo refrigeración) y riesgo de deterioro.',
    icono: '🍌',
    colores: {
      // Tonos amarillos/verdes característicos del banano
      '--cafe-950': '#1a2e1a',
      '--cafe-900': '#2d4a2d',
      '--cafe-800': '#3d5c3d',
      '--cafe-700': '#4d6d4d',
      '--cafe-600': '#6b8e23',
      '--cafe-500': '#8aad3d',
      '--cafe-caramelo': '#f4c430', // amarillo banano
      '--cafe-caramelo-claro': '#ffd966',
      '--crema-100': '#fffef0',
      '--crema-200': '#fdfbe5',
      '--crema-300': '#f5f0d0',
    },
  },
};

export const getTema = (slug) => TEMAS[slug] || TEMAS.cafe;