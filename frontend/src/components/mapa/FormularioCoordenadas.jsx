import React, { useEffect, useState } from 'react';
import Campo, { Entrada } from '../ui/Campo';
import Boton from '../ui/Boton';

const VACIO = { origenLat: '', origenLng: '', destinoLat: '', destinoLng: '' };

/**
 * Alternativa al clic en el mapa: escribir las cuatro coordenadas a mano
 * (por ejemplo copiadas de Google Maps o de la ficha de una finca).
 */
export default function FormularioCoordenadas({ origen, destino, onAplicar, onLimpiar }) {
  const [form, setForm] = useState(VACIO);
  const [error, setError] = useState(null);

  // Se sincroniza con lo que haya marcado en el mapa, para poder afinar a mano.
  useEffect(() => {
    setForm({
      origenLat: origen?.lat ?? '',
      origenLng: origen?.lng ?? '',
      destinoLat: destino?.lat ?? '',
      destinoLng: destino?.lng ?? '',
    });
  }, [origen, destino]);

  const cambiar = (e) => setForm((previo) => ({ ...previo, [e.target.name]: e.target.value }));

  const aplicar = () => {
    const valores = [form.origenLat, form.origenLng, form.destinoLat, form.destinoLng];
    if (valores.some((v) => String(v).trim() === '')) {
      setError('Completa las cuatro coordenadas.');
      return;
    }
    const numeros = valores.map(Number);
    if (numeros.some(Number.isNaN)) {
      setError('Las coordenadas deben ser números, por ejemplo -3.99313 y -79.20422.');
      return;
    }
    const [oLat, oLng, dLat, dLng] = numeros;
    if (Math.abs(oLat) > 90 || Math.abs(dLat) > 90 || Math.abs(oLng) > 180 || Math.abs(dLng) > 180) {
      setError('Latitud entre -90 y 90; longitud entre -180 y 180.');
      return;
    }
    setError(null);
    onAplicar({ origen: { lat: oLat, lng: oLng }, destino: { lat: dLat, lng: dLng } });
  };

  const limpiar = () => {
    setForm(VACIO);
    setError(null);
    onLimpiar();
  };

  return (
    <div className="flex flex-col gap-space-sm">
      <div className="grid grid-cols-2 gap-space-sm">
        <Campo etiqueta="Latitud finca">
          <Entrada name="origenLat" type="number" step="any" placeholder="-3.99313" value={form.origenLat} onChange={cambiar} />
        </Campo>
        <Campo etiqueta="Longitud finca">
          <Entrada name="origenLng" type="number" step="any" placeholder="-79.20422" value={form.origenLng} onChange={cambiar} />
        </Campo>
        <Campo etiqueta="Latitud planta">
          <Entrada name="destinoLat" type="number" step="any" placeholder="-3.98889" value={form.destinoLat} onChange={cambiar} />
        </Campo>
        <Campo etiqueta="Longitud planta">
          <Entrada name="destinoLng" type="number" step="any" placeholder="-79.36111" value={form.destinoLng} onChange={cambiar} />
        </Campo>
      </div>

      {error && <p className="text-label-sm text-error">{error}</p>}

      <div className="flex gap-space-sm">
        <Boton variante="secundaria" tamano="sm" icono="pin_drop" onClick={aplicar}>
          Usar estas coordenadas
        </Boton>
        <Boton variante="fantasma" tamano="sm" icono="restart_alt" onClick={limpiar}>
          Limpiar
        </Boton>
      </div>
    </div>
  );
}
