import React, { useEffect, useState } from 'react';
import Panel, { EncabezadoSeccion } from '../components/ui/Panel';
import Metrica from '../components/ui/Metrica';
import Boton from '../components/ui/Boton';
import { Cargando, EstadoVacio, MensajeError } from '../components/ui/Estados';
import FiltrosHistorial from '../components/historial/FiltrosHistorial';
import ControlesOrdenamiento from '../components/historial/ControlesOrdenamiento';
import TablaHistorial from '../components/historial/TablaHistorial';
import DetalleEvaluacion from '../components/historial/DetalleEvaluacion';
import useHistorialOrdenado from '../hooks/useHistorialOrdenado';
import { nivelDeRiesgo } from '../utils/estados';
import { formatearCO2, formatearEntero, formatearPuntaje } from '../utils/formato';

/**
 * Vista "Historial": todas las rutas evaluadas que se guardaron en MongoDB,
 * ordenadas por el backend con MergeSort o QuickSort.
 *
 * Es la única pantalla que consume /api/ordenamiento, así que también sirve
 * para ver en vivo las métricas de los dos algoritmos sobre los mismos datos.
 */
export default function HistorialView() {
  const historial = useHistorialOrdenado();
  const {
    orden,
    setOrden,
    algoritmo,
    setAlgoritmo,
    filtros,
    setFiltros,
    registros,
    metricas,
    resumen,
    opcionesFiltro,
    cargando,
    error,
    recargar,
  } = historial;

  const [indiceSeleccionado, setIndiceSeleccionado] = useState(0);

  // Al cambiar el orden o los filtros, el índice anterior ya no significa lo mismo.
  useEffect(() => {
    setIndiceSeleccionado(0);
  }, [orden, algoritmo, filtros]);

  const seleccionado = registros[indiceSeleccionado] || registros[0] || null;
  const riesgoPromedio = nivelDeRiesgo(resumen.riesgoPromedio);
  const sinRegistros = !cargando && !error && registros.length === 0;

  return (
    <div className="flex flex-col gap-space-lg">
      <EncabezadoSeccion
        titulo="Historial de evaluaciones"
        descripcion="Cada fila es una ruta evaluada y guardada. El orden lo calcula el backend con los algoritmos del proyecto."
        acciones={
          <Boton variante="utilidad" icono="refresh" onClick={recargar} disabled={cargando}>
            Actualizar
          </Boton>
        }
      />

      <div className="grid grid-cols-2 gap-space-sm lg:grid-cols-4">
        <Metrica rotulo="Rutas registradas" valor={formatearEntero(resumen.rutas)} icono="local_shipping" />
        <Metrica
          rotulo="CO₂ promedio"
          valor={resumen.co2Promedio === null ? '—' : formatearCO2(resumen.co2Promedio).replace(' kg', '')}
          unidad="kg"
          icono="eco"
          nivelValor="ok"
        />
        <Metrica
          rotulo="Riesgo promedio"
          valor={resumen.riesgoPromedio === null ? '—' : resumen.riesgoPromedio.toFixed(0)}
          unidad="/100"
          icono="vital_signs"
          nivelValor={riesgoPromedio.nivel}
          nota={riesgoPromedio.etiqueta}
          nivelNota={riesgoPromedio.nivel}
        />
        <Metrica
          rotulo="Eco-Score promedio"
          valor={resumen.puntajePromedio === null ? '—' : formatearPuntaje(resumen.puntajePromedio)}
          icono="star"
        />
      </div>

      <Panel className="flex flex-col gap-space-md p-space-md">
        <FiltrosHistorial filtros={filtros} onCambiar={setFiltros} opciones={opcionesFiltro} />
        <ControlesOrdenamiento
          orden={orden}
          onCambiarOrden={setOrden}
          algoritmo={algoritmo}
          onCambiarAlgoritmo={setAlgoritmo}
          metricas={metricas}
        />
      </Panel>

      <MensajeError texto={error} onReintentar={recargar} />

      {cargando && <Cargando texto="Ordenando el historial en el servidor…" />}

      {sinRegistros && (
        <EstadoVacio
          icono="history"
          titulo="Todavía no hay evaluaciones guardadas"
          descripcion="Cada vez que calcules una ruta en “Planificar ruta”, la evaluación queda registrada aquí (requiere MongoDB en marcha)."
        />
      )}

      {!cargando && registros.length > 0 && (
        <div className="grid grid-cols-1 gap-space-lg xl:grid-cols-12">
          <Panel className="overflow-hidden xl:col-span-8">
            <TablaHistorial
              registros={registros}
              indiceSeleccionado={indiceSeleccionado}
              onSeleccionar={setIndiceSeleccionado}
            />
          </Panel>

          <div className="xl:col-span-4">
            <DetalleEvaluacion registro={seleccionado} />
          </div>
        </div>
      )}
    </div>
  );
}
