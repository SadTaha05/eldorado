import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import components from 'unplugin-vue-components/vite'
import { ElementPlusResolver } from 'unplugin-vue-components/resolvers'

const BACKEND = 'http://localhost:3000'

export default defineConfig({
  plugins: [
    vue(),
    // Takes only those Element Plus components that our pages really use, so the website stays small
    components({ dirs: [], dts: false, resolvers: [ElementPlusResolver({ importStyle: false })] }),
  ],
  resolve: {
    // "@/api/http" means "src/api/http"
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  optimizeDeps: { include: ['element-plus/es'] },
  server: {
    port: 5173,
    // The browser talks only to port 5173. Vite passes these requests on to the backend.
    proxy: {
      '/api': BACKEND,
      '/uploads': BACKEND,
      '/socket.io': { target: BACKEND, ws: true }, // the live connection
    },
  },
  build: {
    rolldownOptions: {
      output: {
        // Packages change less often than our code, so browsers can keep these files longer
        codeSplitting: {
          groups: [
            { name: 'element-plus', test: /node_modules[\\/](element-plus|@element-plus)/ },
            { name: 'vue', test: /node_modules[\\/](vue|@vue|vue-router|pinia)[\\/]/ },
          ],
        },
      },
    },
  },
  test: { include: ['tests/**/*.test.js'] },
})
