import psutil


class BatteryCollector:
    def collect(self) -> dict:
        b = psutil.sensors_battery()
        if b is None:
            return {"battery": None}
        time_left = None
        if b.secsleft > 0 and not b.power_plugged:
            time_left = round(b.secsleft / 60)
        return {
            "battery": {
                "percent": round(b.percent, 1),
                "charging": b.power_plugged,
                "time_left_min": time_left,
            }
        }
