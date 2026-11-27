import shutil
import subprocess

PORT = 8765


def is_available() -> bool:
    return shutil.which("adb") is not None


def setup_reverse_tunnel() -> dict:
    if not is_available():
        return {"ok": False, "error": "adb not found in PATH"}
    try:
        result = subprocess.run(
            ["adb", "devices"], capture_output=True, text=True, timeout=5
        )
        lines = result.stdout.strip().splitlines()[1:]
        devices = [l for l in lines if "\tdevice" in l]
        if not devices:
            return {"ok": False, "error": "No Android device connected via USB"}

        subprocess.run(
            ["adb", "reverse", f"tcp:{PORT}", f"tcp:{PORT}"],
            check=True,
            capture_output=True,
            timeout=5,
        )
        return {"ok": True, "devices": len(devices)}
    except subprocess.CalledProcessError as e:
        return {"ok": False, "error": e.stderr or str(e)}
    except Exception as e:
        return {"ok": False, "error": str(e)}


def remove_tunnel() -> None:
    if is_available():
        subprocess.run(["adb", "reverse", "--remove-all"], capture_output=True, timeout=5)
