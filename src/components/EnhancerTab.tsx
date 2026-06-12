import React from "react";
import { Sparkles, Sliders, Layers, RefreshCw, Star, Info, HelpCircle } from "lucide-react";
import { LLMTarget, PromptFramework } from "../types";

interface EnhancerTabProps {
  prompt: string;
  setPrompt: (v: string) => void;
  llmTarget: LLMTarget;
  setLlmTarget: (v: LLMTarget) => void;
  tone: string;
  setTone: (v: string) => void;
  framework: PromptFramework;
  setFramework: (v: PromptFramework) => void;
  onEnhance: () => void;
  isLoading: boolean;
  activeThemeColor: string;
}

const TEMPLATES = [
  {
    title: "🍳 Beef Lasagna Recipe",
    prompt: "Write an easy recipe for classic Italian beef lasagna.",
    target: "chatgpt" as LLMTarget,
    tone: "friendly",
    framework: "none" as PromptFramework,
  },
  {
    title: "🚀 Marketing Tweet",
    prompt: "Write a high-converting tweet promoting our new biodegradable organic dog shampoo.",
    target: "gemini" as LLMTarget,
    tone: "creative",
    framework: "few_shot" as PromptFramework,
  },
  {
    title: "💻 Refactor TypeScript",
    prompt: "Find bugs, explain the runtime complexity, and refactor this standard quicksort implementation.",
    target: "claude" as LLMTarget,
    tone: "technical",
    framework: "role_action" as PromptFramework,
  },
  {
    title: "🎨 Cyberpunk Cat Art",
    prompt: "A beautiful majestic gray cat wearing neon visor goggles, sitting on a futuristic glossy sleek purple cyberpunk motorcycle in Tokyo rain.",
    target: "midjourney" as LLMTarget,
    tone: "creative",
    framework: "none" as PromptFramework,
  },
];

const PLATFORMS: { id: LLMTarget; label: string; desc: string; color: string }[] = [
  { id: "gemini", label: "Gemini", desc: "Logical reasoning & XML schemas", color: "from-blue-500 to-indigo-600" },
  { id: "chatgpt", label: "ChatGPT", desc: "Direct system commands", color: "from-emerald-500 to-teal-600" },
  { id: "claude", label: "Claude", desc: "Precise structural directives", color: "from-amber-600 to-orange-700" },
  { id: "midjourney", label: "Midjourney", desc: "Visual rich descriptive tags", color: "from-purple-500 to-pink-600" },
];

const TONES = [
  { id: "professional", label: "💼 Professional", desc: "Polished and corporate" },
  { id: "technical", label: "⚙️ Technical", desc: "Detailed and objective" },
  { id: "creative", label: "✨ Creative", desc: "Original and vivid" },
  { id: "friendly", label: "🌸 Friendly", desc: "Warm and encouraging" },
  { id: "academic", label: "🎓 Academic", desc: "Structured and scholarly" },
  { id: "concise", label: "🎯 Concise", desc: "Direct and fluff-free" },
];

const FRAMEWORKS: { id: PromptFramework; label: string; desc: string }[] = [
  { id: "role_action", label: "🛠️ Role & Objective", desc: "Defines who the AI is, constraints, and goal" },
  { id: "few_shot", label: "🎯 Few-Shot Template", desc: "Specifies expected inputs & mocked outputs" },
  { id: "none", label: "🍃 Organic Layout", desc: "Natural flow built on details and descriptive elements" },
];

