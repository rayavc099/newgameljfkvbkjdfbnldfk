import { defineConfig } from 'vite'

export default defineConfig({
  base: './',
  server: { host: '0.0.0.0', port: 5173, strictPort: true, allowedHosts: true },
  preview: { host: '0.0.0.0', port: 5173, allowedHosts: true, strictPort: true },
  build: { outDir: 'dist', assetsDir: 'assets' }
})
