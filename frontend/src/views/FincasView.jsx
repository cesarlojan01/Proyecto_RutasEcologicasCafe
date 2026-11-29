import React, { useMemo, useState } from 'react';
import DirectorioLayout from '../components/catalogo/DirectorioLayout';
import TarjetaRegistro from '../components/catalogo/TarjetaRegistro';
import FormularioRegistro, { VALORES_INICIALES } from '../components/catalogo/FormularioRegistro';
import MapaRutas from '../components/mapa/MapaRutas';
import Boton from '../components/ui/Boton';
import Campo, { Entrada, Seleccion } from '../components/ui/Campo';
import { Cargando, EstadoVacio, MensajeError } from '../components/ui/Estados';
import { formatearEntero } from '../utils/formato';

/**
 * Vista "Fincas": directorio de fincas registradas, con el mapa de la provincia
 * al lado. Desde cada tarjeta se puede usar la finca como origen de una nueva
 * ruta.
 *
 * Cada finca declara qué produce (`productoSlug`), y ese producto decide el
 * color de su marcador en el mapa. El catálogo llega del backend, así que la
 * vista no conoce ningún producto concreto.
 */
export default function FincasView({ fincas, productos, onUsarComoOrigen }) {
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
      // Se busca por el nombre del producto, no por su slug: el usuario ve
      // "Pitahaya" en la ficha, no "pitahaya".
      [
        finca.nombre,
        finca.propietario,
        finca.ubicacion?.direccion,
        finca.productoSlug ? productos.describir(finca.productoSlug).nombre : null,
      ]
        .filter(Boolean)
        .some((campo) => campo.toLowerCase().includes(texto))
    );
  }, [items, busqueda, productos]);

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
            rotulo: 'Sin producto asignado',
            valor: formatearEntero(items.filter((f) => !f.productoSlug).length),
            icono: 'help',
          },
          {
            rotulo: 'Mostrando',
            valor: formatearEntero(filtradas.length),
            icono: 'filter_list',
          },
        ]}
        busqueda={busqueda}
        onBuscar={setBusqueda}
        placeholderBusqueda="Buscar por nombre, propietario, sector o producto…"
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
                producto={productos.describir(finca.productoSlug)}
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
              .map((f) => ({
                id: f._id,
                tipo: 'finca',
                nombre: f.nombre,
                lat: f.ubicacion.lat,
                lng: f.ubicacion.lng,
                producto: productos.describir(f.productoSlug),
              }))}
            productosLeyenda={productos.conColor}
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
        <Campo
          etiqueta="Producto de la finca"
          ayuda={
            productos.error
              ? 'No se pudo cargar el catálogo de productos.'
              : 'Decide el color de la finca en el mapa y el producto sugerido al trazar su ruta.'
          }
          error={productos.error}
        >
          <Seleccion
            name="productoSlug"
            value={formulario.productoSlug}
            onChange={(e) => setFormulario({ ...formulario, productoSlug: e.target.value })}
            disabled={productos.cargando}
          >
            <option value="">
              {productos.cargando ? 'Cargando catálogo…' : '— Sin asignar —'}
            </option>
            {productos.items.map((p) => (
              <option key={p.slug} value={p.slug}>
                {p.icono ? `${p.icono}  ` : ''}
                {p.nombre}
              </option>
            ))}
          </Seleccion>
        </Campo>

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
