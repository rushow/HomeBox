import threading
import webbrowser
from typing import Callable

try:
    import pystray
    from PIL import Image, ImageDraw
    _TRAY_AVAILABLE = True
except ImportError:
    _TRAY_AVAILABLE = False


def _make_icon(size: int = 64) -> "Image.Image":
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    margin = 4
    draw.rounded_rectangle(
        [margin, margin, size - margin, size - margin],
        radius=10,
        fill="#6366f1",
    )
    return img


def start_tray(stop_callback: Callable) -> None:
    if not _TRAY_AVAILABLE:
        return

    def on_open(_icon, _item):
        webbrowser.open("http://127.0.0.1:5173")

    def on_quit(_icon, _item):
        _icon.stop()
        stop_callback()

    icon = pystray.Icon(
        "HomeBox",
        icon=_make_icon(),
        title="HomeBox",
        menu=pystray.Menu(
            pystray.MenuItem("HomeBox", None, enabled=False),
            pystray.Menu.SEPARATOR,
            pystray.MenuItem("Open panel", on_open),
            pystray.MenuItem("Quit", on_quit),
        ),
    )
    threading.Thread(target=icon.run, daemon=True).start()
