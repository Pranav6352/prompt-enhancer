import type { Generate } from "./routes.js";

export const DEFAULT_NVIDIA_MODEL = "nvidia/nemotron-3.5-lightning-30b-a3b";
const endpoint = "https://integrate.api.nvidia.com/v1/chat/completions";

export function nvidiaFailureMessage(error: unknown, fallback = true): string {
  const category = typeof error === "object" && error !== null
    ? (error as {category?: unknown}).category : undefined;
  const name = typeof error === "object" && error !== null
    ? (error as {name?: unknown}).name : undefined;
  const status = typeof error === "object" && error !== null
    ? (error as {status?: unknown}).status : undefined;
  const messages: Record<number, string> = {
    400: "NVIDIA rejected the request.",
    401: "NVIDIA could not authenticate the API key.",
    403: "NVIDIA denied access for this key or model.",
    404: "The configured NVIDIA model is unavailable.",
    429: "NVIDIA reported a quota or rate limit.",
    202: "NVIDIA returned a pending response that this app cannot yet poll.",
    500: "NVIDIA returned a server error.",
    502: "NVIDIA returned a gateway error.",
    503: "NVIDIA is temporarily unavailable.",
    504: "The NVIDIA request timed out."
  };
  const message = typeof status === "number" && messages[status] ? messages[status]
    : category === "invalid_json" ? "NVIDIA returned an unreadable response."
    : category === "empty" ? "NVIDIA returned no answer text."
    : name === "TimeoutError" || name === "AbortError" ? "The NVIDIA request timed out."
    : "NVIDIA could not complete the request. Check the connection and server configuration.";
  return fallback ? message + " Used offline rules." : message;
}

export function nvidiaProvider(apiKey: string, model = DEFAULT_NVIDIA_MODEL, transport: typeof fetch = fetch): Generate {
  return async (system, user, json) => {
    const instructions = json
      ? system + '\nReturn only one JSON object with the fields "enhancedPrompt" (string), "changesSummary" (array of strings), and "systemInstructionSuggested" (string). Do not add markdown fences.'
      : system;
    let response: Response | undefined;
    for (let attempt = 0; attempt < 2; attempt++) {
      response = await transport(endpoint, {
        method: "POST",
        headers: {"Content-Type": "application/json", "Authorization": "Bearer " + apiKey},
        body: JSON.stringify({
          model, messages: [{role: "system", content: instructions}, {role: "user", content: user}],
          stream: false, temperature: 0.2, max_tokens: 2048,
          ...(model === DEFAULT_NVIDIA_MODEL ? {chat_template_kwargs: {enable_thinking: false}} : {})
        }),
        redirect: "error", signal: AbortSignal.timeout(35000)
      });
      if (![503, 504].includes(response.status) || attempt === 1) break;
      await response.body?.cancel();
      await new Promise(resolve => setTimeout(resolve, 1000 + Math.floor(Math.random() * 500)));
    }
    if (!response?.ok || response.status !== 200) {
      await response?.body?.cancel();
      throw Object.assign(new Error("NVIDIA request failed"), {status: response?.status});
    }
    let payload: unknown;
    try { payload = await response.json(); }
    catch { throw Object.assign(new Error("Unreadable response"), {category: "invalid_json"}); }
    const result = (payload as {choices?: Array<{message?: {content?: unknown}}>})?.choices?.[0]?.message?.content;
    if (typeof result !== "string" || !result.trim()) throw Object.assign(new Error("Empty response"), {category: "empty"});
    const content = result.trim();
    return json ? content.replace(/^\x60\x60\x60(?:json)?\s*/i, "").replace(/\s*\x60\x60\x60$/, "") : content;
  };
}
