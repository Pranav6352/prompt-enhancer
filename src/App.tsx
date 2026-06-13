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
import { scanForTypos, localAutocorrect } from "./lib/autocorrect";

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

  // Connection & API Tuning Configs
  const [apiEndpoint, setApiEndpoint] = useState<string>(() => {
    try {
      const saved = localStorage.getItem("prompt_enhancer_api_endpoint");
      if (saved !== null) return saved;
    } catch (_) {}
    
    const isMobileApp = typeof window !== "undefined" && (
      window.location.protocol.startsWith("capacitor") || 
      window.location.protocol.startsWith("http-capacitor") ||
      (window.location.hostname === "localhost" && !window.location.port)
    );
    if (isMobileApp) {
      return "https://ais-pre-pol6wqp6fet2xspij7wr23-961920883120.asia-southeast1.run.app";
    }
    return "";
  });

  const [forceLocalEngine, setForceLocalEngine] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem("prompt_enhancer_force_local");
      return saved === "true";
    } catch (_) {
      return false;
    }
  });

  const [showSettings, setShowSettings] = useState<boolean>(false);
  const [tempApiEndpoint, setTempApiEndpoint] = useState<string>(apiEndpoint);
  const [tempForceLocal, setTempForceLocal] = useState<boolean>(forceLocalEngine);

  useEffect(() => {
    if (showSettings) {
      setTempApiEndpoint(apiEndpoint);
      setTempForceLocal(forceLocalEngine);
    }
  }, [showSettings, apiEndpoint, forceLocalEngine]);

  const handleLocalEnhance = (customPrompt: string, targetLlm: string, selectedTone: string, activeFramework: string) => {
    const words = customPrompt.match(/\[[a-zA-Z0-9_.-]+\]/g) || [];
    const extractedVars = Array.from(new Set(words.map(w => w.replace(/[\[\]]/g, ""))));
    
    if (extractedVars.length === 0) {
      const lower = customPrompt.toLowerCase();
      if (lower.includes("email") || lower.includes("letter") || lower.includes("apolog") || lower.includes("delay")) {
        extractedVars.push("project_name", "client_name", "reason_for_delay");
      } else if (lower.includes("code") || lower.includes("software") || lower.includes("function") || lower.includes("bug")) {
        extractedVars.push("language", "input_data", "expected_behavior");
      } else if (lower.includes("writing") || lower.includes("story") || lower.includes("blog") || lower.includes("article")) {
        extractedVars.push("target_audience", "main_topic", "key_points");
      } else {
        extractedVars.push("topic", "context_details", "extra_criteria");
      }
    }

    let variableInjectionsText = "";
    extractedVars.forEach(v => {
      variableInjectionsText += `- [${v}]: Inject details for ${v.replace(/_/g, " ")}.\n`;
    });

    const targetLabel = targetLlm === "gemini" ? "Google Gemini multi-step logical reasoning" 
                        : targetLlm === "claude" ? "Anthropic Claude precise contextual bounds"
                        : targetLlm === "chatgpt" ? "OpenAI ChatGPT directive execution"
                        : "custom artistic parameters";

    let localEnhanced = "";
    let localInstruction = "";
    const summary: string[] = [
      `Structured with '${activeFramework}' layout using PromptLift Local Client-Side Optimizer.`,
      `Tuned communication levels for ${selectedTone.toUpperCase()} metrics.`,
      `Successfully generated dynamic parameters: ${extractedVars.map(v => `[${v}]`).join(", ")} for live testing.`,
      `Configured custom directives optimized for ${targetLabel} context to prevent response degradation.`
    ];

    if (activeFramework === "role_action") {
      localEnhanced = `## Role
Act as a professional and elite specialist tuned for high-integrity ${selectedTone} execution.

## Context
You are tasked with executing tasks related to: "${customPrompt}"

## Objective
Formulate a highly polished response by dynamically injecting and processing these key parameters:
${variableInjectionsText}

## Constraints
- Adopt a clear, highly ${selectedTone} communicative voice.
- Ensure formatting is exceptionally structured and direct. Do not omit crucial parameters.
- Fit perfectly within high-performance constraint boundaries.`;

      localInstruction = `You are a helpful expert specialist aiding the user with ${selectedTone} structured tasks.`;
    } else if (activeFramework === "few_shot") {
      localEnhanced = `### Instructions & Persona
Act as an expert assistant. Tailor the response style to be ${selectedTone}.

### Dynamic Variables
Please substitute the following variables into your processing environment:
${variableInjectionsText}

### Inputs
Original Concept: ${customPrompt}

### Examples
### Input Example 1
Context: Input parameters with variables populated.
Expected Output: [An elite ${selectedTone} response executing the task with details]`;

      localInstruction = `You are a few-shot learning optimizer specialized in executing ${selectedTone} examples.`;
    } else if (activeFramework === "academic") {
      localEnhanced = `# Academic Research Prospectus & Inquiry Frame

## 1. Context & Theoretical Foundation
You are operating within an academic and scholarly research context. The main core focus area is: "${customPrompt}"

## 2. Dynamic Variables & Grounding Parameters
Please incorporate these parameters rigorously in your analysis and review:
${variableInjectionsText}

## 3. Methodological Demands & Critique
- Apply standard peer-reviewed literature rigor to outline analytical arguments.
- Formulate a clear tentative thesis statement or research hypothesis based on the topic.
- Ensure strict academic tone, highlighting limitations, objective reasoning, and structured citation suggestions.`;

      localInstruction = `You are an elite academic editor and methodology consultant aiding in rigorous peer-review grade designs.`;
    } else {
      localEnhanced = `### Objective & Tone: ${selectedTone.toUpperCase()}
You are a highly capable agent optimized for the ${targetLlm} output system.

### Background Draft
"${customPrompt}"

### Instruction Requirements
1. Structure output clearly with lists where appropriate.
2. Ingest the following key attributes dynamically:
${variableInjectionsText}
3. Maintain precise, error-free reasoning and focus exclusively on high-integrity execution.`;

      localInstruction = `You are an expert prompt instruction processor customized for ${selectedTone} styling.`;
    }

    if (extractedVars.length > 0) {
      const isAnyPresent = extractedVars.some(v => localEnhanced.includes(`[${v}]`));
      if (!isAnyPresent) {
        localEnhanced += `\n\n## Variable Checklist\nEnsure the values for ${extractedVars.map(v => `[${v}]`).join(", ")} are fully accounted for.`;
      }
    }

    return {
      enhancedPrompt: localEnhanced,
      changesSummary: summary,
      variables: extractedVars,
      systemInstructionSuggested: localInstruction
    };
  };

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

  // Autocorrect / Proofreader State
  const [detectedTypos, setDetectedTypos] = useState<{ word: string; suggestion: string }[]>([]);
  const [isAutocorrectLoading, setIsAutocorrectLoading] = useState<boolean>(false);
  const [showAutocorrectCelebration, setShowAutocorrectCelebration] = useState<boolean>(false);

  // Scan prompt for spelling typos in real-time
  useEffect(() => {
    setDetectedTypos(scanForTypos(prompt));
  }, [prompt]);

  const handleTriggerAutocorrect = async () => {
    if (!prompt || !prompt.trim()) return;
    triggerHaptic(50);
    setIsAutocorrectLoading(true);

    if (forceLocalEngine) {
      setTimeout(() => {
        const corrected = localAutocorrect(prompt);
        setPrompt(corrected);
        setShowAutocorrectCelebration(true);
        setTimeout(() => setShowAutocorrectCelebration(false), 2200);
        setIsAutocorrectLoading(false);
      }, 350);
      return;
    }

    try {
      let resolvedUrl = "/api/autocorrect";
      if (apiEndpoint && apiEndpoint.trim() !== "") {
        const cleanBase = apiEndpoint.trim().replace(/\/+$/, "");
        resolvedUrl = `${cleanBase}/api/autocorrect`;
      }

      const response = await fetch(resolvedUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ prompt })
      });

      if (!response.ok) {
        throw new Error("Proofreading server returned status error");
      }

      const data = await response.json();
      if (data.correctedPrompt) {
        setPrompt(data.correctedPrompt);
        setShowAutocorrectCelebration(true);
        setTimeout(() => setShowAutocorrectCelebration(false), 2200);
      }
    } catch (err) {
      console.warn("API autocorrect query failed. Utilizing offline fallback engine...", err);
      const corrected = localAutocorrect(prompt);
      setPrompt(corrected);
      setShowAutocorrectCelebration(true);
      setTimeout(() => setShowAutocorrectCelebration(false), 2200);
    } finally {
      setIsAutocorrectLoading(false);
    }
  };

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

  const handleSaveConnectionSettings = (endpoint: string, forceLocal: boolean) => {
    triggerHaptic(60);
    setApiEndpoint(endpoint);
    setForceLocalEngine(forceLocal);
    try {
      localStorage.setItem("prompt_enhancer_api_endpoint", endpoint);
      localStorage.setItem("prompt_enhancer_force_local", forceLocal ? "true" : "false");
    } catch (_) {}
    setShowSettings(false);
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

    // If force local compiler is active, compile instantly!
    if (forceLocalEngine) {
      setTimeout(() => {
        try {
          const localPayload = handleLocalEnhance(prompt, llmTarget, tone, framework);
          setEnhancedResult(localPayload.enhancedPrompt);
          setChangesSummary(localPayload.changesSummary);
          setVariables(localPayload.variables);
          setSystemInstructionSuggested(localPayload.systemInstructionSuggested);
          
          // Save item to history
          const newItem: HistoryItem = {
            id: Date.now().toString(),
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            originalPrompt: prompt,
            enhancedPrompt: localPayload.enhancedPrompt,
            changesSummary: localPayload.changesSummary,
            variables: localPayload.variables,
            systemInstructionSuggested: localPayload.systemInstructionSuggested,
            llmTarget,
            tone,
            framework
          };
          const updatedHistory = [newItem, ...history.slice(0, 14)];
          setHistory(updatedHistory);
          localStorage.setItem("prompt_enhancer_history", JSON.stringify(updatedHistory));
          setIsLoading(false);
        } catch (localErr: any) {
          setErrorText(localErr.message || "Failed during local blueprint compilation.");
          setIsLoading(false);
        }
      }, 150);
      return;
    }

    try {
      // Determine correct URL route
      let resolvedUrl = "/api/enhance";
      if (apiEndpoint && apiEndpoint.trim() !== "") {
        const cleanBase = apiEndpoint.trim().replace(/\/+$/, "");
        resolvedUrl = `${cleanBase}/api/enhance`;
      }

      console.log(`[API Request] Dispatching prompt enhance query to: ${resolvedUrl}`);
      
      const response = await fetch(resolvedUrl, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json"
        },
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
      console.warn("REST query failed to fetch from target server. Activating Local Client Compiler...", err);
      // Fallback: compile using local engine instantly instead of crashing
      try {
        const localPayload = handleLocalEnhance(prompt, llmTarget, tone, framework);
        setEnhancedResult(localPayload.enhancedPrompt);
        setChangesSummary([
          `Note: Target API server (${apiEndpoint || "Relative Host"}) compiled via our Local Client-Side fallback engine (reasons: network offline, CORS policy, or auth limits).`,
          ...localPayload.changesSummary
        ]);
        setVariables(localPayload.variables);
        setSystemInstructionSuggested(localPayload.systemInstructionSuggested);
        
        setErrorText("Server unreachable! Automatically completed with Local offline engine.");
        // Clear warning after 5 seconds
        setTimeout(() => setErrorText(null), 5000);

        // Save item to history
        const newItem: HistoryItem = {
          id: Date.now().toString(),
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          originalPrompt: prompt,
          enhancedPrompt: localPayload.enhancedPrompt,
          changesSummary: [
            "Local Offline Compiler activated.",
            ...localPayload.changesSummary
          ],
          variables: localPayload.variables,
          systemInstructionSuggested: localPayload.systemInstructionSuggested,
          llmTarget,
          tone,
          framework
        };
        const updatedHistory = [newItem, ...history.slice(0, 14)];
        setHistory(updatedHistory);
        localStorage.setItem("prompt_enhancer_history", JSON.stringify(updatedHistory));
      } catch (localErr: any) {
        setErrorText(`Network Error: ${err.message || "Failed to reach backend."} Local compiler error: ${localErr.message}`);
      }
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
            <div className="relative w-11 h-11 rounded-2xl flex items-center justify-center overflow-hidden bg-slate-950 border border-slate-800 shadow-md p-1.5 transition">
              <img src="/icon.svg" className="h-full w-full object-contain" alt="PromptLift Portal" referrerPolicy="no-referrer" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-md font-bold font-display tracking-tight leading-none">{customAppName}</span>
            </div>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-[0.15em] mt-1">Material Monet System</p>
          </div>
        </div>

        {/* Global Control Station */}
        <div className="flex items-center space-x-2.5">
          
          {/* Hybrid Engine Connection Toggle */}
          <button
            id="engine-settings-trigger-btn"
            onClick={() => { triggerHaptic(40); setShowSettings(true); }}
            className={`p-2.5 rounded-2xl border transition duration-200 cursor-pointer flex items-center space-x-1.5 ${
              showSettings 
                ? "bg-indigo-600 border-indigo-500 text-white shadow-md shadow-indigo-500/20" 
                : isDarkMode 
                ? "bg-slate-900 border-slate-800 text-slate-300 hover:text-white" 
                : "bg-slate-100 border-slate-200 text-slate-600 hover:bg-slate-200 hover:text-slate-900"
            }`}
            title="Connection & Hybrid Compiler Settings"
          >
            <Settings className="w-4 h-4" />
            <span className="text-[10px] font-sans uppercase tracking-widest font-extrabold hidden sm:inline-block">Engine Rules</span>
          </button>

          {/* Theme Mode Dark/Light Toggle */}
          <button
            id="dark-mode-toggle-btn"
            onClick={() => { triggerHaptic(); setIsDarkMode(!isDarkMode); }}
            className={`p-2.5 rounded-2xl border transition duration-200 cursor-pointer ${
              isDarkMode 
                ? "bg-slate-900 border-slate-800 text-amber-400 hover:text-amber-300" 
                : "bg-slate-100 border-slate-200 text-slate-600 hover:bg-slate-200 hover:text-slate-900"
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

            {/* Inline Autocorrect & Formatting Action Bar */}
            <div className="flex items-center justify-between mt-2 flex-wrap gap-2">
              <div className="flex items-center space-x-1.5 animate-fade-in">
                <button
                  type="button"
                  id="btn-autocorrect-proof"
                  onClick={handleTriggerAutocorrect}
                  disabled={isAutocorrectLoading || !prompt.trim()}
                  className={`px-3 py-1.5 rounded-xl text-[10px] font-bold uppercase tracking-wider flex items-center space-x-1.5 transition active:scale-95 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                    showAutocorrectCelebration
                      ? "bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400"
                      : isAutocorrectLoading
                      ? "bg-indigo-500/15 text-indigo-400 animate-pulse border border-indigo-500/10"
                      : isDarkMode
                      ? "bg-slate-950 border border-slate-850 hover:border-slate-700 text-indigo-400 hover:text-indigo-300"
                      : "bg-indigo-50 border border-indigo-100 hover:bg-indigo-105 text-indigo-700"
                  }`}
                  title="Auto-Correct Spelling, Typos & Minor Grammar"
                >
                  {isAutocorrectLoading ? (
                    <>
                      <div className="w-3 h-3 border-2 border-indigo-400 border-t-transparent rounded-full animate-spin" />
                      <span>Correcting...</span>
                    </>
                  ) : showAutocorrectCelebration ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-500 animate-bounce" />
                      <span>Polish applied!</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Auto-Correct Draft</span>
                    </>
                  )}
                </button>

                {/* Capitalize Sentence utility */}
                <button
                  type="button"
                  id="btn-capitalize-prompt"
                  onClick={() => {
                    const corrected = prompt.replace(/(^\s*|[.!?]\s+)([a-z])/g, (m, p1, p2) => p1 + p2.toUpperCase());
                    setPrompt(corrected);
                    triggerHaptic(20);
                  }}
                  disabled={!prompt.trim()}
                  className={`px-2.5 py-1.5 rounded-xl text-[10px] font-bold uppercase tracking-wider border transition cursor-pointer disabled:opacity-40 ${
                    isDarkMode
                      ? "bg-slate-950 border-slate-850 hover:border-slate-700 text-slate-400 hover:text-slate-200"
                      : "bg-slate-50 border border-slate-150 hover:bg-slate-100 text-slate-650 hover:text-slate-800"
                  }`}
                  title="Correct sentence capitalization errors"
                >
                  Aa
                </button>
              </div>

              {/* Utility to clear */}
              <div className="flex items-center space-x-1.5">
                {prompt && (
                  <button
                    type="button"
                    onClick={() => { setPrompt(""); triggerHaptic(15); }}
                    className="text-[10px] text-rose-500 font-bold uppercase hover:underline cursor-pointer"
                  >
                    Clear Draft
                  </button>
                )}
              </div>
            </div>

            {/* Smart Realtime Spelling warning bar */}
            {detectedTypos.length > 0 && (
              <div 
                className="mt-3 p-3 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-[10.5px] text-amber-800 dark:text-amber-400 flex items-center justify-between gap-2.5 animate-fade-in"
              >
                <div className="flex items-start space-x-2 min-w-0">
                  <AlertCircle className="w-3.5 h-3.5 flex-shrink-0 text-amber-500 mt-0.5 animate-pulse" />
                  <div className="min-w-0">
                    <span className="font-extrabold uppercase tracking-wider text-[9px] text-amber-600 dark:text-amber-500 block mb-0.5">Spelling Suggestion</span>
                    <p className="leading-tight font-medium truncate">
                      Typo detected: <span className="font-bold underline text-amber-900 dark:text-amber-300">{detectedTypos.map(t => t.word).join(", ")}</span>
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleTriggerAutocorrect}
                  disabled={isAutocorrectLoading}
                  className="px-2.5 py-1 bg-amber-500 hover:bg-amber-600 text-white font-extrabold text-[9px] uppercase tracking-wider rounded-lg transition shadow-sm cursor-pointer whitespace-nowrap"
                >
                  Auto-Fix
                </button>
              </div>
            )}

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
        <div className="flex items-center space-x-2.5">
          <img src="/icon.svg" className="w-4 h-4 object-contain" alt="Brand Icon" referrerPolicy="no-referrer" />
          <span>{customAppName} &bull; Creative Monet Slate</span>
        </div>
        <span>&bull; Stable Client Execution &bull; Built with utmost clarity</span>
      </footer>

      {/* Dynamic Connection & Engine settings overlay */}
      <AnimatePresence>
        {showSettings && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowSettings(false)}
              className="absolute inset-0 bg-slate-950/60 backdrop-blur-md"
            />

            {/* Dialog Container */}
            <motion.div
              initial={{ scale: 0.95, y: 15, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.95, y: 15, opacity: 0 }}
              transition={{ type: "spring", duration: 0.4 }}
              className={`relative max-w-lg w-full rounded-3xl border shadow-2xl p-6 overflow-hidden z-10 flex flex-col ${
                isDarkMode ? "bg-slate-900 border-slate-800 text-slate-150" : "bg-white border-slate-200 text-slate-805"
              }`}
            >
              <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-indigo-500 via-sky-500 to-emerald-500" />
              
              <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-500/10">
                <div className="flex items-center space-x-2">
                  <Settings className="w-5 h-5 text-indigo-500" />
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider font-display">Engine Connection Board</h3>
                    <p className="text-[10px] text-slate-400 font-bold tracking-tight">Configure offline compilers, CORS endpoints & fallback rules</p>
                  </div>
                </div>
                <button 
                  onClick={() => setShowSettings(false)}
                  className={`text-[9px] font-bold uppercase tracking-wider px-2.5 py-1 rounded bg-slate-55 border border-slate-200 dark:bg-slate-950/40 dark:border-slate-800 hover:bg-slate-500/10 cursor-pointer`}
                >
                  Close
                </button>
              </div>

              {/* Form Areas */}
              <div className="space-y-4 text-xs font-medium max-h-[380px] overflow-y-auto pr-1">
                
                {/* Compiler Engine Selection */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Compile Environment Mode</label>
                  <p className="text-[10px] text-slate-400 leading-normal mb-2">Configure whether to call your live remote server api or perform lightning-fast local template synthesis direct on your device.</p>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setTempForceLocal(false)}
                      className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                        !tempForceLocal
                          ? "border-indigo-500 bg-indigo-500/10 text-indigo-650 dark:text-indigo-300 font-bold"
                          : "border-slate-200 dark:border-slate-800 hover:bg-slate-500/5 text-slate-600 dark:text-slate-400"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[11px]">Online Server Mode</span>
                        <div className={`w-2.5 h-2.5 rounded-full ${!tempForceLocal ? "bg-indigo-505 bg-indigo-500 animate-pulse" : "bg-slate-400"}`} />
                      </div>
                      <span className="text-[9px] text-slate-400 font-normal block mt-1">Queries cloud servers and triggers Gemini LLM</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setTempForceLocal(true)}
                      className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                        tempForceLocal
                          ? "border-emerald-500 bg-emerald-505 bg-emerald-500/15 text-emerald-600 dark:text-emerald-350 font-bold"
                          : "border-slate-200 dark:border-slate-800 hover:bg-slate-500/5 text-slate-600 dark:text-slate-400"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[11px]">Instant Offline Fallback</span>
                        <div className={`w-2.5 h-2.5 rounded-full ${tempForceLocal ? "bg-emerald-550 bg-emerald-500" : "bg-slate-400"}`} />
                      </div>
                      <span className="text-[9px] text-slate-400 font-normal block mt-1">100% offline local device prompt synthesis</span>
                    </button>
                  </div>
                </div>

                {/* API Route Destination Selection */}
                {!tempForceLocal && (
                  <div className="space-y-2 pt-3 border-t border-slate-500/10">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Backend API Route Destination</label>
                    <p className="text-[10px] text-slate-400 leading-relaxed">
                      Select which backend address your device queries when assembling prompts. If testing on native phone/Capacitor, choose the <b>Production Preview URL</b>:
                    </p>

                    <div className="space-y-1.5">
                      {/* Production Preview Host */}
                      <button
                        type="button"
                        onClick={() => setTempApiEndpoint("https://ais-pre-pol6wqp6fet2xspij7wr23-961920883120.asia-southeast1.run.app")}
                        className={`w-full p-2.5 rounded-xl border text-left transition flex items-center justify-between cursor-pointer ${
                          tempApiEndpoint === "https://ais-pre-pol6wqp6fet2xspij7wr23-961920883120.asia-southeast1.run.app"
                            ? "border-indigo-500 bg-indigo-500/5 text-indigo-650 dark:text-indigo-300 font-bold"
                            : "border-slate-205 dark:border-slate-800 hover:bg-slate-500/5 text-slate-600 dark:text-slate-400"
                        }`}
                      >
                        <div className="min-w-0 pr-3">
                          <span className="text-[10.5px] block font-semibold">Production Public Preview Host</span>
                          <span className="text-[8.5px] text-slate-400 font-mono block truncate">https://ais-pre-pol6wqp6fet2xspij7wr23-961920883120.asia-southeast1.run.app</span>
                        </div>
                        <span className="px-1.5 py-0.5 text-[8px] bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 font-bold uppercase rounded flex-shrink-0">Mobile Default</span>
                      </button>

                      {/* Developer Sandbox Host */}
                      <button
                        type="button"
                        onClick={() => setTempApiEndpoint("https://ais-dev-pol6wqp6fet2xspij7wr23-961920883120.asia-southeast1.run.app")}
                        className={`w-full p-2.5 rounded-xl border text-left transition flex items-center justify-between cursor-pointer ${
                          tempApiEndpoint === "https://ais-dev-pol6wqp6fet2xspij7wr23-961920883120.asia-southeast1.run.app"
                            ? "border-amber-500 bg-amber-500/5 text-amber-600 dark:text-amber-300 font-bold"
                            : "border-slate-205 dark:border-slate-800 hover:bg-slate-500/5 text-slate-600 dark:text-slate-400"
                        }`}
                      >
                        <div className="min-w-0 pr-3">
                          <span className="text-[10.5px] block font-semibold">Development Workspace Sandbox</span>
                          <span className="text-[8.5px] text-slate-400 font-mono block truncate">https://ais-dev-pol6wqp6fet2xspij7wr23-961920883120.asia-southeast1.run.app</span>
                        </div>
                        <span className="px-1.5 py-0.5 text-[8px] bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 font-bold uppercase rounded flex-shrink-0">Gated Session Only</span>
                      </button>

                      {/* Web Standard Relative Route */}
                      <button
                        type="button"
                        onClick={() => setTempApiEndpoint("")}
                        className={`w-full p-2.5 rounded-xl border text-left transition flex items-center justify-between cursor-pointer ${
                          tempApiEndpoint === "" || tempApiEndpoint === "/"
                            ? "border-sky-500 bg-sky-500/5 text-sky-600 dark:text-sky-305 font-bold"
                            : "border-slate-205 dark:border-slate-800 hover:bg-slate-500/5 text-slate-600 dark:text-slate-400"
                        }`}
                      >
                        <div className="min-w-0 pr-3">
                          <span className="text-[10.5px] block font-semibold">Standard Web Host relative path</span>
                          <span className="text-[8.5px] text-slate-400 font-mono block truncate">/api/enhance (Auto-detected Host origin)</span>
                        </div>
                        <span className="px-1.5 py-0.5 text-[8px] bg-sky-100 dark:bg-sky-950 text-sky-700 dark:text-sky-300 font-bold uppercase rounded flex-shrink-0">Recommended for Web</span>
                      </button>
                    </div>

                    {/* Custom endpoint input */}
                    <div className="pt-2">
                      <span className="text-[9.5px] font-bold text-slate-450 uppercase tracking-widest block mb-1">Or paste custom Endpoint URL:</span>
                      <input
                        type="text"
                        value={tempApiEndpoint}
                        onChange={(e) => setTempApiEndpoint(e.target.value)}
                        placeholder="https://your-custom-backend.com"
                        className={`w-full p-2.5 rounded-xl text-[11px] font-mono border mb-1 outline-none transition focus:ring-1 focus:ring-indigo-500 ${
                          isDarkMode ? "bg-slate-950 border-slate-800 text-slate-200" : "bg-slate-50 border-slate-200 text-slate-800"
                        }`}
                      />
                    </div>
                  </div>
                )}

                {/* Device Meta Logs */}
                <div className={`p-3.5 rounded-2xl border text-[9.5px] leading-relaxed transition ${
                  isDarkMode ? "bg-slate-950/60 border-slate-800 text-slate-450" : "bg-slate-50 border-slate-150 text-slate-600"
                }`}>
                  <div className="font-bold uppercase tracking-wider mb-1 text-[9px] text-slate-450 flex items-center justify-between">
                    <span>Active Client Status Logs:</span>
                    <span className="text-emerald-500 flex items-center"><span className="w-1.5 h-1.5 rounded-full bg-emerald-555 bg-emerald-500 mr-1 animate-ping" />Online</span>
                  </div>
                  <div>Protocol: <span className="font-mono text-slate-500 dark:text-slate-400">{window.location.protocol}</span></div>
                  <div>Origin domain: <span className="font-mono text-slate-500 dark:text-slate-400">{window.location.host || "Local Sandbox Webview Container"}</span></div>
                  <div className="mt-1 flex items-start space-x-1">
                    <span className="text-indigo-500 font-semibold flex-shrink-0">CORS Support:</span>
                    <span className="text-slate-450">Cross-Origin access headers are active. Fallback engine is operational to absorb server blocks.</span>
                  </div>
                </div>

              </div>

              {/* Action Buttons */}
              <div className="flex space-x-2 mt-5 pt-3 border-t border-slate-500/10">
                <button
                  type="button"
                  onClick={() => setShowSettings(false)}
                  className={`flex-1 py-2.5 rounded-xl text-[10.5px] font-bold uppercase transition cursor-pointer ${
                    isDarkMode ? "bg-slate-800 hover:bg-slate-750 text-slate-300" : "bg-slate-100 hover:bg-slate-150 text-slate-600"
                  }`}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => handleSaveConnectionSettings(tempApiEndpoint, tempForceLocal)}
                  className={`flex-1 py-2.5 rounded-xl text-[10.5px] font-bold uppercase transition cursor-pointer bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm shadow-indigo-500/10`}
                >
                  Apply Settings
                </button>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
