#!/usr/bin/env python3
"""Pose v1 build step (NOT measurement-only): merge the 2 extract clips
(Dribble + Soccer Tackle) into ONE animation-only GLB sharing a single
skeleton, for the Cloudflare deploy (P14).

Adapted from measure-fbx2gltf/merge_anims.py (the 6-clip survey merge):
same method (copy only animation samplers' raw accessor bytes, remap
channel target nodes by NAME), but only the 2 clips v1 actually needs
(draft §3.3: 4 other clips already have embedded equivalents, ~0.13 MB
total, not 0.5 MB). Output: anims-only-2clips.glb in this dir.

Also extracts the slide RIG curve (root motion) from Soccer Tackle
into slide-rig.json: per-keyframe time + RIG Y + tilt-from-vertical
(degrees, relative to t=0). The viewer (P14) uses it for §2.3.8
RIG->group (group.position.y = RIG_Y(t) - RIG_Y(0), lean from tilt);
horizontal RIG X/Z is intentionally NOT shipped (timeline owns it).
"""
import json, struct, math
from pathlib import Path

HERE = Path(__file__).resolve().parent
MEASURE = HERE / "measure-fbx2gltf"
FILES = ["Dribble", "Soccer Tackle"]

def load_glb(p):
    d = open(p, "rb").read()
    assert d[:4] == b"glTF"
    clen, ctype = struct.unpack("<II", d[12:20])
    assert ctype == 0x4E4F534A
    j = json.loads(d[20:20 + clen])
    off = 20 + clen
    blen, btype = struct.unpack("<II", d[off:off + 8])
    assert btype == 0x004E4942
    return j, d[off + 8:off + 8 + blen]

def acc_bytes(j, bv, ai):
    a = j["accessors"][ai]
    b = j["bufferViews"][a["bufferView"]]
    start = b.get("byteOffset", 0) + a.get("byteOffset", 0)
    CS = {5120: 1, 5121: 1, 5122: 2, 5123: 2, 5125: 4, 5126: 4}
    NC = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4, "MAT4": 16}
    n = a["count"] * CS[a["componentType"]] * NC[a["type"]]
    return bv[start:start + n], a

def acc_values(j, bv, ai):
    a = j["accessors"][ai]
    b = j["bufferViews"][a["bufferView"]]
    start = b.get("byteOffset", 0) + a.get("byteOffset", 0)
    fmt = {5126: "f", 5123: "H", 5125: "I", 5121: "B", 5122: "h", 5120: "b"}[a["componentType"]]
    NC = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4, "MAT4": 16}
    n = a["count"] * NC[a["type"]]
    return struct.unpack("<" + fmt * n, bv[start:start + struct.calcsize("<" + fmt * n)])

