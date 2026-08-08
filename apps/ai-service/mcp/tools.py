import random
from datetime import datetime, timezone

def ping() -> str:
    return "Pong"

def echo(message: str) -> str:
    return message

def add(a: int, b: int) -> int:
    return a + b

def current_time() -> str:
    return datetime.now(timezone.utc).isoformat()

def random_number(min_val: int, max_val: int) -> int:
    return random.randint(min_val, max_val)
