#!/usr/bin/env python3
"""Assemble the single-file model+stadium viewer.

Everything is inlined into ONE <script type="module"> so the file works
offline (the headless browser cannot reach CDNs):
  three.module.js + OrbitControls + BufferGeometryUtils + GLTFLoader
  (their `from 'three'` imports are stripped; the names are already in
  scope from three.module.js) + app code + base64 GLBs.
"""
import base64, pathlib, re

BASE = pathlib.Path.home() / "workspace" / "SoccerAnalystAI"
VENDOR = BASE / "viz3d" / "vendor"
MODELS = BASE / "repos" / "Repos" / "football-match-viewer" / "public" / "models"
OUT = pathlib.Path.home() / "workspace" / "your_files" / "match-viz-3d" / "model-stadium.html"

def b64(path):
    return base64.b64encode(pathlib.Path(path).read_bytes()).decode()

def strip_three_imports(src: str) -> str:
    # Remove `import { ... } from 'three';` blocks (may span lines)
    src = re.sub(r"import\s*\{[^}]*\}\s*from\s*'three';", "", src)
    # Remove the BufferGeometryUtils relative import (inlined below too)
    src = re.sub(r"import\s*\{[^}]*\}\s*from\s*'[^']*BufferGeometryUtils\.js';", "", src)
    # Remove trailing `export { ... };` (illegal inside a block scope)
    src = re.sub(r"^\s*export\s*\{[^}]*\};?\s*$", "", src, flags=re.M)
    # Strip inline `export ` prefixes (`export function ...` etc.)
    src = re.sub(r"^export\s+", "", src, flags=re.M)
    assert "export" not in src, "leftover export in addon code"
    return src

def wrap(code: str, inner: str, outer: str) -> str:
    """Run addon code in its own block scope (avoids _ray-style collisions)
    and bridge one class/function out to the module scope."""
    return f"let _{outer};\n{{\n{code}\n_{outer} = {inner};\n}}\nconst {outer} = _{outer};\n"

three = (VENDOR / "three.module.js").read_text()
# Collect exported names from `export { A, B as C, ... };` statements
names = []
for m in re.finditer(r"export\s*\{([^}]*)\};", three):
    for part in m.group(1).split(","):
        part = part.strip()
        if not part:
            continue
        if " as " in part:
            orig, alias = [p.strip() for p in part.split(" as ")]
            names.append((alias, orig))
        else:
            names.append((part, part))
ns = "const THREE = {\n" + ",\n".join(f"  {a}: {o}" for a, o in names) + "\n};\n"
# Classic script (not a module): strip three's export statement too, so the
# whole bundle runs as one plain <script> — friendlier to phone webviews.
three = re.sub(r"^\s*export\s*\{[^}]*\};?\s*$", "", three, flags=re.M)

orbit = wrap(strip_three_imports((VENDOR / "OrbitControls.js").read_text()), "OrbitControls", "OrbitControls")
bufutils = wrap(strip_three_imports((VENDOR / "BufferGeometryUtils.js").read_text()), "toTrianglesDrawMode", "toTrianglesDrawMode")
skeleton = wrap(strip_three_imports((VENDOR / "SkeletonUtils.js").read_text()), "clone", "SkeletonUtilsClone")
gltf = wrap(strip_three_imports((VENDOR / "GLTFLoader.js").read_text()), "GLTFLoader", "GLTFLoader")

tpl = (BASE / "viz3d" / "template-model-stadium.html").read_text()
# Drop the CDN importmap block
tpl = re.sub(r'<script type="importmap">.*?</script>', '', tpl, flags=re.S)
# Strip the app's own import lines (names now in scope)
tpl = re.sub(r"^import .*?;\n", "", tpl, flags=re.M)
# Replace the module script open with the bundled code
bundle = (
    three + "\n" + ns + "\n"
    + orbit + "\n" + bufutils + "\n" + skeleton + "\n" + gltf + "\n"
)
tpl = tpl.replace('<script type="module">', '<script>\n' + bundle, 1)
tpl = tpl.replace("__PLAYER_GLB_B64__", b64(BASE / "viz3d" / "tools" / "player-nodraco.glb"))
# San Hoa Xuan (ba chon 2026-10-30): khong can giai Draco (extensionsRequired rong)
tpl = tpl.replace("__STADIUM_GLB_B64__", b64(BASE / "repos" / "Stadium" / "hoa_xuan_stadium.glb"))
assert "__PLAYER_GLB_B64__" not in tpl and "__STADIUM_GLB_B64__" not in tpl
assert "cdn.jsdelivr.net" not in tpl
OUT.parent.mkdir(parents=True, exist_ok=True)
OUT.write_text(tpl)
print(f"wrote {OUT} ({OUT.stat().st_size/1e6:.2f} MB, three exports: {len(names)})")
