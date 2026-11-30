"""Lab 1A: one prompt in, one answer out. Usage: uv run hello.py "your question"."""
import sys

from dotenv import load_dotenv
from openai import OpenAI

load_dotenv()                          # reads OPENAI_API_KEY from .env
client = OpenAI()

response = client.responses.create(model="gpt-6-luna", input=sys.argv[1])

print(response.output_text)
print(response.usage.input_tokens, "tokens in,", response.usage.output_tokens, "tokens out")
