import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Le porte sono sovrascrivibili da dev.sh (BACKEND_PORT / FRONTEND_PORT).
const backendPort = process.env.BACKEND_PORT || '8000'
const frontendPort = Number(process.env.FRONTEND_PORT || 5173)

export default defineConfig({
  plugins: [react()],
  server: {
    port: frontendPort,
    proxy: {
      '/api': `http://localhost:${backendPort}`,
    },
  },
})
