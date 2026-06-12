import React, { useState, useEffect } from "react";
import { Sparkles, Copy, Check, ChevronRight, CornerDownRight, Sliders, Play, Code, Info } from "lucide-react";
import { LLMTarget } from "../types";

interface ResultTabProps {
  originalPrompt: string;
  enhancedPrompt: string;
  changesSummary: string[];
  variables: string[];
  systemInstructionSuggested: string;
  llmTarget: LLMTarget;
  activeThemeColor: string;
  onGoToSandbox: (compiled: string, sysInst: string) => void;
}

export default function ResultTab({
  originalPrompt,
  enhancedPrompt,
  changesSummary,
  variables,
  systemInstructionSuggested,
  llmTarget,
  activeThemeColor,
  onGoToSandbox,
}: ResultTabProps) {
  const [variableValues, setVariableValues] = useState<Record<string, string>>({});
  const [copiedRaw, setCopiedRaw] = useState(false);
  const [copiedCompiled, setCopiedCompiled] = useState(false);
  const [copiedSys, setCopiedSys] = useState(false);
  const [viewMode, setViewMode] = useState<"template" | "compiled">("template");

  // Initialize variable inputs
  useEffect(() => {
    const initial: Record<string, string> = {};
    variables.forEach((v) => {
      // Default to empty strings or a neat default placeholder
      initial[v] = "";
    });
    setVariableValues(initial);
    // Switch to compiled automatically if no variables, or template if variables exist
    setViewMode(variables.length > 0 ? "template" : "compiled");
  }, [variables, enhancedPrompt]);

  const handleVariableChange = (key: string, val: string) => {
    setVariableValues((prev) => ({
      ...prev,
      [key]: val,
    }));
  };

  // Compile prompt by substituting [var] with value or keeping [var] if empty
  const getCompiledPrompt = () => {
    let result = enhancedPrompt;
    variables.forEach((v) => {
      const val = variableValues[v]?.trim();
      const replacement = val ? val : `[${v}]`;
      // Escape for regex
      const escapedVar = v.replace(/[-\/\\^$*+?.()|[\]{}]/g, "\\$&");
      const regex = new RegExp(`\\[${escapedVar}\\]`, "g");
      result = result.replace(regex, replacement);
    });
    return result;
  };

  const triggerCopy = async (text: string, type: "raw" | "compiled" | "sys") => {
    try {
      await navigator.clipboard.writeText(text);

      // Trigger standard API haptic if on physical Android
      if (window.navigator?.vibrate) {
        window.navigator.vibrate(35);
      }

      if (type === "raw") {
        setCopiedRaw(true);
        setTimeout(() => setCopiedRaw(false), 2000);
      } else if (type === "compiled") {
        setCopiedCompiled(true);
        setTimeout(() => setCopiedCompiled(false), 2000);
      } else {
        setCopiedSys(true);
        setTimeout(() => setCopiedSys(false), 2000);
      }
    } catch (err) {
      console.warn("Failed to copy using clipboard API", err);
    }
  };

  const compiledPrompt = getCompiledPrompt();

  return (
    <div className="flex flex-col space-y-5 animate-fade-in py-1" id="result-tab-container">
      
      {/* Platform target indicator */}
      <div className="flex items-center justify-between bg-slate-800 text-white p-3 rounded-2xl shadow-sm">
        <div>
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block leading-none mb-1">Architecture Configured For</span>
          <span className="text-xs font-bold font-mono text-indigo-300 capitalize">{llmTarget} Optimization</span>
        </div>
        <div className="p-1 px-3 bg-white/10 text-white rounded-xl text-[10px] font-bold">
          Active Template
        </div>
      </div>

      {/* Dynamic Variables Form (Visible only if variables exist!) */}
      {variables.length > 0 && (
        <div className="bg-white/95 backdrop-blur-sm p-4 rounded-3xl shadow-sm border border-slate-100/50 flex flex-col space-y-3">
          <div className="flex items-center space-x-1.5 text-slate-800 font-bold text-xs">
            <Sliders className="h-4 w-4 text-indigo-500" />
            <span>Interactive Variables Injector</span>
          </div>
          <p className="text-[10px] text-slate-500 leading-normal">
            We discovered customizable parameters in your prompt. Fill them out below to inject values in real time:
          </p>
          <div className="space-y-2.5">
            {variables.map((variable) => (
              <div key={variable} className="flex flex-col space-y-1">
                <span className="text-[10px] font-bold text-slate-600 capitalize">
                  [{variable}]
                </span>
                <input
                  type="text"
                  id={`variable-input-${variable}`}
                  placeholder={`Enter value for [${variable}]...`}
                  value={variableValues[variable] || ""}
                  onChange={(e) => handleVariableChange(variable, e.target.value)}
                  className="w-full bg-slate-50 p-2.5 rounded-xl border border-slate-200 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20 text-xs font-medium text-slate-800 outline-none transition"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* View Switcher: Template vs Compiled */}
      <div className="flex bg-slate-100 p-1 rounded-2xl">
        <button
          id="view-template-btn"
          onClick={() => setViewMode("template")}
          className={`flex-1 py-2 text-center text-xs font-bold rounded-xl transition ${
            viewMode === "template" ? "bg-white text-slate-800 shadow-sm" : "text-slate-500 hover:text-slate-700"
          }`}
        >
          Raw Blueprint {variables.length > 0 && `([${variables.length}])`}
        </button>
        <button
          id="view-compiled-btn"
          onClick={() => setViewMode("compiled")}
          className={`flex-1 py-2 text-center text-xs font-bold rounded-xl transition ${
            viewMode === "compiled" ? "bg-white text-slate-800 shadow-sm" : "text-slate-500 hover:text-slate-700"
          }`}
        >
          Compiled Prompt
        </button>
      </div>

      {/* Main Output Box wrapper */}
      <div className="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm flex flex-col space-y-3.5 relative">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono">
            Prompt Structure
          </span>
          <button
            id="copy-main-output-btn"
            onClick={() => triggerCopy(viewMode === "template" ? enhancedPrompt : compiledPrompt, viewMode === "template" ? "raw" : "compiled")}
            className="flex items-center space-x-1.5 p-1.5 px-3 bg-slate-50 hover:bg-slate-100 text-slate-600 hover:text-indigo-600 rounded-xl transition text-[10px] font-bold"
          >
            {viewMode === "template" ? (
              copiedRaw ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />
            ) : (
              copiedCompiled ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />
            )}
            <span>{viewMode === "template" ? (copiedRaw ? "Copied" : "Copy Blueprint") : (copiedCompiled ? "Copied" : "Copy Compiled")}</span>
          </button>
        </div>

        {/* Text scroll block */}
        <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-100 text-xs font-medium text-slate-800 whitespace-pre-wrap leading-relaxed max-h-72 overflow-y-auto font-mono scrollbar-thin">
          {viewMode === "template" ? enhancedPrompt : compiledPrompt}
        </div>
      </div>

      {/* Improvement Metrics Checklist */}
      <div className="bg-white/95 backdrop-blur-sm p-4 rounded-3xl shadow-sm border border-slate-100/50 flex flex-col space-y-3">
        <div className="text-slate-800 font-bold text-xs">Architectural Improvements</div>
        <div className="flex flex-col space-y-2.5">
          {changesSummary.map((change, idx) => (
            <div key={idx} className="flex items-start text-xs text-slate-600 leading-normal" id={`change-item-${idx}`}>
              <div className="p-1 bg-emerald-50 text-emerald-600 rounded-lg mr-2.5 mt-0.5 flex-shrink-0">
                <Check className="h-3.5 w-3.5 stroke-[3]" />
              </div>
              <span className="mt-0.5">{change}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Suggested System Instruction */}
      {systemInstructionSuggested && (
        <div className="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm flex flex-col space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-indigo-500 uppercase flex items-center">
              <Code className="h-3.5 w-3.5 mr-1" />
              Suggested System Instruction
            </span>
            <button
              id="copy-sys-inst-btn"
              onClick={() => triggerCopy(systemInstructionSuggested, "sys")}
              className="text-slate-400 hover:text-indigo-600 transition"
              title="Copy system instruction"
            >
              {copiedSys ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
            </button>
          </div>
          <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100 text-[11px] text-slate-600 font-mono italic leading-relaxed whitespace-pre-wrap">
            {systemInstructionSuggested}
          </div>
        </div>
      )}

      {/* Run sandbox play button */}
      <div className="pt-2">
        <button
          id="goto-sandbox-btn"
          onClick={() => onGoToSandbox(compiledPrompt, systemInstructionSuggested)}
          className={`w-full py-3.5 px-4 rounded-3xl font-bold text-xs tracking-wider uppercase text-white shadow-lg shadow-indigo-100 ${activeThemeColor} hover:brightness-105 active:scale-98 flex items-center justify-center space-x-2`}
        >
          <Play className="h-4 w-4" />
          <span>Launch AI Sandbox Simulator</span>
        </button>
      </div>

    </div>
  );
}
