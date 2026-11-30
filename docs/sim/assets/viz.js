// Each lab's own picture, drawn live while it runs. A lab lists the pictures it wants in spec.viz:
//   viz: [{ kind: "json" | "chat" | "rag" | "cuts" | "rank" | "heat" | "policy", title, caption? }]
// and feeds them with s.viz(kind, data) from its run(). In a terminal (tools/test_lab.mjs) s.viz does nothing.

const esc = (t) => String(t ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const $ = (s, r) => r.querySelector(s);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Where each chunk sits on the meaning map. A drawing: the real space has 384 dimensions.
const MAP = [[150, 66], [196, 150], [286, 70], [336, 170], [96, 150], [70, 214], [368, 110], [250, 216]];
const heading = (t) => (t.match(/^[A-Z][A-Z ]{3,}$/m) || [""])[0].toLowerCase();

export function vizBox(v) {
  const inner = {
    json: `<div class="jsonpair"><div><div class="caption"><b>The request body you POST</b></div><pre class="code wrap" data-r="req">Press Simulate it live.</pre></div>
           <div><div class="caption"><b>The JSON that comes back</b> (highlighted: your answer and the token count)</div><pre class="code wrap" data-r="res">…</pre></div></div>`,
    chat: `<div class="chatlog" data-r="log"><div class="caption">The conversation appears here.</div></div>`,
    rag: `<div class="rag2"><div><div class="caption" data-r="doccap"><b>The document</b></div><div class="doc" data-r="doc">…</div></div>
          <div><div class="caption"><b>Meaning as a map</b> <span class="illus">(positions are illustrative: the real space has 384 dimensions; the distances on the tiles are real)</span></div><div data-r="map"></div></div></div>
          <div class="tiles" data-r="tiles"></div>`,
    cuts: `<div class="rag2"><div><div class="caption" data-r="lcap"><b>Fixed size: a cut every 300 characters</b></div><div class="doc" data-r="left">…</div><div class="caption" data-r="lres"></div></div>
           <div><div class="caption" data-r="rcap"><b>By structure: one chunk per section</b></div><div class="doc" data-r="right">…</div><div class="caption" data-r="rres"></div></div></div>`,
    rank: `<div class="rankhead"><span data-r="head">Vector search order</span><span>squared L2 distance</span></div><div class="rank" data-r="rows" style="height:40px"></div>`,
    heat: `<div data-r="heat" class="caption">The table fills in when you press Simulate it live.</div>`,
    policy: `<div class="tiles" data-r="tiles"><div class="caption">The 26 policy chunks appear here.</div></div>`,
  }[v.kind];
  return `<div class="box viz" id="viz-${v.kind}"><h4>${esc(v.title)}</h4>${inner}${v.caption ? `<div class="caption">${v.caption}</div>` : ""}</div>`;
}

export function vizLive(el, kind) {
  const R = (r) => $(`[data-r="${r}"]`, el);
  if (kind === "json") return (d) => {
    if (d.request) { R("req").textContent = JSON.stringify(d.request, null, 2); R("res").textContent = "…waiting for gpt-6-luna"; }
    if (d.response) {
      const txt = JSON.stringify(d.response, null, 2);
      R("res").innerHTML = esc(txt).replace(/(&quot;text&quot;: &quot;)(.*?)(&quot;)/, '$1<mark>$2</mark>$3')
        .replace(/(&quot;(input|output)_tokens&quot;: )(\d+)/g, '$1<mark>$3</mark>');
    }
  };
  if (kind === "chat") return (d) => {
    const log = R("log");
    if (d.reset) { log.innerHTML = d.note ? `<div class="caption">${esc(d.note)}</div>` : ""; return; }
    if (d.note) { log.insertAdjacentHTML("beforeend", `<div class="caption" style="text-align:center">${esc(d.note)}</div>`); }
    if (d.role) log.insertAdjacentHTML("beforeend", `<div class="bubble ${d.role === "user" ? "u" : "a"}">${esc(d.text)}${d.meta ? `<small>${esc(d.meta)}</small>` : ""}</div>`);
    log.scrollTop = log.scrollHeight;
  };
  if (kind === "rag") {
    let ids = [], docs = [];
    const drawMap = (hits = [], q) => {
      const pts = ids.slice(0, 8).map((id, i) => `<circle class="pt${hits.includes(id) ? " hit" : ""}" cx="${MAP[i][0]}" cy="${MAP[i][1]}" r="7"/><text x="${MAP[i][0] - 30}" y="${MAP[i][1] - 12}">${esc(id)}${heading(docs[i]) && !id.includes(heading(docs[i]).replace(/ /g, "-")) ? " " + esc(heading(docs[i]).split(" ")[0]) : ""}</text>`).join("");
      let qp = "";
      if (q && hits.length) {
        const w = hits.map((h) => ({ p: MAP[ids.indexOf(h.id ?? h)], w: 1 / Math.max(0.05, h.d || 1) }));
        const W = w.reduce((s, x) => s + x.w, 0);
        const cx = w.reduce((s, x) => s + x.p[0] * x.w, 0) / W + 8, cy = w.reduce((s, x) => s + x.p[1] * x.w, 0) / W + 6;
        qp = w.map((x) => `<line class="ray" x1="${cx}" y1="${cy}" x2="${x.p[0]}" y2="${x.p[1]}"/>`).join("") +
          `<g class="q"><circle cx="${cx}" cy="${cy}" r="9" fill="#C9603A"/><text x="${cx + 13}" y="${cy + 4}">your question</text></g>`;
      }
      R("map").innerHTML = `<svg class="mapsvg" viewBox="0 0 470 250" role="img" aria-label="The chunks as points on a map of meaning; the question lands near the closest ones">${pts}${qp}</svg>`;
    };
    return async (d) => {
      if (d.doc !== undefined) {
        R("doccap").innerHTML = `<b>${esc(d.name || "The document")}</b> · ${d.doc.length.toLocaleString()} characters`;
        if (d.cuts) {
          let html = "", last = 0;
          d.cuts.forEach((c, i) => { html += `<span class="seg" data-i="${i}">${esc(d.doc.slice(last, c))}</span>`; if (c < d.doc.length) html += `<span class="cut">✂ ${c}</span>`; last = c; });
          R("doc").innerHTML = html;
        } else R("doc").textContent = d.doc;
      }
      if (d.chunks) {
        ids = d.chunks.ids; docs = d.chunks.docs;
        R("tiles").innerHTML = ids.map((id, i) => `<div class="tile pending" data-id="${esc(id)}"><b>${esc(id)}</b>${esc(docs[i].replace(/\s+/g, " ").slice(0, 90))}…<span class="vec"></span></div>`).join("");
        drawMap();
        for (const t of el.querySelectorAll(".tile")) { t.classList.remove("pending"); await sleep(70); }
      }
      if (d.vectors) d.vectors.forEach((v, i) => { const t = el.querySelector(`.tile[data-id="${CSS.escape(ids[i])}"] .vec`); if (t) t.textContent = `[${v.slice(0, 3).map((x) => x.toFixed(2)).join(", ")}, … 384 numbers]`; });
      if (d.results) {
        el.querySelectorAll(".tile").forEach((t) => { t.classList.remove("hot", "win"); t.classList.add("dim"); t.querySelector(".dist")?.remove(); t.querySelector(".rk")?.remove(); });
        el.querySelectorAll(".doc .seg").forEach((s) => s.classList.remove("hit", "top"));
        d.results.forEach((r, k) => {
          const t = el.querySelector(`.tile[data-id="${CSS.escape(r.id)}"]`); if (!t) return;
          t.classList.remove("dim"); t.classList.add(k === 0 ? "win" : "hot");
          t.insertAdjacentHTML("beforeend", `<span class="dist">${r.distance.toFixed(2)}</span><span class="rk">#${k + 1}</span>`);
          const seg = el.querySelector(`.doc .seg[data-i="${ids.indexOf(r.id)}"]`); seg?.classList.add(k === 0 ? "top" : "hit");
        });
        drawMap(d.results.map((r) => ({ id: r.id, d: r.distance })), d.query);
        el.querySelectorAll(".mapsvg circle.pt").forEach((c, i) => c.classList.toggle("hit", d.results.some((r) => r.id === ids[i])));
      }
    };
  }
  if (kind === "cuts") return (d) => {
    const side = d.side === "left" ? "left" : "right";
    if (d.doc !== undefined) {
      let html = "", last = 0;
      d.cuts.forEach((c, i) => { html += `<span class="seg" data-i="${i}">${esc(d.doc.slice(last, c))}</span>`; if (c < d.doc.length) html += `<span class="cut ${side === "right" ? "good" : ""}">✂</span>`; last = c; });
      R(side).innerHTML = html; R(side === "left" ? "lcap" : "rcap").innerHTML = `<b>${esc(d.title)}</b> · ${d.cuts.length} chunks`;
    }
    if (d.hit !== undefined) {
      R(side).querySelectorAll(".seg").forEach((s) => s.classList.toggle("top", Number(s.dataset.i) === d.hit));
      R(side).querySelector(`.seg[data-i="${d.hit}"]`)?.scrollIntoView?.({ block: "nearest" });
      R(side === "left" ? "lres" : "rres").innerHTML = d.note || "";
    }
  };
  if (kind === "rank") {
    let rows = [];
    return async (d) => {
      const box = R("rows");
      if (d.rows) {
        rows = d.rows; box.style.height = rows.length * 66 + "px"; R("head").textContent = "Step 1 · vector search order";
        box.innerHTML = rows.map((r, i) => `<div class="row" data-k="${esc(r.id)}" style="top:${i * 66}px"><span class="n">${i + 1}</span><span class="d">${r.distance.toFixed(2)}</span><b>${esc(r.id)}</b>${esc(r.text.replace(/\s+/g, " ").replace(/^[A-Z ]+ /, "").slice(0, 120))}…</div>`).join("");
      }
      if (d.reading) box.querySelectorAll(".row").forEach((r) => r.classList.add("hot"));
      if (d.order) {
        R("head").textContent = "Step 2 · re-ranked by gpt-6-luna (it read the question with each passage)";
        box.querySelectorAll(".row").forEach((r) => r.classList.remove("hot"));
        await sleep(250);
        d.order.forEach((id, i) => { const r = box.querySelector(`.row[data-k="${CSS.escape(id)}"]`); if (!r) return; r.style.top = i * 66 + "px"; r.querySelector(".n").textContent = i + 1; r.classList.toggle("win", i === 0); });
        await sleep(1100);
        box.querySelectorAll(".row").forEach((r) => r.classList.toggle("fade", !r.classList.contains("win")));
      }
    };
  }
  if (kind === "heat") return (d) => {
    const shade = (v) => `background:rgba(47,111,109,${Math.max(0, Math.min(1, v)) * 0.85});color:${v > 0.55 ? "#fff" : "#21201C"}`;
    R("heat").innerHTML = `<table class="heat"><tr><th></th>${d.words.map((w) => `<th>${esc(w)}</th>`).join("")}</tr>${d.matrix.map((row, i) => `<tr><td>${esc(d.words[i])}</td>${row.map((v) => `<td style="${shade(v)}">${v.toFixed(2)}</td>`).join("")}</tr>`).join("")}</table>`;
  };
  if (kind === "policy") return async (d) => {
    const box = R("tiles");
    if (d.chunks) {
      box.innerHTML = d.chunks.map((c) => `<div class="tile pending" data-id="${esc(c.id)}"><b>${esc(c.section)}</b><span class="caption" style="font-size:.95em">${esc(c.source)}</span><br>${esc(c.text.slice(0, 70))}…</div>`).join("");
      for (const t of box.querySelectorAll(".tile")) { t.classList.remove("pending"); await sleep(30); }
    }
    if (d.results) {
      box.querySelectorAll(".tile").forEach((t) => { t.classList.remove("hot", "win"); t.classList.add("dim"); t.querySelector(".dist")?.remove(); });
      d.results.forEach((r, k) => { const t = box.querySelector(`.tile[data-id="${CSS.escape(r.source + "#" + r.section)}"]`); if (!t) return;
        t.classList.remove("dim"); t.classList.add(k === 0 ? "win" : "hot"); t.insertAdjacentHTML("beforeend", `<span class="dist">${r.score.toFixed(2)}</span>`); });
    }
  };
  return () => {};
}
