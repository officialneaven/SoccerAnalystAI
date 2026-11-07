#!/usr/bin/env python3
"""Build the local viewer-3d project from the shared template.

Project layout (loads locally via any static server, no base64 bloat):
  viewer-3d/index.html   (HUD + local importmap + app.js)
  viewer-3d/app.js        (viewer logic, URL-based GLB loading)
  viewer-3d/libs/         (three + addons + draco decoder)
  viewer-3d/models/       (player.glb, stadium.glb [Draco, 7.35MB])
  viewer-3d/serve.sh      (python http.server)
"""
import pathlib, re, shutil

BASE = pathlib.Path.home() / "workspace" / "SoccerAnalystAI"
TPL = (BASE / "viz3d" / "template-model-stadium.html").read_text()
PROJ = BASE / "viewer-3d"

# ---- libs ----
VENDOR = BASE / "viz3d" / "vendor"
for src, dst in [
    (VENDOR / "three.module.js", PROJ / "libs" / "three.module.js"),
    (VENDOR / "OrbitControls.js", PROJ / "libs" / "controls" / "OrbitControls.js"),
    (VENDOR / "GLTFLoader.js", PROJ / "libs" / "loaders" / "GLTFLoader.js"),
    (VENDOR / "DRACOLoader.js", PROJ / "libs" / "loaders" / "DRACOLoader.js"),
    (VENDOR / "BufferGeometryUtils.js", PROJ / "libs" / "utils" / "BufferGeometryUtils.js"),
    (VENDOR / "SkeletonUtils.js", PROJ / "libs" / "utils" / "SkeletonUtils.js"),
    (VENDOR / "FBXLoader.js", PROJ / "libs" / "loaders" / "FBXLoader.js"),
    (VENDOR / "fflate.module.js", PROJ / "libs" / "libs" / "fflate.module.js"),
    (VENDOR / "NURBSCurve.js", PROJ / "libs" / "curves" / "NURBSCurve.js"),
    (VENDOR / "NURBSUtils.js", PROJ / "libs" / "curves" / "NURBSUtils.js"),
]:
    dst.parent.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(src, dst)
# DRACOLoader's sibling import of BufferGeometryUtils is relative ('../utils/...')
# from loaders/ -> utils/ : matches libs/utils/ layout. Verify:
draco_txt = (PROJ / "libs" / "loaders" / "DRACOLoader.js").read_text()
assert "BufferGeometryUtils" not in draco_txt or "../utils/BufferGeometryUtils.js" in draco_txt, "DRACOLoader relative import mismatch"

# ---- models ----
(PROJ / "models").mkdir(exist_ok=True)
shutil.copyfile(BASE / "viz3d" / "tools" / "player-nodraco.glb", PROJ / "models" / "player.glb")
# /tmp bi xoa sau moi lan runtime restart nen khong tin duoc: giu file Draco
# san co trong project, neu chua co thi tao lai tu file goc o repos.
_stad = PROJ / "models" / "stadium.glb"
if pathlib.Path("/tmp/hoaxuan-draco.glb").exists():
    shutil.copyfile("/tmp/hoaxuan-draco.glb", _stad)
elif not _stad.exists():
    import subprocess
    subprocess.run([str(BASE / "viz3d" / "tools" / "node_modules" / ".bin" / "gltf-transform"),
                    "draco", str(BASE / "repos" / "Stadium" / "hoa_xuan_stadium.glb"),
                    str(_stad)], check=True)

# ---- app.js : template module body with URL loading ----
body = TPL.split('<script type="module">', 1)[1].split('</script>', 1)[0]
body = body.replace(
    'import { GLTFLoader } from \'three/addons/loaders/GLTFLoader.js\';',
    'import { GLTFLoader } from \'three/addons/loaders/GLTFLoader.js\';\nimport { DRACOLoader } from \'three/addons/loaders/DRACOLoader.js\';')
old_consts = re.search(r'const PLAYER_B64 = "__PLAYER_GLB_B64__";\nconst STADIUM_B64 = "__STADIUM_GLB_B64__";\n', body)
assert old_consts, "B64 consts not found"
body = body.replace(old_consts.group(0), '')
# Template dung ten goi cua ban single-file cu (SkeletonUtilsClone); ban module
# dung import chuan cua three.
body = body.replace(
  "import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';",
  "import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';\nimport * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';")
