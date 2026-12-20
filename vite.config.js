import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 3000,
    strictPort: true,
  },
  build: {
    sourcemap: false,
    rollupOptions: {
      output: {
        // Keep the PDF engine out of the main application bundle. It is only
        // needed by document-reading tools and can be fetched when those tools load.
        manualChunks(id) {
          if (id.includes('/node_modules/pdfjs-dist/') || id.includes('\\\\node_modules\\\\pdfjs-dist\\\\')) {
            return 'pdf-reader'
          }
        },
      },
    },
  },
})
