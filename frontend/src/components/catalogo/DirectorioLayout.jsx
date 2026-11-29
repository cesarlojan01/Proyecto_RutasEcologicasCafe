import React from 'react';
import Icono from '../ui/Icono';
import { Entrada } from '../ui/Campo';
import Metrica from '../ui/Metrica';

/**
 * Estructura compartida por las vistas de Fincas y de Plantas: encabezado con
 * indicadores, buscador, columna de tarjetas a la izquierda y mapa a la derecha
 * (en móvil se apilan).
 *
 * Solo maqueta: el contenido de cada columna lo deciden las vistas.
 */
export default function DirectorioLayout({
  titulo,
  descripcion,
  icono,
  acciones,
  indicadores = [],
  busqueda,
  onBuscar,
  placeholderBusqueda,
  listado,
  mapa,
}) {
  return (
    <div className="flex flex-col gap-space-lg">
      <header className="flex flex-wrap items-start justify-between gap-space-md">
        <div className="min-w-0">
          <h1 className="flex items-center gap-2 text-headline-lg text-primary">
            {icono && <Icono nombre={icono} tamano={26} />}
            {titulo}
          </h1>
          {descripcion && <p className="mt-1 max-w-2xl text-body-sm text-on-surface-variant">{descripcion}</p>}
        </div>
        {acciones && <div className="flex flex-shrink-0 items-center gap-space-sm">{acciones}</div>}
      </header>

      {indicadores.length > 0 && (
        <div className="grid grid-cols-2 gap-space-sm md:grid-cols-4">
          {indicadores.map((indicador) => (
            <Metrica key={indicador.rotulo} {...indicador} />
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 gap-space-lg xl:grid-cols-12">
        <section className="flex flex-col gap-space-md xl:col-span-5">
          <div className="relative">
            <Icono
              nombre="search"
              tamano={18}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-outline"
            />
            <Entrada
              value={busqueda}
              onChange={(e) => onBuscar(e.target.value)}
              placeholder={placeholderBusqueda}
              className="pl-10"
              aria-label={placeholderBusqueda}
            />
          </div>

          <div className="scroll-suave flex max-h-[62vh] flex-col gap-space-sm overflow-y-auto pr-1">{listado}</div>
        </section>

        <section className="xl:col-span-7">
          <div className="h-[380px] overflow-hidden rounded-md border border-outline-variant/50 shadow-panel xl:h-[62vh]">
            {mapa}
          </div>
        </section>
      </div>
    </div>
  );
}
