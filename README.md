# HomeBox

A vibe coded project of Moman Khan. Its development is still in progress.

A live system dashboard and control deck — Python FastAPI agent + React panel.

## Quick Start

### 1. Agent (Python)

```bash
cd agent
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
python main.py
```

Agent runs at `http://127.0.0.1:8765` with WebSocket at `ws://127.0.0.1:8765/ws`.

### 2. Panel (React)

```bash
cd panel
npm install
cp .env.example .env
npm run dev
```

Open `http://localhost:5173` in a browser or phone.

## Wi-Fi (phone access)

```
GET http://127.0.0.1:8765/transport/wifi/qr
```

Returns a base64 PNG QR code — scan with your phone to open the panel over your local network.

## USB (Android)

```
GET http://127.0.0.1:8765/transport/adb
```

Then open `http://localhost:8765` on the phone.

## Widgets

| Widget | Description |
|--------|-------------|
| CPU | Usage % + temp + sparkline |
| RAM | Usage bar |
| Disk | Disk usage bar |
| Network | Download/upload sparkline |
| GPU | NVIDIA GPU usage (pynvml) |
| Battery | Charge % + charging state |
| Media | Play/pause/skip (macOS/Linux) |
| Shortcut | Launch app or URL |
| Macro | Keyboard macro / hotkey |
| Audio | Switch audio output device |
| Clock | Local time and date |
| Weather | Open-Meteo forecast |
| Calendar | Today's events (stub) |
| Notes | Auto-save text notes |
| Claude Code | Token usage bar |
| News | Regina, Saskatchewan, Canada, and world headlines |
| Spotify | Now playing with controls (macOS, requires Spotify open) |
| Pomodoro | Focus/break timer with SVG ring and notifications |
| Countdown | Multiple named countdowns with live D/H/M/S display |
| Health | Water intake, eye rest, stretch reminders + Apple Health steps |
| Jarvis | AI voice assistant — click to talk, powered by Groq (requires `GROQ_API_KEY`) |

## Environment Variables

| Variable | Default |
|----------|---------|
| `HOMEBOX_HOST` | `127.0.0.1` |
| `HOMEBOX_PORT` | `8765` |
| `HOMEBOX_POLL_INTERVAL` | `1.0` |
| `HOMEBOX_WIFI_PORT` | `8766` |
| `GROQ_API_KEY` | _(required for Jarvis AI responses)_ |
