#!/usr/bin/env python3
"""Download Drive folders into ~/workspace/SoccerAnalystAI/repos, preserving structure.

Usage:
  python3 download-drive-repos.py inventory   # list only, print counts/sizes
  python3 download-drive-repos.py download    # full recursive download
Skips: .git internals (version metadata, not code) and Google-native files
(Docs/Sheets/Slides, which cannot be downloaded via alt=media).
"""
import json
import os
import subprocess
import sys

CLI = "/opt/hatch/bin/hatch_gws_cli"
DEST = "/home/hatch/workspace/SoccerAnalystAI/repos"

# (drive folder id, local name)
ROOTS = [
    ("1WW0ydLfVWur-omXwxl3hDtyqngBcudv_", "Repos"),
    ("1bhdLtWh8Wj_n62cMgE4rjY-Z06qGPTZa", "Stadium"),
]
SKIP_DIRS = {".git"}
GOOGLE_NATIVE = "application/vnd.google-apps."


def list_children(folder_id):
    items, page_token = [], None
    while True:
        params = {"q": f"'{folder_id}' in parents and trashed=false", "pageSize": 100}
        if page_token:
            params["pageToken"] = page_token
        out = subprocess.run(
            [CLI, "drive", "files", "list", "--params", json.dumps(params)],
            capture_output=True, text=True, timeout=120,
        )
        if out.returncode != 0:
            raise RuntimeError(f"list failed for {folder_id}: {out.stderr[:500]}")
        d = json.loads(out.stdout)
        items.extend(d.get("files", []))
        page_token = d.get("nextPageToken")
        if not page_token:
            return items


def walk(folder_id, rel, inv):
    for f in list_children(folder_id):
        name, mime = f["name"], f["mimeType"]
        if mime == "application/vnd.google-apps.folder":
            if name in SKIP_DIRS:
                inv["skipped_dirs"] += 1
                continue
            inv["folders"] += 1
            walk(f["id"], os.path.join(rel, name), inv)
        elif mime.startswith(GOOGLE_NATIVE):
            inv["skipped_native"].append(os.path.join(rel, name))
        else:
            inv["files"] += 1
            inv["bytes"] += int(f.get("size", 0) or 0)
            inv["file_list"].append((f["id"], os.path.join(rel, name), int(f.get("size", 0) or 0)))


def download_one(file_id, dest_path):
    os.makedirs(os.path.dirname(dest_path), exist_ok=True)
    if os.path.exists(dest_path) and os.path.getsize(dest_path) > 0:
        return "exists"
    out = subprocess.run(
        [CLI, "drive", "files", "get", "--params",
         json.dumps({"fileId": file_id, "alt": "media"}), "--output", dest_path],
        capture_output=True, text=True, timeout=600,
    )
    if out.returncode != 0 or not os.path.exists(dest_path):
        return f"FAILED: {out.stderr[:300]}"
    return "ok"


def download_tree(folder_id, local_name):
    """Walk one folder and download every file (except .git / native)."""
    inv = {"folders": 0, "files": 0, "bytes": 0, "skipped_dirs": 0,
           "skipped_native": [], "file_list": []}
    walk(folder_id, local_name, inv)
    print(f"tree {local_name}: folders={inv['folders']} files={inv['files']} "
          f"known_bytes={inv['bytes']} skipped_native={len(inv['skipped_native'])}", flush=True)
    ok = fail = 0
    for file_id, rel, size in inv["file_list"]:
        r = download_one(file_id, os.path.join(DEST, rel))
        if r in ("ok", "exists"):
            ok += 1
        else:
            fail += 1
            print(f"FAIL {rel}: {r}", flush=True)
        if (ok + fail) % 50 == 0:
            print(f"  progress: {ok+fail}/{len(inv['file_list'])}", flush=True)
    print(f"done {local_name}: ok={ok} failed={fail} total={len(inv['file_list'])}")


def main():
    if len(sys.argv) > 2 and sys.argv[1] == "download-one":
        download_tree(sys.argv[2], sys.argv[3])
        return
    mode = sys.argv[1] if len(sys.argv) > 1 else "inventory"
    inv = {"folders": 0, "files": 0, "bytes": 0, "skipped_dirs": 0,
           "skipped_native": [], "file_list": []}
    for fid, name in ROOTS:
        print(f"== walking {name} ({fid})", flush=True)
        walk(fid, name, inv)
    print(f"folders={inv['folders']} files={inv['files']} "
          f"known_bytes={inv['bytes']} ({inv['bytes']/1048576:.1f} MB) "
          f"skipped_git_dirs={inv['skipped_dirs']} skipped_native={len(inv['skipped_native'])}")
    if inv["skipped_native"]:
        print("native skipped:", *inv["skipped_native"][:20], sep="\n  ")
    if mode == "download":
        ok = fail = 0
        for file_id, rel, size in inv["file_list"]:
            dest = os.path.join(DEST, rel)
            r = download_one(file_id, dest)
            if r in ("ok", "exists"):
                ok += 1
            else:
                fail += 1
                print(f"FAIL {rel}: {r}", flush=True)
            if (ok + fail) % 200 == 0:
                print(f"  progress: {ok+fail}/{len(inv['file_list'])}", flush=True)
        print(f"downloaded ok={ok} failed={fail} total={len(inv['file_list'])}")
        with open(os.path.join(DEST, "_inventory.json"), "w") as fh:
            json.dump({k: v for k, v in inv.items() if k != "file_list"}, fh, indent=1)


if __name__ == "__main__":
    main()
