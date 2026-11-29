import React, { useMemo, useState } from 'react';
import DirectorioLayout from '../components/catalogo/DirectorioLayout';
import TarjetaRegistro from '../components/catalogo/TarjetaRegistro';
import FormularioRegistro, { VALORES_INICIALES } from '../components/catalogo/FormularioRegistro';
import MapaRutas from '../components/mapa/MapaRutas';
import Boton from '../components/ui/Boton';
import Campo, { Entrada } from '../components/ui/Campo';
import { Cargando, EstadoVacio, MensajeError } from '../components/ui/Estados';
import { formatearEntero } from '../utils/formato';

/**
 * Vista "Plantas": centros de procesamiento o valorización que reciben la
 * biomasa. Desde cada tarjeta se puede usar la planta como destino de una ruta.
 */
export default function PlantasView({ plantas, onUsarComoDestino }) {
  const { items, cargando, error, guardando, agregar, quitar, recargar } = plantas;

  const [busqueda, setBusqueda] = useState('');
  const [seleccionadaId, setSeleccionadaId] = useState(null);
  const [puntoNuevo, setPuntoNuevo] = useState(null);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [formulario, setFormulario] = useState(VALORES_INICIALES);

  const filtradas = useMemo(() => {
    const texto = busqueda.trim().toLowerCase();
    if (!texto) return items;
    return items.filter((planta) =>
      [planta.nombre, planta.ubicacion?.direccion, planta.contacto]
        .filter(Boolean)
        .some((campo) => campo.toLowerCase().includes(texto))
    );
  }, [items, busqueda]);

  const seleccionada = items.find((p) => p._id === seleccionadaId) || null;

  const capacidadTotal = useMemo(
    () => items.reduce((total, planta) => total + (planta.capacidadRecepcionKgDia || 0), 0),
    [items]
  );

  const abrirModal = () => {
    setFormulario({ ...VALORES_INICIALES, lat: puntoNuevo?.lat ?? '', lng: puntoNuevo?.lng ?? '' });
    setModalAbierto(true);
  };

  const guardar = async (datos) => {
    await agregar(datos);
    setModalAbierto(false);
    setPuntoNuevo(null);
  };

  const eliminar = async (planta) => {
    // eslint-disable-next-line no-alert
    if (!window.confirm(`¿Eliminar la planta "${planta.nombre}"? Esta acción no se puede deshacer.`)) return;
    await quitar(planta._id);
    if (seleccionadaId === planta._id) setSeleccionadaId(null);
  };

  return (
    <>
      <DirectorioLayout
        titulo="Centros de procesamiento"
        icono="factory"
        descripcion="Destinos donde se recibe y transforma la biomasa. Haz clic en el mapa para tomar las coordenadas de una planta nueva."
        acciones={
          <Boton icono="add" onClick={abrirModal}>
            Agregar planta
          </Boton>
        }
        indicadores={[
          { rotulo: 'Plantas', valor: formatearEntero(items.length), icono: 'factory' },
          {
            rotulo: 'Capacidad de recepción',
            valor: formatearEntero(capacidadTotal),
            unidad: 'kg/día',
            icono: 'inventory',
          },
          {
            rotulo: 'Con altitud registrada',
            valor: formatearEntero(items.filter((p) => typeof p.altitud === 'number').length),
            icono: 'terrain',
          },
          { rotulo: 'Mostrando', valor: formatearEntero(filtradas.length), icono: 'filter_list' },
        ]}
        busqueda={busqueda}
        onBuscar={setBusqueda}
        placeholderBusqueda="Buscar por nombre, sector o contacto…"
        listado={
          <>
            <MensajeError texto={error} onReintentar={recargar} />
            {cargando && <Cargando texto="Cargando plantas…" />}

            {!cargando && items.length === 0 && !error && (
              <EstadoVacio
                icono="factory"
                titulo="Sin plantas registradas"
                descripcion="Registra el primer centro de procesamiento para poder calcular rutas hacia él."
                accion={
                  <Boton icono="add" onClick={abrirModal}>
                    Agregar la primera planta
                  </Boton>
                }
              />
            )}

            {!cargando && items.length > 0 && filtradas.length === 0 && (
              <EstadoVacio
                icono="search_off"
                titulo="Ninguna planta coincide"
                descripcion="Prueba con otro nombre o sector."
              />
            )}

            {filtradas.map((planta) => (
              <TarjetaRegistro
                key={planta._id}
                nombre={planta.nombre}
                sector={planta.ubicacion?.direccion}
                ubicacion={planta.ubicacion}
                altitud={planta.altitud}
                seleccionada={planta._id === seleccionadaId}
                onSeleccionar={() => setSeleccionadaId(planta._id)}
                onEliminar={() => eliminar(planta)}
                onTrazarRuta={() => onUsarComoDestino(planta)}
                etiquetaRuta="Usar como destino"
                datos={[
                  {
                    rotulo: 'Capacidad',
                    valor:
                      typeof planta.capacidadRecepcionKgDia === 'number' && planta.capacidadRecepcionKgDia > 0
                        ? `${formatearEntero(planta.capacidadRecepcionKgDia)} kg/día`
                        : null,
                  },
                  { rotulo: 'Contacto', valor: planta.contacto },
                ]}
              />
            ))}
          </>
        }
        mapa={
          <MapaRutas
            className="h-full w-full"
            destino={seleccionada?.ubicacion || puntoNuevo}
            puntosReferencia={items
              .filter((p) => typeof p.ubicacion?.lat === 'number')
              .map((p) => ({ id: p._id, nombre: p.nombre, lat: p.ubicacion.lat, lng: p.ubicacion.lng }))}
            onClicMapa={setPuntoNuevo}
          />
        }
      />

      <FormularioRegistro
        abierto={modalAbierto}
        titulo="Ficha de planta de procesamiento"
        subtitulo="Destino de la biomasa"
        icono="factory"
        onCerrar={() => setModalAbierto(false)}
        onGuardar={guardar}
        guardando={guardando}
        puntoSugerido={puntoNuevo}
        valores={formulario}
        onCambiar={setFormulario}
      >
        <Campo etiqueta="Capacidad máxima de recepción (kg/día)">
          <Entrada
            name="capacidadRecepcionKgDia"
            type="number"
            min="0"
            value={formulario.capacidadRecepcionKgDia}
            onChange={(e) => setFormulario({ ...formulario, capacidadRecepcionKgDia: e.target.value })}
            placeholder="12000"
          />
        </Campo>
      </FormularioRegistro>
    </>
  );
}
