import { useCallback, useEffect, useMemo, useState } from 'react';
import { listarProductos, mensajeDeError } from '../api/api';
import { asignarColores, describirProducto } from '../utils/productos';

/**
 * Catálogo de productos del backend (GET /api/productos).
 *
 * Sustituye a la lista que antes estaba escrita a mano en PanelParametros: la
 * interfaz se entera de un producto nuevo en cuanto existe su archivo de perfil
 * en backend/src/data/productos/, sin tocar el frontend.
 *
 * A propósito no hay lista de reserva: si la petición falla, se muestra el
 * error en vez de inventar un catálogo que podría no coincidir con el del
 * backend y llevar a elegir un producto que el servidor rechazaría.
 */
export default function useProductos() {
  const [items, setItems] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  const recargar = useCallback(async () => {
    setCargando(true);
    setError(null);
    try {
      const datos = await listarProductos();
      setItems(Array.isArray(datos) ? datos : []);
    } catch (e) {
      setError(
        mensajeDeError(e, 'No se pudo cargar el catálogo de productos. ¿Está el backend en marcha?')
      );
      setItems([]);
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    recargar();
  }, [recargar]);

  /** slug → color; se recalcula solo cuando cambia el catálogo. */
  const colores = useMemo(() => asignarColores(items), [items]);

  /** Datos de presentación de un slug: nombre, icono y color. */
  const describir = useCallback(
    (slug) => describirProducto(items, colores, slug),
    [items, colores]
  );

  /** Catálogo con el color ya incorporado, para leyendas y selectores. */
  const conColor = useMemo(() => items.map((p) => describirProducto(items, colores, p.slug)), [items, colores]);

  return { items, conColor, colores, describir, cargando, error, recargar };
}
