#!/usr/bin/env python3
"""One-off restructure of cloudflare-viewer/build-deploy-seed8.py for the
P15 sync (2026-11-07). Canonical viewer-3d/demo-timeline.js now contains
P2-minimal (dt-aware applyFrameAt) + P11 bob + P15 (easing/turn-rate/probe),
so the build patches that INSERTED or TRANSFORMED those lines must become
skips or re-anchor. Rationale per block is in the inline comments.

Method: line-based surgery with assertions (every anchor must match
exactly once). Run: python3 edit-build-p15.py ; python3 -m py_compile
../cloudflare-viewer/build-deploy-seed8.py
"""
import sys
from pathlib import Path

P = Path('/home/hatch/workspace/SoccerAnalystAI/cloudflare-viewer/build-deploy-seed8.py')
lines = P.read_text().split('\n')
LOG = []


def find(sub, start=0):
    hits = [i for i, l in enumerate(lines) if sub in l and i >= start]
    assert len(hits) == 1, f"find({sub!r}): {len(hits)} hits: {hits}"
    return hits[0]


def call_start(close_idx):
    j = close_idx
    while not lines[j].lstrip().startswith('js = '):
        j -= 1
        assert j >= 0, 'call_start: no js = line above'
    return j


def or_skip_opener(close_idx):
    """Convert the replace_once call ending at close_idx to _or_skip."""
    s = call_start(close_idx)
    assert 'replace_once(' in lines[s] and 'replace_once_or_skip(' not in lines[s], lines[s]
    lines[s] = lines[s].replace('replace_once(', 'replace_once_or_skip(', 1)
    LOG.append(f"or_skip opener line {s+1}: {lines[s].strip()[:80]}")


def append_marker(close_idx, name, marker):
    """Append , "marker" to the closing '", "NAME")' line."""
    i = close_idx
    assert lines[i].rstrip().endswith(f'", "{name}")'), lines[i]
    lines[i] = lines[i].replace(f'", "{name}")', f'", "{name}", "{marker}")')
    LOG.append(f"marker {name} line {i+1}")


# ---------- OP1-OP5: P15 sub-patches -> skips ----------
# P15-helpers (single-line call)
i = find('p15_helpers + "function applyFrameAt(t){"')
assert 'replace_once(' in lines[i]
lines[i] = lines[i].replace('replace_once(', 'replace_once_or_skip(', 1)
lines[i] = lines[i].replace('"P15-helpers")', '"P15-helpers", "const P15_TURN_DEG_S = 360;")')
LOG.append('OP1 P15-helpers -> skip')

# P15-maps / ease / turnrate / demo: opener -> _or_skip, closer += marker
for name, marker in [
    ('P15-maps', 'const mPrev = i0 > 0 ? new Map(timeline.frames[i0 - 1].players.map((q) => [q.id, q])) : null;'),
    ('P15-ease', 'ex = p15Hermite(fp.x, q.x, m0x, m1x, frac);'),
    ('P15-turnrate', 'P15: turn-rate limit'),
    ('P15-demo', 'getInterpAt: (t) => {'),
]:
    c = find(f'", "{name}")')
    or_skip_opener(c)
    append_marker(c, name, marker)
    LOG.append(f'OP P15 {name} -> skip')

# ---------- OP6: P11 -> skip (bob already in canonical) ----------
c = find('", "P11")')
or_skip_opener(c)
append_marker(c, 'P11', 'const bob = spd > 0.5 ? Math.abs(Math.sin(t * Math.PI * 2 * Math.min(spd / 1.1, 3.2))) * (spd > 2 ? 0.045 : 0.02) : 0;')
LOG.append('OP6 P11 -> skip')

# ---------- OP7/OP8: P2-seek / P2-animate -> skips ----------
# (closers are on their own line: `"P2-seek")` — no comma before the quote)
for name in ('P2-seek', 'P2-animate'):
    c = find(f'"{name}")')
    or_skip_opener(c)
    assert lines[c].rstrip().endswith(f'"{name}")'), lines[c]
    lines[c] = lines[c].replace(f'"{name}")', f'"{name}", "applyFrameAt(curT);")')
    LOG.append(f'OP {name} -> skip')

# ---------- OP9: P2-init -> new anchor (canonical already calls applyFrameAt) ----------
c = find('"P2-init")')
s = call_start(c)
assert lines[s].strip().startswith('js = replace_once(js, "    buildSegments();'), lines[s]
assert lines[s + 2].rstrip().endswith('"P2-init")'), lines[s + 2]
new_call = [
    '    js = replace_once_or_skip(js, """    buildSegments();',
    '    applyFrameAt(0);""",',
    '                      """    buildSegments();',
    '    buildGoalButtons();',
    '    applyFrameAt(0);""",',
    '                      "P2-init", "buildGoalButtons();")',
]
lines[s:s + 3] = new_call
LOG.append('OP9 P2-init -> new anchor + skip-if-present')
P2_INIT_IDX = s  # remainder inserts go right after this call

