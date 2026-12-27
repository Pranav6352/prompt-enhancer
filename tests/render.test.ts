import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import test from "node:test";
import assert from "node:assert/strict";
import App from "../frontend/src/App";
import ResultPanel from "../frontend/src/ResultPanel";
import { cleanOrigin, enhance } from "../frontend/src/lib/client";
import { localEnhance, readDraft, validateResult } from "../shared/engine";

test("the initial editor renders without a network connection or a saved draft",()=>{
  const html=renderToStaticMarkup(createElement(App));
  for (const item of ["Your draft","Prompt workspace","Enhance prompt","Your result will appear here","History","Templates","Proofread"]) assert.ok(html.includes(item));
  assert.ok(!html.includes("ais-pre-"));
});
test("result renderer escapes input and exposes reusable variables and copy action",()=>{
  const draft=readDraft({prompt:"Explain <script>alert(1)</script> for [name]"});
  const result={...localEnhance(draft),id:"1",timestamp:"",draft};
  const html=renderToStaticMarkup(createElement(ResultPanel,{result,online:false,changed:false,origin:"",loading:false,settings:()=>{},notify:()=>{}}));
  assert.match(html,/&lt;script&gt;/);assert.doesNotMatch(html,/<script>/);
  assert.match(html,/Fill 1 variable/);assert.match(html,/Copy prompt/);
});
test("backend selection accepts only HTTPS origins and same-site defaults",()=>{
  assert.equal(cleanOrigin(""),"");
  assert.equal(cleanOrigin("https://my-api.example/"),"https://my-api.example");
  for(const address of ["file:///app","https://server.example/api","http://example.org","https://user:pass@server.example"]) assert.throws(()=>cleanOrigin(address));
});
test("offline enhancement never calls a server",async()=>{
  const output=await enhance(readDraft({prompt:"Create a study plan."}),"not a URL",true);
  assert.equal(output.source,"local");assert.ok(!output.reason);
});
test("numeric constraints must survive a model rewrite",()=>{
  const d=readDraft({prompt:"Write a summary",constraints:"At most 75 words."});
  assert.throws(()=>validateResult({...localEnhance(d),enhancedPrompt:"Write a summary in 150 words."},d));
});
