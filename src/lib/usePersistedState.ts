import { useEffect, useState } from 'react';

/* Evento interno para sincronizar todas las instancias de usePersistedState que
   comparten la misma key dentro de la misma pestaña — localStorage por sí solo
   no re-renderiza otros componentes montados (el evento nativo "storage" solo
   dispara en OTRAS pestañas, no en la que hizo el cambio). */
function dispatchLocalChange(key: string, value: unknown) {
  window.dispatchEvent(new CustomEvent(`local-storage:${key}`, { detail: value }));
}

export function usePersistedState<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => {
    if (typeof window === 'undefined') return initial;
    const stored = localStorage.getItem(key);
    if (stored === null) return initial;
    try {
      return JSON.parse(stored) as T;
    } catch {
      return initial;
    }
  });

  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value));
    dispatchLocalChange(key, value);
  }, [key, value]);

  // Mantiene sincronizadas todas las instancias que usan la misma key (ej. el estado
  // de la Inducción General, leído tanto por el Sidebar como por la página de Inducción).
  useEffect(() => {
    const handler = (e: Event) => {
      setValue((e as CustomEvent<T>).detail);
    };
    window.addEventListener(`local-storage:${key}`, handler);
    return () => window.removeEventListener(`local-storage:${key}`, handler);
  }, [key]);

  return [value, setValue] as const;
}
