import { svelte } from "@sveltejs/vite-plugin-svelte";
import { defineConfig } from "vite";

/**
 * The client (docs/decisions/0012): built into dist/, which the server serves at `/`. In
 * development Vite serves it on port 5173 and the client talks to the server on 2567.
 */
export default defineConfig({
  plugins: [svelte()],
  server: { port: 5173, strictPort: true },
  build: { outDir: "dist", emptyOutDir: true, target: "es2023" },
});