# ---------- OP10: P2 remainder inserts (right after the P2-init call) ----------
ins_at = P2_INIT_IDX + 6
assert lines[ins_at].strip().startswith('# P5:'), lines[ins_at]
new_block = [
    '    # P2 remainder (2026-11-07, P15 sync): the interpolation itself',
    '    # (applyFrameAt + callers) is synced into canonical, so the P2',
    '    # replace_once calls above are now skips. What stays deploy-only:',
    '    # (a) the live-score updater (canonical HTML has no #scorelabel),',
    '    # (b) the P14 paused-scrub pin (canonical has no pose system).',
    '    js = replace_once_or_skip(js, "// P15 (easing + turn-rate, display-only — see build script).",',
    '                      """// DEPLOY (full-match, 1 fps frames): interpolate positions/ball',
    '// linearly between adjacent 1-sec frames at runtime — the same',
    '// math the 10 fps exporter used offline. Labels/phases/segments',
    '// still use the nearest frame (round(t)); only positions/ball',
    '// are lerped, headings stay nearest-frame (no wraparound risk).',
    'let goalCache = null;',
    'function updateScore(t){',
    "  const el = document.getElementById('scorelabel');",
    '  if (!el || !timeline) return;',
    "  if (!goalCache) goalCache = timeline.events.filter((e) => e.action === 'goal');",
    '  let h = 0, a = 0;',
    '  for (const g of goalCache){',
    '    if (g.t > t + 1e-6) break;',
    "    if (g.player && g.player.startsWith('MU_')) h++;",
    "    else if (g.player && g.player.startsWith('ARS_')) a++;",
    '  }',
    '  el.textContent = `MU ${h}–${a} ARS`;',
    '}',
    '',
    '// P15 (easing + turn-rate, display-only — see build script).""",',
    '                      "P2-updatescore", "function updateScore(t){")',
    '    js = replace_once_or_skip(js, """        p.group.rotation.y += Math.max(-stepMax, Math.min(stepMax, d));',
    '      }',
    '    }',
    '  }',
    '}',
    'function seek(t){""",',
    '                      """        p.group.rotation.y += Math.max(-stepMax, Math.min(stepMax, d));',
    '      }',
    '    }',
    '  }',
    '  // P14: paused scrub — applyFrame returns early when the frame index is',
    '  // unchanged, so setPose is not re-run within a frame; pin one-shot clip',
    '  // times to the exact t here, otherwise a scrub inside one frame leaves',
    '  // the joints at the old offset while the RIG Y/lean already moved.',
    '  if (!playing){',
    '    const fn = timeline.frames[fi];',
    '    if (fn){',
    '      for (const fp of fn.players){',
    '        const p = players[fp.id];',
    '        if (!p || !p.curAction || !POSE_CLIP[fp.pose]) continue;',
    '        const off = poseOffsetS(fp, fn.t, t);',
    '        const act = p.curAction, dur = act.getClip().duration;',
    '        if (act.time >= dur - 0.01 && off < dur - 0.05) restartOneShot(act, off);',
    '        else act.time = off;',
    '      }',
    '    }',
    '  }',
    '  updateScore(t);',
    '}',
    'function seek(t){""",',
    '                      "P2-pausedscrub", "// P14: paused scrub — applyFrame returns early")',
]
lines[ins_at:ins_at] = new_block
LOG.append(f'OP10 P2 remainder inserts ({len(new_block)} lines)')

# ---------- OP11: P14-applyFrame -> new anchor (canonical applyFrame now sets targetRotY) ----------
i = find('    p.group.rotation.y = THREE.MathUtils.degToRad(90 - fp.heading_deg);')
lines[i:i + 1] = [
    '    // P15: facing is a TARGET now — applyFrameAt rotates the displayed',
    '    // facing toward it at most P15_TURN_DEG_S (no instant snap).',
    '    // First frame snaps (no previous facing to rotate from).',
    '    // facing_deg (body) when present, else heading_deg (travel).',
    '    const tgtY = THREE.MathUtils.degToRad(90 - (fp.facing_deg ?? fp.heading_deg));',
    '    if (p.targetRotY === undefined) p.group.rotation.y = tgtY;',
    '    p.targetRotY = tgtY;',
]
LOG.append('OP11a P14-applyFrame anchor: rotation line -> targetRotY block')
j = find('"""function applyFrame(fi){')
k = j
while not lines[k].lstrip().startswith('js = replace_once(js,'):
    k -= 1
    assert k >= 0
