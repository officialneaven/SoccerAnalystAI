# PLAN XÂY DỰNG BẢN CLONE FOOTBALL MANAGER 11V11 — Sakura Brick (v1.1)

**Nguồn:** spec `11v11_Football_Spec_v1.0_Review.md`, zip `fminside_fm26_live_2026-10-29_06-20-16.zip`, repos `sport-stats`, `WebGIS-football`, stadium `.glb/.rar`.  
**Mục tiêu:** Tìm chiến thuật tốt nhất 11v11 (formation, pressing, tấn công, phòng thủ, di chuyển) qua mô phỏng real-time + backtest.  
**Nền tảng:** Trình duyệt local (Chrome/Edge desktop), Three.js 3D, UI premium dark-tech kiểu statshub.com + AAA overlay.  
**Trạng thái:** Đã refine theo yêu cầu real-time + team state + timeline + overlay AAA + draw tactic + fade UI + AI calc layer. Chưa viết code.

---

## 0. Nguyên cốt thiết kế (đã cập nhật)

| Nguyên tắc | Nội dung |
|---|---|
| **Real-time toàn bộ** | Không có dữ liệu nhập tay tĩnh. Mọi con số, chỉ số, state đội, vị trí cầu thủ phải tính toán từ simulation chạy sống. |
| **Không game "chết"** | Cầu thủ phản ứng liên tục với bóng, đối thủ, đồng đội; không đứng chờ bóng tới. Di chuyển liên tục, decisión real-time mỗi tick 30 Hz. |
| **Trạng thái đội (Team State)** | Mỗi lúc hệ thống phải biết rõ đội nào đang: Pressing / Tấn công / Phòng thủ / Counter-attack / Build-up / Transition. Hiển thị rõ trên UI và overlay. |
| **Timeline seek 3D** | Có thanh timeline bên dưới Match Viewer, seek tới bất kỳ khoảnh khắc nào, phát lại ở full 3D, camera mặc định góc xa (tactical broadcast) như game chuyên nghiệp. |
| **Overlay AAA** | Vẽ trực tiếp trên sân: đường chuyền, vùng pressing, khoảng trống, heatmap, player trail, cover zone. Đẹp, mượt, không flicker. |
| **Vẽ chiến thuật (Draw)** | Người dùng có thể vẽ đường chạy, mũi tên, vùng trên sân trong Tactics Lab và Match Viewer để chỉ thị tactic. |
| **UI fade everywhere** | Mọi bật/tắt panel, overlay, thông tin phải dùng animation keyframe fade-in / fade-out ease-in-out. Tuyệt đối không bật tắt instantly. |
| **AI calculation layer từ đầu** | Tính toán AI (decision, pressing trigger, cover, role compliance) phải có sẵn như một lớp tính toán độc lập. Tính năng AI cao cấp có thể bổ sung sau, nhưng lớp tính toán nền phải tồn tại ngay Gate 1. |

---

## 1. Tài sản hiện có (đã audit)

| Tài sản | Đường dẫn | Mô tả | Giá trị tái sử dụng |
|---|---|---|---|
| Spec | `11v11_Football_Spec_v1.0_Review.md` | Đặc tả đầy đủ: sim, render, replay, analytics, backtest, acceptance | Thiết kế khai thác toàn bộ |
| CSDL FM26 | `fminside_fm26_live_2026-10-29_06-20-16.zip` | 10 file `.fmf` (loans, injuries, finances, transfers, kits, names, agents, media, facilities) | Nguồn cầu thủ/CLB — cần parse `.fmf` |
| Stadium 3D | `Source/Stadium/modern_stadium.glb`, `hoa_xuan_stadium.glb`, `.rar` texture | Mô hình sân | Dùng trong Three.js viewer |
| sport-stats UI | `Source/Repos/sport-stats/` | React + Three.js cũ: TeamsTable, PlayerDetails, LiveEvents | Tham khảo giao diện statshub-style, viết lại stack mới |
| WebGIS-football | `Source/Repos/WebGIS-football/` | Three.js sân+bóng, d3 pass/shoot, echarts stats | Tham khảo renderer 3D + viz thống kê |

