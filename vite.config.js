import { defineConfig } from 'vite';

export default defineConfig({
  server: {
    host: '0.0.0.0',
    port: 5173,
    allowedHosts: true
  },
  build: {
    target: ['es2020', 'chrome90'],
    chunkSizeWarningLimit: 2500
  },
  optimizeDeps: {
    exclude: ['pdfjs-dist']
  }
});
