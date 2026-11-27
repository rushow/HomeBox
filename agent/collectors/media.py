import platform
import subprocess


class MediaCollector:
    def collect(self) -> dict:
        try:
            return {"media": self._get()}
        except Exception:
            return {"media": None}

    def _get(self) -> dict | None:
        sys = platform.system()
        if sys == "Darwin":
            return self._macos()
        if sys == "Linux":
            return self._linux()
        return None

    def _macos(self) -> dict | None:
        for app in ("Music", "Spotify"):
            script = f'''
            tell application "System Events"
                if exists process "{app}" then
                    tell application "{app}"
                        if player state is playing then
                            return name of current track & "|" & artist of current track
                        end if
                    end tell
                end if
            end tell
            return ""
            '''
            try:
                out = subprocess.check_output(
                    ["osascript", "-e", script], text=True, timeout=2,
                    stderr=subprocess.DEVNULL,
                ).strip()
                if out and "|" in out:
                    title, artist = out.split("|", 1)
                    return {"title": title, "artist": artist, "playing": True}
            except Exception:
                continue
        return None

    def _linux(self) -> dict | None:
        try:
            out = subprocess.check_output(
                ["playerctl", "metadata", "--format", "{{title}}|{{artist}}|{{status}}"],
                text=True,
                timeout=2,
            ).strip()
            parts = out.split("|")
            if len(parts) < 2:
                return None
            return {
                "title": parts[0],
                "artist": parts[1],
                "playing": parts[2].lower() == "playing" if len(parts) > 2 else False,
            }
        except (subprocess.CalledProcessError, FileNotFoundError):
            return None
