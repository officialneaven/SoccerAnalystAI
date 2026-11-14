#!/usr/bin/env python3
"""Build the Cloudflare deploy dir from viewer-3d (canonical files untouched).

Copies demo-timeline.html -> public/index.html, demo-timeline.js (patched),
libs/, models/*.glb, energy-gauge-v3/*.svg, and the full-match timeline.
Patches (deploy-only, each verified to apply exactly once):
  P1 default timeline -> mu-ars-full-seed8-l5c.json
  P2 runtime interpolation for 1 fps frames (applyFrameAt) + callers — SYNCED into canonical 2026-11-07 as P2-minimal (dt-aware) + P15; only the score updater + paused-scrub remainder stays deploy-only.
  P3 match-clock MM:SS in tlabel
  P4 live score element + updater
  P5 goal-jump buttons
  P6 FBX preload -> GLB-idle mapping: REPLACED by P14 (pose v1) 2026-11-07
      — the idle map is gone; embedded sk.* clips + anims-only.glb now.
  P7 HTML: title/warn/detail/scorelabel/goals row/4x button
  P8 kits: ARS yellow/navy (MU stays red)
  P9 in-bowl broadcast camera (0, 25, 45), FOV 40
  P10 shadows (PCFSoft, sun +-80, 2048)
  P11 run-bob in the lerp
  P12 ball visibility: SYNCED into canonical viewer-3d/demo-timeline.js 2026-11-07 (was deploy-only patch — block removed, do not re-add)
  P13 camera lock: 3 fixed views (TV broadcast pan-follow / overhead / close-up), no free view (ba 2026-11-07)
  P14 pose v1 (design draft v2, re-QC PASS 2026-11-07): pose-driven clips
      (event-anchored + crossfade) + facing_deg + slide RIG->group,
      anims-only.glb (Dribble + Soccer Tackle) instead of the P6 idle map.
      B4 DEVIATION: the 2 clips live in a SEPARATE models/anims-only.glb
      (copied from cycles/cycle-pose-model-2026-11-07/anims-only-2clips.glb),
      NOT merged into player.glb (draft default) — the deploy pipeline
      must not rewrite the canonical model file.
  P15 easing + turn-rate (2026-11-07, ba: cau thu truot bang/xoay tuc
      thi): Catmull-Rom easing of the P2 lerp (velocities from the
      snapshots themselves, teleport guard 12 m/s) + facing turn-rate
      cap 360 deg/s PROVISIONAL (target set in applyFrame, rotated
      toward in applyFrameAt). Ball stays linear (kicks are not smooth
      accel). Display-only: timeline/engine/events untouched. SYNCED into canonical 2026-11-07 (sub-patches below are now skips).
"""
import json
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent  # SoccerAnalystAI/
SRC = ROOT / "viewer-3d"
DST = Path(__file__).resolve().parent / "public"
TIMELINE = "mu-ars-full-seed8-l5c.json"  # L5c (L5b + AMEND-D §1), seed 8 re-exported 2026-11-07; old pre-L5c file kept in viewer-3d/timelines/


def replace_once(text: str, old: str, new: str, name: str) -> str:
    n = text.count(old)
    if n != 1:
        sys.exit(f"PATCH FAIL {name}: found {n} occurrences (expected 1)")
    return text.replace(old, new)


def replace_once_or_skip(text: str, old: str, new: str, name: str, already_marker: str) -> str:
    # A patch whose content was already synced into the canonical source
    # (e.g. P13 synced into viewer-3d 2026-11-07 07:17 UTC, after the
    # 14:12 deploy): skip it instead of failing — but only when the
    # marker unique to the replacement is present, so a genuinely
    # missing patch still fails loudly. The marker is checked FIRST:
    # the anchor can still exist (e.g. the 4x button, added by H-4x)
    # even when the patch content is already there — applying it then
    # would DUPLICATE the content.
    if already_marker in text:
        print(f"  SKIP {name} (already in canonical)")
        return text
    return replace_once(text, old, new, name)


def main() -> None:
    if DST.exists():
        shutil.rmtree(DST)
    (DST / "timelines").mkdir(parents=True)
    (DST / "models").mkdir(parents=True)
    shutil.copytree(SRC / "libs", DST / "libs")
    shutil.copytree(SRC / "energy-gauge-v3", DST / "energy-gauge-v3")
    for f in ("player.glb", "stadium.glb"):
        shutil.copy2(SRC / "models" / f, DST / "models" / f)
    # P14: the 2 extracted pose clips (Dribble + Soccer Tackle) as a
    # separate deploy asset — see the P14 header note (B4 deviation).
    shutil.copy2(ROOT / "cycles" / "cycle-pose-model-2026-11-07" / "anims-only-2clips.glb",
                 DST / "models" / "anims-only.glb")
    shutil.copy2(SRC / "timelines" / TIMELINE, DST / "timelines" / TIMELINE)

    js = (SRC / "demo-timeline.js").read_text()
    # P14: slide RIG curve (root motion of the Soccer Tackle clip) as a
    # JS literal, injected into the P14 consts block below.
    slide_rig_js = json.dumps(json.loads((ROOT / "cycles" / "cycle-pose-model-2026-11-07" / "slide-rig.json").read_text()), separators=(",", ":"))

    # P1: default timeline
    js = replace_once(
        js,
        "? TIMELINE_PARAM : 'mu-bou-sample-buildup-10s.json';",
        "? TIMELINE_PARAM : 'mu-ars-full-seed8-l5c.json';",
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
    # P2 SYNCED into canonical 2026-11-07 (P2-minimal + P15) — the
    # interp string below is retained only because the (skipped)
    # P2-seek call still references it; the live interpolation now
    # comes from canonical.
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
  applyFrame(fi, t); // P14: exact t (not just the frame time) so one-shot clips + slide RIG follow the scrub position, not the nearest frame.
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
  // P14: paused scrub — applyFrame returns early when the frame index is
  // unchanged, so setPose is not re-run within a frame; pin one-shot clip
  // times to the exact t here, otherwise a scrub inside one frame leaves
  // the joints at the old offset while the RIG Y/lean already moved.
  if (!playing){
    const fn = timeline.frames[fi];
    if (fn){
      for (const fp of fn.players){
        const p = players[fp.id];
        if (!p || !p.curAction || !POSE_CLIP[fp.pose]) continue;
        const off = poseOffsetS(fp, fn.t, t);
        const act = p.curAction, dur = act.getClip().duration;
        if (act.time >= dur - 0.01 && off < dur - 0.05) restartOneShot(act, off);
        else act.time = off;
      }
    }
  }
  updateScore(t);
}
"""
    js = replace_once_or_skip(js, "function seek(t){\n  curT = Math.max(0, Math.min(timeline.meta.duration_s, t));\n  applyFrame(Math.round(curT * 10));",
                      interp + "function seek(t){\n  curT = Math.max(0, Math.min(timeline.meta.duration_s, t));\n  applyFrameAt(curT);",
                      "P2-seek", "applyFrameAt(curT);")
    # P2: animate() caller + init caller
    js = replace_once_or_skip(js, "    applyFrame(Math.round(curT * 10));\n  }\n  for (const id in players) players[id].mixer.update",
                      "    applyFrameAt(curT);\n  }\n  for (const id in players) players[id].mixer.update",
                      "P2-animate", "applyFrameAt(curT);")
    js = replace_once_or_skip(js, """    buildSegments();
    applyFrameAt(0);""",
                      """    buildSegments();
    buildGoalButtons();
    applyFrameAt(0);""",
                      "P2-init", "buildGoalButtons();")
    # P2 remainder (2026-11-07, P15 sync): the interpolation itself
    # (applyFrameAt + callers) is synced into canonical, so the P2
    # replace_once calls above are now skips. What stays deploy-only:
    # (a) the live-score updater (canonical HTML has no #scorelabel),
    # (b) the P14 paused-scrub pin (canonical has no pose system).
    js = replace_once_or_skip(js, "// P15 (easing + turn-rate, display-only — see build script).",
                      """// DEPLOY (full-match, 1 fps frames): interpolate positions/ball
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