body = body.replace("SkeletonUtilsClone(", "SkeletonUtils.clone(")
old_helper = re.search(r"function b64ToBuffer\(b64\)\{.*?\n\}\n", body, flags=re.S)
assert old_helper, "b64ToBuffer helper not found"
body = body.replace(old_helper.group(0), '')
old_load = """function loadGlb(b64){
  return new Promise((resolve, reject) => {
    new GLTFLoader().parse(b64ToBuffer(b64), '', resolve, reject);
  });
}"""
assert old_load in body, "loadGlb not found"
body = body.replace(old_load, """const playerLoader = new GLTFLoader();
const dracoLoader = new DRACOLoader();
dracoLoader.setDecoderPath('./libs/draco/');
const stadiumLoader = new GLTFLoader();
stadiumLoader.setDRACOLoader(dracoLoader);
function loadGlb(url, loader){
  return loader.loadAsync(url);
}""")
old_all = "Promise.all([loadGlb(STADIUM_B64), loadGlb(PLAYER_B64)])"
assert old_all in body, "Promise.all not found"
body = body.replace(old_all, "Promise.all([loadGlb('./models/stadium.glb', stadiumLoader), loadGlb('./models/player.glb', playerLoader)])")
assert "B64" not in body and "b64ToBuffer" not in body
body += "\nwindow.setMode = setMode;\n"
(PROJ / "app.js").write_text(body)

# ---- index.html : template head/HUD + local importmap ----
head = TPL.split('<script type="module">', 1)[0]
head = re.sub(r'<script type="importmap">.*?</script>',
    '<script type="importmap">\n{"imports":{\n  "three":"./libs/three.module.js",\n  "three/addons/":"./libs/"\n}}\n</script>', head, flags=re.S)
index = head + '<script type="module" src="./app.js"></script>\n</body>\n</html>\n'
assert "cdn.jsdelivr.net" not in index
(PROJ / "index.html").write_text(index)

# ---- anim picker: 24 clip FBX (symlink, khong copy 902MB) ----
import os
ANIM_SRC = BASE / "refs" / "ANIMATIONS" / "ANIMATIONS"
ANIM_DST = PROJ / "models" / "anim"
ANIM_DST.mkdir(parents=True, exist_ok=True)
CLIP_FILES = sorted(f.name for f in ANIM_SRC.glob("*.fbx"))
assert len(CLIP_FILES) == 24, f"expected 24 clips, got {len(CLIP_FILES)}"
for name in CLIP_FILES:
    link = ANIM_DST / name
    if link.is_symlink() or link.exists():
        link.unlink()
    os.symlink(f"../../../refs/ANIMATIONS/ANIMATIONS/{name}", link)

app = (PROJ / "app.js").read_text()
app = app.replace(
    "import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';",
    "import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';\nimport { FBXLoader } from 'three/addons/loaders/FBXLoader.js';")
app = app.replace(
    "    if (clips['sk.idle.anim']){\n      const mixer",
    "    if (clips['sk.idle.anim']){\n      idleClip = idleClip || clips['sk.idle.anim'];\n      const mixer")
old_mix = "const mixers = [];"
assert old_mix in app
app = app.replace(old_mix, """const mixers = [];
let idleClip = null;
const ANIM_CLIPS = %r;
const fbxLoader = new FBXLoader();
const clipCache = {};
// Map ten xuong FBX (khong tien to) sang GLB (mixamorig5:); FBX Mixamo luu
// don vi cm nen neu track position lon hon ~5 thi doi sang m (x0.01).
// NGUYEN NHAN LOI TAY GIO (2026-10-31): ten xuong luc chay KHONG co dau ':'
// ('mixamorig5LeftArm') trong khi ten trong file GLB co dau ':' — cach map cu
// gan 'mixamorig5:LeftArm' nen track khong bam vao xuong nao, cau thu dung
// yen o tu the goc (T-pose, tay dang ngang). Tu nay map theo ten xuong THAT
// luc chay: tim bone co ten ket thuc bang ten FBX, track nao khong co bone
// thi bo qua (dem vao skipped).
function retargetClip(clip, targetRoot){
  let posScale = 1;
  for (const t of clip.tracks){
    if (t.name.endsWith('.position')){
      let mx = 0;
      for (const v of t.values) mx = Math.max(mx, Math.abs(v));
      if (mx > 5) posScale = 0.01;
    }
  }
  const liveBones = new Set();
  if (targetRoot) targetRoot.traverse(o => { if (o.isBone) liveBones.add(o.name); });
  const nameMap = {};
  let skipped = 0;
  const tracks = [];
  for (const t of clip.tracks){
    const dot = t.name.indexOf('.');
    const bone = dot >= 0 ? t.name.slice(0, dot) : t.name;
    const prop = dot >= 0 ? t.name.slice(dot) : '';
    if (!(bone in nameMap)){
      let match = null;
      for (const n of liveBones){ if (n === bone || n.endsWith(bone)) { match = n; break; } }
      nameMap[bone] = match;
    }
    if (!nameMap[bone]){ skipped++; continue; }
    const nt = t.clone();
    nt.name = nameMap[bone] + prop;
    if (prop === '.position' && posScale !== 1){
      for (let i = 0; i < nt.values.length; i++) nt.values[i] *= posScale;
    }
    tracks.push(nt);
  }
  const out = new THREE.AnimationClip(clip.name, clip.duration, tracks);
  out.userData = { posScale, srcTracks: clip.tracks.length, skipped };
  return out;
}
async function playAnim(file){
  const st = document.getElementById('status');
  try {
    if (!file){
      for (const m of mixers){ m.stopAllAction(); if (idleClip) m.clipAction(idleClip).play(); }
      const ce0 = document.getElementById('counts');
      if (ce0) ce0.textContent = 'Da tai: san Hoa Xuan + 22 cau thu (dong tac dung yen). Bong o giua san.';
      window.__animInfo = { file: null };
      return;
    }
    if (st){ st.style.display = 'block'; st.textContent = 'Dang tai clip ' + file + '...'; }
    let clip = clipCache[file];
    if (!clip){
      const g = await fbxLoader.loadAsync('./models/anim/' + encodeURIComponent(file));
      if (!g.animations.length) throw new Error('FBX khong co animation');
      const root = mixers.length ? mixers[0].getRoot() : null;
      clip = retargetClip(g.animations[0], root);
      clipCache[file] = clip;
    }
    for (const m of mixers){ m.stopAllAction(); m.clipAction(clip).play(); }
    window.__currentClip = clip;
    const ce = document.getElementById('counts');
    if (ce) ce.textContent = 'Dang chay clip: ' + file + ' (ca 22 cau thu).';
    window.__animInfo = { file, duration: clip.duration, tracks: clip.tracks.length, posScale: clip.userData.posScale, skipped: clip.userData.skipped };
    if (st) st.style.display = 'none';
  } catch (e){
    if (st){ st.style.display = 'block'; st.textContent = 'Khong chay duoc clip: ' + (e.message || e); }
    window.__animInfo = { file, error: String((e && e.message) || e) };
  }
}
window.playAnim = playAnim;
window.__mixers = mixers;
window.__labels = labels;
window.__currentClip = null;
""" % (CLIP_FILES,))
app += """
// Dropdown chon clip.
(function(){
  const sel = document.getElementById('animSel');
  if (!sel) return;
  for (const f of ANIM_CLIPS){
    const o = document.createElement('option');
    o.value = f; o.textContent = f.replace(/\\.fbx$/i, '');
    sel.appendChild(o);
  }
  sel.onchange = () => playAnim(sel.value);
})();
"""
(PROJ / "app.js").write_text(app)

