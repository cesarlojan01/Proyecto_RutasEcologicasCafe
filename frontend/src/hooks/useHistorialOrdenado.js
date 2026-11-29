import { useCallback, useEffect, useMemo, useState } from 'react';
import { ordenarRegistros, mensajeDeError } from '../api/api';

/**
 * Historial de rutas evaluadas, ordenado POR EL BACKEND con MergeSort o
 * QuickSort (/api/ordenamiento/historial).
 *
 * Así la vista no solo muestra los registros: también expone las métricas del
 * algoritmo (tiempo y número de comparaciones), que es justo lo que pide el
 * diseño en la barra "Algoritmo de ordenamiento".
 */

/** Opciones de la lista "Ordenar por" → criterios que entiende el backend. */
export const ORDENES = [
  { key: 'reciente', etiqueta: 'Más reciente', criterios: 'fecha:desc' },
  { key: 'riesgo', etiqueta: 'Menor riesgo', criterios: 'riesgoDeterioro:asc,emisionesCO2Kg:asc' },
  { key: 'co2', etiqueta: 'Menos CO₂', criterios: 'emisionesCO2Kg:asc,riesgoDeterioro:asc' },
  { key: 'distancia', etiqueta: 'Menor distancia', criterios: 'distanciaKm:asc,duracionMin:asc' },
  { key: 'puntaje', etiqueta: 'Mejor puntaje ecológico', criterios: 'puntajeEcologico:asc,riesgoDeterioro:asc' },
];

export const ALGORITMOS = [
  { key: 'merge', etiqueta: 'MergeSort (estable)', descripcion: 'O(n log n) garantizado, memoria extra O(n)' },
  { key: 'quick', etiqueta: 'QuickSort (in-place)', descripcion: 'O(n log n) promedio, memoria extra O(log n)' },
  { key: 'comparar', etiqueta: 'Comparar ambos', descripcion: 'Ejecuta los dos y muestra sus tiempos' },
];

export default function useHistorialOrdenado() {
  const [orden, setOrden] = useState('reciente');
  const [algoritmo, setAlgoritmo] = useState('comparar');
  const [filtros, setFiltros] = useState({ finca: '', planta: '', busqueda: '' });

  const [registros, setRegistros] = useState([]);
  const [metricas, setMetricas] = useState([]);
  const [total, setTotal] = useState(0);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  const criterios = useMemo(
    () => (ORDENES.find((o) => o.key === orden) || ORDENES[0]).criterios,
    [orden]
  );

  const recargar = useCallback(async () => {
    setCargando(true);
    setError(null);
    try {
      const respuesta = await ordenarRegistros('historial', criterios, algoritmo);
      setRegistros(respuesta.datos ?? []);
      setMetricas(respuesta.metricas ?? []);
      setTotal(respuesta.total ?? 0);
    } catch (e) {
      setError(
        mensajeDeError(e, 'No se pudo leer el historial. Verifica que el backend y MongoDB estén disponibles.')
      );
      setRegistros([]);
      setMetricas([]);
      setTotal(0);
    } finally {
      setCargando(false);
    }
  }, [criterios, algoritmo]);

  useEffect(() => {
    recargar();
  }, [recargar]);

  /** Filtrado en el cliente: el ordenamiento es del backend, el filtro es local. */
  const registrosFiltrados = useMemo(() => {
    const texto = filtros.busqueda.trim().toLowerCase();
    return registros.filter((registro) => {
      if (filtros.finca && registro.finca !== filtros.finca) return false;
      if (filtros.planta && registro.planta !== filtros.planta) return false;
      if (!texto) return true;
      return [registro.resumen, registro.finca, registro.planta, registro.estadoCarretera]
        .filter(Boolean)
        .some((campo) => String(campo).toLowerCase().includes(texto));
    });
  }, [registros, filtros]);

  /** Valores únicos para alimentar los desplegables de filtro. */
  const opcionesFiltro = useMemo(
    () => ({
      fincas: [...new Set(registros.map((r) => r.finca).filter(Boolean))].sort(),
      plantas: [...new Set(registros.map((r) => r.planta).filter(Boolean))].sort(),
    }),
    [registros]
  );

  /** Indicadores agregados que se muestran como tarjetas KPI. */
  const resumen = useMemo(() => {
    const lista = registrosFiltrados;
    if (lista.length === 0) return { rutas: 0, co2Promedio: null, riesgoPromedio: null, puntajePromedio: null };
    const promedio = (campo) => {
      const valores = lista.map((r) => r[campo]).filter((v) => typeof v === 'number');
      if (valores.length === 0) return null;
      return valores.reduce((a, b) => a + b, 0) / valores.length;
    };
    return {
      rutas: lista.length,
      co2Promedio: promedio('emisionesCO2Kg'),
      riesgoPromedio: promedio('riesgoDeterioro'),
      puntajePromedio: promedio('puntajeEcologico'),
    };
  }, [registrosFiltrados]);

  return {
    orden,
    setOrden,
    algoritmo,
    setAlgoritmo,
    filtros,
    setFiltros,
    criterios,
    registros: registrosFiltrados,
    totalSinFiltrar: total,
    metricas,
    resumen,
    opcionesFiltro,
    cargando,
    error,
    recargar,
  };
}
