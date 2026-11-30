/**
 * Vite configuration for the SPL Visualizer web app.
 * Dev server: http://localhost:5173
 */
import { defineConfig } from "vite";

export default defineConfig({
    // Relative, so the build works at any path: its own GitHub Pages site
    // (/FrequenSee/) and christophermpalmer.com/datascience/frequensee/.
    base: "./",
    root: ".",
    publicDir: "public",
    server: {
        port: 5173,
        open: true,
    },
});
