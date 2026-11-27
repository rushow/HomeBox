try:
    import pynvml
    pynvml.nvmlInit()
    _NVML = True
except Exception:
    _NVML = False


class GpuCollector:
    def collect(self) -> dict:
        if not _NVML:
            return {"gpu": None}
        try:
            handle = pynvml.nvmlDeviceGetHandleByIndex(0)
            util = pynvml.nvmlDeviceGetUtilizationRates(handle)
            mem = pynvml.nvmlDeviceGetMemoryInfo(handle)
            temp = pynvml.nvmlDeviceGetTemperature(handle, pynvml.NVML_TEMPERATURE_GPU)
            name = pynvml.nvmlDeviceGetName(handle)
            if isinstance(name, bytes):
                name = name.decode()
            return {
                "gpu": {
                    "percent": util.gpu,
                    "vram_used_gb": round(mem.used / 1e9, 2),
                    "vram_total_gb": round(mem.total / 1e9, 2),
                    "temp": temp,
                    "name": name,
                }
            }
        except Exception:
            return {"gpu": None}
