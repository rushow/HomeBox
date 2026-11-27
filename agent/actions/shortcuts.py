import os
import platform
import subprocess
import webbrowser


def launch(target: str) -> dict:
    if not target:
        return {"ok": False, "error": "No target specified"}

    if target.startswith("http://") or target.startswith("https://"):
        webbrowser.open(target)
        return {"ok": True}

    sys = platform.system()
    try:
        if sys == "Darwin":
            subprocess.Popen(["open", target])
        elif sys == "Windows":
            os.startfile(target)
        else:
            subprocess.Popen(["xdg-open", target])
        return {"ok": True}
    except Exception as e:
        return {"ok": False, "error": str(e)}
