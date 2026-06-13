import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Sparkles, 
  History, 
  Copy, 
  Check, 
  Cpu, 
  AlertCircle,
  Clock,
  Sliders,
  RotateCcw,
  BookOpen,
  Smartphone,
  Monitor,
  Laptop,
  Moon,
  Sun,
  Flame,
  Terminal,
  Volume2,
  Trash2,
  ArrowRight,
  ExternalLink,
  Zap,
  Crown,
  MessageSquare,
  Shield,
  Layers,
  Lightbulb,
  Palette,
  Settings,
  ChevronDown,
  Info,
  Download
} from "lucide-react";
import { LLMTarget, PromptFramework, HistoryItem, ThemePalette } from "./types";

const TEMPLATES = [
  {
    title: "🍳 Classic Lasagna Recipe",
    prompt: "Write an easy recipe for classic Italian beef lasagna.",
    target: "chatgpt" as LLMTarget,
    tone: "friendly",
    framework: "none" as PromptFramework,
  },
  {
    title: "🚀 Marketing Copy",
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
    prompt: "A beautiful majestic gray cat wearing neon visor goggles, sitting on a futuristic purple cyberpunk motorcycle in rain.",
    target: "midjourney" as LLMTarget,
    tone: "creative",
    framework: "none" as PromptFramework,
  },
];

const INTRO_BLU_PRESET = `## Role
Act as a Principal Project Manager and Communications Counselor.

## Context
You are communicating a delay regarding the current sprint's deliverables [project_name] to high-stakes client sponsors [client_name].

## Objective
Formulate a highly transparent, empathetic, yet structured email apologizing for the project projection delay, explaining the [reason_for_delay] without passing blame, and detailing concrete strategic steps to offset future delays.

## Constraints
- Adopt a corporate, authoritative, yet cooperative tone.
- Ensure a professional sign-off and call-to-action.
- Do not exceed 250 words.`;

