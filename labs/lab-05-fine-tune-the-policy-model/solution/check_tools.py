"""Call two tools directly, without the model, and print each result on one line."""
from tools import run_tool

print("get_customer:", run_tool("get_customer", {"email": "meilin@example.com"}))
print("lookup_order:", run_tool("lookup_order", {"order_id": "ORD-7102", "customer_id": "C-2001"}))
