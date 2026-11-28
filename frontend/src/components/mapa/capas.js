/**
 * Capas base del mapa. Todas son gratuitas y sin API key, igual que el resto de
 * los servicios del proyecto (OSRM, Open-Elevation).
 */
export const CAPAS = [
  {
    key: 'mapa',
    etiqueta: 'Mapa',
    icono: 'map',
    url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    atribucion: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    maxZoom: 19,
  },
  {
    key: 'topografico',
    etiqueta: 'Topográfico',
    icono: 'terrain',
    url: 'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png',
    atribucion:
      'Mapa: &copy; <a href="https://opentopomap.org">OpenTopoMap</a> (CC-BY-SA) · Datos: &copy; OpenStreetMap',
    maxZoom: 17,
  },
  {
    key: 'satelite',
    etiqueta: 'Satélite',
    icono: 'satellite_alt',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    atribucion: 'Imágenes &copy; Esri, Maxar, Earthstar Geographics',
    maxZoom: 18,
  },
];

export const CAPA_POR_DEFECTO = CAPAS[0];

export function obtenerCapa(key) {
  return CAPAS.find((capa) => capa.key === key) || CAPA_POR_DEFECTO;
}
