import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwind from '@tailwindcss/vite';
import { resolve } from 'node:path';

// Local preview build: same client code, Devvit client APIs replaced by browser stand-ins.
export default defineConfig({
  root: resolve(import.meta.dirname, '../src/client'),
  plugins: [react(), tailwind()],
  resolve: { alias: { '@devvit/web/client': resolve(import.meta.dirname, 'mocks/client.ts') } },
  build: {
    outDir: resolve(import.meta.dirname, '../dist-preview'),
    emptyOutDir: true,
    rollupOptions: { input: { game: resolve(import.meta.dirname, '../src/client/game.html'), splash: resolve(import.meta.dirname, '../src/client/splash.html') } },
  },
});