---

## 2. Kiến trúc mục tiêu (cập nhật theo yêu cầu real-time + overlay)

- **Simulation core (pure TS, không DOM/Three.js):** fixed timestep 30 Hz, seeded RNG, event log, snapshots, 11v11 AI (state machine + utility scoring + team coordination), pressing/cover, phases, role/instruction. **Chạy tự nguyên, không phụ thuộc render FPS.**
- **AI Calculation Layer:** Lớp tính toán AI độc lập (decision scoring, pressing trigger, cover assignment, role compliance, transition detection). Tồn tại ngay từ Gate 1, không chờ tính năng AI cao cấp.
- **Renderer (Three.js):** pitch 110×68 m, 22 cầu thủ + bóng, camera broadcast/tactical/follow (mặc định góc xa tactical), animation blend keyframe ease-in-out, nội suy 30 Hz → 60+ FPS, không ra quyết định chơi.
- **Replay + Timeline:** playback từ event log/snapshot, thanh timeline seek, không rerun AI khi tua. Xem lại full 3D theo góc broadcast/tactical.
- **Overlay Engine:** Vectơ pressing, đường chuyền, lane coverage, heatmap, player trail, cover zone, space exposure. Vẽ trên Canvas/Sprite layer trên Three.js, fade in/out mượt.
- **Draw Engine:** Người dùng vẽ đường, mũi tên, vùng trên sân (Tactics Lab + Match Viewer), lưu vào tactic config.
- **UI:** React/TS, client-first, Zustand. Mọi panel bật/tắt dùng fade ease-in-out. Không để toạ độ 60 FPS vào React store.
- **Persistence:** IndexedDB + local export/import. Offline, client-first.
- **Analytics:** metrics có công thức/fixture/version, phân loại observed/derived/inferred, tactical violation trace.
- **Backtest:** paired seeds, nhiều repetition, held-out validation, ablation.

---

## 3. Roadmap theo gate (cập nhật)

### Gate 0 — Audit + chốt thiết kế (1–2 ngày)
- [ ] Parse/xem cấu trúc `.fmf` (confirm schema, fields cầu thủ/CLB, scale, quyền sử dụng)
- [ ] Chốt stack: Vite + TypeScript + React + Three.js (r16x) + Vitest + Zustand + Framer Motion (cho fade animation UI)
- [ ] Tạo repo inventory + data inventory matrix
- [ ] Chốt roster Manchester United mặc định từ snapshot zip
- [ ] Chốt thiết kế Overlay Engine và Draw Engine (layer vẽ trên Three.js)
- [ ] Chốt thiết kế Team State Machine (pressing/attacking/defending/counter/build-up/transition)

### Gate 1 — Vertical slice 3D + real-time toy match + AI calc layer (1–2 tuần)
- [ ] Three.js sân 110×68, 22 mô hình đơn giản (box/capsule hoặc low-poly từ `.glb`), bóng
- [ ] Fixed-timestep sim 30 Hz: di chuyển liên tục, truyền, sút cơ bản, seeded RNG
- [ ] **AI Calculation Layer chạy ngay:** mỗi cầu thủ tính toán decision mỗi tick, không chờ sự kiện từ ngoài
- [ ] **Team State Machine:** mỗi đội luôn ở một trạng thái (pressing/attacking/defending/counter/build-up/transition), hiển thị trên UI
- [ ] Camera broadcast/tactical (góc xa mặc định), follow; chuyển camera không đổi match state
- [ ] **Thanh timeline:** seek đến bất kỳ tick nào, phát lại full 3D, play/pause/speed
- [ ] Event log + replay playback (không rerun AI khi tua)
- [ ] **UI fade:** mọi panel bật/tắt dùng fade-in/fade-out ease-in-out (Framer Motion hoặc CSS keyframe)
- [ ] Synthetic roster (tránh phụ thuộc data thật khi logic chưa ổn)

