import { useEffect, useState } from "react";
import { Copy, Download, Sparkles, Play, Check, PenLine, SlidersHorizontal, Braces, LoaderCircle } from "lucide-react";
import { PaperPlane } from "./Illustration";
import { compile, variables } from "../../shared/engine";
import { Sandbox } from "./Dialogs";
import { type Saved, targets } from "../../shared/types";

type Props = {key?: string, result: Saved | null, loading: boolean, changed: boolean, online: boolean, origin: string, settings: () => void, notify: (s: string) => void};
export default function ResultPanel({result, loading, changed, online, origin, settings, notify}: Props) {
  const [values, setValues] = useState<Record<string,string>>({});
  const [tab, setTab] = useState<"prompt" | "variables" | "details">("prompt");
  const [testing, test] = useState(false);
  const [copied, setCopied] = useState("");
  const [editing, edit] = useState(false);
  const [text, setText] = useState(result?.enhancedPrompt ?? "");
  const [preview, setPreview] = useState(true);
  useEffect(() => { if (copied) { const id = setTimeout(() => setCopied(""), 1800); return () => clearTimeout(id); } }, [copied]);
  async function copy(content: string, label: string) {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(label);
    } catch {
      const el = document.createElement("textarea");
      el.value = content; el.style.position = "fixed"; el.style.opacity = "0";
      document.body.appendChild(el); el.select();
      try { if (document.execCommand("copy")) setCopied(label); else notify("Select the text to copy it manually."); }
      catch { notify("Select the text to copy it manually."); } finally { el.remove(); }
    }
  }
  const names = variables(text);
  const unfilled = names.filter(n => !Object.hasOwn(values,n) || !values[n].trim());
  const filled = compile(text,values);
  const visible = preview ? filled : text;
  const dirty = result && text !== result.enhancedPrompt;
  function download() {
    const url = URL.createObjectURL(new Blob([JSON.stringify({...result, enhancedPrompt:text, variables:names, edited:!!dirty}, null, 2)], {type: "application/json"}));
    const link = document.createElement("a");
    link.download = "prompt-template.json"; link.href = url; link.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }
  return <section id="result" aria-busy={loading} className={"card result " + (!result || loading ? "empty" : "")}>
    <div className="row between cardTitle">
      <h2><span className="symbol"><Sparkles/></span>Enhanced prompt</h2>
      {result && !loading && <span className="badge">{dirty ? "Edited" : result.source === "nvidia" ? "NVIDIA" : result.source === "gemini" ? "Gemini (saved)" : result.source === "legacy" ? "Saved" : "Offline rules"}</span>}
    </div>
    {loading ? <div className="placeholder"><LoaderCircle className="spin"/><h3>Refining your draft…</h3></div> : !result ?
      <div className="placeholder"><PaperPlane/><h3>Your result will appear here</h3><p>Enhance a draft to preview the prompt,<br/>fill in variables and see what changed.</p></div> :
      <>
        {changed && <p className="notice">Draft changed. Enhance again to update this result.</p>}
        {result.reason && <p className="notice">{result.reason}</p>}
        <div className="tabs row">
          <button aria-pressed={tab==="prompt"} onClick={()=>setTab("prompt")}>Prompt</button>
          <button aria-pressed={tab==="variables"} onClick={()=>setTab("variables")}>Variables <span>{names.length}</span></button>
          <button aria-pressed={tab==="details"} onClick={()=>setTab("details")}>Details</button>
        </div>
        <div className="panelBody">
          {tab === "prompt" && <>
            <div className="row between tools">
              <span className="note">{targets[result.draft.llmTarget]} · {visible.length.toLocaleString()} chars</span>
              <div className="row">
                {!!names.length && !editing && <button className="link" onClick={()=>setPreview(!preview)}>{preview ? "Show template" : "Show filled"}</button>}
                <button className="link" onClick={()=>edit(!editing)}>{editing ? <Check/> : <PenLine/>}{editing ? "Done" : "Edit"}</button>
              </div>
            </div>
            {editing ? <><textarea aria-label="Edit template" className="editTemplate" rows={10} maxLength={16000} value={text} onChange={e=>setText(e.target.value)}/><p className="note">Edits apply to this preview and export. History keeps the original.</p></> :
              <pre className="rendered">{visible}</pre>}
            {unfilled.length > 0 && !editing && <button className="variableLink row" onClick={()=>setTab("variables")}><Braces/>Fill {unfilled.length} variable{unfilled.length === 1 ? "" : "s"}</button>}
          </>}
          {tab === "variables" && <div className="fields">
            <p className="note">{names.length ? "Fill these fields to update your preview. Values stay out of history and JSON exports." : "Use square brackets like [topic] in your draft or edited template to create reusable fields."}</p>
            {names.map(n=><label key={n}>[{n}]<textarea rows={2} maxLength={5000} placeholder={`Enter ${n.replaceAll("_"," ")}`} value={Object.hasOwn(values,n) ? values[n] : ""} onChange={e=>setValues({...values,[n]:e.target.value})}/></label>)}
            <button className="outline small" onClick={()=>{edit(false);setPreview(true);setTab("prompt");}}>Preview prompt</button>
          </div>}
          {tab === "details" && <div className="fields">
            <h3>What changed</h3>
            <ul>{result.changesSummary.map((c,i)=><li key={i}>{c}</li>)}</ul>
            {result.systemInstructionSuggested && <><div className="row between"><h3>System instruction</h3><button className="link" onClick={()=>copy(result.systemInstructionSuggested,"system")}>{copied==="system" ? <Check/> : <Copy/>}Copy</button></div>
              <p>{result.systemInstructionSuggested}</p></>}
            <details><summary>Original draft</summary><pre>{result.draft.prompt}</pre></details>
          </div>}
        </div>
        <div className="resultActions row">
          <button className="outline icon" title="Export template as JSON" aria-label="Export template as JSON" disabled={!text.trim()} onClick={download}><Download/></button>
          <button className="outline test" disabled={!filled.trim()} onClick={()=>{
            if(!online) {settings(); return;}
            if (unfilled.length) {setTab("variables");notify("Fill all variables before testing.");return;}
            if (filled.length > 16000) {notify("Shorten the filled prompt to 16,000 characters before testing.");return;}
            test(true);
          }}>{online ? <Play/> : <SlidersHorizontal/>}{online ? "Test" : "Engine"}</button>
          <button className="primary" disabled={!text.trim()} onClick={()=>copy(editing ? text : visible,"prompt")}>{copied==="prompt" ? <Check/> : <Copy/>}{copied==="prompt" ? "Copied" : editing || !preview ? "Copy template" : "Copy prompt"}</button>
        </div>
        {testing && <Sandbox origin={origin} prompt={filled} system={result.systemInstructionSuggested} close={()=>test(false)}/>}
      </>}
  </section>;
}
