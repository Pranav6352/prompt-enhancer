import { readDraft, variables } from "../../../shared/engine";
import { initialDraft, type Saved } from "../../../shared/types";

export function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem("prompt_enhancer_" + key);
    if (raw === null) return fallback;
    return JSON.parse(raw) ?? fallback;
  } catch { return fallback; }
}
export function save(key: string, value: unknown): boolean {
  try { localStorage.setItem("prompt_enhancer_" + key, JSON.stringify(value)); return true; }
  catch { return false; }
}

export function loadHistory(): Saved[] {
  const data = read("history", []);
  if (!Array.isArray(data)) return [];
  return data.slice(0, 40).flatMap((item: any): Saved[] => {
    try {
      const draft = readDraft(item.draft ?? {
        ...initialDraft, prompt: item.originalPrompt, llmTarget: item.llmTarget,
        framework: item.framework, tone: item.tone
      });
      if (typeof item.enhancedPrompt !== "string" || typeof item.id !== "string") return [];
      return [{
        id: item.id, draft, timestamp: String(item.timestamp ?? ""),
        enhancedPrompt: item.enhancedPrompt, variables: variables(item.enhancedPrompt),
        systemInstructionSuggested: typeof item.systemInstructionSuggested === "string" ? item.systemInstructionSuggested : "",
        changesSummary: Array.isArray(item.changesSummary) ? item.changesSummary.filter((s: unknown) => typeof s === "string") : [],
        source: item.source === "local" || item.source === "gemini" || item.source === "nvidia" ? item.source : "legacy",
        reason: typeof item.reason === "string" ? item.reason : undefined
      }];
    } catch { return []; }
  });
}
