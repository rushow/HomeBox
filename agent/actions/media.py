import platform
import subprocess


def control(cmd: str) -> dict:
    if not cmd:
        return {"ok": False, "error": "No command specified"}
    sys = platform.system()
    if sys == "Darwin":
        return _macos(cmd)
    if sys == "Linux":
        return _linux(cmd)
    return {"ok": False, "error": f"Media control not supported on {sys}"}


def _macos(cmd: str) -> dict:
    scripts = {
        "play":  'tell application "Music" to play',
        "pause": 'tell application "Music" to pause',
        "next":  'tell application "Music" to next track',
        "prev":  'tell application "Music" to previous track',
    }
    # Also try Spotify
    spotify_scripts = {
        "play":  'tell application "Spotify" to play',
        "pause": 'tell application "Spotify" to pause',
        "next":  'tell application "Spotify" to next track',
        "prev":  'tell application "Spotify" to previous track',
    }
    script = scripts.get(cmd)
    if not script:
        return {"ok": False, "error": f"Unknown command: {cmd}"}
    try:
        subprocess.run(["osascript", "-e", script], timeout=2)
        return {"ok": True}
    except Exception as e:
        return {"ok": False, "error": str(e)}


def _linux(cmd: str) -> dict:
    cmd_map = {"play": "play", "pause": "pause", "next": "next", "prev": "previous"}
    playerctl_cmd = cmd_map.get(cmd)
    if not playerctl_cmd:
        return {"ok": False, "error": f"Unknown command: {cmd}"}
    try:
        subprocess.run(["playerctl", playerctl_cmd], check=True, timeout=2)
        return {"ok": True}
    except FileNotFoundError:
        return {"ok": False, "error": "playerctl not installed"}
    except Exception as e:
        return {"ok": False, "error": str(e)}
