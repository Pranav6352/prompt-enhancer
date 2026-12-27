# Prompt Enhancer

**Live website:** [prompt-enhancer-sandy-delta.vercel.app](https://prompt-enhancer-sandy-delta.vercel.app/)

Turn a draft into a reusable prompt, fill in variables and test the result. The same React interface runs in a browser and in a Capacitor Android app. An Express backend optionally connects to NVIDIA.

## Project structure

- `frontend/` contains the React interface, styles, templates and browser-specific logic.
- `backend/` contains the Express server, API routes and NVIDIA adapter.
- `shared/` contains types, prompt processing and proofreading rules used by both sides.
- `android/` contains the Capacitor Android project, built from the frontend.
- `tests/` contains automated tests for the engine, API and interface.
- `scripts/` contains the standalone build and local NVIDIA connection check.
- Root configuration files define dependencies, builds and Android integration.

Files ending in `.ts` and `.tsx` are TypeScript source code. Windows may associate `.ts` with a video player. Open the project folder in VS Code to read them.

## Try it

1. Choose **Study guide** or write `Explain [topic] using a bus crowd prediction example.`
2. Under **More options**, enter `A computer science student` for the audience and `Under 120 words` for the constraint.
3. Click **Enhance prompt** or press Ctrl + Enter in the draft. The result identifies the engine used.
4. Open **Variables**, enter `precision and recall` for `[topic]` and preview the result. Copy the filled prompt or switch to the reusable template. **Details** shows the original draft, suggested system instruction and changes.
5. When an NVIDIA server is configured, **Test** runs the filled prompt. The target style affects prompt wording. Testing always uses NVIDIA.

The standalone HTML file runs locally with offline rules. Download it and open it in a modern browser. For AI features, run the full app below.

## Run the web app

Use Node.js 22.12+ or 24 and npm. The tested environment used Node.js 24 on Windows. From the project folder run

```powershell
npm.cmd ci
npm.cmd run dev
```

Open [localhost on port 3000](http://127.0.0.1:3000). On macOS or Linux, replace `npm.cmd` with `npm`.

**NVIDIA is optional.** To enable it, copy `.env.example` to `.env.local`, put the key in `NVIDIA_API_KEY`, then restart the server. Keep this file private. The backend uses `NVIDIA_MODEL` or the default `nvidia/nemotron-3.5-lightning-30b-a3b`. Choose a model available to your account. The backend validates JSON output and falls back if it is incomplete. Do not place a key in a `VITE_` variable.

For a production build and a portable offline copy, run

```powershell
npm.cmd run build
node scripts/standalone.mjs
npm.cmd start
```

Vite writes browser assets to `dist/`. The server bundle and standalone HTML are in `build/`. Capacitor only copies `dist/`. Run `npm start` from the project root with dependencies installed.

## Android

The Android application ID remains `com.aipromptenhancer.app`. The included Gradle project targets SDK 36, uses a Java 21 toolchain and has a minimum SDK of 24. Use Android Studio with SDK platform 36, a compatible JDK and an up-to-date Android System WebView.

```powershell
npm.cmd ci
npm.cmd run android:sync
Set-Location android
.\gradlew.bat assembleDebug
```

The output is `android/app/build/outputs/apk/debug/app-debug.apk`. Run the sync step again after frontend changes. It regenerates the Cordova compatibility project and copies fresh assets.

The Android app starts offline when it has no API origin. For NVIDIA, serve the backend over HTTPS. In **Settings**, clear **Use offline rules only**, enter the trusted server origin without `/api`, choose **Check connection** and save. Alternatively, set `VITE_API_ORIGIN` before building. The app no longer uses the previous AI Studio preview host. An Android device cannot use the laptop’s loopback address as a remote API.

For a signed release, use your release signing key and raise the native version code. A build signed by another certificate cannot update the same installed package. Export any important templates before changing installations. A debug APK is for testing only.

## Engine and privacy

- `shared/engine.ts` validates the brief, detects task types, builds offline prompts and checks NVIDIA’s output. The offline engine uses English keyword rules and predefined guidance. It does not run a local language model.
- `frontend/src/lib/client.ts` handles timeouts, server selection and recovery. `backend/routes.ts` implements health, enhancement, proofreading and sandbox routes. `backend/server.ts` holds the NVIDIA adapter and serves the web client.
- ChatGPT, Claude, Gemini and Midjourney are target styles. Automatic, role and task, few-shot and research are text prompt structures. Midjourney uses a visual description with parameters at the end.
- Model responses must retain bracketed variables and numeric requirements. A failed check triggers a labeled offline template. These checks cannot guarantee that a rewrite preserves every nuance. Review the result before use.
- History stores up to 40 drafts and generated templates in local browser storage. Values entered in the Variables tab stay in memory. Template edits are temporary unless copied or exported. Device storage is not encrypted by the app. You can pause history or delete entries.
- Online enhancement and proofreading send drafts to the configured server. A sandbox test sends the filled prompt, system instruction and any test input. Avoid including secrets or sensitive personal data.
- The local server listens on `127.0.0.1` by default. Configure `HOST` and `PORT` for hosting. For a separate web frontend, list its exact origins in `ALLOWED_ORIGINS`. The Android origin `https://localhost` is included.
- This is a single-user backend. Before exposing it publicly, add authentication, quotas, HTTPS and appropriate reverse proxy settings. The built-in per-IP limiter runs in memory. CORS alone does not prevent unauthorized use.

## Verification

```powershell
npm.cmd run lint
npm.cmd test
npm.cmd run build
npm.cmd run android:sync
```

The Node tests exercise template generation, literal variable substitution, input validation, response validation, provider failures, bounded retries, rate limits, server-side React rendering and offline operation. Provider tests use fixtures and do not spend API credits. For a live check, configure a private backend, confirm the status in Settings, enhance the example above, verify the NVIDIA badge and run Test.

The backend retries HTTP 503 or 504 once with a short randomized delay. Each attempt has a 35-second timeout and the browser waits up to 75 seconds. Authentication errors and quota errors are not automatically retried. Safe error categories are shown without provider error details.

Run the NVIDIA connection check from the project root with `node scripts/check-nvidia.mjs`. It asks for the key in a masked window and uses it for a single test session. It needs a working internet connection. The health endpoint confirms that a key is configured, but does not verify it. `NVIDIA_MODEL` can select a model supported by the project; the default remains `nvidia/nemotron-3.5-lightning-30b-a3b` which must be verified with your account.

## API

| Method | Path | Behavior |
| --- | --- | --- |
| GET | `/api/health` | Indicates whether a key is configured. Does not validate it with NVIDIA. |
| POST | `/api/enhance` | Takes a draft and optional settings. Returns the template, variables, source, system instruction and changes. |
| POST | `/api/autocorrect` | Takes a prompt and returns corrected text. Uses a dictionary if needed. |
| POST | `/api/sandbox` | Runs the prompt with optional system instruction and user message. Returns an error if generation is unavailable. |

Example request body for `/api/enhance`

```json
{
  "prompt": "Explain [topic] using bus occupancy data.",
  "llmTarget": "gemini",
  "tone": "friendly",
  "framework": "role_action",
  "audience": "A computer science student",
  "format": "One worked example",
  "constraints": "Under 120 words"
}
```
