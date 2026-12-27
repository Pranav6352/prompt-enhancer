import { Capacitor } from "@capacitor/core";
import { localEnhance, validateResult } from "../../../shared/engine";
import { localAutocorrect } from "../../../shared/autocorrect";
import type { Draft, Result } from "../../../shared/types";

export const standalone = globalThis.location?.protocol === "file:";
export const needsOrigin = standalone || Capacitor.isNativePlatform();
export const defaultOrigin = import.meta.env?.VITE_API_ORIGIN || "";
export function cleanOrigin(value: string) {
  if (!value.trim()) return "";
  const url = new URL(value.trim());
  if (url.protocol !== "https:" || url.username || url.password || url.pathname !== "/" || url.search || url.hash)
    throw new Error("Use an HTTPS origin without paths, credentials or query parameters.");
  return url.origin;
}
export async function request(origin: string, path: string, body?: object, timeout = 75000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  try {
    const response = await fetch(cleanOrigin(origin) + "/api/" + path, {
      method: body ? "POST" : "GET", headers: body ? {"Content-Type": "application/json"} : {},
      body: body ? JSON.stringify(body) : undefined, signal: controller.signal,
      credentials: "omit", redirect: "error", cache: "no-store"
    });
    const data = await response.json();
    if (!response.ok) throw new Error(typeof data.error === "string" ? data.error : "Server request failed.");
    return data;
  } finally { clearTimeout(timer); }
}

export async function enhance(draft: Draft, origin: string, local: boolean): Promise<Result> {
  if (local) return localEnhance(draft);
  try {
    const data = await request(origin, "enhance", draft);
    if (data.source !== "nvidia" || data.isLocalFallback) return localEnhance(draft, typeof data.reason === "string" ? data.reason : "NVIDIA unavailable. Used offline rules.");
    return validateResult(data, draft);
  } catch {
    return localEnhance(draft, "Couldn’t get a valid response from the server. Used offline rules.");
  }
}
export async function proofread(prompt: string, origin: string, local: boolean) {
  if (!local) try {
    const data = await request(origin, "autocorrect", {prompt});
    if (typeof data.correctedPrompt === "string" && data.correctedPrompt.trim() && data.correctedPrompt.length <= 8000) return data.correctedPrompt as string;
  } catch { /* The spelling dictionary also works without a server. */ }
  return localAutocorrect(prompt);
}
