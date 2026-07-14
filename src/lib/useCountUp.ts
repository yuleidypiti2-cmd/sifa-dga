import { useEffect, useRef, useState } from 'react';

/* Anima un número entero desde 0 hasta `target` al montar (o cuando cambia el
   target). Respeta prefers-reduced-motion mostrando el valor final de inmediato. */
export function useCountUp(target: number, durationMs = 800) {
  const [value, setValue] = useState(0);
  const frameRef = useRef<number>();

  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion || durationMs <= 0) {
      setValue(target);
      return;
    }

    const start = performance.now();
    const from = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const pct = Math.min(1, elapsed / durationMs);
      const eased = 1 - Math.pow(1 - pct, 3); // ease-out cubic
      setValue(Math.round(from + (target - from) * eased));
      if (pct < 1) frameRef.current = requestAnimationFrame(tick);
    };
    frameRef.current = requestAnimationFrame(tick);

    return () => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- sólo se re-dispara cuando cambia el target real
  }, [target, durationMs]);

  return value;
}