assert 'replace_once_or_skip(' not in lines[k]
lines[k] = lines[k].replace('replace_once(', 'replace_once_or_skip(', 1)
LOG.append('OP11b P14-applyFrame call -> _or_skip')
c = find('  }""", "P14-applyFrame")')
lines[c] = lines[c].replace('"P14-applyFrame")', '"P14-applyFrame", "setPose(p, fp, poseOffsetS(fp, f.t, t));")')
LOG.append('OP11c P14-applyFrame marker')

# ---------- OP12: P14-demo -> new anchor (end of getInterpAt) ----------
c = find('", "P14-demo")')
s = call_start(c)
assert lines[s].strip().startswith('js = replace_once(js, "  getBallSync:'), lines[s]
new_demo = [
    '    js = replace_once_or_skip(js, """    if (ballGroup) out.ball = { x: +ballGroup.position.x.toFixed(3), y: +ballGroup.position.y.toFixed(3), z: +ballGroup.position.z.toFixed(3) };',
    '    return out;',
    '  },',
    '};""",',
    '                      """    if (ballGroup) out.ball = { x: +ballGroup.position.x.toFixed(3), y: +ballGroup.position.y.toFixed(3), z: +ballGroup.position.z.toFixed(3) };',
    '    return out;',
    '  },',
    '  // P14: pose state for screenshots/QC (hipY proves the slide).',
    '  getPose: (pid) => {',
    '    const p = players[pid]; if (!p) return null;',
    '    const f = timeline.frames[curFrame];',
    '    const fp = f && f.players.find(q => q.id === pid);',
    '    return { pose: fp && fp.pose, pose_t: fp && fp.pose_t, facing_deg: fp && fp.facing_deg, curAnim: p.curAnim,',
    '      hipY: hipWorldY(p), hipBone: p.hipBoneName || null, groupY: +p.group.position.y.toFixed(3),',
    '      leanDeg: +THREE.MathUtils.radToDeg(p.group.rotation.x).toFixed(1) };',
    '  },',
    '  getClipCache: () => Object.keys(clipCache),',
    '  // P14: closeup follow-player hook (screenshot/QC only; default null = ball-follow, unchanged for users).',
    "  followPlayer: (pid) => { camFollowPid = pid; },",
    '  unfollowPlayer: () => { camFollowPid = null; },',
    '};""", "P14-demo", "getPose: (pid) => {")',
]
lines[s:c + 1] = new_demo
LOG.append('OP12 P14-demo -> new anchor (end of getInterpAt)')

# ---------- OP13: P14-lerp -> two calls with new anchors ----------
c = find('", "P14-lerp")')
s = call_start(c)
assert lines[s].strip().startswith('js = replace_once(js, "        p.group.position.set(fp.x + dx * frac, bob,'), lines[s]
new_lerp = [
    '    js = replace_once_or_skip(js, "        const pp = mPrev ? mPrev.get(fp.id) : null;",',
    '                      """        const fn = timeline.frames[fi];',
    '        const fpn = fn ? fn.players.find(q => q.id === fp.id) : null;',
    '        const pp = mPrev ? mPrev.get(fp.id) : null;""", "P14-lerp-fn", "poseYOffset(fpn, fn.t, t)")',
    '    js = replace_once_or_skip(js, "        p.group.position.set(ex, bob, ez);",',
    '                      """        p.group.position.set(ex, bob + (fpn ? poseYOffset(fpn, fn.t, t) : 0), ez);',
    '        if (fpn) p.group.rotation.x = poseLean(fpn, fn.t, t);""", "P14-lerp-line", "poseYOffset(fpn, fn.t, t)")',
]
lines[s:c + 1] = new_lerp
LOG.append('OP13 P14-lerp -> two calls (fn insert + line)')

# ---------- Docstring + section comments ----------
i = find('  P2 runtime interpolation for 1 fps frames (applyFrameAt) + callers')
lines[i] += ' — SYNCED into canonical 2026-11-07 as P2-minimal (dt-aware) + P15; only the score updater + paused-scrub remainder stays deploy-only.'
i = find('      accel). Display-only: timeline/engine/events untouched.')
lines[i] += ' SYNCED into canonical 2026-11-07 (sub-patches below are now skips).'
i = find('    # P15 (2026-11-07, ba: "cau thu di chuyen ki cuc, truot bang / xoay')
lines[i:i] = [
    '    # P15 SYNCED into canonical 2026-11-07 (P2-minimal + P15) — the five',
    '    # sub-patches below are replace_once_or_skip (skip when the marker',
    '    # is already present in canonical).',
]
i = find('    interp = """')
lines[i:i] = [
    '    # P2 SYNCED into canonical 2026-11-07 (P2-minimal + P15) — the',
    '    # interp string below is retained only because the (skipped)',
    '    # P2-seek call still references it; the live interpolation now',
    '    # comes from canonical.',
]
LOG.append('docstring + section comments updated')

P.write_text('\n'.join(lines))
print('\n'.join(LOG))
print(f'OK: {P} updated, {len(lines)} lines')
