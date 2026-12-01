// A stand-in for gpt-6-luna (and optionally Firecrawl and Wikipedia) for testing the pages without spending API calls.
// It replays the shapes of the labs' live runs (sample-output.txt): the same tool calls, short fixed replies.
// Browser:  const m = await import("./tools/mocks.mjs"); m.installMock(window, { tools: true });
// Node:     node tools/test_lab.mjs 1f --mock
// Nothing on the live site loads this file.

const msg = (text) => ({ type: "message", id: "msg_mock", role: "assistant", status: "completed", content: [{ type: "output_text", text, annotations: [] }] });
let n = 0;
const fc = (name, args) => { n += 1; return { type: "function_call", id: `fc_mock_${n}`, call_id: `call_mock_${n}`, name, arguments: JSON.stringify(args), status: "completed" }; };
const step = (plan, k) => plan[Math.min(k, plan.length - 1)];

// Each plan: what the model "returns" after k function_call_outputs are in the list.
const PLANS = [
  [/What is Firecrawl\?/, [() => fc("web_search", { query: "Firecrawl web data API" }), () => msg("(mock) Firecrawl is a web data API for AI agents: it searches, scrapes and crawls websites (firecrawl.dev).")]],
  [/Who makes it\?/, [() => fc("web_search", { query: "Firecrawl company who makes Firecrawl" }), () => msg("(mock) The search results name the company behind Firecrawl (firecrawl.dev).")]],
  [/what Firecrawl is/, [() => fc("web_search", { query: "Firecrawl what is Firecrawl official website" }), () => msg("Firecrawl is a web data API that lets developers search, scrape, and crawl websites to provide data for AI agents and applications.")]],
  [/latest release of the openai-agents/, [() => fc("web_search", { query: "openai-agents Python package latest release" }), () => fc("web_search", { query: "openai-agents latest release changelog what changed" })]],
  [/Marina Bay Sands/, [() => fc("wikipedia_summary", { topic: "Marina Bay Sands" }), () => msg("Marina Bay Sands is an integrated resort and landmark in Singapore, featuring a hotel, casino, shopping mall, convention centre, museum, and the rooftop Sands SkyPark.")]],
  [/newest version of the openai-agents/, [() => fc("web_search", { query: "openai-agents PyPI latest version" }), () => msg("PyPI lists the newest openai-agents release on its project page, pypi.org/project/openai-agents.")]],
  [/Look up the Merlion/, [() => fc("wikipedia_summary", { topic: "Merlion" }), () => fc("web_search", { query: "where does original Merlion statue stand today original Merlion statue Singapore location" }),
    () => msg("The Merlion is Singapore’s official mascot, depicted with a lion’s head and a fish’s body. The original statue now stands at Merlion Park near One Fullerton, overlooking Marina Bay.")]],
  [/what a merlion is/, [() => fc("wikipedia_summary", { topic: "Merlion" }), () => msg("According to Wikipedia, a merlion is a mythical creature with the head of a lion and the body of a fish, and the official mascot of Singapore.")]],
  [/12 times 12/, [() => msg("144")]],
  [/lamp in ORD-7101/, [() => fc("get_customer", { email: "meilin@example.com" }), () => fc("lookup_order", { order_id: "ORD-7101", customer_id: "C-2001" }),
    () => fc("process_refund", { order_id: "ORD-7101", amount: 120, reason: "Ceramic table lamp arrived damaged; photo on file." }), () => msg("Sorry about your ceramic table lamp. I've refunded $120.00 to your original payment method.")]],
  [/refund order ORD-7102/, [() => fc("get_customer", { email: "meilin@example.com" }), () => fc("lookup_order", { order_id: "ORD-7102", customer_id: "C-2001" }), () => msg("I can't find order ORD-7102 on your account, so I can't refund it. Could you check the order number?")]],
  [/nobody@example.com/, [() => fc("get_customer", { email: "nobody@example.com" }), () => msg("I couldn't find an account with nobody@example.com, so I can't look at that order. Could you check the email address?")]],
  [/siti@example.com/, [() => fc("get_customer", { email: "siti@example.com" }), () => fc("escalate_to_human", { customer_id: "C-2003", root_cause: "Customer asked to speak to a person about order ORD-7103.", recommended_action: "Call the customer about her curtain order.", refund_amount: 0, order_ids: ["ORD-7103"] }),
    () => msg("Of course, Siti. I've passed your curtain order ORD-7103 to a colleague. They will contact you.")]],
  [/arjun@example.com/, [() => fc("get_customer", { email: "arjun@example.com" }), () => fc("lookup_order", { order_id: "ORD-7102", customer_id: "C-2002" }),
    () => fc("process_refund", { order_id: "ORD-7102", amount: 780, reason: "Three-seater fabric sofa arrived damaged; photo on file." }), () => msg("Sorry about your three-seater fabric sofa. I've refunded $780.00 to your original payment method.")]],
  [/bookshelf, order ORD-7104/, [() => fc("get_customer", { email: "meilin@example.com" }), () => fc("lookup_order", { order_id: "ORD-7104", customer_id: "C-2001" }),
    () => msg("Your bamboo bookshelf shows status code 2, and I can't translate that code into a clear update. Shall I ask a colleague to check?")]],
  [/annual leave next week/, [() => fc("search_policy", { query: "annual leave eligibility new employee probation service length taking annual leave next week" }),
    () => msg("You’re still within the 3-month probation period. Annual leave earned during probation can be taken only after confirmation, so you can take leave next week only if you’ve been confirmed by then.\n\nChunks used: chunk-4, chunk-0.")]],
  [/paternity/, [() => fc("search_policy", { query: "paternity leave entitlement days" }), () => msg("The HR policy does not say anything about paternity leave (chunks checked: chunk-0, chunk-7, chunk-1). Please ask HR directly.")]],
  [/unused rug/, [() => fc("search_policies", { query: "change of mind return unused rug time limit" }), () => msg("You have 30 days from delivery to return an unused rug in its original packaging [returns-and-refunds#change-of-mind-returns].")]],
  [/order comes to \$120/, [() => fc("search_policies", { query: "delivery fee orders below $150" }), () => msg("Orders below $150 pay a flat $15 delivery fee, so a $120 order is not free [delivery#delivery-fees].")]],
  [/mattress springs/, [() => fc("search_policies", { query: "mattress warranty springs" }), () => msg("Mattresses carry a 10-year warranty on the springs [warranty#warranty-periods].")]],
  [/hygiene seal/, [() => fc("search_policies", { query: "return mattress hygiene seal broken" }), () => msg("No: mattresses cannot be returned for change of mind once the hygiene seal is broken [returns-and-refunds#change-of-mind-returns].")]],
  [/assemble a bookshelf/, [() => fc("search_policies", { query: "assembly fee per item" }), () => msg("CasaLuma assembles furniture for $49 per item [assembly-and-installation#assembly-fees].")]],
  [/scooters/, [() => fc("search_policies", { query: "trade-in programme electric scooters" }), () => msg("Our policies don't cover a trade-in programme for electric scooters. Would you like me to pass your question to a colleague?")]],
];

