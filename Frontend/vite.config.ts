import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import viteImagemin from 'vite-plugin-imagemin';
import path from 'path';
import { apiPlugin } from './vite/apiPlugin';
import { pageMetaPlugin } from './vite/pageMetaPlugin';

export default defineConfig({
  plugins: [
    react(),
    pageMetaPlugin(),
    apiPlugin(),
    viteImagemin({
      gifsicle: { optimizationLevel: 7 },
      optipng: { optimizationLevel: 7 },
      mozjpeg: { quality: 80 },
      svgo: { plugins: [{ name: 'removeViewBox', active: false }] },
    }),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
    // Page tests render whole pages, which can take over 5 seconds on a busy computer
    testTimeout: 20_000,
  },
});
