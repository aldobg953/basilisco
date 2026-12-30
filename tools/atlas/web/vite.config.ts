import { readFileSync } from "node:fs";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Port of the Atlas server comes from tools/atlas/atlas.toml (single source of truth).
const toml = (() => {
  try {
    return readFileSync(new URL("../atlas.toml", import.meta.url), "utf8");
  } catch {
    return "";
  }
})();
const port = Number(/^port\s*=\s*(\d+)/m.exec(toml)?.[1] ?? 8777);

// In development, /data and /api go to the Atlas server (python3 tools/atlas/atlas.py serve).
export default defineConfig({
  plugins: [react()],
  server: { proxy: { "/data": `http://127.0.0.1:${port}`, "/api": `http://127.0.0.1:${port}` } },
});
