// Run one simulator lab from a terminal, with the same engine and lab code the site uses.
// Usage:  node docs/sim/tools/test_lab.mjs 1f [--case G1] [--mock] [--mock-tools]
//   reads OPENAI_API_KEY (and FIRECRAWL_API_KEY, optional) from the environment; never prints them.
//   --mock replays gpt-6-luna from tools/mocks.mjs (no API calls); --mock-tools also replays Firecrawl and Wikipedia.
//   RAG labs need an embedding model: set EMBED_MODULE to the path of @huggingface/transformers' Node build.
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const id = (args[0] || "1a").toLowerCase();
const flag = (f) => args.includes(f);
const opt = (f) => { const i = args.indexOf(f); return i > -1 ? args[i + 1] : undefined; };

const E = await import(pathToFileURL(resolve(here, "../assets/engine.js")));
const lab = (await import(pathToFileURL(resolve(here, `../sims/lab-${id.padStart(3, "0")}.js`)))).default;
if (flag("--mock")) { const m = await import(pathToFileURL(resolve(here, "mocks.mjs"))); m.installMock(globalThis, { tools: flag("--mock-tools"), delay: 0 }); }
if (lab.model !== false && !process.env.OPENAI_API_KEY && !flag("--mock")) { console.error("No OPENAI_API_KEY (or use --mock)."); process.exit(1); }

let embed = null;
if (process.env.EMBED_MODULE) {
  const { pipeline } = await import(pathToFileURL(process.env.EMBED_MODULE));
  const ex = await pipeline("feature-extraction", "Xenova/all-MiniLM-L6-v2", { dtype: "fp32" });
  const cache = new Map();
  embed = async (texts) => { const todo = texts.filter((t) => !cache.has(t)); if (todo.length) { const v = (await ex(todo, { pooling: "mean", normalize: true })).tolist(); todo.forEach((t, i) => cache.set(t, v[i])); } return texts.map((t) => cache.get(t)); };
}

const s = E.makeSession(process.env.OPENAI_API_KEY || "mock", (l) => console.log(l), { fcKey: process.env.FIRECRAWL_API_KEY || "", embed });
const presets = lab.ask?.presets || [];
const pick = presets.find((p) => p.key === opt("--case")) || presets[0];
s.question = opt("--q") || pick?.value || "";
s.case = opt("--q") ? "custom" : pick?.key || "";
const ids = new Set((lab.scene?.lanes || []).flatMap((ln) => ln.stages.map((st) => st.id)));
const bad = new Set();
s.show = (sid) => { if (!ids.has(sid)) bad.add(sid); };
s.pause = async (i = {}) => console.log(`\n== PAUSE · ${i.title}\n   ${i.outcome}\n`);

const t0 = Date.now();
const out = await lab.run(s, E);
console.log("\n== Calls");
for (const t of s.trace) console.log(`${t.phase ? `[${t.phase}] ` : ""}call ${t.turn}: ${t.calls?.length ? "function_call " + t.calls.map((c) => c.name).join(",") : t.cut ? "incomplete " + t.cut : "message"}`);
console.log("\n== Final\n" + (out.final || "").slice(0, 800));
console.log("\n== Checks");
for (const c of out.checks || []) console.log(`${c.pass ? "PASS" : "FAIL"}  ${c.label}`);
if (bad.size) console.log(`WARN  s.show() ids not in the scene: ${[...bad].join(", ")}`);
console.log(`\n${s.usage.calls} model calls · ${s.usage.input} in / ${s.usage.output} out tokens · about US$${s.cost().toFixed(4)} · ${((Date.now() - t0) / 1000).toFixed(1)} s`);
process.exit((out.checks || []).every((c) => c.pass) ? 0 : 2);
