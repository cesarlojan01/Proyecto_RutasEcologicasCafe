import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MapContainer, TileLayer, Marker, Polyline, Tooltip, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { decodificarPolyline } from '../../utils/polyline';
import { obtenerColorRuta } from '../../utils/routeColors';
import {
  ICONO_DESTINO,
  ICONO_ORIGEN,
  ICONO_PLANTA_REFERENCIA,
  ICONO_REFERENCIA,
  obtenerIconoFinca,
} from './iconos';
import { CAPA_POR_DEFECTO, obtenerCapa } from './capas';
import ControlesMapa from './ControlesMapa';
import LeyendaMapa from './LeyendaMapa';
import Icono from '../ui/Icono';

/** Centro inicial: provincia de Loja (Ecuador), el ámbito de los diseños. */
const CENTRO_DEFECTO = [-3.9931, -79.2042];

/**
 * Elige el marcador de un punto del catálogo.
 *
 * Una finca con producto asignado usa el color de ese producto; sin producto
 * (las registradas antes de que existiera el campo) cae al marcador verde
 * genérico, que es justo la señal de que falta completar la ficha.
 */
function iconoDeReferencia(punto) {
  if (punto.tipo !== 'finca') return ICONO_PLANTA_REFERENCIA;
  if (!punto.producto?.conocido) return ICONO_REFERENCIA;
  return obtenerIconoFinca({ color: punto.producto.color, emoji: punto.producto.icono });
}

/**
 * Redibuja el mapa cuando su contenedor cambia de tamaño.
 *
 * Leaflet solo vigila el resize de la VENTANA, no el de su contenedor. Al
 * colapsar el menú lateral el mapa se ensancha sin que la ventana cambie, y sin
 * esto quedarían franjas grises donde no hay teselas cargadas.
 */
function AjustarAlContenedor() {
  const map = useMap();

  useEffect(() => {
    if (typeof ResizeObserver === 'undefined') return undefined;

    let pendiente = null;
    const observador = new ResizeObserver(() => {
      // La transición del menú dura 200 ms y dispara muchos pasos: se agrupan
      // en un solo invalidateSize por fotograma.
      if (pendiente) window.cancelAnimationFrame(pendiente);
      pendiente = window.requestAnimationFrame(() => map.invalidateSize({ animate: false }));
    });

    observador.observe(map.getContainer());
    return () => {
      if (pendiente) window.cancelAnimationFrame(pendiente);
      observador.disconnect();
    };
  }, [map]);

  return null;
}

/** Captura los clics sobre el lienzo y los reporta como coordenadas. */
function CapturadorDeClics({ onClic }) {
  useMapEvents({
    click(e) {
      onClic({ lat: e.latlng.lat, lng: e.latlng.lng });
    },
  });
  return null;
}

/**
 * Encaja la vista en lo que haya que mostrar: las rutas dibujadas si existen,
 * o los puntos de origen/destino. Expone `onListo` para que el botón de
 * recentrado del padre pueda reutilizar el mismo cálculo.
 */
function AjustarVista({ limites, onRecentrarRef }) {
  const map = useMap();

  const encajar = useCallback(() => {
    if (!limites || limites.length === 0) return;
    if (limites.length === 1) {
      map.setView(limites[0], 13);
      return;
    }
    map.fitBounds(L.latLngBounds(limites), { padding: [48, 48] });
  }, [limites, map]);

  useEffect(() => {
    encajar();
  }, [encajar]);

  useEffect(() => {
    if (onRecentrarRef) onRecentrarRef.current = encajar;
  }, [encajar, onRecentrarRef]);

  return null;
}

/**
 * Mapa interactivo de la aplicación (OpenStreetMap + Leaflet, sin API key).
 *
 * - Primer clic define el ORIGEN (finca), el segundo el DESTINO (planta) y el
 *   tercero reinicia la selección. Esa lógica vive en useEvaluacionRutas.
 * - Dibuja todas las rutas evaluadas: la recomendada en terracota y más gruesa,
 *   las alternativas punteadas en gris; cualquiera es clicable.
 * - Las fincas registradas se pintan con el color y el emoji de su producto
 *   (`punto.producto`, que viene del catálogo del backend).
 * - Reemplaza el lienzo SVG estático de los diseños por el mapa real.
 */
