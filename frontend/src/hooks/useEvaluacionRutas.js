import { useCallback, useMemo, useState } from 'react';
import { evaluarRutas, evaluarRutasPorIds, mensajeDeError } from '../api/api';
import { indexarRutasPorCriterio } from '../utils/criterios';
import { MOTOR_POR_DEFECTO } from '../utils/motores';

/**
 * Estado completo de la pantalla "Planificar ruta":
 *   - origen / destino (clic en el mapa, coordenadas a mano o finca/planta)
 *   - producto a transportar y opciones del algoritmo (criterio del grafo, cola)
 *   - resultado de la evaluación y la ruta que el usuario tiene seleccionada
 *
 * Toda la lógica vive aquí para que la vista solo pinte.
 */
export default function useEvaluacionRutas() {
  const [origen, setOrigen] = useState(null);
  const [destino, setDestino] = useState(null);
  const [producto, setProducto] = useState('cafe');
  const [motor, setMotor] = useState(MOTOR_POR_DEFECTO);
  const [criterioGrafo, setCriterioGrafo] = useState('ecologico');
  const [cola, setCola] = useState('heap');

  const [resultado, setResultado] = useState(null);
  /** Motor que produjo el resultado en pantalla (puede diferir del seleccionado). */
  const [motorResultado, setMotorResultado] = useState(null);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState(null);

  const [rutaSeleccionadaId, setRutaSeleccionadaId] = useState(null);
  const [criterioActivo, setCriterioActivo] = useState('ecologico');

  /** Ruta ganadora de cada criterio, recalculada solo cuando cambia el resultado. */
  const rutasPorCriterio = useMemo(() => indexarRutasPorCriterio(resultado), [resultado]);

  const rutasEvaluadas = resultado?.rutasEvaluadas ?? [];
  const rutaRecomendada = resultado?.rutaRecomendada ?? null;

  const rutaActiva =
    rutasEvaluadas.find((r) => r.id === rutaSeleccionadaId) || rutaRecomendada || null;

  /** Limpia el resultado: cualquier cambio de origen/destino lo invalida. */
  const reiniciarResultado = useCallback(() => {
    setResultado(null);
    setMotorResultado(null);
    setRutaSeleccionadaId(null);
    setCriterioActivo('ecologico');
    setError(null);
  }, []);

  const definirPuntos = useCallback(
    ({ origen: nuevoOrigen, destino: nuevoDestino }) => {
      setOrigen(nuevoOrigen);
      setDestino(nuevoDestino);
      reiniciarResultado();
    },
    [reiniciarResultado]
  );

  /** Clic en el mapa: 1.º origen, 2.º destino, 3.º reinicia la selección. */
  const registrarClicMapa = useCallback(
    (punto) => {
      if (!origen) definirPuntos({ origen: punto, destino });
      else if (!destino) definirPuntos({ origen, destino: punto });
      else definirPuntos({ origen: punto, destino: null });
    },
    [origen, destino, definirPuntos]
  );

  const seleccionarRuta = useCallback((rutaId) => {
    setRutaSeleccionadaId(rutaId);
    setCriterioActivo(null); // selección manual: ningún criterio predefinido activo
  }, []);

  const seleccionarCriterio = useCallback(
    (criterioKey) => {
      const ganadora = rutasPorCriterio.get(criterioKey);
      if (!ganadora) return;
      setRutaSeleccionadaId(ganadora.id);
      setCriterioActivo(criterioKey);
    },
    [rutasPorCriterio]
  );

  /** Aplica una respuesta de la API y deja seleccionada la ruta recomendada. */
  const aplicarResultado = useCallback((datos, motorUsado) => {
    setResultado(datos);
    setMotorResultado(motorUsado);
    setRutaSeleccionadaId(datos?.rutaRecomendada?.id ?? null);
    setCriterioActivo(null); // la recomendada la eligió el algoritmo, no un criterio
  }, []);

  const evaluarPorCoordenadas = useCallback(async () => {
    if (!origen || !destino) {
      setError('Marca el origen (finca) y el destino (planta) en el mapa, o escribe las coordenadas.');
      return;
    }
    setError(null);
    setCargando(true);
    setResultado(null);
    try {
      const datos = await evaluarRutas(origen, destino, producto, {
        motor,
        criterio: criterioGrafo,
        cola,
      });
      aplicarResultado(datos, motor);
    } catch (e) {
      setError(mensajeDeError(e, 'No se pudo evaluar la ruta'));
    } finally {
      setCargando(false);
    }
  }, [origen, destino, producto, motor, criterioGrafo, cola, aplicarResultado]);

  const evaluarPorRegistros = useCallback(
    async (fincaId, plantaId, ubicaciones = {}) => {
      if (!fincaId || !plantaId) {
        setError('Selecciona una finca y una planta registradas.');
        return;
      }
      setError(null);
      setCargando(true);
      setResultado(null);
      try {
        // Se reflejan las ubicaciones en el mapa para que el usuario vea el trayecto
        if (ubicaciones.origen) setOrigen(ubicaciones.origen);
        if (ubicaciones.destino) setDestino(ubicaciones.destino);
        const datos = await evaluarRutasPorIds(fincaId, plantaId, producto, {
          motor,
          criterio: criterioGrafo,
          cola,
        });
        aplicarResultado(datos, motor);
      } catch (e) {
        setError(mensajeDeError(e, 'No se pudo evaluar la ruta'));
      } finally {
        setCargando(false);
      }
    },
    [producto, motor, criterioGrafo, cola, aplicarResultado]
  );

  const limpiarTodo = useCallback(() => {
    setOrigen(null);
    setDestino(null);
    reiniciarResultado();
  }, [reiniciarResultado]);

  return {
    // puntos y parámetros
    origen,
    destino,
    producto,
    setProducto,
    motor,
    setMotor,
    criterioGrafo,
    setCriterioGrafo,
    cola,
    setCola,
    definirPuntos,
    registrarClicMapa,
    limpiarTodo,
    // resultado
    resultado,
    motorResultado,
    rutasEvaluadas,
    rutaRecomendada,
    rutaActiva,
    rutasPorCriterio,
    criterioActivo,
    cargando,
    error,
    // acciones
    evaluarPorCoordenadas,
    evaluarPorRegistros,
    seleccionarRuta,
    seleccionarCriterio,
  };
}
