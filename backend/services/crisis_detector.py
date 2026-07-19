import anthropic
import os
from dotenv import load_dotenv

load_dotenv()

CRISIS_KEYWORDS = [
    "suicide", "kill myself", "end my life", "want to die",
    "self harm", "hurt myself", "no reason to live",
    "can't go on", "give up on life", "overdose", "not worth living",
    "everyone would be better without me", "disappear forever",
    "don't want to exist", "cutting myself", "harm myself"
]

HELPLINES = [
    {"name": "iCall (India)",       "number": "9152987821",   "hours": "Mon–Sat, 8am–10pm"},
    {"name": "Vandrevala Foundation","number": "1860-2662-345","hours": "24/7"},
    {"name": "Snehi",               "number": "044-24640050", "hours": "24/7"},
    {"name": "AASRA",               "number": "9820466627",   "hours": "24/7"},
]

async def detect_crisis(text: str) -> dict:
    text_lower = text.lower()
    keyword_hit = any(kw in text_lower for kw in CRISIS_KEYWORDS)

    risk_level = "none"

    if keyword_hit:
        try:
            client = anthropic.Anthropic(api_key=os.getenv("ANTHROPIC_API_KEY"))
            response = client.messages.create(
                model="claude-sonnet-4-6",
                max_tokens=10,
                system=(
                    "You are a crisis risk assessor. "
                    "Reply with ONLY one word — high, medium, or low — "
                    "based on whether the message expresses suicidal ideation, "
                    "self-harm intent, or severe emotional distress."
                ),
                messages=[{"role": "user", "content": text}]
            )
            risk_level = response.content[0].text.strip().lower()
            if risk_level not in ("high", "medium", "low"):
                risk_level = "low"
        except Exception:
            risk_level = "medium"  # fail safe

    return {
        "is_crisis":   risk_level in ("high", "medium"),
        "risk_level":  risk_level,
        "helplines":   HELPLINES if risk_level in ("high", "medium") else [],
    }
