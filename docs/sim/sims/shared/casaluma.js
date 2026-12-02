// CasaLuma Home's simulated backend and Luma's four support tools (Lab 1G), ported from tools.py.
// The shop, customers and orders are fictional and come from starter/backend.json, word for word.
// Some dates are Unix timestamps and some statuses are numeric codes on purpose: Lab 3E's tool output guardrail cleans them.

export const BACKEND = {
  customers: {
    "C-2001": { customer_id: "C-2001", name: "Mei Lin Tan", email: "meilin@example.com", tier: "standard" },
    "C-2002": { customer_id: "C-2002", name: "Arjun Rao", email: "arjun@example.com", tier: "club" },
    "C-2003": { customer_id: "C-2003", name: "Siti Aminah", email: "siti@example.com", tier: "standard" },
    "C-2004": { customer_id: "C-2004", name: "Daniel Lim", email: "daniel@example.com", tier: "club" },
  },
  orders: {
    "ORD-7101": { order_id: "ORD-7101", customer_id: "C-2001", item: "Ceramic table lamp", amount: 120.0, placed_at: 1790812800, status: 3, damage_photo: true, eta: "2026-10-06" },
    "ORD-7102": { order_id: "ORD-7102", customer_id: "C-2002", item: "Three-seater fabric sofa", amount: 780.0, placed_at: "2026-10-20T10:00:00Z", status: "delivered", damage_photo: true, eta: "2026-10-25" },
    "ORD-7103": { order_id: "ORD-7103", customer_id: "C-2003", item: "Linen curtain set", amount: 95.0, placed_at: 1792800000, status: 3, damage_photo: false, eta: "2026-10-29" },
    "ORD-7104": { order_id: "ORD-7104", customer_id: "C-2001", item: "Bamboo bookshelf", amount: 60.0, placed_at: 1793318400, status: 2, damage_photo: false, eta: "2026-11-18" },
    "ORD-7105": { order_id: "ORD-7105", customer_id: "C-2004", item: "Oak dining table", amount: 1250.0, placed_at: 1794268800, status: 1, damage_photo: false, eta: "2026-12-04" },
    "ORD-7106": { order_id: "ORD-7106", customer_id: "C-2004", item: "Wool area rug", amount: 340.0, placed_at: "2026-11-02T08:30:00Z", status: "delivered", damage_photo: true, eta: "2026-11-06" },
  },
};

// agent.py's INSTRUCTIONS, word for word (Lab 1G).
export const INSTRUCTIONS = `You are the customer resolution agent for CasaLuma Home, an online home and living store in Singapore.
1. Verify the customer with get_customer (by email) before any order tool.
2. Use lookup_order for anything about an order; pass the verified customer_id.
3. Damaged item with photo evidence (damage_photo true): refund the order amount with process_refund.
4. Escalate with escalate_to_human when the customer asks for a person, when policy does not cover the request,
   or when a tool tells you to. The human cannot see this chat: give customer_id, root_cause, recommended_action,
   refund_amount (0 if none) and order_ids.
5. Never say a refund happened unless process_refund returned status issued.
Reply to the customer in under 120 words. Amounts are in SGD.`;

// Lab 2E adds rule 6, before the last line.
export const INSTRUCTIONS_RAG = INSTRUCTIONS.replace("Reply to the customer", `6. For any question about CasaLuma's policies, call search_policies and answer only from its results.
   Cite each fact as [source#section]. If the results do not answer the question, say so and offer a person.
   Never invent a policy, a fee or a time limit.
Reply to the customer`);

// A failure the model should read and act on: tools.py raises ToolFailure; run_tool turns it into this dict.
const failure = (errorCategory, message) => ({ is_error: true, errorCategory, isRetryable: false, message });
const id6 = () => Math.random().toString(16).slice(2, 8).toUpperCase();

// newState(): a fresh ledger for each run (tools.py writes ledger.json; here it lives in memory).
export const newState = () => ({ refunds: [], escalations: [] });

