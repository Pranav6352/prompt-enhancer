import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Clock3, Feather, History, LayoutGrid, LoaderCircle, Moon, PencilLine, Plus, Settings2, SlidersHorizontal, Sparkles, SpellCheck, Sun, Trash2, Undo2, X } from "lucide-react";
import { type Draft, type Saved, frameworks, initialDraft, tones, targets } from "../../shared/types";
import { templates } from "./templates";
import { readDraft } from "../../shared/engine";
import { cleanOrigin, defaultOrigin, enhance, needsOrigin, proofread, request, standalone } from "./lib/client";
import { loadHistory, read, save } from "./lib/storage";
import { Dialog, Settings, type Preferences } from "./Dialogs";
import ResultPanel from "./ResultPanel";

function preferences(): Preferences {
  const saved = read<Partial<Preferences>>("preferences", {});
  let origin = "";
  try { origin = cleanOrigin(saved.origin ?? defaultOrigin); } catch { /* Ignore invalid addresses. */ }
  return {origin, dark: !!saved.dark, offline: standalone || (needsOrigin && !origin) || (saved.offline ?? read("force_local", false)), remember: saved.remember !== false, haptics: saved.haptics !== false};
}
function Choice({label, options, value, change}: {label: string; options: Record<string,string>; value: string; change: (v:string)=>void}) {
  return <label>{label}<span className="select"><select value={value} onChange={e=>change(e.target.value)}>{Object.entries(options).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select><ChevronDown/></span></label>;
}

type Popup = "templates" | "history" | "settings" | "clear" | null;
export default function App() {
  const [prefs, setPrefs] = useState(preferences);
  const [draft, setDraft] = useState<Draft>(initialDraft);
  const [result, setResult] = useState<Saved | null>(null);
  const [history, setHistory] = useState<Saved[]>(loadHistory);
  const [advanced, setAdvanced] = useState(false);
  const [busy, setBusy] = useState<"enhance" | "proofread" | null>(null);
  const [popup, open] = useState<Popup>(null);
  const [message, notify] = useState("");
  const [undo, setUndo] = useState("");
  const [connection, setConnection] = useState<"checking" | "ready" | "local" | "unreachable">("checking");
  const [attempt, retry] = useState(0);
  const input = useRef<HTMLTextAreaElement>(null);

  useEffect(()=>{
    document.documentElement.dataset.theme = prefs.dark ? "dark" : "light";
    document.querySelector("meta[name=theme-color]")?.setAttribute("content",prefs.dark ? "#111c19" : "#f6f8f5");
  },[prefs.dark]);

  useEffect(()=>{
    if (prefs.offline) {setConnection("local");return;}
    let cancelled = false;
    setConnection("checking");
    request(prefs.origin,"health",undefined,5500).then(data=>{
      if (!cancelled) setConnection(data.ok ? (data.nvidiaConfigured ? "ready" : "local") : "unreachable");
    }).catch(()=>{if(!cancelled) setConnection("unreachable");});
    return ()=>{cancelled=true;};
  },[prefs.offline,prefs.origin,attempt]);
  useEffect(()=>{ if (message) {const id=setTimeout(()=>notify(""),4000);return ()=>clearTimeout(id);} },[message]);

  const local = prefs.offline || connection === "local";
  const changed = !!result && Object.keys(initialDraft).some(k=>draft[k as keyof Draft] !== result.draft[k as keyof Draft]);
  function vibrate() {if(prefs.haptics) navigator.vibrate?.(15);}
  function configure(next: Preferences) {
    setPrefs(next); open(null); retry(n=>n+1);
    if (!save("preferences",next)) notify("Settings will only last for this session.");
  }
  function replaceDraft(next: Draft, saved: Saved | null = null) {
    setDraft(next); setResult(saved); setUndo(""); open(null);
    setAdvanced(!!(next.constraints || next.audience || next.format));
    window.setTimeout(()=>{ if (saved) reveal(); else input.current?.focus(); },50);
  }
  function reveal() {
    if (window.matchMedia("(max-width: 820px)").matches) {
      input.current?.blur();
      document.getElementById("result")?.scrollIntoView({block:"start",behavior:"smooth"});
    }
  }
  function storeHistory(items: Saved[]) {
    setHistory(items);
    if (!save("history",items)) notify("Couldn’t update device storage. Changes are temporary.");
  }
  async function submit() {
    if (busy || !draft.prompt.trim()) return;
    setBusy("enhance"); vibrate();
    try {
      const valid = readDraft(draft);
      const output = await enhance(valid,prefs.origin,local);
      const item: Saved={...output, id: Date.now().toString(), timestamp: new Date().toISOString(), draft};
      setResult(item);
      if (prefs.remember) storeHistory([item,...history].slice(0,40));
      setTimeout(reveal,75);
    } catch (e) {notify((e as Error).message);}
    finally {setBusy(null);}
  }
  async function fix() {
    if (undo) {setDraft({...draft,prompt:undo});setUndo("");return;}
    setBusy("proofread");
    try {
      const text = await proofread(draft.prompt,prefs.origin,local);
      if(text === draft.prompt) notify("No spelling changes found.");
      else {setUndo(draft.prompt);setDraft({...draft,prompt:text});}
    } finally {setBusy(null);}
  }
  const status = prefs.offline ? "Offline mode" : {checking:"Checking engine",ready:"NVIDIA configured",local:"Offline rules",unreachable:"Server offline"}[connection];
  return <>
    <header>
      <div className="wrap topbar">
        <div className="wordmark"><span className="logo"/>Prompt Enhancer</div>
        <nav aria-label="Workspace tools">
          <button aria-label="Templates" onClick={()=>open("templates")} disabled={!!busy}><LayoutGrid/>Templates</button>
          <button aria-label="History" onClick={()=>open("history")} disabled={!!busy}><History/>History</button>
          <span className="divider"/>
          <button className="icon" aria-label={prefs.dark ? "Light mode" : "Dark mode"} onClick={()=>configure({...prefs,dark:!prefs.dark})}>{prefs.dark ? <Sun/> : <Moon/>}</button>
          <button className="icon" aria-label="Settings" onClick={()=>open("settings")} disabled={!!busy}><Settings2/></button>
        </nav>
      </div>
    </header>
    <main className="wrap">
      <div className="pageHeading row between">
        <div><h1>Prompt workspace</h1>
          <button disabled={!!busy} onClick={()=>open("settings")} className="engine" title="Engine settings"><span className={connection==="ready" && !prefs.offline ? "dot active" : "dot"}/>{status}<ChevronDown/></button></div>
        <button className="outline new" disabled={!!busy} onClick={()=>replaceDraft(initialDraft)}><Plus/>New prompt</button>
      </div>
      <div className="workspace">
        <section className="card draft">
          <div className="row between cardTitle">
            <h2><span className="symbol"><PencilLine/></span>Your draft</h2>
            <button className="link" disabled={!!busy || !draft.prompt.trim()} onClick={fix}>
              {busy==="proofread" ? <LoaderCircle className="spin"/> : undo ? <Undo2/> : <SpellCheck/>}{undo ? "Undo" : "Proofread"}
            </button>
          </div>
          <fieldset disabled={!!busy}>
            <div className="editor">
              <textarea ref={input} aria-label="Your draft" maxLength={8000} value={draft.prompt} onChange={e=>{setDraft({...draft,prompt:e.target.value});setUndo("");}}
                onKeyDown={e=>{if ((e.ctrlKey || e.metaKey) && e.key==="Enter") {e.preventDefault();submit();}}}
                placeholder="Describe what you want AI to do…"/>
              <div className="row between editorFoot">
                <span>{draft.prompt ? draft.prompt.trim().split(/\s+/).filter(Boolean).length + " words" : "Use [brackets] for variables"}</span>
                <span>{draft.prompt.length.toLocaleString()} / 8,000</span>
              </div>
            </div>
            <div className="examples row">
              <span>Try</span>
              {templates.slice(0,3).map(({title,icon:Icon,draft})=><button key={title} onClick={()=>replaceDraft(draft)}><Icon/>{title}</button>)}
            </div>
            <div className="choices">
              <Choice label="Target style" options={targets} value={draft.llmTarget} change={v=>setDraft({...draft,llmTarget:v as Draft["llmTarget"],framework:v==="midjourney" ? "none" : draft.framework})}/>
              <Choice label="Tone" options={tones} value={draft.tone} change={v=>setDraft({...draft,tone:v as Draft["tone"]})}/>
              {draft.llmTarget==="midjourney" ? <label>Structure<span className="select"><select disabled><option>Visual</option></select></span></label> :
                <Choice label="Structure" options={frameworks} value={draft.framework} change={v=>setDraft({...draft,framework:v as Draft["framework"]})}/>}
            </div>
            <button className="advanced row between" aria-expanded={advanced} onClick={()=>setAdvanced(!advanced)}>
              <span className="row"><SlidersHorizontal/>More options{!advanced && (draft.constraints || draft.audience || draft.format) && <Check/>}</span><ChevronDown className={advanced?"up":""}/>
            </button>
            {advanced && <div className="options fields">
              <label>Audience<input maxLength={200} value={draft.audience} onChange={e=>setDraft({...draft,audience:e.target.value})} placeholder="Who is this for?"/></label>
              <label>Output format<input maxLength={200} value={draft.format} onChange={e=>setDraft({...draft,format:e.target.value})} placeholder={draft.llmTarget==="midjourney"?"e.g. Watercolor painting":"e.g. A comparison table"}/></label>
              <label>Constraints<textarea rows={2} maxLength={1500} value={draft.constraints} onChange={e=>setDraft({...draft,constraints:e.target.value})} placeholder="Length, requirements or details to avoid…"/></label>
            </div>}
            <button className="primary enhance wide" disabled={!!busy || !draft.prompt.trim()} onClick={submit}>
              {busy==="enhance" ? <LoaderCircle className="spin"/> : <Sparkles/>}{busy==="enhance" ? "Enhancing…" : "Enhance prompt"}<kbd>Ctrl ↵</kbd>
            </button>
          </fieldset>
        </section>
        <ResultPanel key={result?.id || "empty"} result={result} loading={busy==="enhance"} changed={changed} online={!local && connection==="ready"} origin={prefs.origin} settings={()=>open("settings")} notify={notify}/>
      </div>
      <div className="foot row between">
        <span className="row"><Feather/>{local ? "Processing on this device" : "NVIDIA enhancement with offline fallback"}</span>
        <span>{prefs.remember ? "History saved on this device" : "History paused"}</span>
      </div>
    </main>
    {popup==="templates" && <Dialog title="Templates" close={()=>open(null)}>
      <p className="note">Choose a starting point to replace your current draft.</p>
      <div className="templateGrid">{templates.map(({title,icon:Icon,draft})=><button key={title} onClick={()=>replaceDraft(draft)}>
        <span className="row"><Icon/>{title}</span><span className="truncate">{draft.prompt}</span>
      </button>)}</div>
    </Dialog>}
    {popup==="history" && <Dialog title="History" close={()=>open(null)}>
      <div className="row between"><p className="note">{history.length ? "The last 40 prompts on this device." : "Your saved prompts will appear here."}</p>
        {!!history.length && <button className="danger link" onClick={()=>open("clear")}><Trash2/>Clear all</button>}
      </div>
      <div className="saved">{history.map(item=><div className="row" key={item.id}>
        <button onClick={()=>replaceDraft(item.draft,item)}><strong className="truncate">{item.draft.prompt}</strong>
          <span className="note row"><Clock3/>{item.timestamp.includes("T") ? new Date(item.timestamp).toLocaleString() : item.timestamp} · {targets[item.draft.llmTarget]}</span></button>
        <button className="icon" aria-label="Delete this prompt" onClick={()=>storeHistory(history.filter(h=>h.id!==item.id))}><Trash2/></button>
      </div>)}</div>
    </Dialog>}
    {popup==="clear" && <Dialog title="Clear history?" close={()=>open("history")}><p>All saved prompts on this device will be removed. Your current draft will stay open.</p>
      <div className="row"><button className="outline" onClick={()=>open("history")}>Cancel</button><button className="primary" onClick={()=>{storeHistory([]);open(null);}}>Clear history</button></div></Dialog>}
    {popup==="settings" && <Settings prefs={prefs} apply={configure} close={()=>open(null)}/>}
    {message && <div className="toast row" role="status">{message}<button className="icon" onClick={()=>notify("")} aria-label="Dismiss"><X/></button></div>}
  </>;
}
