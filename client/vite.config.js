import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The Express server (server.js) serves the built app from ../public.
// In development, `npm run dev` proxies API calls to Express on port 3000.
const api = 'http://localhost:3000';

export default defineConfig({
  plugins: [react()],
  build: {
    outDir: '../public',
    emptyOutDir: true
  },
  server: {
    port: 5173,
    proxy: {
      '/auth': api,
      '/student': api,
      '/parent': api,
      '/advisor': api,
      '/hod': api,
      '/floor': api,
      '/health': api
    }
  }
});
