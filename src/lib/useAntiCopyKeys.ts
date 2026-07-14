import { useEffect } from 'react';

/**
 * Bloquea Ctrl/Cmd+C, Ctrl/Cmd+A, Ctrl/Cmd+U, F12 y Ctrl/Cmd+Shift+I mientras `active` es true.
 * Pensado para pantallas de simulador/evaluaciones, no para uso global del sitio.
 */
export function useAntiCopyKeys(active: boolean) {
  useEffect(() => {
    if (!active) return;

    const handler = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      const mod = e.ctrlKey || e.metaKey;
      const blocked =
        (mod && ['c', 'a', 'u'].includes(key)) ||
        key === 'f12' ||
        (mod && e.shiftKey && key === 'i');
      if (blocked) {
        e.preventDefault();
        e.stopPropagation();
      }
    };

    document.addEventListener('keydown', handler, true);
    return () => document.removeEventListener('keydown', handler, true);
  }, [active]);
}
