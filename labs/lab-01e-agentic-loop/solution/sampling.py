"""Lab 1B extra: see sampling. The same prompt three times at a low and at a high temperature.
gpt-6-luna does not accept temperature, so this demo uses gpt-4.1-mini. Usage: uv run sampling.py"""
from dotenv import load_dotenv
from openai import OpenAI

load_dotenv()
client = OpenAI()
PROMPT = "Invent a name for a new scented candle. Reply with the name only."

for temperature in [0.0, 1.5]:
    for attempt in range(3):
        response = client.responses.create(model="gpt-4.1-mini", input=PROMPT, temperature=temperature)
        print("temperature", temperature, "->", response.output_text)
