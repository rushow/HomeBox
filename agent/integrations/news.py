import asyncio
import time
import xml.etree.ElementTree as ET
from typing import Any

import httpx

# Priority-ordered RSS feeds: (source_label, region, url)
FEEDS = [
    ("Leader-Post",        "regina",        "https://leaderpost.com/feed"),
    ("CBC Saskatchewan",   "saskatchewan",  "https://www.cbc.ca/cmlink/rss-canada-saskatchewan"),
    ("Global SK",          "saskatchewan",  "https://globalnews.ca/sk/feed/"),
    ("CBC Canada",         "canada",        "https://www.cbc.ca/cmlink/rss-topstories"),
    ("Global Canada",      "canada",        "https://globalnews.ca/canada/feed/"),
    ("BBC World",          "world",         "https://feeds.bbci.co.uk/news/world/rss.xml"),
]

REGION_ORDER = ["regina", "saskatchewan", "canada", "world"]

_cache: dict[str, Any] = {"ts": 0, "articles": []}
CACHE_TTL = 300  # 5 minutes


async def _fetch_feed(client: httpx.AsyncClient, label: str, region: str, url: str) -> list[dict]:
    try:
        r = await client.get(url, timeout=8, follow_redirects=True)
        r.raise_for_status()
        root = ET.fromstring(r.text)
        ns = {"content": "http://purl.org/rss/1.0/modules/content/"}
        items = root.findall(".//item")
        articles = []
        for item in items[:8]:
            title = (item.findtext("title") or "").strip()
            link = (item.findtext("link") or "").strip()
            desc = (item.findtext("description") or "").strip()
            # strip HTML tags from description
            import re
            desc = re.sub(r"<[^>]+>", "", desc)[:200]
            pub = item.findtext("pubDate") or ""
            if title and link:
                articles.append({
                    "title": title,
                    "link": link,
                    "desc": desc,
                    "pub": pub,
                    "source": label,
                    "region": region,
                })
        return articles
    except Exception:
        return []


async def fetch_news() -> list[dict]:
    now = time.time()
    if now - _cache["ts"] < CACHE_TTL and _cache["articles"]:
        return _cache["articles"]

    async with httpx.AsyncClient(headers={"User-Agent": "HomeBox/0.1"}) as client:
        tasks = [_fetch_feed(client, label, region, url) for label, region, url in FEEDS]
        results = await asyncio.gather(*tasks)

    # Group by region in priority order
    by_region: dict[str, list[dict]] = {r: [] for r in REGION_ORDER}
    for articles in results:
        for a in articles:
            by_region.setdefault(a["region"], []).append(a)

    combined: list[dict] = []
    for region in REGION_ORDER:
        combined.extend(by_region.get(region, []))

    _cache["ts"] = now
    _cache["articles"] = combined
    return combined
