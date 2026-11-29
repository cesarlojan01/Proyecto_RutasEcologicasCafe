import { useEffect, useState } from 'react';
import { verificarSalud } from '../api/api';

/**
 * Comprueba una vez si el backend responde (/api/health) para que la barra
 * lateral pueda avisar cuando la app está sin conexión con la API.
 * Devuelve 'verificando' | 'ok' | 'sin-conexion'.
 */
export default function useEstadoApi() {
  const [estado, setEstado] = useState('verificando');

  useEffect(() => {
    let vigente = true;
    verificarSalud()
      .then(() => vigente && setEstado('ok'))
      .catch(() => vigente && setEstado('sin-conexion'));
    return () => {
      vigente = false;
    };
  }, []);

  return estado;
}
