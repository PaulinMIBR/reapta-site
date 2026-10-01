/// <reference types="vitest/config" />
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      output: {
        // Arquivos separados: bibliotecas e catálogo mudam pouco, então ficam
        // no cache do navegador mesmo quando o código das páginas muda.
        manualChunks(id) {
          if (id.includes('catalog.json')) return 'catalogo'
          if (id.includes('node_modules')) return 'bibliotecas'
        },
      },
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    css: false,
  },
})
