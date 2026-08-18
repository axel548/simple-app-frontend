import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// In development, proxy /api calls to the backend directly.
// In production (Docker), Nginx handles the /api proxy — this block has no effect there.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/api": {
        target: "http://localhost:3000",
        changeOrigin: true,
      },
    },
  },
});
