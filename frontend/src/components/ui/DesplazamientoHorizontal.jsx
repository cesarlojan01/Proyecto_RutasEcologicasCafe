import React, { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Contenedor con desplazamiento horizontal y DOS barras: una arriba y otra
 * abajo del contenido.
 *
 * Sirve para tablas anchas, donde la barra del navegador queda solo al pie: si
 * la tabla es más alta que la pantalla hay que bajar hasta el final para poder
 * desplazarla de lado. La barra de arriba es un contenedor vacío con el mismo
 * ancho que el contenido, y su scroll se sincroniza con el real en los dos
 * sentidos, así arrastrar cualquiera de las dos mueve la tabla.
 *
 * Ambas barras se muestran solo cuando el contenido desborda; si cabe entero,
 * no aparecen y no ocupan espacio.
 */
export default function DesplazamientoHorizontal({ children, className = '', etiqueta }) {
  const refContenido = useRef(null);
  const refBarraSuperior = useRef(null);
  const [anchoContenido, setAnchoContenido] = useState(0);
  const [desbordado, setDesbordado] = useState(false);

  /**
   * Evita el bucle de rebote: al sincronizar una barra con la otra se dispara
   * el onScroll de la segunda, que querría volver a mover la primera.
   */
  const sincronizando = useRef(false);

  // Mide el contenido y vuelve a medirlo cuando cambia de tamaño (cambia el
  // filtro de la tabla, se redimensiona la ventana, colapsa el menú...).
  useEffect(() => {
    const contenedor = refContenido.current;
    if (!contenedor) return undefined;

    const medir = () => {
      setAnchoContenido(contenedor.scrollWidth);
      // +1 px de tolerancia: los anchos fraccionarios del zoom del navegador
      // hacen que scrollWidth supere a clientWidth en menos de un pixel.
      setDesbordado(contenedor.scrollWidth > contenedor.clientWidth + 1);
    };

    medir();

    if (typeof ResizeObserver === 'undefined') return undefined;
    const observador = new ResizeObserver(medir);
    observador.observe(contenedor);
    // También el hijo: la tabla crece por dentro sin que cambie el contenedor.
    if (contenedor.firstElementChild) observador.observe(contenedor.firstElementChild);
    return () => observador.disconnect();
  }, [children]);

  const sincronizar = useCallback((origen, destino) => {
    if (sincronizando.current || !origen || !destino) return;
    sincronizando.current = true;
    destino.scrollLeft = origen.scrollLeft;
    // Se libera en el siguiente fotograma, cuando ya se emitió el onScroll
    // que provocó este ajuste.
    window.requestAnimationFrame(() => {
      sincronizando.current = false;
    });
  }, []);

  return (
    <div className={className}>
      {desbordado && (
        <div
          ref={refBarraSuperior}
          onScroll={() => sincronizar(refBarraSuperior.current, refContenido.current)}
          // aria-hidden: es un duplicado visual de la barra de abajo; para un
          // lector de pantalla no aporta nada y solo añadiría ruido.
          aria-hidden="true"
          className="barra-desplazamiento overflow-x-auto overflow-y-hidden border-b border-outline-variant/40
            bg-surface-container-low/40"
        >
          <div style={{ width: anchoContenido, height: 1 }} />
        </div>
      )}

      <div
        ref={refContenido}
        onScroll={() => sincronizar(refContenido.current, refBarraSuperior.current)}
        role={desbordado ? 'region' : undefined}
        aria-label={desbordado ? etiqueta : undefined}
        // tabIndex cuando desborda: permite desplazar con el teclado, que es
        // la única vía para quien no usa ratón.
        tabIndex={desbordado ? 0 : undefined}
        className="barra-desplazamiento overflow-x-auto focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
      >
        {children}
      </div>
    </div>
  );
}
