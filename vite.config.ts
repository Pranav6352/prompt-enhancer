import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import path from "node:path";

export default defineConfig({
  root: "frontend",
  envDir: path.resolve("."),
  build: { outDir: "../dist", emptyOutDir: true },
  plugins: [react()],
  base: "./",
  server: { fs: { deny: [".env", ".env.*", "**/.git/**", "**/*.pem", "**/*.jks", "**/*.keystore"] } },
});