def main():
    parsed = [load_glb(MEASURE / (f + ".glb")) for f in FILES]
    base_names = [n.get("name") for n in parsed[0][0]["nodes"]]
    for (j, _), f in zip(parsed, FILES):
        names = [n.get("name") for n in j["nodes"]]
        assert names == base_names, f"node list differs in {f}"
    print("node lists identical across 2 files:", len(base_names), "nodes")
    name_to_idx = {n: i for i, n in enumerate(base_names)}

    out_nodes = []
    for n in parsed[0][0]["nodes"]:
        # Drop mesh AND skin: the output is animation-only (no meshes,
        # no skins). Keeping "skin" would point at a skins array that
        # does not exist -> GLTFLoader.loadSkin throws
        # "Cannot read properties of undefined (reading '0')".
        c = {k: v for k, v in n.items() if k not in ("mesh", "skin")}
        out_nodes.append(c)

    out_buf = bytearray()
    out_bvs, out_accs, out_anims = [], [], []
    for (j, bv), fname in zip(parsed, FILES):
        anim = j["animations"][0]
        acc_map = {}
        for s in anim["samplers"]:
            for key in ("input", "output"):
                ai = s[key]
                if ai in acc_map:
                    continue
                raw, a = acc_bytes(j, bv, ai)
                pad = (-len(out_buf)) % 4
                out_buf += b"\x00" * pad
                off = len(out_buf)
                out_buf += raw
                nbv = len(out_bvs)
                out_bvs.append({"buffer": 0, "byteOffset": off, "byteLength": len(raw)})
                na = dict(a)
                na["bufferView"] = nbv
                na.pop("byteOffset", None)
                out_accs.append(na)
                acc_map[ai] = len(out_accs) - 1
        samplers = [{"input": acc_map[s["input"]], "output": acc_map[s["output"]],
                     "interpolation": s.get("interpolation", "LINEAR")} for s in anim["samplers"]]
        channels = []
        for c in anim["channels"]:
            src_node = j["nodes"][c["target"]["node"]].get("name")
            channels.append({"sampler": c["sampler"],
                "target": {"node": name_to_idx[src_node], "path": c["target"]["path"]}})
        out_anims.append({"name": fname, "samplers": samplers, "channels": channels})
        print(f"  {fname}: {len(anim['channels'])} channels, {len(samplers)} samplers -> acc {len(acc_map)}")

    out_j = {
        "asset": {"generator": "pose-v1-build", "version": "2.0"},
        "scene": 0,
        "scenes": [{"nodes": [0]}],
        "nodes": out_nodes,
        "animations": out_anims,
        "accessors": out_accs,
        "bufferViews": out_bvs,
        "buffers": [{"byteLength": len(out_buf)}],
    }
    js = json.dumps(out_j, separators=(",", ":")).encode()
    js += b" " * ((-len(js)) % 4)
    pad = (-len(out_buf)) % 4
    out_buf += b"\x00" * pad
    total = 12 + 8 + len(js) + 8 + len(out_buf)
    blob = struct.pack("<III", 0x46546C67, 2, total)
    blob += struct.pack("<II", len(js), 0x4E4F534A) + js
    blob += struct.pack("<II", len(out_buf), 0x004E4942) + bytes(out_buf)
    out_path = HERE / "anims-only-2clips.glb"
    out_path.write_bytes(blob)
    print("WROTE", out_path, len(blob), "bytes")
    print("  jsonChunk:", len(js), "binChunk:", len(out_buf))
    print("  animations:", len(out_anims), "accessors:", len(out_accs),
          "bufferViews:", len(out_bvs), "nodes:", len(out_nodes))

    # ---- Slide RIG curve (Soccer Tackle only) ----
    j, bv = parsed[1]  # Soccer Tackle
    anim = j["animations"][0]
    rig_t = rig_y = rig_tilt = None
    for c in anim["channels"]:
        node = j["nodes"][c["target"]["node"]].get("name")
        if node != "RIG":
            continue
        s = anim["samplers"][c["sampler"]]
        times = acc_values(j, bv, s["input"])
        vals = acc_values(j, bv, s["output"])
        if c["target"]["path"] == "translation":
            rig_t, rig_y = times, [vals[3 * i + 1] for i in range(len(times))]
        elif c["target"]["path"] == "rotation":
            def up(q):
                x, y, z, w = q
                return (2 * (x * y - z * w), 1 - 2 * (x * x + z * z), 2 * (y * z + x * w))
            tilts = []
            for i in range(len(times)):
                u = up(vals[4 * i:4 * i + 4])
                tilts.append(math.degrees(math.acos(max(-1, min(1, u[1])))))
            rig_tilt = tilts
    assert rig_t is not None and rig_y is not None and rig_tilt is not None, "RIG tracks missing"
    tilt0 = rig_tilt[0]
    rig = {
        "clip": "Soccer Tackle",
        "duration_s": round(rig_t[-1], 3),
        "y0_m": round(rig_y[0], 3),
        "y_min_m": round(min(rig_y), 3),
        "tilt0_deg": round(tilt0, 1),
        "tilt_max_deg": round(max(rig_tilt), 1),
        "times": [round(t, 3) for t in rig_t],
        # RIG Y in metres; tilt relative to t=0 in degrees (viewer applies
        # lean = -(tilt - tilt0) as group rotation.x — head trails the
        # feet-first slide; see IMPLEMENT-POSE-V1.md).
        "y_m": [round(y, 3) for y in rig_y],
        "tilt_rel_deg": [round(t - tilt0, 1) for t in rig_tilt],
    }
    rp = HERE / "slide-rig.json"
    rp.write_text(json.dumps(rig, indent=1))
    print("WROTE", rp, f"({len(rig['times'])} keys, y {rig['y0_m']}->{rig['y_min_m']}m, tilt rel max {max(rig['tilt_rel_deg'])} deg)")

if __name__ == "__main__":
    main()
