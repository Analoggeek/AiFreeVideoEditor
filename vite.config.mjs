import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { agentDiscoveryLinkHeader, agentDiscoveryPlugin } from "./scripts/agent-discovery.mjs";

const projectRoot = fileURLToPath(new URL(".", import.meta.url));
const isolationHeaders = {
  "Cross-Origin-Opener-Policy": "same-origin",
  "Cross-Origin-Embedder-Policy": "credentialless",
  "Cross-Origin-Resource-Policy": "cross-origin",
  Link: agentDiscoveryLinkHeader,
};

function editorRouteMiddleware() {
  return {
    name: "cutaura-editor-routes",
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        if (req.url === "/editor" || req.url === "/editor/") {
          req.url = "/editor.html";
        } else if (req.url?.startsWith("/editor?")) {
          req.url = req.url.replace("/editor?", "/editor.html?");
        }
        next();
      });
    },
    configurePreviewServer(server) {
      server.middlewares.use((req, _res, next) => {
        if (req.url === "/editor" || req.url === "/editor/") {
          req.url = "/editor.html";
        } else if (req.url?.startsWith("/editor?")) {
          req.url = req.url.replace("/editor?", "/editor.html?");
        }
        next();
      });
    },
  };
}

export default defineConfig({
  base: process.env.GITHUB_PAGES === "true" ? "/AiFreeVideoEditor/" : "/",
  build: {
    rollupOptions: {
      input: {
        main: resolve(projectRoot, "index.html"),
        editor: resolve(projectRoot, "editor.html"),
      },
      output: {
        onlyExplicitManualChunks: true,
        manualChunks(id) {
          if (/\/node_modules\/(?:react|react-dom|scheduler)\//.test(id)) return "react-runtime";
          if (/\/src\/(?:i18n|i18nCompletion|i18nMessages|i18nMessageRuntime)\.js$/.test(id)) return "editor-copy";
        },
      },
    },
  },
  test: {
    include: ["src/**/*.test.{js,jsx}"],
    coverage: {
      include: ["src/**/*.{js,jsx,ts,tsx}"],
      exclude: ["src/**/*.test.*", "src/**/__fixtures__/**"],
    },
  },
  optimizeDeps: {
    include: ["react", "react-dom/client"],
  },
  worker: {
    format: "es",
  },
  server: {
    host: "0.0.0.0",
    allowedHosts: true,
    headers: isolationHeaders,
    warmup: {
      clientFiles: ["./src/website/main.jsx", "./src/main.jsx"],
    },
  },
  preview: {
    host: "0.0.0.0",
    allowedHosts: true,
    headers: isolationHeaders,
  },
  plugins: [editorRouteMiddleware(), agentDiscoveryPlugin(), react()],
});
