import { defineConfig } from 'vite'

export default defineConfig({
  base: './',
  server: { host: '0.0.0.0', port: 5173, strictPort: true, allowedHosts: true },
  preview: { host: '0.0.0.0', port: 5173, allowedHosts: true, strictPort: true },
  // build straight into /docs so GitHub Pages can serve it from a branch folder
  build: { outDir: 'docs', assetsDir: 'assets', emptyOutDir: true }
})
