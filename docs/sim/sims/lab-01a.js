// Lab 1A · one prompt in, one answer out. hello.py in the browser:
//   prompt = input("You: ");  response = client.responses.create(model="gpt-6-luna", input=prompt)
// One HTTPS POST to the Responses API with your key; the JSON that comes back holds the answer and the token count.

export default {
  loop: "single",
  codeCaption: "hello.py, with the line executing now highlighted",
  code: [
    ["", "from dotenv import load_dotenv"],
    ["", "from openai import OpenAI"],
    ["", ""],
    ["start", "load_dotenv()                    # reads OPENAI_API_KEY from .env"],
    ["start", "client = OpenAI()"],
    ["", ""],
    ["start", "prompt = input(\"You: \")                # type your prompt and press Enter"],
    ["call", "response = client.responses.create(model=\"gpt-6-luna\", input=prompt)"],
    ["", ""],
    ["stop", "print(\"AI:\", response.output_text)"],
    ["stop", "print(response.usage.input_tokens, \"tokens in,\", response.usage.output_tokens, \"tokens out\")"],
  ],
  ask: {
    label: "Your prompt (what you type after You:)",
    presets: [
      { key: "agent", label: "What is an AI agent?", value: "In one sentence, what is an AI agent?" },
      { key: "followup", label: "A follow-up, on its own", value: "Shorter, please." },
    ],
    note: "Then run it again and type the follow-up: it goes up alone, with nothing before it.",
  },
  viz: [{ kind: "json", title: "The whole exchange, as JSON", caption: "Left: everything the POST carries. Right: the raw reply. The SDK's <code>output_text</code> is not in it: your answer sits inside <code>output → content → text</code>." }],
  scene: {
    title: "hello.py: one POST, one answer, one bill",
    caption: "Nothing is remembered: the next run starts from nothing.",
    lanes: [
      { key: "one", label: "hello.py", sub: "no tools, no memory, no loop", stages: [
        { id: "prompt", icon: "⌨️", t: "Your prompt", s: "prompt = input(\"You: \")" },
        { id: "post", icon: "📮", t: "POST /v1/responses", s: "model + input, your key in a header", model: true },
        { id: "answer", icon: "💬", t: "output: one message", s: "no function_call, so it is final" },
        { id: "bill", icon: "🧾", t: "usage", s: "the tokens you pay for", out: true } ] },
    ],
  },

  async run(s, E) {
    const prompt = s.question || "In one sentence, what is an AI agent?";
    s.log("$ uv run hello.py", "note"); s.log(`You: ${prompt}`, "note");
    s.show("prompt", E.short(prompt, 40), "done");
    await s.step("start");

    // The whole request body: two fields. callModel adds "model": "gpt-6-luna" and your key.
    const body = { input: prompt };
    s.viz("json", { request: { model: E.MODEL, ...body } });
    s.log(`POST ${E.API} · model ${E.MODEL} · input: one string`, "turn");
    await s.step("call");
    const r = await E.callModel(s, body);
    s.viz("json", { response: r });

    const text = E.outputText(r);                      // response.output_text, read from the raw JSON
    const types = r.output.map((o) => o.type);
    s.trace.push({ turn: 1, calls: [], text, status: r.status, cut: E.cutOff(r), items: 1, usage: r.usage });
    await s.step("stop");
    s.log(`output: [${types.join(", ")}]`, "stop");
    s.log(`AI: ${text}`, "reply");
    s.log(`${r.usage.input_tokens} tokens in, ${r.usage.output_tokens} tokens out`, "result");
    s.show("answer", E.short(text, 60), "done");
    s.show("bill", `${r.usage.input_tokens} in · ${r.usage.output_tokens} out`, text ? "good" : "bad");

    return {
      final: text,
      observe: [
        `Your browser sent one POST to \`${E.API}\` with \`model\` and \`input\`, and your key in the \`Authorization\` header.`,
        `The reply's \`output\` held ${types.length} item${types.length > 1 ? "s" : ""}: ${types.join(", ")}. A \`message\` with no \`function_call\` is a final answer.`,
        `\`usage\` counted ${r.usage.input_tokens} tokens in and ${r.usage.output_tokens} out. Output tokens include the model's own reasoning, which is why a one-sentence answer can cost more out than in.`,
        "Nothing was stored for next time. Send the follow-up preset and it arrives alone.",
      ],
      checks: [
        E.check("One call, to gpt-6-luna", s.requests.length === 1 && r.model?.startsWith("gpt-6-luna")),
        E.check("The body carried only model and input: no temperature, no top_p", Object.keys(s.requests[0]).sort().join() === "input,model"),
        E.check("The output held a message and no function_call", types.includes("message") && !types.includes("function_call")),
        E.check("usage reported tokens in and tokens out", r.usage?.input_tokens > 0 && r.usage?.output_tokens > 0),
      ],
    };
  },
};
