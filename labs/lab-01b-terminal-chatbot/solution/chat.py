"""Lab 1B: a terminal chatbot. The model remembers nothing, so we resend the whole conversation every turn.
Usage: uv run chat.py   (type /bye to stop)"""
from dotenv import load_dotenv
from openai import OpenAI

load_dotenv()
client = OpenAI()
SYSTEM_PROMPT = "You are Luma, a friendly assistant for CasaLuma Home. Answer in at most three sentences."
history = []                           # every user message and every reply so far

while True:
    user = input("You: ")
    if user == "/bye":
        break
    history.append({"role": "user", "content": user})
    response = client.responses.create(
        model="gpt-6-luna",
        instructions=SYSTEM_PROMPT,    # the system prompt: who the model is, sent on every call
        input=history,                 # the user prompts and replies so far
        max_output_tokens=1000,        # the most the model may write in one reply
    )
    history.append({"role": "assistant", "content": response.output_text})
    print("Luma:", response.output_text)
    print(len(history), "messages in the list,", response.usage.input_tokens, "tokens in")
