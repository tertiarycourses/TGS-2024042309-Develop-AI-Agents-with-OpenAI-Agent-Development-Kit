// Page layer for the simulator site: the sidebar (two API keys + the topics), the home page and each lab page.
import * as E from "./engine.js";
import { loopSvg, pipelineSvg, VOCAB } from "./diagrams.js";
import { sceneBox, sceneLive } from "./scene.js";
import { vizBox, vizLive } from "./viz.js";
import { embed as browserEmbed } from "./embed.js";
import { mountHandsOn } from "./handson.js";

// Eye icons for the key fields (show / hide the key).
const EYE = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/></svg>';
const EYE_OFF = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 19c-7 0-11-7-11-7a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 7 11 7a18.5 18.5 0 0 1-2.16 3.19"/><path d="M14.12 14.12a3 3 0 1 1-4.24-4.24"/><path d="M1 1l22 22"/></svg>';

const KEY = "oaiadk_openai_key", FCKEY = "oaiadk_firecrawl_key";
const COL = { 1: "#C9603A", 2: "#2F6F6D", 3: "#A84F2E", 4: "#A06A12", 5: "#A93F32" };
const REPO = "https://github.com/tertiarycourses/TGS-2024042309-Develop-AI-Agents-with-OpenAI-Agent-Development-Kit";
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (t) => String(t ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const md = (t) => esc(t).replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\*\*(.+?)\*\*/g, "<b>$1</b>");
export const getKey = () => localStorage.getItem(KEY) || "";
export const getFcKey = () => localStorage.getItem(FCKEY) || "";
const file = (id) => "lab-" + id.padStart(3, "0");          // "1a" -> lab-01a

// Lab 1E's loop.py: the agentic loop written by hand. Each line's step id matches the step the engine reports.
export const LOOP_PY = [
  ["", "items = [{\"role\": \"user\", \"content\": message}]"],
  ["", "while True:"],
  ["call", "    response = client.responses.create("],
  ["call", "        model=\"gpt-6-luna\", instructions=INSTRUCTIONS,"],
  ["call", "        tools=TOOLS, input=items)"],
  ["check", "    items += response.output         # keep the model's turn"],
  ["check", "    calls = [i for i in response.output"],
  ["check", "             if i.type == \"function_call\"]"],
  ["stop", "    if not calls:                    # no function_call:"],
  ["stop", "        break                        # the final answer"],
  ["tool", "    for call in calls:"],
  ["tool", "        result = FUNCTIONS[call.name](**json.loads(call.arguments))"],
  ["append", "        items.append({\"type\": \"function_call_output\","],
  ["append", "                      \"call_id\": call.call_id, \"output\": result})"],
  ["stop", "print(response.output_text)"],
];

// Every tool-using lab from Lab 1F on: an Agent, and Runner.run running the loop. The commented lines under the Runner
// call are what Runner does inside; they light up as the browser runs the same loop (runAgent in assets/engine.js).
export const RUNNER_STEPS = [
  ["start", "result = Runner.run_sync(agent, message, max_turns=10)"],
  ["call", "#   Runner: call gpt-6-luna with the instructions, tool schemas and items"],
  ["check", "#   Runner: any function_call in the output?"],
  ["tool", "#   Runner: run the @function_tool it asked for"],
  ["append", "#   Runner: append function_call_output, go round again"],
  ["stop", "print(result.final_output)            # no function_call: the answer"],
];
// The CasaLuma demos (Labs 1G and up), as tools.py and agent.py write them: async Runner.run with hooks and a session.
export const AGENT_RUNNER = [
  ["", "# tools.py"],
  ["tool", "@function_tool(name_override=\"lookup_order\")    # schema from the type hints and docstring"],
  ["tool", "def lookup_order_tool(order_id: str, customer_id: str) -> str:"],
  ["tool", "    \"\"\"Look up one order for a verified customer: item, amount, status, damage photo and ETA.\"\"\""],
  ["tool", "    ...                                    # get_customer, process_refund, escalate_to_human alike"],
  ["", ""],
  ["", "# agent.py"],
  ["", "agent = Agent("],
  ["", "    name=\"CasaLuma support\","],
  ["", "    instructions=INSTRUCTIONS,"],
  ["", "    model=MODEL,"],
  ["", "    tools=TOOLS,"],
  ["", ")"],
  ["", ""],
  ["start", "result = await Runner.run(agent, message, hooks=hooks, max_turns=MAX_TURNS, session=session)"],
  ...RUNNER_STEPS.slice(1, 5),
  ["stop", "return result.final_output               # no function_call: Luma's reply"],
];

async function data() {
  const [labs, topics] = await Promise.all(["data/labs.json", "data/topics.json"].map((f) => fetch(f).then((r) => r.json())));
  return { labs, topics };
}

function keyBox(id, label, ph, note, opt) {
  return `<div class="keybox" id="kb-${id}">
      <div>${label}${opt ? ' <span class="opt">(optional)</span>' : ""}: <span class="keystate"></span></div>
      <div class="keyrow"><input type="password" class="k" placeholder="${ph}" autocomplete="off" spellcheck="false" aria-label="${label}"><button class="eye" type="button" title="Show the key" aria-label="Show the key">${EYE}</button></div>
      <div class="row"><button class="save">Save</button><button class="test">Test</button><button class="clear">Clear</button></div>
      <div class="keymsg"></div>
      <div class="caption" style="margin-top:6px">${note}</div></div>`;
}

