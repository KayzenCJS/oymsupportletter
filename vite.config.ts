import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => ({
  // GitHub Pages sirve el sitio en https://kayzencjs.github.io/oymsupportletter/
  base: mode === 'github' ? '/oymsupportletter/' : '/',
  plugins: [react()],
  server: {
    port: 5173,
    // Permite acceder desde túneles (ngrok) cuyo dominio cambia en cada inicio.
    allowedHosts: true,
    proxy: {
      '/api': {
        target: 'http://localhost:8787',
        changeOrigin: true,
      },
    },
  },
  preview: {
    port: 5173,
    allowedHosts: true,
  },
}))
