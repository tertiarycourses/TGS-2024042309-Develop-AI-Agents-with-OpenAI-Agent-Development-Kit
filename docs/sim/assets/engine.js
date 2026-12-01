// The engine behind every simulator lab on this site: a real agentic loop on the OpenAI Responses API.
// Runs in the browser (GitHub Pages) and in Node (tools/test_lab.mjs) with the same code.
// Every model call goes to gpt-6-luna with the learner's own API key. Nothing is pre-recorded.

export const MODEL = "gpt-6-luna";
export const API = "https://api.openai.com/v1/responses";
const PRICE = { in: 0.10 / 1e6, out: 0.50 / 1e6 };   // gpt-6-luna, US$ per token (Lab 1G README)

export function makeSession(apiKey, log, opts = {}) {
  const out = log || ((l) => console.log(l));
  const s = { apiKey, fcKey: opts.fcKey || "", usage: { input: 0, output: 0, calls: 0 }, stopped: false,
              phase: "",               // the current "== ..." phase: a lab with two cases runs them as phases
              trace: [],               // one entry per model call: { label, turn, calls, text, status, phase }
              requests: [],            // every request body sent to OpenAI, so the page can show each call as curl
              toolRequests: [],        // every HTTP request a tool sent (Firecrawl, Wikipedia), also shown as curl
              embed: opts.embed || null, // the embedding function (in the browser: all-MiniLM-L6-v2, assets/embed.js)
              step: () => {},          // the page lights the diagram box + code line that is running (awaited: it may hold so you see it)
              agent: () => {},         // the page hears each run: { event: "start" | "turn" | "tool" | "end", ... }
              show: () => {},          // the scenario board: show(stageId, text, state) with state "hot" | "done" | "good" | "bad"
              viz: () => {},           // the lab's own picture (tiles, map, ranking...): viz(kind, data)
              pause: async () => {} }; // between two cases the page waits for "Proceed"; in a terminal it carries straight on
  s.log = (t, kind) => { const h = String(t).replace(/^\n+/, ""); if (kind === "note" && h.startsWith("== ")) s.phase = h.slice(3); out(t, kind); };
  s.trace.push = (...xs) => { for (const x of xs) x.phase ??= s.phase; return Array.prototype.push.apply(s.trace, xs); };
  s.cost = () => s.usage.input * PRICE.in + s.usage.output * PRICE.out;
  return s;
}

