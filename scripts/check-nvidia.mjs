// Run from a local terminal. No key is accepted as an argument or written to disk.
import { createInterface } from "node:readline/promises";
import { Writable } from "node:stream";
import { fileURLToPath } from "node:url";
import { access } from "node:fs/promises";
import { createServer } from "node:net";
import { once } from "node:events";
import { spawnSync } from "node:child_process";
import { join } from "node:path";


const host = "127.0.0.1";
const endpoint = "https://integrate.api.nvidia.com";
let testServer;
class DiagnosticError extends Error {}
const fail = (message) => {
  throw new DiagnosticError(message);
};

// Use a standard password field on Windows. Ctrl+V may be intercepted by the
// terminal in raw mode. Only a deliberate paste goes into this field.
function readWindowsSecret() {
  const dialog = String.raw`
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.Drawing
[System.Windows.Forms.Application]::EnableVisualStyles()
$form = New-Object System.Windows.Forms.Form
$form.Text = 'Prompt Enhancer - NVIDIA test'
$form.StartPosition = 'CenterScreen'
$form.FormBorderStyle = 'FixedDialog'
$form.ShowInTaskbar = $true
$form.WindowState = 'Normal'
$form.TopMost = $true
$form.MaximizeBox = $false
$form.MinimizeBox = $false
$form.AutoScaleMode = 'Dpi'
$form.ClientSize = New-Object System.Drawing.Size(486,222)
$form.Font = New-Object System.Drawing.Font('Segoe UI',10)
$caption = New-Object System.Windows.Forms.Label
$caption.SetBounds(20,16,446,48)
$caption.Text = 'In NVIDIA API Catalog, click Copy key and paste it here. A few small test requests may use API quota. The key will not be saved.'
$box = New-Object System.Windows.Forms.TextBox
$box.SetBounds(20,74,446,30)
$box.UseSystemPasswordChar = $true
$box.ShortcutsEnabled = $true
$box.TabIndex = 0
$box.MaxLength = 1024
$status = New-Object System.Windows.Forms.Label
$status.SetBounds(20,112,446,44)
$status.Text = 'Waiting for a key.'
$test = New-Object System.Windows.Forms.Button
$test.SetBounds(360,166,106,36)
$test.Text = 'Test'
$test.TabIndex = 1
$test.Enabled = $false
$test.DialogResult = 'OK'
$cancel = New-Object System.Windows.Forms.Button
$cancel.SetBounds(246,166,104,36)
$cancel.Text = 'Cancel'
$cancel.TabIndex = 2
$cancel.DialogResult = 'Cancel'
$box.Add_TextChanged({
  $test.Enabled = $false
  $v = $box.Text.Trim()
  if (!$v) {
    $status.Text = 'Waiting for a key.'
  } elseif ($v -notmatch '^[A-Za-z0-9._~-]+$') {
    $status.Text = 'Paste only the key. Leave out quotes, spaces and commands.'
  } else {
    $test.Enabled = $true
    $status.Text = 'Key entered. Click Test to check it with Gemini.'
  }
})
$form.Controls.AddRange([System.Windows.Forms.Control[]]@($caption,$box,$status,$test,$cancel))
$form.AcceptButton = $test
$form.CancelButton = $cancel
$form.Add_Shown({
  $form.BringToFront()
  $form.Activate()
  [void]$box.Focus()
})
$form.Add_Deactivate({ $form.TopMost = $false })
try {
  if ($form.ShowDialog() -eq [System.Windows.Forms.DialogResult]::OK -and $test.Enabled) {
    [Console]::Out.Write($box.Text.Trim())
  }
} finally {
  $box.Clear()
  $form.Dispose()
}
`;
  console.log("Enter the key in the Prompt Enhancer - NVIDIA test window. Use Alt+Tab if another window covers it.");
  const ps = join(process.env.SystemRoot, "System32", "WindowsPowerShell", "v1.0", "powershell.exe");
  const result = spawnSync(ps, ["-NoLogo","-NoProfile","-NonInteractive","-STA","-Command",dialog], {
    windowsHide:false, stdio:["ignore","pipe","pipe"], maxBuffer:16384, timeout:180000
  });
  if (result.error?.code === "ETIMEDOUT") fail("The window timed out. Start the checker again.");
  if (result.error || result.status !== 0) {
    console.log("The key window could not open. Switching to hidden terminal input.");
    return null;
  }
  const value = result.stdout.toString("utf8").trim();
  result.stdout.fill(0);
  if (!value) {
    console.log("Canceled. No key was submitted.");
    process.exit(0);
  }
  return value;
}

