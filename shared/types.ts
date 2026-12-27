export const targets = {chatgpt: "ChatGPT", gemini: "Gemini", claude: "Claude", midjourney: "Midjourney"};
export const tones = {professional: "Professional", friendly: "Friendly", concise: "Concise", technical: "Technical", creative: "Creative", academic: "Academic"};
export const frameworks = {none: "Automatic", role_action: "Role & task", few_shot: "Few-shot", academic: "Research"};
export type LLMTarget = keyof typeof targets;
export type Tone = keyof typeof tones;
export type PromptFramework = keyof typeof frameworks;
export interface Draft {
  prompt: string;
  llmTarget: LLMTarget;
  tone: Tone;
  framework: PromptFramework;
  audience: string;
  constraints: string;
  format: string;
}
export const initialDraft: Draft = {prompt: "", llmTarget: "gemini", tone: "professional", framework: "none", audience: "", constraints: "", format: ""};
export type Source = "local" | "nvidia" | "gemini" | "legacy";
export interface Result {
  enhancedPrompt: string;
  changesSummary: string[];
  variables: string[];
  systemInstructionSuggested: string;
  source: Source;
  reason?: string;
  isLocalFallback?: boolean;
}
export interface Saved extends Result {
  id: string;
  timestamp: string;
  draft: Draft;
}
