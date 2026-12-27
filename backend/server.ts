import express from "express";
import path from "node:path";
import dotenv from "dotenv";
import { createApp } from "./routes";
import { nvidiaProvider, DEFAULT_NVIDIA_MODEL } from "./nvidia";

dotenv.config({path: [".env.local", ".env"], quiet: true});
const key = process.env.NVIDIA_API_KEY?.trim();
const origins = process.env.ALLOWED_ORIGINS?.split(",").map(o => o.trim());
const app = createApp(key ? nvidiaProvider(key, process.env.NVIDIA_MODEL?.trim() || DEFAULT_NVIDIA_MODEL) : undefined, origins);
const production = process.argv.includes("--production") || process.env.NODE_ENV === "production";
if (production) {
  const dist = path.resolve("dist");
  app.use(express.static(dist));
  app.get("*", (_req, res) => res.sendFile(path.join(dist, "index.html")));
} else {
  const {createServer} = await import("vite");
  const vite = await createServer({server: { middlewareMode: true }, appType: "spa"});
  app.use(vite.middlewares);
}
const port = Number(process.env.PORT || 3000);
const host = process.env.HOST || "127.0.0.1";
export const server = app.listen(port, host, () => console.log(`Prompt Enhancer running at http://${host}:${port}`));
