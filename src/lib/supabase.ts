import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn(
    '[supabase] Faltan VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY — usando cliente de relleno. ' +
    'El login demo (@aduanas.gob.do, @contribuyente.dga.gob.do) funciona igual; cualquier llamada real a Supabase fallará.'
  );
}

// createClient exige una URL/clave válidas o lanza al importar el módulo, lo que
// tumba toda la app antes del primer render. Con relleno, el import nunca falla;
// solo las llamadas reales a Supabase (fuera de modo demo) devolverán error de red.
export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseAnonKey || 'placeholder-anon-key'
);