idx = (PROJ / "index.html").read_text()
idx = idx.replace(
    '<button id="btnSpin">Xoay quanh sân</button>',
    '<button id="btnSpin">Xoay quanh sân</button>\n  <select id="animSel" title="Dong tac cho cau thu"><option value="">Dong tac: Dung yen</option></select>')
idx = idx.replace(
    '</style>',
    '#btns select{background:linear-gradient(180deg,rgba(30,30,30,.75),rgba(0,0,0,.6));color:#fff;border:1px solid #55765c;border-radius:8px;padding:8px 12px;cursor:pointer;font-size:13px;max-width:220px}\n</style>')
(PROJ / "index.html").write_text(idx)

(PROJ / "serve.sh").write_text(
    '#!/bin/bash\n# Chay viewer local: mo http://127.0.0.1:8892/ tren trinh duyet\ncd "$(dirname "$0")"\npython3 -m http.server 8892 --bind 127.0.0.1\n')
(PROJ / "serve.sh").chmod(0o755)
(PROJ / "README.md").write_text(
    "# Viewer 3D MU vs Arsenal — du an load local\n\n"
    "## Chay\n\n```bash\n./serve.sh\n# mo http://127.0.0.1:8892/ tren trinh duyet\n```\n\n"
    "Lu y: mo truc tiep bang file:// se KHONG tai duoc mo hinh (trinh duyet chan fetch file://).\n"
    "Bat buoc chay qua server local (lenh tren) hoac bat ky static server nao.\n\n"
    "## File\n\n- `index.html` + `app.js`: giao dien + logic viewer (ten theo ti le anh Haaland,\n"
    "  camera truyen hinh / theo bong / doc san / gan cau thu).\n"
    "- `models/player.glb` (4.1MB): cau thu xuong khop tu repo football-match-viewer.\n"
    "- `models/stadium.glb` (7.4MB): san Hoa Xuan, nen Draco (goc 84MB).\n"
    "- `libs/`: three r160 + addons + bo giai ma Draco.\n"
    "\n"
    "## Dong tac (24 clip FBX)\n\n"
    "Chon clip o dropdown goc phai tren, clip se chay tren ca 22 cau thu.\n"
    "File FBX goc nam o `../refs/ANIMATIONS/ANIMATIONS/` (902MB), thu muc\n"
    "`models/anim/` chi chua symlink toi do, khong copy, nen copy du an di\n"
    "noi khac phai copy kem ca thu muc refs. Clip Mixamo: ten xuong duoc map\n"
    "sang `mixamorig5:` cua model GLB, don vi cm doi sang m khi can.\n")
total = sum(p.stat().st_size for p in PROJ.rglob("*") if p.is_file())
print(f"project OK, total {total/1e6:.1f} MB")
for p in sorted(PROJ.rglob("*")):
    if p.is_file():
        print(f"  {p.relative_to(PROJ)} {p.stat().st_size/1e6:.2f} MB")
