import time

import psutil


class SystemCollector:
    def __init__(self) -> None:
        self._last_net = psutil.net_io_counters()
        self._last_time = time.time()
        # Prime cpu_percent — first call always returns 0.0
        psutil.cpu_percent(interval=None)

    def collect(self) -> dict:
        return {
            "cpu": self._cpu(),
            "ram": self._ram(),
            "disk": self._disk(),
            "net": self._net(),
        }

    def _cpu(self) -> dict:
        percent = psutil.cpu_percent(interval=None)
        freq = psutil.cpu_freq()
        temp = self._cpu_temp()
        cores = psutil.cpu_percent(percpu=True)
        return {
            "percent": round(percent, 1),
            "temp": round(temp, 1) if temp is not None else None,
            "cores": [round(c, 1) for c in cores],
            "freq_mhz": round(freq.current) if freq else None,
        }

    def _cpu_temp(self) -> float | None:
        try:
            temps = psutil.sensors_temperatures()
        except (AttributeError, NotImplementedError):
            return None
        for name in ("coretemp", "cpu_thermal", "k10temp", "acpitz"):
            entries = temps.get(name, [])
            if entries:
                return entries[0].current
        return None

    def _ram(self) -> dict:
        m = psutil.virtual_memory()
        return {
            "used_gb": round(m.used / 1e9, 2),
            "total_gb": round(m.total / 1e9, 2),
            "percent": round(m.percent, 1),
        }

    def _disk(self) -> dict:
        d = psutil.disk_usage("/")
        return {
            "used_gb": round(d.used / 1e9, 1),
            "total_gb": round(d.total / 1e9, 1),
            "percent": round(d.percent, 1),
        }

    def _net(self) -> dict:
        now = time.time()
        net = psutil.net_io_counters()
        dt = max(now - self._last_time, 0.001)
        up = (net.bytes_sent - self._last_net.bytes_sent) / dt / 1e6
        down = (net.bytes_recv - self._last_net.bytes_recv) / dt / 1e6
        self._last_net = net
        self._last_time = now
        return {
            "up_mbps": round(max(up, 0), 2),
            "down_mbps": round(max(down, 0), 2),
        }