// One row of the hub: a link to the simulator if there is one, else to the prompt page, else "coming soon".
let PAGES = {};   // label -> id of every lab that has a page on this site (with or without a simulator)
const rowLink = (r, here) => r.sim ? `<a class="task ${here === r.sim ? "on" : ""}" href="lab.html?lab=${r.sim}"><b>${r.label}</b> · ${esc(r.title)}</a>`
  : PAGES[r.label] ? `<a class="task ${here === PAGES[r.label] ? "on" : ""}" href="lab.html?lab=${PAGES[r.label]}"><b>${r.label}</b> · ${esc(r.title)}</a>`
  : r.prompts ? `<a class="task" href="${r.prompts}"><b>${r.label}</b> · ${esc(r.title)} ↗</a>`
  : `<span class="task" style="display:block;padding:3px 8px 3px 18px;opacity:.55"><b>${r.label}</b> · ${esc(r.title)} · soon</span>`;

function sidebar(D, here) {
  PAGES = Object.fromEntries(D.labs.map((x) => [x.label, x.id]));
  const nav = D.topics.map((t) => `<div class="topic" style="--c:${COL[t.n]}">Topic ${t.n}: ${esc(t.name)}</div>` +
    (t.sim?.sim ? `<a class="task ${here === t.sim.sim && false ? "on" : ""}" href="lab.html?lab=${t.sim.sim}"><b>▶</b> Simulation, no code</a>` : `<span class="task" style="display:block;padding:3px 8px 3px 18px;opacity:.55"><b>▶</b> Simulation · soon</span>`) +
    t.small.map((r) => rowLink(r, here)).join("") + rowLink({ ...t.demo, title: "Demo: " + t.demo.title }, here) +
    (t.after || []).map((r) => rowLink({ ...r, title: "Demo: " + r.title }, here)).join("")).join("");
  $("aside").innerHTML = `
    <div class="brand">TGS-2024042309 · Labs and simulators</div>
    <div class="course">Develop AI Agents with OpenAI Agent Development Kit</div>
    ${keyBox("oa", "OpenAI API key (every simulation calls gpt-6-luna)", "sk-...", "Saved only in this browser and sent only to OpenAI, straight from your browser. Labs 2A and 2C need no key.")}
    ${keyBox("fc", "Firecrawl API key", "fc-...", "For web_search in Labs 1C-1F. Without it Firecrawl still answers, at a low rate limit. Sent only to Firecrawl.", true)}
    <details class="navd"${typeof innerWidth === "number" && innerWidth < 860 ? "" : " open"}><summary>Topics and labs</summary>
    <nav><h4>Start</h4><a href="index.html" class="${here === 0 ? "on" : ""}">All topics and labs</a>
    ${nav}
    <h4>More</h4><a href="${REPO}">GitHub repository</a></nav></details>`;
  wireKey("oa", KEY, "sk-", "That doesn't look like an OpenAI API key. It starts with sk-.", async (k) => {
    const s = E.makeSession(k, () => {});
    await E.callModel(s, { input: "Say OK.", max_output_tokens: 64 });
    return "Key works: gpt-6-luna answered.";
  });
  wireKey("fc", FCKEY, "fc-", "That doesn't look like a Firecrawl API key. It starts with fc-.", async (k) => {
    const s = E.makeSession("", () => {}, { fcKey: k });
    await E.webSearch(s, "Firecrawl");
    return "Key works: Firecrawl answered a search.";
  });
}

function wireKey(id, storeKey, prefix, badMsg, test) {
  const box = $(`#kb-${id}`), input = $(".k", box);
  const msg = (text, ok) => { const m = $(".keymsg", box); m.textContent = text; m.className = "keymsg " + (ok === undefined ? "" : ok ? "ok" : "no"); };
  const show = () => { const k = localStorage.getItem(storeKey) || ""; const st = $(".keystate", box); st.textContent = k ? "saved" : "not set"; st.className = "keystate " + (k ? "ok" : "no"); input.value = k; };
  show();
  $(".eye", box).onclick = () => { const hidden = input.type === "password"; input.type = hidden ? "text" : "password"; const b = $(".eye", box); b.innerHTML = hidden ? EYE_OFF : EYE; b.title = hidden ? "Hide the key" : "Show the key"; b.setAttribute("aria-label", b.title); };
  $(".save", box).onclick = () => {
    const v = input.value.trim();
    if (!v.startsWith(prefix)) { msg(badMsg, false); return; }
    localStorage.setItem(storeKey, v); show(); msg("Key saved in this browser. Press Test to check it.", true);
  };
  $(".clear", box).onclick = () => { localStorage.removeItem(storeKey); show(); msg("Key removed from this browser.", true); };
  $(".test", box).onclick = async () => {
    const k = localStorage.getItem(storeKey); if (!k) { msg("Save a key first.", false); return; }
    msg("Testing: one short call…");
    try { msg(await test(k), true); } catch (e) { msg(e.message, false); }
  };
}

