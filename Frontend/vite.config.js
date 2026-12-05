import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";

export default defineConfig(({ command, mode }) => ({
  // Build demo dipakai untuk GitHub Pages (path project), jadi aset memakai
  // path relatif agar berjalan di domain maupun subfolder mana pun.
  base: command === "build" && mode === "demo" ? "./" : "/",
  plugins: [react()],
  server: {
    proxy: {
      "/api": "http://localhost:4000",
    },
  },
  build: {
    rollupOptions: {
      input: {
        // Dua halaman terpisah: situs booking dan panel admin.
        main: fileURLToPath(new URL("./index.html", import.meta.url)),
        admin: fileURLToPath(new URL("./admin.html", import.meta.url)),
      },
    },
  },
}));