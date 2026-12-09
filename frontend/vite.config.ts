import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Dev server on :3000, sending /api requests to the Express backend on :5000.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    strictPort: true,
    proxy: {
      "/api": "http://127.0.0.1:5000",
    },
  },
});
