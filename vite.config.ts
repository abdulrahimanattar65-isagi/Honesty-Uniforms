
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { cpSync } from 'node:fs';
import { resolve, sep } from 'node:path';

export default defineConfig({
  base: '/Honesty-Uniforms/',

  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'original-company-assets',
      closeBundle() {
        cpSync(
          resolve('assets/images'),
          resolve('dist/assets/images'),
          {
            recursive: true,
            filter: path => !path.includes(`${sep}optimized`)
          }
        );
      }
    }
  ],

  publicDir: false,

  server: {
    host: '127.0.0.1',
    port: 5173
  },

  build: {
    outDir: 'dist',
    rollupOptions: {
      output: {
        manualChunks: {
          react: ['react', 'react-dom', 'react-router-dom'],
          motion: ['motion/react'],
          gsap: ['gsap', 'gsap/ScrollTrigger']
        }
      }
    }
  }
});
