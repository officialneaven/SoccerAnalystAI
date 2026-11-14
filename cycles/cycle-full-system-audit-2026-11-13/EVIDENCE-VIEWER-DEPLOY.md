# EVIDENCE — VIEWER / DEPLOY AREA (full-system audit, cycle-full-system-audit-2026-11-13)

- **Auditor:** Viewer/Deploy area auditor (findings only — no viewer code, build script, or doc edited).
- **Date/time of audit:** 2026-11-13 ~19:47 +07 (Asia/Ho_Chi_Minh).
- **Instruction check (coordinator-supplied, reused):** Drive `.instruction` AGENTS.md md5 `a97ea92186d5745812e84744b34c8b77`, byte-identical with local mirror `~/workspace/instruction/AGENTS.md`, mirror date 2026-10-16, no conflict. No conflict spotted during this audit.
- **Scope on disk:** `~/workspace/SoccerAnalystAI/` — `viewer-3d/` (canonical), `cloudflare-viewer/` (build script, wrangler config, `public/`), `engine/run-sim-export-full-l5c.ts`, `engine/src/timeline-export.ts`, deploy logs in `cycles/cycle-line-hold-2026-11-13/` and `cycles/cycle-p1-perception-2026-11-09/`.
- **Git state at audit:** HEAD `ee7b290` (line-hold T2). Working tree has uncommitted changes in `viewer-3d/demo-timeline.js` (+153/−3), `viewer-3d/demo-timeline.html` (+8/−2), `viewer-3d/timelines/mu-ars-full-seed8-l5c.json` (1 line replaced = whole file), `engine/run-sim-export-full-l5c.ts` (+2/−2). **This audit audits the COMMITTED versions and notes the working-tree difference wherever it matters.**
- **Live site checked by curl only (read-only GET, no browser visit claimed):** `https://soccer-sim-viewer.dannytran-onthego.workers.dev/` — index, `demo-timeline.js`, timeline JSON (full download, md5 compared).
- **Not touched:** no commit/push/deploy, no `wrangler deploy`, build script only read (never executed), no message to the UI Game chat, no edit to any `viewer-3d` file.

---

## 1. Deploy chain — export → build → wrangler → verify

### 1.1 Step map (all steps manual; no chain script, no CI)

| # | Step | Command / script | Input → output | Timing evidence |
|---|------|------------------|----------------|-----------------|
| 0 | Engine change (prerequisite) | engine work on branch, commit | `engine/src/*.ts` → commit `ee7b290` | — |
| 1 | **Export** | `engine/run-sim-export-full-l5c.ts` (216 lines, Node .ts) — **exact invocation is NOT recorded in any cycle doc or npm script** (`engine/package.json` has only `demo` and `test` scripts; no `tsx` reference found in cycle docs) | sim seed 8, 90 min, 30 Hz → `viewer-3d/timelines/mu-ars-full-seed8-l5c.json` (23,902,500 B) | **Duration UNVERIFIED from logs** (export log has no timestamps; task brief says ~60 s — not measured here). File mtime 2026-11-13 12:17:59 UTC (= 19:17:59 +07) |
| 2 | **Build** | `python3 cloudflare-viewer/build-deploy-seed8.py` (942 lines) | canonical `viewer-3d/*` + timeline + `cycles/cycle-pose-model-2026-11-07/anims-only-2clips.glb` + `slide-rig.json` → `cloudflare-viewer/public/` (38,324,551 B, 34 files) | Log mtime 12:18:08 UTC — ≤ 9 s after the timeline file mtime (upper bound only, not a build-duration measurement) |
| 3 | **Deploy** | `wrangler deploy --config cloudflare-viewer/wrangler.toml` (`cloudflare-viewer/wrangler.toml:2`) | `public/` → Workers `soccer-sim-viewer` | Log mtime 12:18:26 UTC; wrangler internal: asset upload 5.64 s + upload 10.70 s + triggers 1.12 s ≈ 17.5 s. **Only 1 file uploaded** (the timeline) — JS/HTML unchanged vs previous deploy |
| 4 | **Verify** | curl (this audit) + `cloudflare-viewer/verify-live.mjs` (Playwright, live URL) | — | No verify-live output for version `271e54c0` found in `cloudflare-viewer/checks/` — see §6 |

Result of step 3 (`cycles/cycle-line-hold-2026-11-13/wrangler-deploy.log`): wrangler 4.92.0, `Current Version ID: 271e54c0-c21a-4552-9020-59c2ec9545f4`, URL `https://soccer-sim-viewer.dannytran-onthego.workers.dev`.

### 1.2 Single points of failure / manual steps

