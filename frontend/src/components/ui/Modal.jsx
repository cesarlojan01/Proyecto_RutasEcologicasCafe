import React, { useEffect } from 'react';
import Icono from './Icono';

/**
 * Diálogo centrado (nivel 3 de elevación del design system). Se cierra con
 * Escape o con clic en el fondo. El pie se pasa en `acciones`.
 */
export default function Modal({
  abierto,
  titulo,
  subtitulo,
  icono,
  onCerrar,
  acciones,
  children,
  ancho = 'max-w-2xl',
}) {
  useEffect(() => {
    if (!abierto) return undefined;
    const alPresionar = (e) => {
      if (e.key === 'Escape') onCerrar?.();
    };
    document.addEventListener('keydown', alPresionar);
    return () => document.removeEventListener('keydown', alPresionar);
  }, [abierto, onCerrar]);

  if (!abierto) return null;

  return (
    <div
      className="fixed inset-0 z-[1000] flex items-start justify-center overflow-y-auto bg-inverse-surface/40 p-space-md backdrop-blur-sm sm:items-center"
      role="dialog"
      aria-modal="true"
      onClick={onCerrar}
    >
      <div
        className={`my-auto w-full ${ancho} overflow-hidden rounded-lg bg-surface-container-lowest shadow-flotante`}
        onClick={(e) => e.stopPropagation()}
      >
        <header className="flex items-start justify-between gap-space-md bg-primary-container px-space-lg py-space-md text-on-primary">
          <div className="flex items-center gap-space-sm">
            {icono && <Icono nombre={icono} tamano={22} className="text-primary-fixed" />}
            <div>
              <h2 className="text-headline-sm tracking-tight">{titulo}</h2>
              {subtitulo && <p className="text-label-sm text-on-primary/80">{subtitulo}</p>}
            </div>
          </div>
          <button
            type="button"
            onClick={onCerrar}
            aria-label="Cerrar"
            className="rounded p-1 text-on-primary/80 transition-colors hover:bg-white/10 hover:text-on-primary"
          >
            <Icono nombre="close" tamano={20} />
          </button>
        </header>

        <div className="scroll-suave max-h-[65vh] overflow-y-auto px-space-lg py-space-md">{children}</div>

        {acciones && (
          <footer className="flex items-center justify-end gap-space-sm border-t border-outline-variant/50 bg-surface-container-low px-space-lg py-space-md">
            {acciones}
          </footer>
        )}
      </div>
    </div>
  );
}
