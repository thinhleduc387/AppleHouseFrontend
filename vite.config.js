import {
  defineConfig,
  loadEnv
} from "vite"
import react from "@vitejs/plugin-react"

export default defineConfig(({
  mode
}) => {
  const env = loadEnv(mode, process.cwd())

  return {
    plugins: [react()],
    server: {
      port: Number(env.VITE_PORT),
      host: true,
      proxy: {
        "/api/categories": {
          target: env.VITE_CATEGORY_API_PROXY_TARGET || "http://localhost:8080",
          changeOrigin: true,
        },
        "/api/auth": {
          target: env.VITE_CATEGORY_API_PROXY_TARGET || "http://localhost:8080",
          changeOrigin: true,
        },
      },
    },
  }
})