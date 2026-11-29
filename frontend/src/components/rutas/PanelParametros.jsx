import React, { useState } from 'react';
import Campo, { Seleccion } from '../ui/Campo';
import Boton from '../ui/Boton';
import Icono from '../ui/Icono';
import { Rotulo } from '../ui/Panel';
import { MensajeError } from '../ui/Estados';
import FormularioCoordenadas from '../mapa/FormularioCoordenadas';
import { formatearCoordenada } from '../../utils/formato';
import { MOTORES } from '../../utils/motores';

/**
 * Parámetros del viaje: qué se transporta y entre qué dos puntos.
 *
 * Hay dos maneras de fijar el trayecto, igual que en la versión anterior de la
 * app, pero ahora como un conmutador en vez de dos tarjetas separadas:
 *   - "En el mapa": clic en el lienzo o coordenadas escritas a mano.
 *   - "Registradas": una finca y una planta ya guardadas en la base de datos.
 */

const MODOS = [
  { key: 'mapa', etiqueta: 'En el mapa', icono: 'touch_app' },
  { key: 'registros', etiqueta: 'Registradas', icono: 'inventory_2' },
];

export default function PanelParametros({
  producto,
  onCambiarProducto,
  productos,
  motor,
  onCambiarMotor,
  origen,
  destino,
  onDefinirPuntos,
  onLimpiar,
  fincas,
  plantas,
  cargando,
  error,
  onEvaluarPorCoordenadas,
  onEvaluarPorRegistros,
}) {
  const [modo, setModo] = useState('mapa');
  const [fincaId, setFincaId] = useState('');
  const [plantaId, setPlantaId] = useState('');

  // La descripcion sale del perfil del backend, asi el selector explica que
  // implica cada producto sin que el frontend repita esos datos.
  const descripcionProducto = productos.describir(producto).descripcion;

  const evaluar = () => {
    if (modo === 'mapa') {
      onEvaluarPorCoordenadas();
      return;
    }
    const finca = fincas.find((f) => f._id === fincaId);
    const planta = plantas.find((p) => p._id === plantaId);
    onEvaluarPorRegistros(fincaId, plantaId, {
      origen: finca?.ubicacion,
      destino: planta?.ubicacion,
    });
  };

  const listoParaEvaluar = modo === 'mapa' ? Boolean(origen && destino) : Boolean(fincaId && plantaId);

  return (
    <div className="flex flex-col gap-space-md">
      <Campo
        etiqueta="Carga agrícola a transportar"
        ayuda={
          productos.cargando
            ? 'Cargando el catálogo…'
            : descripcionProducto || 'Define los umbrales con los que se calcula el riesgo de deterioro.'
        }
      >
        <Seleccion
          value={producto}
          onChange={(e) => onCambiarProducto(e.target.value)}
          disabled={productos.cargando || productos.items.length === 0}
        >
          {productos.items.length === 0 && (
            <option value="">{productos.cargando ? 'Cargando…' : 'Sin catálogo disponible'}</option>
          )}
          {productos.items.map((p) => (
            <option key={p.slug} value={p.slug}>
              {p.icono ? `${p.icono}  ` : ''}
              {p.nombre}
            </option>
          ))}
        </Seleccion>
      </Campo>

      <MensajeError texto={productos.error} onReintentar={productos.recargar} />

      <div>
        <Rotulo className="mb-space-xs">Motor de cálculo de la ruta</Rotulo>
        <div className="grid grid-cols-2 gap-space-sm">
          {MOTORES.map((m) => {
            const activo = m.key === motor;
            return (
              <button
                key={m.key}
                type="button"
                aria-pressed={activo}
                onClick={() => onCambiarMotor(m.key)}
                className={`flex flex-col gap-1 rounded-md border p-2.5 text-left transition-all
                  ${
                    activo
                      ? 'border-primary bg-primary-container text-on-primary shadow-panel'
                      : 'border-outline-variant bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container'
                  }`}
              >
                <span className="flex items-center gap-1.5 text-label-lg font-semibold">
                  <Icono nombre={m.icono} tamano={16} />
                  {m.etiqueta}
                </span>
                <span className={`text-label-sm leading-snug ${activo ? 'text-on-primary/80' : 'text-outline'}`}>
                  {m.resumen}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <Rotulo className="mb-space-xs">Cómo fijar el trayecto</Rotulo>
        <div className="flex rounded-md bg-surface-container p-0.5">
          {MODOS.map((m) => (
            <button
              key={m.key}
              type="button"
              aria-pressed={modo === m.key}
              onClick={() => setModo(m.key)}
              className={`flex flex-1 items-center justify-center gap-1.5 rounded px-2 py-1.5 text-label-sm transition-colors
                ${
                  modo === m.key
                    ? 'bg-surface-container-lowest font-semibold text-primary shadow-panel'
                    : 'text-on-surface-variant hover:text-primary'
                }`}
            >
              <Icono nombre={m.icono} tamano={15} />
              {m.etiqueta}
            </button>
          ))}
        </div>
      </div>

      {modo === 'mapa' ? (
        <div className="flex flex-col gap-space-sm">
          <div className="grid grid-cols-2 gap-space-sm text-body-sm">
            <ResumenPunto rotulo="Origen (finca)" punto={origen} clase="bg-primary" />
            <ResumenPunto rotulo="Destino (planta)" punto={destino} clase="bg-secondary" />
          </div>
          <FormularioCoordenadas origen={origen} destino={destino} onAplicar={onDefinirPuntos} onLimpiar={onLimpiar} />
        </div>
      ) : (
        <div className="flex flex-col gap-space-sm">
          <Campo etiqueta="Finca de origen" obligatorio>
            <Seleccion value={fincaId} onChange={(e) => setFincaId(e.target.value)}>
              <option value="">— Selecciona una finca —</option>
              {fincas.map((f) => (
                <option key={f._id} value={f._id}>
                  {f.nombre}
                </option>
              ))}
            </Seleccion>
          </Campo>
          <Campo etiqueta="Planta de destino" obligatorio>
            <Seleccion value={plantaId} onChange={(e) => setPlantaId(e.target.value)}>
              <option value="">— Selecciona una planta —</option>
              {plantas.map((p) => (
                <option key={p._id} value={p._id}>
                  {p.nombre}
                </option>
              ))}
            </Seleccion>
          </Campo>
          {fincas.length === 0 && plantas.length === 0 && (
            <p className="text-label-sm text-outline">
              Aún no hay fincas ni plantas registradas. Puedes crearlas en las secciones Fincas y Plantas.
            </p>
          )}
        </div>
      )}

      <MensajeError texto={error} />

      <Boton tamano="lg" icono="route" onClick={evaluar} disabled={cargando || !listoParaEvaluar}>
        {cargando ? 'Calculando ruta ecológica…' : 'Calcular ruta más ecológica'}
      </Boton>
    </div>
  );
}

function ResumenPunto({ rotulo, punto, clase }) {
  return (
    <div className="rounded-md bg-surface-container-low px-2.5 py-2">
      <span className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-outline">
        <span className={`h-2 w-2 rounded-full ${clase}`} />
        {rotulo}
      </span>
      <span className="numero-tabular mt-0.5 block truncate text-label-sm text-on-surface">
        {punto ? formatearCoordenada(punto) : 'sin marcar'}
      </span>
    </div>
  );
}
