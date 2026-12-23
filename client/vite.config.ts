import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // Permintaan ke /api diteruskan ke server Express
    proxy: { '/api': 'http://localhost:3000' },
  },
  test: { environment: 'jsdom' },
})