1. **Wrangler binary lives in another project.** Only copy found: `~/workspace/nhatrangtour/node_modules/.bin/wrangler` (symlink → `../wrangler/bin/wrangler.js`; `wrangler2` also present there). No wrangler in `SoccerAnalystAI/`, no `which wrangler` on PATH. If `~/workspace/nhatrangtour/node_modules` is pruned/reinstalled, deploy step 3 has no binary. (Also: `wrangler --version` took ~160 s wall time in this audit, apparently hanging on the proxy warning — the binary is slow to start in this environment; not a deploy failure, but a deploy-latency hazard.)
2. **Auth token lives in another project.** `cloudflare-viewer/wrangler.toml:4-6` says auth is "the project's existing Cloudflare credential (NhaTrang CRM .env CLOUDFLARE_API_TOKEN, used transiently via environment — never stored here)". Verified on disk: `~/workspace/nhatrangtour/.env` exists, chmod 600, contains the string `CLOUDFLARE_API_TOKEN` (1 match; value never read). If that `.env` is rotated/deleted, deploy fails with an auth error and nothing in this repo tells the operator where the token lives except the wrangler.toml comment.
3. **The timeline is a single 23.9 MB JSON.** 23,902,500 B = **91.2% of 25 MiB** (26,214,400 B) / **95.6% of 25,000,000 B**. The 25 MB/file Cloudflare limit is cited in `engine/run-sim-export-full-l5c.ts:142` ("Compact storage for the 25 MB/file Cloudflare limit"). Any growth — more frames, `lineHold` fields, richer events — can tip the deploy over the limit with no chunking, compression, or split plan in the pipeline.
4. **No freshness check between steps.** The build script copies whatever `viewer-3d/timelines/mu-ars-full-seed8-l5c.json` currently is, with no mtime/meta check against the engine commit. An export failure (or a skipped export) followed by build+deploy silently ships the previous match as if it were new. Likewise a build failure (`replace_once` exits non-zero on count ≠ 1) does not block a subsequent manual `wrangler deploy` of the stale `public/` — the steps are independent shell commands.
5. **Export invocation is unrecorded.** No npm script, no command line in any cycle doc, no `tsx` dependency. The next operator must rediscover how to run the export (Node 24.22.1 is installed and can run `.ts` directly, but that is inferred, not documented).
6. **`public/` is gitignored, not versioned.** `.gitignore:22` → `cloudflare-viewer/public/`. Only the script + canonical sources are in git. The actually-deployed bytes can only be reconstructed by re-running the build from the right working-tree state — which, as §4 shows, is currently NOT the committed state.
7. **No rollback / no version delete (per brief, UNVERIFIED here).** Task brief states wrangler has no `versions-delete` and API delete returns 10405. This audit did not run `wrangler versions list` (needs auth; not run) and found no delete procedure in repo docs. At least 4 versions are known (§4); whether old-version accumulation is a problem is **UNVERIFIED** — no quota/limit error appears in any deploy log.

### 1.3 What breaks if one step fails

| Failing step | Consequence | Detected by |
|---|---|---|
| Export fails / is skipped | Build copies the previous timeline; deploy ships the old match under the new version ID | Nothing — no mtime/meta gate. Only a human reading `meta.source` in the JSON would notice |
| Build fails (`PATCH FAIL`, missing `anims-only-2clips.glb` / `slide-rig.json`) | `public/` is left half-deleted (`shutil.rmtree(DST)` runs first) or stale; script exits non-zero | The operator running it, if they watch exit code |
| Wrangler deploy fails (auth, network, 25 MB limit) | Live stays on the previous version; local `public/` looks new | Wrangler's own error output; no alert, no retry |
| Verify skipped (as for `271e54c0` — no verify-live output found) | Stale page text (§C-1) and live/local divergence (§C-4) ship undetected | Nothing — this audit caught them by curl after the fact |

---

## 2. Timeline content vs viewer

### 2.1 What the (working-tree / live) timeline JSON actually contains

Verified by parsing `viewer-3d/timelines/mu-ars-full-seed8-l5c.json` (23,902,500 B, md5 `9fc73fa4b1b48550664139521e3c6d4e`):

- Top keys: `meta`, `players`, `events`, `frames`, `stats`.
- `meta`: `version: timeline-v1`, `kind: SIMULATED_NOT_REAL_DATA`, title "MU vs Arsenal — Mô phỏng FULL TRẬN (engine line-hold T2, commit ee7b290, seed 8)", `source` = line-hold T2, run 2026-11-13, suite 206/209, `finalScore: 0-1`, `firstGoal: {tSec: 519.2, matchMinute: 8:39, team: away, scorer: Ebere Eze, scorerDisplayId: ARS_8_Eze}`, `tick_hz: 1`, `duration_s: 5400`, pitch 110 × 68.95, `fabrication` block (positions/numbers/ids/anim/pose/coords/frame_rate/track_id/energy disclaimers).
- `players`: 22, `{id, team, jersey, role, position, name, track_id}` — e.g. `MU_1_Lammens`, team MU, jersey `1`, role `goalkeeper`, position `GK`, name `Senne Lammens`. Display numbering 1–11 by line, **not** real shirt numbers (documented in meta).
- `frames`: **5,401 @ 1 fps**, `t` 0..5400 step 1.0, 22 players per frame, every frame has `ball {x, y, z}` (0 null-ball frames).
- Frame player keys (identical on all sampled frames): `id, team, x, z, speed_m_s, heading_deg, anim, energy, state, role, facing_deg, pose` (+ `pose_t` when non-null). **`head_deg` is NOT in the file** — `engine/src/timeline-export.ts` writes it, but the post-processing in `engine/run-sim-export-full-l5c.ts` drops it ("head_deg omitted (always = facing_deg in v1, B6)").
- `events`: **3,640**, keys `{t, player|null, action, anim, note}`. Action counts: press 1322, pass 691, dribble 558, possession_change 456, pass_failed 387, tackle 76, free_kick 33, offside 18, clearance 15, throw_in 15, foul 15, shot 14, goal_kick 8, yellow_card 5, save 5, injury 5, dropped_ball 5, kickoff 2, take_ball 2, second_yellow 2, red_card 2, goal 1, block 1, corner 1, full_time 1.
- `stats`: keys `meta, l0, teams, eventList, blanks` — present, viewer ignores it (see §2.3).
- Pose distribution over all frames: jog 46,225; idle 34,827; walk 32,149; dribble 2,051; pass 1,712; set 609; shuffle 430; receive 357; sprint 333; **tackle 76; throw_in 38; shot 15; slide 0; header 0**.
- Frame `phase` values: `attacking_transition, progression, organised_attack, build_up` (per snapshot).
- Frame `role` values (sim roles, first 10 frames): Attack, Press, HoldLine, Progress, Goalkeeper, BuildUp, Guard, Mark. Frame `state` values: None, Holding Line, Standing, Pressing, Jockeying.

