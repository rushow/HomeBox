import json
from pathlib import Path

NOTES_FILE = Path.home() / ".homebox" / "notes.json"


def read_notes() -> dict:
    if not NOTES_FILE.exists():
        return {"content": ""}
    try:
        data = json.loads(NOTES_FILE.read_text())
        if isinstance(data, dict):
            return data
        return {"content": ""}
    except Exception:
        return {"content": ""}


def write_notes(content: str) -> None:
    NOTES_FILE.parent.mkdir(parents=True, exist_ok=True)
    NOTES_FILE.write_text(json.dumps({"content": content}, indent=2))
