import os


class Settings:
    host: str = os.getenv("HOMEBOX_HOST", "127.0.0.1")
    port: int = int(os.getenv("HOMEBOX_PORT", "8765"))
    poll_interval: float = float(os.getenv("HOMEBOX_POLL_INTERVAL", "1.0"))
    wifi_port: int = int(os.getenv("HOMEBOX_WIFI_PORT", "8766"))
    groq_api_key: str = os.getenv("GROQ_API_KEY", "")


settings = Settings()
