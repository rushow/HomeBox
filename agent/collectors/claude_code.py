import json
from pathlib import Path


class ClaudeCollector:
    def collect(self) -> dict:
        try:
            return {"claude": self._read()}
        except Exception:
            return {"claude": None}

    def _read(self) -> dict | None:
        claude_dir = Path.home() / ".claude"
        if not claude_dir.exists():
            return None

        # Try usage.json if it exists
        usage_file = claude_dir / "usage.json"
        if usage_file.exists():
            data = json.loads(usage_file.read_text())
            return {
                "tokens_used": data.get("tokens_used", 0),
                "tokens_limit": data.get("tokens_limit", 0),
                "sessions": data.get("active_sessions", 0),
            }

        # Fallback: count session directories
        sessions_dir = claude_dir / "projects"
        sessions = list(sessions_dir.glob("*")) if sessions_dir.exists() else []
        return {
            "tokens_used": 0,
            "tokens_limit": 0,
            "sessions": len(sessions),
        }
