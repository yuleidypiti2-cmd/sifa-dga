import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  // Ruta base para GitHub Pages en producción: el sitio se sirve desde
  // https://<usuario>.github.io/sifa-dga/, no desde la raíz del dominio.
  // En desarrollo (npm run dev) se mantiene en "/" para no romper el preview local.
  base: mode === 'production' ? '/sifa-dga/' : '/',
  plugins: [react()],
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
}));
