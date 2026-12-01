"""Lab 1A: type a prompt, get one answer back. Usage: uv run hello.py"""
from dotenv import load_dotenv
from openai import OpenAI

load_dotenv()                          # reads OPENAI_API_KEY from .env
client = OpenAI()

prompt = input("You: ")                # type your prompt and press Enter
response = client.responses.create(model="gpt-6-luna", input=prompt)

print("AI:", response.output_text)
print(response.usage.input_tokens, "tokens in,", response.usage.output_tokens, "tokens out")
