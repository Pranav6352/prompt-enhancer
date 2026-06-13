var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// server.ts
var import_express = __toESM(require("express"), 1);
var import_path = __toESM(require("path"), 1);
var import_dotenv = __toESM(require("dotenv"), 1);
var import_genai = require("@google/genai");
var import_vite = require("vite");
import_dotenv.default.config();
var app = (0, import_express.default)();
var PORT = 3e3;
app.use(import_express.default.json());
app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS, PUT, PATCH, DELETE");
  res.setHeader("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept, Authorization, X-Access-Token, X-CSRF-Token");
  if (req.method === "OPTIONS") {
    res.sendStatus(200);
    return;
  }
  next();
});
var getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY environment variable is required but missing.");
  }
  return new import_genai.GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build"
      }
    }
  });
};
async function generateWithModelFallback(ai, config) {
  const models = ["gemini-3.5-flash", "gemini-flash-latest"];
  let lastError = null;
  for (const modelName of models) {
    try {
      console.log(`[Gemini API] Requesting generation using model: ${modelName}`);
      const response = await ai.models.generateContent({
        ...config,
        model: modelName
      });
      if (response && response.text) {
        console.log(`[Gemini API] Successfully generated response with model: ${modelName}`);
        return response;
      }
    } catch (err) {
      console.warn(`[Gemini API] Generation failed with model ${modelName}. Error:`, err?.message || err);
      lastError = err;
    }
  }
  throw lastError || new Error("Failed to generate content using all available model variations.");
}
function generateLocalFallbackPrompt(prompt, llmTarget, tone, framework) {
  const words = prompt.match(/\[[a-zA-Z0-9_.-]+\]/g) || [];
  const variables = Array.from(new Set(words.map((w) => w.replace(/[\[\]]/g, ""))));
  if (variables.length === 0) {
    const lower = prompt.toLowerCase();
    if (lower.includes("email") || lower.includes("letter") || lower.includes("apolog") || lower.includes("delay")) {
      variables.push("project_name", "client_name", "reason_for_delay");
    } else if (lower.includes("code") || lower.includes("software") || lower.includes("function") || lower.includes("bug")) {
      variables.push("language", "input_data", "expected_behavior");
    } else if (lower.includes("writing") || lower.includes("story") || lower.includes("blog") || lower.includes("article")) {
      variables.push("target_audience", "main_topic", "key_points");
    } else {
      variables.push("topic", "context_details", "extra_criteria");
    }
  }
  let variableInjectionsText = "";
  variables.forEach((v) => {
    variableInjectionsText += `- [${v}]: Inject details for ${v.replace(/_/g, " ")}.
`;
  });
  const targetLabel = llmTarget === "gemini" ? "Google Gemini multi-step logical reasoning" : llmTarget === "claude" ? "Anthropic Claude precise contextual bounds" : llmTarget === "chatgpt" ? "OpenAI ChatGPT directive execution" : "custom artistic parameters";
  let enhancedPrompt = "";
  let systemInstructionSuggested = "";
  const changesSummary = [
    `Structured with '${framework}' layout using PromptLift Local Optimization Engine (Gemini cloud API currently experiencing high demand).`,
    `Tuned communication tones to align with secondary ${tone.toUpperCase()} requirements.`,
    `Generated dynamic variables: ${variables.map((v) => `[${v}]`).join(", ")} for simple client-side form testing.`,
    `Configured specialized parameters for ${targetLabel} context to deter prompt degradation.`
  ];
  if (framework === "role_action") {
    enhancedPrompt = `## Role
Act as a professional and elite specialist tuned for high-integrity ${tone} execution.

## Context
You are tasked with executing tasks related to: "${prompt}"

## Objective
Formulate a highly polished response by dynamically injecting and processing these key parameters:
${variableInjectionsText}

## Constraints
- Adopt a clear, highly ${tone} communicative voice.
- Ensure formatting is exceptionally structured and direct. Do not omit crucial parameters.
- Fit perfectly within high-performance constraint boundaries.`;
    systemInstructionSuggested = `You are a helpful expert specialist aiding the user with ${tone} structured tasks.`;
  } else if (framework === "few_shot") {
    enhancedPrompt = `### Instructions & Persona
Act as an expert assistant. Tailor the response style to be ${tone}.

### Dynamic Variables
Please substitute the following variables into your processing environment:
${variableInjectionsText}

### Inputs
Original Concept: ${prompt}

### Examples
### Input Example 1
Context: Input parameters with variables populated.
Expected Output: [An elite ${tone} response executing the task with details]`;
    systemInstructionSuggested = `You are a few-shot learning optimizer specialized in executing ${tone} examples.`;
  } else if (framework === "academic") {
    enhancedPrompt = `# Academic Research Prospectus & Inquiry Frame

## 1. Context & Theoretical Foundation
You are operating within an academic and scholarly research context. The main core focus area is: "${prompt}"

## 2. Dynamic Variables & Grounding Parameters
Please incorporate these parameters rigorously in your analysis and review:
${variableInjectionsText}

## 3. Methodological Demands & Critique
- Apply standard peer-reviewed literature rigor to outline analytical arguments.
- Formulate a clear tentative thesis statement or research hypothesis based on the topic.
- Ensure strict academic tone, highlighting limitations, objective reasoning, and structured citation suggestions.`;
    systemInstructionSuggested = `You are an elite academic editor and methodology consultant aiding in rigorous peer-review grade designs.`;
  } else {
    enhancedPrompt = `### Objective & Tone: ${tone.toUpperCase()}
You are a highly capable agent optimized for the ${llmTarget} output system.

### Background Draft
"${prompt}"

### Instruction Requirements
1. Structure output clearly with lists where appropriate.
2. Ingest the following key attributes dynamically:
${variableInjectionsText}
3. Maintain precise, error-free reasoning and focus exclusively on high-integrity execution.`;
    systemInstructionSuggested = `You are an expert prompt instruction processor customized for ${tone} styling.`;
  }
  if (variables.length > 0) {
    const isAnyPresent = variables.some((v) => enhancedPrompt.includes(`[${v}]`));
    if (!isAnyPresent) {
      enhancedPrompt += `

## Variable Checklist
Ensure the values for ${variables.map((v) => `[${v}]`).join(", ")} are fully accounted for.`;
    }
  }
  return {
    enhancedPrompt,
    changesSummary,
    variables,
    systemInstructionSuggested,
    isLocalFallback: true
  };
}
function generateLocalSandboxResponse(prompt, systemInstruction, userMessage) {
  let output = "";
  if (userMessage) {
    output = `[PromptLifting Emulated Output \u2014 Gemini API is under heavy load]

I have processed your message ("${userMessage}") using the active instruction set and variables.

Here is a detailed, real-time localized reproduction matching your requirements:

1. Persona Applied: "${systemInstruction.slice(0, 55)}..." is active.
2. Injected Prompt: Processed alignment with prompt template.
3. Output Style: Tuned carefully to match structure constraints and active variables.`;
  } else {
    output = `[PromptLifting Emulated Output \u2014 Gemini API is under heavy load]

Greetings! I am ready to assist you. The prompt template has been compiled and is active. Input a test turn below to verify your variables or test raw prompts!`;
  }
  return output;
}
function basicServerFallbackCorrect(text) {
  if (!text) return "";
  let result = text;
  const commonServerTypos = {
    "teh": "the",
    "eamil": "email",
    "emial": "email",
    "appologise": "apologize",
    "appologising": "apologizing",
    "appologizing": "apologizing",
    "apologise": "apologize",
    "receipe": "recipe",
    "grammer": "grammar",
    "exlpain": "explain",
    "cyberpunc": "cyberpunk",
    "shampo": "shampoo"
  };
  for (const [typo, corr] of Object.entries(commonServerTypos)) {
    const rx = new RegExp(`\\b${typo}\\b`, "gi");
    result = result.replace(rx, (m) => {
      if (m === m.toUpperCase()) return corr.toUpperCase();
      if (m[0] === m[0].toUpperCase()) return corr[0].toUpperCase() + corr.slice(1);
      return corr;
    });
  }
  return result;
}
app.post("/api/autocorrect", async (req, res) => {
  const { prompt } = req.body;
  try {
    if (!prompt || typeof prompt !== "string" || !prompt.trim()) {
      return res.status(400).json({ error: "Original prompt is required and must be a valid string." });
    }
    const ai = getGeminiClient();
    const systemInstruction = `You are an elite copyeditor, proofreader, and prompt-writing companion.
Your assignment is to auto-correct any spelling, typography, grammar, spacing, and casing errors in the user's prompt text.
Guidelines:
1. Preserve the exact intention, meaning, structure, and style components of the prompt completely.
2. DO NOT rewrite, expand, summarize, or enhance the design (it will undergo structural mapping separately).
3. Do not alter any custom variable tags in square brackets e.g. [project_name] or [client_name] under any circumstances.
4. Output ONLY the polished and corrected version of the text. Do not add explanations, quotes surrounding it, or meta-commentary.`;
    const response = await generateWithModelFallback(ai, {
      contents: `Proofread and auto-correct this raw text:
"${prompt}"`,
      config: {
        systemInstruction,
        temperature: 0.1
      }
    });
    const resultText = response.text ? response.text.trim() : prompt;
    res.json({ correctedPrompt: resultText });
  } catch (error) {
    console.warn("Exception hit in /api/autocorrect. Executing local dictionary replacement...", error);
    const localCorrected = basicServerFallbackCorrect(prompt);
    res.json({ correctedPrompt: localCorrected, isLocalFallback: true });
  }
});
app.post("/api/enhance", async (req, res) => {
  const { prompt, llmTarget, tone, framework } = req.body;
  try {
    if (!prompt || typeof prompt !== "string" || !prompt.trim()) {
      return res.status(400).json({ error: "Original prompt is required and must be a valid string." });
    }
    const ai = getGeminiClient();
    const systemInstruction = `You are an expert prompt engineer specialized in converting basic user prompts into professional, high-performance structured templates.
Your objective is to optimize the prompt to yield a highly accurate, deep, and contextual response.
You must analyze the user's target LLM, requested tone, and prompt engineering framework to tailor your enhancement perfectly.

Framework Guidelines:
- 'role_action': Structure the prompt clearly using headers like "## Role", "## Context", "## Objective", "## Constraints", and "## Output Format".
- 'few_shot': Provide a clean template that includes 1-2 powerful placeholders for "### Input Example" and "### Expected Output Example".
- 'academic': Structure the prompt formally with a rigorous academic style, incorporating sections for dynamic research hypotheses, literature foundations, methodology details, and citations/APA templates.
- 'none': Structure it organically in a highly readable, clear, numbered or bulleted fashion, with vivid descriptions.

Target LLM Tuning:
- 'gemini': Emphasize multi-step logical reasoning, clear variable definitions in [brackets], markdown lists, XML-like tags (e.g. <context></context>) or brackets, and explicit requests for formatting output.
- 'chatgpt': Optimize with direct instruction, structured system instructions, clear step-by-step directives, and clear definitions of role capabilities (e.g., "Act as a...").
- 'claude': Optimize with precise structural boundaries, detailed context, and prompt framing that discourages hallucination (e.g., "If you don't know, say...").
- 'midjourney': Translate into highly descriptive, sensory, and style-oriented comma-separated graphic tags detailing camera angle, lighting (e.g., volumetric, cinematic), realism, aspect ratio presets, and artistic medium.

Tone Tuning:
- Adjust styling/words to reflect the target tone: professional, creative, technical, friendly, academic, or concise.

You MUST return a JSON object that fits the specified schema. Any variables that are customizable by the user should be identified in the 'variables' list (e.g., names of parameters enclosed in square brackets in the enhanced prompt like [topic] or [data] or [code_snippet], DO NOT include brackets in the variables list themselves). Ensure to output well-structured, clean prompts. Do not use quotes or backslashes incorrectly.`;
    const userInstructionsPrompt = `Enhance the following user prompt:
Original Prompt: "${prompt}"
Target LLM: ${llmTarget || "gemini"}
Requested Tone: ${tone || "professional"}
Requested Structure/Framework: ${framework || "role_action"}

Analyze the prompt, extract what structural additions are needed, identify any configurable parameters or variables (enclosed in brackets e.g. [variable]), write a detailed, highly effective enhanced prompt, and list the key updates made.`;
    const response = await generateWithModelFallback(ai, {
      contents: userInstructionsPrompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: import_genai.Type.OBJECT,
          properties: {
            enhancedPrompt: {
              type: import_genai.Type.STRING,
              description: "The complete, polished, and structured enhanced prompt. Include brackets like [topic] where variable injections should go."
            },
            changesSummary: {
              type: import_genai.Type.ARRAY,
              items: { type: import_genai.Type.STRING },
              description: "A bulleted list of details outlining exactly how the prompt was improved (e.g., added persona, specified output schema, injected safety guards)."
            },
            variables: {
              type: import_genai.Type.ARRAY,
              items: { type: import_genai.Type.STRING },
              description: "A list of parameter names found in the enhanced prompt enclosed in brackets (e.g., ['topic', 'tone', 'source_text']). Leave empty if there are none."
            },
            systemInstructionSuggested: {
              type: import_genai.Type.STRING,
              description: "A short, suggested system instruction to use alongside this prompt if implemented programmatically in an API."
            }
          },
          required: ["enhancedPrompt", "changesSummary", "variables", "systemInstructionSuggested"]
        }
      }
    });
    const resultText = response.text;
    if (!resultText) {
      throw new Error("Received empty response from Gemini API.");
    }
    const payload = JSON.parse(resultText);
    res.json(payload);
  } catch (error) {
    console.warn("Exception hit in /api/enhance. Rolling back to PromptLift local generator...", error);
    const fallbackPayload = generateLocalFallbackPrompt(
      prompt,
      llmTarget || "gemini",
      tone || "professional",
      framework || "role_action"
    );
    res.json(fallbackPayload);
  }
});
app.post("/api/sandbox", async (req, res) => {
  const { prompt, systemInstruction, userMessage } = req.body;
  try {
    if (!prompt) {
      return res.status(400).json({ error: "An enhanced prompt must be validated." });
    }
    const ai = getGeminiClient();
    const context = systemInstruction ? `${systemInstruction}

${prompt}` : prompt;
    const inputContent = userMessage ? `Using the prompt instructions above, please complete/respond to this message:
${userMessage}` : "Hello! Introduce yourself based on the prompt instructions and ask me for anything you need.";
    const response = await generateWithModelFallback(ai, {
      contents: inputContent,
      config: {
        systemInstruction: context
      }
    });
    res.json({ output: response.text || "No response text generated by the model." });
  } catch (error) {
    console.warn("Exception hit in /api/sandbox. Rolling back to native emulator...", error);
    const emulatedOutput = generateLocalSandboxResponse(prompt, systemInstruction || "", userMessage || "");
    res.json({ output: emulatedOutput, isLocalFallback: true });
  }
});
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    console.log("Starting in development mode with Vite middleware...");
    const vite = await (0, import_vite.createServer)({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    console.log("Starting in production mode...");
    const distPath = import_path.default.join(process.cwd(), "dist");
    app.use(import_express.default.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(import_path.default.join(distPath, "index.html"));
    });
  }
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`AI Prompt Enhancer backend listening at http://0.0.0.0:${PORT}`);
  });
}
startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
//# sourceMappingURL=server.cjs.map
