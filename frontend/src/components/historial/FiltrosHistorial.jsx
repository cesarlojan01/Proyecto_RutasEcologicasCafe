import React from 'react';
import Icono from '../ui/Icono';
import Campo, { Entrada, Seleccion } from '../ui/Campo';

/**
 * Filtros del historial. Se aplican en el cliente sobre los registros que ya
 * devolvió (y ordenó) el backend, así cambiar un filtro no dispara otra
 * consulta ni vuelve a ejecutar el algoritmo de ordenamiento.
 */
export default function FiltrosHistorial({ filtros, onCambiar, opciones }) {
  const actualizar = (campo) => (e) => onCambiar({ ...filtros, [campo]: e.target.value });

  return (
    <div className="grid grid-cols-1 gap-space-sm sm:grid-cols-2 lg:grid-cols-3">
      <Campo etiqueta="Finca de origen">
        <Seleccion value={filtros.finca} onChange={actualizar('finca')}>
          <option value="">Todas las fincas</option>
          {opciones.fincas.map((nombre) => (
            <option key={nombre} value={nombre}>
              {nombre}
            </option>
          ))}
        </Seleccion>
      </Campo>

      <Campo etiqueta="Planta de destino">
        <Seleccion value={filtros.planta} onChange={actualizar('planta')}>
          <option value="">Todas las plantas</option>
          {opciones.plantas.map((nombre) => (
            <option key={nombre} value={nombre}>
              {nombre}
            </option>
          ))}
        </Seleccion>
      </Campo>

      <Campo etiqueta="Búsqueda rápida">
        <div className="relative">
          <Icono
            nombre="search"
            tamano={18}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-outline"
          />
          <Entrada
            value={filtros.busqueda}
            onChange={actualizar('busqueda')}
            placeholder="Nombre de vía, finca o planta…"
            className="pl-10"
          />
        </div>
      </Campo>
    </div>
  );
}
