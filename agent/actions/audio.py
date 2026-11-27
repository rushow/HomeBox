import platform
import subprocess


def get_devices() -> list[dict]:
    sys = platform.system()
    if sys == "Darwin":
        return _macos_devices()
    if sys == "Linux":
        return _linux_devices()
    return []


def switch_device(device_id: str) -> dict:
    if not device_id:
        return {"ok": False, "error": "No device_id specified"}
    sys = platform.system()
    if sys == "Darwin":
        return _macos_switch(device_id)
    if sys == "Linux":
        return _linux_switch(device_id)
    return {"ok": False, "error": f"Audio switching not supported on {sys}"}


def _macos_devices() -> list[dict]:
    try:
        out = subprocess.check_output(
            ["SwitchAudioSource", "-a", "-t", "output"], text=True, timeout=3
        )
        return [{"id": line.strip(), "name": line.strip()} for line in out.strip().splitlines() if line.strip()]
    except FileNotFoundError:
        return []
    except Exception:
        return []


def _macos_switch(device_id: str) -> dict:
    try:
        subprocess.run(["SwitchAudioSource", "-s", device_id], check=True, timeout=3)
        return {"ok": True}
    except FileNotFoundError:
        return {"ok": False, "error": "SwitchAudioSource not installed (brew install switchaudio-osx)"}
    except Exception as e:
        return {"ok": False, "error": str(e)}


def _linux_devices() -> list[dict]:
    try:
        out = subprocess.check_output(
            ["pactl", "list", "short", "sinks"], text=True, timeout=3
        )
        devices = []
        for line in out.strip().splitlines():
            parts = line.split("\t")
            if len(parts) >= 2:
                devices.append({"id": parts[0], "name": parts[1]})
        return devices
    except Exception:
        return []


def _linux_switch(device_id: str) -> dict:
    try:
        subprocess.run(["pactl", "set-default-sink", device_id], check=True, timeout=3)
        return {"ok": True}
    except Exception as e:
        return {"ok": False, "error": str(e)}
