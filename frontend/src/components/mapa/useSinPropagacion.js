import { useCallback } from 'react';
import L from 'leaflet';

/**
 * Aísla un elemento que se dibuja ENCIMA del mapa (controles, leyenda, avisos).
 *
 * Leaflet escucha los clics en todo su contenedor, así que sin esto un clic en
 * un botón flotante también contaría como clic en el mapa y marcaría un punto
 * de origen o destino por error. Lo mismo con la rueda del ratón, que haría
 * zoom mientras se desplaza un panel.
 *
 * Se usa como ref: <div ref={useSinPropagacion()}>…</div>
 */
export default function useSinPropagacion() {
  return useCallback((elemento) => {
    if (!elemento) return;
    L.DomEvent.disableClickPropagation(elemento);
    L.DomEvent.disableScrollPropagation(elemento);
  }, []);
}
