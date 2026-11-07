"""Stream GSR 1st-half JSON from Google Drive mirror and extract one frame window.

Why streaming: the file is ~2.7 GB and the machine has 7.7 GB RAM; the
format doc itself warns against json.load (needs ~20 GB RAM). We parse
incrementally with ijson and stop once the window is fully seen (IF the
annotations are frame-ordered, which we verify on the fly).

Drive confirm flow: GET the uc page, parse the download-form hidden
inputs (id/export/confirm/uuid), then GET drive.usercontent.google.com
/download with those params and stream the response body.
"""
import json
import re
import sys

import ijson
import requests

GSR_FILE_ID = "18fRzxM5vEExz0WXOxVqGoOIPeEEFaur2"
# Target window: GSR frames 1589..1975 (match clock ~1:03.5 .. ~1:19.0).
# image_id in file is "3000001"-style: prefix 3 + 1-indexed 6-digit frame.
WIN_START = 1589
WIN_END = 1975
MAX_BYTES = 600_000_000  # safety cap; abort if window not seen by then


def confirmed_stream_url(sess):
    r = sess.get(
        "https://drive.google.com/uc",
        params={"export": "download", "id": GSR_FILE_ID},
        timeout=60,
    )
    r.raise_for_status()
    m = re.search(
        r'<form id="download-form" action="([^"]+)"[^>]*>(.*?)</form>',
        r.text,
        re.S,
    )
    if not m:
        # Small file path: content came back directly.
        return None
    action = m.group(1)
    params = dict(re.findall(r'name="([^"]+)" value="([^"]*)"', m.group(2)))
    return action, params


def main():
    sess = requests.Session()
    got = confirmed_stream_url(sess)
    if got is None:
        print("No confirm form; cannot stream", file=sys.stderr)
        sys.exit(2)
    action, params = got
    print("confirmed URL:", action, params)
    r = sess.get(action, params=params, stream=True, timeout=60)
    r.raise_for_status()
    print("stream status:", r.status_code, "content-type:", r.headers.get("Content-Type"))

    out = {}
    n_seen = 0
    n_obj = 0
    max_seen = 0
    monotonic = True
    prev = -1
    n_bytes = 0

    class CountingReader:
        def __init__(self, raw):
            self.raw = raw
            self.n = 0

        def read(self, size=-1):
            chunk = self.raw.read(size)
            self.n += len(chunk)
            return chunk

    reader = CountingReader(r.raw)
    try:
        for rec in ijson.items(reader, "annotations.item"):
            n_seen += 1
            iid = rec.get("image_id")
            try:
                frame = int(str(iid)) % 1000000
            except (TypeError, ValueError):
                continue
            if prev >= 0 and frame < prev:
                monotonic = False
            prev = frame
            max_seen = max(max_seen, frame)
            if rec.get("supercategory") == "object" and WIN_START <= frame <= WIN_END:
                n_obj += 1
                out.setdefault(frame, []).append(rec)
            if monotonic and frame > WIN_END:
                # Frames are ordered, so passing WIN_END means the whole
                # window has been scanned (frames with no object records
                # are legitimately empty, e.g. occlusions).
                print(f"window passed at image frame {frame}; stopping stream")
                break
            if reader.n > MAX_BYTES:
                print("safety byte cap hit; stopping stream")
                break
            if n_seen % 200000 == 0:
                print(f"seen {n_seen} annotations, {reader.n/1e6:.0f} MB, max frame {max_seen}, window frames {len(out)}")
    except Exception as e:
        print("stream parse stopped:", type(e).__name__, e)

    print(f"annotations seen: {n_seen}, object records in window: {n_obj}")
    print(f"window frames collected: {len(out)} of {WIN_END - WIN_START + 1}")
    print(f"monotonic image_id order: {monotonic}, max frame seen: {max_seen}")
    print(f"bytes streamed: {reader.n}")
    missing = [f for f in range(WIN_START, WIN_END + 1) if f not in out]
    print(f"frames with zero object records: {len(missing)} (first 20: {missing[:20]})")
    # Save compact extraction: frame -> list of (track, role, jersey, team, player_id, x, y)
    compact = {}
    for frame, recs in out.items():
        compact[frame] = [
            {
                "track": rec.get("track_id"),
                "role": (rec.get("attributes") or {}).get("role"),
                "jersey": (rec.get("attributes") or {}).get("jersey"),
                "team": (rec.get("attributes") or {}).get("team"),
                "player_id": (rec.get("attributes") or {}).get("player_id"),
                "x": float((rec.get("bbox_pitch") or {}).get("x_bottom_middle"))
                if (rec.get("bbox_pitch") or {}).get("x_bottom_middle") is not None
                else None,
                "y": float((rec.get("bbox_pitch") or {}).get("y_bottom_middle"))
                if (rec.get("bbox_pitch") or {}).get("y_bottom_middle") is not None
                else None,
            }
            for rec in recs
        ]
    with open("gsr-window-117093-1st.json", "w") as fh:
        json.dump({"window": [WIN_START, WIN_END], "frames": compact}, fh)
    print("saved gsr-window-117093-1st.json")


if __name__ == "__main__":
    main()
