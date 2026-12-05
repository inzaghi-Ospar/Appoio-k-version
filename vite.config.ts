import { defineConfig } from "vite";
import dyadComponentTagger from "@dyad-sh/react-vite-component-tagger";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig(({ mode }) => ({
  base: "./",
  server: {
    host: "::",
    port: 8080,
  },
  plugins: [dyadComponentTagger(), react()],
  build: {
    // Minificação agressiva para reduzir bundle size em celulares fracos
    minify: "esbuild",
    sourcemap: false, // desativa source maps em produção (economiza espaço)
    rollupOptions: {
      output: {
        manualChunks: {
          react: ["react", "react-dom"],
          supabase: ["@supabase/supabase-js"],
          lucide: ["lucide-react"],
        },
        // Nomes de chunk mais curtos
        chunkFileNames: (chunkInfo) => {
          return `js/[name]-[hash].js`;
        },
      },
    },
    // Remove console.logs e debugger em produção
    terserOptions: {
      compress: {
        drop_console: true,
        drop_debugger: true,
      },
    },
  },
  resolve: {
    dedupe: ["react", "react-dom"],
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  // Otimiza dependências para pré-bundling mais rápido
  optimizeDeps: {
    include: ["react", "react-dom", "react-router-dom", "@supabase/supabase-js", "lucide-react"],
  },
}));