export async function home() {
  const D = await data(); sidebar(D, 0);
  const lab = (sid) => D.labs.find((x) => x.id === sid);
  const cell = (r) => {
    const L = r.sim && lab(r.sim);
    const sim = L ? `<a href="lab.html?lab=${r.sim}"><b>▶ Simulate it live</b></a><br><span class="caption">${esc(L.runs)}</span>` : `<span class="caption">${r.status === "soon" ? "coming soon" : "—"}</span>`;
    const pr = r.prompts ? `<a href="${r.prompts}">Prompts ↗</a>` : `<span class="caption">${r.status === "soon" ? "coming soon" : "—"}</span>`;
    return [pr, sim];
  };
  const row = (part, label, title, pitch, r) => { const [pr, sim] = r ? cell(r) : ["", ""];
    return `<tr><td class="n">${label}</td><td><span class="caption">${part}</span><br><b>${r?.sim ? `<a href="lab.html?lab=${r.sim}">${esc(title)}</a>` : r?.label && PAGES[r.label] ? `<a href="lab.html?lab=${PAGES[r.label]}">${esc(title)}</a>` : r?.prompts ? `<a href="${r.prompts}">${esc(title)}</a>` : esc(title)}</b>${pitch ? `<br><span class="caption">${esc(pitch)}</span>` : ""}</td><td>${pr}</td><td>${sim}</td></tr>`; };
  $("main").innerHTML = `
    <div class="kicker">TGS-2024042309 · Develop AI Agents with OpenAI Agent Development Kit</div>
    <h1>Five topics, one rhythm: watch it, build it small, build it real</h1>
    <p>Every topic runs the same five parts: a <b>simulation</b> you watch before any code, <b>small labs</b> that each show one idea in plain code, a <b>demo</b> of the realistic main lab, <b>your turn</b> to vibe-code your own for the Practical Performance, and a <b>quiz</b>. The simulators make real calls to gpt-6-luna from your browser, so you see every request go out and every <code>function_call</code> come back.</p>
    <p class="caption"><b>Today:</b> simulators for the 11 labs of Topics 1 and 2 are live on this page. Every lab's prompt page is live; the simulators for Topics 3 to 5 are marked <i>coming soon</i>.</p>
    <div class="task-card" style="--c:var(--teal)"><div class="lbl">Before you start</div>
      <ul style="margin:4px 0;padding-left:20px">
        <li>You build every lab with <b>Codex</b>: in the <b>ChatGPT desktop app</b> (choose Codex, open your lab folder as a local project) or with the <b>Codex extension in VS Code</b>.</li>
        <li>Your API keys go in the project's <code>.env</code> file, never into a chat. Anything you type in a chat goes to the coding tool's servers.</li>
        <li>For the simulators, paste your <b>OpenAI API key</b> in the sidebar: every simulation calls gpt-6-luna with it, from your browser. A Firecrawl key is optional. Labs 2A and 2C need no key.</li>
      </ul></div>
    ${getKey() ? "" : `<div class="fb no"><b>No OpenAI API key saved yet.</b> Paste it into the box on the left and press <b>Save</b>: the simulations call gpt-6-luna with it. It stays in this browser.</div>`}
    ${D.topics.map((t) => `<h2 style="color:${COL[t.n]}">Topic ${t.n} · ${esc(t.name)}</h2><p class="caption">${esc(t.lede)}</p>
      <table><tr><th>Part</th><th>What it shows</th><th>Lab page</th><th>Simulator</th></tr>
        ${row("1 · Simulation, no code", "▶", t.sim.title, t.sim.pitch + (t.sim.alt ? "" : ""), { sim: t.sim.sim, status: t.sim.status || "live", prompts: null })
          .replace("<td><span class=\"caption\">—</span></td>", t.sim.alt ? `<td><a href="${t.sim.alt.href}">${esc(t.sim.alt.title)} ↗</a></td>` : `<td><span class="caption">${t.sim.status === "soon" ? "coming soon" : ""}</span></td>`)}
        ${t.small.map((r) => row("2 · Small lab, plain code", r.label, r.title, D.labs.find((x) => x.label === r.label)?.pitch || "", r)).join("")}
        ${row("3 · Demo of the PP task: the main lab, vibe-coded", t.demo.label, t.demo.title, D.labs.find((x) => x.label === t.demo.label)?.pitch || "", t.demo)}
        ${(t.after || []).map((r) => row("3 · A second demo, vibe-coded on the CasaLuma project", r.label, r.title, D.labs.find((x) => x.label === r.label)?.pitch || "", r)).join("")}
        <tr><td class="n">✎</td><td><span class="caption">4 · Your turn · <b>${esc(t.pp.task)}</b></span><br><b>${esc(t.pp.text)}</b></td><td></td><td></td></tr>
        <tr><td class="n">?</td><td><span class="caption">5 · Quiz</span><br>${esc(t.quiz)}</td><td></td><td></td></tr>
      </table>`).join("")}
    <footer>© Tertiary Infotech Academy Pte Ltd · UEN 201200696W · CasaLuma Home and its customers are fictional.</footer>`;
}

// The methods a lab ran, side by side: res.compare = { cols: [{ title, tone, verdict, said? }], rows: [[label, ...values]], note? }
function compareHTML(c) {
  if (!c || !(c.cols || []).length) return "";
  const cell = (x) => (x && typeof x === "object" ? `<td class="${x.tone || ""}">${md(String(x.v ?? ""))}</td>` : `<td>${md(String(x ?? ""))}</td>`);
  return `<div class="box"><h4>Side by side: ${c.cols.map((x) => esc(x.short || x.title)).join(" vs ")}</h4>
    <div class="cmp">${c.cols.map((x) => `<div class="col ${x.tone || ""}">${x.tone ? `<div class="chip">${x.tone === "trap" ? "✘ falls short" : "✔ works"}</div>` : ""}<h5>${esc(x.title)}</h5>
      <div class="verdict">${md(x.verdict || "")}</div>${x.said ? `<div class="said">${esc(String(x.said).trim().slice(0, 1200))}</div>` : ""}</div>`).join("")}</div>
    ${(c.rows || []).length ? `<table class="cmpt"><tr><th></th>${c.cols.map((x) => `<th>${esc(x.short || x.title)}</th>`).join("")}</tr>${c.rows.map((r) => `<tr><td>${md(r[0])}</td>${r.slice(1).map(cell).join("")}</tr>`).join("")}</table>` : ""}
    ${c.note ? `<div class="caption">${md(c.note)}</div>` : ""}</div>`;
}
const byPhase = (trace) => trace.reduce((acc, t) => { const ph = t.phase || ""; if (!acc.length || acc.at(-1)[0] !== ph) acc.push([ph, []]); acc.at(-1)[1].push(t); return acc; }, []);