export default function MapaRutas({
  origen,
  destino,
  rutas = [],
  rutaRecomendadaId = null,
  rutaSeleccionadaId = null,
  puntosReferencia = [],
  productosLeyenda = [],
  onClicMapa,
  onSeleccionarRuta,
  className = '',
}) {
  const [capaActiva, setCapaActiva] = useState(CAPA_POR_DEFECTO.key);
  const recentrarRef = useRef(null);
  const capa = obtenerCapa(capaActiva);

  /** Decodifica la polyline de cada ruta y le asigna color y grosor. */
  const rutasDibujables = useMemo(
    () =>
      rutas.map((ruta, index) => {
        const esRecomendada = ruta.id === rutaRecomendadaId;
        return {
          id: ruta.id,
          resumen: ruta.resumen,
          esRecomendada,
          color: obtenerColorRuta(index, esRecomendada),
          puntos: decodificarPolyline(ruta.polyline).map((p) => [p.lat, p.lng]),
        };
      }),
    [rutas, rutaRecomendadaId]
  );

  /** La ruta seleccionada y la recomendada se pintan al final para que queden encima. */
  const ordenDeDibujo = useMemo(
    () =>
      [...rutasDibujables].sort((a, b) => {
        const peso = (r) => (r.id === rutaSeleccionadaId ? 2 : r.esRecomendada ? 1 : 0);
        return peso(a) - peso(b);
      }),
    [rutasDibujables, rutaSeleccionadaId]
  );

  /** Puntos que debe abarcar la vista. */
  const limites = useMemo(() => {
    const deRutas = rutasDibujables.flatMap((r) => r.puntos);
    if (deRutas.length > 0) return deRutas;
    const puntos = [];
    if (origen) puntos.push([origen.lat, origen.lng]);
    if (destino) puntos.push([destino.lat, destino.lng]);
    return puntos;
  }, [rutasDibujables, origen, destino]);

  const hayRutasSinTrazado = rutas.length > 0 && rutasDibujables.every((r) => r.puntos.length === 0);

  return (
    <div className={`relative overflow-hidden ${className}`}>
      <MapContainer
        center={origen ? [origen.lat, origen.lng] : CENTRO_DEFECTO}
        zoom={9}
        scrollWheelZoom
        zoomControl={false}
        className="h-full w-full"
      >
        <TileLayer url={capa.url} attribution={capa.atribucion} maxZoom={capa.maxZoom} />

        {onClicMapa && <CapturadorDeClics onClic={onClicMapa} />}
        <AjustarAlContenedor />
        <AjustarVista limites={limites} onRecentrarRef={recentrarRef} />
        <ControlesMapa
          capaActiva={capaActiva}
          onCambiarCapa={setCapaActiva}
          onRecentrar={() => recentrarRef.current?.()}
        />

        {/* Fincas y plantas registradas, como referencia de contexto.
            Las fincas llevan el color/emoji de su producto; las plantas, que
            reciben varios productos, mantienen el marcador neutro. */}
        {puntosReferencia.map((punto) => (
          <Marker
            key={punto.id}
            position={[punto.lat, punto.lng]}
            icon={iconoDeReferencia(punto)}
            zIndexOffset={punto.tipo === 'finca' ? 100 : 0}
          >
            <Tooltip direction="top">
              <span className="font-semibold">{punto.nombre}</span>
              {punto.tipo === 'finca' && punto.producto && (
                <>
                  <br />
                  {punto.producto.icono} {punto.producto.nombre}
                </>
              )}
            </Tooltip>
          </Marker>
        ))}

        {origen && (
          <Marker position={[origen.lat, origen.lng]} icon={ICONO_ORIGEN}>
            <Tooltip direction="top">Origen (finca)</Tooltip>
          </Marker>
        )}
        {destino && (
          <Marker position={[destino.lat, destino.lng]} icon={ICONO_DESTINO}>
            <Tooltip direction="top">Destino (planta)</Tooltip>
          </Marker>
        )}

        {ordenDeDibujo.map((ruta) => {
          if (ruta.puntos.length === 0) return null;
          const seleccionada = ruta.id === rutaSeleccionadaId;
          return (
            <Polyline
              key={ruta.id}
              positions={ruta.puntos}
              pathOptions={{
                color: ruta.color,
                weight: ruta.esRecomendada ? 7 : seleccionada ? 6 : 4,
                opacity: seleccionada || ruta.esRecomendada ? 0.95 : 0.6,
                dashArray: ruta.esRecomendada ? null : '8 7',
                lineCap: 'round',
              }}
              eventHandlers={{
                click: (e) => {
                  L.DomEvent.stopPropagation(e);
                  onSeleccionarRuta?.(ruta.id);
                },
              }}
            >
              <Tooltip sticky>{ruta.resumen}</Tooltip>
            </Polyline>
          );
        })}

        <LeyendaMapa productos={productosLeyenda} />
      </MapContainer>

      {/* Ayuda inicial: aparece solo mientras falte marcar origen o destino */}
      {onClicMapa && (!origen || !destino) && (
        <div className="pointer-events-none absolute left-1/2 top-4 z-[500] -translate-x-1/2">
          <span className="flex items-center gap-2 rounded-full bg-primary-container/95 px-3.5 py-2 text-label-md text-on-primary shadow-flotante backdrop-blur-md">
            <Icono nombre="touch_app" tamano={16} />
            {!origen ? 'Haz clic para marcar la finca de origen' : 'Ahora marca la planta de destino'}
          </span>
        </div>
      )}

      {/* Aviso de modo simulado: el backend devolvió rutas sin geometría */}
      {hayRutasSinTrazado && (
        <div className="pointer-events-none absolute bottom-4 left-4 z-[500] max-w-sm">
          <span className="flex items-start gap-2 rounded-md bg-warn-container/95 px-3 py-2 text-label-sm text-warn shadow-panel backdrop-blur-md">
            <Icono nombre="cloud_off" tamano={16} className="mt-0.5 flex-shrink-0" />
            Las rutas se calcularon en modo simulado (OSRM no respondió), por eso no tienen trazado
            sobre el mapa. Los indicadores siguen siendo válidos como estimación.
          </span>
        </div>
      )}
    </div>
  );
}
