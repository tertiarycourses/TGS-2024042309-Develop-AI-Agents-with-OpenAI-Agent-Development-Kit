// "Step-by-step lab instructions": the collapsible build-it-yourself section shown under every simulation.
// Data: ../data/handson.json, built from each lab's README.md and, for the small labs, the reference code
// (~/oai-adk/build/build_handson.py). Usage: mountHandsOn(element, "1a"). The page needs nothing else.
const DATA_URL = new URL("../data/handson.json", import.meta.url);
const DOCS = new URL("../../", import.meta.url);           // the lab site root (docs/)
let DATA = null;
export async function handsOnData() { return DATA || (DATA = await fetch(DATA_URL).then((r) => r.json())); }

const esc = (t) => String(t ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
function inline(t) {
  return esc(t).replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>")
    .replace(/\[([^\]]+)\]\((https?:[^)\s]+|[\w./-]+\.html[^)\s]*)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
}
function md(t) {                                             // just enough Markdown for the lab READMEs
  const out = []; let list = null, table = null;
  const close = () => { if (list) { out.push(`</${list}>`); list = null; } if (table) { out.push(table + "</table>"); table = null; } };
  for (const raw of String(t || "").split("\n")) {
    const ln = raw.trimEnd();
    let m;
    if (!ln.trim()) { close(); continue; }
    if (ln.startsWith("|")) {
      if (/^\|[\s:|-]+\|$/.test(ln)) continue;
      const cells = ln.slice(1, -1).split("|").map((c) => inline(c.trim()));
      if (!table) { close(); table = `<table class="ho-t"><tr>${cells.map((c) => `<th>${c}</th>`).join("")}</tr>`; }
      else table += `<tr>${cells.map((c) => `<td>${c}</td>`).join("")}</tr>`;
      continue;
    }
    if ((m = ln.match(/^#{3,4} (.+)/))) { close(); out.push(`<h5>${inline(m[1])}</h5>`); continue; }
    if ((m = ln.match(/^> ?(.*)/))) { close(); out.push(`<p class="ho-quote">${inline(m[1])}</p>`); continue; }
    if ((m = ln.match(/^\s*[-*] (.+)/))) { if (list !== "ul") { close(); out.push("<ul>"); list = "ul"; } out.push(`<li>${inline(m[1])}</li>`); continue; }
    if ((m = ln.match(/^\s*\d+\. (.+)/))) { if (list !== "ol") { close(); out.push("<ol>"); list = "ol"; } out.push(`<li>${inline(m[1])}</li>`); continue; }
    if (list) { out[out.length - 1] = out.at(-1).replace(/<\/li>$/, " " + inline(ln.trim()) + "</li>"); continue; }
    close(); out.push(`<p>${inline(ln)}</p>`);
  }
  close(); return out.join("");
}

export async function copyText(text, btn) {
  try { await navigator.clipboard.writeText(text); }
  catch { const ta = document.createElement("textarea"); ta.value = text; document.body.append(ta); ta.select(); document.execCommand("copy"); ta.remove(); }
  if (btn) { const old = btn.textContent; btn.textContent = "Copied ✓"; btn.classList.add("ok"); setTimeout(() => { btn.textContent = old; btn.classList.remove("ok"); }, 1600); }
}

const CSS = `
.ho{background:#fff;border:1px solid #D9D4C8;border-left:6px solid #2F6F6D;border-radius:14px;margin:16px 0;font-size:15px;line-height:1.55;color:#21201C}
.ho>summary{cursor:pointer;padding:14px 18px;font:700 19px Cambria,Georgia,serif;list-style:none}
.ho>summary::-webkit-details-marker{display:none}
.ho>summary::before{content:"▶";display:inline-block;margin-right:10px;color:#2F6F6D;transition:transform .2s}
.ho[open]>summary::before{transform:rotate(90deg)}
.ho>summary small{display:block;font:400 14px system-ui,sans-serif;color:#5F5C56;margin:2px 0 0 26px}
.ho-body{padding:0 18px 16px}
.ho-pick{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:4px 0 12px;font-size:14px}
.ho-pick button{font:600 14px system-ui,sans-serif;border-radius:8px;border:1px solid #2F6F6D;background:#fff;color:#2F6F6D;padding:7px 12px;cursor:pointer}
.ho-pick button[aria-pressed=true]{background:#21201C;border-color:#21201C;color:#fff}
.ho details.part{border:1px solid #D9D4C8;border-radius:10px;margin:10px 0;background:#FDFCF9}
.ho details.part>summary{cursor:pointer;padding:10px 14px;font:700 16px system-ui,sans-serif}
.ho details.part>summary small{font-weight:400;color:#5F5C56}
.ho .part-in{padding:2px 16px 12px}
.ho .st{border-top:1px dashed #D9D4C8;padding:10px 0 2px}
.ho .st:first-child{border-top:0}
.ho .st>h4{margin:2px 0 6px;font:700 15.5px system-ui,sans-serif}
.ho .st>h4 .n{display:inline-grid;place-items:center;width:24px;height:24px;border-radius:50%;background:#D97757;color:#fff;font-size:13px;margin-right:8px}
.ho h5{margin:10px 0 4px;font:700 14px system-ui,sans-serif;color:#C9603A}
.ho p{margin:6px 0} .ho ul,.ho ol{margin:6px 0 6px 22px;padding:0} .ho li{margin:3px 0}
.ho code{font:13px ui-monospace,Menlo,Consolas,monospace;background:#F6EEDD;padding:1px 5px;border-radius:4px}
.ho .blk{margin:8px 0;border-radius:10px;overflow:hidden;border:1px solid #3a3731}
.ho .blk .bar{display:flex;justify-content:space-between;align-items:center;gap:8px;background:#3a3731;color:#F1EDE4;padding:5px 8px 5px 12px;font:600 12.5px system-ui,sans-serif}
.ho .blk .bar span{opacity:.9} .ho .blk .bar .btns{display:flex;gap:6px}
.ho .blk button{font:600 12.5px system-ui,sans-serif;border:0;border-radius:6px;background:#D97757;color:#fff;padding:4px 10px;cursor:pointer}
.ho .blk button.alt{background:#5F5C56} .ho .blk button.ok{background:#2F6F6D}
.ho .blk pre{margin:0;background:#2B2924;color:#F1EDE4;padding:10px 12px;font:12.8px/1.5 ui-monospace,Menlo,Consolas,monospace;white-space:pre-wrap;word-break:break-word;max-height:420px;overflow:auto}
.ho .blk.prompt .bar{background:#2F6F6D} .ho .blk.prompt{border-color:#2F6F6D}
.ho .chk{background:#E3F1F0;border-left:4px solid #2F6F6D;border-radius:8px;padding:8px 12px;margin:8px 0}
.ho .chk b:first-child{color:#2F6F6D}
.ho .tip{background:#F6EEDD;border-radius:8px;padding:8px 12px;margin:8px 0;font-size:14px}
.ho .warn{background:#F9E7E2;border-left:4px solid #A8402F;border-radius:8px;padding:8px 12px;margin:8px 0;font-size:14px}
.ho .ho-quote{color:#5F5C56;border-left:3px solid #D9D4C8;padding-left:10px}
.ho table.ho-t{border-collapse:collapse;width:100%;font-size:14px;margin:8px 0} .ho .ho-t th{text-align:left;border-bottom:2px solid #C9603A}
.ho .ho-t th,.ho .ho-t td{padding:5px 8px;border-bottom:1px solid #D9D4C8;vertical-align:top}
.ho [data-tool]{display:none} .ho.t-vscode [data-tool~=vscode],.ho.t-app [data-tool~=app]{display:block}
.ho li[data-tool]{display:none} .ho.t-vscode li[data-tool~=vscode],.ho.t-app li[data-tool~=app]{display:list-item}
`;
function injectCss() { if (!document.getElementById("ho-css")) { const s = document.createElement("style"); s.id = "ho-css"; s.textContent = CSS; document.head.append(s); } }

// One copy block. kind: prompt (paste into Codex) | bash (run in the terminal) | code (a file) | env (.env lines)
let N = 0; const TEXT = new Map();
function block(kind, text, label, extra) {
  const id = "ho" + ++N; TEXT.set(id, text);
  const lbl = label || { prompt: "Paste into the Codex chat", bash: "Run in the terminal", env: "Paste into .env (in your editor, never in the chat)", code: "Code" }[kind];
  const btns = [`<button type="button" data-copy="${id}">Copy</button>`];
  if (kind === "bash") { TEXT.set(id + "a", "Run this command in the terminal in this project folder and show me the output:\n\n" + text); btns.push(`<button type="button" class="alt" data-copy="${id}a" title="Codex runs it for you and shows the output">Copy as a Codex request</button>`); }
  if (extra) { TEXT.set(id + "p", extra); btns.push(`<button type="button" class="alt" data-copy="${id}p" title="Paste this into the Codex chat: Codex creates the file">Copy as a Codex prompt</button>`); }
  return `<div class="blk ${kind}"><div class="bar"><span>${esc(lbl)}</span><div class="btns">${btns.join("")}</div></div><pre>${esc(text)}</pre></div>`;
}
const check = (t) => `<div class="chk"><b>✔ Checkpoint.</b> ${inline(t)}</div>`;
function parts(ps) {
  return ps.map((p) => p.t === "prompt" ? block("prompt", p.v) : p.t === "bash" ? block("bash", p.v) : p.t === "code" ? block("code", p.v) : p.t === "check" ? check(p.v) : md(p.v)).join("");
}
const both = (vs, app) => `<div data-tool="vscode">${vs}</div><div data-tool="app">${app}</div>`;

function setupPart(L, lab) {
  const env = L.env.length ? L.env : ["OPENAI_API_KEY=paste-your-key-here"];
  const tmpl = env.map((l) => l.replace(/=.*/, (m) => (/WIKIPEDIA/.test(l) ? "=your-email@example.com" : "=paste-your-key-here"))).join("\n");
  const fc = env.some((l) => l.startsWith("FIRECRAWL")), wiki = env.some((l) => l.startsWith("WIKIPEDIA"));
  const keyCheck = `uv run python -c "import os; from dotenv import load_dotenv; load_dotenv(); k = os.getenv('OPENAI_API_KEY', ''); print('OPENAI_API_KEY found' if k.startswith('sk-') else 'OPENAI_API_KEY missing: check .env')"`;
  const setup = L.first ? L.steps.find((s) => /set ?up/i.test(s.title)) : L.setup;
  const S = []; let n = 0;
  const st = (title, body) => S.push(`<div class="st"><h4><span class="n">${++n}</span>${title}</h4>${body}</div>`);
  st(`Open the project folder <code>${esc(L.project)}</code> in your coding tool`, both(
    `<ol><li>Have <a href="https://code.visualstudio.com/" target="_blank" rel="noopener">VS Code</a> with the <b>Codex</b> extension by OpenAI installed and signed in.</li>
     <li><b>File → Open Folder…</b>, create a new folder called <code>${esc(L.project)}</code> and open it (choose <b>Yes, I trust the authors</b> if asked).</li>
     <li>Open the Codex chat from the side bar. Every prompt on this page goes there.</li></ol>`,
    `<ol><li>Have the <a href="https://chatgpt.com/download" target="_blank" rel="noopener">ChatGPT desktop app</a> installed and signed in, and choose <b>Codex</b>.</li>
     <li>Create a new, empty folder called <code>${esc(L.project)}</code> and open it as a <b>local project</b> (or <b>Edit project → Add folder</b>), then start a <b>New chat</b>. Every prompt on this page goes there.</li></ol>`) +
    (L.first ? "" : `<div class="tip">Already set up in Lab ${esc(L.setup?.from || L.series_first.toUpperCase())}? Open the same folder and skip to <b>Part B</b>.</div>`));
  st("Set up the Python environment: one prompt does it all",
    `<p>Paste this prompt into the Codex chat${L.first ? "" : ` (it is Step 1 of Lab ${esc(L.setup?.from || "")})`}. Codex checks whether <b>uv</b> is installed and installs it if not, creates the project and its <code>.venv</code> Python environment with the packages, and sets VS Code up so its terminal always opens inside <code>.venv</code>. Approve each command Codex asks to run.</p>` +
    (setup ? parts(setup.parts) : "") +
    both(`<p class="tip">Then reopen the folder (<b>File → Open Recent</b>) and click <b>Allow</b> if VS Code asks about automatic tasks. The <b>Lab terminal (.venv)</b> opens by itself with <code>.venv</code> active, and new terminals (<b>Terminal → New Terminal</b>) use it too once the recommended Python extension is installed. Check with <code>which python</code> (Windows: <code>where python</code>): the path ends inside <code>.venv</code>.</p>`,
         `<p class="tip">With the Codex app you do not need a terminal of your own: press <b>Copy as a Codex request</b> on any command in Part B and Codex runs it inside <code>.venv</code>. Prefer your own? Open Terminal (Mac) or PowerShell (Windows) in the folder; <code>uv run</code> always uses the project's <code>.venv</code>.</p>`));
  st("Get your API key" + (fc || wiki ? "s" : ""),
    `<ul><li><b>OpenAI:</b> sign in at <a href="https://platform.openai.com/api-keys" target="_blank" rel="noopener">platform.openai.com/api-keys</a> → <b>Create new secret key</b> → copy it. It starts with <code>sk-</code> and is shown only once. The key needs credit: <a href="https://platform.openai.com/settings/organization/billing" target="_blank" rel="noopener">Billing</a>.</li>` +
    (fc ? `<li><b>Firecrawl</b> (web search, needed from Lab 1C): sign up for the free plan at <a href="https://www.firecrawl.dev/" target="_blank" rel="noopener">firecrawl.dev</a>: 1,000 credits every month, no credit card, about 500 searches. Copy the API key from your dashboard; it starts with <code>fc-</code>.</li>` : "") +
    (wiki ? `<li><b>WIKIPEDIA_CONTACT</b> is not a key: it is your email address. Wikipedia asks every program that calls it to say who is calling.</li>` : "") + `</ul>`);
  st("Put the keys in <code>.env</code>, never in the chat",
    `<div class="warn">Anything you type in the Codex chat leaves your computer. Your keys go only into the <code>.env</code> file, in an editor.</div>` +
    both(`<ol><li>In the <b>Explorer</b> side bar, click <code>.env</code>. Not there? Click <b>New File</b>, name it <code>.env</code> (with the dot).</li>
           <li>Make it hold these lines, then replace each placeholder with your own value. No spaces, no quotes.</li><li>Save: Ctrl+S (Cmd+S on a Mac).</li></ol>`,
         `<ol><li><b>Mac:</b> open the folder in Finder and press Cmd+Shift+. (full stop) to show hidden files. Right-click <code>.env</code> → <b>Open With → TextEdit</b>, then <b>Format → Make Plain Text</b>.</li>
           <li><b>Windows:</b> right-click <code>.env</code> → <b>Open with → Notepad</b>. No <code>.env</code> yet? In Notepad choose <b>Save as</b>, type <code>.env</code> as the name and set <b>Save as type</b> to <b>All files</b>.</li>
           <li>Make it hold these lines, replace each placeholder with your own value (no spaces, no quotes) and save.</li></ol>`) +
    block("env", tmpl));
  st("Check that Python can see your key",
    `<p>This prints only whether the key was found, never the key itself.</p>` + block("bash", keyCheck) +
    check("`OPENAI_API_KEY found`. If it says missing, the file is not saved, is not named exactly `.env`, or sits in another folder."));
  return `<details class="part"${L.first ? " open" : ""}><summary>Part A · Set up once: Python, the project and your API keys <small>${L.first ? "· start here" : `· done it in Lab ${esc(L.setup?.from || L.series_first.toUpperCase())}? skip to Part B`}</small></summary><div class="part-in">${S.join("")}</div></details>`;
}

function labPart(L) {
  const steps = L.steps.filter((s) => !(L.first && /set ?up/i.test(s.title)));
  const runNote = both(`<p class="tip">Prompts go into the <b>Codex chat</b>. Commands go into the <b>terminal</b> (Terminal → New Terminal). Codex may ask to run a command or edit a file: read what it wants to do, then approve.</p>`,
                       `<p class="tip">Prompts go into the <b>Codex chat</b>. Commands go into your <b>terminal</b> in the project folder, or press <b>Copy as a Codex request</b> and paste it into the chat: Codex runs the command and shows the output. Approve each action after reading it.</p>`);
  const body = steps.map((s, i) => `<div class="st"><h4><span class="n">${i + 1}</span>${inline(s.title)}</h4>${parts(s.parts)}</div>`).join("");
  return `<details class="part" open><summary>Part B · Do Lab ${esc(L.label)}, step by step <small>· one prompt at a time; match each checkpoint before you move on</small></summary><div class="part-in">${L.before ? md(L.before) : ""}${runNote}${body}</div></details>`;
}

function codePart(L) {
  if (L.demo) return `<details class="part"><summary>Part C · The code <small>· this demo lab is vibe-coded</small></summary><div class="part-in"><p>You build this lab from the prompts in Part B: that is the skill the Practical Performance asks for. Read every file Codex writes, because your trainer asks you to explain it. Stuck? Paste the error back into the chat and say what you expected; your trainer holds the finished files.</p></div></details>`;
  const files = L.files.map((f) => {
    const lang = f.name.endsWith(".py") ? "python" : "";
    const prompt = `Create the file ${f.name} in this project with exactly this content. Do not change it.\n\n\`\`\`${lang}\n${f.code}\`\`\``;
    return `<h5>${esc(f.name)}</h5>` + block("code", f.code, f.name, prompt);
  }).join("");
  return `<details class="part"><summary>Part C · The finished code, ready to copy <small>· ${L.files.map((f) => esc(f.name)).join(", ")}</small></summary><div class="part-in">
    <p>Try the prompts in Part B first: you learn more from reading what Codex writes. Short of time, or want to compare? Copy the finished code below; the same files are in the lab folder's <code>scripts/</code> folder.</p>
    ${both(`<ol><li><b>File → New File</b>, name it exactly as shown (for example <code>${esc(L.files[0]?.name || "")}</code>) and save it in the <code>${esc(L.project)}</code> folder.</li><li>Press <b>Copy</b>, paste into the file and save (Ctrl+S / Cmd+S).</li><li>Or press <b>Copy as a Codex prompt</b> and paste it into the Codex chat: Codex creates the file.</li></ol>`,
            `<ol><li>Press <b>Copy as a Codex prompt</b> and paste it into the Codex chat: Codex creates the file in your project.</li><li>Or press <b>Copy</b>, paste into a new plain-text file in the <code>${esc(L.project)}</code> folder and save it with the exact name shown.</li></ol>`)}
    ${files}<p>Then run it with the command in Part B.</p></div></details>`;
}

function troublePart(L) {
  const fc = L.env.some((l) => l.startsWith("FIRECRAWL"));
  const rows = [
    ["Codex could not install uv, or <code>uv: command not found</code>", "Install it yourself in a terminal, then open a new terminal: <code>curl -LsSf https://astral.sh/uv/install.sh | sh</code> (Mac or Linux) or <code>powershell -ExecutionPolicy ByPass -c \"irm https://astral.sh/uv/install.ps1 | iex\"</code> (Windows). Still missing? Use its full path: <code>~/.local/bin/uv</code> or <code>%USERPROFILE%\\.local\\bin\\uv.exe</code>."],
    ["<code>which python</code> does not point inside <code>.venv</code>", "Run the task by hand: <b>Terminal → Run Task… → Lab terminal (.venv)</b>. Or install the Python extension (by Microsoft) and pick the <code>.venv</code> interpreter (<b>Python: Select Interpreter</b>). <code>uv run</code> uses <code>.venv</code> either way."],
    ["<code>The api_key client option must be set</code> or <code>KeyError: 'OPENAI_API_KEY'</code>", "Python cannot see your key. Run the key check in Part A: <code>.env</code> must be saved, named exactly <code>.env</code>, and sit in the folder you run from."],
    ["<code>401 Incorrect API key provided</code>", "Copy the key again from platform.openai.com. No spaces, quotes or line breaks around it."],
    ["<code>429 insufficient_quota</code> or <code>rate limit</code>", "The key has no credit, or you hit a limit. Add credit under Billing, or wait a minute and try again."],
    ["<code>ModuleNotFoundError: No module named …</code>", "Run scripts with <code>uv run</code>, not <code>python</code>. If a package is missing, run the <code>uv add</code> line from Part A again."],
    ...(fc ? [["<code>KeyError: 'FIRECRAWL_API_KEY'</code> or a 401 from Firecrawl", "Add your Firecrawl key to <code>.env</code> and save."]] : []),
    ["<code>curl</code> fails in Windows PowerShell", "Skip the curl step in PowerShell and watch it in the simulation above, or use Git Bash."],
    ["Codex wrote something different from the checkpoint", "Paste the output into the chat and say what you expected, naming the file. Codex's code differs in detail from the reference; the behaviour should match."],
  ];
  return `<details class="part"><summary>Part D · If something goes wrong</summary><div class="part-in"><table class="ho-t"><tr><th>You see</th><th>Do this</th></tr>${rows.map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join("")}</table></div></details>`;
}

export async function mountHandsOn(el, id, opts = {}) {
  if (!el) return;
  const D = await handsOnData(), L = D.labs[String(id).toLowerCase()];
  if (!L) { el.innerHTML = ""; return; }
  injectCss();
  const tool = localStorage.getItem("ho-tool") || "vscode";
  const page = new URL(L.page, DOCS).href;
  el.innerHTML = `<details class="ho t-${tool}"${opts.open ? " open" : ""}><summary>${opts.num ? esc(opts.num) + " · " : ""}Step-by-step lab instructions: build Lab ${esc(L.label)} yourself<small>Set up Python and your API keys, then run every step in VS Code or the Codex app. Every prompt, command and file has a Copy button.</small></summary><div class="ho-body">
    <div class="ho-pick" role="group" aria-label="Your coding tool"><span>I am using:</span><button type="button" data-t="vscode" aria-pressed="${tool === "vscode"}">VS Code + the Codex extension</button><button type="button" data-t="app" aria-pressed="${tool === "app"}">Codex in the ChatGPT desktop app</button><a href="${page}" target="_blank" rel="noopener" style="margin-left:auto">Lab ${esc(L.label)} page and PDF ↗</a></div>
    ${setupPart(L)}${opts.steps === false ? "" : labPart(L)}${codePart(L)}${troublePart(L)}</div></details>`;
  const box = el.querySelector(".ho");
  el.querySelectorAll(".ho-pick button").forEach((b) => b.onclick = () => {
    localStorage.setItem("ho-tool", b.dataset.t); box.classList.remove("t-vscode", "t-app"); box.classList.add("t-" + b.dataset.t);
    el.querySelectorAll(".ho-pick button").forEach((x) => x.setAttribute("aria-pressed", x === b));
  });
  el.querySelectorAll("[data-copy]").forEach((b) => b.onclick = () => copyText(TEXT.get(b.dataset.copy), b));
}

// The full, runnable file behind a lab's code view (small labs), for a page's own Copy button.
export async function mainFile(id, prefer) {
  const L = (await handsOnData()).labs[String(id).toLowerCase()];
  if (!L || !L.files.length) return null;
  return L.files.find((f) => f.name === prefer) || L.files.find((f) => f.name.endsWith(".py") && !/^(web_)?tools(_1c)?\.py$/.test(f.name)) || L.files[0];
}

// Pages that only need the section: <div data-handson="1a"></div> and this module.
if (typeof document !== "undefined") for (const el of document.querySelectorAll("[data-handson]")) mountHandsOn(el, el.dataset.handson, { steps: el.dataset.steps !== "0", open: el.dataset.open === "1" });
