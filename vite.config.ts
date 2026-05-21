import react from "@vitejs/plugin-react";
import path from "path";
import tailwind from "tailwindcss";
import { defineConfig, loadEnv } from "vite";

function supabaseEnvCheck(mode: string) {
  return {
    name: "supabase-env-check",
    configureServer() {
      const env = loadEnv(mode, process.cwd(), "");
      const url = env.VITE_SUPABASE_URL?.trim();
      const key =
        env.VITE_SUPABASE_ANON_KEY?.trim() ||
        env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim();
      if (url && key && url.startsWith("http")) {
        console.log(`[mvp-review] Supabase: ${url}`);
      } else {
        console.warn(
          "[mvp-review] Supabase env missing. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env.local, then restart npm run dev.",
        );
      }
    },
  };
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [react(), supabaseEnvCheck(mode)],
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
}));
