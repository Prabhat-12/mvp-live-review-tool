import react from "@vitejs/plugin-react";
import path from "path";
import tailwind from "tailwindcss";
import { defineConfig } from "vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  base: "/",
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  css: {
    postcss: {
      plugins: [tailwind()],
    },
  },
  // Forward Netlify's build-time env vars to the browser bundle.
  // process.env.BRANCH is the git branch name set automatically by Netlify
  // (e.g. "main", "develop", "tool/an/orbitfy-prepstream"). It is empty
  // when running locally, which causes the badge to fall back to VITE_APP_ENV.
  define: {
    __NETLIFY_BRANCH__: JSON.stringify(process.env.BRANCH ?? ""),
  },
  test: {
    environment: "jsdom",
    setupFiles: ["./src/test/setup.ts"],
    globals: true,
  },
});
