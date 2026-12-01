import { fileURLToPath, URL } from "node:url";

import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import vueDevTools from "vite-plugin-vue-devtools";

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue(), vueDevTools()],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  server: {
    port: 3001,
    proxy: {
      "/api": "http://localhost:4000",
      "/graphql": "http://localhost:4000",
    },
  },
  build: {
    rolldownOptions: {
      output: {
        // Ramverkskoden (vue, urql, pinia) ändras sällan. Med ett eget filnamn
        // stannar den i webbläsarens cache efter en deploy, medan bara vår egen kod hämtas om.
        advancedChunks: {
          groups: [
            {
              name: "vendor",
              test: /node_modules[\\/](vue|@vue|vue-router|pinia|@urql|urql|graphql|wonka)[\\/]/,
            },
          ],
        },
      },
    },
  },
  test: {
    environment: "happy-dom",
    setupFiles: ["./vitest-setup.js"],
  },
});
