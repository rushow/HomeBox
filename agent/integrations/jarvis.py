"""Jarvis assistant: gathers live context and answers via Groq (Llama 3)."""
import json
import time
from datetime import datetime

from config import settings


def _get_context() -> dict:
    """Collect available live data to give Claude context."""
    ctx: dict = {
        "time": datetime.now().strftime("%A, %B %d %Y, %I:%M %p"),
    }

    # Weather (use cached if available)
    try:
        from integrations.weather import _cache as wcache
        if wcache.get("data"):
            w = wcache["data"]
            ctx["weather"] = {
                "temp_c": w.get("temp_c"),
                "feels_like_c": w.get("feels_like_c"),
                "condition": w.get("condition"),
                "wind_kmh": w.get("wind_kmh"),
                "forecast": w.get("forecast", [])[:3],
            }
    except Exception:
        pass

    # News headlines (use cached if available)
    try:
        from integrations.news import _cache as ncache
        if ncache.get("articles"):
            ctx["news"] = [
                {"title": a["title"], "source": a["source"], "region": a["region"]}
                for a in ncache["articles"][:8]
            ]
    except Exception:
        pass

    # System stats (latest broadcast snapshot)
    try:
        from collectors.system import SystemCollector
        sc = SystemCollector()
        snap = sc.collect()
        ctx["system"] = {
            "cpu_pct": snap.get("cpu_pct"),
            "ram_pct": snap.get("ram_pct"),
            "disk_pct": snap.get("disk_pct"),
        }
    except Exception:
        pass

    return ctx


SYSTEM_PROMPT = """You are Jarvis, a smart, concise personal desk assistant.
Answer conversationally in 1-3 short sentences — never more unless asked for detail.
You have access to live context: current time, local weather, recent news headlines, and system stats.
When asked about time/weather/news/system, use the provided context.
Be friendly, slightly witty, and to the point.
Never say "I cannot access real-time data" — the context is real and live."""


def ask_jarvis(query: str) -> str:
    if not settings.groq_api_key:
        return _fallback(query)

    try:
        from groq import Groq
        ctx = _get_context()
        client = Groq(api_key=settings.groq_api_key)
        msg = client.chat.completions.create(
            model="openai/gpt-oss-20b",
            max_tokens=256,
            messages=[
                {"role": "system", "content": SYSTEM_PROMPT},
                {
                    "role": "user",
                    "content": f"<context>\n{json.dumps(ctx, indent=2)}\n</context>\n\n{query}",
                },
            ],
        )
        return msg.choices[0].message.content.strip()
    except Exception as e:
        return _fallback(query, str(e))


def _fallback(query: str, error: str = "") -> str:
    q = query.lower()
    if any(w in q for w in ["time", "clock", "hour"]):
        return f"It's {datetime.now().strftime('%I:%M %p')}."
    if any(w in q for w in ["date", "day", "today"]):
        return f"Today is {datetime.now().strftime('%A, %B %d, %Y')}."
    if any(w in q for w in ["weather", "temperature", "temp", "rain", "forecast"]):
        return "I don't have weather data cached yet — open the Weather widget first."
    if any(w in q for w in ["news", "headline", "happening"]):
        return "No news cached yet — open the News widget to load headlines first."
    hint = f" (GROQ_API_KEY not set)" if not settings.groq_api_key else f" ({error})"
    return f"I'm not sure about that{hint}. Set ANTHROPIC_API_KEY in the agent env for full AI responses."
