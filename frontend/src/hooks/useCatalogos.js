import { useCallback, useEffect, useState } from 'react';
import {
  listarFincas,
  listarPlantas,
  crearFinca,
  crearPlanta,
  eliminarFinca,
  eliminarPlanta,
  mensajeDeError,
} from '../api/api';

/**
 * Hook genérico para los dos catálogos (fincas y plantas): comparten
 * exactamente el mismo ciclo de vida — listar, crear, eliminar — así que se
 * implementa una sola vez y se especializa abajo.
 */
function useCatalogo({ listar, crear, eliminar, nombreSingular }) {
  const [items, setItems] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [guardando, setGuardando] = useState(false);

  const recargar = useCallback(async () => {
    setCargando(true);
    setError(null);
    try {
      const datos = await listar();
      setItems(Array.isArray(datos) ? datos : []);
    } catch (e) {
      setError(mensajeDeError(e, 'No se pudo cargar el listado. ¿Está el backend y MongoDB en marcha?'));
      setItems([]);
    } finally {
      setCargando(false);
    }
  }, [listar]);

  useEffect(() => {
    recargar();
  }, [recargar]);

  /** Crea un registro y lo coloca al inicio de la lista. Devuelve el creado. */
  const agregar = useCallback(
    async (datos) => {
      setGuardando(true);
      try {
        const creado = await crear(datos);
        setItems((previos) => [creado, ...previos]);
        return creado;
      } finally {
        setGuardando(false);
      }
    },
    [crear]
  );

  const quitar = useCallback(
    async (id) => {
      await eliminar(id);
      setItems((previos) => previos.filter((item) => item._id !== id));
    },
    [eliminar]
  );

  return { items, cargando, error, guardando, recargar, agregar, quitar, nombreSingular };
}

export function useFincas() {
  return useCatalogo({
    listar: listarFincas,
    crear: crearFinca,
    eliminar: eliminarFinca,
    nombreSingular: 'finca',
  });
}

export function usePlantas() {
  return useCatalogo({
    listar: listarPlantas,
    crear: crearPlanta,
    eliminar: eliminarPlanta,
    nombreSingular: 'planta',
  });
}