### Gate 2 — Core 11v11 behaviors + overlay AAA (2–3 tuần)
- [ ] Decision/action resolution: pass, receive, dribble, tackle, interception, shot, save, rebound, turnover, goal
- [ ] Team coordination: presser + cover + marking + rest defence, không cả đội chase ball
- [ ] Phase model: build-up / settled attack / out of possession / transition / set-piece (subset)
- [ ] Roles: Pressing Forward, DM, Inverted Wing-Back, Winger, Ball-Playing Defender…
- [ ] **Overlay AAA:** vectơ pressing, đường chuyền, lane coverage, cover zone, space exposure, player trail. Vẽ mượt, không flicker.
- [ ] Fixture tests: high press / mid-block / low-block có hành vi khác nhau quan sát được qua overlay

### Gate 3 — Data pipeline + Tactics Lab + Draw tactic (2 tuần)
- [ ] Adapter `.fmf` → normalized player/club DB table (đầy đủ attributes, role fit, vị trí, chân thuận)
- [ ] Tính toán chỉ số từ socceranalytics.net, statshub.com, calculator.academy (pass completion, xG estimate, PPDA-like, pressing distance/angle, regain time, line compactness…)
- [ ] Stadium table (tên, sức chứa, kích thước, tọa độ, model 3D liên kết)
- [ ] **Draw tactic:** vẽ đường chạy, mũi tên, vùng trên sân trong Tactics Lab và Match Viewer, lưu vào tactic config
- [ ] Tactics Lab: chọn đội, formation có bóng/không bóng, role assignment, team instructions, preview shape, role-suitability score (Sakura, không ngụy trang rating FM)
- [ ] Validation cảnh báo tactic conflict

### Gate 4 — Analytics & real-data adapters + overlay nâng cao (2 tuần)
- [ ] Heatmap, position traces, pressing distance/angle, lane coverage, line gaps, space exposure (overlay AAA)
- [ ] Role compliance vs tactical effectiveness vs outcome (tính riêng)
- [ ] Metric drill-down đến event/replay
- [ ] Hiển thị source, formula version, sample coverage, confidence
- [ ] Real-data import khi quyền sử dụng rõ; synthetic data cho test nếu chưa rõ

### Gate 5 — Batch backtest (1–2 tuần)
- [ ] Baseline vs variants, paired seeds
- [ ] Bảng metric + distribution theo seed, sample count, variance/uncertainty
- [ ] Held-out validation, ablation
- [ ] Export/import manifest + report, tái mở report không re-run

### Gate 6 — Polish/optimization + AAA visual (1–2 tuần)
- [ ] Model/animation keyframe, lighting, camera, LOD, instancing, asset budget
- [ ] Overlay AAA đậm nét, mượt, không làm chậm render
- [ ] Profiling p50/p95/p99 frame time, tick time, memory, draw calls
- [ ] UI dark-tech, fade everywhere, hide panels, responsive
- [ ] 60 FPS 1080p trên reference machine

---

## 4. CSDL cầu thủ & CLB (từ zip + các site tham khảo)

### 4.1 Nguồn `.fmf` (đã extract tạm)
File chính có thể chứa dữ liệu cầu thủ/CLB:
- `01_remove_loans_2026-10-29.fmf`
- `02_injuries_2026-10-29.fmf`
- `03_club_finances_2026-10-29.fmf`
- `04_transfers_2026-10-29.fmf` (10 MB — lớn nhất)
- `07_real_club_competition_names.fmf`
- `10_facilities.fmf` (stadium)

**Hành động Gate 0:** mở file `.fmf` (hex/text editor) để xác định định dạng. Nếu là binary proprietary, xây adapter riêng hoặc dùng dữ liệu tổng hợp/synthetic trong test cho đến khi có adapter hợp lệ. Không giả định `.fmf` là JSON.

### 4.2 Bảng CSDL riêng biệt (đề xuất schema)

