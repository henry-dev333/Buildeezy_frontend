import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";

export default defineConfig({
  plugins: [react()],
  server: {
    fs: {
      allow: [".."],
    },
    watch: {
      usePolling: true,
      interval: 1000,
      ignored: ["**/node_modules/**"], // don't watch deps
    },
  },
  css: {
    preprocessorOptions: {
      scss: {
        api: "modern-compiler", // or "modern"
      },
    },
  },
  build: {
    chunkSizeWarningLimit: 1600,
    rollupOptions: {
      maxParallelFileOps: 2,
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom'],
          'mui-core': ['@mui/material', '@mui/system'],
          'mui-icons': ['@mui/icons-material'],
          'routing': ['react-router-dom'],
          'redux': ['redux', '@reduxjs/toolkit'],
          'firebase': ['firebase/app', 'firebase/auth', 'firebase/firestore']
        },
      },
    },
    minify: false,
  },
  optimizeDeps: {
    include: ["react", "react-dom", "@mui/icons-material"], // ✅ pre-bundle icons
    esbuildOptions: {
      target: "es2020",
    },
  },
  esbuild: {
    logLevel: 'error',
  },
});
