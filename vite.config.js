import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    open: true,
  },
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: "vendor-react", test: /node_modules[\\/](react|react-dom|react-router|zustand)/ },
            { name: "vendor-query", test: /node_modules[\\/]@tanstack/ },
            { name: "vendor-charts", test: /node_modules[\\/](chart\.js|react-chartjs-2)/ },
          ],
        },
      },
    },
  },
});
