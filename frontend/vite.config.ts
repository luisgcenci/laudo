import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Port 5173 is the only origin the API allows (ask-api CORS).
export default defineConfig({
  plugins: [react()],
  server: { port: 5173, strictPort: true },
})
