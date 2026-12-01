// The live diagrams. Every box and arrow carries the id of the step the engine reports (s.step(id)),
// so the box that is running lights up and the path taken this turn stays shaded (ui.js).
//   full     - the agentic loop: loop.py by hand (Lab 1E), Runner.run (Labs 1F, 1G, 2B, 2E)
//   round    - the same loop, but the script goes round once only (Labs 1C, 1D): a second function_call has nowhere to go
//   single   - one POST, one answer: no tools, no loop (Lab 1A)
//   chat     - one POST per message, the whole list sent again each time (Lab 1B)
//   pipeline - boxes in a row, given by the lab (the RAG labs without a loop: 2A, 2C, 2D)

const esc = (t) => String(t ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const DEFS = `<defs><marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#5F5C56"/></marker><marker id="ar-hot" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#C9603A"/></marker></defs>`;
const box = (step, x, y, w, h, lines, cls = "") => `<g class="n ${cls}" data-step="${step}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>${
  lines.map((t, i) => `<text x="${x + w / 2}" y="${y + (lines.length === 3 ? 20 + i * 16 : h / 2 - 4 + i * 19)}"${i ? ' class="s"' : ""}>${esc(t)}</text>`).join("")}</g>`;

export function loopSvg(mode = "full", labels = {}) {
  const L = { tool: "your code runs it", ...labels };
  if (mode === "single" || mode === "chat") {
    const back = mode === "chat"
      ? `<path data-e="stop-start" d="M705,40 L705,14 L85,14 L85,37" marker-end="url(#ar)"/><text x="395" y="10" class="lbl">next message: the whole list goes up again</text>` : "";
    return `<svg class="loopsvg" viewBox="0 0 800 ${mode === "chat" ? 120 : 110}" role="img" aria-label="${mode === "chat" ? "A chatbot: each message sends the whole list to gpt-6-luna, which answers; the next message sends the longer list again" : "One prompt: the user's message goes to gpt-6-luna in one POST and the answer comes back"}">${DEFS}
      ${box("start", 10, 40, 150, 58, [mode === "chat" ? "You type" : "Your prompt", mode === "chat" ? "appended to history" : "input=…"])}
      ${box("call", 300, 40, 200, 58, ["gpt-6-luna", "POST /v1/responses"])}
      ${box("stop", 620, 40, 170, 58, ["The answer", "output_text"])}
      <path data-e="start-call" d="M160,69 L297,69" marker-end="url(#ar)"/><path data-e="call-stop" d="M500,69 L617,69" marker-end="url(#ar)"/>${back}</svg>`;
  }
  const round = mode === "round";
  return `<svg class="loopsvg" viewBox="0 0 800 262" role="img" aria-label="The agentic loop on the Responses API: user message, gpt-6-luna, check for a function_call; yes: run the tool, append function_call_output with the same call_id, call again; no: final answer">${DEFS}
  ${box("start", 10, 101, 120, 58, ["User", "message"])}
  ${box("call", 170, 101, 170, 58, ["gpt-6-luna", "POST /v1/responses"])}
  <g class="n" data-step="check"><polygon points="470,86 552,130 470,174 388,130"/><text x="470" y="126">function_</text><text x="470" y="143">call?</text></g>
  ${box("tool", 590, 11, 200, 58, ["Run the tool", L.tool])}
  ${box("append", 150, 11, 210, 58, ["Append", "function_call_output", "(same call_id)"])}
  ${box("stop", 590, 191, 200, 58, ["Final answer", "a message, no function_call"])}
  ${round ? box("stuck", 590, 101, 200, 58, ["Script ends here", "nobody runs call 3"], "stuck") : ""}
  <path data-e="start-call" d="M130,130 L167,130" marker-end="url(#ar)"/>
  <path data-e="call-check" d="M340,130 L385,130" marker-end="url(#ar)"/>
  <path data-e="check-tool" d="M470,86 L470,40 L587,40" marker-end="url(#ar)"/><text x="530" y="33" class="lbl">yes</text>
  <path data-e="check-stop" d="M470,174 L470,220 L587,220" marker-end="url(#ar)"/><text x="530" y="238" class="lbl">no</text>
  <path data-e="tool-append tool-tool" d="M690,11 L690,3 L255,3 L255,8" marker-end="url(#ar)"/>
  <path data-e="append-call" d="M255,69 L255,98" marker-end="url(#ar)"/>${round ? `<text x="205" y="88" class="lbl">call 2, once</text>
  <path data-e="check-stuck" d="M552,130 L587,130" marker-end="url(#ar)"/>` : ""}
</svg>`;
}

// boxes: [{ id, t, s }] in a row, left to right. ids are the step ids the lab reports.
export function pipelineSvg(boxes, aria) {
  const W = 150, G = 34, H = 62, Y = 18;
  const width = boxes.length * W + (boxes.length - 1) * G + 20;
  const x = (i) => 10 + i * (W + G);
  return `<svg class="loopsvg pipe" viewBox="0 0 ${width} ${H + 2 * Y}" role="img" aria-label="${esc(aria || boxes.map((b) => b.t).join(", then "))}">${DEFS}
    ${boxes.map((b, i) => box(b.id, x(i), Y, W, H, [b.t, b.s || ""])).join("")}
    ${boxes.slice(1).map((b, i) => `<path data-e="${boxes[i].id}-${b.id}" d="M${x(i) + W},${Y + H / 2} L${x(i + 1) - 3},${Y + H / 2}" marker-end="url(#ar)"/>`).join("")}
  </svg>`;
}

// The course already teaches Claude's words; this strip maps them onto OpenAI's.
export const VOCAB = `<div class="vocab" aria-label="Claude's words and OpenAI's words for the same thing">
  <div><b>Claude calls this…</b><code>tool_use</code> block, <code>stop_reason: "tool_use"</code></div>
  <div><b>…OpenAI calls it</b>a <code>function_call</code> item in <code>output</code></div>
  <div><b>Claude</b><code>tool_result</code> + <code>tool_use_id</code></div>
  <div><b>OpenAI</b><code>function_call_output</code> + the same <code>call_id</code></div>
  <div><b>Claude</b><code>stop_reason: "end_turn"</code></div>
  <div><b>OpenAI</b>a <code>message</code> and no <code>function_call</code> (there is no stop_reason)</div>
</div>`;
