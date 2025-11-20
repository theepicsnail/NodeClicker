import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  // server: {
  //   allowedHosts: ['wg.snail.rocks', 'localhost', '127.0.0.1', '0.0.0.0'],
  //   port: 8000,
  //   host: '0.0.0.0',
  // },
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: './src/setupTests.js',
    globals: true,
  },
})