**`players`** (mỗi cầu thủ 1 dòng đầy đủ nhất):
- `player_id`, `source_id` (FM), `name`, `club_id`, `position`, `role_preferred`, `foot`, `age`, `nationality`
- Attributes kỹ thuật: `passing`, `first_touch`, `technique`, `dribbling`, `crossing`, `finishing`, `tackling`, `heading`
- Tư duy: `anticipation`, `decisions`, `vision`, `concentration`, `composure`, `positioning`, `teamwork`, `work_rate`, `off_the_ball`, `flair`, `aggression`, `bravery`
- Thể chất: `acceleration`, `pace`, `agility`, `balance`, `stamina`, `strength`, `jumping_reach`
- Thủ môn (nếu GK): `gk_positioning`, `gk_reflexes`, `gk_handling`, `gk_one_on_ones`, `gk_aerial_command`, `gk_distribution`
- Context: `fatigue`, `injury_status`, `availability`
- Tính toán derived: `role_fit_score` (Sakura, có version), `pass_completion_est`, `shot_quality_est`, `pressing_effectiveness_est`
- `dataset_id`, `dataset_version`, `mapping_version`, `ingested_at`, `rights_status`

**`clubs`**:
- `club_id`, `source_id`, `name`, `country`, `league`, `stadium_id`, `squad_value`, `avg_age`, `reputation`

**`player_stats`** (derived, tính từ các công thức tham khảo, real-time từ sim):
- `player_id`, `match_id`, `minutes`, `passes`, `pass_completion`, `key_passes`, `shots`, `shots_on_target`, `xG`, `xA`, `tackles`, `interceptions`, `pressures`, `successful_presses`, `regains`, `distance_covered`, `sprints`, `duels_won`, `aerials_won`, `rating`

**`stadiums`**:
- `stadium_id`, `name`, `city`, `capacity`, `pitch_length`, `pitch_width`, `model_3d_path`, `texture_path`, `home_club_id`

**`match_events`** (event log cho replay/timeline):
- `event_id`, `tick`, `timestamp`, `type` (pass/shot/tackle/press/state_change...), `player_id`, `team_id`, `x`, `y`, `z`, `outcome`, `trace_id`

### 4.3 Công thức tham khảo (từ socceranalytics.net, statshub.com, calculator.academy)
Tính toán trong pipeline, không gọi API trực tiếp trong MVP (tránh phụ thuộc mạng và quyền):
- Pass completion % = completed / attempted
- xG estimate (phiên bản Sakura, có công thức + fixture): f(position, distance, angle, body part, assist type, pressure)
- PPDA-like = opponent passes allowed / defensive actions (định nghĩa vùng, mẫu số, versione)
- Pressing distance / approach angle (từ spec §8.2)
- Regain time, line compactness, space exposure (từ spec §8.2)

---

## 5. Giao diện (premium dark-tech + AAA overlay + fade UI)

Theme premium dark-tech, pitch là tâm điểm, panel nhỏ gọn, không che bóng, có chế độ hide panels. **Mọi bật/tắt dùng fade ease-in-out.**

Trang chính:
1. **Dashboard / Teams table** — bảng CLB theo kiểu statshub (rank, logo, tên, các cột stat real-time), click vào CLB → squad
2. **Player details** — ảnh đại diện, tên, áo số, bio rows, stats rows (màu xen kẽ), fade vào khi mở
3. **Match Viewer 3D** — sân, 22 cầu thủ, bóng, score/time, **team state (pressing/attacking/defending/counter...)**, phase, possession, camera presets (tactical góc xa mặc định, broadcast, follow), **thanh timeline seek**, overlays (trail, pass lane, press vector, cover zone), **draw tactic**
4. **Tactics Lab** — formation có bóng/không bóng, role assignment, team instructions, preview shape, **vẽ tactic trên sân**, validation
5. **Analytics** — heatmap, pressing distance/angle, line gaps, space exposure, role compliance, metric drill-down (overlay AAA)
6. **Backtest Lab** — baseline vs variants, bảng metric + distribution, export/import report
7. **Data Import & Dataset Registry** — import/validate `.fmf`, preview schema, version/rights status