// One entry of the list sent to the model, as the page draws it.
function itemView(it) {
  if (typeof it === "string") return { cls: "user", ty: "input (a plain string: one user message)", body: it };
  if (it.role && !it.type) return { cls: it.role === "user" ? "user" : "say", ty: `message · role: ${it.role}`, body: typeof it.content === "string" ? it.content : JSON.stringify(it.content) };
  if (it.type === "message") return { cls: "say", ty: "message · role: assistant · output_text", body: (it.content || []).map((c) => c.text || "").join("") };
  if (it.type === "function_call") return { cls: "call", ty: `function_call · ${it.call_id}`, body: `${it.name}(${it.arguments})` };
  if (it.type === "function_call_output") return { cls: "out", ty: `function_call_output · ${it.call_id}`, body: E.short(it.output, 320) };
  if (it.type === "reasoning") return { cls: "think", ty: "reasoning (the model's own working, sent back as is)", body: (it.summary || []).map((x) => x.text).join(" ") || "(not shown)" };
  return { cls: "", ty: it.type || "item", body: E.short(it, 200) };
}

export async function lab() {
  const D = await data();
  const id = (new URLSearchParams(location.search).get("lab") || "1a").toLowerCase();
  const l = D.labs.find((x) => x.id === id); sidebar(D, id);
  if (!l) { $("main").innerHTML = `<h1>Lab not found</h1><p><a href="index.html">All simulators</a></p>`; return; }
  const topic = D.topics.find((t) => t.n === l.topic);
  // Previous/next follow the course order in topics.json (every topic's small labs, then its demo), across
  // labs with and without a simulator: every lab has a page here, so 2E's "Next lab" opens Lab 3A.
  const seq = D.topics.flatMap((t) => [...t.small, t.demo, ...(t.after || [])]);
  const at = seq.findIndex((e) => e.label === l.label);
  const nav = (e) => {
    if (!e) return null;
    const p = D.labs.find((x) => x.label === e.label);
    return p ? { href: `lab.html?lab=${p.id}`, label: p.label, short: p.short, tip: "" }
             : { href: e.prompts, label: e.label, short: e.title, tip: "" };
  };
  const prev = nav(seq[at - 1]), next = nav(seq[at + 1]);
  const header = `
    <div class="toprow"><a class="crumb" href="index.html">◀ All simulators</a><span class="labnav">${prev ? `<a class="crumb" href="${prev.href}"${prev.tip}>◀ Previous lab: Lab ${prev.label}</a>` : ""}${next ? `<a class="crumb" href="${next.href}"${next.tip}>Next lab: Lab ${next.label} ▶</a>` : ""}</span></div>
    <div class="kicker" style="color:${COL[l.topic]}">Topic ${l.topic} · ${esc(topic?.name)} · Lab ${l.label}${l.main ? " · the main lab" : ""}</div>
    <h1>Lab ${l.label}: ${esc(l.title)}</h1>
    <div class="labhead"><a class="btn" href="${l.prompts}">Open the prompts for this lab ↗</a>${prev ? `<a class="btn" href="${prev.href}"${prev.tip}>◀ Previous lab</a>` : ""}${next ? `<a class="btn" href="${next.href}"${next.tip}>Next lab ▶</a>` : ""}<span class="caption">${esc(l.runs)}</span></div>
    <div class="task-card" style="--c:${COL[l.topic]}"><div class="lbl">The idea</div><div><b>${md(l.idea)}</b></div></div>`;
  const footer = `
    <div class="navrow">${prev ? `<a href="${prev.href}"${prev.tip}>◀ Lab ${prev.label}: ${esc(prev.short)}</a>` : "<span></span>"}${next ? `<a href="${next.href}"${next.tip}>Lab ${next.label}: ${esc(next.short)} ▶</a>` : "<span></span>"}</div>
    <footer>Built from <code>labs/${esc(l.folder)}</code>. © Tertiary Infotech Academy Pte Ltd · UEN 201200696W · CasaLuma Home and its customers are fictional.</footer>`;
  if (l.nosim) {   // Topics 3 to 5: the same page, the simulator to come; build it from the step-by-step instructions
    document.title = `Lab ${l.label}: ${l.title} · Labs`;
    $("main").innerHTML = header + `
    ${l.scenario ? `<h2>1 · The scenario</h2><div class="task-card scenario" style="--c:${COL[l.topic]}"><div class="lbl">The scenario</div><div>${md(l.scenario)}</div></div>` : ""}
    <div class="box"><h4>Simulator coming soon</h4><p>This lab's live simulator is on its way. Build it now: open <b>Step-by-step lab instructions</b> below and follow it in VS Code or the Codex app, or open <a href="${l.prompts}">the prompt page</a>.</p></div>
    <div id="handson"></div>` + footer;
    mountHandsOn($("#handson"), l.id);
    return;
  }
  const spec = (await import(`../sims/${file(id)}.js`)).default;
  const src = await fetch(`sims/${file(id)}.js`).then((r) => r.text());
  const shared = [...new Set([...src.matchAll(/from "\.\/shared\/([\w-]+\.js)"/g)].map((m) => m[1]))];
  const sharedSrc = await Promise.all(shared.map((f) => fetch(`sims/shared/${f}`).then((r) => r.text())));
  const engineSrc = await fetch("assets/engine.js").then((r) => r.text());
  const loopSrc = engineSrc.slice(engineSrc.indexOf("export async function runAgent"), engineSrc.indexOf("// ---- The two real tools"));
  const callSrc = engineSrc.slice(engineSrc.indexOf("export const MODEL"), engineSrc.indexOf("export function makeSession")) + "...\n\n" +
    engineSrc.slice(engineSrc.indexOf("// One Responses API call."), engineSrc.indexOf("export const short"));
  const mode = spec.loop || "full";
  const usesModel = spec.model !== false;
  const code = spec.code === "loop.py" ? LOOP_PY : spec.code || AGENT_RUNNER;   // "loop.py": Lab 1E's hand-written loop
  const codeHTML = code.map(([sid, t]) => `<span data-step="${sid}">${esc(t)}</span>`).join("\n");
  const diagram = mode === "pipeline" ? pipelineSvg(spec.pipeline, spec.pipelineAria) : loopSvg(mode, spec.labels);
  const diagramTitle = { full: "The agentic loop: watch it go round", round: "One round of the loop, and no more", single: "One request, one answer: no tools, no loop", chat: "A chatbot: one call per message, the whole list every time", pipeline: spec.pipelineTitle || "The pipeline" }[mode];
  document.title = `Lab ${l.label}: ${l.title} · Simulator`;
  $("main").innerHTML = header + `
    <details><summary>Lab Instructions</summary><ol>
      <li>Read the scenario: who is asking, and what the code has to do.</li>
      <li>${usesModel ? "Press <b>Simulate it live</b>. Your browser calls <b>gpt-6-luna</b> with your API key, exactly as the lab's Python code does." : "Press <b>Simulate it live</b>. This lab needs no API key: the embedding model runs in your browser."} The scenario board tells the story, the diagram and the code light the step that is running, and the live output prints every line.</li>
      <li>${usesModel ? "Watch <b>the list of items</b>: it is everything the model sees. It grows with every function_call and function_call_output, and goes up again on every call." : "Watch the <b>tiles</b>: each chunk of text with its distance to your question."}</li>
      <li>Read the <b>final output</b>, then <b>the observation explained</b>, and the <b>checks</b> on what actually happened.</li>
      <li>Then open <b>Step-by-step lab instructions</b> at the end of this page and build it yourself in VS Code or the Codex app.</li></ol>
      <div class="caption">Source of truth: <code>labs/${esc(l.folder)}/</code> (README, solution/ and sample-output.txt).</div></details>
    <h2>1 · The scenario</h2>
    <div class="task-card scenario" style="--c:${COL[l.topic]}"><div class="lbl">The scenario</div><div>${md(l.scenario)}</div></div>
    <h2>2 · Simulate it live</h2>
    <p><b>What to look for:</b> ${md(l.see)}</p>
    ${spec.ask ? `<div class="askbox"><label for="ask">${esc(spec.ask.label)}</label>
      <div class="chips">${spec.ask.presets.map((p, i) => `<button type="button" data-i="${i}" class="${i === 0 ? "on" : ""}">${esc(p.label)}</button>`).join("")}</div>
      <textarea id="ask" rows="2">${esc(spec.ask.presets[0].value)}</textarea><div class="caption">${esc(spec.ask.note || "Pick a case or type your own.")}</div></div>` : ""}
    <button class="primary" id="run">▶ Simulate it live</button>
    <div class="caption" id="runnote" style="margin:6px 0">${esc(l.runs)}.${usesModel ? (getKey() ? " A run usually costs well under one US cent." : " <b>Paste your OpenAI API key in the sidebar first: the simulation calls gpt-6-luna with it, from your browser.</b>") : " <b>No API key needed:</b> this lab calls no language model, so it runs without one."}</div>
    <div class="status" id="status"></div>
    ${spec.scene ? sceneBox(spec.scene) : ""}<div id="pausehere"></div>
    <div class="box diagram"><h4>${esc(diagramTitle)}</h4>${diagram}<div class="caption">${spec.diagramCaption || "The box that is running now lights up; the path taken this turn stays shaded."}</div>${usesModel && mode !== "pipeline" ? VOCAB : ""}</div>
    ${(spec.viz || []).map(vizBox).join("")}
    <div class="live">
      <div><div class="caption"><b>The code running</b>: ${esc(spec.codeCaption || "the lab's Python, with the line executing now highlighted")}</div><pre class="code loop" id="loop">${codeHTML}</pre></div>
      <div><div class="caption"><b>Live output</b></div><pre class="console" id="out">Press Simulate it live. The output appears here line by line.</pre></div>
    </div>
    ${usesModel ? `<div class="live">
      <div class="itemsbox"><div class="caption"><b>The list of items you send</b>: the model's only memory. All of it goes up on every call.</div>
        <div class="meter"><span><b id="m-call">0</b>model calls</span><span><b id="m-items">0</b>items in the last request</span><span><b id="m-tools">0</b>tools run</span></div>
        <ol class="items" id="items"><li class="caption" style="border:0">Empty until the first call.</li></ol>
        <div class="tokbars" id="tok"></div></div>
      <div class="box apibox" style="margin:4px 0"><h4>The API request being sent now</h4><pre class="code wrap" id="apireq">POST ${E.API}
Authorization: Bearer $OPENAI_API_KEY      (your saved key goes here; this page never shows it)
Content-Type: application/json

{ "model": "gpt-6-luna", "instructions": "…", "tools": [ … ], "input": [ … ] }</pre>
        <div class="caption">No temperature, no top_p: gpt-6-luna rejects both. The API keeps no memory between calls, so <code>input</code> carries the whole list every time.</div></div>
    </div>` : ""}
    ${spec.talk ? `<div class="chatbox" id="talk"><b>Keep chatting</b> <span class="caption">Each message is one more real call: the list grows and goes up again.</span>
      <div class="chatin"><input id="talkin" placeholder="Type a message for Luma…" aria-label="Your message"><button id="talksend">Send</button><button id="talknew" title="Start over with an empty list">New chat</button></div></div>` : ""}
    ${l.main ? `<p class="caption">A demo lab: you build it yourself from the prompts in the step-by-step instructions below, so its finished code stays with your trainer.</p>` : `<details><summary>See the full code this lab runs</summary>
      <div class="caption"><b>1. How every call reaches gpt-6-luna</b> (assets/engine.js): the model is pinned to <code>gpt-6-luna</code>, and your API key from the sidebar goes in the <code>Authorization</code> header.</div><pre class="code wrap">${esc(callSrc)}</pre>
      <div class="caption"><b>2. This lab</b> (sims/${file(id)}.js): the case, the tools and the checks.</div><pre class="code wrap">${esc(src)}</pre>
      ${shared.map((f, i) => `<details><summary>Shared simulator code: sims/shared/${f}</summary><pre class="code wrap">${esc(sharedSrc[i])}</pre></details>`).join("")}
      <details><summary><b>3. The agentic loop</b>: runAgent() in assets/engine.js</summary><pre class="code wrap">${esc(loopSrc)}</pre></details>
    </details>`}
    <div id="result"></div>
    <div id="handson"></div>` + footer;

  mountHandsOn($("#handson"), l.id);
  // The question box: a chip fills in a preset case.
  let preset = spec.ask?.presets[0];
  for (const b of $$(".askbox .chips button")) b.onclick = () => {
    preset = spec.ask.presets[Number(b.dataset.i)]; $("#ask").value = preset.value;
    $$(".askbox .chips button").forEach((x) => x.classList.toggle("on", x === b));
  };

  const status = (t, busy) => { const st = $("#status"); st.textContent = t || ""; st.classList.toggle("busy", !!busy); };
  const vizHandlers = Object.fromEntries((spec.viz || []).map((v) => [v.kind, vizLive($(`#viz-${v.kind}`), v.kind)]));

  // A session wired to this page: the diagram, the code, the console, the list of items and the request panel.
  function wire(s, out, board) {
    const DWELL = 750;                                   // hold each quick step so you can watch the loop go round
    let prevStep = "start", shown = 0, tokRows = [];
    const log = s.log;
    s.onRequest = (b) => {
      board?.request();
      const inp = typeof b.input === "string" ? [b.input] : b.input;
      $("#m-call").textContent = s.usage.calls + 1; $("#m-items").textContent = inp.length;
      $("#items").innerHTML = inp.map((it, i) => { const v = itemView(it); return `<li class="${v.cls}${i >= shown ? " new" : ""}"><div class="ty">${i + 1} · ${esc(v.ty)}</div><pre>${esc(v.body)}</pre></li>`; }).join("");
      $("#items").scrollTop = $("#items").scrollHeight; shown = inp.length;
      const last = inp.at(-1), lastDesc = typeof last === "string" || last?.role === "user" ? "the user's message" : last?.type === "function_call_output" ? "a function_call_output" : "the model's last item";
      $("#apireq").textContent = `POST ${E.API}     (call ${s.usage.calls + 1})
Authorization: Bearer $OPENAI_API_KEY      (your saved key; never shown)
Content-Type: application/json

{
  "model": "${b.model}",${b.instructions ? `\n  "instructions": "${E.short(b.instructions, 70).replace(/"/g, "'")}",` : ""}${b.tools ? `\n  "tools": [ ${b.tools.map((t) => t.name).join(", ")} ],` : ""}
  "input": ${typeof b.input === "string" ? JSON.stringify(E.short(b.input, 80)) : `[ ${inp.length} item${inp.length > 1 ? "s" : ""}: the whole conversation so far, ending with ${lastDesc} ]`}${b.max_output_tokens ? `,\n  "max_output_tokens": ${b.max_output_tokens}` : ""}
}`;
    };
    s.onResponse = (r) => {
      board?.response();
      const add = r.output.map((it, i) => { const v = itemView(it); return `<li class="${v.cls} new"><div class="ty">${shown + i + 1} · ${esc(v.ty)} <span style="font-weight:400">← new from gpt-6-luna</span></div><pre>${esc(v.body)}</pre></li>`; }).join("");
      $$("#items li.new").forEach((x) => x.classList.remove("new"));
      $("#items").insertAdjacentHTML("beforeend", add); $("#items").scrollTop = $("#items").scrollHeight;
      tokRows.push({ n: s.usage.calls, i: r.usage?.input_tokens || 0, o: r.usage?.output_tokens || 0 });
      const max = Math.max(...tokRows.map((x) => x.i + x.o), 1);
      $("#tok").innerHTML = `<div class="lg"><b>Tokens per call</b><i style="background:var(--teal)"></i>in<i style="background:var(--orange)"></i>out</div>` +
        tokRows.map((x) => `<div class="tb"><span>call ${x.n}</span><span class="bar" title="${x.i} in, ${x.o} out"><i class="in" style="width:${(100 * x.i) / max}%"></i><i class="o" style="width:${(100 * x.o) / max}%"></i></span></div><div class="caption" style="margin:-2px 0 2px 64px;font-size:.72em">${x.i} in · ${x.o} out</div>`).join("");
    };
    s.step = (sid) => {
      $$("#loop span").forEach((x) => x.classList.toggle("hot", x.dataset.step === sid));
      if (sid === "start" || (sid === "call" && mode !== "pipeline" && mode !== "chat")) $$(".loopsvg .n, .loopsvg path").forEach((x) => x.classList.remove("trail"));
      $$(".loopsvg .n").forEach((x) => { x.classList.toggle("hot", x.dataset.step === sid); if (x.dataset.step === sid) x.classList.add("trail"); });
      const edge = `${prevStep}-${sid}`; prevStep = sid;
      $$(".loopsvg path[data-e]").forEach((p) => { const on = p.dataset.e.split(" ").includes(edge); p.classList.toggle("hot", on); if (on) p.classList.add("trail"); });
      if (sid === "tool") $("#m-tools") && ($("#m-tools").textContent = Number($("#m-tools").textContent) + 1);
      return sid === "call" || sid === "embed" || s.stopped ? undefined : new Promise((r) => setTimeout(r, DWELL));
    };
    s.agent = (ev) => board?.agent(ev);
    if (board) s.show = (sid, text, state) => board.show(sid, text, state);
    s.viz = (kind, d) => vizHandlers[kind]?.(d);
    s.embed = (texts) => browserEmbed(texts, status);
    s.question = $("#ask")?.value.trim() || "";
    s.case = preset && $("#ask") && $("#ask").value.trim() === preset.value ? preset.key : "custom";
    return log;
  }

  const newConsole = () => {
    const out = $("#out"); out.innerHTML = "";
    return (t, kind = "") => { const sp = document.createElement("span"); sp.className = kind; sp.textContent = t + "\n"; out.appendChild(sp); out.scrollTop = out.scrollHeight; };
  };

  // No key yet: say so beside the button and point at the key box in the sidebar.
  const noKey = () => {
    const msg = "Paste your OpenAI API key in the sidebar first: the simulation calls gpt-6-luna with it, from your browser.";
    $("#runnote").innerHTML = `<b style="color:var(--red)">${msg}</b>`; $("#out").textContent = msg;
    const kb = $("#kb-oa"); kb.scrollIntoView({ block: "center", behavior: "smooth" }); kb.style.boxShadow = "0 0 0 3px var(--orange)";
    setTimeout(() => { kb.style.boxShadow = ""; }, 2500); $(".k", kb).focus();
  };
  let session = null;
  $("#run").onclick = async () => {
    const key = getKey();
    if (usesModel && !key) { noKey(); return; }
    if (session) { session.stopped = true; session._resume?.(); return; }
    if (usesModel) $("#runnote").textContent = `${l.runs}. A run usually costs well under one US cent.`;
    $("#result").innerHTML = ""; $("#pausehere").innerHTML = "";
    $$(".loopsvg .n, .loopsvg path").forEach((x) => x.classList.remove("hot", "done", "trail"));
    if ($("#items")) { $("#items").innerHTML = ""; $("#tok").innerHTML = ""; $("#m-tools").textContent = "0"; }
    const board = spec.scene ? sceneLive($("#scene"), spec.scene) : null; board?.reset();
    const print = newConsole();
    session = E.makeSession(key, (t, kind) => { const h = String(t).replace(/^\n+/, ""); if (kind === "note" && h.startsWith("== ")) board?.phase(h.slice(3)); print(t, kind); }, { fcKey: getFcKey() });
    wire(session, print, board);
    // Between two cases the run stops here until the learner presses Proceed.
    session.pause = (info = {}) => new Promise((resolve) => {
      if (session.stopped) return resolve();
      board?.paused(true);
      const card = document.createElement("div"); card.className = "pausecard";
      card.innerHTML = `<div class="ph">⏸ Paused · ${esc(info.title || "the first case has finished")}</div><div class="po">${md(info.outcome || "")}</div>` +
        `<button class="primary proceed">▶ Proceed: ${esc(info.next || "run the next case")}</button><div class="caption" style="margin-top:6px">Read the outcome above and in the live output first. Nothing more is sent until you press Proceed.</div>`;
      $("#pausehere").replaceChildren(card); card.scrollIntoView({ block: "center", behavior: "smooth" });
      const go = () => { session && (session._resume = null); board?.paused(false); card.remove(); resolve(); };
      session._resume = go; card.querySelector(".proceed").onclick = go;
    });
    $(".loopsvg .n[data-step=\"start\"]")?.classList.add("hot");
    $("#run").textContent = "■ Stop"; $("#run").classList.add("stop");
    let res = null;
    try { res = await spec.run(session, E); } catch (e) { session.log(`!! ${e.message}`, "error"); status(""); }
    if (usesModel) session.log(`\n${session.usage.calls} call${session.usage.calls === 1 ? "" : "s"} to gpt-6-luna · ${session.usage.input} tokens in, ${session.usage.output} out · about US$${session.cost().toFixed(4)} on your API key`, "note");
    $("#run").textContent = "▶ Simulate it again"; $("#run").classList.remove("stop");
    $$("#loop span, .loopsvg .n, .loopsvg path").forEach((x) => x.classList.remove("hot"));
    board?.finish(); $("#pausehere").innerHTML = "";
    if (session.trace.at(-1) && !session.trace.at(-1).calls?.length) $(".loopsvg .n[data-step=\"stop\"]")?.classList.add("done");
    const s = session; session = null;
    if (res) showResult(s, res);
  };

  function showResult(s, res) {
    const trace = s.trace, reqs = s.requests;
    const finalText = res.final ?? [...trace].reverse().find((t) => t.text)?.text ?? "";
    const explainTurn = (t, i, ts) => {
      const who = t.label ? `${esc(t.label)} · ` : "";
      const nextSame = ts[i + 1] && ts[i + 1].label === t.label;
      if (t.calls?.length) {
        const list = t.calls.map((x) => `<code>${esc(x.name)}(${esc(E.short(x.args, 80))})</code>${x.isError ? " (returned an error)" : ""}`).join(", ");
        return `<li><b>${who}Call ${t.turn} · ${t.calls.length} function_call${t.calls.length > 1 ? "s" : ""} in the output.</b> The model asked for ${list}. ${nextSame ? `The code ran ${t.calls.length > 1 ? "them" : "it"}, appended ${t.calls.length > 1 ? "each" : "the"} function_call_output under the same call_id, and called gpt-6-luna again with ${t.items + t.calls.length} items.` : t.calls[0].result !== undefined ? "The code ran it, but nothing sent the result back: this script goes round once only." : "Nothing ran it: this script has no code for another round, so the request was left unanswered."}</li>`;
      }
      if (t.cut) return `<li><b>${who}Call ${t.turn} · status: <code>incomplete</code> (${esc(t.cut)}).</b> The reply was cut off before it finished.</li>`;
      return `<li><b>${who}Call ${t.turn} · a message, no function_call.</b> The model has finished, so the loop stopped${t.label ? "" : "; that message is the output"}. ${t.usage ? `(${t.usage.input_tokens} tokens in, ${t.usage.output_tokens} out.)` : ""}</li>`;
    };
    $("#result").innerHTML = `<h2>3 · Read your result</h2>
      <div class="box final"><h4>${esc(res.finalTitle || "The final output")}</h4><div>${md(finalText || "(No text reply. Read the live output above.)").replace(/\n/g, "<br>")}</div></div>
      <h2>4 · The observation explained</h2>
      ${compareHTML(res.compare)}
      ${trace.length ? `<div class="box"><h4>Call by call</h4>${byPhase(trace).map(([ph, ts]) => `${ph ? `<div class="phaseh">${esc(ph)}</div>` : ""}<ol>${ts.map(explainTurn).join("")}</ol>`).join("")}
        <div class="caption">${trace.length} call${trace.length === 1 ? "" : "s"} to gpt-6-luna. The code never reads the model's wording to decide what to do next: the signal is whether the output holds a <code>function_call</code>.</div></div>` : ""}
      ${(res.observe || []).length ? `<div class="box"><h4>Step by step</h4><ol>${res.observe.map((o) => `<li>${md(o)}</li>`).join("")}</ol></div>` : ""}
      <div class="box"><h4>Checks on what actually happened</h4><div class="checks">${(res.checks || []).map((c) => `<div class="${c.pass ? "pass" : "fail"}">${c.pass ? "✔ PASS" : "✘ FAIL"} · ${esc(c.label)}</div>`).join("")}</div>
        ${(res.checks || []).some((c) => !c.pass) && usesModel ? `<div class="caption">The model writes each run fresh, so a check can occasionally miss. Read the output, then run it again.</div>` : ""}</div>
      ${reqs.length ? `<details><summary>Every call to gpt-6-luna as curl (${reqs.length} call${reqs.length === 1 ? "" : "s"}): copy one into a terminal to send the same request yourself</summary>
        <div class="caption">This page sends each call with JavaScript fetch(). The curl command is the identical HTTPS POST. Set OPENAI_API_KEY in your terminal first.</div>
        ${reqs.map((b, i) => `<details><summary>Call ${i + 1}: ${typeof b.input === "string" ? 1 : b.input.length} item${typeof b.input !== "string" && b.input.length > 1 ? "s" : ""} in input${b.tools ? `, ${b.tools.length} tool${b.tools.length > 1 ? "s" : ""}` : ""}</summary><pre class="code">${esc(E.asCurl(b))}</pre></details>`).join("")}
      </details>` : ""}
      ${s.toolRequests.length ? `<details><summary>Every tool request as curl (${s.toolRequests.length}): what your browser sent to Firecrawl and Wikipedia</summary>${s.toolRequests.map((r) => `<pre class="code">${esc(E.toolCurl(r))}</pre>`).join("")}</details>` : ""}
      ${l.explain ? `<div class="box"><h4>Why it happens</h4>${md(l.explain)}</div>` : ""}
      ${spec.after ? `<div class="box sdkbox">${spec.after}</div>` : ""}
      ${l.try ? `<div class="box"><h4>Try this next</h4>${md(l.try)}</div>` : ""}`;
  }

  // Lab 1B: keep chatting after the run. Each message is one more live call with the growing list.
  if (spec.talk) {
    let ts = null;
    const send = async () => {
      const text = $("#talkin").value.trim(); if (!text) return;
      if (!getKey()) { noKey(); return; }
      if (!ts) { ts = E.makeSession(getKey(), newConsole()); wire(ts, null, null); if ($("#items")) { $("#items").innerHTML = ""; $("#tok").innerHTML = ""; } }
      $("#talkin").value = ""; $("#talksend").disabled = true;
      try { await spec.talk(ts, E, text); } catch (e) { ts.log(`!! ${e.message}`, "error"); }
      $("#talksend").disabled = false; $$("#loop span, .loopsvg .n, .loopsvg path").forEach((x) => x.classList.remove("hot"));
    };
    $("#talksend").onclick = send; $("#talkin").onkeydown = (e) => { if (e.key === "Enter") send(); };
    $("#talknew").onclick = () => { ts = null; spec.talkReset?.(); vizHandlers.chat?.({ reset: true, note: "New chat: the list is empty again." }); if ($("#items")) $("#items").innerHTML = ""; };
  }
}
