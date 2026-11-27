import platform
import subprocess


def _run_applescript(script: str) -> str:
    result = subprocess.run(
        ["osascript", "-e", script],
        capture_output=True, text=True, timeout=3
    )
    return result.stdout.strip()


def get_spotify_data() -> dict | None:
    if platform.system() != "Darwin":
        return _get_linux_spotify()

    running = _run_applescript('application "Spotify" is running')
    if running != "true":
        return None

    script = """
tell application "Spotify"
    set t to name of current track
    set ar to artist of current track
    set al to album of current track
    set art to artwork url of current track
    set st to player state as string
    set pos to player position
    set dur to (duration of current track) / 1000
    set vol to sound volume
    return t & "||" & ar & "||" & al & "||" & art & "||" & st & "||" & (pos as string) & "||" & (dur as string) & "||" & (vol as string)
end tell
"""
    try:
        out = _run_applescript(script)
        if not out or "||" not in out:
            return None
        parts = out.split("||")
        if len(parts) < 8:
            return None
        return {
            "title": parts[0],
            "artist": parts[1],
            "album": parts[2],
            "artwork_url": parts[3],
            "playing": parts[4] == "playing",
            "position": float(parts[5]) if parts[5] else 0.0,
            "duration": float(parts[6]) if parts[6] else 0.0,
            "volume": int(float(parts[7])) if parts[7] else 50,
        }
    except Exception:
        return None


def _get_linux_spotify() -> dict | None:
    try:
        result = subprocess.run(
            ["playerctl", "--player=spotify", "metadata", "--format",
             "{{title}}||{{artist}}||{{album}}||{{status}}||{{position}}||{{mpris:length}}"],
            capture_output=True, text=True, timeout=3
        )
        out = result.stdout.strip()
        if not out or "||" not in out:
            return None
        parts = out.split("||")
        dur_us = int(parts[5]) if parts[5].strip().isdigit() else 0
        pos_us = int(parts[4]) if parts[4].strip().isdigit() else 0
        return {
            "title": parts[0],
            "artist": parts[1],
            "album": parts[2],
            "artwork_url": "",
            "playing": parts[3].lower() == "playing",
            "position": pos_us / 1_000_000,
            "duration": dur_us / 1_000_000,
            "volume": 50,
        }
    except Exception:
        return None


def control_spotify(cmd: str, value: int | None = None) -> dict:
    if platform.system() == "Darwin":
        scripts = {
            "play_pause": 'tell application "Spotify" to playpause',
            "next":       'tell application "Spotify" to next track',
            "prev":       'tell application "Spotify" to previous track',
            "volume":     f'tell application "Spotify" to set sound volume to {value or 50}',
        }
        script = scripts.get(cmd, "")
        if script:
            _run_applescript(script)
    return {"ok": True}