// P15 (easing + turn-rate, display-only — see build script).""",
                      "P2-updatescore", "function updateScore(t){")
    js = replace_once_or_skip(js, """        p.group.rotation.y += Math.max(-stepMax, Math.min(stepMax, d));
      }
    }
  }
}
function seek(t){""",
                      """        p.group.rotation.y += Math.max(-stepMax, Math.min(stepMax, d));
      }
    }
  }
  // P14: paused scrub — applyFrame returns early when the frame index is
  // unchanged, so setPose is not re-run within a frame; pin one-shot clip
  // times to the exact t here, otherwise a scrub inside one frame leaves
  // the joints at the old offset while the RIG Y/lean already moved.
  if (!playing){
    const fn = timeline.frames[fi];
    if (fn){
      for (const fp of fn.players){
        const p = players[fp.id];
        if (!p || !p.curAction || !POSE_CLIP[fp.pose]) continue;
        const off = poseOffsetS(fp, fn.t, t);
        const act = p.curAction, dur = act.getClip().duration;
        if (act.time >= dur - 0.01 && off < dur - 0.05) restartOneShot(act, off);
        else act.time = off;
      }
    }
  }
  updateScore(t);
}
function seek(t){""",
                      "P2-pausedscrub", "// P14: paused scrub — applyFrame returns early")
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

    # P14 (pose v1, design draft v2 re-QC PASS 2026-11-07): pose-driven
    # clips. The timeline carries pose fields (facing_deg/pose/pose_t;
    # head_deg omitted, = facing_deg in v1) — the viewer keys clips off
    # `pose`, NOT `anim` (anim is a 0.9s label window, pose is the full
    # clip window). Embedded clips come from player.glb (sk.*); Dribble
    # + Soccer Tackle are the 2 extracted FBX clips in
    # models/anims-only.glb (loaded by the P14 preload below).
    p14_consts = """// P14 (pose v1): pose -> clip key. Embedded clips live in player.glb
// (sk.*); 'Dribble' + 'Soccer Tackle' are the retargeted extracts in
// models/anims-only.glb. Standing tackle has NO clip (open gap) -> it
// falls through to locomotion + (later) procedural lean/crouch.
const POSE_CLIP = { pass: 'sk.soccer_pass.anim', dribble: 'Dribble', slide: 'Soccer Tackle', shot: 'sk.strike_forward_jog.anim', throw_in: 'sk.throw_in.anim', header: 'sk.soccer_header.anim' };
const POSE_VN = { idle: 'Đứng yên', walk: 'Đi bộ', jog: 'Chạy', sprint: 'Chạy nhanh', pass: 'Chuyền bóng', dribble: 'Dẫn bóng', slide: 'Xoạc bóng', tackle: 'Tranh bóng (đứng)', shot: 'Sút bóng', throw_in: 'Ném biên', header: 'Đánh đầu', receive: 'Nhận bóng', set: 'Thủ môn sẵn sàng', shuffle: 'Thủ môn di chuyển' };
const POSE_DUR_S = { pass: 1.6, dribble: 3.46, slide: 1.75, shot: 1.3, throw_in: 2.77, header: 2.37 };
const ACTION_POSES = new Set(['pass', 'dribble', 'slide', 'shot', 'throw_in', 'header']);
const ACT_VERB = { pass: 'đang chuyền', dribble: 'đang dẫn bóng', slide: 'đang xoạc', shot: 'đang sút', throw_in: 'đang ném biên', header: 'đang đánh đầu' };
// Slide RIG curve (root motion of the Soccer Tackle clip, measured from
// the FBX data: 43 keys, y 1.095 -> 0.264m, tilt rel max 73.8 deg).
// Injected by the build script from slide-rig.json.
const SLIDE_RIG = __SLIDE_RIG_JSON__;
function rigAt(off){
  const ts = SLIDE_RIG.times, ys = SLIDE_RIG.y_m, ls = SLIDE_RIG.tilt_rel_deg;
  if (off <= ts[0]) return { y: ys[0], lean: ls[0] };
  if (off >= ts[ts.length - 1]) return { y: ys[ys.length - 1], lean: ls[ls.length - 1] };
  let i = 0; while (i < ts.length - 2 && ts[i + 1] < off) i++;
  const a = (off - ts[i]) / (ts[i + 1] - ts[i]);
  return { y: ys[i] + (ys[i + 1] - ys[i]) * a, lean: ls[i] + (ls[i + 1] - ls[i]) * a };
}
function slideOff(fp, frameT, t){
  // Seconds into the slide at exact time t (frame pose_t is the fraction
  // at the frame time; the rest is the elapsed time since the frame).
  if (fp.pose !== 'slide') return 0;
  return Math.max(0, Math.min(POSE_DUR_S.slide, (fp.pose_t ?? 0) * POSE_DUR_S.slide + (t - frameT)));
}
// Hip height of the player.glb skeleton in T-pose: GLB Hips node Y
// 92.817 x Player scale 0.01 = 0.928m. The FBX RIG curve is in the
// FBX model's proportions (RIG_Y(0) = 1.095m), so it is scaled to this
// skeleton (x HIP0/RIG_Y0 = 0.848) before it can be a hip-height target.
const HIP0_M = 0.928;
function poseYOffset(fp, frameT, t){
  // Corrected RIG->group (2026-11-07, replaces draft §2.3.8 as written):
  // the draft's groupY = RIG_Y(t) - RIG_Y(0) assumes the group origin
  // is AT the hip. It is not — the group origin is at the FEET, and
  // the lean (rotation.x) already lowers the hip by HIP0*(1-cos(lean)).
  // The draft formula double-counts that drop and buries the hip
  // (measured hipY = -0.28m, below the pitch). Correct target: the
  // hip's world Y equals the RIG curve scaled to this skeleton, so
  // groupY = target - hipLocalY with hipLocalY ~= HIP0*cos(lean).
  // Predicted hipY at the deepest slide ~0.25m (target 0.22m,
  // acceptance <=0.35m); verified by __demo.getPose after rebuild.
  if (fp.pose !== 'slide') return 0;
  const r = rigAt(slideOff(fp, frameT, t));
  const leanRad = THREE.MathUtils.degToRad(r.lean);
  return r.y * (HIP0_M / SLIDE_RIG.y0_m) - HIP0_M * Math.cos(leanRad);
}
function poseLean(fp, frameT, t){
  // Slide lean: rotation.x NEGATIVE (head trails, feet lead +Z in model
  // space). Rotation order YXZ (set at creation) puts the lean in the
  // facing plane, not sideways. 0 for every other pose.
  if (fp.pose !== 'slide') return 0;
  return THREE.MathUtils.degToRad(-rigAt(slideOff(fp, frameT, t)).lean);
}
function poseOffsetS(fp, frameT, t){
  // Seconds into the one-shot clip at exact time t (0 for locomotion).
  const dur = POSE_DUR_S[fp.pose];
  if (!dur) return 0;
  return Math.max(0, Math.min(dur, (fp.pose_t ?? 0) * dur + (t - frameT)));
}
function clipForPose(fp){
  const pose = fp.pose || 'idle';
  if (POSE_CLIP[pose]) return POSE_CLIP[pose];
  const s = fp.speed_m_s ?? 0;
  if (pose === 'set') return 'sk.soccer_idle.anim';
  if (pose === 'shuffle') return s >= 2 ? 'sk.jog_backward.anim' : 'sk.walking_backward.anim';
  if (s < 0.5) return 'sk.idle.anim';
  if (s < 2.0) return 'sk.walking.anim';
  return 'sk.jog_forward'; // jog + sprint (sprint adds timeScale)
}
function restartOneShot(act, off){
  // Restart a finished LoopOnce action (a plain .time set does not
  // reliably resume it): reset to the initial state, re-apply the
  // one-shot settings, play from the given offset.
  act.reset();
  act.setLoop(THREE.LoopOnce, Infinity);
  act.clampWhenFinished = true;
  act.play();
  act.time = off;
}"""
    js = replace_once(js,
                      "const ACTION_CLIPS = new Set(['Soccer Pass.fbx', 'Dribble.fbx', 'Soccer Tackle.fbx']);\nconst ACT_VERB = { 'Soccer Pass.fbx': 'đang chuyền', 'Dribble.fbx': 'đang dẫn bóng', 'Soccer Tackle.fbx': 'đang xoạc' };",
                      p14_consts.replace("__SLIDE_RIG_JSON__", slide_rig_js), "P14-consts")
    # P14 (pose v1): replaces the P6 idle map. The canonical preload
    # (FBX fetch) is the anchor; the new preload registers the embedded
    # sk.* clips from player.glb and loads + retargets
    # models/anims-only.glb (Dribble + Soccer Tackle, 0.14 MB).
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
    new_preload = """    // P14 (pose v1): embedded clips (sk.*) come from player.glb itself
    // (already the right skeleton, no retarget needed); Dribble +
    // Soccer Tackle are the 2 extracted FBX clips in
    // models/anims-only.glb (0.14 MB — the 39 MB FBX files are NOT
    // deployed). Retarget by bone name (same retargetClip as FBX);
    // the RIG root-motion tracks are skipped (no RIG bone in
    // player.glb) — the slide's drop + lean come from SLIDE_RIG.
    // If the extract fails, Dribble/Tackle fall back to glbIdle
    // (clipCache miss -> setPose uses glbIdle) instead of breaking.
    for (const c of player.animations) clipCache[c.name] = c;
    try {
      statusEl.textContent = 'Đang tải clip Dribble + Soccer Tackle…';
      const g = await playerLoader.loadAsync('./models/anims-only.glb');
      const root0 = Object.values(players)[0].group;
      for (const clip of g.animations){
        const rc = retargetClip(clip, root0);
        clipCache[clip.name] = rc;
        console.log('[pose-v1] retarget', clip.name, 'tracks', rc.tracks.length, 'skipped', rc.userData.skipped, 'posScale', rc.userData.posScale);
      }
      statusEl.textContent = 'Đã tải đủ clip pose v1. Nhấn Phát để xem timeline.';
      statusEl.style.color = '#b6ffbf';
    } catch (e){
      const msg = 'anims-only.glb: ' + (e.message || e);
      clipErrors.push(msg);
      console.error('[demo-timeline] clip failed:', msg);
      statusEl.textContent = 'Lỗi clip: ' + msg + ' — Dribble/Tackle rơi về dáng idle.';
      statusEl.style.color = '#ffb3b3';
    }"""
    js = replace_once(js, old_preload, new_preload, "P14-preload")

    # P14: buildSegments is pose-driven now (was anim-driven). A segment
    # is a run of consecutive frames with the same ACTION pose; its
    # `anim` field keeps the clip key so outcomeFor/updateBallSync/
    # getSegments keep working unchanged.
    js = replace_once(js,
                      """function buildSegments(){
  segments = [];
  for (const pd of timeline.players){
    let cur = null;
    timeline.frames.forEach((f, fi) => {
      const fp = f.players.find(q => q.id === pd.id);
      if (fp && ACTION_CLIPS.has(fp.anim)){
        if (cur && cur.anim === fp.anim) cur.endIdx = fi;
        else { if (cur) segments.push(cur); cur = { player: pd.id, anim: fp.anim, startIdx: fi, endIdx: fi }; }
      } else { if (cur) { segments.push(cur); cur = null; } }
    });
    if (cur) segments.push(cur);
  }""",
                      """function buildSegments(){
  segments = [];
  for (const pd of timeline.players){
    let cur = null;
    timeline.frames.forEach((f, fi) => {
      const fp = f.players.find(q => q.id === pd.id);
      const pose = fp && fp.pose;
      if (fp && ACTION_POSES.has(pose)){
        if (cur && cur.pose === pose) cur.endIdx = fi;
        else { if (cur) segments.push(cur); cur = { player: pd.id, pose, anim: POSE_CLIP[pose], startIdx: fi, endIdx: fi }; }
      } else { if (cur) { segments.push(cur); cur = null; } }
    });
    if (cur) segments.push(cur);
  }""", "P14-segments")

    # P14: outcomeFor — tackle/dribble checks keyed on pose, and the
    # live sim notes are English ("outcome=failed") as well as the old
    # Vietnamese sample notes.
    js = replace_once(js,
                      """  if (s.anim === 'Soccer Tackle.fbx'){
    if (s.event && /không cướp được|không cướp|thất bại/.test(s.event.note || '')) return 'FAILED';
    return 'UNKNOWN';
  }""",
                      """  if (s.pose === 'slide'){
    if (s.event && /không cướp được|không cướp|thất bại|outcome=failed/.test(s.event.note || '')) return 'FAILED';
    if (s.event && /outcome=success/.test(s.event.note || '')) return 'SUCCESS';
    return 'UNKNOWN';
  }""", "P14-outcome-slide")
    js = replace_once(js, "  if (s.anim === 'Dribble.fbx'){", "  if (s.pose === 'dribble'){", "P14-outcome-dribble")

    # P14: outcomeFor — the live timeline has player-less events
    # (full_time, second_ball); .some() reaches them for late segments
    # and e.player.startsWith throws. Guard the null (latent bug: the
    # old code only survived because .some() short-circuited earlier).
    # 2026-11-07: the guard was synced into canonical (07:42 UTC) as a
    # prerequisite — skip when already present (see replace_once_or_skip).
    js = replace_once_or_skip(js, "  const later = timeline.events.some(e => e.t > en + 1e-6 && e.player !== s.player && e.player.startsWith(team + '_'));",
                      "  const later = timeline.events.some(e => e.t > en + 1e-6 && e.player && e.player !== s.player && e.player.startsWith(team + '_'));", "P14-outcome-guard", "e.player && e.player !== s.player")

    # P14: phaseInfo is TIME-based now (REACT 1.0s / FINISH 0.5s). The old
    # code used frame counts (-10/+10 frames) — at 10 fps that was 1s,
    # but at 1 fps (full match) it was a 10s REACT window.
    js = replace_once(js,
                      """function phaseInfo(pid, fi){
  for (const s of segments){
    if (s.player !== pid) continue;
    if (fi >= s.startIdx && fi <= s.endIdx) return { phase: 'ACT', seg: s };
    if (fi < s.startIdx && fi >= s.startIdx - 10){
      const fp = timeline.frames[fi].players.find(q => q.id === pid);
      if (fp && (fp.anim === 'WALK IN PLACE.fbx' || fp.anim === 'RUN IN PLACE.fbx')) return { phase: 'REACT', seg: s };
      return { phase: 'REACT_NODATA', seg: s };
    }
    if (fi > s.endIdx && fi <= s.endIdx + 10) return { phase: 'FINISH', seg: s };
  }
  return null;
}""",
                      """function phaseInfo(pid, fi){
  const f = timeline.frames[fi];
  if (!f) return null;
  for (const s of segments){
    if (s.player !== pid) continue;
    const st = timeline.frames[s.startIdx].t, en = timeline.frames[s.endIdx].t;
    if (f.t >= st && f.t <= en) return { phase: 'ACT', seg: s };
    if (f.t < st && st - f.t <= 1.0){
      const fp = f.players.find(q => q.id === pid);
      if (fp && (fp.pose === 'walk' || fp.pose === 'jog' || fp.pose === 'sprint')) return { phase: 'REACT', seg: s };
      return { phase: 'REACT_NODATA', seg: s };
    }
    if (f.t > en && f.t - en <= 0.5) return { phase: 'FINISH', seg: s };
  }
  return null;
}""", "P14-phaseInfo")

    # P14: phaseLabel reads the verb by pose now.
    js = replace_once(js, "  if (pi.phase === 'ACT') return { ph: 'ACT: ' + (ACT_VERB[pi.seg.anim] || 'đang thực hiện'), oc: '' };",
                      "  if (pi.phase === 'ACT') return { ph: 'ACT: ' + (ACT_VERB[pi.seg.pose] || 'đang thực hiện'), oc: '' };", "P14-phaseLabel")

    # P14: setAction (hard-cut, anim-keyed) -> setPose (pose-driven,
    # event-anchored, crossfade while playing / snap when paused).
    js = replace_once(js,
                      """function setAction(p, animFile){
  if (p.curAnim === animFile) return;
  p.curAnim = animFile;
  p.actionEl.textContent = ACTION_VN[animFile] || animFile.replace(/\\.fbx$/i, '');
  const clip = clipCache[animFile];
  p.mixer.stopAllAction();
  if (clip){ p.mixer.clipAction(clip).play(); p.errEl.textContent = ''; }
  else {
    if (glbIdle) p.mixer.clipAction(glbIdle).play();
    p.errEl.textContent = '⚠ clip lỗi: ' + animFile;
  }
}""",
                      """// P14: pose-driven clip switching (replaces setAction). Crossfade
// 0.10s in / 0.20s out (PROVISIONAL) while playing; SNAP when paused
// (mixer.update(0) would freeze a fade at weight 0, leaving the new
// clip invisible). One-shot clips are LoopOnce + clampWhenFinished
// (hold the last frame until the pose window ends); locomotion loops.
// The clip time is re-synced to the event-anchored offset when it
// drifts >0.1s (e.g. after a seek). Sprint has no clip of its own:
// the jog clip plays faster (timeScale = speed / 3.0, v_clip 3.0 m/s
// PROVISIONAL, B2/B8). Procedural extras (hands-on-hips / arms-out /
// standing-tackle lean) are NOT in v1 — deferred, time-boxed in the
// implement doc; the pose label still shows the intent.
function setPose(p, fp, offsetS){
  const pose = fp.pose || 'idle';
  const key = clipForPose(fp);
  const clip = clipCache[key] || glbIdle;
  const isOneShot = !!POSE_CLIP[pose];
  const wantScale = pose === 'sprint' ? Math.max(1, (fp.speed_m_s || 3) / 3.0) : 1;
  if (p.curClipKey !== key){
    const prev = p.curAction;
    const act = p.mixer.clipAction(clip);
    act.reset();
    act.setLoop(isOneShot ? THREE.LoopOnce : THREE.LoopRepeat, Infinity);
    act.clampWhenFinished = isOneShot;
    act.setEffectiveTimeScale(wantScale);
    if (isOneShot) act.time = Math.max(0, Math.min(offsetS, clip.duration - 0.01));
    if (playing && prev && prev !== act) prev.fadeOut(0.20);
    if (playing) act.fadeIn(0.10);
    act.play();
    if (!playing){
      if (prev && prev !== act) prev.stop();
      act.setEffectiveWeight(1);
    }
    p.curAction = act; p.curClipKey = key;
  } else {
    const act = p.curAction;
    if (act && wantScale !== p.curScale) act.setEffectiveTimeScale(wantScale);
    if (act && isOneShot){
      const dur = clip.duration;
      if (act.time >= dur - 0.01 && offsetS < dur - 0.05) restartOneShot(act, offsetS);
      else if (Math.abs(act.time - offsetS) > 0.1) act.time = offsetS;
    }
  }
  p.curScale = wantScale; p.curPose = pose; p.curAnim = key;
  p.actionEl.textContent = POSE_VN[pose] || pose;
}
function hipWorldY(p){
  // World Y of the Hips bone — the slide acceptance number (<=0.35m at
  // the deepest point). Used by __demo.getPose for screenshots/QC.
  // 2026-11-07: exact-name lookup returned null in the live page even
  // though the GLB skin lists 'mixamorig5:Hips' — fall back to a
  // suffix search (same rule as retargetClip) and remember which name
  // matched so the mismatch is diagnosable, not silent.
  let bone = p.group.getObjectByName('mixamorig5:Hips');
  if (!bone) p.group.traverse((o) => { if (!bone && o.isBone && o.name.endsWith('Hips')) bone = o; });
  if (!bone) return null;
  p.hipBoneName = bone.name;
  const v = new THREE.Vector3();
  bone.getWorldPosition(v);
  return +v.y.toFixed(3);
}""", "P14-setPose")

    # P14: applyFrame — facing_deg (body) instead of heading_deg
    # (travel), slide RIG Y + lean on the group, pose-driven clip.
    # tExact (from applyFrameAt) is the exact scrub time; without it
    # the one-shot offset + RIG curve would use the frame time only.
    js = replace_once_or_skip(js,
                      """function applyFrame(fi){
  if (!timeline || fi === curFrame) return;
  curFrame = fi;
  const f = timeline.frames[fi];
  for (const fp of f.players){
    const p = players[fp.id];
    if (!p) continue;
    p.group.position.set(fp.x, 0, fp.z);
    // P15: facing is a TARGET now — applyFrameAt rotates the displayed
    // facing toward it at most P15_TURN_DEG_S (no instant snap).
    // First frame snaps (no previous facing to rotate from).
    // facing_deg (body) when present, else heading_deg (travel).
    const tgtY = THREE.MathUtils.degToRad(90 - (fp.facing_deg ?? fp.heading_deg));
    if (p.targetRotY === undefined) p.group.rotation.y = tgtY;
    p.targetRotY = tgtY;
    setAction(p, fp.anim);
  }""",
                      """function applyFrame(fi, tExact){
  if (!timeline || fi === curFrame) return;
  curFrame = fi;
  const f = timeline.frames[fi];
  const t = tExact !== undefined ? tExact : f.t;
  for (const fp of f.players){
    const p = players[fp.id];
    if (!p) continue;
    // P14: group Y + lean from the slide RIG curve (frame-t offset
    // here; applyFrameAt refines both to the exact t in its lerp).
    // Facing from facing_deg (body direction), NOT heading_deg
    // (travel direction).
    // P15: facing is a TARGET now — applyFrameAt rotates the displayed
    // facing toward it at most P15_TURN_DEG_S (no instant snap).
    // First frame snaps (no previous facing to rotate from).
    p.group.position.set(fp.x, poseYOffset(fp, f.t, t), fp.z);
    const tgtY = THREE.MathUtils.degToRad(90 - (fp.facing_deg ?? fp.heading_deg));
    if (p.targetRotY === undefined) p.group.rotation.y = tgtY;
    p.targetRotY = tgtY;
    p.group.rotation.x = poseLean(fp, f.t, t);
    setPose(p, fp, poseOffsetS(fp, f.t, t));
  }""", "P14-applyFrame", "setPose(p, fp, poseOffsetS(fp, f.t, t));")

    # P14: player creation — rotation order YXZ (lean in the facing
    # plane) + pose bookkeeping fields.
    js = replace_once(js, "      players[pd.id] = { group: p, mixer, labelEl: el, actionEl: ac, phaseEl: ph, outcomeEl: oc, errEl: er, curAnim: null, level };",
                      "      players[pd.id] = { group: p, mixer, labelEl: el, actionEl: ac, phaseEl: ph, outcomeEl: oc, errEl: er, curAnim: null, level, curAction: null, curPose: null, curClipKey: null, curScale: 1 };", "P14-playerfields")
    # P14: __demo pose introspection for screenshots/QC.
    js = replace_once_or_skip(js, """    if (ballGroup) out.ball = { x: +ballGroup.position.x.toFixed(3), y: +ballGroup.position.y.toFixed(3), z: +ballGroup.position.z.toFixed(3) };
    return out;
  },
};""",
                      """    if (ballGroup) out.ball = { x: +ballGroup.position.x.toFixed(3), y: +ballGroup.position.y.toFixed(3), z: +ballGroup.position.z.toFixed(3) };
    return out;
  },
  // P14: pose state for screenshots/QC (hipY proves the slide).
  getPose: (pid) => {
    const p = players[pid]; if (!p) return null;
    const f = timeline.frames[curFrame];
    const fp = f && f.players.find(q => q.id === pid);
    return { pose: fp && fp.pose, pose_t: fp && fp.pose_t, facing_deg: fp && fp.facing_deg, curAnim: p.curAnim,
      hipY: hipWorldY(p), hipBone: p.hipBoneName || null, groupY: +p.group.position.y.toFixed(3),
      leanDeg: +THREE.MathUtils.radToDeg(p.group.rotation.x).toFixed(1) };
  },
  getClipCache: () => Object.keys(clipCache),
  // P14: closeup follow-player hook (screenshot/QC only; default null = ball-follow, unchanged for users).
  followPlayer: (pid) => { camFollowPid = pid; },
  unfollowPlayer: () => { camFollowPid = null; },
};""", "P14-demo", "getPose: (pid) => {")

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

    # P14: rotation order YXZ on every player group (lean in the facing
    # plane). Runs after P10 because P10 rewrites this line first.
    js = replace_once(js, "      p.add(makeCursor(kit[3]));\n      p.traverse(o => { if (o.isMesh) o.castShadow = true; });",
                      "      p.add(makeCursor(kit[3]));\n      p.rotation.order = 'YXZ'; // P14: lean (rotation.x) applies in the facing (rotation.y) frame — a slide leans back in the facing plane, not sideways.\n      p.traverse(o => { if (o.isMesh) o.castShadow = true; });", "P14-rotyxz")

    # P11 (2026-11-02, "3D nhin chan" phan chuyen dong chet): nhun
    # nhe theo toc do chay giua 2 frame (chi trong applyFrameAt
    # cua ban deploy; bien do <=4.5cm, khong anh huong so lieu).
    js = replace_once_or_skip(js, "        p.group.position.set(fp.x + (q.x - fp.x) * frac, 0, fp.z + (q.z - fp.z) * frac);",
                      "        const dx = q.x - fp.x, dz = q.z - fp.z;\n        const spd = Math.hypot(dx, dz); // m/s (frame cach nhau 1s)\n        const bob = spd > 0.5 ? Math.abs(Math.sin(t * Math.PI * 2 * Math.min(spd / 1.1, 3.2))) * (spd > 2 ? 0.045 : 0.02) : 0;\n        p.group.position.set(fp.x + dx * frac, bob, fp.z + dz * frac);", "P11", "const bob = spd > 0.5 ? Math.abs(Math.sin(t * Math.PI * 2 * Math.min(spd / 1.1, 3.2))) * (spd > 2 ? 0.045 : 0.02) : 0;")

    # P14: the P11 lerp line — the slide RIG Y offset + lean at the
    # EXACT t (nearest frame's pose), on top of the run-bob. (Runs
    # after P11 because P11 rewrites this line first.)
    js = replace_once_or_skip(js, "        const pp = mPrev ? mPrev.get(fp.id) : null;",
                      """        const fn = timeline.frames[fi];
        const fpn = fn ? fn.players.find(q => q.id === fp.id) : null;
        const pp = mPrev ? mPrev.get(fp.id) : null;""", "P14-lerp-fn", "poseYOffset(fpn, fn.t, t)")
    js = replace_once_or_skip(js, "        p.group.position.set(ex, bob, ez);",
                      """        p.group.position.set(ex, bob + (fpn ? poseYOffset(fpn, fn.t, t) : 0), ez);
        if (fpn) p.group.rotation.x = poseLean(fpn, fn.t, t);""", "P14-lerp-line", "poseYOffset(fpn, fn.t, t)")

    # P15 SYNCED into canonical 2026-11-07 (P2-minimal + P15) — the five
    # sub-patches below are replace_once_or_skip (skip when the marker
    # is already present in canonical).
    # P15 (2026-11-07, ba: "cau thu di chuyen ki cuc, truot bang / xoay
    # tuc thi"): easing + turn-rate, DISPLAY-ONLY. Timeline, engine,
    # events, score untouched. Two parts:
    # (a) EASING — the P2 lerp is linear, so every player moves at
    # constant speed inside each 1s interval and stops dead at each
    # frame (ice-skating). Replaced with a Catmull-Rom (cubic Hermite)
    # spline whose endpoint velocities are the CENTRAL DIFFERENCES of
    # the snapshot positions themselves (m0 = (x[i+1]-x[i-1])/2,
    # m1 = (x[i+2]-x[i])/2) — acceleration is INFERRED from the
    # snapshots, nothing invented. Consequences, all automatic:
    # constant speed -> identical to linear (Hermite with m0 = m1 =
    # displacement IS linear); speeding up -> ease-out of the start;
    # slowing down -> ease-in to the stop. A segment falls back to
    # linear when any adjacent displacement exceeds 12 m/s (no player
    # runs that fast — a bigger jump is a teleport/reset in the
    # timeline, e.g. 60 m/s at t=1677, and a spline through it would
    # overshoot metres). The BALL stays linear: ball velocity changes
    # are kicks, not smooth acceleration — a kicked ball decelerates,
    # so a Hermite through the kick would ease the WRONG way (slow
    # start, fast end). Ball easing waits for ball-flight physics.
    # (b) TURN-RATE — facing snapped instantly to facing_deg each
    # frame. applyFrame now only sets a TARGET (p.targetRotY, see the
    # P14-applyFrame edit above); applyFrameAt rotates the displayed
    # facing toward it at most P15_TURN_DEG_S per sim second, shortest
    # arc. 360 deg/s PROVISIONAL (no measured source): a 180 deg turn
    # takes 0.5 s, a 90 deg cut 0.25 s — in the band a player needs to
    # plant and turn; tune from real video if it reads too slow/fast.
    # A time jump > 0.5 s (seek/scrub) snaps instead of spinning
    # through stale frames.
    p15_helpers = """
// P15 (easing + turn-rate, display-only — see build script).
const P15_TURN_DEG_S = 360; // PROVISIONAL, see build script comment.
let p15LastT = null;
function p15Hermite(x0, x1, m0, m1, u){
  const u2 = u * u, u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * x0 + (u3 - 2 * u2 + u) * m0 + (-2 * u3 + 3 * u2) * x1 + (u3 - u2) * m1;
}
"""
    js = replace_once_or_skip(js, "function applyFrameAt(t){", p15_helpers + "function applyFrameAt(t){", "P15-helpers", "const P15_TURN_DEG_S = 360;")
    # P15a: neighbour-frame maps (prev/next snapshots) for the
    # central-difference velocities, added to the lerp loop opening.
    js = replace_once_or_skip(js, "      const m1 = new Map(f1.players.map((q) => [q.id, q]));",
                      "      const m1 = new Map(f1.players.map((q) => [q.id, q]));\n"
                      "      const mPrev = i0 > 0 ? new Map(timeline.frames[i0 - 1].players.map((q) => [q.id, q])) : null;\n"
                      "      const mNext = i0 + 2 < timeline.frames.length ? new Map(timeline.frames[i0 + 2].players.map((q) => [q.id, q])) : null;", "P15-maps", "const mPrev = i0 > 0 ? new Map(timeline.frames[i0 - 1].players.map((q) => [q.id, q])) : null;")
    # P15a: the position line — Hermite instead of linear, with the
    # 12 m/s teleport guard falling back to the old linear formula.
    js = replace_once_or_skip(js, "        p.group.position.set(fp.x + dx * frac, bob + (fpn ? poseYOffset(fpn, fn.t, t) : 0), fp.z + dz * frac);",
                      "        const pp = mPrev ? mPrev.get(fp.id) : null;\n"
                      "        const nn = mNext ? mNext.get(fp.id) : null;\n"
                      "        let ex = fp.x + dx * frac, ez = fp.z + dz * frac;\n"
                      "        const dPrev = pp ? Math.hypot(fp.x - pp.x, fp.z - pp.z) : 0;\n"
                      "        const dNext = nn ? Math.hypot(nn.x - q.x, nn.z - q.z) : 0;\n"
                      "        if (Math.max(spd, dPrev, dNext) <= 12){\n"
                      "          const m0x = pp ? (q.x - pp.x) / 2 : dx, m1x = nn ? (nn.x - fp.x) / 2 : dx;\n"
                      "          const m0z = pp ? (q.z - pp.z) / 2 : dz, m1z = nn ? (nn.z - fp.z) / 2 : dz;\n"
                      "          ex = p15Hermite(fp.x, q.x, m0x, m1x, frac);\n"
                      "          ez = p15Hermite(fp.z, q.z, m0z, m1z, frac);\n"
                      "        }\n"
                      "        p.group.position.set(ex, bob + (fpn ? poseYOffset(fpn, fn.t, t) : 0), ez);", "P15-ease", "ex = p15Hermite(fp.x, q.x, m0x, m1x, frac);")
    # P15b: turn-rate — runs every applyFrameAt call, including
    # frac === 0, so a turn completes even across a frame boundary.
    js = replace_once_or_skip(js, "  // P14: paused scrub — applyFrame returns early when the frame index is",
                      "  // P15: turn-rate limit — rotate the displayed facing toward\n"
                      "  // targetRotY (set by applyFrame) at most P15_TURN_DEG_S per sim\n"
                      "  // second, shortest arc. dtSim is sim time since the last\n"
                      "  // applyFrameAt call; a jump > 0.5s (seek/scrub) snaps instead of\n"
                      "  // spinning through stale frames.\n"
                      "  {\n"
                      "    const dtSim = p15LastT === null ? Infinity : t - p15LastT;\n"
                      "    p15LastT = t;\n"
                      "    const stepMax = (dtSim === Infinity || dtSim <= 0 || dtSim > 0.5) ? Infinity : P15_TURN_DEG_S * Math.PI / 180 * dtSim;\n"
                      "    const fT = timeline.frames[fi];\n"
                      "    if (fT){\n"
                      "      for (const fp of fT.players){\n"
                      "        const p = players[fp.id];\n"
                      "        if (!p || p.targetRotY === undefined) continue;\n"
                      "        let d = p.targetRotY - p.group.rotation.y;\n"
                      "        d = ((d + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;\n"
                      "        p.group.rotation.y += Math.max(-stepMax, Math.min(stepMax, d));\n"
                      "      }\n"
                      "    }\n"
                      "  }\n"
                      "  // P14: paused scrub — applyFrame returns early when the frame index is", "P15-turnrate", "P15: turn-rate limit")
    # P15: numeric probe for verification — renders t exactly and
    # returns interpolated positions + displayed facing. Display-only;
    # adds no visual element.
    js = replace_once_or_skip(js, "  getBallSync: () => updateBallSync(),",
                      "  getBallSync: () => updateBallSync(),\n"
                      "  // P15: easing/turn-rate probe — renders t exactly (paused or\n"
                      "  // playing) and returns interpolated positions + displayed facing.\n"
                      "  getInterpAt: (t) => {\n"
                      "    applyFrameAt(t);\n"
                      "    const out = { t, players: {}, ball: null };\n"
                      "    for (const id in players){\n"
                      "      const g = players[id].group.position;\n"
                      "      out.players[id] = { x: +g.x.toFixed(3), z: +g.z.toFixed(3), rotYDeg: +THREE.MathUtils.radToDeg(players[id].group.rotation.y).toFixed(1) };\n"
                      "    }\n"
                      "    if (ballGroup) out.ball = { x: +ballGroup.position.x.toFixed(3), y: +ballGroup.position.y.toFixed(3), z: +ballGroup.position.z.toFixed(3) };\n"
                      "    return out;\n"
                      "  },", "P15-demo", "getInterpAt: (t) => {")

    # P12 SYNCED into canonical viewer-3d/demo-timeline.js 2026-11-07
    # (was deploy-only patch; block removed — do NOT re-add: the old
    # strings no longer exist in canonical, replace_once would fail).

    # P13 (2026-11-07, ba lenh "3D view ko cho free view nua"):
    # khoa camera 3 goc co dinh, tat OrbitControls free view.
    # 2026-11-07: P13 was synced into canonical viewer-3d (07:17 UTC),
    # so this patch is redundant there — replace_once_or_skip skips it
    # when the marker is already present.
    js = replace_once_or_skip(js,
                      "const controls = new OrbitControls(camera, renderer.domElement);\n"
                      "controls.target.set(0, 0, 0);\n"
                      "controls.maxPolarAngle = Math.PI * 0.49;\n"
                      "controls.update();",
                      "const controls = new OrbitControls(camera, renderer.domElement);\n"
                      "// P13: camera locked — no free view. OrbitControls kept only as a\n"
                      "// target holder; every input disabled (mouse + touch).\n"
                      "controls.enabled = false;\n"
                      "controls.enableRotate = false;\n"
                      "controls.enableZoom = false;\n"
                      "controls.enablePan = false;\n"
                      "controls.enableDamping = false;\n"
                      "controls.target.set(0, 0, 0);\n"
                      "controls.maxPolarAngle = Math.PI * 0.49;\n"
                      "controls.update();\n"
                      "// P13 views: tv = in-bowl broadcast (0,25,45) FOV 40, target pans with\n"
                      "// the ball (smoothed, clamped) — the camera itself stays fixed, so the\n"
                      "// ends of the pitch would otherwise lose the ball (measured: ball at\n"
                      "// x=55 leaves the desktop frame at target 0). overhead = top-down\n"
                      "// (0,65,0.5) FOV 60, whole pitch, no follow (z=0.5 avoids the lookAt\n"
                      "// degeneracy of an exactly vertical view; FOV 60 covers the 68m width:\n"
                      "// half-height 65*tan(30)=37.5m). closeup = broadcast angle zoomed onto\n"
                      "// the ball (offset (0,10,14), clamped), looks at the ball every frame.\n"
                      "let camView = 'tv';\n"
                      "let camTargetX = 0;\n"
                      "const CAM_FOV = { tv: 40, overhead: 60, closeup: 40 };\n"
                      "function setCamView(v){\n"
                      "  if (!CAM_FOV[v]) return;\n"
                      "  camView = v;\n"
                      "  if (camera.fov !== CAM_FOV[v]){ camera.fov = CAM_FOV[v]; camera.updateProjectionMatrix(); }\n"
                      "  document.querySelectorAll('[data-camview]').forEach(x => x.classList.toggle('active', x.dataset.camview === v));\n"
                      "  applyCamView();\n"
                      "}\n"
                      "function applyCamView(){\n"
                      "  if (!timeline || !ballGroup) return;\n"
                      "  const b = ballGroup.position;\n"
                      "  if (camView === 'tv'){\n"
                      "    camTargetX += (THREE.MathUtils.clamp(b.x, -35, 35) - camTargetX) * 0.08;\n"
                      "    camera.position.set(0, 25, 45);\n"
                      "    controls.target.set(camTargetX, 0, 0);\n"
                      "  } else if (camView === 'overhead'){\n"
                      "    camera.position.set(0, 65, 0.5);\n"
                      "    controls.target.set(0, 0, 0);\n"
                      "  } else {\n"
                      "    camera.position.set(THREE.MathUtils.clamp(b.x, -50, 50), 10, THREE.MathUtils.clamp(b.z + 14, -42, 42));\n"
                      "    controls.target.set(b.x, Math.max(0, b.y), b.z);\n"
                      "  }\n"
                      "}\n"
                      "document.querySelectorAll('[data-camview]').forEach(b => { b.onclick = () => setCamView(b.dataset.camview); });",
                      "P13-controls", "// P13: camera locked — no free view")
    js = replace_once_or_skip(js, "  for (const id in players) players[id].mixer.update(playing ? dt * speed : 0);\n  controls.update();",
                      "  for (const id in players) players[id].mixer.update(playing ? dt * speed : 0);\n  applyCamView(); // P13: locked views follow the ball every frame\n  controls.update();",
                      "P13-animate", "applyCamView(); // P13: locked views follow the ball every frame")

    # P14: closeup follow-player hook (screenshot/QC only). The P13
    # closeup follows the BALL, but the slide/GK subjects are metres
    # from the ball at the moment that matters (a failed tackle's ball
    # is 17m away 1s later; the GK is 19m from the ball) — a
    # ball-following camera frames them out. __demo.followPlayer(pid)
    # makes the closeup follow one player instead; the default (null)
    # is unchanged ball-follow, so users see no difference.
    js = replace_once(js, "let camView = 'tv';\n",
                      "let camView = 'tv';\nlet camFollowPid = null; // P14: screenshot/QC hook — closeup follows this player instead of the ball.\n", "P14-follow-decl")
    js = replace_once(js, "  } else {\n    camera.position.set(THREE.MathUtils.clamp(b.x, -50, 50), 10, THREE.MathUtils.clamp(b.z + 14, -42, 42));\n    controls.target.set(b.x, Math.max(0, b.y), b.z);\n  }",
                      "  } else {\n    let fx = b.x, fz = b.z, fy = Math.max(0, b.y);\n    if (camFollowPid && players[camFollowPid]){\n      const gp = players[camFollowPid].group.position;\n      fx = gp.x; fz = gp.z; fy = Math.max(0, gp.y);\n    }\n    camera.position.set(THREE.MathUtils.clamp(fx, -50, 50), 10, THREE.MathUtils.clamp(fz + 14, -42, 42));\n    controls.target.set(fx, fy, fz);\n  }", "P14-follow-cam")

    (DST / "demo-timeline.js").write_text(js)

    # ---- HTML ----
    html = (SRC / "demo-timeline.html").read_text()
    html = replace_once(html, "<title>Demo timeline 10s — MU vs Bournemouth (mẫu)</title>",
                        "<title>MU vs Arsenal — Mô phỏng FULL TRẬN (engine L5b+§1, seed 8)</title>", "H-title")
    html = replace_once(html, "<h1 style=\"flex:1\">Demo timeline 10 giây — MU vs Bournemouth</h1>",
                        "<h1 style=\"flex:1\">MU vs Arsenal — Mô phỏng FULL TRẬN (engine L5b+§1, seed 8)</h1>", "H-h1")
    html = replace_once(html, "<p class=\"warn\">Bản mẫu, số liệu mẫu, không phải tracking thật (SAMPLE_ONLY_NOT_REAL_DATA).</p>",
                        "<p class=\"warn\">MÔ PHỎNG FULL TRẬN — KHÔNG PHẢI TRẬN THẬT: engine L5b + AMEND-D §1 (DAMP-LEAD; §2/§3 chưa làm) mô phỏng từ fixture FM84 (seed 8), tỉ số chung cuộc MU 2–2 Arsenal. Chuyển động + bóng đúng timeline engine. Pose v1: chuyền/dẫn/xoạc/sút/ném biên dùng clip thật; xoạc trượt đất hạ hông + nghiêng người theo dữ liệu RIG; tackle đứng chưa có clip nên dùng dáng chạy (gap đã biết); GK dive chưa làm.</p>", "H-warn")
    html = replace_once(html, "<p>Pha bóng mẫu: CB → DM → CM → biên trái → LW dẫn bóng → chuyền cho ST + 1 pha xoạc của DM đội khách.</p>",
                        "<p>Trận full 90 phút, 4 bàn thắng (Šeško 8:18, Fernandes 27:57, Rice 66:18, Saka 86:31 đá phạt). Timeline 1 khung hình/giây, viewer nội suy mượt ở runtime (cùng công thức exporter 10fps dùng offline). Tỉ số trực tiếp hiện ở thanh điều khiển; nút dưới cùng nhảy thẳng tới trước mỗi bàn 10 giây. Camera khóa 3 góc cố định — Truyền hình (bám theo bóng), Trên cao, Cận cảnh — chọn bằng nút Góc xem; không xoay tự do. Xoay ngang điện thoại để xem đủ sân. Arsenal mặc áo vàng sân khách cho khỏi trùng áo đỏ MU; đã bật bóng đổ dưới chân cầu thủ.</p>", "H-detail1")
    html = replace_once(html, "<p>Năng lượng xem ở <b>bảng Squad dưới cùng</b> (mức demo, không phải số thật), vạch 4 nấc tách rời màu trắng — 4/3/2/1 nấc = Tràn đầy / Bình thường / Đuối sức / Kiệt sức (ngưỡng file 67). Tên trên sân không còn gauge đi kèm.</p>",
                        "<p>Năng lượng xem ở <b>bảng Squad dưới cùng</b> (mức demo xoay vòng, không phải số thật — gap đã biết; timeline có mang energy thật từng frame nhưng demo chưa đọc nó), vạch 4 nấc tách rời màu trắng — 4/3/2/1 nấc = Tràn đầy / Bình thường / Đuối sức / Kiệt sức (ngưỡng file 67). Tên trên sân không còn gauge đi kèm.</p>", "H-detail2")
    html = replace_once(html, "<button data-speed=\"2\">2x</button>",
                        "<button data-speed=\"2\">2x</button>\n    <button data-speed=\"4\">4x</button>", "H-4x")
    html = replace_once(html, "<span id=\"tlabel\">t = 0.0s / 10.0s</span>",
                        "<span id=\"tlabel\">t = 0:00 / 90:00</span>\n    <span id=\"scorelabel\" style=\"font-size:13px;font-weight:800;color:#fff\">MU 0–0 ARS</span>", "H-score")
    html = replace_once(html, "<div class=\"row\"><span id=\"eventlabel\">Sự kiện: —</span><span id=\"syncnote\" style=\"font-size:12px;color:#ff9a9a\"></span></div>",
                        "<div class=\"row\"><span id=\"eventlabel\">Sự kiện: —</span><span id=\"syncnote\" style=\"font-size:12px;color:#ff9a9a\"></span></div>\n  <div class=\"row\">Nhảy tới bàn thắng: <span id=\"goals\"></span></div>", "H-goals")
    # P13 (2026-11-07, ba lenh khoa view): 3 nut goc xem canh nut toc do.
    # Synced into canonical demo-timeline.html 2026-11-07 07:17 UTC —
    # skip when already present (see replace_once_or_skip).
    html = replace_once_or_skip(html, "<button data-speed=\"4\">4x</button>",
                        "<button data-speed=\"4\">4x</button>\n"
                        "    <span style=\"margin-left:6px;color:#9fb89f;font-size:12px\">Góc xem:</span>\n"
                        "    <button data-camview=\"tv\" class=\"active\">📺 Truyền hình</button>\n"
                        "    <button data-camview=\"overhead\">🛰 Trên cao</button>\n"
                        "    <button data-camview=\"closeup\">🔍 Cận cảnh</button>", "P13-buttons", "data-camview=\"tv\"")
    html = replace_once_or_skip(html, "Camera mặc định góc truyền hình toàn sân — xoay ngang điện thoại để xem đủ sân.",
                        "Camera khóa 3 góc cố định — Truyền hình (bám theo bóng), Trên cao, Cận cảnh — chọn bằng nút Góc xem; không xoay tự do. Xoay ngang điện thoại để xem đủ sân.", "P13-detail", "Camera khóa 3 góc cố định")
    # P13-detail dedupe (2026-11-07): the canonical now carries the P13
    # camera sentence as its own paragraph, but H-detail1 above already
    # carries it (matching the live 14:12 deploy) — drop the standalone
    # paragraph so the text appears once, not twice.
    html = replace_once(html, "  <p>Camera khóa 3 góc cố định — Truyền hình (bám theo bóng), Trên cao, Cận cảnh — chọn bằng nút Góc xem; không xoay tự do. Xoay ngang điện thoại để xem đủ sân.</p>\n",
                        "", "P13-detail-dedupe")
    (DST / "index.html").write_text(html)

    total = sum(p.stat().st_size for p in DST.rglob("*") if p.is_file())
    print(f"built {DST} ({total} bytes)")
    for p in sorted(DST.rglob("*")):
        if p.is_file():
            print(f"  {p.relative_to(DST)} {p.stat().st_size}")


if __name__ == "__main__":
    main()