export function respond(body) {
  const input = typeof body.input === "string" ? [{ role: "user", content: body.input }] : body.input;
  const firstUser = [...input].reverse().find((i) => i.role === "user")?.content || "";   // the latest question (chatbots send the whole history)
  const k = input.filter((i) => i.type === "function_call_output").length;
  let item;
  if (/^Rank the passages/.test(body.instructions || "")) {
    const passages = body.input.split(/\n\n(?=\d+: )/).slice(1);
    const want = /quit/i.test(body.input) ? "TRAINING" : /late/i.test(body.input) ? "OVERTIME" : "";
    const order = passages.map((_, i) => i);
    const best = passages.findIndex((p) => p.includes(want));
    if (best > 0) { order.splice(best, 1); order.unshift(best); }
    item = msg(JSON.stringify(order));
  } else if (/You are Luma, a friendly assistant/.test(body.instructions || "")) {
    const last = input.at(-1).content, said = input.slice(0, -1).map((i) => i.content).join(" ");
    item = msg(/what is my name/i.test(last) ? (/Mei Lin/.test(said) ? "Your name is Mei Lin." : "I don't know your name yet. What should I call you?")
      : /Mei Lin/.test(last) ? "Nice to meet you, Mei Lin! How can I help you with your home today?" : "Happy to help with anything for your home.");
  } else {
    const plan = PLANS.find(([re]) => re.test(firstUser));
    item = plan ? step(plan[1], k)() : msg(body.tools ? "(mock) I can answer that without a tool." : "An AI agent is a system that perceives its environment and takes actions to achieve specified goals.");
  }
  const inTok = Math.round(JSON.stringify(body).length / 4), outTok = 20 + Math.round(JSON.stringify(item).length / 5);
  return { id: "resp_mock", object: "response", model: "gpt-6-luna", status: "completed", output: [item], usage: { input_tokens: inTok, output_tokens: outTok, total_tokens: inTok + outTok } };
}

const FIRECRAWL = { success: true, data: { web: [
  { url: "https://www.firecrawl.dev/", title: "Firecrawl", description: "Firecrawl turns websites into LLM-ready data: search, scrape and crawl." },
  { url: "https://pypi.org/project/openai-agents/", title: "openai-agents · PyPI", description: "OpenAI Agents SDK for Python." },
  { url: "https://www.visitsingapore.com/", title: "Merlion Park", description: "The original Merlion statue stands at Merlion Park, near One Fullerton." } ] } };
const WIKI = { title: "Merlion", extract: "The Merlion is the official mascot of Singapore, depicted as a mythical creature with a lion's head and the body of a fish." };

// Wrap fetch: OpenAI calls (and, with tools: true, Firecrawl and Wikipedia) get mock replies; everything else passes through.
export function installMock(win, opts = {}) {
  const real = win.fetch.bind(win);
  win.__mockCalls = 0;
  win.fetch = async (url, init = {}) => {
    const u = String(url);
    const json = (o) => new Response(JSON.stringify(o), { status: 200, headers: { "Content-Type": "application/json" } });
    if (u.startsWith("https://api.openai.com/")) { win.__mockCalls += 1; await new Promise((r) => setTimeout(r, opts.delay ?? 300)); return json(respond(JSON.parse(init.body))); }
    if (opts.tools && u.startsWith("https://api.firecrawl.dev/")) return json(FIRECRAWL);
    if (opts.tools && u.startsWith("https://en.wikipedia.org/")) { const t = decodeURIComponent(u.split("/").pop()).replace(/_/g, " "); return json({ ...WIKI, title: t }); }
    return real(url, init);
  };
}
