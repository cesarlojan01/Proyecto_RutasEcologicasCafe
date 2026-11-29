import React from 'react';
import Chip from '../ui/Chip';
import { Rotulo } from '../ui/Panel';
import { CRITERIOS } from '../../utils/criterios';
import { formatearCO2, formatearDuracion, formatearKm, formatearPuntaje } from '../../utils/formato';

/**
 * Chips para ver qué ruta gana en cada parámetro individual.
 *
 * No se vuelve a llamar a la API: los indicadores de todas las rutas ya están
 * en memoria, así que cada chip muestra de una el valor ganador.
 */
function valorGanador(criterioKey, ruta) {
  if (!ruta) return null;
  switch (criterioKey) {
    case 'ecologico':
      return formatearPuntaje(ruta.puntajeEcologico);
    case 'distancia':
      return formatearKm(ruta.distanciaKm);
    case 'tiempo':
      return formatearDuracion(ruta.duracionMin);
    case 'co2':
      return formatearCO2(ruta.emisionesCO2Kg);
    case 'riesgo':
      return `${ruta.riesgoDeterioro}/100`;
    default:
      return null;
  }
}

export default function SelectorCriterios({ rutasPorCriterio, criterioActivo, onSeleccionar }) {
  return (
    <div>
      <Rotulo className="mb-2">Elegir la ruta por un parámetro</Rotulo>
      <div className="sin-scrollbar flex items-center gap-1.5 overflow-x-auto pb-1">
        {CRITERIOS.map((criterio) => {
          const ganadora = rutasPorCriterio.get(criterio.key);
          const valor = valorGanador(criterio.key, ganadora);
          return (
            <Chip
              key={criterio.key}
              icono={criterio.icono}
              activo={criterioActivo === criterio.key}
              disabled={!ganadora}
              onClick={() => onSeleccionar(criterio.key)}
              title={criterio.etiqueta}
            >
              {criterio.corta}
              {valor && <span className="ml-1 font-normal opacity-80">({valor})</span>}
            </Chip>
          );
        })}
      </div>
    </div>
  );
}
