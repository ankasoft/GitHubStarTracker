import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
      },
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'react-router-dom'],
          ui: ['@headlessui/react', 'clsx'],
          charts: ['recharts'],
          markdown: ['react-markdown', 'rehype-sanitize'],
          database: ['dexie'],
          utils: ['axios', 'date-fns', 'zustand', 'i18next', 'react-i18next'],
        },
      },
    },
  },
});
