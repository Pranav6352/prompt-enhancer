import React, { useState, useEffect } from "react";
import PhoneFrame from "./components/PhoneFrame";
import EnhancerTab from "./components/EnhancerTab";
import ResultTab from "./components/ResultTab";
import { LLMTarget, PromptFramework, HistoryItem, ChatMessage, ThemePalette } from "./types";
import { 
  Sparkles, 
  History, 
  Play, 
  Copy, 
  Check, 
  ChevronRight, 
  Send, 
  Cpu, 
  AlertCircle,
  Clock,
  User,
  Sliders,
  RotateCcw,
  BookOpen,
  Maximize2,
  Smartphone,
  Monitor
} from "lucide-react";

export default function App() {
  // Main State
  const [prompt, setPrompt] = useState<string>("Write an email apologizing for a delayed project projection.");
  const [llmTarget, setLlmTarget] = useState<LLMTarget>("gemini");
  const [tone, setTone] = useState<string>("professional");
  const [framework, setFramework] = useState<PromptFramework>("role_action");
  
  // Enhancement Response State
  const [enhancedResult, setEnhancedResult] = useState<string>("## Role\nAct as a Principal Project Manager and Communications Counselor.\n\n## Context\nYou are communicating a delay regarding the current sprint's deliverables [project_name] to high-stakes client sponsors [client_name].\n\n## Objective\nFormulate a highly transparent, empathetic, yet structured email apologizing for the project projection delay, explaining the [reason_for_delay] without passing blame, and detailing concrete strategic steps to offset future delays.\n\n## Constraints\n- Adopt a corporate, authoritative, yet cooperative tone.\n- Ensure a professional sign-off and call-to-action.\n- Do not exceed 250 words.");
  const [changesSummary, setChangesSummary] = useState<string[]>([
    "Established a highly authoritative PM consultant persona to reassure stakeholders.",
    "Structured output parameters in a clean standard markdown protocol for elevated clarity.",
    "Integrated dynamic parameters [project_name], [client_name], and [reason_for_delay] for generic reuse.",
    "Suppressed excuses and structured direct action points to restore timeline confidence."
  ]);
  const [variables, setVariables] = useState<string[]>(["project_name", "client_name", "reason_for_delay"]);
  const [systemInstructionSuggested, setSystemInstructionSuggested] = useState<string>("You are a helpful expert project manager specializing in high-tension stakeholder communication.");

  // Interaction variables values (for desktop & simulation views)
  const [variableValues, setVariableValues] = useState<Record<string, string>>({
    project_name: "Phoenix Cloud Migration",
    client_name: "Apex Global Holdings",
    reason_for_delay: "unexpected database schema compilation conflicts"
  });

  // UI state
  const [activeTheme, setActiveTheme] = useState<ThemePalette>("teal");
  const [activePhoneTab, setActivePhoneTab] = useState<"enhance" | "result" | "sandbox" | "history">("enhance");
  const [isLoading, setIsLoading] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);

  // Android Specific States
  const [isNativeMode, setIsNativeMode] = useState<boolean>(false);
  const [isDarkMode, setIsDarkMode] = useState<boolean>(false);
  const [hapticsEnabled, setHapticsEnabled] = useState<boolean>(true);

  // Automatically switch to Native mobile mode if screen width is narrow
  useEffect(() => {
    const checkSize = () => {
      if (window.innerWidth < 1024) {
        setIsNativeMode(true);
      }
    };
    checkSize();
    window.addEventListener("resize", checkSize);
    return () => window.removeEventListener("resize", checkSize);
  }, []);

  // History State
  const [history, setHistory] = useState<HistoryItem[]>([]);

  // Sandbox chat simulation state
  const [sandboxMessages, setSandboxMessages] = useState<ChatMessage[]>([
    { id: "1", role: "system", text: "Simulator ready. Your prompt and system instructions are loaded. Input text below to see how the model behaves!" },
    { id: "2", role: "model", text: "Greetings Apex Global Holdings, I am ready to process the Phoenix Cloud Migration communication. How can I assist you with this notification?" }
  ]);
  const [sandboxInput, setSandboxInput] = useState("");
  const [isSandboxLoading, setIsSandboxLoading] = useState(false);

  // Load history from localStorage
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

  // Sync variables when enhancement results change
  useEffect(() => {
    const initial: Record<string, string> = {};
    variables.forEach(v => {
      initial[v] = variableValues[v] || "";
    });
    setVariableValues(initial);
  }, [variables]);

  // Compute final compiled prompt based on custom variables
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

  // Call Express API backend to enhance
  const handleEnhance = async () => {
    if (!prompt.trim()) return;
    setIsLoading(true);
    setErrorText(null);
    try {
      const response = await fetch("/api/enhance", {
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
      
      // Update result state
      setEnhancedResult(data.enhancedPrompt);
      setChangesSummary(data.changesSummary || []);
      setVariables(data.variables || []);
      setSystemInstructionSuggested(data.systemInstructionSuggested || "");
      
      // Save item to history list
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

      const updatedHistory = [newItem, ...history.slice(0, 19)];
      setHistory(updatedHistory);
      localStorage.setItem("prompt_enhancer_history", JSON.stringify(updatedHistory));

      // Switch screen inside virtual phone content
      setActivePhoneTab("result");
    } catch (err: any) {
      console.error(err);
      setErrorText(err.message || "Something went wrong while connecting with the system model.");
    } finally {
      setIsLoading(false);
    }
  };

  // Run a test sandbox interaction turn
  const handleSendSandbox = async () => {
    if (!sandboxInput.trim()) return;
    const userMessageText = sandboxInput;
    setSandboxInput("");
    
    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: "user",
      text: userMessageText
    };

    setSandboxMessages(prev => [...prev, userMsg]);
    setIsSandboxLoading(true);

    try {
      const response = await fetch("/api/sandbox", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: compiledPromptValue,
          systemInstruction: systemInstructionSuggested,
          userMessage: userMessageText
        })
      });

      if (!response.ok) {
        throw new Error("Sandbox failed to respond correctly.");
      }

      const data = await response.json();
      const modelMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: "model",
        text: data.output
      };
      setSandboxMessages(prev => [...prev, modelMsg]);
    } catch (err: any) {
      const errorMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: "system",
        text: `Error parsing sandbox response: ${err.message || "Unknown communication failure"}`
      };
      setSandboxMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsSandboxLoading(false);
    }
  };

  const handleApplyHistory = (item: HistoryItem) => {
    setPrompt(item.originalPrompt);
    setEnhancedResult(item.enhancedPrompt);
    setChangesSummary(item.changesSummary);
    setVariables(item.variables);
    setSystemInstructionSuggested(item.systemInstructionSuggested);
    setLlmTarget(item.llmTarget);
    setTone(item.tone);
    setFramework(item.framework as PromptFramework);
    setActivePhoneTab("result");
  };

  const clearHistory = () => {
    setHistory([]);
    localStorage.removeItem("prompt_enhancer_history");
  };

  // Dynamic theme colors helper
  const getThemeColorClass = () => {
    switch (activeTheme) {
      case "teal": return "bg-teal-600";
      case "lavender": return "bg-indigo-600";
      case "crimson": return "bg-rose-600";
      case "forest": return "bg-emerald-700";
      case "charcoal": return "bg-slate-700";
      default: return "bg-teal-600";
    }
  };

  const getThemeTextClass = () => {
    switch (activeTheme) {
      case "teal": return "text-teal-600";
      case "lavender": return "text-indigo-600";
      case "crimson": return "text-rose-600";
      case "forest": return "text-emerald-700";
      case "charcoal": return "text-slate-700";
      default: return "text-teal-600";
    }
  };

  return (
    <div className={`min-h-screen ${isNativeMode && isDarkMode ? "bg-slate-950 text-slate-100" : "bg-slate-50 text-slate-800"} font-sans flex flex-col overflow-x-hidden`} id="app-root-container">
      
      {/* PROFESSIONAL POLISH TOP EXECUTIVE BANNER */}
      {!isNativeMode && (
        <header className="h-16 bg-white border-b border-slate-200 px-6 lg:px-12 flex items-center justify-between shadow-sm flex-shrink-0 z-10">
          <div className="flex items-center space-x-3">
          <div className="w-9 h-9 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-bold shadow-md shadow-indigo-100">
            <Sparkles className="h-4.5 w-4.5" />
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <span className="text-base font-bold tracking-tight text-slate-900">PromptLift Studio</span>
              <span className="px-2 py-0.5 bg-green-100 text-green-700 text-[9px] font-extrabold rounded uppercase tracking-wide">
                Stable v4.2
              </span>
            </div>
            <p className="text-[10px] text-slate-400 font-medium">Enterprise prompt architectures mapped dynamically</p>
          </div>
        </div>

        {/* Current Info Panel */}
        <div className="hidden md:flex items-center space-x-6 text-xs text-slate-500">
          <div className="flex items-center space-x-2">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            <span className="font-mono text-[11px]">UTC: 2026-06-10 10:52</span>
          </div>
          <div className="flex items-center space-x-2 bg-indigo-50/50 px-3 py-1 rounded-xl border border-indigo-100/30">
            <User className="w-3.5 h-3.5 text-indigo-500" />
            <span className="font-semibold text-slate-700">Developer Access</span>
          </div>
        </div>
      </header>
      )}

      {/* DUAL WORKSPACE SPLIT: LEFT DESKTOP ANALYTICS & BLUEPRINT, RIGHT INTERACTIVE PHONE EMULATOR */}
      <div className={isNativeMode ? "flex-1 flex flex-col w-full h-full justify-center items-center overflow-y-auto" : "flex-1 grid grid-cols-1 lg:grid-cols-12 gap-8 p-4 lg:p-10 max-w-7xl w-full mx-auto overflow-y-auto"}>
        
        {/* LEFT COLUMN: DESKTOP PROMPT PLATFORM WORKSPACE - Occupies 7 columns */}
        {!isNativeMode && (
          <div className="lg:col-span-7 flex flex-col space-y-6">
          
          {/* Header Description & Action Info */}
          <div className="bg-slate-900 text-white p-6 rounded-3xl relative overflow-hidden shadow-lg shadow-slate-900/10">
            <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none transform translate-x-4 -translate-y-4">
              <Cpu className="w-48 h-48" />
            </div>
            <div className="relative z-10 space-y-2">
              <div className="inline-flex items-center px-2.5 py-1 rounded-full bg-indigo-500/20 text-indigo-300 text-[10px] uppercase font-bold tracking-wider">
                <Sparkles className="w-3 h-3 mr-1" /> Professional Polish Theme Active
              </div>
              <h2 className="text-xl font-bold tracking-tight">Android Prompt Refinement Engine</h2>
              <p className="text-xs text-slate-300 leading-relaxed max-w-xl">
                Improve instruction clarity, reduce hallucination, scale multi-turn performance, and test prompt structures seamlessly inside a fully interactive simulation environment.
              </p>
            </div>
          </div>

          {/* Quick error state container inside layout */}
          {errorText && (
            <div className="bg-rose-50 border border-rose-200 p-4 rounded-2xl flex items-start space-x-3 text-xs text-rose-800 animate-slide-in">
              <AlertCircle className="w-4 h-4 text-rose-500 flex-shrink-0 mt-0.5" />
              <div>
                <span className="font-bold">Enhancement Failed: </span>
                <span>{errorText}</span>
              </div>
            </div>
          )}

          {/* TWO DOCK PANELS: ACTIVE ORIGINAL INPUT & REAL-TIME COMPILED PREVIEW */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            
            {/* 1. ORIGINAL DRAFT PROMPT WINDOW */}
            <div className="md:col-span-5 flex flex-col bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center">
                  <span className="w-2 h-2 rounded-full bg-slate-300 mr-1.5 animate-pulse" />
                  Draft Input
                </h3>
                <span className="text-[10px] text-slate-400 font-mono italic">Chars: {prompt.length}</span>
              </div>
              
              <div className="flex-1 flex flex-col">
                <textarea
                  id="desktop-input-draft"
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="Paste raw draft concept..."
                  className="w-full flex-1 bg-slate-50/50 hover:bg-slate-50 focus:bg-white p-3.5 rounded-xl border border-slate-200/60 focus:border-indigo-500 outline-none text-xs font-medium text-slate-700 leading-relaxed resize-none transition min-h-[140px]"
                />
              </div>

              {/* Status Badge */}
              <div className="flex flex-wrap gap-1.5 pt-1">
                <span className="px-2 py-0.5 bg-slate-100 text-slate-600 text-[9px] rounded border border-slate-200/55 font-medium uppercase">
                  {llmTarget} Optimization
                </span>
                <span className="px-2 py-0.5 bg-slate-100 text-slate-600 text-[9px] rounded border border-slate-200/55 font-medium uppercase">
                  {tone}
                </span>
              </div>
            </div>

            {/* 2. OPTIMIZED REAL-TIME COMPILED ARCHITECTURE PREVIEW */}
            <div className="md:col-span-7 flex flex-col bg-white border border-slate-200 rounded-2xl p-5 shadow-md border-t-4 border-t-indigo-600 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center">
                  <span className="w-2.5 h-2.5 rounded-full bg-indigo-600 mr-2" />
                  Optimized Blueprint Code
                </h3>
                <span className="text-[10px] font-extrabold text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded-full">
                  Compiled &amp; Active
                </span>
              </div>

              {/* Blueprint Text block */}
              <div className="flex-1 bg-slate-900 text-slate-200 p-4 rounded-xl font-mono text-[11px] leading-relaxed max-h-[180px] overflow-y-auto whitespace-pre-wrap select-text border border-slate-800">
                {compiledPromptValue}
              </div>

              {/* Interactive Values Injector for Quick Tweaking inside Desktop Side */}
              {variables.length > 0 && (
                <div className="space-y-2 pt-1 border-t border-slate-100">
                  <div className="flex items-center space-x-1">
                    <Sliders className="w-3 h-3 text-indigo-500" />
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">Adjust Desktop Values</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {variables.map(item => (
                      <div key={item} className="flex flex-col space-y-0.5">
                        <span className="text-[9px] font-bold text-slate-400 truncate">[{item}]</span>
                        <input
                          type="text"
                          id={`desktop-var-${item}`}
                          value={variableValues[item] || ""}
                          onChange={(e) => setVariableValues(prev => ({ ...prev, [item]: e.target.value }))}
                          placeholder={`Value...`}
                          className="p-1 px-2 border border-slate-200 text-[10px] font-medium rounded-lg bg-slate-50/70 focus:bg-white outline-none w-full"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

          </div>

          {/* ANALYTICS BAR METRICS */}
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex flex-col justify-between hover:border-slate-300 transition">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Clarity Score</span>
              <span className="text-xl font-bold text-indigo-600 mt-1 flex items-baseline">
                98% <span className="text-[10px] text-emerald-500 font-semibold ml-1">Excellent</span>
              </span>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex flex-col justify-between hover:border-slate-300 transition">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Context Depth</span>
              <span className="text-xl font-bold text-indigo-600 mt-1">High</span>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex flex-col justify-between hover:border-slate-300 transition">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Estimated Grade</span>
              <span className="text-xl font-bold text-indigo-600 mt-1 flex items-baseline">
                A+ <span className="text-[9px] text-slate-400 font-normal ml-1">optimized</span>
              </span>
            </div>
          </div>

          {/* DESKTOP DESCRIPTIVE METRIC ACCORDION & TIPS */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-3.5">
            <div className="flex items-center space-x-1.5 text-slate-700 font-bold text-xs">
              <BookOpen className="w-4 h-4 text-indigo-500" />
              <span>Prompt Architecture Advice</span>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-slate-600 leading-normal">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <span className="font-bold text-slate-800 block mb-0.5">🚀 Variable Injections</span>
                <span>By typing parameters in brackets such as <code className="font-mono bg-white/70 px-1 text-slate-700">[parameter]</code>, our platform generates instant interactive forms in the phone simulation for instant testing.</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <span className="font-bold text-slate-800 block mb-0.5">🧠 Optimized Reasoner</span>
                <span>Each LLM optimization has physical changes: Gemini prioritizes logical bracket tags, Claude focuses on contextual boundaries, ChatGPT prefers direct commands.</span>
              </div>
            </div>
          </div>

          {/* Desktop History Archive quick references */}
          {history.length > 0 && (
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-3">
              <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                <div className="flex items-center space-x-1.5">
                  <History className="w-4 h-4 text-slate-500" />
                  <span>Desktop History Panel</span>
                </div>
                <button 
                  id="clear-desktop-hist-btn"
                  onClick={clearHistory}
                  className="text-[10px] text-rose-500 hover:text-rose-700 hover:underline"
                >
                  Clear All
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {history.map((item) => (
                  <button
                    key={item.id}
                    id={`desktop-hist-item-${item.id}`}
                    onClick={() => handleApplyHistory(item)}
                    className="flex items-start p-2.5 bg-slate-50/50 hover:bg-slate-50 border border-slate-100 rounded-xl text-left transition group"
                  >
                    <div className="mr-2 px-1.5 py-0.5 rounded bg-white text-[9px] font-semibold text-slate-500 uppercase border border-slate-200/50">
                      {item.llmTarget}
                    </div>
                    <div className="flex-1 min-w-0">
                      <span className="text-[11px] font-bold text-slate-700 block truncate group-hover:text-indigo-600 leading-tight">
                        {item.originalPrompt}
                      </span>
                      <span className="text-[9px] text-slate-400 select-none">{item.timestamp}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

        </div>
        )}

        {/* RIGHT COLUMN: INTERACTIVE LIVE PHONE SIMULATION VIEW - Occupies 5 columns */}
        <div className={isNativeMode ? "w-full max-w-md mx-auto" : "lg:col-span-5 flex flex-col items-center justify-center"}>
          
          <PhoneFrame 
            activeTheme={activeTheme} 
            setActiveTheme={setActiveTheme}
            isNativeMode={isNativeMode}
            setIsNativeMode={setIsNativeMode}
            isDarkMode={isDarkMode}
            setIsDarkMode={setIsDarkMode}
            hapticsEnabled={hapticsEnabled}
            setHapticsEnabled={setHapticsEnabled}
          >
            
            {/* Phone Screen App Header */}
            <div className={`flex items-center justify-between py-3 px-1 border-b mb-3 flex-shrink-0 ${isDarkMode ? "border-slate-800" : "border-slate-200/50"}`}>
              <div className="flex items-center space-x-2">
                <div className={`p-1.5 rounded-lg text-white ${getThemeColorClass()}`}>
                  <Sparkles className="h-3.5 w-3.5" />
                </div>
                <div>
                  <h4 className={`text-[13px] font-extrabold leading-none ${isDarkMode ? "text-white" : "text-slate-800"}`}>PromptLifting App</h4>
                  <span className="text-[8.5px] text-slate-400 font-semibold uppercase tracking-wider">Android Simulation</span>
                </div>
              </div>

              <div className="flex items-center space-x-1">
                <span className={`px-1.5 py-0.5 rounded-full text-[8.5px] font-bold ${isDarkMode ? "text-indigo-300 bg-indigo-950/60" : "text-indigo-700 bg-indigo-50"}`}>
                  PRO ACTIVE
                </span>
              </div>
            </div>

            {/* Android Multi-Tab Navigation pills */}
            <div className={`flex p-1 rounded-2xl mb-4 text-[10px] font-bold overflow-x-auto whitespace-nowrap scrollbar-none flex-shrink-0 ${
              isDarkMode ? "bg-slate-800/60" : "bg-slate-200/60"
            }`}>
              <button
                id="phone-tab-enhance"
                onClick={() => setActivePhoneTab("enhance")}
                className={`flex-1 py-1.5 px-3 rounded-xl transition ${
                  activePhoneTab === "enhance" 
                    ? isDarkMode 
                      ? "bg-slate-700 text-white shadow-xs" 
                      : "bg-white text-slate-800 shadow-xs" 
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                1. Refinement
              </button>
              <button
                id="phone-tab-result"
                onClick={() => setActivePhoneTab("result")}
                className={`flex-1 py-1.5 px-3 rounded-xl transition ${
                  activePhoneTab === "result" 
                    ? isDarkMode 
                      ? "bg-slate-700 text-white shadow-xs" 
                      : "bg-white text-slate-800 shadow-xs" 
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                2. Blueprint
              </button>
              <button
                id="phone-tab-sandbox"
                onClick={() => setActivePhoneTab("sandbox")}
                className={`flex-1 py-1.5 px-3 rounded-xl transition ${
                  activePhoneTab === "sandbox" 
                    ? isDarkMode 
                      ? "bg-slate-700 text-white shadow-xs" 
                      : "bg-white text-slate-800 shadow-xs" 
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                3. Sandbox
              </button>
              <button
                id="phone-tab-history"
                onClick={() => setActivePhoneTab("history")}
                className={`flex-1 py-1.5 px-3 rounded-xl transition ${
                  activePhoneTab === "history" 
                    ? isDarkMode 
                      ? "bg-slate-700 text-white shadow-xs" 
                      : "bg-white text-slate-800 shadow-xs" 
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                History
              </button>
            </div>

            {/* Simulated App screen contents switch rendering */}
            <div className="flex-1 overflow-y-auto pr-0.5 scrollbar-thin">
              
              {activePhoneTab === "enhance" && (
                <EnhancerTab
                  prompt={prompt}
                  setPrompt={setPrompt}
                  llmTarget={llmTarget}
                  setLlmTarget={setLlmTarget}
                  tone={tone}
                  setTone={setTone}
                  framework={framework}
                  setFramework={setFramework}
                  onEnhance={handleEnhance}
                  isLoading={isLoading}
                  activeThemeColor={getThemeColorClass()}
                />
              )}

              {activePhoneTab === "result" && (
                <ResultTab
                  originalPrompt={prompt}
                  enhancedPrompt={enhancedResult}
                  changesSummary={changesSummary}
                  variables={variables}
                  systemInstructionSuggested={systemInstructionSuggested}
                  llmTarget={llmTarget}
                  activeThemeColor={getThemeColorClass()}
                  onGoToSandbox={(compiled, sysInst) => {
                    // Update variables local copy in variableValues then set tab
                    setActivePhoneTab("sandbox");
                    setSandboxMessages([
                      { id: "s1", role: "system", text: "New Sandbox playground instantiated." },
                      { id: "s2", role: "model", text: "Ready to preview test queries. Send a query below to prompt the compiled instruction set." }
                    ]);
                  }}
                />
              )}

              {activePhoneTab === "sandbox" && (
                <div className="flex flex-col h-full space-y-4 animate-fade-in" id="phone-sandbox-container">
                  <div className="bg-white/90 p-3 rounded-2xl border border-slate-100 flex flex-col space-y-1">
                    <span className="text-[9px] font-bold text-slate-400 uppercase">Active Testing Sandbox</span>
                    <p className="text-[10px] text-slate-500 leading-normal">
                      Simulate model responses using the configured system prompts and variables.
                    </p>
                  </div>

                  {/* Message terminal stream inside smartphone */}
                  <div className="bg-slate-900 rounded-3xl p-3 border border-slate-800 flex flex-col space-y-2 max-h-[290px] overflow-y-auto scrollbar-thin flex-1 min-h-[160px]">
                    {sandboxMessages.map((msg, index) => {
                      const isUser = msg.role === "user";
                      const isSys = msg.role === "system";
                      
                      return (
                        <div
                          key={msg.id || index}
                          className={`flex flex-col max-w-[85%] ${
                            isUser ? "self-end items-end" : "self-start"
                          }`}
                        >
                          <span className={`text-[8px] font-bold uppercase tracking-wider mb-0.5 ${
                            isUser ? "text-indigo-400" : isSys ? "text-amber-500" : "text-emerald-400"
                          }`}>
                            {isUser ? "You" : isSys ? "System Guard" : "Assistant Core"}
                          </span>
                          <div className={`p-2.5 rounded-2xl text-[10.5px] leading-relaxed break-words font-mono ${
                            isUser 
                              ? "bg-indigo-600 text-white rounded-tr-none" 
                              : isSys
                              ? "bg-amber-950/40 text-amber-200 border border-amber-900/40 rounded-tl-none font-sans"
                              : "bg-slate-850 text-slate-200 border border-slate-800 rounded-tl-none"
                          }`}>
                            {msg.text}
                          </div>
                        </div>
                      );
                    })}

                    {isSandboxLoading && (
                      <div className="flex items-center space-x-2 text-[10px] text-slate-400 italic p-1">
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-bounce" />
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-bounce delay-100" />
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-bounce delay-200" />
                        <span>Generating response...</span>
                      </div>
                    )}
                  </div>

                  {/* Submission form */}
                  <div className="flex items-center space-x-1.5 pt-1">
                    <input
                      type="text"
                      id="sandbox-input-box"
                      value={sandboxInput}
                      onChange={(e) => setSandboxInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleSendSandbox();
                      }}
                      placeholder="Input message variable test..."
                      className="flex-1 bg-white p-2.5 px-3 rounded-2xl border border-slate-200 focus:border-indigo-500 text-[11px] font-medium outline-none transition"
                    />
                    <button
                      id="sandbox-send-btn"
                      onClick={handleSendSandbox}
                      disabled={isSandboxLoading || !sandboxInput.trim()}
                      className={`p-2.5 rounded-xl text-white ${getThemeColorClass()} hover:brightness-105 active:scale-95 disabled:bg-slate-350 transition flex items-center justify-center`}
                    >
                      <Send className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {activePhoneTab === "history" && (
                <div className="flex flex-col space-y-3 animate-fade-in" id="phone-history-container">
                  <div className="flex items-center justify-between px-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">History Log</span>
                    {history.length > 0 && (
                      <button
                        id="phone-clear-history-btn"
                        onClick={clearHistory}
                        className="text-[9px] text-rose-500 font-bold hover:underline"
                      >
                        Delete Logs
                      </button>
                    )}
                  </div>

                  {history.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-10 px-4 text-center bg-white/70 rounded-2xl border border-slate-100/50">
                      <History className="h-8 w-8 text-slate-350 mb-2" />
                      <span className="text-xs font-bold text-slate-600 block">No History Discovered</span>
                      <p className="text-[10px] text-slate-400 mt-1 max-w-xs leading-normal">
                        Your optimized prompts will appear here for one-click reload.
                      </p>
                    </div>
                  ) : (
                    <div className="flex flex-col space-y-2">
                      {history.map((item) => (
                        <button
                          key={item.id}
                          id={`phone-history-item-${item.id}`}
                          onClick={() => handleApplyHistory(item)}
                          className="flex flex-col items-start p-3 bg-white hover:bg-slate-50 border border-slate-100 rounded-2xl transition text-left relative group select-text"
                        >
                          <div className="flex items-center justify-between w-full mb-1">
                            <span className={`px-1.5 py-0.5 rounded text-[8px] font-bold uppercase ${
                              item.llmTarget === "gemini" ? "bg-blue-50 text-blue-700 border border-blue-100" : "bg-slate-100 text-slate-700"
                            }`}>
                              {item.llmTarget}
                            </span>
                            <span className="text-[8.5px] text-slate-400 font-medium">{item.timestamp}</span>
                          </div>
                          
                          <p className="text-xs text-slate-700 font-semibold truncate w-full mb-0.5">
                            {item.originalPrompt}
                          </p>

                          <div className="flex items-center text-[9px] text-slate-400 mt-1">
                            <span>Framework: <code className="font-mono">{item.framework}</code></span>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

            </div>

          </PhoneFrame>

        </div>

      </div>

    </div>
  );
}
