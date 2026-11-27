try:
    import pyautogui
    _AVAILABLE = True
except Exception:
    _AVAILABLE = False


def run_macro(hotkey: str = "", text: str | None = None) -> dict:
    if not _AVAILABLE:
        return {"ok": False, "error": "pyautogui not available"}
    try:
        if text:
            pyautogui.typewrite(text, interval=0.02)
            return {"ok": True}
        if not hotkey:
            return {"ok": False, "error": "No hotkey or text specified"}
        if "+" in hotkey:
            keys = [k.strip().lower() for k in hotkey.split("+")]
            pyautogui.hotkey(*keys)
        else:
            pyautogui.press(hotkey.lower())
        return {"ok": True}
    except Exception as e:
        return {"ok": False, "error": str(e)}
