import { supabase } from './supabase';

/* ══════════════════════════════════════════════════════════════════════════
   VIDEOS DE CAPACITACIÓN — convención de nombres y URLs (Supabase Storage)

   Bucket público único para todos los videos de todas las áreas: "videos".

   Convención de nombre de archivo:
     {modulo}-{NN}-{seccion-slug}.mp4
   donde NN es el número de orden (2 dígitos) de la sección DENTRO de su
   módulo. Ej.: induccion-01-bienvenida.mp4

   `videoFileName` + `videoPublicUrl` generan el nombre y la URL a partir de
   los mismos datos (módulo, orden, slug), así nunca pueden desincronizarse:
   si cambia el orden de una sección, su archivo esperado cambia con ella.
   Reutiliza este mismo patrón para los videos de las demás áreas (Aforo,
   Despacho, etc.) cuando se agreguen — no hace falta inventar uno nuevo.
══════════════════════════════════════════════════════════════════════════ */

export const VIDEOS_BUCKET = 'videos';

export function videoFileName(moduleSlug: string, order: number, sectionSlug: string): string {
  return `${moduleSlug}-${String(order).padStart(2, '0')}-${sectionSlug}.mp4`;
}

export function videoPublicUrl(fileName: string): string {
  return supabase.storage.from(VIDEOS_BUCKET).getPublicUrl(fileName).data.publicUrl;
}
