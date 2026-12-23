import { randomUUID } from "node:crypto"
import { readFileSync } from "node:fs"
import { resolve } from "node:path"

import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"
import { imagetools } from "vite-imagetools"

import { alias } from "./aliases.js"

const buildVersion = randomUUID()
// The lite edition (npm run build:lite) is hosted by another site: it ships only the app page,
// under that site's own title, and links to that site's policies instead of these pages.
const liteEdition = process.env.VITE_WBM_LITE === "1"
const liteTitle = "Where Winds Meet Gear Calculator - Optimize Your Build"
const liteDescription =
  "Use the Where Winds Meet Gear Calculator to plan your gear, compare stats, optimize equipment, and build the perfect character for your playstyle."

export default defineConfig(({ command }) => ({
  // Calculation probes create separate Vite servers with the default cache path.
  cacheDir: "node_modules/.vite-app",
  optimizeDeps: { entries: ["index.html"] },
  resolve: { alias },
  plugins: [
    react(),
    imagetools(),
    {
      name: "lite-edition-html",
      transformIndexHtml(html) {
        if (!liteEdition) return html
        const seo = (name: string) => readFileSync(resolve(import.meta.dirname, "lite", name), "utf8")
        return html
          .replace("</head>", () => `${seo("seo-head.html")}  </head>`)
          .replace('<div id="root"></div>', () => `<div id="root"></div>\n${seo("seo-content.html")}`)
          .replace(/<title>[^<]*<\/title>/, `<title>${liteTitle}</title>`)
          .replace(
            /<meta name="description" content="[^"]*" \/>/,
            `<meta name="description" content="${liteDescription}" />`,
          )
      },
    },
    {
      name: "deployment-version",
      generateBundle() {
        // Shipped unhashed and unminified so the host can edit them in place.
        if (liteEdition) {
          for (const fileName of ["seo.css", "custom.css"]) {
            const source = readFileSync(resolve(import.meta.dirname, "lite", fileName), "utf8")
            this.emitFile({ type: "asset", fileName, source })
          }
        }
        this.emitFile({ type: "asset", fileName: "version.json", source: JSON.stringify({ version: buildVersion }) })
      },
    },
  ],
  define: { __APP_VERSION__: JSON.stringify(buildVersion) },
  base: command === "build" ? (process.env.WBM_BASE ?? "/where-builds-meet/") : "/",
  build: {
    rollupOptions: {
      input: {
        app: resolve(import.meta.dirname, "index.html"),
        ...(liteEdition
          ? {}
          : {
              privacy: resolve(import.meta.dirname, "privacy.html"),
              terms: resolve(import.meta.dirname, "terms.html"),
            }),
      },
      output: {
        manualChunks(id) {
          if (
            id.includes("node_modules/react/") ||
            id.includes("node_modules/react-dom/") ||
            id.includes("node_modules/scheduler/")
          ) {
            return "vendor-react"
          }
          if (id.includes("/data/")) {
            return "game-data"
          }
        },
      },
    },
  },
}))