---

## 6. Stack đề xuất (cập nhật)

| Lớp | Công nghệ | Lý do |
|---|---|---|
| Ngôn ngữ | TypeScript | Type safety, chia sẻ schema sim/UI |
| Build | Vite | Nhanh, HMR, thân Three.js/React |
| UI | React + Zustand + Framer Motion | Component UI, state không để toạ độ 60 FPS vào store; fade animation everywhere |
| 3D | Three.js (r16x) | Có sẵn trong repos, model `.glb`, OrbitControls |
| Overlay/Draw | Three.js Sprite/Canvas + custom shader layer | Vẽ vectơ, heatmap, đường tactic trên sân, fade mượt |
| Test | Vitest | Unit/scenario/fixture tests cho sim + metrics + AI calc layer |
| Persistence | IndexedDB + local export/import | Offline, client-first |
| Lint/format | ESLint + Prettier | Chuẩn TS |

---

## 7. Acceptance criteria (cập nhật theo yêu cầu mới)

- M0: repo inventory, data inventory, module reuse/adapt/replace matrix, decision log, thiết kế Overlay/Draw/Team State/Animation fade
- M1: sân, 22 cầu thủ, 2 GK, bóng từ canonical state; **chuyển động liên tục real-time, không đứng chờ bóng**; AI calc layer chạy mỗi tick; team state hiển thị đúng; thanh timeline seek 3D; UI fade ease-in-out everywhere; không teleport; camera chuyển đổi không đổi state
- M2: tests cho pass/receive/dribble/tackle/interception/shot/save/rebound/turnover/goal; high/mid/low block khác nhau; pressing có press+cover+shape; team state chuyển đổi đúng (pressing ↔ defending ↔ counter...)
- M3: replay từ log/snapshot, seek không duplicate/mất event, cùng manifest/seed tạo trace giống nhau
- M4: mỗi metric có công thức, đơn vị, fixture, tolerance, version, missing-data policy
- M5: baseline + variants versioned, paired seed, report có sample count/variance/failure cases, held-out validation
- M6 (overlay/draw): vẽ tactic trên sân lưu được, overlay AAA hiển thị mượt không flicker, fade UI mọi panel
- M7: 60 FPS 1080p, p50/p95/p99 frame time, tick time, worker queue, memory, draw calls

---

## 8. Rủi ro & giảm thiểu (cập nhật)

- `.fmf` định dạng không rõ → Gate 0 xác định; dùng synthetic data cho test nếu chưa parse được
- Quyền dữ liệu/asset không rõ → không nhúng asset bản quyền trước khi review; synthetic cho test
- AI đuổi bóng → team coordination fixtures (press/cover/rest defence) + team state machine
- Render ảnh hưởng gameplay → simulation fixed timestep, renderer chỉ nội suy
- Metric giả chính xác → công thức + fixture + version + uncertainty, không dùng xG chưa calibrate làm mục tiêu chuẩn
- Game "chết" (cầu thủ đứng im) → movement controller bắt buộc mỗi tick, steering behavior, không cho idle > N tick khi có bóng gần
- Overlay flicker → batch draw calls, layer tách biệt, không re-render React khi overlay thay đổi
- UI bật tắt đột ngột → Framer Motion/CSS keyframe bắt buộc cho mọi transition

---

## 9. Bước tiếp theo cần bạn xác nhận

1. Đồng ý stack đã bổ sung Framer Motion + Overlay/Draw engine + AI calc layer từ Gate 1?
2. Bạn muốn tôi bắt đầu Gate 0 (mở file `.fmf`, xác định schema, thiết lập project với stack mới) ngay?
3. Đội mặc định là Manchester United (theo spec) — giữ hay thay?

Đây là refinement lần 1/2. Nếu bạn đã đồng ý, tôi có thể tiếp tục refinement lần 2 hoặc chuyển sang cài đặt.
