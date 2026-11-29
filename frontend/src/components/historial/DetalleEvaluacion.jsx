import React from 'react';
import Icono from '../ui/Icono';
import Pildora from '../ui/Pildora';
import Metrica from '../ui/Metrica';
import Panel from '../ui/Panel';
import { EstadoVacio } from '../ui/Estados';
import { describirEstadoVia, nivelDeRiesgo } from '../../utils/estados';
import {
  formatearAltitud,
  formatearCO2,
  formatearDuracion,
  formatearFecha,
  formatearKm,
  formatearPuntaje,
} from '../../utils/formato';

/**
 * Panel lateral con el desglose de la ruta seleccionada en la tabla:
 * trayecto, indicadores y los factores que componen su puntaje.
 */
export default function DetalleEvaluacion({ registro }) {
  if (!registro) {
    return (
      <EstadoVacio
        icono="ads_click"
        titulo="Selecciona una fila"
        descripcion="Al elegir una ruta del historial verás aquí su desglose completo."
      />
    );
  }

  const via = describirEstadoVia(registro.estadoCarretera);
  const riesgo = nivelDeRiesgo(registro.riesgoDeterioro);

  return (
    <Panel className="flex flex-col gap-space-md p-space-md">
      <header>
        <span className="text-label-sm uppercase tracking-wider text-outline">
          {formatearFecha(registro.fecha)}
        </span>
        <h3 className="mt-0.5 text-headline-sm text-primary">{registro.resumen}</h3>
        <p className="mt-1 flex items-center gap-1.5 text-body-sm text-on-surface-variant">
          <Icono nombre="agriculture" tamano={14} className="text-outline" />
          <span className="truncate">{registro.finca}</span>
          <Icono nombre="arrow_forward" tamano={14} className="text-outline" />
          <Icono nombre="factory" tamano={14} className="text-outline" />
          <span className="truncate">{registro.planta}</span>
        </p>
      </header>

      <div className="grid grid-cols-2 gap-space-sm">
        <Metrica rotulo="Distancia" valor={formatearKm(registro.distanciaKm).replace(' km', '')} unidad="km" icono="straighten" />
        <Metrica rotulo="Duración" valor={formatearDuracion(registro.duracionMin)} icono="schedule" />
        <Metrica
          rotulo="CO₂ emitido"
          valor={formatearCO2(registro.emisionesCO2Kg).replace(' kg', '')}
          unidad="kg"
          icono="nature"
          nivelValor="ok"
        />
        <Metrica
          rotulo="Riesgo de deterioro"
          valor={typeof registro.riesgoDeterioro === 'number' ? registro.riesgoDeterioro.toFixed(0) : '—'}
          unidad="/100"
          icono="vital_signs"
          nivelValor={riesgo.nivel}
          barra={registro.riesgoDeterioro}
          nota={riesgo.etiqueta}
          nivelNota={riesgo.nivel}
        />
      </div>

      <dl className="flex flex-col gap-1.5 text-body-sm">
        <Fila etiqueta="Puntaje ecológico">
          <strong className="text-primary">{formatearPuntaje(registro.puntajeEcologico)}</strong>
          <span className="text-outline"> (menor = mejor)</span>
        </Fila>
        <Fila etiqueta="Estado de la vía">
          <Pildora nivel={via.nivel}>{via.corta}</Pildora>
        </Fila>
        <Fila etiqueta="Altitud promedio">{formatearAltitud(registro.altitudPromedio)}</Fila>
        {registro.clima && (
          <>
            <Fila etiqueta="Clima del trayecto">
              <span className="capitalize">{registro.clima.descripcion || '—'}</span>
            </Fila>
            <Fila etiqueta="Temperatura / humedad">
              {registro.clima.temperatura ?? '—'} °C · {registro.clima.humedad ?? '—'} %
            </Fila>
            {typeof registro.clima.lluviaMm === 'number' && (
              <Fila etiqueta="Lluvia">{registro.clima.lluviaMm} mm/h</Fila>
            )}
          </>
        )}
      </dl>
    </Panel>
  );
}

function Fila({ etiqueta, children }) {
  return (
    <div className="flex items-center justify-between gap-space-sm border-b border-outline-variant/30 pb-1.5 last:border-0">
      <dt className="text-outline">{etiqueta}</dt>
      <dd className="numero-tabular text-right text-on-surface">{children}</dd>
    </div>
  );
}
