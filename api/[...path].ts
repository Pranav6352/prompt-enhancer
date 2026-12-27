import { createApp } from "../backend/routes.js";
import { DEFAULT_NVIDIA_MODEL, nvidiaProvider } from "../backend/nvidia.js";

const key = process.env.NVIDIA_API_KEY?.trim();
const origins = process.env.ALLOWED_ORIGINS?.split(",").map(origin => origin.trim());

// Vercel invokes this app as a function and supplies the original API path.
export default createApp(
  key ? nvidiaProvider(key, process.env.NVIDIA_MODEL?.trim() || DEFAULT_NVIDIA_MODEL) : undefined,
  origins
);
