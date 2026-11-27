import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// See: https://vite.dev/config/
export default defineConfig(({ command }) => ({
  plugins: [react()],
  // GitHub Pages serves the site from https://viktorjonsson95.github.io/tablut/,
  // so the built files must use /tablut/ as base path. The dev server keeps "/".
  // See: https://vite.dev/guide/static-deploy#github-pages
  base: command === "build" ? "/tablut/" : "/",
}));
