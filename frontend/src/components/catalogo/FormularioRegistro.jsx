import React, { useState } from 'react';
import Modal from '../ui/Modal';
import Boton from '../ui/Boton';
import Campo, { Entrada } from '../ui/Campo';
import Icono from '../ui/Icono';
import { MensajeError } from '../ui/Estados';
import { mensajeDeError } from '../../api/api';

/**
 * Formulario compartido por las fichas de finca y de planta: ambas guardan
 * nombre, ubicación (lat/lng + sector), altitud, contacto y una capacidad
 * numérica propia de cada una.
 *
 * Los campos específicos se pasan como `children`, de modo que los modales de
 * cada sección quedan en unas pocas líneas sin repetir la validación ni el
 * manejo del envío.
 *
 * Los nombres de los campos coinciden con los esquemas de Mongoose del backend
 * (backend/src/models/Finca.js y Planta.js); todo lo que no esté en el esquema
 * se descartaría al guardar, así que no se pide.
 */
export const VALORES_INICIALES = {
  nombre: '',
  direccion: '',
  lat: '',
  lng: '',
  altitud: '',
  contacto: '',
  propietario: '',
  // Slug del producto de la finca; '' = sin asignar. Solo lo usan las fincas,
  // pero vive aqui porque este formulario construye el cuerpo de la peticion.
  productoSlug: '',
  produccionEstimadaKgDia: '',
  capacidadRecepcionKgDia: '',
};

export default function FormularioRegistro({
  abierto,
  titulo,
  subtitulo,
  icono,
  onCerrar,
  onGuardar,
  guardando,
  puntoSugerido,
  children,
  valores,
  onCambiar,
}) {
  const [error, setError] = useState(null);

  const cambiar = (e) => {
    onCambiar({ ...valores, [e.target.name]: e.target.value });
  };

  /** Copia en el formulario el punto que el usuario marcó en el mapa. */
  const usarPuntoDelMapa = () => {
    if (!puntoSugerido) return;
    onCambiar({ ...valores, lat: puntoSugerido.lat, lng: puntoSugerido.lng });
  };

  const enviar = async () => {
    setError(null);

    if (!valores.nombre.trim()) {
      setError('El nombre es obligatorio.');
      return;
    }
    const lat = Number(valores.lat);
    const lng = Number(valores.lng);
    if (valores.lat === '' || valores.lng === '' || Number.isNaN(lat) || Number.isNaN(lng)) {
      setError('Indica la latitud y la longitud como números.');
      return;
    }
    if (Math.abs(lat) > 90 || Math.abs(lng) > 180) {
      setError('Latitud entre -90 y 90; longitud entre -180 y 180.');
      return;
    }

    /** Número opcional: '' → undefined para que el backend aplique su valor por defecto. */
    const numeroOpcional = (valor) => (valor === '' || valor === null ? undefined : Number(valor));

    try {
      await onGuardar({
        nombre: valores.nombre.trim(),
        propietario: valores.propietario?.trim() || undefined,
        // '' -> undefined: el backend lo guarda como ausente, no como vacio.
        productoSlug: valores.productoSlug || undefined,
        contacto: valores.contacto?.trim() || undefined,
        ubicacion: { lat, lng, direccion: valores.direccion?.trim() || undefined },
        altitud: numeroOpcional(valores.altitud),
        produccionEstimadaKgDia: numeroOpcional(valores.produccionEstimadaKgDia),
        capacidadRecepcionKgDia: numeroOpcional(valores.capacidadRecepcionKgDia),
      });
    } catch (e) {
      setError(mensajeDeError(e, 'No se pudo guardar el registro'));
    }
  };

  return (
    <Modal
      abierto={abierto}
      titulo={titulo}
      subtitulo={subtitulo}
      icono={icono}
      onCerrar={onCerrar}
      acciones={
        <>
          <Boton variante="fantasma" onClick={onCerrar}>
            Cancelar
          </Boton>
          <Boton icono="save" onClick={enviar} disabled={guardando}>
            {guardando ? 'Guardando…' : 'Guardar'}
          </Boton>
        </>
      }
    >
      <div className="flex flex-col gap-space-md">
        <MensajeError texto={error} />

        <Campo etiqueta="Nombre" obligatorio>
          <Entrada name="nombre" value={valores.nombre} onChange={cambiar} placeholder="Ej: Finca San Pedro" />
        </Campo>

        <Campo etiqueta="Sector / parroquia" ayuda="Se guarda como dirección de la ubicación.">
          <Entrada name="direccion" value={valores.direccion} onChange={cambiar} placeholder="Ej: Vilcabamba, Loja" />
        </Campo>

        {children}

        <div>
          <div className="mb-1 flex items-center justify-between gap-space-sm">
            <span className="flex items-center gap-1.5 text-label-md text-on-surface">
              <Icono nombre="pin_drop" tamano={16} className="text-secondary" />
              Coordenadas (WGS84)
            </span>
            {puntoSugerido && (
              <button
                type="button"
                onClick={usarPuntoDelMapa}
                className="text-label-sm font-semibold text-secondary underline"
              >
                Usar el punto marcado en el mapa
              </button>
            )}
          </div>
          <div className="grid grid-cols-2 gap-space-sm">
            <Campo etiqueta="Latitud" obligatorio>
              <Entrada name="lat" type="number" step="any" value={valores.lat} onChange={cambiar} placeholder="-3.99313" />
            </Campo>
            <Campo etiqueta="Longitud" obligatorio>
              <Entrada name="lng" type="number" step="any" value={valores.lng} onChange={cambiar} placeholder="-79.20422" />
            </Campo>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-space-sm">
          <Campo etiqueta="Altitud (msnm)" ayuda="Si la dejas vacía, el backend la consulta por ti.">
            <Entrada name="altitud" type="number" step="any" value={valores.altitud} onChange={cambiar} placeholder="1740" />
          </Campo>
          <Campo etiqueta="Contacto / WhatsApp">
            <Entrada name="contacto" value={valores.contacto} onChange={cambiar} placeholder="09xxxxxxxx" />
          </Campo>
        </div>
      </div>
    </Modal>
  );
}