// The same call as a terminal command: what fetch() sends is exactly this HTTPS POST.
// The key is never printed: the command reads it from $OPENAI_API_KEY in your terminal.
export function asCurl(body) {
  const json = JSON.stringify(body, null, 1).replace(/'/g, "'\\''");
  return `curl ${API} \\\n  -H "Authorization: Bearer $OPENAI_API_KEY" \\\n  -H "Content-Type: application/json" \\\n  -d '${json}'`;
}

// One Responses API call. Throws an Error with a readable message on any API error.
// s.apiKey is the key the learner saved in the sidebar (kept in this browser's localStorage).
// Never add temperature or top_p: gpt-6-luna rejects both with 400 "Unsupported parameter".
export async function callModel(s, body) {
  if (s.stopped) throw new Error("Stopped.");
  const sent = { model: MODEL, ...body };                  // model: "gpt-6-luna" on every call
  s.requests.push(sent);
  s.onRequest?.(sent);                                     // the page shows the request being sent
  const res = await fetch(API, {
    method: "POST",
    headers: {
      "Authorization": "Bearer " + s.apiKey,                 // YOUR API key, from the sidebar box
      "Content-Type": "application/json",
    },
    body: JSON.stringify(sent),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = data?.error?.message || res.statusText;
    if (res.status === 401) throw new Error("Your OpenAI API key was rejected (401). Check it in the OpenAI API key box.");
    if (res.status === 429) throw new Error(`OpenAI said 429: too many requests or no credit left on this key. Wait a minute and try again. (${msg})`);
    throw new Error(`The API refused the call (${res.status}): ${msg}`);
  }
  s.usage.input += data.usage?.input_tokens || 0;
  s.usage.output += data.usage?.output_tokens || 0;
  s.usage.calls += 1;
  s.onResponse?.(data);                                    // the page marks the call finished
  return data;                                             // { id, status, output: [...], usage, ... }
}

// The REST JSON has no output_text field (the Python SDK adds it for you): join the output_text parts of every message item.
export const outputText = (resp) => (resp?.output || []).filter((o) => o.type === "message")
  .flatMap((o) => o.content || []).filter((c) => c.type === "output_text").map((c) => c.text).join("");
// The control signal: does the output hold any function_call item?
export const functionCalls = (resp) => (resp?.output || []).filter((o) => o.type === "function_call");
// status "incomplete" with reason max_output_tokens: the reply was cut off (Claude's max_tokens).
export const cutOff = (resp) => resp?.status === "incomplete" ? (resp.incomplete_details?.reason || "incomplete") : "";

export const short = (v, n = 150) => {
  const t = (typeof v === "string" ? v : JSON.stringify(v)).replace(/\s+/g, " ");
  return t.length > n ? t.slice(0, n - 1) + "…" : t;
};
const parseArgs = (a) => { try { return JSON.parse(a || "{}"); } catch { return { _raw: a }; } };

// The browser version of Runner.run (Agents SDK): the agentic loop. Lab 1E writes it by hand in loop.py.
// tools: { name: { description, parameters, run(args, ctx) } }. run() may return a string or any JSON value.
// Returns { items, text, calls, turns, ended } where ended is "message" | "max_turns" | a cut-off reason.
export async function runAgent(s, o) {
  const tag = o.label ? `${o.label} ` : "";
  const toolDefs = Object.entries(o.tools || {}).map(([name, t]) => ({ type: "function", name, description: t.description, parameters: t.parameters }));
  const items = typeof o.input === "string" ? [{ role: "user", content: o.input }] : [...o.input];
  const calls = [];
  const maxTurns = o.maxTurns || 10;                       // Runner.run's default max_turns is 10
  let resp = null, turn = 0, ended = "max_turns";
  s.agent?.({ event: "start", label: o.label || "" });
  for (turn = 1; turn <= maxTurns; turn++) {
    s.log(`${tag}Turn ${turn}: POST /v1/responses · model ${MODEL} · ${items.length} item${items.length > 1 ? "s" : ""} in the list${turn > 1 ? " (tool results appended)" : ""}`, "turn");
    await s.step("call");
    resp = await callModel(s, {
      ...(o.instructions ? { instructions: o.instructions } : {}),
      ...(toolDefs.length ? { tools: toolDefs } : {}),
      input: items,
      ...(o.max_output_tokens ? { max_output_tokens: o.max_output_tokens } : {}),
    });
    items.push(...resp.output);                            // keep the model's whole turn
    const fcs = functionCalls(resp);
    const said = outputText(resp).trim();
    await s.step("check");
    const t = { label: o.label || "", turn, calls: fcs.map((c) => ({ name: c.name, args: parseArgs(c.arguments), call_id: c.call_id })),
                text: said, status: resp.status, cut: cutOff(resp), items: items.length, usage: resp.usage };
    s.trace.push(t);
    s.agent?.({ event: "turn", ...t });
    if (!fcs.length) {                                     // no function_call: this is the final answer
      ended = t.cut || "message";
      await s.step("stop");
      s.log(t.cut ? `  status: incomplete (${t.cut}) -> STOP: the reply was cut off` : `  no function_call in the output -> STOP: the model has finished`, "stop");
      break;
    }
    s.log(`  ${fcs.length} function_call${fcs.length > 1 ? "s" : ""} in the output -> CONTINUE: run ${fcs.length > 1 ? "them" : "it"}, append the result${fcs.length > 1 ? "s" : ""}, call the model again`, "stop");
    for (const [i, c] of fcs.entries()) {
      const args = t.calls[i].args;
      s.log(`  -> ${c.name}(${short(args, 120)})`, "call");
      await s.step("tool");
      const tool = o.tools?.[c.name];
      let out, isError = false;
      try { out = tool ? await tool.run(args, o.ctx) : { error: `No tool called ${c.name}` }; }
      catch (e) { out = { error: String(e.message || e) }; }
      isError = !!(out && typeof out === "object" && (out.is_error || out.error));
      const text = typeof out === "string" ? out : JSON.stringify(out);
      s.log(`  <- ${isError ? "!! error: " : "result: "}${short(text, 150)}`, isError ? "error" : "result");
      Object.assign(t.calls[i], { result: out, isError });
      calls.push({ name: c.name, args, result: out, isError, turn });
      s.agent?.({ event: "tool", label: o.label || "", name: c.name, input: args, result: out, isError });
      items.push({ type: "function_call_output", call_id: c.call_id, output: text });   // same call_id as the request
    }
    await s.step("append");
    if (turn === maxTurns) s.log(`  Turn cap of ${maxTurns} reached: the loop stops here (the Agents SDK raises MaxTurnsExceeded).`, "stop");
  }
  const text = outputText(resp);
  if (text.trim()) s.log(`${o.label ? tag + "answer" : "Reply"}: ${short(text, 600)}`, "reply");
  s.agent?.({ event: "end", label: o.label || "", turns: Math.min(turn, maxTurns), calls: calls.length, ended });
  return { items, text, calls, turns: Math.min(turn, maxTurns), ended, resp };
}

// ---- The two real tools of Labs 1C-1F, called straight from your browser --------------------------------

// web_search: Firecrawl's search API. Your Firecrawl key is optional here: without one, Firecrawl answers at a low rate limit.
export async function webSearch(s, query) {
  const url = "https://api.firecrawl.dev/v2/search";
  const body = { query, limit: 3 };
  s.toolRequests.push({ tool: "web_search", method: "POST", url, body, auth: !!s.fcKey });
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...(s.fcKey ? { "Authorization": "Bearer " + s.fcKey } : {}) },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`Firecrawl refused the search (${res.status}): ${data.error || res.statusText}${s.fcKey ? "" : ". Save a Firecrawl key in the sidebar to lift the rate limit."}`);
  const results = data.data?.web || [];
  return JSON.stringify(results.map((r) => ({ title: r.title, url: r.url, description: r.description })));
}

