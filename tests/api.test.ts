import test from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import { createApp, type Generate } from "../backend/routes";

async function api(generate: Generate | undefined, check:(call:(route:string,body?:any,origin?:string)=>Promise<{status:number,data:any}>)=>Promise<void>,limit=30) {
  const server = createApp(generate,[],limit).listen(0,"127.0.0.1");
  await once(server,"listening");
  const address=server.address();
  if(!address || typeof address==="string") throw new Error("Missing test port");
  try {
    await check(async(route,body,origin)=>{
      const res = await fetch("http://127.0.0.1:"+address.port+"/api/"+route,{
        method: body===undefined?"GET":"POST",
        headers:{"Content-Type":"application/json",...(origin?{Origin:origin}:{})},
        body: typeof body==="string"?body:JSON.stringify(body),
        signal:AbortSignal.timeout(4000)
      });
      return {status:res.status,data:await res.json()};
    });
  } finally { server.closeAllConnections();server.close(); }
}

test("missing key enables templates and prevents simulated test results",()=>api(undefined,async call=>{
  assert.deepEqual((await call("health")).data,{ok:true,nvidiaConfigured:false});
  const res=await call("enhance",{prompt:"Explain queues to [audience]"},"https://localhost");
  assert.equal(res.status,200);assert.equal(res.data.source,"local");
  const run=await call("sandbox",{prompt:"Hello"});
  assert.equal(run.status,503);assert.equal(run.data.output,undefined);
}));
test("reject invalid JSON, options, origins and oversized requests",()=>api(undefined,async call=>{
  assert.equal((await call("enhance","{")).status,400);
  assert.equal((await call("enhance",{prompt:"x",tone:"off-menu"})).status,400);
  assert.equal((await call("enhance",{prompt:"hi"},"https://other.example")).status,403);
  assert.equal((await call("enhance",{prompt:"a".repeat(100000)})).status,413);
  assert.equal((await call("invalid")).status,404);
}));
test("provider success returns a validated template and derives its variables",()=>api(async(system,body,json)=>{
  assert.ok(json);assert.match(system,/edit prompts/);assert.equal(JSON.parse(body).prompt,"Teach [topic]");
  return JSON.stringify({enhancedPrompt:"Give one worked example of [topic].",variables:["wrong"],systemInstructionSuggested:"Act as a teacher.",changesSummary:["Added an example."]});
},async call=>{
  const {data}=await call("enhance",{prompt:"Teach [topic]"});
  assert.equal(data.source,"nvidia");assert.deepEqual(data.variables,["topic"]);
}));
test("invalid JSON from the provider recovers without losing the task",()=>api(async()=>"not json",async call=>{
  const {data}=await call("enhance",{prompt:"Draft an email for [client]"});
  assert.equal(data.source,"local");assert.deepEqual(data.variables,["client"]);
}));
test("provider exceptions are never reflected to clients",()=>api(async()=>{throw new Error("sensitive details");},async call=>{
  const result=await call("sandbox",{prompt:"Hello"});
  assert.equal(result.status,502);assert.doesNotMatch(JSON.stringify(result.data),/sensitive/);
  assert.equal((await call("enhance",{prompt:"Hello"})).data.source,"local");
}));
test("temporary NVIDIA errors are explained without leaking details",()=>api(async()=>{throw Object.assign(new Error("secret"),{status:503});},async call=>{
  const {data}=await call("enhance",{prompt:"Hello"});
  assert.equal(data.source,"local");
  assert.match(data.reason,/temporarily unavailable/);
  assert.doesNotMatch(JSON.stringify(data),/secret/);
}));
test("the sandbox runs the actual prompt with no canned introductory request",()=>api(async(_system,body)=>body,async call=>{
  assert.deepEqual((await call("sandbox",{prompt:"Explain BFS."})).data,{output:"Explain BFS.",source:"nvidia"});
}));
test("proofreading rejects the loss of a placeholder",()=>api(async()=>"a new name",async call=>{
  assert.equal((await call("autocorrect",{prompt:"teh [name]"})).data.correctedPrompt,"the [name]");
}));
test("rate limit caps generation requests",()=>api(undefined,async call=>{
  assert.equal((await call("enhance",{prompt:"x"})).status,200);
  assert.equal((await call("enhance",{prompt:"x"})).status,429);
},1));