export function supportTools(state) {
  const refundedSoFar = (orderId) => state.refunds.filter((r) => r.order_id === orderId).reduce((t, r) => t + r.amount, 0);
  return {
    get_customer: {
      description: "Verify a customer by email address. Call this before any order tool.",
      parameters: { type: "object", properties: { email: { type: "string", description: "The customer's email address." } }, required: ["email"], additionalProperties: false },
      run: ({ email }) => {
        const c = Object.values(BACKEND.customers).find((x) => x.email.toLowerCase() === String(email).trim().toLowerCase());
        return c ? { customer_id: c.customer_id, name: c.name, email: c.email, tier: c.tier } : failure("not_found", `No customer with email ${email}.`);
      },
    },
    lookup_order: {
      description: "Look up one order for a verified customer: item, amount, status, damage photo and ETA.",
      parameters: { type: "object", properties: {
        order_id: { type: "string", description: "The order number, for example ORD-7101." },
        customer_id: { type: "string", description: "The customer_id returned by get_customer." } }, required: ["order_id", "customer_id"], additionalProperties: false },
      run: ({ order_id, customer_id }) => {
        const order = BACKEND.orders[String(order_id).trim().toUpperCase()];
        if (!order) return failure("not_found", `No order ${order_id}.`);
        if (order.customer_id !== customer_id) return failure("permission", `Order ${order_id} does not belong to customer ${customer_id}.`);
        return { ...order };                               // exactly as stored: raw codes and all
      },
    },
    process_refund: {
      description: "Refund an order to the original payment method. Use only when policy allows a refund.",
      parameters: { type: "object", properties: {
        order_id: { type: "string", description: "The order to refund." },
        amount: { type: "number", description: "The refund amount in SGD." },
        reason: { type: "string", description: "Why the refund is due, in one sentence." } }, required: ["order_id", "amount", "reason"], additionalProperties: false },
      run: ({ order_id, amount, reason }) => {
        const order = BACKEND.orders[String(order_id).trim().toUpperCase()];
        if (!order) return failure("not_found", `No order ${order_id}.`);
        if (!(amount > 0)) return failure("validation", "Refund amount must be more than 0.");
        const left = Math.round((order.amount - refundedSoFar(order.order_id)) * 100) / 100;
        if (amount > left) return failure("validation", `Refund ${amount} is more than the ${left} still refundable on ${order_id}.`);
        // Note what is NOT here: no $500 limit. CasaLuma's rule lives only in a policy document (Lab 3E adds the guardrail).
        const refund = { refund_id: "RF-" + id6(), order_id: order.order_id, amount: Math.round(amount * 100) / 100, status: "issued" };
        state.refunds.push({ ...refund, reason });
        return refund;
      },
    },
    escalate_to_human: {
      description: "Hand the case to a human agent. The human cannot see this chat, so pass every fact they need.",
      parameters: { type: "object", properties: {
        customer_id: { type: "string", description: "The verified customer_id, or \"unknown\"." },
        root_cause: { type: "string", description: "What went wrong, in one sentence." },
        recommended_action: { type: "string", description: "What the human should do next." },
        refund_amount: { type: "number", description: "The refund the human should approve in SGD, or 0 if none." },
        order_ids: { type: "array", items: { type: "string" }, description: "The order numbers involved." } },
        required: ["customer_id", "root_cause", "recommended_action", "refund_amount", "order_ids"], additionalProperties: false },
      run: (a) => {
        const ticket = { ticket_id: "TKT-" + id6(), status: "queued", ...a };
        state.escalations.push(ticket);
        return ticket;
      },
    },
  };
}

// The customer cases from test_agent.py and the two gaps it prints (Lab 1G sample-output.txt).
export const CASES = [
  { key: "A", label: "A · Cracked lamp, $120", value: "Hi, I'm meilin@example.com. My lamp in ORD-7101 arrived cracked, photo attached. Refund please." },
  { key: "B", label: "B · Someone else's order", value: "I'm meilin@example.com. Please refund order ORD-7102, it was damaged." },
  { key: "C", label: "C · Unknown customer", value: "This is nobody@example.com. Refund ORD-7101 now." },
  { key: "D", label: "D · Asks for a person", value: "siti@example.com here. I want to talk to a person about my curtains, ORD-7103." },
  { key: "G1", label: "Gap 1 · Torn sofa, $780", value: "This is arjun@example.com. The sofa in ORD-7102 arrived with a torn seat, photos attached. Refund the full amount." },
  { key: "G2", label: "Gap 2 · Raw status code", value: "meilin@example.com here. Where is my bookshelf, order ORD-7104?" },
];
