import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// In development, /data is served from ../data (snapshots built by atlas.py).
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: { "/data": "http://127.0.0.1:8765", "/api": "http://127.0.0.1:8765" },
  },
});
