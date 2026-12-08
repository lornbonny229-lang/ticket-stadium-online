import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // Faster HMR
    hmr: { overlay: false },
    proxy: {
      '/api': {
        target: 'http://localhost:8000',
        changeOrigin: true,
        secure: false,
      },
      '/sanctum': {
        target: 'http://localhost:8000',
        changeOrigin: true,
        secure: false,
      },
    },
  },
  build: {
    // Faster builds
    target: 'esnext',
    minify: 'esbuild',
    rollupOptions: {
      output: {
        // Split vendor chunks for faster subsequent loads
        manualChunks: {
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          'ui-vendor': ['react-hot-toast', 'react-icons'],
          'chart-vendor': ['recharts'],
        },
      },
    },
  },
  // Pre-bundle heavy deps for faster cold start
  optimizeDeps: {
    include: [
      'react', 'react-dom', 'react-router-dom',
      'axios', 'react-hot-toast', 'react-icons/io5',
      'react-icons/fi', 'recharts',
    ],
  },
})
