import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"
import tailwindcss from "@tailwindcss/vite"

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // Proxy API and auth calls to Express during dev
    proxy: {
      "/auth": "http://localhost:3001",
      "/api": "http://localhost:3001",
    },
  },
})