async function readSecret() {
  if (process.platform === "win32" && !process.argv.includes("--terminal")) {
    const key = readWindowsSecret();
    if (key !== null) return key;
  }
  if (!process.stdin.isTTY || !process.stdout.isTTY) fail("Use an interactive terminal.");
  const hidden = new Writable({write(_data, _encoding, done) { done(); }});
  const input = createInterface({input:process.stdin, output:hidden, terminal:true, historySize:0});
  input.once("SIGINT", () => { input.close(); process.exit(130); });
  // Keep the terminal in hidden mode until this one-shot process exits. Switching
  // back to ordinary input here can block output on Windows while a read is pending.
  while (true) {
    process.stdout.write("Paste only the key here (hidden). Right-click or use Ctrl+Shift+V, then press Enter. Ctrl+C cancels: ");
    const secret = (await input.question("")).trim();
    process.stdout.write("\n");
    if (/^[A-Za-z0-9._~-]+$/.test(secret)) return secret;
    console.log(secret ? "Paste only the key, without spaces or quotes." :
      "Nothing was pasted. Copy the key again, then try right-clicking in this window.");
  }
}


async function main() {
  process.chdir(fileURLToPath(new URL("../", import.meta.url)));
  await access("build/server.mjs").catch(() => fail("Run npm run build in the project folder first."));
  console.log("Checking the NVIDIA endpoint without credentials...");
  try {
    const response = await fetch(endpoint + "/v1/chat/completions", {
      method:"POST", redirect:"error", signal:AbortSignal.timeout(8000)
    });
    await response.body?.cancel();
    if (![400,401,403,405,415,429].includes(response.status)) fail("Unexpected response from NVIDIA.");
  } catch { fail("Cannot reach NVIDIA. Check your internet connection. No key was requested."); }
  const probe = createServer();
  probe.listen(0,host);
  await once(probe,"listening");
  const port = probe.address().port;
  await new Promise(resolve=>probe.close(resolve));
  console.log("This sends a sample prompt to NVIDIA and may use your API quota.");
  const key = await readSecret();
  if (!/^[A-Za-z0-9._~-]+$/.test(key)) fail("Unexpected key format.");
  console.log("Key received. Checking the sample prompt...");
  Object.assign(process.env, { HOST:host, PORT:String(port), NODE_ENV:"production", NVIDIA_API_KEY:key });
  try { ({server:testServer} = await import("../build/server.mjs")); }
  finally { delete process.env.NVIDIA_API_KEY; }
  const test = {
    prompt:"Explain [topic] using Hyderabad bus crowd data.",
    llmTarget:"gemini", tone:"friendly", framework:"role_action",
    audience:"A computer science student", constraints:"Use at most 120 words."
  };
  const res = await fetch("http://" + host + ":" + port + "/api/enhance", {
    method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify(test),
    redirect:"error", signal:AbortSignal.timeout(75000)
  });
  if (!res.ok) fail("The local enhancement endpoint returned HTTP " + res.status + ".");
  const data = await res.json();
  if (data.source !== "nvidia" || data.isLocalFallback) {
    // Only categories generated by our server are printed. Never print raw API errors.
    const safe = [
      "No NVIDIA key on this server. Used offline rules.",
      "NVIDIA rejected the request. Used offline rules.",
      "NVIDIA could not authenticate the API key. Used offline rules.",
      "NVIDIA denied access for this key or model. Used offline rules.",
      "The configured NVIDIA model is unavailable. Used offline rules.",
      "NVIDIA reported a quota or rate limit. Used offline rules.",
      "NVIDIA returned a pending response that this app cannot yet poll. Used offline rules.",
      "NVIDIA returned a server error. Used offline rules.",
      "NVIDIA returned a gateway error. Used offline rules.",
      "NVIDIA is temporarily unavailable. Used offline rules.",
      "The NVIDIA request timed out. Used offline rules.",
      "NVIDIA returned an incomplete template. Used offline rules.",
      "NVIDIA returned an unreadable response. Used offline rules.",
      "NVIDIA returned no answer text. Used offline rules.",
      "NVIDIA could not complete the request. Check the connection and server configuration. Used offline rules."
    ];
    fail(safe.includes(data.reason) ? data.reason : "NVIDIA request failed. Check the connection and server configuration.");
  }
  if (typeof data.enhancedPrompt !== "string" || !data.enhancedPrompt.includes("[topic]") ||
      !/\b120\b/.test(data.enhancedPrompt) || !data.variables?.includes("topic")) {
    fail("The result lost a variable or the word limit.");
  }
  console.log("PASS - NVIDIA enhanced the prompt and preserved [topic] and 120.");
}
main().catch(error => {
  // Print only errors explicitly generated by this script, never a provider error.
  const safe = error instanceof DiagnosticError
    ? error.message : "The local test could not complete. Check the server build and connection.";
  console.error("FAIL - " + safe);
  process.exitCode = 1;
}).finally(async () => {
  if (testServer) {
    testServer.closeAllConnections();
    await new Promise(resolve => testServer.close(resolve));
  }
  if (process.stdin.isTTY) process.stdin.pause();
});
