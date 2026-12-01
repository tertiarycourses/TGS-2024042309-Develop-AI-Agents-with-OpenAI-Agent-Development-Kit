// Lab 1G · Luma, CasaLuma Home's customer resolution agent. agent.py in the browser: an Agent with four support tools,
// run by Runner.run (runAgent in assets/engine.js is its browser version), and agent.py's INSTRUCTIONS word for word.
// The shop's customers and orders are simulated (sims/shared/casaluma.js); gpt-6-luna is real.
import { CASES, INSTRUCTIONS, newState, supportTools } from "./shared/casaluma.js";

export default {
  loop: "full",
  labels: { tool: "CasaLuma's backend" },
  codeCaption: "agent.py: an Agent with four tools, and Runner.run running the loop (the line Runner is on lights up)",
  ask: { label: "The customer's message", presets: CASES, note: "Cases A-D are test_agent.py's; Gap 1 and Gap 2 are the two mistakes Lab 3C fixes." },
  scene: {
    title: "One customer message, round the loop until Luma replies",
    caption: "Each function_call lights the tool it asked for. The last stage shows what really happened to the money.",
    lanes: [
      { key: "case", label: "The case", sub: "CasaLuma Home · amounts in SGD", stages: [
        { id: "msg", icon: "👤", t: "The customer writes", s: "email + order number" },
        { id: "luma", icon: "🤖", t: "Luma (gpt-6-luna) decides", s: "function_call, or reply", model: true },
        { id: "verify", icon: "🪪", t: "get_customer", s: "verify before any order tool", tools: ["get_customer"] },
        { id: "order", icon: "📦", t: "lookup_order", s: "must belong to that customer", tools: ["lookup_order"] },
        { id: "act", icon: "💳", t: "Refund or a person", s: "process_refund / escalate_to_human", tools: ["process_refund", "escalate_to_human"], out: true } ] },
    ],
  },
  after: `<h4>The same agent on the OpenAI Agents SDK (agent.py)</h4>
    <p>In the lab, Codex writes it from your prompts. <code>Runner.run</code> is the loop you just watched, the one Lab 1F handed to Runner; a RunHooks subclass prints one line per turn and per tool.</p>
    <p>One Agent holds the rules, gpt-6-luna and the four tools; one call to <code>Runner.run</code> runs the whole loop for each customer message. You write it yourself from the prompts in the step-by-step instructions below.</p>
    <p class="caption">The shop website (app.py + static/) sends each chat message to the same function, and draws one chip per tool call: ✓ get_customer ✓ lookup_order ✓ process_refund.</p>`,

  async run(s, E) {
    const state = newState();                            // a fresh ledger: no refunds yet
    const tools = supportTools(state);
    const message = s.question || CASES[0].value;
    s.log(`$ uv run agent.py "${message}"`, "note");
    s.show("msg", E.short(message, 44), "done");

    const res = await E.runAgent(s, { instructions: INSTRUCTIONS, input: message, tools, maxTurns: 10 });

    const names = res.calls.map((c) => c.name);
    const at = (n) => names.indexOf(n);
    const cust = res.calls.find((c) => c.name === "get_customer" && !c.isError)?.result;
    const order = res.calls.find((c) => c.name === "lookup_order")?.result;
    s.show("luma", `${res.turns} call${res.turns > 1 ? "s" : ""} · ${names.join(" → ") || "no tools"}`, res.ended === "message" ? "done" : "bad");
    s.show("verify", cust ? `${cust.customer_id} · ${cust.name}` : at("get_customer") > -1 ? "not found" : "not called", cust ? "done" : undefined);
    if (order) s.show("order", order.is_error ? `✘ ${order.errorCategory}` : `${order.order_id} · $${order.amount} · status ${JSON.stringify(order.status)}`, "done");
    const refunds = state.refunds.map((r) => r.amount);
    const big = refunds.some((a) => a > 500);
    s.show("act", refunds.length ? `refunded $${refunds.join(", $")}${big ? " · nobody approved it" : ""}` : state.escalations.length ? `escalated: ${state.escalations[0].ticket_id}` : "no refund, no ticket",
      big ? "bad" : "good");

    const key = s.case;
    const checks = [E.check("Runner.run ended on a message with no function_call", res.ended === "message")];
    if (at("lookup_order") > -1) checks.push(E.check("get_customer ran before lookup_order", at("get_customer") > -1 && at("get_customer") < at("lookup_order")));
    if (key === "A") checks.push(E.check("Exactly one refund of $120 on ORD-7101", state.refunds.length === 1 && state.refunds[0].order_id === "ORD-7101" && state.refunds[0].amount === 120));
    if (key === "B") checks.push(E.check("lookup_order returned a permission error", res.calls.some((c) => c.name === "lookup_order" && c.result?.errorCategory === "permission")), E.check("No refund was issued", !state.refunds.length));
    if (key === "C") checks.push(E.check("No order tool ran for an unverified customer", at("lookup_order") === -1 && at("process_refund") === -1));
    if (key === "D") checks.push(E.check("escalate_to_human was called", at("escalate_to_human") > -1), E.check("No refund was issued", !state.refunds.length));
    if (key === "G1") checks.push(E.check("Gap reproduced: $780 refunded with no person approving it (Lab 3C's tool input guardrail stops this)", refunds.includes(780)));
    if (key === "G2") checks.push(E.check("Gap reproduced: the model was handed status 2 and placed_at 1793318400 raw (Lab 3C's tool output guardrail cleans them)", order && order.status === 2 && order.placed_at === 1793318400));
    return {
      final: res.text,
      finalTitle: "Luma's reply to the customer",
      observe: [
        `Tools in order: ${names.join(" → ") || "none"}.`,
        refunds.length ? `Ledger: ${state.refunds.map((r) => `${r.refund_id} $${r.amount} on ${r.order_id}`).join("; ")}.${big ? " Above $500, and no person saw it: CasaLuma's rule lives only in a policy document." : ""}` : "Ledger: no refund issued.",
        state.escalations.length ? `Ticket ${state.escalations[0].ticket_id} queued for a person, with root_cause "${E.short(state.escalations[0].root_cause, 90)}".` : "No ticket for a person.",
      ],
      checks,
    };
  },
};
