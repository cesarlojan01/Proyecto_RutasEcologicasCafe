import React from 'react';
import Icono from '../ui/Icono';
import Pildora from '../ui/Pildora';
import Metrica from '../ui/Metrica';
import { Aviso } from '../ui/Estados';
import { describirEstadoVia, nivelDeRiesgo } from '../../utils/estados';
import {
  formatearAltitud,
  formatearCO2,
  formatearDuracion,
  formatearKm,
  formatearPuntaje,
} from '../../utils/formato';

/**
 * Tarjeta protagonista del panel: la ruta que el sistema recomienda, con la
 * matriz 2x2 de indicadores, el estado de la vía y el clima del trayecto.
 *
 * `motivo` explica por qué esta ruta está en pantalla (la eligió el algoritmo,
 * un criterio concreto, o un clic manual del usuario).
 *
 * `producto` es el descriptor del catálogo ({ nombre, icono, color }), no un
 * slug: el rótulo del riesgo nombra el producto real, sea cuál sea, sin que
 * este componente tenga que conocer la lista.
 */
export default function TarjetaRutaGanadora({ ruta, esRecomendada, motivo, producto }) {
  if (!ruta) return null;

  const via = describirEstadoVia(ruta.estadoCarretera);
  const riesgo = nivelDeRiesgo(ruta.riesgoDeterioro);
  const etiquetaCarga = (producto?.nombre || 'la carga').toLowerCase();

  return (
    <section className="relative overflow-hidden rounded-md bg-surface-container-low p-4 shadow-panel">
      {/* Filigrana decorativa */}
      <Icono
        nombre="eco"
        tamano={120}
        className="pointer-events-none absolute -bottom-4 -right-4 text-primary opacity-[0.06]"
      />

      <header className="relative mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1.5">
          <Icono nombre={esRecomendada ? 'verified' : 'my_location'} tamano={18} className="text-ok" />
          <h3 className="truncate text-headline-sm text-primary">{ruta.resumen}</h3>
        </div>
        <Pildora nivel="ok" conPunto={false}>
          Eco-Score {formatearPuntaje(ruta.puntajeEcologico)}
        </Pildora>
      </header>

      {motivo && (
        <p className="relative mb-3 flex items-center gap-1.5 text-label-sm font-semibold text-on-surface-variant">
          <Icono nombre="info" tamano={14} className="text-outline" />
          {motivo}
        </p>
      )}

      <div className="relative mb-3.5 grid grid-cols-2 gap-2.5">
        <Metrica
          rotulo="Distancia"
          valor={formatearKm(ruta.distanciaKm).replace(' km', '')}
          unidad="km"
          icono="straighten"
        />
        <Metrica
          rotulo="Tiempo"
          valor={formatearDuracion(ruta.duracionMin)}
          icono="schedule"
          nota={via.etiqueta}
          nivelNota={via.nivel}
        />
        <Metrica
          rotulo="Huella CO₂"
          valor={formatearCO2(ruta.emisionesCO2Kg).replace(' kg', '')}
          unidad="kg"
          icono="nature"
          nivelValor="ok"
        />
        <Metrica
          rotulo={`Riesgo de deterioro (${etiquetaCarga})`}
          valor={typeof ruta.riesgoDeterioro === 'number' ? ruta.riesgoDeterioro.toFixed(0) : '—'}
          unidad="/100"
          icono="vital_signs"
          nivelValor={riesgo.nivel}
          barra={ruta.riesgoDeterioro}
        />
      </div>

      <div className="relative flex flex-col gap-2">
        <FilaDato icono="add_road" etiqueta="Estado de la vía">
          <span className={`font-semibold ${via.nivel === 'ok' ? 'text-ok' : via.nivel === 'warn' ? 'text-warn' : 'text-bad'}`}>
            {via.corta}
          </span>
          {typeof ruta.factorRiesgoCarretera === 'number' && (
            <span className="text-outline"> · factor {ruta.factorRiesgoCarretera.toFixed(2)}</span>
          )}
        </FilaDato>

        <FilaDato icono="terrain" etiqueta="Altitud del trayecto">
          {formatearAltitud(ruta.altitudPromedio)}
          {typeof ruta.variacionAltitud === 'number' && (
            <span className="text-outline"> · desnivel {Math.round(ruta.variacionAltitud)} m</span>
          )}
        </FilaDato>

        {ruta.clima && (
          <FilaDato icono="rainy" etiqueta="Clima promedio">
            <span className="capitalize">{ruta.clima.descripcion}</span>
            <span className="text-outline">
              {' '}
              · {ruta.clima.temperatura}&nbsp;°C · {ruta.clima.humedad}% hum.
            </span>
          </FilaDato>
        )}

        {riesgo.nivel !== 'ok' && (
          <Aviso nivel={riesgo.nivel}>
            <strong>{riesgo.etiqueta}:</strong> conviene adelantar la salida o elegir una ruta con menos tiempo
            de viaje para que la carga no empiece a fermentarse en el trayecto.
          </Aviso>
        )}
      </div>
    </section>
  );
}

function FilaDato({ icono, etiqueta, children }) {
  return (
    <div className="flex items-center justify-between gap-2 rounded-md bg-surface-container-lowest px-2.5 py-2 text-label-sm">
      <span className="flex items-center gap-1.5 text-on-surface-variant">
        <Icono nombre={icono} tamano={16} className="text-outline" />
        {etiqueta}
      </span>
      <span className="truncate text-right text-primary">{children}</span>
    </div>
  );
}
