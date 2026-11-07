#!/usr/bin/env python3
"""Analyse P13 canonical screenshots (no browser needed).
- cyan centroid: pixels near the P12 ball marker colour #00d5ff
  (R<80, G 150..255, B>200) -> centroid as fraction of width/height.
- pixdiff: % of pixels differing between two images (lock test).
Usage: analyze-p13.py <checks-dir>
"""
import json
import sys
from pathlib import Path

from PIL import Image


def cyan_centroid(path):
    im = Image.open(path).convert("RGB")
    w, h = im.size
    px = im.load()
    xs, ys, n = 0, 0, 0
    # sample every pixel (images <= 1280x720, fast enough)
    for y in range(h):
        for x in range(w):
            r, g, b = px[x, y]
            if r < 80 and 150 <= g <= 255 and b > 200:
                xs += x
                ys += y
                n += 1
    if n == 0:
        return {"n": 0, "cx": None, "cy": None}
    return {"n": n, "cx": round(xs / n / w, 3), "cy": round(ys / n / h, 3)}


def pixdiff(a, b):
    ia = Image.open(a).convert("RGB")
    ib = Image.open(b).convert("RGB")
    if ia.size != ib.size:
        return {"error": f"size mismatch {ia.size} vs {ib.size}"}
    w, h = ia.size
    pa, pb = ia.load(), ib.load()
    diff = 0
    total = w * h
    for y in range(h):
        for x in range(w):
            r1, g1, b1 = pa[x, y]
            r2, g2, b2 = pb[x, y]
            if abs(r1 - r2) + abs(g1 - g2) + abs(b1 - b2) > 30:
                diff += 1
    return {"diff_pct": round(100.0 * diff / total, 2), "diff_px": diff, "total_px": total}


def main():
    d = Path(sys.argv[1])
    out = {}
    for name in sorted(p.name for p in d.glob("p13c-*.png")):
        out[name] = {"cyan": cyan_centroid(d / name)}
    a, b = d / "p13c-tv-desktop.png", d / "p13c-lock-after-desktop.png"
    if a.exists() and b.exists():
        out["lock_pixdiff_tv_vs_after_drag"] = pixdiff(a, b)
    print(json.dumps(out, indent=2))
    (d / "analyze-p13.json").write_text(json.dumps(out, indent=2))


if __name__ == "__main__":
    main()
