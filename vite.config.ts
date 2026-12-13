import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

const host = process.env.TAURI_DEV_HOST;

export default defineConfig({
  base: './',
  plugins: [viteSingleFile()],
  clearScreen: false,
  server: {
    port: 1420,
    strictPort: true,
    host: host || false,
    hmr: host
      ? {
          protocol: 'ws',
          host,
          port: 1421,
        }
      : undefined,
    watch: {
      ignored: ['**/src-tauri/**'],
    },
  },
  build: {
    target: ['es2021', 'chrome105', 'safari13'],
    minify: 'esbuild',
    sourcemap: false,
    assetsInlineLimit: 100_000_000,
    cssCodeSplit: false,
  },
});
