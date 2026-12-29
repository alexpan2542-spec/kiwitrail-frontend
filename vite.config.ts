import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // In development, send every /api request to the FastAPI backend.
    // The browser only talks to localhost:5174, so there is no CORS problem,
    // and the code can use relative URLs like fetch('/api/trails/search?q=tong').
    proxy: {
      '/api': process.env.API_URL ?? 'http://localhost:8001',
    },
  },
})