### 2.2 lineHold / runLog — confirmed ABSENT

- `grep -c "lineHold|runLog"`: timeline JSON **0**, `engine/src/timeline-export.ts` **0**, `engine/run-sim-export-full-l5c.ts` **0**.
- The working-tree `viewer-3d/demo-timeline.js:348` says the same in a comment: "timeline JSON carries no lineHold field (grep: 0 matches), so there is nothing to colour by".
- Consequence: the timeline carries **no per-line hold/broken/stretched state**. Any line overlay can only draw neutral geometry (see §7).

### 2.3 Events: `action`, not `type`

- Engine events use `type` (`engine/src/timeline-export.ts:373-410`); the exporter maps `carry → dribble`, keeps other names, and writes **`action`** (+ `anim` clip name or `"BLANK"`, + `note` with `expectation=`/`outcome=` when present). The viewer reads `e.action` (e.g. deployed `updateScore` filters `action === 'goal'`; `buildGoalButtons` likewise). No viewer code reads a `type` field on timeline events. No mismatch here — but any consumer expecting engine `type` names on the timeline will find `dribble` where the engine said `carry`.

### 2.4 What the viewer renders from it, and the read/write gaps

| Timeline field | Exporter writes? | Canonical viewer (HEAD) reads? | Deployed viewer reads? |
|---|---|---|---|
| `meta.kind`, `meta.duration_s` | yes | yes (`demo-timeline.js` HEAD: `meta.kind` check, `meta.duration_s` for scrub/clock) | yes |
| `meta.firstGoal`, `meta.finalScore` | yes | **no** | **no** — score is recomputed at runtime from goal events by deploy-only `updateScore` |
| `meta.title` / `meta.source` | yes | no (title comes from HTML patch H-title) | no |
| `frames[].t / phase / ball{x,y,z}` | yes | yes (positions, ball, clock) | yes |
| `frames[].players[].id/team/x/z` | yes | yes | yes |
| `speed_m_s / heading_deg` | yes | yes (locomotion band, facing fallback) | yes |
| `anim` (0.9 s label window) | yes | **yes — the ONLY action signal** (`setAction`, `ACTION_CLIPS`, HEAD:64,372,411) | yes as fallback label, but pose takes precedence |
| `facing_deg` | yes | **no** (HEAD has 0 `setPose`/`clipForPose`/`getPose`; the single `POSE_CLIP`/`updateScore` hits in HEAD are a comment at HEAD:441-442 saying they don't exist in canonical) | **yes** (P14 `setPose`, body facing) |
| `pose` / `pose_t` | yes | **no** | **yes** (P14, pose-driven clips + crossfade) |
| `head_deg` | exporter writes, **post-processing drops it** | no | no |
| `energy` (real, per frame) | yes | **no** — squad strip cycles `DEMO_LEVELS = [95, 65, 40, 15]` (`viewer-3d/demo-timeline.js:34`, use at :808 working / :661 HEAD) | **no** (same) |
| `state` / `role` (per frame) | yes | **no** | **no** |
| `players[].role` (`goalkeeper`/`player`) | yes | yes (squad split GK vs outfield, HEAD:689-690) | yes |
| `players[].position / name / jersey / track_id` | yes | position/name used for labels; `track_id` unused | same |
| `stats` | yes | **no** | **no** |
| `events[].note` (`outcome=`) | yes | no | yes, only via P14 `outcomeFor` regex (slide/dribble outcome) |
| Camera | — | P13 lock is **synced** into canonical (3 fixed views) | same (P13 sub-patches all SKIP in 12:18 build) |

**Net:** nothing the deployed viewer reads is missing from the timeline. The gaps run the other way — the exporter writes real per-frame `energy`, full `stats`, `firstGoal`/`finalScore`, and frame `state`/`role` that **no viewer reads**. The most visible one is energy: the timeline carries real sim energy every frame, the viewer shows cycling demo levels instead (the deployed page text itself admits this in H-detail2: "mức demo xoay vòng, không phải số thật — gap đã biết; timeline có mang energy thật từng frame nhưng demo chưa đọc nó").

---

## 3. Patch inventory — P1–P15 in `cloudflare-viewer/build-deploy-seed8.py`

Script has **57 patch applications** (33 hard `replace_once` + 24 conditional `replace_once_or_skip`; P6 and P12 exist as comments only — P6 replaced by P14, P12 synced and its block removed with a "do not re-add" note). The 2026-11-13 12:18 build log (`cycles/cycle-line-hold-2026-11-13/build-deploy-seed8.log`) shows **13 SKIP** (already in canonical) → **44 applied live-only** in that build.

### 3.1 Status by patch family

| Patch | What it does | Status in 12:18 build | Divergence |
|---|---|---|---|
| P1 | Default timeline → `mu-ars-full-seed8-l5c.json` | APPLIED live-only | Canonical default is still the 10 s sample (`mu-bou-sample-buildup-10s.json`) |
| P2 | 1 fps runtime interpolation (`applyFrameAt`) + callers + live score + paused-scrub pin | SPLIT: `P2-seek`, `P2-animate` SKIP (synced as P2-minimal + P15); `P2-init` (goal-buttons call), `P2-updatescore`, `P2-pausedscrub` APPLIED live-only | Score updater + paused-scrub pin exist only in deploy |
| P3 (+helper) | Match-clock MM:SS in `tlabel` | APPLIED live-only | Canonical shows raw seconds (`t = 0.0s / 10.0s` format) |
| P5 | Goal-jump buttons (`buildGoalButtons`) | APPLIED live-only | Canonical has no `#goals` buttons |
| P8 | Kits: ARS yellow/navy | APPLIED live-only | Canonical ARS is red `0xEF0107` (clashes with MU red) |
| P9 | In-bowl broadcast camera (0,25,45), FOV 40 | APPLIED live-only (2 sub-patches) | Canonical camera is the old outside-bowl position/FOV 30 |
| P10 | Shadows (PCFSoft, sun ±80, 2048) | APPLIED live-only (4 sub-patches) | Canonical has shadows off |
| P11 | Run-bob in the lerp | SKIP (synced) | — |
| P12 | Ball visibility | SYNCED, block removed from script | — |
| P13 | Camera lock, 3 fixed views, no free view | SKIP ×4 (`controls`, `animate`, `buttons`, `detail`) — synced 2026-11-07 07:17 UTC; `P13-detail-dedupe` APPLIED (removes a duplicated paragraph) | — |
| P14 | **Pose v1** (pose-driven clips, `facing_deg`, slide RIG, `anims-only.glb`, `setPose`, `getPose`, follow-player hook) | **APPLIED live-only ×16** (`consts`, `preload`, `segments`, `outcome-slide`, `outcome-dribble`, `phaseInfo`, `phaseLabel`, `setPose`, `applyFrame`, `playerfields`, `demo`, `follow-decl`, `follow-cam`, `rotyxz`, `lerp-fn`, `lerp-line`); only `outcome-guard` SKIP (synced as a prerequisite) | **Largest divergence: the entire pose system exists only in the deploy script** |
| P15 | Easing (Catmull-Rom) + turn-rate 360°/s | SKIP ×5 (`helpers`, `maps`, `ease`, `turnrate`, `demo`) — synced 2026-11-07 | — |
| H-title / H-h1 / H-warn / H-detail1 / H-detail2 / H-4x / H-score / H-goals | HTML text: title, headers, warn, details, 4× button, `#scorelabel`, goals row | APPLIED live-only ×8 | Page text is hardcoded per-match in the script — see C-1 (stale since the P1-step-7 deploy) |

### 3.2 Quantified divergence (canonical vs deployed)

- `diff` working-tree canonical `viewer-3d/demo-timeline.js` vs `cloudflare-viewer/public/demo-timeline.js` (rebuilt 12:41, §4): **345 changed lines (56 removed + 289 added)**. Of the changed lines, 28 contain P-series markers (`POSE`/`setPose`/`updateScore`/`applyFrameAt`/P13–P15/P8–P11).
- `diff` HEAD canonical vs the same `public/demo-timeline.js`: **501 lines** — the extra ~156 lines are the uncommitted SHAPE code (§4), not patches.
- HTML: `diff` live `index.html` (7484 B) vs current `public/index.html` (8064 B) is only the uncommitted SHAPE/HUD-collapse lines; the patch delta itself (H-* + P13 buttons) is already in both.
- The live JS (51876 B) contains: `updateScore` ×3, `POSE_CLIP` ×6, `getPose` ×3, `P15_TURN` ×4, `applyFrameAt` ×8, `SHAPE` ×0 — i.e. the 12:18 patch set, pre-SHAPE.
- **This divergence is a conflict source:** any canonical refactor touching an anchor string (`applyFrame`, `seek`, preload block, `ACTION_CLIPS` line, camera setup) makes the corresponding `replace_once` fail hard (`PATCH FAIL … found N occurrences (expected 1)`, script exits) and blocks the deploy; conversely any fix made only in the deploy script is invisible to canonical QC (including the v8.x viewer loop, which audits canonical files).

---

## 4. Version history + live verification (curl, 2026-11-13 ~19:47 +07)

### 4.1 Known versions (from deploy logs / cycle docs)

| Version ID (short) | Content | When |
|---|---|---|
| `9ef521c8` | P13 camera lock (deploy ~07:12 +07) | 2026-11-07 |
| `0a266e7b` | Pose v1 slide fix (hip no longer under pitch) | 2026-11-07 |
| `d57d3f8d` | P1 step-7 match, MU 3–1 Arsenal, seed 8 | 2026-11-12 08:50 +07 |
| `271e54c0` | **Current live.** Line-hold T2, MU 0–1 Arsenal (Eze 8:39), seed 8 | 2026-11-13 19:18 +07 (`271e54c0-c21a-4552-9020-59c2ec9545f4`) |

Total version count: **UNVERIFIED** — `wrangler versions list` was not run (needs the token; out of scope for a read-only file audit). No delete procedure exists in repo docs; the brief's "no versions-delete, API delete returns 10405" was **not independently verified** here. No quota/limit error appears in any deploy log, so old-version accumulation is currently a latent risk, not an observed problem.

### 4.2 Live verification by curl (this audit)

| Check | Result |
|---|---|
| `GET /` | HTTP 200, **7484 B** — matches the 12:18 build log (`index.html 7484`), **not** current `public/index.html` (8064 B, rebuilt 12:41, undeployed) |
| `GET /demo-timeline.js` | HTTP 200, **51876 B** — matches the 12:18 build log (`demo-timeline.js 51876`), **not** current `public/demo-timeline.js` (59166 B). Markers as in §3.2; `SHAPE` ×0 |
| `GET /timelines/mu-ars-full-seed8-l5c.json` | HTTP 200, full 23,902,500 B; **md5 `9fc73fa4b1b48550664139521e3c6d4e` = working-tree file = public copy**. (Note: the server ignored the `Range: 0-2000` request and returned the whole file — curl `Range` is not honoured by this Workers asset serving, so partial fetches don't save bandwidth.) |
| Live `<title>` | "MU vs Arsenal — Mô phỏng FULL TRẬN (engine L5b+§1, seed 8)" — **STALE** (see C-1) |
| Live `.warn` text | "…tỉ số chung cuộc MU 2–2 Arsenal" — **STALE** (see C-1) |
| Live detail text | "4 bàn thắng (Šeško 8:18, Fernandes 27:57, Rice 66:18, Saka 86:31 đá phạt)" — **STALE** (see C-1) |
| Live timeline meta (same URL) | line-hold T2, finalScore 0–1, 1 goal (Eze 8:39) — the page text and the timeline on the **same live deployment disagree with each other** |

### 4.3 Committed vs working vs live vs local-public (four-way split)

| Artifact | State | Match |
|---|---|---|
| Committed `viewer-3d/timelines/mu-ars-full-seed8-l5c.json` (HEAD) | L5b + AMEND-D §1, run 2026-11-07, **2–2, 3,131 events**, first goal Šeško 8:18 | Old match |
| Working-tree timeline (uncommitted, 1 line replaced) | Line-hold T2, run 2026-11-13, **0–1, 3,640 events**, first goal Eze 8:39 | **= live (md5 match)** |
| Live timeline | = working-tree file | 0–1 |
| `cloudflare-viewer/public/` (rebuilt 12:41 UTC, after the 12:18 deploy) | Built from working-tree canonical **including uncommitted SHAPE code** (156 JS lines + 10 HTML lines); timeline copy identical to live | **≠ live** (JS 59166 B vs live 51876 B; HTML 8064 B vs live 7484 B) |
| Committed `viewer-3d/demo-timeline.js` (HEAD, 747 lines) | Pre-SHAPE, anim-keyed | ≠ live JS (live has P14/P2/P3/P5/P8/P9/P10 patches) |
| Working-tree `demo-timeline.js` (897 lines) | + SHAPE overlay (21 lines, toggle, HUD collapse) | Source of the 12:41 public rebuild; **not deployed, not committed** |

The export script itself is also uncommitted: `engine/run-sim-export-full-l5c.ts` diff vs HEAD is exactly the title/source relabel P1-step-7 → line-hold T2. So the deployed timeline was produced by an **uncommitted exporter from an uncommitted engine state** — it cannot be reproduced from HEAD alone.

---

## 5. Viewer known issues — status (not re-reported as new unless changed)

| Issue | Status at audit |
|---|---|
| Mobile landscape 844×390: 3D area ~180 px tall; control bar covers canvas centre; close-up ball hidden behind control bar (marker cyan only peeks out) | **Known, still open, unchanged.** Documented in `cycles/cycle-camera-lock-2026-11-07/SYNC-UI-GAME-P13.md` §6 and `HANDOVER-P15-UI-GAME.md:71` ("lỗi cũ vẫn còn y hệt cả hai bên … không thuộc P15"). No patch since P13/P15 addresses it. Proposed direction on file: collapse the top panel / let the canvas fit the visible area in mobile landscape. |
| Label collisions (Saka/Fernandes, Yoro/Eze — Danny's 19:26 screenshot) | **Known per brief; NOT verifiable from disk in this audit** (the screenshot is not in the repo paths checked). No label-collision fix exists in the build script or canonical viewer. |
| v8.7 / v8.8 / v8.9 status | **Cannot be verified from this repo.** No `v8.9`/`v8.8` string occurs in any repo `.md` (only `viewer-3d/../viewer-tokens/tokens-v8-9.json` exists on disk). The tactical-lab matchviewer HTML files live outside this repo (UI Game chat area). Per brief, v8.9 QC was still running (probe timeout 12/11 10:32, resumed 20:38, no verdict) — no verdict found on disk here. |
| Q3 pan-vs-fixed-wide (broadcast follows ball vs fixed wide) | **Known, awaiting Danny.** `cycles/cycle-camera-lock-2026-11-07/SYNC-UI-GAME-P13.md:106`, `SYNC-UI-GAME-P15.md:144`, `HANDOVER-UI-GAME.md:58,67`. Sync keeps pan-follow on both sides; a decision changes deploy + canonical together. |
| F-NB-R2-1 (analyst-launch button, no press feedback) | **Known per brief; 0 occurrences in this repo** (grep across repo `.md` found nothing). Cannot verify or update status from disk. |
| Impeccable gate: exit 0 does not catch runtime-undefined CSS vars | **Known lesson per brief; 0 occurrences in this repo** (no `impeccable` string in `cycles/`, `viewer-3d/`, or the build script). The gate/config lives outside this repo (`~/workspace/design-skills`). No Impeccable run evidence exists for the viewer/deploy area in this repo. |

---

## 6. Verification method — what each check actually verifies, and what falls through

| Method | What it verifies | What it cannot see |
|---|---|---|
| **curl** (this audit) | HTTP 200, byte sizes, `<title>`/warn/detail text, JS marker presence, timeline md5 vs local, timeline meta | Rendering, WebGL, label collisions, camera framing, pose correctness, whether the 3D scene actually loads (a 200 + correct bytes can still be a blank canvas) |
| **Playwright local** (`verify-seed8.cjs`, `verify-p15.cjs`, `verify-ball*.cjs`, `verify-camlock.cjs`…) | Rendering + screenshots + `__demo` probes (`getInterpAt`, `getPose`) against a **local server** (`http://127.0.0.1:8893/8894/index.html`) serving `public/` | The live deployment (different bytes since 12:41); real-device layout/GPU; anything that only happens on the Workers URL (caching, asset serving) |
| **Playwright live** (`verify-live.mjs`) | Renders the **live** URL, waits for `__demo.ready`, screenshots `checks/live-t0.jpg`, captures page/console errors | **Not run for `271e54c0`** — no `live-t0.jpg` or log for this version in `cloudflare-viewer/checks/` (only older `l5c-*.png`, `p13-*`, `p15-*`, `seed8-*` shots). Live rendering state at audit time is therefore UNVERIFIED beyond curl |
| **Danny's eye on Find N5** | The only check that sees real-device layout (844×390, touch, real GPU); caught the 19:26 label collisions that no automated check caught | Not reproducible, not scripted, no artefact in the repo unless a screenshot is filed |

**Gaps that matter:** (1) No automated check compares live bytes vs `public/` after deploy — the current live/local split (§4.3) went undetected. (2) No check compares static page text vs timeline meta — C-1 shipped through two deploys. (3) Headless screenshots cannot reproduce Find N5 exactly, so mobile-landscape and label-collision issues only surface via Danny. (4) `verify-live.mjs` exists but is not wired into the deploy sequence — it is a manual afterthought, and for this deploy it was skipped.

---

## 7. Shape-drawing touchpoint — feasibility assessment (no drawing work done)

The UI Game chat is currently drawing the 21-line shape on the viewer (task sent 19:35 13/11). This section assesses **only** whether the pipeline blocks that work. It does not do the drawing.

**Feasible — nothing in the pipeline prevents drawing 21 lines between slots:**

- Frames carry everything the lines need: per frame, 22 players with `id, team, x, z` (1 s cadence, 5,401 frames). `players[]` carries `position` (GK/DR/DC/DL/DM/MC/AMC/AML/AMR/STC) + `name`, so slot resolution by position code works for 9 of 11 slots.
- The two DCs are disambiguated by kickoff geometry — **verified on the live timeline, frame 0**: MU attacks +x (GK at x=−48); de Ligt z=−8 → LCB, Yoro z=+8 → RCB (left = −z when attacking +x). ARS attacks −x (GK at x=+50); Saliba z=+8 → LCB, Gabriel z=−8 → RCB (left = +z when attacking −x). This matches the sanity expectations in the uncommitted shape code (`MU: LCB de Ligt / RCB Yoro; ARS: LCB Saliba / RCB Gabriel`).
- 1 fps vs 30 Hz sim is **not a blocker for drawing**: the deployed viewer interpolates (P2 linear + P15 Hermite) and the uncommitted shape code reads the players' *displayed* (eased) positions every frame, so lines follow smoothly. The data rate is 1 Hz, the display rate is full — lines move smoothly, they just cannot show sub-second shape changes.
- The uncommitted working-tree code already implements this (21 permanent lines, `SHAPE_POS2SLOT`, DC z-sort, toggle, neutral white ribbons at y=0.06) — it is in `viewer-3d/demo-timeline.js:188-…` and in the 12:41 `public/` rebuild, **not deployed, not committed**. Audited as evidence only; not touched.

**Blockers / limits for the shape work:**

1. **State colouring is impossible from the timeline.** No `lineHold`/`runLog` field exists (§2.2). Lines can only be neutral. Colouring by hold/broken/stretched needs an exporter change (write per-line state into the timeline) — a pipeline decision, not a viewer tweak.
2. **DM/MC → LDM/RDM is a convention, not geometry.** At kickoff both pivots sit on the centre line: Baleba (DM) x=−15 z=0, Mainoo (MC) x=−2 z=0 (ARS: Zubimendi x=17 z=0, Rice x=3 z=0). The uncommitted `SHAPE_POS2SLOT` maps DM→LDM, MC→RDM by code alone. If the true left pivot is the other one, the LDM—LW / RDM—RW lines swap sides. Needs a design decision (or a rule such as "deeper pivot = LDM" — Baleba is deeper at x=−15 — but that rule is not written anywhere).
3. **Slots are fixture positions, not live roles.** A drifting LW keeps his slot line; the graph shows the slot structure, not the live shape. Fine for v1; must not be read as measured shape.
4. **1 s quantization for any metric.** Any per-line measurement derived from frames (e.g. line length over time) inherits 1 s sampling; sub-second line events are invisible.

---

## (a) Ranked bottlenecks — viewer/deploy area

| Rank | Bottleneck | Measured how much | What unblocks it | What happens if it stays |
|---|---|---|---|---|
| **B1** | **Live page text lies about the live match** (stale hardcoded strings in the build script) | 3 strings (H-title, H-warn, H-detail1) stale across **2 deploys** (`d57d3f8d`, `271e54c0`): page says L5b / 2–2 / 4 goals (Šeško 8:18, Fernandes 27:57, Rice 66:18, Saka 86:31); timeline says line-hold T2 / 0–1 / 1 goal (Eze 8:39). Goal-jump text promises 4 buttons; live builds 1 | Generate title/warn/detail from timeline `meta` at build time (or delete hardcoded scoreline/goal text from the script) | Every deploy ships a wrong scoreline and goal list to Danny; the page contradicts its own timeline on the same URL |
| **B2** | **Canonical ↔ deployed divergence** (deploy script is the real viewer) | **44 live-only patch applications; 289 added / 56 removed lines** (345-line diff). The entire pose system (P14, 16 sub-patches: `setPose`, `POSE_CLIP`, `getPose`, slide RIG, `anims-only.glb` preload) exists **only** in `build-deploy-seed8.py` | Sync P14 (+ P1/P3/P5/P8/P9/P10) into canonical, or formally designate the build script as the viewer source of truth and audit that | Next canonical refactor touching any anchor string fails the build (`PATCH FAIL`, deploy blocked); fixes land in one place only; canonical QC (v8.x loop) never exercises the deployed pose code |
| **B3** | **Deploy is 3 manual steps with cross-project SPOFs and no chain** | 0 automation; export invocation unrecorded (no npm script, no doc); wrangler binary only under `~/workspace/nhatrangtour/`; token only in `~/workspace/nhatrangtour/.env`; no freshness gate between steps | One wrapper script export → build → deploy → curl-verify with `set -e`, a pre-deploy check (timeline mtime + `meta.source` vs engine commit), and the wrangler path/token documented in this repo | A skipped/failed export silently ships the old match as new; a failed build leaves `public/` half-deleted; a failed deploy leaves live stale with no alert; the next operator rediscovers the export command from scratch |
| **B4** | **Timeline at 91–96% of the Cloudflare single-file limit** | 23,902,500 B = 91.2% of 25 MiB / 95.6% of 25,000,000 B; no chunking/compression/split plan | Decide now: split timeline, compress, or drop fields (e.g. `stats`, per-frame `state`/`role` the viewer never reads) before the next exporter addition | The next exporter addition (e.g. `lineHold` fields for state-coloured lines) can fail the deploy outright with no fallback |
| **B5** | **Three-way live ≠ committed ≠ local-public split, with no gate detecting it** | Live JS 51,876 B vs public JS 59,166 B vs HEAD canonical 747 lines vs working 897 lines; live timeline = uncommitted file (md5 match) while committed timeline is the old 2–2 match; `public/` rebuilt 12:41 with uncommitted SHAPE code, undeployed | Commit-before-deploy rule + post-deploy md5 check (live vs `public/`) as a deploy step | Nobody can say from git what is live; a rebuild from HEAD silently reverts the match to 2–2; the UI Game chat's SHAPE work can be deployed or lost by accident |
| **B6** | **Live rendering never verified for this deploy** | 0 verify-live outputs for `271e54c0` in `cloudflare-viewer/checks/`; curl-only verification (this audit) cannot see rendering | Run `verify-live.mjs` (or equivalent) as a mandatory post-deploy step and file the screenshot + console errors | A blank canvas / broken GLB / JS error on the live URL would only be caught by Danny opening it |

---

## (b) Conflicts — with file:line, severity, resolving decision/measurement

| ID | Conflict | File:line | Severity | Resolving decision / measurement needed |
|---|---|---|---|---|
| **C-1** | Static page text (L5b, 2–2, 4 goals) vs live timeline (line-hold T2, 0–1, 1 goal) on the same deployment | `cloudflare-viewer/build-deploy-seed8.py:900` (H-title), `:904` (H-warn), `:906` (H-detail1); live `index.html` `<title>` + `.warn` (curl-verified 2026-11-13 19:47 +07) | **HIGH** | Decision: generate these strings from timeline `meta` at build time. Measurement to close: after next deploy, curl live title/warn and diff against `meta.title`/`meta.finalScore`/`meta.firstGoal` — must match exactly |
| **C-2** | Live timeline is uncommitted; committed timeline is a different match | `viewer-3d/timelines/mu-ars-full-seed8-l5c.json` (working: 0–1, 3,640 events; HEAD: 2–2, 3,131 events, run 2026-11-07) | **HIGH** | Decision: commit the timeline + the exporter relabel (`engine/run-sim-export-full-l5c.ts:176-178`, uncommitted title/source change) before the next deploy, or formally record that timeline deploys come from the working tree. Measurement: `git status` clean + live timeline md5 = committed file md5 |
| **C-3** | Pose system exists only in deploy script; canonical viewer is anim-keyed | `cloudflare-viewer/build-deploy-seed8.py:359` (P14-consts), `:411` (P14-preload), `:582` (P14-setPose) vs `viewer-3d/demo-timeline.js` HEAD:64 (`ACTION_CLIPS`), :372 (`setAction`), :411 (`setAction(p, fp.anim)`) | **HIGH** | Decision: sync P14 into canonical (then P14 patches become skips like P15) or accept the script as the viewer source. Measurement: `grep -c setPose` on canonical = live count, and a rebuild with 0 newly-applied P14 patches |
| **C-4** | Local `public/` (12:41 rebuild, SHAPE) vs live (12:18 build) | `cloudflare-viewer/public/demo-timeline.js` 59,166 B (mtime 12:41:29 UTC) vs live 51,876 B; `public/index.html` 8,064 B vs live 7,484 B; `.gitignore:22` hides `public/` from git | **MEDIUM** | Decision: do not deploy from the 12:41 `public/` until the SHAPE work is committed and Danny approves; re-run the build from a known state for the next deploy. Measurement: post-deploy md5 live == `public/` |
| **C-5** | Exporter writes real data the viewer ignores (energy, stats, firstGoal/finalScore, frame state/role) | `engine/src/timeline-export.ts` (writes `energy`, `state`, `role`, `stats`) vs `viewer-3d/demo-timeline.js:34` + `:808` (`DEMO_LEVELS` cycling) | **MEDIUM** | Decision: either read real `energy` in the squad strip (drop `DEMO_LEVELS`) or drop the unread fields from the timeline to buy headroom under the 25 MB limit (B4). Measurement: squad gauge values equal frame `energy` at the same `t` |
| **C-6** | Timeline is 1 fps / ball arcs are chords, but the viewer presents smooth motion as if continuous | `engine/src/timeline-export.ts` header comment (v1 limitation) + `engine/run-sim-export-full-l5c.ts:142` (frame_rate fabrication note) | **LOW** (documented) | No decision needed for display; for any future per-line metric (§7), record the 1 s quantization in the metric's definition |
| **C-7** | DM/MC → LDM/RDM slot mapping is a convention; both pivots are at z=0 at kickoff | `viewer-3d/demo-timeline.js` working tree `SHAPE_POS2SLOT` (DM→LDM, MC→RDM); timeline frame 0: Baleba x=−15 z=0, Mainoo x=−2 z=0 | **MEDIUM** (for shape work) | Decision: confirm which pivot is left (or define the rule, e.g. deeper pivot = LDM). Measurement: kickoff x/z already on file (§7); the rule just needs to be written down |
| **C-8** | Slide pose never fires on the live timeline (0/76 tackles), header never fires — the most-tested P14 feature is unexercised live | Timeline pose counts (§2.1); `engine/src/timeline-export.ts` slide split `SLIDE_SPEED_M_S = 5.0` | **LOW** | Measurement: check whether any tackler speed reaches 5.0 m/s on this timeline (possible `speedAround` edge: floor==ceil at integer-second events gives speed 0 — see `timeline-export.ts` comment on `speedAround`). Not a deploy blocker; a pose-coverage note for the pose area |
| **C-9** | Version accumulation with no delete path (per brief, UNVERIFIED here) | `cloudflare-viewer/wrangler.toml` (no versions config); `wrangler-deploy.log` (version `271e54c0`) | **LOW** | Measurement: run `wrangler versions list` (needs token) and record the count; verify the "no delete / API 10405" claim before treating it as fact |
| **C-10** | Timeline file is named `*-l5c.json` but contains line-hold T2 data; the `-l5c` suffix is legacy | `cloudflare-viewer/build-deploy-seed8.py:43` (`TIMELINE = "mu-ars-full-seed8-l5c.json"`); `engine/run-sim-export-full-l5c.ts:1-6` ("the `-l5c` suffix is now a legacy name") | **LOW** | Decision: rename on the next exporter change or keep the name and note it (already noted in the script header). No functional impact |

No instruction-source conflict was spotted during this audit (Drive `.instruction` vs repo `officialneaven/instructions` — coordinator check reused, §header).

---

## (c) What was checked and CLEARED

- **Deploy logs exist and agree with each other.** Export log, build log, and wrangler log timestamps sequence correctly (12:17:59 → 12:18:08 → 12:18:26 UTC); wrangler log's "1 file uploaded" is consistent with JS/HTML being unchanged since the previous deploy; build log's 13 SKIP lines match the script's `replace_once_or_skip` markers present in canonical.
- **Live site serves the new match.** Timeline md5 live == working-tree file; `meta.finalScore` 0–1, first goal Eze 8:39; live JS contains the P14/P15 patch markers and no SHAPE code — the live deployment is exactly the 12:18 build, not a stale or mixed deploy (except for the static text, C-1).
- **Timeline ↔ viewer field contract holds for the deployed viewer.** Nothing the deployed viewer reads is missing from the timeline; events use `action` consistently on both sides; `carry → dribble` mapping is applied by the exporter and matched by the viewer. Pose/`facing_deg`/`pose_t` written by the exporter are the fields the deployed viewer keys clips off.
- **No `lineHold`/`runLog` in the timeline — confirmed by direct grep (0 matches in JSON, exporter, and run script).** The shape work's neutral-only lines are consistent with what the timeline carries.
- **Shape slot geometry verified.** DC LCB/RCB disambiguation by kickoff z checks out for both teams (§7); the 21-line drawing is not blocked by frame structure or sampling rate.
- **Wrangler auth material exists where the config says it does.** `~/workspace/nhatrangtour/.env` present, chmod 600, contains `CLOUDFLARE_API_TOKEN` (value never read). Wrangler binary present at the documented path.
- **P13/P15 sync claims check out.** The 12:18 build log SKIPs match the synced status claimed in the script comments (P13 synced 2026-11-07 07:17 UTC; P15 synced 2026-11-07); canonical HEAD indeed contains `applyFrameAt` (7 refs) and the P13 camera code (`data-camview` ×3 in canonical HTML).
- **Known issues were not re-reported as new findings.** Mobile landscape, label collisions, v8.9 QC, Q3, F-NB-R2-1, and the Impeccable lesson are recorded in §5 with their current status only.

---

## UNVERIFIED (could not be established from disk / curl in this audit)

1. Export step duration (~60 s per brief) and exact export invocation — no timestamps in any export log, no npm script, no command in cycle docs.
2. Total Cloudflare version count and the "no versions-delete / API delete returns 10405" claim — `wrangler versions list` not run.
3. Live rendering state for `271e54c0` (3D scene loads? labels? camera?) — curl only; `verify-live.mjs` exists but no output for this version was found.
4. v8.9 QC verdict, label-collision screenshot evidence, F-NB-R2-1 status — no artefacts for these in this repo; per brief only.
5. Whether the live timeline JSON is served gzip-compressed (relevant to B4 headroom) — not checked; the wrangler log's gzip line covers the worker upload, not asset serving.
6. Whether any tackler reaches the 5.0 m/s slide threshold on this timeline (C-8) — pose counts show 0 slides, root cause (threshold vs `speedAround` integer-second edge) not isolated.