export default function EnhancerTab({
  prompt,
  setPrompt,
  llmTarget,
  setLlmTarget,
  tone,
  setTone,
  framework,
  setFramework,
  onEnhance,
  isLoading,
  activeThemeColor,
}: EnhancerTabProps) {

  const selectTemplate = (item: typeof TEMPLATES[0]) => {
    setPrompt(item.prompt);
    setLlmTarget(item.target);
    setTone(item.tone);
    setFramework(item.framework);
  };

  return (
    <div className="flex flex-col space-y-5 animate-fade-in py-1" id="enhancer-tab-container">
      
      {/* Quick Start Card */}
      <div className="bg-white/90 backdrop-blur-sm p-4 rounded-3xl shadow-sm border border-slate-100/50">
        <div className="flex items-center space-x-2 text-slate-800 font-semibold text-sm mb-3">
          <Star className="h-4 w-4 text-amber-500 fill-amber-500" />
          <span>Quick-Start Templates</span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {TEMPLATES.map((item, idx) => (
            <button
              key={idx}
              id={`template-btn-${idx}`}
              onClick={() => selectTemplate(item)}
              className="flex flex-col items-start p-2.5 bg-slate-50 hover:bg-slate-100 border border-slate-100 rounded-2xl transition text-left group"
            >
              <span className="text-xs font-bold text-slate-700 truncate w-full mb-1 group-hover:text-indigo-600">
                {item.title}
              </span>
              <span className="text-[10px] text-slate-500 truncate w-full">
                {item.prompt}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Target prompt input box */}
      <div className="flex flex-col space-y-2">
        <label className="text-xs font-bold text-slate-600 tracking-wider uppercase ml-1 flex items-center justify-between">
          <span>Enter Raw Prompt</span>
          <span className="text-[10px] font-normal text-slate-400 capitalize">
            {prompt.length} chars
          </span>
        </label>
        <div className="relative">
          <textarea
            id="raw-prompt-textarea"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            rows={4}
            placeholder="What would you like the AI to generate? (e.g., 'write python code for bubblesort' or 'logo concept of a coffee shop')"
            className="w-full bg-white/90 p-3 rounded-2xl border border-slate-200 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20 text-slate-800 text-xs resize-none outline-none transition shadow-inner"
          />
          {prompt && (
            <button
              id="clear-prompt-btn"
              onClick={() => setPrompt("")}
              className="absolute bottom-3 right-3 p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-500 rounded-lg transition"
              title="Clear entry"
            >
              <RefreshCw className="h-3 w-3" />
            </button>
          )}
        </div>
      </div>

      {/* Target platforms */}
      <div className="flex flex-col space-y-2">
        <label className="text-xs font-bold text-slate-600 tracking-wider uppercase ml-1">
          Target LLM Optimization
        </label>
        <div className="grid grid-cols-2 gap-2">
          {PLATFORMS.map((platform) => {
            const isSelected = llmTarget === platform.id;
            return (
              <button
                key={platform.id}
                id={`platform-btn-${platform.id}`}
                onClick={() => setLlmTarget(platform.id)}
                className={`relative flex flex-col p-3 rounded-2xl border text-left transition ${
                  isSelected
                    ? "bg-white border-indigo-600 shadow-md ring-1 ring-indigo-500/25"
                    : "bg-white/50 border-slate-100 hover:bg-white"
                }`}
              >
                {isSelected && (
                  <div className={`absolute top-2 right-2 w-2 h-2 rounded-full bg-indigo-600`} />
                )}
                <span className="text-xs font-bold text-slate-800 mb-0.5">{platform.label}</span>
                <span className="text-[9px] text-slate-500 leading-tight">{platform.desc}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tone selection */}
      <div className="flex flex-col space-y-2">
        <label className="text-xs font-bold text-slate-600 tracking-wider uppercase ml-1 flex items-center">
          <Sliders className="h-3 w-3 mr-1 text-slate-500" />
          Tone &amp; Persona
        </label>
        <div className="grid grid-cols-3 gap-1.5">
          {TONES.map((item) => {
            const isSelected = tone === item.id;
            return (
              <button
                key={item.id}
                id={`tone-btn-${item.id}`}
                onClick={() => setTone(item.id)}
                className={`p-2.5 rounded-xl border text-center transition-all ${
                  isSelected
                    ? "bg-slate-800 border-slate-800 text-white shadow-sm"
                    : "bg-white/70 border-slate-100 hover:bg-white text-slate-700"
                }`}
              >
                <div className="text-[11px] font-bold truncate leading-none mb-0.5">{item.label}</div>
                <div className={`text-[8px] font-medium leading-none ${isSelected ? "text-slate-300" : "text-slate-400"}`}>
                  {item.desc.split(" ")[0]}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Prompt structure frameworks */}
      <div className="flex flex-col space-y-2">
        <label className="text-xs font-bold text-slate-600 tracking-wider uppercase ml-1 flex items-center">
          <Layers className="h-3 w-3 mr-1 text-slate-500" />
          Structural Framework
        </label>
        <div className="flex flex-col space-y-1.5">
          {FRAMEWORKS.map((item) => {
            const isSelected = framework === item.id;
            return (
              <button
                key={item.id}
                id={`framework-btn-${item.id}`}
                onClick={() => setFramework(item.id)}
                className={`flex items-center justify-between p-2.5 rounded-2xl border text-left transition ${
                  isSelected
                    ? "bg-white border-indigo-600 shadow-sm ring-1 ring-indigo-500/10"
                    : "bg-white/50 border-slate-100 hover:bg-white"
                }`}
              >
                <div className="mr-3">
                  <div className="text-xs font-bold text-slate-800 leading-none mb-1">{item.label}</div>
                  <div className="text-[9px] text-slate-500">{item.desc}</div>
                </div>
                <div className="flex-shrink-0">
                  <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${isSelected ? "border-indigo-600 bg-indigo-50" : "border-slate-300"}`}>
                    {isSelected && <div className="w-2 h-2 rounded-full bg-indigo-600" />}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Trigger floating action button */}
      <div className="pt-2 z-10">
        <button
          id="enhance-submit-btn"
          onClick={onEnhance}
          disabled={isLoading || !prompt.trim()}
          className={`w-full py-3.5 px-4 rounded-3xl font-bold text-xs tracking-wider uppercase text-white shadow-lg shadow-indigo-100 transition-all active:scale-98 flex items-center justify-center space-x-2 ${
            !prompt.trim()
              ? "bg-slate-300 shadow-none cursor-not-allowed"
              : isLoading
              ? `${activeThemeColor} opacity-90 cursor-wait`
              : `${activeThemeColor} hover:brightness-105 shadow-md shadow-indigo-500/20`
          }`}
        >
          {isLoading ? (
            <>
              <RefreshCw className="h-4 w-4 animate-spin" />
              <span>Optimizing Prompt Architecture...</span>
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4 animate-pulse" />
              <span>Enhance Prompt Architecture</span>
            </>
          )}
        </button>
      </div>

    </div>
  );
}
