#!/usr/bin/env python3
"""Collect YouTube Shorts that are blowing up right now (official YouTube Data API v3).

Ranking: views per hour since upload, plus how far above the channel's own average the video is.

Auth: the key is sent as the X-Goog-Api-Key header. Either set YOUTUBE_API_KEY, or store the key as a
network secret for www.googleapis.com (header X-Goog-Api-Key) so the proxy adds it.

Usage:
  python3 trending_shorts.py                      # Korea, last 48h, general + topic keywords
  python3 trending_shorts.py --hours 24 --topic "AI" --topic "자동화"
Writes data/trends.json (relative to content-team/).
Quota: about 100 units per search query (+ a few units) of the free 10,000/day.
"""
import argparse, datetime as dt, json, os, re, sys, urllib.parse, urllib.request
from pathlib import Path

API = "https://www.googleapis.com/youtube/v3/"
ROOT = Path(__file__).resolve().parent.parent


def call(endpoint, **params):
    url = API + endpoint + "?" + urllib.parse.urlencode({k: v for k, v in params.items() if v not in (None, "")})
    req = urllib.request.Request(url, headers={"Accept": "application/json"})
    key = os.environ.get("YOUTUBE_API_KEY")
    if key:
        req.add_header("X-Goog-Api-Key", key)
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            return json.load(r)
    except urllib.error.HTTPError as e:
        body = e.read().decode("utf-8", "replace")[:400]
        sys.exit(f"YouTube API error {e.code} on {endpoint}: {body}\n"
                 "(403 without a key usually means the API key is not set up yet.)")


def iso_seconds(d):
    m = re.fullmatch(r"P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?", d or "")
    if not m:
        return 0
    days, h, mi, s = (int(x or 0) for x in m.groups())
    return days * 86400 + h * 3600 + mi * 60 + s


def search_ids(after, region, lang, q=None):
    res = call("search", part="id", type="video", videoDuration="short", order="viewCount",
               publishedAfter=after, regionCode=region, relevanceLanguage=lang, maxResults=50, q=q)
    return [it["id"]["videoId"] for it in res.get("items", []) if it.get("id", {}).get("videoId")]


def chunks(xs, n=50):
    for i in range(0, len(xs), n):
        yield xs[i:i + n]


def rank(videos, channels, now):
    out = []
    for v in videos:
        sn, st, cd = v.get("snippet", {}), v.get("statistics", {}), v.get("contentDetails", {})
        secs = iso_seconds(cd.get("duration"))
        if not secs or secs > 180:  # Shorts are up to 3 minutes
            continue
        pub = dt.datetime.fromisoformat(sn["publishedAt"].replace("Z", "+00:00"))
        hours = max((now - pub).total_seconds() / 3600, 1)
        views = int(st.get("viewCount", 0) or 0)
        likes = int(st.get("likeCount", 0) or 0)
        comments = int(st.get("commentCount", 0) or 0)
        ch = channels.get(sn.get("channelId"), {})
        avg = ch.get("avg") or 0
        out.append({
            "id": v["id"],
            "url": f"https://www.youtube.com/shorts/{v['id']}",
            "title": sn.get("title", "")[:200],
            "channel": sn.get("channelTitle", "")[:100],
            "description": (sn.get("description") or "")[:600],
            "tags": (sn.get("tags") or [])[:15],
            "published": sn["publishedAt"],
            "hours": round(hours, 1),
            "seconds": secs,
            "views": views,
            "likes": likes,
            "comments": comments,
            "vph": round(views / hours),
            "engagement": round((likes + comments) / views, 4) if views else 0,
            "subs": ch.get("subs"),
            "outlier": round(views / avg, 1) if avg else None,
        })
    out.sort(key=lambda x: x["vph"], reverse=True)
    return out


def collect(hours, region, lang, topics):
    now = dt.datetime.now(dt.timezone.utc)
    after = (now - dt.timedelta(hours=hours)).strftime("%Y-%m-%dT%H:%M:%SZ")
    groups = {"전체": search_ids(after, region, lang)}
    for t in topics:
        groups[t] = search_ids(after, region, lang, q=t)
    all_ids = list(dict.fromkeys(i for ids in groups.values() for i in ids))
    videos = []
    for part in chunks(all_ids):
        videos += call("videos", part="snippet,statistics,contentDetails", id=",".join(part)).get("items", [])
    ch_ids = list(dict.fromkeys(v["snippet"]["channelId"] for v in videos))
    channels = {}
    for part in chunks(ch_ids):
        for c in call("channels", part="statistics", id=",".join(part)).get("items", []):
            s = c.get("statistics", {})
            vc, tv = int(s.get("videoCount", 0) or 0), int(s.get("viewCount", 0) or 0)
            channels[c["id"]] = {"avg": tv / vc if vc else 0,
                                 "subs": None if s.get("hiddenSubscriberCount") else int(s.get("subscriberCount", 0) or 0)}
    ranked = {v["id"]: v for v in rank(videos, channels, now)}
    result = {"generated": now.isoformat(timespec="seconds"), "region": region, "hours": hours, "groups": {}}
    for name, ids in groups.items():
        rows = sorted((ranked[i] for i in ids if i in ranked), key=lambda x: x["vph"], reverse=True)
        result["groups"][name] = rows[:20]
    return result


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--hours", type=int, default=48)
    ap.add_argument("--region", default="KR")
    ap.add_argument("--lang", default="ko")
    ap.add_argument("--topic", action="append", default=[])
    ap.add_argument("--out", default=str(ROOT / "data" / "trends.json"))
    a = ap.parse_args()
    data = collect(a.hours, a.region, a.lang, a.topic or ["AI"])
    Path(a.out).write_text(json.dumps(data, ensure_ascii=False, indent=1))
    for name, rows in data["groups"].items():
        print(f"[{name}] {len(rows)}개")
        for r in rows[:5]:
            print(f"  {r['vph']:>8,}/시간  {r['views']:>10,}회  {r['title'][:40]}")
    print("saved", a.out)
