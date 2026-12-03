import { defineConfig } from 'vite';

export default defineConfig({
  clearScreen: false,
  base: './',
  server: {
    port: 1420,
    strictPort: true
  },
  build: {
    target: ['es2021', 'chrome105', 'safari13'],
    outDir: 'dist',
    minify: 'esbuild',
    sourcemap: false
  }
});
