import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Wifi, 
  Battery, 
  Signal, 
  Sparkles, 
  Moon, 
  Sun, 
  Smartphone, 
  Monitor, 
  Check, 
  Volume2, 
  VolumeX, 
  Sliders, 
  Info, 
  X, 
  Zap, 
  Lock,
  Download,
  Flame,
  WifiOff
} from "lucide-react";
import { ThemePalette } from "../types";

interface PhoneFrameProps {
  children: React.ReactNode;
  activeTheme: ThemePalette;
  setActiveTheme: (theme: ThemePalette) => void;
  isNativeMode: boolean;
  setIsNativeMode: (mode: boolean) => void;
  isDarkMode: boolean;
  setIsDarkMode: (mode: boolean) => void;
  hapticsEnabled: boolean;
  setHapticsEnabled: (v: boolean) => void;
}

export default function PhoneFrame({ 
  children, 
  activeTheme, 
  setActiveTheme,
  isNativeMode,
  setIsNativeMode,
  isDarkMode,
  setIsDarkMode,
  hapticsEnabled,
  setHapticsEnabled
}: PhoneFrameProps) {
  const [time, setTime] = useState("");
  const [isQuickSettingsOpen, setIsQuickSettingsOpen] = useState(false);
  const [batteryLevel, setBatteryLevel] = useState(85);
  const [signalType, setSignalType] = useState<"wifi" | "5g" | "lte" | "offline">("wifi");
  const [showPwaModal, setShowPwaModal] = useState(false);
  const [simulatedFlashlight, setSimulatedFlashlight] = useState(false);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      let hours = now.getHours();
      const minutes = now.getMinutes().toString().padStart(2, "0");
      const ampm = hours >= 12 ? "PM" : "AM";
      hours = hours % 12 || 12;
      setTime(`${hours}:${minutes} ${ampm}`);
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Play micro vibration
  const triggerHaptic = (ms = 40) => {
    if (hapticsEnabled && typeof window !== "undefined" && window.navigator && window.navigator.vibrate) {
      try {
        window.navigator.vibrate(ms);
      } catch (e) {
        console.log("Haptic feedback error or permission blocked in frame", e);
      }
    }
  };

  // Material You Theme Palettes
  const themes: { id: ThemePalette; name: string; bg: string; darkBg: string; text: string; primary: string; accent: string }[] = [
    { id: "teal", name: "Mint Fresh", bg: "bg-teal-50", darkBg: "bg-teal-950", text: "text-teal-900", primary: "bg-teal-600", accent: "bg-teal-100" },
    { id: "lavender", name: "Lavender Glow", bg: "bg-indigo-50", darkBg: "bg-indigo-950", text: "text-indigo-900", primary: "bg-indigo-600", accent: "bg-indigo-100" },
    { id: "crimson", name: "Rose Whisper", bg: "bg-rose-50", darkBg: "bg-rose-950", text: "text-rose-900", primary: "bg-rose-600", accent: "bg-rose-100" },
    { id: "forest", name: "Moss Meadow", bg: "bg-emerald-50", darkBg: "bg-emerald-950", text: "text-emerald-900", primary: "bg-emerald-700", accent: "bg-emerald-100" },
    { id: "charcoal", name: "Cosmic Slate", bg: "bg-slate-50", darkBg: "bg-slate-900", text: "text-slate-900", primary: "bg-slate-700", accent: "bg-slate-150" },
  ];

  const currentT = themes.find((t) => t.id === activeTheme) || themes[0];

  // Battery icon rendering helpers based on level slider
  const getBatteryColor = () => {
    if (batteryLevel < 20) return "text-rose-500";
    if (batteryLevel < 45) return "text-amber-500";
    return isDarkMode ? "text-slate-200" : "text-slate-700";
  };

  return (
    <div className={`w-full ${isNativeMode ? "max-w-md mx-auto min-h-screen relative flex flex-col justify-between" : "flex flex-col lg:flex-row items-stretch justify-center gap-8 w-full select-none"}`} id="phone-component-wrapper">
      
      {/* 1. LEFT SIDEBAR PANEL: Only visible in Workspace Dual Mode to keep it productive on Desktop */}
      {!isNativeMode && (
        <div className="flex flex-col justify-between p-6 bg-white rounded-3xl shadow-sm border border-slate-200/60 lg:w-80 max-w-md w-full flex-shrink-0">
          <div className="space-y-5">
            <div className="flex items-center space-x-3">
              <div className="p-2.5 bg-indigo-600 text-white rounded-2xl shadow-indigo-200 shadow-md">
                <Smartphone className="h-5.5 w-5.5" />
              </div>
              <div>
                <h1 className="text-base font-bold text-slate-900 tracking-tight leading-none">Android Emulation</h1>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">Dual-Mode Ecosystem</p>
              </div>
            </div>

            <p className="text-xs text-slate-500 leading-relaxed">
              This environment matches native Android Material structures. Optimize prompt workflows on the web or test the standalone application directly.
            </p>

            {/* View Mode Toggle Widget */}
            <div className="bg-slate-100/80 p-1 rounded-2xl border border-slate-200/40">
              <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider px-2 py-1">View Mode</span>
              <div className="grid grid-cols-2 gap-1 text-xs">
                <button
                  id="mode-switch-split"
                  onClick={() => { triggerHaptic(); setIsNativeMode(false); }}
                  className={`flex items-center justify-center space-x-1.5 py-2 px-2.5 rounded-xl transition font-semibold ${
                    !isNativeMode 
                      ? "bg-white text-indigo-700 shadow-sm" 
                      : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  <Monitor className="w-3.5 h-3.5" />
                  <span>Desktop View</span>
                </button>
                <button
                  id="mode-switch-native"
                  onClick={() => { triggerHaptic(); setIsNativeMode(true); }}
                  className={`flex items-center justify-center space-x-1.5 py-2 px-2.5 rounded-xl transition font-semibold ${
                    isNativeMode 
                      ? "bg-white text-indigo-700 shadow-sm" 
                      : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  <Smartphone className="w-3.5 h-3.5" />
                  <span>Native App</span>
                </button>
              </div>
            </div>

            {/* Material You Tint System */}
            <div className="space-y-3 pb-2">
              <label className="text-[10px] font-bold text-slate-400 tracking-wider uppercase block">Material You Theme Engine</label>
              <div className="grid grid-cols-3 gap-2">
                {themes.map((t) => (
                  <button
                    key={t.id}
                    id={`sidebar-theme-${t.id}`}
                    onClick={() => { triggerHaptic(); setActiveTheme(t.id); }}
                    className={`relative flex items-center p-2 rounded-xl border text-left transition ${
                      activeTheme === t.id
                        ? "bg-white border-indigo-600 shadow-xs"
                        : "bg-slate-50/50 border-slate-200/50 hover:bg-slate-100/50"
                    }`}
                  >
                    <div className={`w-3.5 h-3.5 rounded-full ${t.primary} mr-1.5 flex-shrink-0`} />
                    <span className="text-[10px] text-slate-700 font-bold truncate">
                      {t.name.split(" ")[0]}
                    </span>
                    {activeTheme === t.id && (
                      <Check className="w-2.5 h-2.5 text-indigo-600 absolute right-1.5" />
                    )}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 flex flex-col gap-2.5">
            <button
              id="show-pwa-guidance-btn"
              onClick={() => { triggerHaptic(); setShowPwaModal(true); }}
              className="flex items-center justify-between text-left p-2.5 bg-indigo-50/30 hover:bg-indigo-50/65 rounded-xl text-xs text-indigo-800 transition font-bold"
            >
              <span className="flex items-center">
                <Download className="w-3.5 h-3.5 mr-2 text-indigo-600" />
                Standalone APK Simulator
              </span>
              <span>→</span>
            </button>
            <div className="text-[10px] text-slate-400 font-semibold text-center italic">
              Click status bar inside the phone screen to pull down Quick Settings!
            </div>
          </div>
        </div>
      )}

      {/* 2. MAIN SMARTPHONE SCREEN CONTAINER */}
      <div className={`relative ${
        isNativeMode 
          ? "w-full min-h-screen flex flex-col bg-slate-900 border-none shadow-none rounded-none" 
          : "w-full max-w-[395px] aspect-[9/18.5] rounded-[48px] border-[10px] border-slate-900 bg-slate-950 shadow-xl overflow-hidden self-center relative flex flex-col"
      }`}>
        
        {/* Android Notch: Hidden when native mobile view is rendered directly on physical small viewports, but keeping bezel visual for widescreen */}
        {!isNativeMode && (
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-[22px] bg-slate-900 rounded-b-[18px] z-50 flex items-center justify-center border-l border-r border-b border-slate-800">
            <div className="w-3 h-3 rounded-full bg-slate-950 border border-slate-800 mr-2 shadow-inner" />
            <div className="w-12 h-0.5 rounded-full bg-slate-800" />
          </div>
        )}

        {/* Outer body framework stretching with dynamic wallpaper colors */}
        <div className={`absolute inset-0 flex flex-col ${
          isDarkMode 
            ? currentT.darkBg + " text-slate-100" 
            : currentT.bg + " text-slate-800"
        } transition-colors duration-500 overflow-hidden ${!isNativeMode ? "pt-[18px]" : "pt-[8px]"}`}>

          {/* SIMULATED FLASHLIGHT SHIELD OVERLAY */}
          {simulatedFlashlight && (
            <div className="absolute inset-0 bg-white/40 pointer-events-none z-50 animate-pulse duration-1000" />
          )}
          
          {/* Status Bar: Interactive, pulls down the Android Quick Settings Menu Drawer on click! */}
          <div 
            id="simulated-status-bar"
            onClick={() => { triggerHaptic(80); setIsQuickSettingsOpen(!isQuickSettingsOpen); }}
            className={`flex items-center justify-between px-6 py-2 z-40 cursor-pointer select-none transition ${
              isDarkMode 
                ? "text-slate-300 hover:bg-slate-800/30" 
                : "text-slate-700 hover:bg-slate-300/30"
            } active:scale-99`}
            title="Double-click or tap to expand Android Quick Settings Drawer"
          >
            <span className="font-bold text-[11px] font-mono tracking-tight">{time}</span>
            <div className="flex items-center space-x-1.5">
              {signalType === "wifi" && <Wifi className="h-3.5 w-3.5 stroke-[2.5]" id="status-wifi-icon" />}
              {signalType === "5g" && <span className="text-[9px] font-black tracking-tighter">5G</span>}
              {signalType === "lte" && <span className="text-[9px] font-black tracking-tighter">LTE</span>}
              {signalType === "offline" && <WifiOff className="h-3.5 w-3.5 text-rose-500 stroke-[2.5]" id="status-offline-icon" />}
              <Signal className="h-3.5 w-3.5 stroke-[2.5]" id="status-signal" />
              <div className="flex items-center space-x-0.5">
                <span className="text-[9px] font-bold font-mono">{batteryLevel}%</span>
                <Battery className={`h-3.5 w-3.5 stroke-[2.5] rotate-90 ${getBatteryColor()}`} id="status-battery" />
              </div>
            </div>
          </div>

          {/* DYNAMIC ANDROID PULL-DOWN QUICK SETTINGS DRAWER PANEL */}
          <AnimatePresence>
            {isQuickSettingsOpen && (
              <motion.div 
                id="quick-settings-drawer"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.35, ease: "easeInOut" }}
                className={`w-full z-40 border-b overflow-hidden shadow-lg ${
                  isDarkMode 
                    ? "bg-slate-900 border-slate-800 text-slate-100" 
                    : "bg-white border-slate-200 text-slate-800"
                }`}
              >
                <div className="p-4 space-y-4">
                  {/* Dynamic Tiles Header Info */}
                  <div className="flex items-center justify-between border-b pb-2 border-slate-500/10">
                    <div className="flex items-center space-x-2">
                      <Sliders className="h-4.5 w-4.5 text-indigo-500" />
                      <span className="text-xs font-bold uppercase tracking-wider">Android Quick Settings</span>
                    </div>
                    <button 
                      id="close-drawer-btn"
                      onClick={() => { triggerHaptic(); setIsQuickSettingsOpen(false); }}
                      className="p-1 rounded-full hover:bg-slate-500/20"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  {/* Settings grid */}
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    {/* Dark/Light mode toggle tile */}
                    <button
                      id="qs-tile-theme"
                      onClick={() => { triggerHaptic(); setIsDarkMode(!isDarkMode); }}
                      className={`flex items-center p-2.5 rounded-2xl border text-left transition ${
                        isDarkMode 
                          ? "bg-slate-800/80 border-indigo-500/50 text-indigo-200" 
                          : "bg-slate-100 hover:bg-slate-200 border-transparent text-slate-700"
                      }`}
                    >
                      <div className="p-1.5 bg-slate-500/10 rounded-lg mr-2">
                        {isDarkMode ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5 hover:rotate-45 transition-transform" />}
                      </div>
                      <div className="truncate">
                        <div className="font-extrabold text-[10px] uppercase leading-none">Dark Mode</div>
                        <span className="text-[9px] text-slate-400 capitalize">{isDarkMode ? "On" : "Off"}</span>
                      </div>
                    </button>

                    {/* Haptics toggle tile */}
                    <button
                      id="qs-tile-haptics"
                      onClick={() => { triggerHaptic(100); setHapticsEnabled(!hapticsEnabled); }}
                      className={`flex items-center p-2.5 rounded-2xl border text-left transition ${
                        hapticsEnabled 
                          ? "bg-slate-800/80 border-emerald-500/50 text-emerald-300" 
                          : "bg-slate-100 hover:bg-slate-200 border-transparent text-slate-700"
                      }`}
                    >
                      <div className="p-1.5 bg-slate-500/10 rounded-lg mr-2">
                        {hapticsEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
                      </div>
                      <div className="truncate">
                        <div className="font-extrabold text-[10px] uppercase leading-none">Haptic Sound</div>
                        <span className="text-[9px] text-slate-400 capitalize">{hapticsEnabled ? "Active" : "Silenced"}</span>
                      </div>
                    </button>

                    {/* Virtual Flashlight toggle tile */}
                    <button
                      id="qs-tile-flashlight"
                      onClick={() => { triggerHaptic(); setSimulatedFlashlight(!simulatedFlashlight); }}
                      className={`flex items-center p-2.5 rounded-2xl border text-left transition ${
                        simulatedFlashlight 
                          ? "bg-amber-900/30 border-amber-500/50 text-amber-200" 
                          : "bg-slate-100 hover:bg-slate-200 border-transparent text-slate-700"
                      }`}
                    >
                      <div className="p-1.5 bg-slate-500/10 rounded-lg mr-2">
                        <Flame className={`h-3.5 w-3.5 ${simulatedFlashlight ? "text-amber-400 fill-amber-400" : ""}`} />
                      </div>
                      <div className="truncate">
                        <div className="font-extrabold text-[10px] uppercase leading-none">Flash Flash</div>
                        <span className="text-[9px] text-slate-400 capitalize">{simulatedFlashlight ? "Shining" : "Resting"}</span>
                      </div>
                    </button>

                    {/* Device Layout Switcher tile */}
                    <button
                      id="qs-tile-screendim"
                      onClick={() => { triggerHaptic(); setIsNativeMode(!isNativeMode); }}
                      className="flex items-center p-2.5 bg-slate-100 hover:bg-slate-200 border-transparent text-slate-700 rounded-2xl transition"
                    >
                      <div className="p-1.5 bg-slate-500/10 rounded-lg mr-2">
                        <Smartphone className="h-3.5 w-3.5 text-indigo-500" />
                      </div>
                      <div className="truncate">
                        <div className="font-extrabold text-[10px] uppercase leading-none">Split / Native</div>
                        <span className="text-[9px] text-slate-400">Toggle frame</span>
                      </div>
                    </button>
                  </div>

                  {/* Interactive sliders for quick status adjustment */}
                  <div className="space-y-3.5 pt-1.5 border-t border-slate-500/10">
                    <div className="flex items-center justify-between text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      <span>Live Battery: {batteryLevel}%</span>
                      <span>Signal Type: <code className="font-mono">{signalType.toUpperCase()}</code></span>
                    </div>

                    <div className="flex gap-2">
                      {/* Battery level slider */}
                      <input
                        type="range"
                        min="5"
                        max="100"
                        value={batteryLevel}
                        onChange={(e) => setBatteryLevel(Number(e.target.value))}
                        className="flex-1 accent-indigo-600 h-1 rounded-lg cursor-pointer"
                        title="Slide to modify simulated battery percentage"
                      />

                      {/* Connection speed toggles */}
                      <div className="flex bg-slate-500/10 p-0.5 rounded-lg text-[9px] font-black">
                        {(["wifi", "5g", "offline"] as const).map((t) => (
                          <button
                            key={t}
                            id={`qs-net-${t}`}
                            onClick={() => { triggerHaptic(); setSignalType(t); }}
                            className={`p-1 px-2.5 rounded-md uppercase transition duration-150 ${
                              signalType === t 
                                ? "bg-indigo-600 text-white font-bold" 
                                : "text-slate-400 hover:text-slate-200"
                            }`}
                          >
                            {t}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Dynamic Color themes drawer picker directly within Quick Settings! */}
                  <div className="space-y-2 pt-2 border-t border-slate-500/10">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Monet Engine Color Sync</span>
                    <div className="grid grid-cols-5 gap-1 text-center">
                      {themes.map((t) => (
                        <button
                          key={t.id}
                          id={`qs-monet-${t.id}`}
                          onClick={() => { triggerHaptic(); setActiveTheme(t.id); }}
                          className={`p-1.5 rounded-xl border flex flex-col items-center justify-center transition-all ${
                            activeTheme === t.id 
                              ? "bg-indigo-600/10 border-indigo-500 text-indigo-400" 
                              : "bg-slate-500/5 border-transparent text-slate-500"
                          }`}
                        >
                          <div className={`w-3.5 h-3.5 rounded-full ${t.primary} shadow-sm`} />
                          <span className="text-[8px] font-bold mt-1 truncate max-w-full">{t.name.split(" ")[0]}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Interactive Screen Content Area */}
          <div className="flex-1 flex flex-col overflow-y-auto px-4 pb-4 focus-within:ring-1 focus-within:ring-indigo-500/20 rounded-2xl">
            {children}
          </div>

          {/* Navigation Pill (Bottom UI Notch) */}
          <div 
            onClick={() => { triggerHaptic(); setIsQuickSettingsOpen(!isQuickSettingsOpen); }}
            className="flex justify-center items-center py-2.5 bg-transparent z-40 cursor-pointer hover:bg-slate-500/5"
            title="Click to toggle quick-settings status block"
          >
            <div className="w-24 h-1 rounded-full bg-slate-400/40 hover:bg-slate-400 transition-colors" />
          </div>
        </div>

        {/* Physical buttons on simulated bezel: Only render in desktop split mode */}
        {!isNativeMode && (
          <>
            <div className="absolute top-24 -right-[10px] w-[3px] h-12 bg-slate-900 rounded-l border border-slate-800 z-50 shadow-xs" />
            <div className="absolute top-40 -right-[10px] w-[3px] h-8 bg-slate-900 rounded-l border border-slate-800 z-50 shadow-xs" />
          </>
        )}
      </div>

      {/* Standalone PWA Shortcut Simulated Modal */}
      {showPwaModal && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 z-55 animate-fade-in" id="pwa-purgatory-modal">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 text-slate-800 shadow-2xl relative border border-slate-100 animate-scale-up">
            <button
              id="close-pwa-modal-btn"
              onClick={() => { triggerHaptic(); setShowPwaModal(false); }}
              className="absolute top-4 right-4 p-1 rounded-full hover:bg-slate-100 text-slate-500 transition"
            >
              <X className="h-4.5 w-4.5" />
            </button>

            <div className="text-center space-y-4">
              <div className="w-14 h-14 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600 mx-auto border border-indigo-100 shadow-md">
                <Smartphone className="h-7 w-7" />
              </div>

              <div className="space-y-1.5">
                <h3 className="text-base font-extrabold text-slate-900">Run as true Android App</h3>
                <p className="text-xs text-slate-500">
                  Instantly open PromptLifting Suite on your smartphone viewport with persistent full-screen capabilities!
                </p>
              </div>

              <div className="p-4 bg-slate-50 rounded-2xl text-left text-[11px] leading-relaxed space-y-2 text-slate-600 border border-slate-100">
                <div className="flex items-start">
                  <span className="w-4 h-4 rounded-full bg-indigo-100 text-indigo-700 font-bold flex items-center justify-center text-[9px] mr-2 mt-0.5">1</span>
                  <span>Open target Dev application URL directly with your physical Android device.</span>
                </div>
                <div className="flex items-start">
                  <span className="w-4 h-4 rounded-full bg-indigo-100 text-indigo-700 font-bold flex items-center justify-center text-[9px] mr-2 mt-0.5">2</span>
                  <span>Tap Chrome's menu options <strong className="text-slate-800">⋮</strong> and select <strong className="text-indigo-600">"Add to Home Screen"</strong>.</span>
                </div>
                <div className="flex items-start">
                  <span className="w-4 h-4 rounded-full bg-indigo-100 text-indigo-700 font-bold flex items-center justify-center text-[9px] mr-2 mt-0.5">3</span>
                  <span>The app launches as a standalone application layout with full screen and custom monetization themes!</span>
                </div>
              </div>

              <button
                id="pwa-dismiss-btn"
                onClick={() => { triggerHaptic(); setShowPwaModal(false); }}
                className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-2xl transition shadow-lg shadow-indigo-100 uppercase tracking-widest active:scale-98"
              >
                Got It, Thanks!
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
