#!/usr/bin/env python3
"""Build the Cloudflare deploy dir from viewer-3d (canonical files untouched).

Copies demo-timeline.html -> public/index.html, demo-timeline.js (patched),
libs/, models/*.glb, energy-gauge-v3/*.svg, and the full-match timeline.
Patches (deploy-only, each verified to apply exactly once):
  P1 default timeline -> mu-ars-full-seed3.json
  P2 runtime interpolation for 1 fps frames (applyFrameAt) + callers
  P3 match-clock MM:SS in tlabel
  P4 live score element + updater
  P5 goal-jump buttons
  P6 FBX preload -> GLB-idle mapping (no 39MB FBX on Cloudflare)
  P7 HTML: title/warn/detail/scorelabel/goals row/4x button
"""
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent  # SoccerAnalystAI/
SRC = ROOT / "viewer-3d"
DST = Path(__file__).resolve().parent / "public"
TIMELINE = "mu-ars-full-seed3.json"


def replace_once(text: str, old: str, new: str, name: str) -> str:
    n = text.count(old)
    if n != 1:
        sys.exit(f"PATCH FAIL {name}: found {n} occurrences (expected 1)")
    return text.replace(old, new)


def main() -> None:
    if DST.exists():
        shutil.rmtree(DST)
    (DST / "timelines").mkdir(parents=True)
    (DST / "models").mkdir(parents=True)
    shutil.copytree(SRC / "libs", DST / "libs")
    shutil.copytree(SRC / "energy-gauge-v3", DST / "energy-gauge-v3")
    for f in ("player.glb", "stadium.glb"):
        shutil.copy2(SRC / "models" / f, DST / "models" / f)
    shutil.copy2(SRC / "timelines" / TIMELINE, DST / "timelines" / TIMELINE)

    js = (SRC / "demo-timeline.js").read_text()

    # P1: default timeline
    js = replace_once(
        js,
        "? TIMELINE_PARAM : 'mu-bou-sample-buildup-10s.json';",
        "? TIMELINE_PARAM : 'mu-ars-full-seed3.json';",
        "P1",
    )

    # P3 helper: match-clock formatter (insert after TIMELINE_FILE const block)
    js = replace_once(
        js,
        "const statusEl = document.getElementById('status');",
        "const fmtT = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;\n"
        "const statusEl = document.getElementById('status');",
        "P3-helper",
    )
    # P3: tlabel MM:SS
    js = replace_once(
        js,
        "tlabel.textContent = `t = ${f.t.toFixed(1)}s / ${timeline.meta.duration_s.toFixed(1)}s`;",
        "tlabel.textContent = `t = ${fmtT(f.t)} / ${fmtT(timeline.meta.duration_s)}`;",
        "P3",
    )

    # P2: interpolation wrapper, inserted right after applyFrame's closing.
    # applyFrame ends just before "function seek(t){". Anchor on that.
    interp = """
// DEPLOY (full-match, 1 fps frames): interpolate positions/ball
// linearly between adjacent 1-sec frames at runtime — the same
// math the 10 fps exporter used offline. Labels/phases/segments
// still use the nearest frame (round(t)); only positions/ball
// are lerped, headings stay nearest-frame (no wraparound risk).
let goalCache = null;
function updateScore(t){
  const el = document.getElementById('scorelabel');
  if (!el || !timeline) return;
  if (!goalCache) goalCache = timeline.events.filter((e) => e.action === 'goal');
  let h = 0, a = 0;
  for (const g of goalCache){
    if (g.t > t + 1e-6) break;
    if (g.player && g.player.startsWith('MU_')) h++;
    else if (g.player && g.player.startsWith('ARS_')) a++;
  }
  el.textContent = `MU ${h}–${a} ARS`;
}
function applyFrameAt(t){
  if (!timeline) return;
  const fi = Math.max(0, Math.min(timeline.frames.length - 1, Math.round(t)));
  applyFrame(fi);
  const i0 = Math.max(0, Math.min(timeline.frames.length - 2, Math.floor(t)));
  const frac = Math.max(0, Math.min(1, t - i0));
  if (frac !== 0){
    const f0 = timeline.frames[i0], f1 = timeline.frames[i0 + 1];
    if (f0 && f1){
      const m1 = new Map(f1.players.map((q) => [q.id, q]));
      for (const fp of f0.players){
        const p = players[fp.id]; const q = m1.get(fp.id);
        if (!p || !q) continue;
        p.group.position.set(fp.x + (q.x - fp.x) * frac, 0, fp.z + (q.z - fp.z) * frac);
      }
      if (f0.ball && f1.ball) ballGroup.position.set(
        f0.ball.x + (f1.ball.x - f0.ball.x) * frac,
        (f0.ball.y ?? 0) + ((f1.ball.y ?? 0) - (f0.ball.y ?? 0)) * frac,
        f0.ball.z + (f1.ball.z - f0.ball.z) * frac);
    }
  }
  updateScore(t);
}
"""
    js = replace_once(js, "function seek(t){\n  curT = Math.max(0, Math.min(timeline.meta.duration_s, t));\n  applyFrame(Math.round(curT * 10));",
                      interp + "function seek(t){\n  curT = Math.max(0, Math.min(timeline.meta.duration_s, t));\n  applyFrameAt(curT);",
                      "P2-seek")
    # P2: animate() caller + init caller
    js = replace_once(js, "    applyFrame(Math.round(curT * 10));\n  }\n  for (const id in players) players[id].mixer.update",
                      "    applyFrameAt(curT);\n  }\n  for (const id in players) players[id].mixer.update",
                      "P2-animate")
    js = replace_once(js, "    buildSegments();\n    applyFrame(0);",
                      "    buildSegments();\n    buildGoalButtons();\n    applyFrameAt(0);",
                      "P2-init")
    # P5: goal-jump buttons builder (insert before the init IIFE)
    goal_btns = """
// DEPLOY: goal-jump buttons (seek to 10s before each goal, then play).
function buildGoalButtons(){
  const box = document.getElementById('goals');
  if (!box || !timeline) return;
  const goals = timeline.events.filter((e) => e.action === 'goal');
  if (!goals.length){ box.textContent = 'Không có bàn thắng.'; return; }
  for (const g of goals){
    const b = document.createElement('button');
    const team = g.player && g.player.startsWith('MU_') ? 'MU' : 'ARS';
    const who = g.player ? g.player.replace(/^[A-Z]+_\\d+_/, '') : '';
    b.textContent = `⚽ ${fmtT(g.t)} ${team} ${who}`;
    b.onclick = () => { seek(Math.max(0, g.t - 10)); if (!playing) btnPlay.click(); };
    box.appendChild(b);
  }
}
"""
    js = replace_once(js, "(async () => {", goal_btns + "\n(async () => {", "P5")

    # P6: FBX preload -> GLB-idle mapping
    old_preload = """    // Preload cac clip xuat hien trong timeline (6 clip), ghi loi that, khong thay the lang.
    const need = [...new Set(tl.frames.flatMap(f => f.players.map(q => q.anim)))];
    const root0 = Object.values(players)[0].group;
    for (const file of need){
      try {
        statusEl.textContent = 'Đang tải clip ' + file + '…';
        const g = await fbxLoader.loadAsync('./models/anim/' + encodeURIComponent(file));
        if (!g.animations.length) throw new Error('FBX không có animation');
        const clip = retargetClip(g.animations[0], root0);
        clipCache[file] = clip;
      } catch (e){
        const msg = file + ': ' + (e.message || e);
        clipErrors.push(msg);
        console.error('[demo-timeline] clip failed:', msg);
      }
    }
    if (clipErrors.length) statusEl.textContent = 'Lỗi clip: ' + clipErrors.join(' | ');
    else statusEl.textContent = 'Đã tải đủ clip. Nhấn Phát để xem timeline.';
    statusEl.style.color = clipErrors.length ? '#ffb3b3' : '#b6ffbf';"""
    new_preload = """    // DEPLOY: khong deploy clip FBX (moi file ~39MB, vuot gioi han
    // file Cloudflare) — map moi anim ve idle clip cua model GLB,
    // chuyen dong + bong van dung timeline that. Khong fetch FBX
    // de khong gay 6 loi 404 vo ich; setAction se chay idle lang.
    const need = [...new Set(tl.frames.flatMap(f => f.players.map(q => q.anim)))];
    for (const file of need){ if (glbIdle) clipCache[file] = glbIdle; }
    statusEl.textContent = 'Clip hành động FBX không deploy kèm (mỗi file ~39MB) — cầu thủ dùng dáng idle, chuyển động + bóng đúng timeline engine. Nhấn Phát để xem.';
    statusEl.style.color = '#ffd166';"""
    js = replace_once(js, old_preload, new_preload, "P6")

    # P8 (2026-11-02, theo verdict cua Danny "ao hai doi trung mau"):
    # MU do (0xd00027) va ARS do (0xEF0107) trung nhau — ARS chuyen
    # sang ao vang san khach (quan navy) cho phan biet ngay.
    js = replace_once(
        js,
        "'ARS': [0xEF0107, 0xffffff, 0xEF0107, 0xEF0107]",
        "'ARS': [0xF7D117, 0x0A1E3C, 0xF7D117, 0xF7D117]",
        "P8",
    )

    # P9 (2026-11-02, "goc cam chua giong" + "zoom sau vao nua" +
    # "phong vien quay trong san"): camera NGOAI san la sai —
    # phong vien ngoi trong khan dai. Vong 1 (0,45,90) FOV 50 ngoai
    # san: thay du san nhung nhu anh showcase (v2-shot-t0.jpg).
    # Vong 2 (0,30,120) FOV 40 te hon: tuong ngoai san che het
    # (v2-cam2-t0.jpg), da loai. Vong 3 (dang dung): camera TRONG
    # long san, giua san, cao 25m, cach bien doc 11m (z=45), FOV 40
    # — vua trong san vua zoom sau: be ngang thay ~67m (thay vi
    # 110m), cau thu ~4.8% chieu cao khung (thay vi 1.9%).
    # Rui ro: neu hinh khan dai gan chan thi phai len cao hon
    # (phuong an du phong (0,32,48)). Nguoi xem van orbit/zoom
    # tuy y; dien thoai doc can xoay ngang.
    js = replace_once(js, "new THREE.PerspectiveCamera(30,", "new THREE.PerspectiveCamera(40,", "P9-fov")
    js = replace_once(js, "camera.position.set(0, 26, 40);", "camera.position.set(0, 25, 45);", "P9-pos")

    # P10 (2026-11-02, "3D nhin chan" phan anh sang phang): bat bong
    # do — mat troi do bong, san nhan bong, cau thu do bong. Chi
    # cau thu cast (khong cho ca san van dong cast de nhe may).
    js = replace_once(js, "renderer.shadowMap.enabled = false;",
                      "renderer.shadowMap.enabled = true;\nrenderer.shadowMap.type = THREE.PCFSoftShadowMap;", "P10-renderer")
    js = replace_once(js, "scene.add(sun);",
                      "sun.castShadow = true;\nsun.shadow.mapSize.set(2048, 2048);\nsun.shadow.camera.left = -80; sun.shadow.camera.right = 80;\nsun.shadow.camera.top = 80; sun.shadow.camera.bottom = -80;\nsun.shadow.camera.near = 10; sun.shadow.camera.far = 300;\nsun.shadow.bias = -0.0001; sun.shadow.normalBias = 0.8;\nscene.add(sun);", "P10-sun")
    js = replace_once(js, "o.receiveShadow = false", "o.receiveShadow = true", "P10-ground")
    js = replace_once(js, "      p.add(makeCursor(kit[3]));",
                      "      p.add(makeCursor(kit[3]));\n      p.traverse(o => { if (o.isMesh) o.castShadow = true; });", "P10-players")

    # P11 (2026-11-02, "3D nhin chan" phan chuyen dong chet): nhun
    # nhe theo toc do chay giua 2 frame (chi trong applyFrameAt
    # cua ban deploy; bien do <=4.5cm, khong anh huong so lieu).
    js = replace_once(js, "        p.group.position.set(fp.x + (q.x - fp.x) * frac, 0, fp.z + (q.z - fp.z) * frac);",
                      "        const dx = q.x - fp.x, dz = q.z - fp.z;\n        const spd = Math.hypot(dx, dz); // m/s (frame cach nhau 1s)\n        const bob = spd > 0.5 ? Math.abs(Math.sin(t * Math.PI * 2 * Math.min(spd / 1.1, 3.2))) * (spd > 2 ? 0.045 : 0.02) : 0;\n        p.group.position.set(fp.x + dx * frac, bob, fp.z + dz * frac);", "P11")

    (DST / "demo-timeline.js").write_text(js)

    # ---- HTML ----
    html = (SRC / "demo-timeline.html").read_text()
    html = replace_once(html, "<title>Demo timeline 10s — MU vs Bournemouth (mẫu)</title>",
                        "<title>MU vs Arsenal — Mô phỏng FULL TRẬN (engine hiện tại, seed 3)</title>", "H-title")
    html = replace_once(html, "<h1 style=\"flex:1\">Demo timeline 10 giây — MU vs Bournemouth</h1>",
                        "<h1 style=\"flex:1\">MU vs Arsenal — Mô phỏng FULL TRẬN (engine hiện tại, seed 3)</h1>", "H-h1")
    html = replace_once(html, "<p class=\"warn\">Bản mẫu, số liệu mẫu, không phải tracking thật (SAMPLE_ONLY_NOT_REAL_DATA).</p>",
                        "<p class=\"warn\">MÔ PHỎNG FULL TRẬN — KHÔNG PHẢI TRẬN THẬT: engine mô phỏng từ fixture FM84 (seed 3), tỉ số chung cuộc MU 2–3 Arsenal. Chuyển động + bóng đúng timeline engine; clip hành động FBX không deploy kèm nên cầu thủ dùng dáng idle.</p>", "H-warn")
    html = replace_once(html, "<p>Pha bóng mẫu: CB → DM → CM → biên trái → LW dẫn bóng → chuyền cho ST + 1 pha xoạc của DM đội khách.</p>",
                        "<p>Trận full 90 phút, 5 bàn thắng (Saka 2:25, Šeško 15:36, Amad 58:33, Havertz 77:39, Tzolis 84:46). Timeline 1 khung hình/giây, viewer nội suy mượt ở runtime (cùng công thức exporter 10fps dùng offline). Tỉ số trực tiếp hiện ở thanh điều khiển; nút dưới cùng nhảy thẳng tới trước mỗi bàn 10 giây. Camera mặc định góc truyền hình toàn sân — xoay ngang điện thoại để xem đủ sân. Arsenal mặc áo vàng sân khách cho khỏi trùng áo đỏ MU; đã bật bóng đổ dưới chân cầu thủ.</p>", "H-detail1")
    html = replace_once(html, "<p>Năng lượng xem ở <b>bảng Squad dưới cùng</b> (mức demo, không phải số thật), vạch 4 nấc tách rời màu trắng — 4/3/2/1 nấc = Tràn đầy / Bình thường / Đuối sức / Kiệt sức (ngưỡng file 67). Tên trên sân không còn gauge đi kèm.</p>",
                        "<p>Năng lượng xem ở <b>bảng Squad dưới cùng</b> (mức demo xoay vòng, không phải số thật — gap đã biết; timeline có mang energy thật từng frame nhưng demo chưa đọc nó), vạch 4 nấc tách rời màu trắng — 4/3/2/1 nấc = Tràn đầy / Bình thường / Đuối sức / Kiệt sức (ngưỡng file 67). Tên trên sân không còn gauge đi kèm.</p>", "H-detail2")
    html = replace_once(html, "<button data-speed=\"2\">2x</button>",
                        "<button data-speed=\"2\">2x</button>\n    <button data-speed=\"4\">4x</button>", "H-4x")
    html = replace_once(html, "<span id=\"tlabel\">t = 0.0s / 10.0s</span>",
                        "<span id=\"tlabel\">t = 0:00 / 90:00</span>\n    <span id=\"scorelabel\" style=\"font-size:13px;font-weight:800;color:#fff\">MU 0–0 ARS</span>", "H-score")
    html = replace_once(html, "<div class=\"row\"><span id=\"eventlabel\">Sự kiện: —</span><span id=\"syncnote\" style=\"font-size:11px;color:#ff9a9a\"></span></div>",
                        "<div class=\"row\"><span id=\"eventlabel\">Sự kiện: —</span><span id=\"syncnote\" style=\"font-size:11px;color:#ff9a9a\"></span></div>\n  <div class=\"row\">Nhảy tới bàn thắng: <span id=\"goals\"></span></div>", "H-goals")
    (DST / "index.html").write_text(html)

    total = sum(p.stat().st_size for p in DST.rglob("*") if p.is_file())
    print(f"built {DST} ({total} bytes)")
    for p in sorted(DST.rglob("*")):
        if p.is_file():
            print(f"  {p.relative_to(DST)} {p.stat().st_size}")


if __name__ == "__main__":
    main()
