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
 * Vista "Fincas": directorio de fincas cafetaleras registradas, con el mapa de
 * la provincia al lado. Desde cada tarjeta se puede usar la finca como origen
 * de una nueva ruta.
 */
export default function FincasView({ fincas, onUsarComoOrigen }) {
  const { items, cargando, error, guardando, agregar, quitar, recargar } = fincas;

  const [busqueda, setBusqueda] = useState('');
  const [seleccionadaId, setSeleccionadaId] = useState(null);
  const [puntoNuevo, setPuntoNuevo] = useState(null);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [formulario, setFormulario] = useState(VALORES_INICIALES);

  const filtradas = useMemo(() => {
    const texto = busqueda.trim().toLowerCase();
    if (!texto) return items;
    return items.filter((finca) =>
      [finca.nombre, finca.propietario, finca.ubicacion?.direccion]
        .filter(Boolean)
        .some((campo) => campo.toLowerCase().includes(texto))
    );
  }, [items, busqueda]);

  const seleccionada = items.find((f) => f._id === seleccionadaId) || null;

  const produccionTotal = useMemo(
    () => items.reduce((total, finca) => total + (finca.produccionEstimadaKgDia || 0), 0),
    [items]
  );

  const abrirModal = () => {
    setFormulario({
      ...VALORES_INICIALES,
      lat: puntoNuevo?.lat ?? '',
      lng: puntoNuevo?.lng ?? '',
    });
    setModalAbierto(true);
  };

  const guardar = async (datos) => {
    await agregar(datos);
    setModalAbierto(false);
    setPuntoNuevo(null);
  };

  const eliminar = async (finca) => {
    // eslint-disable-next-line no-alert
    if (!window.confirm(`¿Eliminar la finca "${finca.nombre}"? Esta acción no se puede deshacer.`)) return;
    await quitar(finca._id);
    if (seleccionadaId === finca._id) setSeleccionadaId(null);
  };

  return (
    <>
      <DirectorioLayout
        titulo="Fincas registradas"
        icono="agriculture"
        descripcion="Puntos de origen de la biomasa. Haz clic en el mapa para tomar las coordenadas de una finca nueva."
        acciones={
          <Boton icono="add" onClick={abrirModal}>
            Registrar finca
          </Boton>
        }
        indicadores={[
          { rotulo: 'Fincas', valor: formatearEntero(items.length), icono: 'agriculture' },
          {
            rotulo: 'Producción estimada',
            valor: formatearEntero(produccionTotal),
            unidad: 'kg/día',
            icono: 'scale',
          },
          {
            rotulo: 'Con altitud registrada',
            valor: formatearEntero(items.filter((f) => typeof f.altitud === 'number').length),
            icono: 'terrain',
          },
          {
            rotulo: 'Mostrando',
            valor: formatearEntero(filtradas.length),
            icono: 'filter_list',
          },
        ]}
        busqueda={busqueda}
        onBuscar={setBusqueda}
        placeholderBusqueda="Buscar por nombre, propietario o sector…"
        listado={
          <>
            <MensajeError texto={error} onReintentar={recargar} />
            {cargando && <Cargando texto="Cargando fincas…" />}

            {!cargando && items.length === 0 && !error && (
              <EstadoVacio
                icono="agriculture"
                titulo="Sin fincas registradas"
                descripcion="Registra la primera finca para poder planificar rutas desde sus coordenadas."
                accion={
                  <Boton icono="add" onClick={abrirModal}>
                    Registrar la primera finca
                  </Boton>
                }
              />
            )}

            {!cargando && items.length > 0 && filtradas.length === 0 && (
              <EstadoVacio
                icono="search_off"
                titulo="Ninguna finca coincide"
                descripcion="Prueba con otro nombre, propietario o sector."
              />
            )}

            {filtradas.map((finca) => (
              <TarjetaRegistro
                key={finca._id}
                nombre={finca.nombre}
                sector={finca.ubicacion?.direccion}
                ubicacion={finca.ubicacion}
                altitud={finca.altitud}
                seleccionada={finca._id === seleccionadaId}
                onSeleccionar={() => setSeleccionadaId(finca._id)}
                onEliminar={() => eliminar(finca)}
                onTrazarRuta={() => onUsarComoOrigen(finca)}
                etiquetaRuta="Usar como origen"
                datos={[
                  { rotulo: 'Propietario', valor: finca.propietario },
                  {
                    rotulo: 'Producción',
                    valor:
                      typeof finca.produccionEstimadaKgDia === 'number' && finca.produccionEstimadaKgDia > 0
                        ? `${formatearEntero(finca.produccionEstimadaKgDia)} kg/día`
                        : null,
                  },
                  { rotulo: 'Contacto', valor: finca.contacto },
                ]}
              />
            ))}
          </>
        }
        mapa={
          <MapaRutas
            className="h-full w-full"
            origen={seleccionada?.ubicacion || puntoNuevo}
            puntosReferencia={items
              .filter((f) => typeof f.ubicacion?.lat === 'number')
              .map((f) => ({ id: f._id, nombre: f.nombre, lat: f.ubicacion.lat, lng: f.ubicacion.lng }))}
            onClicMapa={setPuntoNuevo}
          />
        }
      />

      <FormularioRegistro
        abierto={modalAbierto}
        titulo="Ficha de finca"
        subtitulo="Origen de la biomasa a transportar"
        icono="agriculture"
        onCerrar={() => setModalAbierto(false)}
        onGuardar={guardar}
        guardando={guardando}
        puntoSugerido={puntoNuevo}
        valores={formulario}
        onCambiar={setFormulario}
      >
        <div className="grid grid-cols-2 gap-space-sm">
          <Campo etiqueta="Propietario / responsable">
            <Entrada
              name="propietario"
              value={formulario.propietario}
              onChange={(e) => setFormulario({ ...formulario, propietario: e.target.value })}
              placeholder="Ej: Carlos Guarnizo"
            />
          </Campo>
          <Campo etiqueta="Producción estimada (kg/día)">
            <Entrada
              name="produccionEstimadaKgDia"
              type="number"
              min="0"
              value={formulario.produccionEstimadaKgDia}
              onChange={(e) => setFormulario({ ...formulario, produccionEstimadaKgDia: e.target.value })}
              placeholder="850"
            />
          </Campo>
        </div>
      </FormularioRegistro>
    </>
  );
}
