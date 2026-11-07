#!/usr/bin/env python3
"""Stream a GSR frame window from the Google Drive mirror (parameterized).

Reuses the Drive confirm flow from soccertrack-data/stream_gsr.py.
Usage:
  ~/tools/venv-doc/bin/python stream_gsr_window.py START END OUT.json
  e.g. stream_gsr_window.py 2500 4000 verify-window.json

Frames are 1-indexed GSR frames (25fps, half 1 = 1..67625).
Output: {"window": [START, END], "frames": {frame: [compact recs]}} —
same compact shape as soccertrack-data/gsr-window-117093-1st.json.
Stops as soon as the stream passes END (annotations are frame-ordered;
monotonicity is verified on the fly — if order breaks, we keep streaming
to the byte cap instead of trusting the early stop).
"""
import json
import re
import sys
import time

import ijson
import requests

GSR_FILE_ID = "18fRzxM5vEExz0WXOxVqGoOIPeEEFaur2"
MAX_BYTES = 3_000_000_000  # safety cap; full file is ~2.7 GB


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
        return None
    action = m.group(1)
    params = dict(re.findall(r'name="([^"]+)" value="([^"]*)"', m.group(2)))
    return action, params


def main():
    start, end = int(sys.argv[1]), int(sys.argv[2])
    out_path = sys.argv[3]
    t0 = time.time()
    sess = requests.Session()
    got = confirmed_stream_url(sess)
    if got is None:
        print("No confirm form; cannot stream", file=sys.stderr)
        sys.exit(2)
    action, params = got
    print("confirmed URL:", action, params, flush=True)
    r = sess.get(action, params=params, stream=True, timeout=60)
    r.raise_for_status()
    print("stream status:", r.status_code,
          "content-type:", r.headers.get("Content-Type"), flush=True)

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
            if rec.get("supercategory") == "object" and start <= frame <= end:
                n_obj += 1
                out.setdefault(frame, []).append(rec)
            if monotonic and frame > end:
                print(f"window passed at image frame {frame}; stopping stream",
                      flush=True)
                break
            if reader.n > MAX_BYTES:
                print("safety byte cap hit; stopping stream", flush=True)
                break
            if n_seen % 200000 == 0:
                print(f"seen {n_seen} annotations, {reader.n/1e6:.0f} MB, "
                      f"max frame {max_seen}, window frames {len(out)}, "
                      f"elapsed {time.time()-t0:.0f}s", flush=True)
    except Exception as e:
        print("stream parse stopped:", type(e).__name__, e)

    print(f"annotations seen: {n_seen}, object records in window: {n_obj}")
    print(f"window frames collected: {len(out)} of {end - start + 1}")
    print(f"monotonic image_id order: {monotonic}, max frame seen: {max_seen}")
    print(f"bytes streamed: {reader.n} ({reader.n/1e6:.1f} MB) in "
          f"{time.time()-t0:.1f}s = {reader.n/max(time.time()-t0,1)/1e6:.2f} MB/s")
    missing = [f for f in range(start, end + 1) if f not in out]
    print(f"frames with zero object records: {len(missing)} (first 20: {missing[:20]})")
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
    with open(out_path, "w") as fh:
        json.dump({"window": [start, end], "frames": compact}, fh)
    print(f"saved {out_path}")


if __name__ == "__main__":
    main()
