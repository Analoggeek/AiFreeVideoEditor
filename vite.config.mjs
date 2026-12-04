import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { agentDiscoveryLinkHeader, agentDiscoveryPlugin } from "./scripts/agent-discovery.mjs";

const projectRoot = fileURLToPath(new URL(".", import.meta.url));
const basePath = process.env.GITHUB_PAGES === "true" ? "/AiFreeVideoEditor/" : "/";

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

function rewriteBasePathsPlugin(base) {
  const cleanBase = base.endsWith("/") ? base : `${base}/`;
  const rewriteText = (code) => {
    if (cleanBase === "/") return code;
    return code
      .replace(/(["'`(])\/(assets|icons|vendor|fonts)\//g, `$1${cleanBase}$2/`)
      .replace(/(["'`])\/(assets|icons|vendor|fonts)(["'`])/g, `$1${cleanBase}$2$3`);
  };
  return {
    name: "cutaura-rewrite-base-paths",
    enforce: "post",
    generateBundle(_options, bundle) {
      if (cleanBase === "/") return;
      for (const item of Object.values(bundle)) {
        if (item.type === "chunk" && typeof item.code === "string") {
          item.code = rewriteText(item.code);
        } else if (
          item.type === "asset" &&
          /\.(css|js|mjs|html)$/i.test(item.fileName) &&
          typeof item.source === "string"
        ) {
          item.source = rewriteText(item.source);
        }
      }
    },
  };
}

export default defineConfig({
  base: basePath,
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
      clientFiles: ["./src/main.jsx"],
    },
  },
  preview: {
    host: "0.0.0.0",
    allowedHosts: true,
    headers: isolationHeaders,
  },
  plugins: [editorRouteMiddleware(), agentDiscoveryPlugin(), react(), rewriteBasePathsPlugin(basePath)],
});
