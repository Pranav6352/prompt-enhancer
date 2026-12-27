import { useEffect, useRef, useState, type ReactNode } from "react";
import { X, Play, LoaderCircle, Check, Moon, Sun, ShieldCheck, Settings2 } from "lucide-react";
import { cleanOrigin, request, needsOrigin, standalone } from "./lib/client";

export function Dialog({title, close, children}: {title: string, close: () => void, children: ReactNode}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return <dialog ref={ref} onCancel={e => {e.preventDefault(); close();}} aria-label={title}
    onClick={e => { if (e.target === ref.current) close(); }}>
    <div className="dialog-inner">
      <div className="row between"><h2>{title}</h2><button className="icon" onClick={close} aria-label="Close"><X/></button></div>
      {children}
    </div>
  </dialog>;
}

export type Preferences = {origin: string; offline: boolean; dark: boolean; remember: boolean; haptics: boolean};
export function Settings({prefs, apply, close}: {prefs: Preferences; apply: (p: Preferences) => void; close: () => void}) {
  const [next, set] = useState(prefs);
  const [message, setMessage] = useState("");
  const [checking, check] = useState(false);
  function validated() {
    const origin = cleanOrigin(next.origin);
    if (needsOrigin && !next.offline && !origin) throw new Error("Enter your HTTPS backend address or select offline mode.");
    return {...next, origin};
  }
  async function ping() {
    check(true);
    try {
      const {origin} = validated();
      const health = await request(origin, "health", undefined, 5000);
      setMessage(health.ok ? (health.nvidiaConfigured ? "Server connected. NVIDIA key configured." : "Server connected. Add an NVIDIA key on the server for AI features.") : "Unexpected response from server.");
    } catch { setMessage("Couldn’t reach the API. Check the address and allowed origins."); }
    finally { check(false); }
  }
  return <Dialog title="Settings" close={close}>
    <div className="formBlock">
      <div className="row between"><strong>Appearance</strong><button className="small outline" onClick={() => set({...next, dark: !next.dark})}>{next.dark ? <Moon/> : <Sun/>}{next.dark ? "Dark" : "Light"}</button></div>
      <label className="row between"><span>Save history on this device</span><input type="checkbox" checked={next.remember} onChange={e=>set({...next, remember: e.target.checked})}/></label>
      {navigator.vibrate && <label className="row between"><span>Vibration feedback</span><input type="checkbox" checked={next.haptics} onChange={e=>set({...next, haptics: e.target.checked})}/></label>}
    </div>
    <div className="formBlock">
      <strong className="row"><Settings2/>Prompt engine</strong>
      <label className="row between"><span>Use offline rules only</span><input type="checkbox" checked={next.offline} disabled={standalone} onChange={e=>{set({...next, offline: e.target.checked});setMessage("");}}/></label>
      {next.offline ? <p className="note row"><ShieldCheck/>Prompts stay on this device. NVIDIA testing is off.</p> : <>
        <label>Backend address<input type="url" placeholder={needsOrigin ? "https://your-server.example" : "This website (default)"} value={next.origin} onChange={e => {set({...next, origin: e.target.value}); setMessage("");}} /></label>
        <p className="note">Only use a server you trust. It receives your drafts and can send them to NVIDIA. Keep the API key on the server.</p>
        <button className="outline small" disabled={checking} onClick={ping}>{checking ? "Checking…" : "Check connection"}</button>
      </>}
      {standalone && <p className="note">Open the server-hosted app to use NVIDIA.</p>}
      {message && <p role="status" className="notice">{message}</p>}
    </div>
    <button className="primary wide" onClick={() => {try {apply(validated());} catch (e) {setMessage((e as Error).message);}}}><Check/>Save settings</button>
  </Dialog>;
}

export function Sandbox({prompt, system, origin, close}: {prompt: string; system: string; origin: string; close: () => void}) {
  const [message, setMessage] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function run() {
    setError(""); setOutput(""); setBusy(true);
    try {
      const result = await request(origin, "sandbox", {prompt, systemInstruction: system, userMessage: message});
      if (!result.output || result.source !== "nvidia" || result.isLocalFallback) throw new Error("No verified model output.");
      setOutput(result.output);
    } catch(e) {setError((e as Error).message || "Test failed.");}
    finally {setBusy(false);}
  }
  return <Dialog title="Test with NVIDIA" close={close}>
    <p className="note">Runs the filled prompt and suggested system instruction on NVIDIA, regardless of the selected target style.</p>
    <details><summary>Review what will be sent</summary><pre>{[system, prompt].filter(Boolean).join("\n\n")}</pre></details>
    <label>Additional input (optional)<textarea rows={3} maxLength={4000} value={message} disabled={busy} onChange={e=>setMessage(e.target.value)} placeholder="Add sample text or a follow-up question…"/></label>
    <button className="primary wide" disabled={busy} onClick={run}>{busy ? <LoaderCircle className="spin"/> : <Play/>} {busy ? "Running…" : "Run on NVIDIA"}</button>
    {error && <p className="notice" role="alert">{error}</p>}
    {output && <pre className="answer" aria-live="polite">{output}</pre>}
  </Dialog>;
}
