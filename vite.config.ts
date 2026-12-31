import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig} from 'vite';
import sitemapPlugin from './vite-plugin-sitemap.mjs';

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      sitemapPlugin(),
    ],
    // Pre-bundle pre-installed React hook libraries at boot so lazy discovery
    // with HMR disabled cannot split React across mismatched .vite/deps hashes.
    optimizeDeps: {
      include: ['react', 'react-dom', 'react-dom/client', 'lucide-react'],
    },
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    build: {
      // Optimize chunk splitting for better caching (Vite 8/Rolldown compatible)
      rollupOptions: {
        output: {
          // Use manualChunks function for Rolldown compatibility
          manualChunks: (id) => {
            if (id.includes('node_modules')) {
              if (id.includes('react') || id.includes('react-dom')) {
                return 'vendor-react';
              }
              if (id.includes('react-router-dom')) {
                return 'vendor-router';
              }
              if (id.includes('lucide-react')) {
                return 'vendor-ui';
              }
              if (id.includes('@supabase/supabase-js')) {
                return 'vendor-supabase';
              }
              if (id.includes('zod') || id.includes('date-fns')) {
                return 'vendor-utils';
              }
              // Other node_modules
              return 'vendor-other';
            }
          },
          // Improve chunk naming for caching
          chunkFileNames: 'assets/js/[name]-[hash].js',
          entryFileNames: 'assets/js/[name]-[hash].js',
          assetFileNames: (assetInfo) => {
            const name = assetInfo.name ?? 'asset';
            const info = name.split('.');
            const ext = info[info.length - 1];
            if (/\.(png|jpe?g|gif|svg|webp|avif|woff2?)$/.test(name)) {
              return `assets/media/[name]-[hash].${ext}`;
            }
            if (/\.css$/.test(name)) {
              return `assets/css/[name]-[hash].${ext}`;
            }
            return `assets/[name]-[hash].${ext}`;
          },
        },
      },
      // Enable CSS code splitting
      cssCodeSplit: true,
      // Minify with esbuild (faster) or terser (smaller)
      minify: 'esbuild',
      // Generate sourcemaps for production debugging
      sourcemap: false,
      // Chunk size warning limit
      chunkSizeWarningLimit: 500,
    },
    server: {
      host: '0.0.0.0',
      // Allow the sandbox live-preview host (*.e2b.app) and localhost.
      allowedHosts: ['.e2b.app', 'localhost'],
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