export default function App() {
  // Config & Palette State
  const [activeTheme, setActiveTheme] = useState<ThemePalette>("lavender");
  const [isDarkMode, setIsDarkMode] = useState<boolean>(false);
  const [hapticsEnabled, setHapticsEnabled] = useState<boolean>(true);

  // Custom Brand & App Icon Customizer State
  const [selectedIconKey, setSelectedIconKey] = useState<string>("Sparkles");
  const [customAppName, setCustomAppName] = useState<string>("PromptLift Suite");
  const [brandOpen, setBrandOpen] = useState<boolean>(true);

  const ALL_APP_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
    Sparkles: Sparkles,
    Zap: Zap,
    Cpu: Cpu,
    Terminal: Terminal,
    Flame: Flame,
    Crown: Crown,
    MessageSquare: MessageSquare,
    Shield: Shield,
    Layers: Layers,
    Lightbulb: Lightbulb
  };

  const SelectedIconComp = ALL_APP_ICONS[selectedIconKey] || Sparkles;

  // Core Prompt Builder State
  const [prompt, setPrompt] = useState<string>("Write an email apologizing for a delayed project projection.");
  const [llmTarget, setLlmTarget] = useState<LLMTarget>("gemini");
  const [tone, setTone] = useState<string>("professional");
  const [framework, setFramework] = useState<PromptFramework>("role_action");
  
  // Optimization Output States
  const [enhancedResult, setEnhancedResult] = useState<string>(INTRO_BLU_PRESET);
  const [changesSummary, setChangesSummary] = useState<string[]>([
    "Established a highly authoritative PM consultant persona to reassure stakeholders.",
    "Structured output parameters in a clean standard markdown protocol for elevated clarity.",
    "Integrated dynamic parameters [project_name], [client_name], and [reason_for_delay] for generic reuse.",
    "Suppressed excuses and structured direct action points to restore timeline confidence."
  ]);
  const [variables, setVariables] = useState<string[]>(["project_name", "client_name", "reason_for_delay"]);
  const [systemInstructionSuggested, setSystemInstructionSuggested] = useState<string>("You are a helpful expert project manager specializing in high-tension stakeholder communication.");

  // Inline Parameter values
  const [variableValues, setVariableValues] = useState<Record<string, string>>({
    project_name: "Phoenix Cloud Migration",
    client_name: "Apex Global Holdings",
    reason_for_delay: "unexpected database schema compilation conflicts"
  });

  // UI state
  const [isLoading, setIsLoading] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);
  const [copiedRaw, setCopiedRaw] = useState(false);
  const [copiedSys, setCopiedSys] = useState(false);
  const [viewMode, setViewMode] = useState<"template" | "compiled">("template");

  // History state
  const [history, setHistory] = useState<HistoryItem[]>([]);

  // Play Micro-haptic Vibration Effect
  const triggerHaptic = (ms = 30) => {
    if (hapticsEnabled && typeof window !== "undefined" && window.navigator && window.navigator.vibrate) {
      try {
        window.navigator.vibrate(ms);
      } catch (e) {
        // Safe catch
      }
    }
  };

  // Sync variables list
  useEffect(() => {
    const initial: Record<string, string> = { ...variableValues };
    variables.forEach(v => {
      if (initial[v] === undefined) {
        initial[v] = "";
      }
    });
    setVariableValues(initial);
  }, [variables]);

  // Load history on load
  useEffect(() => {
    try {
      const saved = localStorage.getItem("prompt_enhancer_history");
      if (saved) {
        setHistory(JSON.parse(saved));
      }
    } catch (e) {
      console.warn("Could not load history from local storage", e);
    }
  }, []);

  // Compile active prompt
  const getCompiledPrompt = () => {
    let result = enhancedResult;
    variables.forEach((v) => {
      const val = variableValues[v]?.trim();
      const replacement = val ? val : `[${v}]`;
      const escapedVar = v.replace(/[-\/\\^$*+?.()|[\]{}]/g, "\\$&");
      const regex = new RegExp(`\\[${escapedVar}\\]`, "g");
      result = result.replace(regex, replacement);
    });
    return result;
  };

  const compiledPromptValue = getCompiledPrompt();

  // Call API to optimize
  const handleEnhance = async () => {
    if (!prompt.trim()) return;
    triggerHaptic(50);
    setIsLoading(true);
    setErrorText(null);
    try {
      const isCapacitor = window.location.protocol.startsWith("capacitor") || 
                          window.location.protocol.startsWith("http-capacitor") ||
                          (window.location.hostname === "localhost" && !window.location.port);
      const apiUrl = isCapacitor 
        ? "https://ais-dev-pol6wqp6fet2xspij7wr23-961920883120.asia-southeast1.run.app/api/enhance"
        : "/api/enhance";

      const response = await fetch(apiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt,
          llmTarget,
          tone,
          framework
        })
      });

      if (!response.ok) {
        throw new Error(`Failed to optimize: Server returned status ${response.status}`);
      }

      const data = await response.json();
      
      setEnhancedResult(data.enhancedPrompt);
      setChangesSummary(data.changesSummary || []);
      setVariables(data.variables || []);
      setSystemInstructionSuggested(data.systemInstructionSuggested || "");
      
      // Save item to history
      const newItem: HistoryItem = {
        id: Date.now().toString(),
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        originalPrompt: prompt,
        enhancedPrompt: data.enhancedPrompt,
        changesSummary: data.changesSummary || [],
        variables: data.variables || [],
        systemInstructionSuggested: data.systemInstructionSuggested || "",
        llmTarget,
        tone,
        framework
      };

      const updatedHistory = [newItem, ...history.slice(0, 14)];
      setHistory(updatedHistory);
      localStorage.setItem("prompt_enhancer_history", JSON.stringify(updatedHistory));
    } catch (err: any) {
      console.error(err);
      setErrorText(err.message || "An error occurred while connecting with the system model.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleApplyHistory = (item: HistoryItem) => {
    triggerHaptic();
    setPrompt(item.originalPrompt);
    setEnhancedResult(item.enhancedPrompt);
    setChangesSummary(item.changesSummary);
    setVariables(item.variables);
    setSystemInstructionSuggested(item.systemInstructionSuggested);
    setLlmTarget(item.llmTarget);
    setTone(item.tone);
    setFramework(item.framework as PromptFramework);
  };

  const clearHistory = () => {
    triggerHaptic(80);
    setHistory([]);
    localStorage.removeItem("prompt_enhancer_history");
  };

  const triggerCopy = async (text: string, type: "raw" | "sys") => {
    try {
      await navigator.clipboard.writeText(text);
      triggerHaptic(40);
      if (type === "raw") {
        setCopiedRaw(true);
        setTimeout(() => setCopiedRaw(false), 2000);
      } else {
        setCopiedSys(true);
        setTimeout(() => setCopiedSys(false), 2000);
      }
    } catch (err) {
      console.warn("Clipboard access denied", err);
    }
  };

  const handleDownloadJson = () => {
    triggerHaptic(40);
    const downloadData = {
      compiledPrompt: compiledPromptValue,
      variableValues: variableValues,
      metadata: {
        appName: customAppName,
        targetModel: llmTarget,
        tone: tone,
        archetype: framework,
        downloadedAt: new Date().toISOString()
      },
      rawTemplate: enhancedResult,
      systemInstruction: systemInstructionSuggested
    };

    const dataBlob = new Blob([JSON.stringify(downloadData, null, 2)], { type: "application/json" });
    const jsonUrl = URL.createObjectURL(dataBlob);
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", jsonUrl);
    downloadAnchor.setAttribute("download", `${customAppName.toLowerCase().replace(/[^a-z0-9]+/g, "_")}_blueprint.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    URL.revokeObjectURL(jsonUrl);
  };

  // Predefined beautiful Monet design palettes matching our theme choices.
  const themes = {
    lavender: {
      name: "Indigo Velvet",
      primary: "bg-indigo-600",
      accent: "text-indigo-600",
      border: "border-indigo-600/10",
      focus: "focus:ring-indigo-500/20 focus:border-indigo-500",
      bgHighlight: "bg-indigo-50/50",
      darkHighlight: "dark:bg-indigo-950/20",
      glowColor: "rgba(79, 70, 229, 0.15)",
      badge: "bg-indigo-50 text-indigo-700 border-indigo-200/50 dark:bg-indigo-950/50 dark:text-indigo-300 dark:border-indigo-800/40",
      buttonStyle: "bg-indigo-600 text-white hover:bg-indigo-700 focus:ring-indigo-500/30"
    },
    teal: {
      name: "Mint Emerald",
      primary: "bg-emerald-600",
      accent: "text-emerald-600",
      border: "border-emerald-600/10",
      focus: "focus:ring-emerald-500/20 focus:border-emerald-500",
      bgHighlight: "bg-emerald-50/50",
      darkHighlight: "dark:bg-emerald-950/20",
      glowColor: "rgba(16, 185, 129, 0.15)",
      badge: "bg-emerald-50 text-emerald-700 border-emerald-200/50 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/40",
      buttonStyle: "bg-emerald-600 text-white hover:bg-emerald-700 focus:ring-emerald-500/30"
    },
    crimson: {
      name: "Rose Whisper",
      primary: "bg-rose-600",
      accent: "text-rose-600",
      border: "border-rose-600/10",
      focus: "focus:ring-rose-500/20 focus:border-rose-500",
      bgHighlight: "bg-rose-50/40",
      darkHighlight: "dark:bg-rose-950/20",
      glowColor: "rgba(225, 29, 72, 0.15)",
      badge: "bg-rose-50 text-rose-700 border-rose-200/50 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800/40",
      buttonStyle: "bg-rose-600 text-white hover:bg-rose-700 focus:ring-rose-500/30"
    },
    forest: {
      name: "Teal Forest",
      primary: "bg-teal-700",
      accent: "text-teal-700",
      border: "border-teal-700/10",
      focus: "focus:ring-teal-500/20 focus:border-teal-600",
      bgHighlight: "bg-teal-50/40",
      darkHighlight: "dark:bg-teal-950/20",
      glowColor: "rgba(15, 118, 110, 0.15)",
      badge: "bg-teal-50 text-teal-700 border-teal-200/50 dark:bg-teal-950/50 dark:text-teal-300 dark:border-teal-800/40",
      buttonStyle: "bg-teal-700 text-white hover:bg-teal-800 focus:ring-teal-500/30"
    },
    charcoal: {
      name: "Slate Nebula",
      primary: "bg-slate-850 dark:bg-slate-800",
      accent: "text-slate-800 dark:text-slate-100",
      border: "border-slate-800/10 dark:border-slate-700/50",
      focus: "focus:ring-slate-500/20 focus:border-slate-800 dark:focus:border-slate-600",
      bgHighlight: "bg-slate-100/50",
      darkHighlight: "dark:bg-slate-900/60",
      glowColor: "rgba(100, 116, 139, 0.15)",
      badge: "bg-slate-100 text-slate-800 border-slate-200/50 dark:bg-slate-800/50 dark:text-slate-200 dark:border-slate-700/40",
      buttonStyle: "bg-slate-800 text-white hover:bg-slate-900 focus:ring-slate-500/30 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-200"
    }
  };

  const activeThemeProps = themes[activeTheme] || themes.lavender;

  return (
    <div className={`min-h-screen ${isDarkMode ? "bg-slate-950 text-slate-100 dark" : "bg-slate-50/70 text-slate-900"} font-sans flex flex-col antialiased transition-colors duration-500 relative overflow-x-hidden`} id="app-root">
      
      {/* Aesthetic Ambiance dynamic background blur orbs */}
      <div 
        className="absolute top-0 right-1/4 w-[600px] h-[600px] rounded-full blur-[160px] pointer-events-none opacity-40 transition-all duration-1000 z-0" 
        style={{ backgroundColor: activeThemeProps.glowColor }}
      />
      <div 
        className="absolute bottom-10 left-10 w-[500px] h-[500px] rounded-full blur-[160px] pointer-events-none opacity-30 transition-all duration-1000 z-0" 
        style={{ backgroundColor: activeThemeProps.glowColor }}
      />

      {/* TOP HEADER GLASS BAR */}
      <header className={`h-18 px-6 lg:px-10 flex items-center justify-between border-b sticky top-0 backdrop-blur-xl z-50 transition-colors duration-300 ${
        isDarkMode ? "bg-slate-950/85 border-slate-900/80" : "bg-white/85 border-slate-200/80"
      }`}>
        <div className="flex items-center space-x-3.5">
          {/* Custom brand launcher icon */}
          <div className="relative group">
            <div className={`absolute -inset-1 rounded-2xl bg-gradient-to-r from-indigo-500/20 via-sky-500/20 to-emerald-500/20 blur opacity-75 group-hover:opacity-100 transition duration-300`} />
            <div className={`relative w-11 h-11 rounded-2xl flex items-center justify-center text-white font-extrabold shadow-sm transition ${activeThemeProps.primary}`}>
              <SelectedIconComp className="h-5.5 w-5.5 animate-pulse duration-[4000ms]" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-md font-bold font-display tracking-tight leading-none">{customAppName}</span>
              <span className={`px-2 py-0.5 text-[9px] font-bold uppercase tracking-widest rounded-lg border ${activeThemeProps.badge}`}>
                Pro Core
              </span>
            </div>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-[0.15em] mt-1">Material Monet System</p>
          </div>
        </div>

        {/* Global Control Station */}
        <div className="flex items-center space-x-3">
          
          {/* Theme Mode Dark/Light Toggle */}
          <button
            id="dark-mode-toggle-btn"
            onClick={() => { triggerHaptic(); setIsDarkMode(!isDarkMode); }}
            className={`p-2.5 rounded-2xl border transition duration-200 cursor-pointer ${
              isDarkMode 
                ? "bg-slate-900 border-slate-800 text-amber-400 hover:text-amber-300" 
                : "bg-slate-100 border-slate-200 text-slate-600 hover:bg-slate-200"
            }`}
            title={isDarkMode ? "Active Theme: Dark Mode" : "Active Theme: Light Mode"}
          >
            {isDarkMode ? <Sun className="w-4 h-4 animate-spin-slow" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* CORE SPLIT WORKSPACE STREAM */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 z-10">
        
        {/* LEFT COMPONENT COLUMN (5 columns) */}
        <div className="lg:col-span-5 flex flex-col space-y-6">
          
          {/* Quick Error Message Banner */}
          {errorText && (
            <div className="bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900 p-4.5 rounded-3xl flex items-start space-x-3 text-xs text-rose-800 dark:text-rose-300">
              <AlertCircle className="w-4 h-4 text-rose-500 flex-shrink-0 mt-0.5" />
              <div>
                <span className="font-extrabold uppercase block tracking-wider text-[10px] mb-0.5">Execution Alert</span>
                <p className="leading-relaxed font-semibold">{errorText}</p>
              </div>
            </div>
          )}

          {/* Prompt Entry Box (Concept Draft) */}
          <div className={`p-6 rounded-3xl border transition-all ${
            isDarkMode ? "bg-slate-900/50 border-slate-850" : "bg-white border-slate-200"
          }`}>
            <div className="flex items-center justify-between mb-3.5">
              <h3 className="text-xs font-bold font-display uppercase tracking-widest text-slate-400 flex items-center">
                <span className={`w-2 h-2 rounded-full mr-2.5 bg-indigo-500`} />
                1. Entry Concept Draft
              </h3>
              <div className="text-[10px] text-slate-400 font-bold bg-slate-500/5 px-2 py-0.5 rounded-lg border border-slate-500/10">
                {prompt.length} Characters
              </div>
            </div>

            <textarea
              id="draft-original-prompt"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="What would you like the AI to execute? Provide your draft concept here..."
              className={`w-full p-4 rounded-2xl text-xs font-medium outline-none transition resize-none min-h-[140px] focus:ring-2 ${activeThemeProps.focus} ${
                isDarkMode 
                  ? "bg-slate-950 border-slate-850 text-slate-200" 
                  : "bg-slate-50 border-slate-200 text-slate-800"
              }`}
            />

            {/* Premium Capsule Presets */}
            <div className="mt-4 space-y-2.5">
              <span className="text-[9.5px] font-bold text-slate-450 uppercase tracking-widest block">Quick Optimization Starters</span>
              <div className="grid grid-cols-2 gap-2">
                {TEMPLATES.map((item, idx) => (
                  <button
                    key={idx}
                    id={`preset-card-${idx}`}
                    onClick={() => {
                      triggerHaptic();
                      setPrompt(item.prompt);
                      setLlmTarget(item.target);
                      setTone(item.tone);
                      setFramework(item.framework);
                    }}
                    className={`p-3 rounded-xl text-left border text-[11px] font-bold transition duration-200 hover:-translate-y-0.5 cursor-pointer truncate ${
                      isDarkMode 
                        ? "bg-slate-950 border-slate-850 hover:border-slate-700 text-slate-300" 
                        : "bg-slate-50/50 border-slate-200/60 hover:bg-slate-100 text-slate-750"
                    }`}
                  >
                    <div className="truncate mb-0.5">{item.title}</div>
                    <span className="text-[8.5px] text-slate-400 font-bold uppercase tracking-wider">{item.target} &bull; {item.tone}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Tuning Customizer Box */}
          <div className={`p-6 rounded-3xl border transition-all ${
            isDarkMode ? "bg-slate-900/50 border-slate-850" : "bg-white border-slate-200"
          }`}>
            <h3 className="text-xs font-bold font-display uppercase tracking-widest text-slate-400 flex items-center mb-4">
              <Sliders className="w-4 h-4 mr-2 text-indigo-500" />
              2. Tune Monet Architecture
            </h3>

            {/* Model Target Selectors */}
            <div className="space-y-2">
              <span className="text-[10px] font-bold text-slate-450 uppercase tracking-widest block">Target System Model</span>
              <div className="grid grid-cols-2 gap-2">
                {(["gemini", "chatgpt", "claude", "midjourney"] as const).map((tgt) => {
                  const isSel = llmTarget === tgt;
                  return (
                    <button
                      key={tgt}
                      id={`tune-target-${tgt}`}
                      onClick={() => { triggerHaptic(); setLlmTarget(tgt); }}
                      className={`p-2.5 rounded-xl border text-xs font-semibold uppercase tracking-wider transition duration-150 cursor-pointer ${
                        isSel 
                          ? isDarkMode 
                            ? "bg-indigo-600/20 border-indigo-500 text-indigo-250 font-bold" 
                            : "bg-slate-905 border-slate-950 text-white font-bold bg-slate-900"
                          : isDarkMode
                          ? "bg-slate-950 border-slate-850 text-slate-400 hover:text-slate-200"
                          : "bg-slate-50 border-slate-150 text-slate-600 hover:bg-slate-100"
                      }`}
                    >
                      {tgt === "chatgpt" ? "ChatGPT" : tgt}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Persona tone selector */}
            <div className="space-y-2 mt-4">
              <span className="text-[10px] font-bold text-slate-450 uppercase tracking-widest block">Communication Persona Tone</span>
              <div className="flex flex-wrap gap-1.5">
                {["professional", "technical", "creative", "friendly", "concise"].map((tItem) => {
                  const isSel = tone === tItem;
                  return (
                    <button
                      key={tItem}
                      id={`tone-chip-${tItem}`}
                      onClick={() => { triggerHaptic(); setTone(tItem); }}
                      className={`px-3 py-1.5 rounded-xl border text-[11px] font-bold uppercase tracking-wider transition cursor-pointer ${
                        isSel 
                          ? isDarkMode 
                            ? "bg-indigo-500/20 border-indigo-400 text-indigo-300" 
                            : "bg-indigo-50 border-indigo-400 text-indigo-805"
                          : isDarkMode
                          ? "bg-slate-950 border-slate-850 text-slate-400"
                          : "bg-slate-50 border-slate-150 text-slate-600 hover:bg-slate-100"
                      }`}
                    >
                      {tItem}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Structural Custom Frameworks */}
            <div className="space-y-2 mt-4">
              <span className="text-[10px] font-bold text-slate-450 uppercase tracking-widest block">Prompt Structural Archetype</span>
              <div className="space-y-2">
                {[
                  { id: "role_action", title: "Role, Constraint & Objectives Blueprint", desc: "Sets a principal persona with exact barriers" },
                  { id: "few_shot", title: "Few-Shot Dynamic Logic Frame", desc: "Synthesizes input-examples variables" },
                  { id: "academic", title: "Academic Rigor & Inquiry Structure", desc: "Integrates research thesis, methodology, and citations" },
                  { id: "none", title: "Organic Unified Structure Layout", desc: "No predefined boundaries, natural layout" }
                ].map((item) => {
                  const isSel = framework === item.id;
                  return (
                    <button
                      key={item.id}
                      id={`struct-arch-${item.id}`}
                      onClick={() => { triggerHaptic(); setFramework(item.id as PromptFramework); }}
                      className={`w-full p-3 rounded-xl border text-left transition-all duration-200 cursor-pointer ${
                        isSel 
                          ? isDarkMode 
                            ? "bg-indigo-950/40 border-indigo-500 text-indigo-200 shadow-xs ring-1 ring-indigo-500/50 scale-[1.01]" 
                            : "bg-indigo-50/40 border-indigo-500 text-slate-900 shadow-sm ring-1 ring-indigo-500/40 scale-[1.01]"
                          : isDarkMode 
                          ? "bg-slate-950 border-slate-850 text-slate-400 hover:border-slate-800 hover:text-slate-350" 
                          : "bg-slate-50 border-slate-150 text-slate-650 hover:bg-slate-100/50 hover:text-slate-800"
                      }`}
                    >
                      <div className="flex items-start space-x-3">
                        <div className={`mt-0.5 w-4 h-4 rounded-full border flex items-center justify-center flex-shrink-0 transition-all ${
                          isSel 
                            ? "border-indigo-500 bg-indigo-500 text-white" 
                            : "border-slate-300 dark:border-slate-700 bg-transparent"
                        }`}>
                          {isSel && (
                            <span className="w-1.5 h-1.5 rounded-full bg-white" />
                          )}
                        </div>
                        <div className="flex-1">
                          <div className={`text-[11.5px] font-bold block transition-colors ${isSel ? "text-indigo-650 dark:text-indigo-300" : "text-slate-750 dark:text-slate-350"}`}>{item.title}</div>
                          <div className={`text-[9.5px] transition-colors mt-0.5 ${isSel ? "text-indigo-650/70 dark:text-indigo-300/70" : "text-slate-400 dark:text-slate-500"}`}>{item.desc}</div>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Trigger Button */}
            <div className="pt-4 mt-2">
              <button
                id="optimize-trigger-btn"
                onClick={handleEnhance}
                disabled={isLoading || !prompt.trim()}
                className={`w-full py-3.5 px-4 rounded-xl font-bold font-display text-xs tracking-wider uppercase text-white shadow-md active:scale-98 transition flex items-center justify-center space-x-2 cursor-pointer ${
                  !prompt.trim()
                    ? "bg-slate-300 dark:bg-slate-800 shadow-none cursor-not-allowed text-slate-500 dark:text-slate-600"
                    : isLoading
                    ? "bg-slate-800 dark:bg-slate-700 cursor-wait animate-pulse"
                    : `${activeThemeProps.buttonStyle} shadow-indigo-550/10`
                }`}
              >
                {isLoading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                    <span>Processing Architecture...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4 animate-pulse mr-1" />
                    <span>Assemble &amp; Compile Prompt Blueprint</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Revision Archive History */}
          {history.length > 0 && (
            <div className={`p-6 rounded-3xl border transition-all ${
              isDarkMode ? "bg-slate-900/50 border-slate-850" : "bg-white border-slate-200"
            }`}>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold font-display uppercase tracking-widest text-slate-400 flex items-center">
                  <History className="w-3.5 h-3.5 mr-2" />
                  Revision History
                </span>
                <button
                  id="wipe-archive-btn"
                  onClick={clearHistory}
                  className="text-[10px] text-rose-500 font-bold hover:underline flex items-center cursor-pointer"
                >
                  <Trash2 className="w-3 h-3 mr-1" />
                  Wipe Archive
                </button>
              </div>

              <div className="grid grid-cols-1 gap-2 max-h-48 overflow-y-auto scrollbar-thin">
                {history.map((hItem) => (
                  <button
                    key={hItem.id}
                    id={`revision-h-${hItem.id}`}
                    onClick={() => handleApplyHistory(hItem)}
                    className={`flex items-start justify-between p-3 rounded-xl border text-left transition duration-150 cursor-pointer ${
                      isDarkMode 
                        ? "bg-slate-950 border-slate-850 hover:bg-slate-900" 
                        : "bg-slate-50/50 border-slate-100 hover:bg-slate-100/80"
                    }`}
                  >
                    <div className="min-w-0 flex-1 pr-4">
                      <span className="text-xs font-bold block truncate text-slate-750 dark:text-slate-355">
                        {hItem.originalPrompt}
                      </span>
                      <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block mt-1">
                        {hItem.tone} &bull; {hItem.llmTarget} &bull; {hItem.framework}
                      </span>
                    </div>
                    <span className="text-[9px] text-slate-400 font-mono flex-shrink-0 bg-slate-500/5 px-1.5 py-0.5 rounded uppercase leading-none">{hItem.timestamp}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

        </div>

        {/* RIGHT MASTERPLATE OUTCOME COLUMN (7 columns) */}
        <div className="lg:col-span-7 flex flex-col space-y-6">
          
          {/* THE MASTERPIECE OUTCOME SHELF */}
          <div className={`p-6 rounded-[32px] border transition-all relative overflow-hidden shadow-lg ${
            isDarkMode 
              ? "bg-slate-900/60 border-slate-850" 
              : "bg-white border-slate-205"
          }`} id="master-aesthetic-board">
            
            {/* Top decorative gradient bar */}
            <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-violet-500 via-sky-500 to-emerald-500`} />

            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-500/10 gap-3">
              <div>
                <span className="text-[9.5px] font-bold text-indigo-500 uppercase tracking-widest block mb-0.5">Structured Environment Output</span>
                <h2 className="text-sm font-bold font-display tracking-tight flex items-center">
                  <Cpu className="w-4 h-4 mr-2 text-indigo-500" />
                  Optimized Blueprint Platform
                </h2>
              </div>

              {/* Seamless Glass tab buttons */}
              <div className="flex bg-slate-500/5 p-1 rounded-2xl text-[11px] font-bold self-start sm:self-auto border border-slate-500/10">
                <button
                  id="tab-view-raw"
                  onClick={() => setViewMode("template")}
                  className={`px-3 py-1.5 rounded-xl transition cursor-pointer ${
                    viewMode === "template"
                      ? isDarkMode ? "bg-slate-800 text-white" : "bg-slate-900 text-white"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  Raw Template
                </button>
                <button
                  id="tab-view-compiled"
                  onClick={() => setViewMode("compiled")}
                  className={`px-3 py-1.5 rounded-xl transition cursor-pointer ${
                    viewMode === "compiled"
                      ? isDarkMode ? "bg-slate-800 text-white" : "bg-slate-900 text-white"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  Compiled Output
                </button>
              </div>
            </div>

            {/* Prompt Viewport Area */}
            <div className="pt-5 space-y-5">
                 <div className="relative">
                {/* Float Actions */}
                <div className="absolute top-2.5 right-2.5 z-10 flex items-center space-x-1.5">
                  <button
                    id="download-blueprint-json"
                    onClick={handleDownloadJson}
                    className={`flex items-center space-x-1 p-1.5 px-2.5 rounded-lg font-bold text-[9px] transition shadow-sm cursor-pointer ${
                      isDarkMode 
                        ? "bg-slate-805 text-slate-200 border border-slate-750 hover:bg-slate-750" 
                        : "bg-white text-slate-800 border border-slate-200 hover:bg-slate-55"
                    }`}
                  >
                    <Download className="h-3 w-3" />
                    <span className="uppercase tracking-wider text-[8px] font-sans">JSON</span>
                  </button>

                  <button
                    id="copy-blueprint-clipboard"
                    onClick={() => triggerCopy(viewMode === "template" ? enhancedResult : compiledPromptValue, "raw")}
                    className={`flex items-center space-x-1 p-1.5 px-2.5 rounded-lg font-bold text-[9px] transition shadow-sm cursor-pointer ${
                      isDarkMode 
                        ? "bg-slate-805 text-slate-200 border border-slate-750 hover:bg-slate-755" 
                        : "bg-slate-950 text-white hover:bg-slate-850"
                    }`}
                  >
                    {copiedRaw ? (
                      <>
                        <Check className="h-3 w-3 text-emerald-400" />
                        <span className="text-emerald-400 font-sans uppercase tracking-wider text-[8px]">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" />
                        <span className="uppercase tracking-wider text-[8px] font-sans">Copy</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Simulated custom Chrome mockup wrapper */}
                <div className={`rounded-2xl border overflow-hidden ${
                  isDarkMode ? "bg-slate-950/80 border-slate-850" : "bg-slate-900 text-slate-100 border-transparent"
                }`}>
                  {/* Chrome header circles */}
                  <div className="flex items-center space-x-1 px-3.5 py-2 bg-slate-950/30 border-b border-white/5">
                    <span className="w-1.5 h-1.5 rounded-full bg-rose-500/60" />
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500/60" />
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500/60" />
                    <span className="text-[8px] font-mono pl-3.5 text-slate-500/80 select-none uppercase tracking-widest">
                      {viewMode === "template" ? "raw_prompt_blueprint.md" : "compiled_system_prompt.txt"}
                    </span>
                  </div>

                  {/* Document View Area */}
                  <div 
                    className="p-5 font-mono text-xs leading-relaxed max-h-[350px] overflow-y-auto whitespace-pre-wrap select-all font-medium"
                    style={{ minHeight: "180px" }}
                  >
                    {viewMode === "template" ? enhancedResult : compiledPromptValue}
                  </div>
                </div>
              </div>

              {/* Dynamic Injectors Form Grid */}
              {variables.length > 0 ? (
                <div className={`p-5 rounded-2xl border transition ${
                  isDarkMode ? "bg-slate-950/40 border-slate-850" : "bg-slate-50/50 border-slate-150"
                }`}>
                  <div className="flex items-center space-x-2 mb-3">
                    <Sliders className="w-3.5 h-3.5 text-indigo-500" />
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Dynamic Input Variable Injectors:</span>
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {variables.map((variable) => (
                      <div key={variable} className="flex flex-col space-y-1">
                        <span className="text-[9.5px] font-bold text-slate-450 uppercase tracking-widest flex items-center justify-between">
                          <span>[{variable}]</span>
                          {variableValues[variable] && <span className="text-[8.5px] text-emerald-500 font-bold lowercase italic">Inserted</span>}
                        </span>
                        <input
                          type="text"
                          id={`injector-field-${variable}`}
                          placeholder={`Enter custom ${variable}...`}
                          value={variableValues[variable] || ""}
                          onChange={(e) => {
                            setVariableValues({ ...variableValues, [variable]: e.target.value });
                          }}
                          className={`p-2.5 px-3.5 rounded-xl text-xs font-semibold outline-none transition focus:ring-2 ${activeThemeProps.focus} ${
                            isDarkMode 
                              ? "bg-slate-950 border border-slate-850 text-slate-200" 
                              : "bg-white border border-slate-200 text-slate-800"
                          }`}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="text-[10.5px] text-slate-400 text-center py-2 bg-slate-500/5 rounded-xl border border-dashed border-slate-500/10 italic">
                  Include words in brackets like [variable_name] in your prompt draft to generate responsive floating forms here.
                </div>
              )}
            </div>
          </div>



        </div>

      </main>

      {/* PLATFORM FOOTER */}
      <footer className={`h-14 border-t px-6 flex items-center justify-between text-[10px] text-slate-400 font-bold uppercase tracking-widest transition-colors ${
        isDarkMode ? "bg-slate-950 border-slate-900/80" : "bg-white border-slate-200"
      }`}>
        <div className="flex items-center space-x-2">
          <SelectedIconComp className="w-3.5 h-3.5 text-indigo-500" />
          <span>{customAppName} &bull; Creative Monet Slate</span>
        </div>
        <span>&bull; Stable Client Execution &bull; Built with utmost clarity</span>
      </footer>

    </div>
  );
}
