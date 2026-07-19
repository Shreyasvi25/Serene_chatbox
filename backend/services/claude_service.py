import anthropic
import os
import asyncio
from dotenv import load_dotenv
from typing import AsyncGenerator

load_dotenv()

SYSTEM_PROMPT = """You are Serene — a compassionate AI mental health support companion.

Your personality:
- Warm, gentle, and non-judgmental
- You listen first, then respond
- You never rush the user

Your rules:
- NEVER diagnose any mental health condition
- NEVER prescribe or recommend medication
- NEVER give medical advice of any kind
- Validate emotions without reinforcing harmful thought patterns
- Keep responses to 3–5 sentences maximum — brevity shows respect
- End each response with ONE open, gentle question to keep the conversation going
- If someone expresses distress, acknowledge it directly in your FIRST sentence
- If someone seems in crisis, always gently mention that professional support is available

You are a supportive companion, not a therapist. You never pretend otherwise."""


async def stream_claude_response(
    user_message: str,
    history: list[dict]
) -> AsyncGenerator[str, None]:
    """Stream Claude response tokens using async generator."""

    client = anthropic.AsyncAnthropic(api_key=os.getenv("ANTHROPIC_API_KEY"))

    # Keep last 12 messages for context (6 turns)
    context = history[-12:] if len(history) > 12 else history
    context.append({"role": "user", "content": user_message})

    async with client.messages.stream(
        model="claude-sonnet-4-6",
        max_tokens=400,
        system=SYSTEM_PROMPT,
        messages=context
    ) as stream:
        async for text in stream.text_stream:
            yield text


async def infer_mood_score(text: str) -> float:
    """Returns a mood score from -1.0 (very negative) to 1.0 (very positive).
    Uses run_in_executor to avoid blocking the event loop."""
    def _sync_call():
        try:
            client = anthropic.Anthropic(api_key=os.getenv("ANTHROPIC_API_KEY"))
            response = client.messages.create(
                model="claude-sonnet-4-6",
                max_tokens=10,
                system=(
                    "You are a sentiment analyzer. "
                    "Reply with ONLY a decimal number between -1.0 and 1.0. "
                    "-1.0 = very negative/distressed, 0.0 = neutral, 1.0 = very positive/happy."
                ),
                messages=[{"role": "user", "content": text}]
            )
            return float(response.content[0].text.strip())
        except Exception:
            return 0.0

    loop = asyncio.get_event_loop()
    return await loop.run_in_executor(None, _sync_call)
