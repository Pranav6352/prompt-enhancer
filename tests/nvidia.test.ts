import test from "node:test";
import assert from "node:assert/strict";
import { DEFAULT_NVIDIA_MODEL, nvidiaFailureMessage, nvidiaProvider } from "../backend/nvidia";

test("sends a private authenticated request and reads the response", async () => {
  let called = 0;
  const provider = nvidiaProvider("fixture-private-key", DEFAULT_NVIDIA_MODEL, async (url, options) => {
    called++;
    assert.equal(url, "https://integrate.api.nvidia.com/v1/chat/completions");
    const headers = new Headers(options?.headers);
    assert.equal(headers.get("Authorization"), "Bearer fixture-private-key");
    const data = JSON.parse(String(options?.body));
    assert.equal(data.model, DEFAULT_NVIDIA_MODEL);
    assert.equal(data.stream, false);
    assert.equal(data.chat_template_kwargs.enable_thinking, false);
    assert.deepEqual(data.messages.map((m: {role: string}) => m.role), ["system", "user"]);
    return Response.json({choices: [{message: {content: `\`\`\`json\n{"enhancedPrompt":"Hello [topic]","changesSummary":["Clarified"],"systemInstructionSuggested":"Help."}\n\`\`\``}}]});
  });
  const output = await provider("system", "input", true);
  assert.equal(JSON.parse(output).enhancedPrompt, "Hello [topic]");
  assert.equal(called, 1);
});

test("other selected models do not receive model-specific thinking settings", async () => {
  const provider = nvidiaProvider("fixture", "vendor/other-model", async (_url, options) => {
    const data = JSON.parse(String(options?.body));
    assert.equal(data.chat_template_kwargs, undefined);
    return Response.json({choices:[{message:{content:"hello"}}]});
  });
  assert.equal(await provider("system", "input", false), "hello");
});

test("authentication errors are safe and are not retried", async () => {
  let calls = 0;
  const provider = nvidiaProvider("fixture-private-key", DEFAULT_NVIDIA_MODEL, async () => {
    calls++;
    return Response.json({error: "secret error"}, {status: 401});
  });
  await assert.rejects(provider("system", "input", false), e => {
    assert.equal((e as {status?: number}).status, 401);
    assert.doesNotMatch(nvidiaFailureMessage(e), /secret|fixture/);
    return true;
  });
  assert.equal(calls, 1);
});

test("empty and pending provider responses fail safely", async () => {
  const empty = nvidiaProvider("fixture", DEFAULT_NVIDIA_MODEL, async () => Response.json({choices: []}));
  await assert.rejects(empty("system", "input", false), e => {
    assert.match(nvidiaFailureMessage(e), /no answer text/);
    return true;
  });
  const pending = nvidiaProvider("fixture", DEFAULT_NVIDIA_MODEL, async () => Response.json({}, {status: 202}));
  await assert.rejects(pending("system", "input", false), e => {
    assert.match(nvidiaFailureMessage(e), /pending response/);
    return true;
  });
  const malformed = nvidiaProvider("fixture", DEFAULT_NVIDIA_MODEL, async () => new Response("bad JSON"));
  await assert.rejects(malformed("system", "input", false), e => {
    assert.match(nvidiaFailureMessage(e), /unreadable response/);
    return true;
  });
  assert.match(nvidiaFailureMessage({name:"TimeoutError"}), /timed out/);
});

test("temporary unavailability is retried once", async () => {
  let calls = 0;
  const provider = nvidiaProvider("fixture", DEFAULT_NVIDIA_MODEL, async () => {
    calls++;
    return calls === 1 ? Response.json({}, {status: 503})
      : Response.json({choices: [{message: {content: "Hello"}}]});
  });
  assert.equal(await provider("system", "input", false), "Hello");
  assert.equal(calls, 2);
});
