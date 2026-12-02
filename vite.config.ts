import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, ".", "ORGANIC_");
  return {
    plugins: [react()],
    base: "./",
    server: {
      proxy: {
        "/api": {
          target: env.ORGANIC_API || "http://localhost:3004",
          changeOrigin: true,
        },
        "/s3": {
          target: env.ORGANIC_S3 || "http://localhost:9010",
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/s3/, ""),
        },
      },
    },
  };
});
