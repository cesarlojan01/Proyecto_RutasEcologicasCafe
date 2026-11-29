import React, { useCallback, useState } from 'react';
import AppShell from './layout/AppShell';
import PlanificarRutaView from './views/PlanificarRutaView';
import FincasView from './views/FincasView';
import PlantasView from './views/PlantasView';
import HistorialView from './views/HistorialView';
import useEvaluacionRutas from './hooks/useEvaluacionRutas';
import useEstadoApi from './hooks/useEstadoApi';
import { useFincas, usePlantas } from './hooks/useCatalogos';

/**
 * Raíz de la aplicación: decide qué vista se muestra y mantiene el estado que
 * se comparte entre varias (los catálogos de fincas y plantas y la evaluación
 * de rutas en curso).
 *
 * La navegación es por estado, no por URL: la app es una sola pantalla de
 * operación y no necesita enrutador. Si en el futuro hiciera falta compartir
 * enlaces a una vista concreta, este es el único archivo que habría que tocar.
 */
export default function App() {
  const [vistaActiva, setVistaActiva] = useState('planificar');

  const estadoApi = useEstadoApi();
  const fincas = useFincas();
  const plantas = usePlantas();
  const evaluacion = useEvaluacionRutas();

  /** Desde el directorio de fincas: usar una finca como origen y ir a planificar. */
  const usarFincaComoOrigen = useCallback(
    (finca) => {
      if (!finca?.ubicacion) return;
      evaluacion.definirPuntos({ origen: finca.ubicacion, destino: evaluacion.destino });
      setVistaActiva('planificar');
    },
    [evaluacion]
  );

  /** Desde el directorio de plantas: usar una planta como destino y ir a planificar. */
  const usarPlantaComoDestino = useCallback(
    (planta) => {
      if (!planta?.ubicacion) return;
      evaluacion.definirPuntos({ origen: evaluacion.origen, destino: planta.ubicacion });
      setVistaActiva('planificar');
    },
    [evaluacion]
  );

  return (
<<<<<<< HEAD
    <AppShell
      vistaActiva={vistaActiva}
      onCambiarVista={setVistaActiva}
      estadoApi={estadoApi}
      pantallaCompleta={vistaActiva === 'planificar'}
    >
      {vistaActiva === 'planificar' && (
        <PlanificarRutaView evaluacion={evaluacion} fincas={fincas.items} plantas={plantas.items} />
=======
    <div className="app-container">
      <Header />

      <div className="tabs">
        <div
          className={`tab ${tabActiva === TABS.EVALUAR ? 'active' : ''}`}
          onClick={() => setTabActiva(TABS.EVALUAR)}
        >
          🗺️ Evaluar ruta
        </div>
        <div
          className={`tab ${tabActiva === TABS.FINCAS ? 'active' : ''}`}
          onClick={() => setTabActiva(TABS.FINCAS)}
        >
          🏡 Fincas
        </div>
        <div
          className={`tab ${tabActiva === TABS.PLANTAS ? 'active' : ''}`}
          onClick={() => setTabActiva(TABS.PLANTAS)}
        >
          🏭 Plantas
        </div>
      </div>

      {tabActiva === TABS.EVALUAR && (
        <>
        <div className="card">
          <h2>Producto que se transportará</h2>

          <select
            value={productoSeleccionado}
            onChange={(e) => setProductoSeleccionado(e.target.value)}
          >
            <option value="cafe">Pulpa de café</option>
            <option value="banano">Banano</option>
            <option value="pitahaya">Pitahaya</option>
          </select>
        </div>
        
          <div className="card">
            <h2>Opción 1: Seleccionar en el mapa</h2>
            <MapSelector
              origen={origen}
              destino={destino}
              onSeleccionar={handleSeleccionMapa}
              rutas={resultado?.rutasEvaluadas || []}
              rutaRecomendadaId={resultado?.rutaRecomendada?.id ?? null}
              rutaSeleccionadaId={rutaSeleccionadaId}
              onSeleccionarRuta={handleSeleccionarRuta}
            />
            <div style={{ marginTop: 12 }}>
              <p>
                Origen: {origen ? `${origen.lat.toFixed(5)}, ${origen.lng.toFixed(5)}` : 'no seleccionado'}
                {'  |  '}
                Destino: {destino ? `${destino.lat.toFixed(5)}, ${destino.lng.toFixed(5)}` : 'no seleccionado'}
              </p>
              <button onClick={handleEvaluarPorMapa} disabled={cargando}>
                {cargando ? 'Calculando ruta ecológica...' : 'Calcular ruta más ecológica'}
              </button>
            </div>
          </div>

          <div className="card">
            <h2>Opción 2: Usar finca y planta registradas</h2>
            <div className="grid-2">
              <div>
                <label>Finca de origen</label>
                <select value={fincaSeleccionada} onChange={(e) => setFincaSeleccionada(e.target.value)}>
                  <option value="">-- Selecciona una finca --</option>
                  {fincas.map((f) => (
                    <option key={f._id} value={f._id}>
                      {f.nombre}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label>Planta de destino</label>
                <select value={plantaSeleccionada} onChange={(e) => setPlantaSeleccionada(e.target.value)}>
                  <option value="">-- Selecciona una planta --</option>
                  {plantas.map((p) => (
                    <option key={p._id} value={p._id}>
                      {p.nombre}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <button onClick={handleEvaluarPorFincaPlanta} disabled={cargando}>
              {cargando ? 'Calculando ruta ecológica...' : 'Calcular ruta más ecológica'}
            </button>
          </div>

          {error && (
            <div className="card" style={{ background: '#fdecea', color: '#b03a2e' }}>
              {error}
            </div>
          )}

          <RouteResults
            resultado={resultado}
            rutaSeleccionadaId={rutaSeleccionadaId}
            onSeleccionarRuta={handleSeleccionarRuta}
            criterioActivo={criterioActivo}
            onSeleccionarCriterio={handleSeleccionarCriterio}
          />
        </>
>>>>>>> origin/develop
      )}

      {vistaActiva === 'fincas' && <FincasView fincas={fincas} onUsarComoOrigen={usarFincaComoOrigen} />}

      {vistaActiva === 'plantas' && <PlantasView plantas={plantas} onUsarComoDestino={usarPlantaComoDestino} />}

      {vistaActiva === 'historial' && <HistorialView />}
    </AppShell>
  );
}