// wikipedia_summary: Wikipedia's page summary. A browser cannot set User-Agent, so it says who is calling in Api-User-Agent.
export async function wikipediaSummary(s, topic) {
  const url = "https://en.wikipedia.org/api/rest_v1/page/summary/" + encodeURIComponent(String(topic).replace(/ /g, "_"));
  s.toolRequests.push({ tool: "wikipedia_summary", method: "GET", url });
  const res = await fetch(url, { headers: { "Api-User-Agent": "CourseSimulator/1.0" } });
  const page = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`Wikipedia has no page for "${topic}" (${res.status})`);
  return JSON.stringify({ title: page.title, summary: page.extract });
}

// The tool schemas, word for word from tools.py: the model reads only these, never the code.
export const SEARCH_SCHEMA = {
  description: "Search the web for current information. Use it for news, prices and anything recent.",
  parameters: { type: "object", properties: { query: { type: "string", description: "What to search for." } }, required: ["query"] },
};
export const WIKIPEDIA_SCHEMA = {
  description: "Get the summary of one Wikipedia page. Use it for background facts about a person, place or thing.",
  parameters: { type: "object", properties: { topic: { type: "string", description: "The page title, for example Singapore." } }, required: ["topic"] },
};
export const webTools = (s) => ({
  web_search: { ...SEARCH_SCHEMA, run: ({ query }) => webSearch(s, query) },
  wikipedia_summary: { ...WIKIPEDIA_SCHEMA, run: ({ topic }) => wikipediaSummary(s, topic) },
});

// A tool request as curl, for the "every call" panel.
export function toolCurl(r) {
  if (r.method === "GET") return `curl "${r.url}" \\\n  -H "Api-User-Agent: CourseSimulator/1.0"`;
  return `curl ${r.url} \\\n  -H "Content-Type: application/json" \\${r.auth ? '\n  -H "Authorization: Bearer $FIRECRAWL_API_KEY" \\' : ""}\n  -d '${JSON.stringify(r.body).replace(/'/g, "'\\''")}'`;
}

// Checks shown under "Read your result": [{ label, pass }]
export const check = (label, pass) => ({ label, pass: !!pass });
export const called = (calls, name) => calls.filter((c) => c.name === name);
export const firstIndex = (calls, name) => calls.findIndex((c) => c.name === name);
