import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

const BACKEND = 'http://localhost:3000'

export default defineConfig({
  plugins: [vue()],
  resolve: {
    // "@/api/http" means "src/api/http"
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  server: {
    port: 5173,
    // The browser talks only to port 5173. Vite passes these requests on to the backend.
    proxy: { '/api': BACKEND, '/uploads': BACKEND },
  },
})
