export interface EnhancedPromptPayload {
  enhancedPrompt: string;
  changesSummary: string[];
  variables: string[];
  systemInstructionSuggested: string;
}

export interface HistoryItem {
  id: string;
  timestamp: string;
  originalPrompt: string;
  enhancedPrompt: string;
  changesSummary: string[];
  variables: string[];
  systemInstructionSuggested: string;
  llmTarget: "gemini" | "chatgpt" | "claude" | "midjourney";
  tone: string;
  framework: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "model" | "system";
  text: string;
}

export type LLMTarget = "gemini" | "chatgpt" | "claude" | "midjourney";
export type PromptFramework = "role_action" | "few_shot" | "academic" | "none";
export type ThemePalette = "teal" | "lavender" | "crimson" | "charcoal" | "forest";
