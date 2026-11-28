// Storefront grid + chat widget. The widget posts to /api/chat, which runs the agentic loop in agent.py.
const sessionId = localStorage.getItem("casaluma_session") || crypto.randomUUID();
localStorage.setItem("casaluma_session", sessionId);

// One simple line drawing per product, keyed by the first three letters of its SKU.
const ICONS = {
  LMP: '<path d="M32 14h36l10 26H22z"/><path d="M50 40v40M36 82h28"/>',
  SOF: '<path d="M14 46h72v24H14z"/><path d="M22 46V34h56v12M18 70v8M82 70v8"/>',
  CUR: '<path d="M16 18h68M24 18v62M76 18v62"/><path d="M24 18c8 20 8 42 0 62M76 18c-8 20-8 42 0 62"/>',
  BKS: '<path d="M26 14h48v68H26zM26 36h48M26 58h48"/>',
  TBL: '<path d="M12 40h76M20 40v38M80 40v38M30 40l-4-10M70 40l4-10"/>',
  RUG: '<path d="M18 26h64v48H18z"/><path d="M28 36h44v28H28zM18 26l-6-6M82 26l6-6M18 74l-6 6M82 74l6 6"/>',
  MAT: '<path d="M14 44h72v26H14z"/><path d="M14 52h72M22 44v-6h56v6"/>',
  CHR: '<path d="M30 30c0-10 40-10 40 0v24H30z"/><path d="M26 54h48M32 54l-4 26M68 54l4 26"/>'
};
const money = n => "$" + n.toLocaleString("en-SG", {minimumFractionDigits: 2});
fetch("/api/products").then(r => r.json()).then(items => {
  document.getElementById("grid").innerHTML = items.map(p => `
    <div class="card"><div class="pic" style="background:${p.colour}">
      <svg viewBox="0 0 100 100" width="96" height="96" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">${ICONS[p.sku.slice(0, 3)] || ""}</svg></div>
    <div class="body"><div class="cat">${p.category}</div><b>${p.name}</b><div class="price">${money(p.price)}</div></div></div>`).join("");
});

const chat = document.getElementById("chat"), fab = document.getElementById("chat-fab"), log = document.getElementById("log");
const openChat = e => { if (e) e.preventDefault(); chat.hidden = false; fab.hidden = true; document.getElementById("chat-input").focus(); };
["chat-fab", "open-chat-hero", "open-chat-nav"].forEach(id => document.getElementById(id).addEventListener("click", openChat));
document.getElementById("chat-close").onclick = () => { chat.hidden = true; fab.hidden = false; };

function add(cls, text) {
  const d = document.createElement("div"); d.className = cls; d.textContent = text; log.appendChild(d); log.scrollTop = log.scrollHeight; return d;
}

document.getElementById("chat-form").addEventListener("submit", async e => {
  e.preventDefault();
  const input = document.getElementById("chat-input"), text = input.value.trim();
  if (!text) return;
  input.value = ""; add("msg user", text);
  const wait = add("msg bot typing", "Luma is working through your case…");
  try {
    const r = await fetch("/api/chat", {method: "POST", headers: {"Content-Type": "application/json"},
                                        body: JSON.stringify({message: text, session_id: sessionId})});
    const data = await r.json(); wait.remove();
    if (data.calls && data.calls.length) {                 // show the agentic loop: one chip per tool call
      const steps = document.createElement("div"); steps.className = "steps";
      data.calls.forEach(c => {
        const s = document.createElement("span");
        s.className = "step" + (c.is_error || c.denied ? " err" : "");
        s.textContent = (c.is_error || c.denied ? "✕ " : "✓ ") + c.tool;
        steps.appendChild(s);
      });
      log.appendChild(steps);
    }
    add("msg bot", data.reply);
  } catch (err) { wait.remove(); add("msg bot", "Sorry, I couldn't reach the server. Is uvicorn running?"); }
});
