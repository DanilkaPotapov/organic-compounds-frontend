import { readFileSync } from "node:fs";
import { defineConfig, loadEnv, searchForWorkspaceRoot } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, ".", "ORGANIC_");
  const pages = mode === "pages";
  const proxy = {
    "/api": { target: env.ORGANIC_API || "http://127.0.0.1:3004", changeOrigin: true },
    "/s3": {
      target: env.ORGANIC_S3 || "http://127.0.0.1:9010",
      changeOrigin: true,
      rewrite: (path: string) => path.replace(/^\/s3/, ""),
    },
  };
  return {
    base: pages ? "/organic-compounds-frontend/" : "/",
    plugins: [react(), VitePWA({
      registerType: "autoUpdate",
      manifest: {
        id: "./", name: "Органические соединения", short_name: "Соединения",
        description: "Каталог органических соединений с фильтром по числу атомов углерода",
        lang: "ru", start_url: "./", scope: "./", display: "standalone",
        theme_color: "#00B4D8", background_color: "#EDF4F7",
        icons: [192, 512].map(size => ({ src: "icon-" + size + ".png", sizes: size + "x" + size, type: "image/png", purpose: "any maskable" })),
      },
      workbox: {
        globPatterns: ["**/*.{html,js,css,svg,png,mp4,webm,webmanifest}"],
        navigateFallbackDenylist: [/^\/api(?:\/|$)/, /^\/s3(?:\/|$)/],
        cleanupOutdatedCaches: true,
      },
    })],
    server: { proxy,
      fs: { allow: [searchForWorkspaceRoot(process.cwd())], deny: [".env", ".env.*", "*.{crt,pem,key}", "**/.git/**", "**/.certs/**"] },
      host: mode === "lan" ? "0.0.0.0" : "localhost", port: 5177, strictPort: true,
      https: mode === "lan" ? { key: readFileSync(".certs/server.key"), cert: readFileSync(".certs/server.crt") } : undefined,
    },
    preview: { proxy },
  };
});
