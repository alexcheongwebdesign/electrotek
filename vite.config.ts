// @lovable.dev/vite-tanstack-config already includes TanStack Start, React, Tailwind,
// tsconfig paths and nitro. Do NOT add those plugins again.
// nitro preset "node_server" builds a plain Node.js server for Hostinger:
//   npm run build  ->  .output/server/index.mjs  (started with `npm start`)
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

// PAGES_BASE is set for the GitHub Pages build (such as /electrotek/). Elsewhere the site is served from /.
const base = process.env["PAGES_BASE"] || "/";

export default defineConfig({
  vite: { base },
  tanstackStart: {
    router: { basepath: base },
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    server: { entry: "server" },
  },
  nitro: { preset: "node_server" },
});
