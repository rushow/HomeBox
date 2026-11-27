import asyncio
import json
import os
import platform
import signal
import time
from contextlib import asynccontextmanager
from typing import Any

from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from config import settings
from collectors.system import SystemCollector
from collectors.gpu import GpuCollector
from collectors.battery import BatteryCollector
from collectors.media import MediaCollector
from collectors.claude_code import ClaudeCollector


class ConnectionManager:
    def __init__(self) -> None:
        self.active: list[WebSocket] = []

    async def connect(self, ws: WebSocket) -> None:
        await ws.accept()
        self.active.append(ws)

    def disconnect(self, ws: WebSocket) -> None:
        if ws in self.active:
            self.active.remove(ws)

    async def broadcast(self, data: dict) -> None:
        payload = json.dumps(data)
        dead: list[WebSocket] = []
        for ws in self.active:
            try:
                await ws.send_text(payload)
            except Exception:
                dead.append(ws)
        for ws in dead:
            self.disconnect(ws)


manager = ConnectionManager()
system_col = SystemCollector()
gpu_col = GpuCollector()
battery_col = BatteryCollector()
media_col = MediaCollector()
claude_col = ClaudeCollector()


async def collect_loop() -> None:
    while True:
        data: dict = {"ts": int(time.time())}
        data.update(system_col.collect())
        data.update(gpu_col.collect())
        data.update(battery_col.collect())
        data.update(media_col.collect())
        data.update(claude_col.collect())
        await manager.broadcast(data)
        await asyncio.sleep(settings.poll_interval)


async def _start_tray_async() -> None:
    await asyncio.sleep(0)  # yield to event loop first
    try:
        from tray import start_tray
        await asyncio.to_thread(start_tray, lambda: os.kill(os.getpid(), signal.SIGINT))
    except Exception:
        pass


@asynccontextmanager
async def lifespan(app: FastAPI):
    task = asyncio.create_task(collect_loop())
    # Start tray in background — macOS Cocoa must not block the event loop
    if platform.system() != "Linux" or os.environ.get("DISPLAY"):
        asyncio.create_task(_start_tray_async())
    yield
    task.cancel()
    try:
        await task
    except asyncio.CancelledError:
        pass


app = FastAPI(title="HomeBox Agent", version="0.1.0", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


# --- WebSocket ---

@app.websocket("/ws")
async def websocket_endpoint(ws: WebSocket) -> None:
    await manager.connect(ws)
    try:
        while True:
            await ws.receive_text()
    except WebSocketDisconnect:
        manager.disconnect(ws)


# --- Actions ---

class ActionRequest(BaseModel):
    type: str
    params: dict[str, Any] = {}


@app.post("/action")
async def action_endpoint(req: ActionRequest) -> dict:
    if req.type == "shortcut":
        from actions.shortcuts import launch
        return launch(req.params.get("target", ""))
    if req.type == "macro":
        from actions.macros import run_macro
        return run_macro(req.params.get("hotkey", ""), req.params.get("text"))
    if req.type == "audio":
        from actions.audio import switch_device
        return switch_device(req.params.get("device_id", ""))
    if req.type == "media":
        from actions.media import control
        return control(req.params.get("cmd", ""))
    return {"ok": False, "error": "Unknown action type"}


@app.get("/audio/devices")
async def audio_devices() -> list:
    from actions.audio import get_devices
    return get_devices()


# --- Integrations ---

@app.get("/integrations/weather")
async def weather(lat: float, lon: float) -> dict:
    from integrations.weather import fetch_weather
    return await fetch_weather(lat, lon)


class JarvisQuery(BaseModel):
    query: str


@app.post("/integrations/jarvis")
async def jarvis(body: JarvisQuery) -> dict:
    from integrations.jarvis import ask_jarvis
    reply = await asyncio.to_thread(ask_jarvis, body.query)
    return {"reply": reply}


@app.get("/integrations/health")
async def health_data() -> dict:
    from integrations.health import get_health_data
    return get_health_data()


@app.get("/integrations/news")
async def news() -> list:
    from integrations.news import fetch_news
    return await fetch_news()


@app.get("/integrations/spotify")
async def spotify_status() -> dict:
    from integrations.spotify import get_spotify_data
    return get_spotify_data() or {}


class SpotifyAction(BaseModel):
    cmd: str
    value: int | None = None


@app.post("/integrations/spotify")
async def spotify_action(body: SpotifyAction) -> dict:
    from integrations.spotify import control_spotify
    return control_spotify(body.cmd, body.value)


@app.get("/integrations/calendar")
async def calendar_events() -> list:
    from integrations.calendar import fetch_events
    return await fetch_events()


@app.get("/integrations/notes")
async def get_notes() -> dict:
    from integrations.notes import read_notes
    return read_notes()


class NotesBody(BaseModel):
    content: str = ""


@app.post("/integrations/notes")
async def save_notes(body: NotesBody) -> dict:
    from integrations.notes import write_notes
    write_notes(body.content)
    return {"ok": True}


# --- Transport ---

@app.get("/transport/adb")
async def adb_setup() -> dict:
    from transport.adb import setup_reverse_tunnel
    return setup_reverse_tunnel()


@app.get("/transport/wifi/qr")
async def wifi_qr() -> dict:
    from transport.wifi import ensure_cert, generate_pairing_qr
    ensure_cert()
    return {"qr": generate_pairing_qr(settings.wifi_port)}


# --- Health ---

@app.get("/health")
async def health() -> dict:
    return {"status": "ok", "connections": len(manager.active)}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host=settings.host, port=settings.port, reload=True)
