// Lab 1B · a chatbot is one call in a loop, with a list for memory. chat.py in the browser:
//   history.append(user); response = client.responses.create(model, instructions=SYSTEM_PROMPT, input=history, max_output_tokens=1000)
// The model keeps nothing between calls, so the whole list goes up every time.

const SYSTEM_PROMPT = "You are Luma, a friendly assistant for CasaLuma Home. Answer in at most three sentences.";
let talkHistory = [];                                    // the "Keep chatting" box keeps its own list

// One turn of chat.py's while loop.
async function chatTurn(s, E, history, user) {
  await s.step("start");
  history.push({ role: "user", content: user });         // history.append({"role": "user", ...})
  s.viz("chat", { role: "user", text: user });
  s.log(`You: ${user}`, "note");
  s.log(`POST /v1/responses · instructions + ${history.length} message${history.length > 1 ? "s" : ""} in input`, "turn");
  await s.step("call");
  const r = await E.callModel(s, {
    instructions: SYSTEM_PROMPT,                          // the system prompt, sent on every call
    input: [...history],                                  // every message so far
    max_output_tokens: 1000,                              // the most the model may write in one reply
  });
  const reply = E.outputText(r);
  history.push({ role: "assistant", content: reply });   // history.append({"role": "assistant", ...})
  s.trace.push({ turn: s.trace.length + 1, calls: [], text: reply, status: r.status, cut: E.cutOff(r), items: history.length, usage: r.usage });
  await s.step("stop");
  s.log(`Luma: ${reply}`, "reply");
  s.log(`${history.length} messages in the list, ${r.usage.input_tokens} tokens in`, "result");
  s.viz("chat", { role: "assistant", text: reply || "(no text: the reply was cut off)", meta: `${history.length} messages in the list · ${r.usage.input_tokens} tokens in` });
  return { reply, sent: history.length - 1, tokens: r.usage.input_tokens };
}

export default {
  loop: "chat",
  codeCaption: "chat.py, with the line executing now highlighted",
  code: [
    ["", "SYSTEM_PROMPT = \"You are Luma, a friendly assistant for CasaLuma Home. ...\""],
    ["", "history = []                       # every user message and every reply so far"],
    ["", "while True:"],
    ["start", "    user = input(\"You: \")"],
    ["start", "    history.append({\"role\": \"user\", \"content\": user})"],
    ["call", "    response = client.responses.create("],
    ["call", "        model=\"gpt-6-luna\","],
    ["call", "        instructions=SYSTEM_PROMPT,    # who the model is, sent every call"],
    ["call", "        input=history,                 # the whole list, every call"],
    ["call", "        max_output_tokens=1000)        # the most it may write"],
    ["stop", "    history.append({\"role\": \"assistant\", \"content\": response.output_text})"],
    ["stop", "    print(\"Luma:\", response.output_text)"],
    ["stop", "    print(len(history), \"messages in the list,\", response.usage.input_tokens, \"tokens in\")"],
  ],
  viz: [{ kind: "chat", title: "The chat window", caption: "Under each reply: how many messages the list holds now, and how many tokens the call carried in." }],
  scene: {
    title: "Mei Lin's name: remembered, then forgotten",
    caption: "The first lane keeps one list; the second starts a new, empty one.",
    lanes: [
      { key: "same", label: "Same chat", sub: "one list, growing", on: /Same chat/, stages: [
        { id: "hi", icon: "👋", t: "\"Hi, I'm Mei Lin.\"", s: "list: 1 message" },
        { id: "q1", icon: "❓", t: "\"What is my name?\"", s: "list: 3 messages", model: true },
        { id: "a1", icon: "🧠", t: "The answer", s: "want: Mei Lin", out: true } ] },
      { key: "new", label: "New chat", sub: "an empty list", on: /New chat/, stages: [
        { id: "q2", icon: "❓", t: "\"What is my name?\"", s: "list: 1 message", model: true },
        { id: "a2", icon: "🤷", t: "The answer", s: "it cannot know", out: true, diff: true } ] },
    ],
  },
  talk: async (s, E, text) => { await chatTurn(s, E, talkHistory, text); },
  talkReset: () => { talkHistory = []; },

  async run(s, E) {
    s.log("== Same chat: the list grows", "note");
    s.viz("chat", { reset: true, note: "Same chat: one list, growing." });
    const history = [];
    const t1 = await chatTurn(s, E, history, "Hi, I'm Mei Lin.");
    s.show("hi", `sent 1 · ${t1.tokens} tokens in`, "done");
    const t2 = await chatTurn(s, E, history, "What is my name?");
    const knew = /mei\s*lin/i.test(t2.reply);
    s.show("q1", `sent ${t2.sent} · ${t2.tokens} tokens in`, "done");
    s.show("a1", E.short(t2.reply, 50), knew ? "good" : "bad");
    await s.pause({ title: "Same chat finished", outcome: `Call 2 sent **${t2.sent} messages** (${t2.tokens} tokens in, against ${t1.tokens} for call 1). Luma said: "${E.short(t2.reply, 120)}"`, next: "ask again in a new chat" });

    s.log("== New chat: an empty list", "note");
    s.viz("chat", { note: "New chat: history = []" });
    const fresh = [];
    const t3 = await chatTurn(s, E, fresh, "What is my name?");
    const forgot = !/mei\s*lin/i.test(t3.reply);
    s.show("q2", `sent ${t3.sent} · ${t3.tokens} tokens in`, "done");
    s.show("a2", E.short(t3.reply, 50), forgot ? "good" : "bad");
    talkHistory = [...history];                          // "Keep chatting" carries on the first chat

    return {
      final: `Same chat: ${t2.reply}\n\nNew chat: ${t3.reply}`,
      compare: { cols: [
        { title: "Same chat: the list holds her name", short: "Same chat", verdict: knew ? "Knew her name." : "Did not use her name this time.", said: t2.reply },
        { title: "New chat: an empty list", short: "New chat", verdict: forgot ? "Did not know her name." : "Guessed her name?", said: t3.reply } ],
        rows: [["Messages sent with the question", String(t2.sent), String(t3.sent)], ["Tokens in", String(t2.tokens), String(t3.tokens)]],
        note: "Same model, same question, same code. The only difference is the list." },
      checks: [
        E.check("Call 2 carried the whole list: 3 messages", t2.sent === 3),
        E.check("Input tokens grew as the list grew", t2.tokens > t1.tokens),
        E.check("In the same chat, Luma knew her name", knew),
        E.check("In a new chat with an empty list, Luma did not", forgot),
        E.check("Every call sent instructions and max_output_tokens, and no temperature", s.requests.every((b) => b.instructions === SYSTEM_PROMPT && b.max_output_tokens === 1000 && !("temperature" in b))),
      ],
    };
  },
};
