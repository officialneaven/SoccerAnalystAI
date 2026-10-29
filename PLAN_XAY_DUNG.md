# PLAN XÂY DỰNG BẢN CLONE FOOTBALL MANAGER 11V11 — Sakura Brick

**Nguồn:** spec `11v11_Football_Spec_v1.0_Review.md`, zip `fminside_fm26_live_2026-10-29_06-20-16.zip`, repos `sport-stats`, `WebGIS-football`, stadium `.glb/.rar`.  
**Mục tiêu:** Tìm chiến thuật tốt nhất 11v11 (formation, pressing, tấn công, phòng thủ, di chuyển) qua mô phỏng + backtest.  
**Nền tảng:** Trình duyệt local (Chrome/Edge desktop), Three.js 3D, UI theo kiểu statshub.com.  
**Trạng thái:** Chưa viết code — cần phê duyệt plan này trước khi bắt đầu.

---

## 0. Tài sản hiện có (đã audit)

| Tài sản | Đường dẫn | Mô tả | Giá trị tái sử dụng |
|---|---|---|---|
| Spec | `11v11_Football_Spec_v1.0_Review.md` | Đặc tả đầy đủ: sim, render, replay, analytics, backtest, acceptance | Thiết kế khai thác toàn bộ |
| CSDL FM26 | `fminside_fm26_live_2026-10-29_06-20-16.zip` | 10 file `.fmf` (loans, injuries, finances, transfers, kits, names, agents, media, facilities) | Nguồn選手/CLB — cần parse `.fmf` |
| Stadium 3D | `Source/Stadium/modern_stadium.glb`, `hoa_xuan_stadium.glb`, `.rar` texture | Mô hình sân | Dùng trong Three.js viewer |
| sport-stats UI | `Source/Repos/sport-stats/` | React + Three.js cũ (webpack 1, React 15, Three 0.79): TeamsTable, PlayerDetails, LiveEvents | Tham khảo giao diện statshub-style, viết lại bằng stack mới |
| WebGIS-football | `Source/Repos/WebGIS-football/` | Three.js sân+bóng+cầu gloire, d3 pass/shoot, echarts stats | Tham khảo renderer 3D + viz thống kê |

---

## 1. Kiến trúc mục tiêu (theo spec, giữ nguyên)

- **Simulation core (pure TS, không DOM/Three.js):** fixed timestep 30 Hz, seeded RNG, event log, snapshots, 11v11 AI (state machine + utility scoring + team coordination), pressing/cover, phases, role/instruction.
- **Renderer (Three.js):** pitch 110×68 m, 22 cầu thủ + bóng, camera broadcast/tactical/follow, animation blend, nội suy 30 Hz → 60+ FPS, không ra quyết định chơi.
- **Replay:** playback từ event log/snapshot, không rerun AI khi tua.
- **UI:** React/TS, client-first, IndexedDB/local export, không bắt buộc backend trong MVP.
- **Analytics:** metrics có công thức/fixture/version, phân loại observed/derived/inferred, tactical violation trace.
- **Backtest:** paired seeds, nhiều repetition, held-out validation, ablation.

---

## 2. Roadmap theo gate (theo spec)

### Gate 0 — Audit + chốt thiết kế (1–2 ngày)
- [ ] Parse/xem cấu trúc `.fmf` (confirm schema, fields cầu thủ/CLB, scale 1–20 hay khác, quyền sử dụng)
- [ ] Chốt stack: Vite + TypeScript + React + Three.js (r16x) + Vitest + Zustand (hoặc giữ vanilla nếu nhỏ)
- [ ] Tạo repo inventory + data inventory matrix
- [ ] Chốt roster Manchester United mặc định từ snapshot zip

### Gate 1 — Vertical slice 3D + toy match (1 tuần)
- [ ] Three.js sân 110×68, 22 mô hình đơn giản (box/capsule hoặc low-poly từ `.glb`), bóng
- [ ] Fixed-timestep sim: di chuyển, truyền, sút cơ bản, seeded RNG
- [ ] Camera broadcast/tactical, timeline play/pause/seek
- [ ] Event log + replay playback (không rerun AI)
- [ ] Synthetic roster (tránh phụ thuộc data thật khi logic chưa ổn)

### Gate 2 — Core 11v11 behaviors (2–3 tuần)
- [ ] Decision/action resolution: pass, receive, dribble, tackle, interception, shot, save, rebound, turnover, goal
- [ ] Team coordination: presser + cover + marking + rest defence, không cả đội chase ball
- [ ] Phase model: build-up / settled attack / out of possession / transition / set-piece (subset)
- [ ] Roles: Pressing Forward, DM, Inverted Wing-Back, Winger, Ball-Playing Defender…
- [ ] Fixture tests: high press / mid-block / low-block có hành vi khác nhau quan sát được

### Gate 3 — Data pipeline + Tactics Lab (2 tuần)
- [ ] Adapter `.fmf` → normalized player/club DB table (đầy đủ: attributes kỹ thuật/tư duy/thể chất/thủ môn, role fit, vị trí, chân thuận)
- [ ] Tính toán chỉ số thêm từ socceranalytics.net, statshub.com, calculator.academy (pass completion, xG estimate, PPDA-like, pressing distance/angle, regain time, line compactness…)
- [ ] Stadium table (tên, sức chứa, kích thước, tọa độ, model 3D liên kết)
- [ ] Tactics Lab: chọn đội, formation có bóng/không bóng, role assignment, team instructions, preview shape, role-suitability score (Sakura, không ngụy trang rating FM)
- [ ] Validation cảnh báo tactic conflict

### Gate 4 — Analytics & real-data adapters (2 tuần)
- [ ] Heatmap, position traces, pressing distance/angle, lane coverage, line gaps, space exposure
- [ ] Role compliance vs tactical effectiveness vs outcome (tính riêng)
- [ ] Metric drill-down đến event/replay
- [ ] Hiển thị source, formula version, sample coverage, confidence
- [ ] Real-data import khi quyền sử dụng rõ; synthetic data cho test nếu chưa rõ

### Gate 5 — Batch backtest (1–2 tuần)
- [ ] Baseline vs variants, paired seeds
- [ ] Bảng metric + distribution theo seed, sample count, variance/uncertainty
- [ ] Held-out validation, ablation
- [ ] Export/import manifest + report, tái mở report không re-run

### Gate 6 — Polish/optimization (1 tuần)
- [ ] Model/animation, lighting, camera, LOD, instancing, asset budget
- [ ] Profiling p50/p95/p99 frame time, tick time, memory, draw calls
- [ ] UI dark-tech theo statshub, hide panels, responsive
- [ ] 60 FPS 1080p trên reference machine

---

## 3. CSDL cầu thủ & CLB (từ zip + các site tham khảo)

### 3.1 Nguồn `.fmf` (đã extract tạm)
File chính có thể chứa dữ liệu cầu thủ/CLB:
- `01_remove_loans_2026-10-29.fmf`
- `02_injuries_2026-10-29.fmf`
- `03_club_finances_2026-10-29.fmf`
- `04_transfers_2026-10-29.fmf` (10 MB — lớn nhất)
- `07_real_club_competition_names.fmf`
- `10_facilities.fmf` (stadium)

**Hành động Gate 0:** mở file `.fmf` (hex/text editor) để xác định định dạng. Nếu là binary proprietary, xây adapter riêng hoặc dùng dữ liệu tổng hợp/synthetic trong test cho đến khi có adapter hợp lệ. Không giả định `.fmf` là JSON.

### 3.2 Bảng CSDL riêng biệt (đề xuất schema)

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

**`player_stats`** (derived, tính từ các công thức tham khảo):
- `player_id`, `match_id` (nếu có), `minutes`, `passes`, `pass_completion`, `key_passes`, `shots`, `shots_on_target`, `xG`, `xA`, `tackles`, `interceptions`, `pressures`, `successful_presses`, `regains`, `distance_covered`, `sprints`, `duels_won`, `aerials_won`, `rating`

**`stadiums`**:
- `stadium_id`, `name`, `city`, `capacity`, `pitch_length`, `pitch_width`, `model_3d_path`, `texture_path`, `home_club_id`

### 3.1 Công thức tham khảo (từ socceranalytics.net, statshub.com, calculator.academy)
Tính toán trong pipeline, không gọi API trực tiếp trong MVP (tránh phụ thuộc mạng và quyền):
- Pass completion % = completed / attempted
- xG estimate (phiên bản Sakura, có công thức + fixture): f(position, distance, angle, body part, assist type, pressure)
- PPDA-like = opponent passes allowed / defensive actions (định nghĩa vùng, mẫu số, versione)
- Pressing distance / approach angle (từ spec §8.2)
- Regain time, line compactness, space exposure (từ spec §8.2)

---

## 4. Giao diện (theo kiểu statshub.com)

Theme premium dark-tech, pitch là tâm điểm, panel nhỏ gọn, không che bóng, có chế độ hide panels.

Trang chính:
1. **Dashboard / Teams table** — bảng CLB theo kiểu statshub (rank, logo, tên, các cột stat), click vào CLB → squad
2. **Player details** — ảnh đại diện, tên, áo số, bio rows, stats rows (màu xen kẽ như PlayerDetails.scss hiện có)
3. **Match Viewer 3D** — sân, 22 cầu thủ, bóng, score/time, phase, possession, camera presets, timeline, overlays (trail, pass lane, press vector, cover zone)
4. **Tactics Lab** — formation có bóng/không bóng, role assignment, team instructions (build-up, width, tempo, press, defensive line, cover, transition), preview shape, validation
5. **Analytics** — heatmap, pressing distance/angle, line gaps, space exposure, role compliance, metric drill-down
6. **Backtest Lab** — baseline vs variants, bảng metric + distribution, export/import report
7. **Data Import & Dataset Registry** — import/validate `.fmf`, preview schema, version/rights status

---

## 5. Stack đề xuất (chờ phê duyệt Gate 0)

| Lớp | Công nghệ | Lý do |
|---|---|---|
| Ngôn ngữ | TypeScript | Type safety, chia sẻ schema sim/UI |
| Build | Vite | Nhanh, HMR, thân Three.js/React |
| UI | React + Zustand | Component UI, state không để toạ độ 60 FPS vào store |
| 3D | Three.js (r16x) | Có sẵn trong repos,model `.glb`,OrbitControls |
| Test | Vitest | Unit/scenario/fixture tests cho sim + metrics |
| Persistence | IndexedDB + local export/import | Offline, client-first |
| Lint/format | ESLint + Prettier | Chuẩn TS |

---

## 6. Acceptance criteria (theo spec)

- M0: repo inventory, data inventory, module reuse/adapt/replace matrix, decision log
- M1: sân, 22 cầu thủ, 2 GK, bóng từ canonical state; chuyển động mượt, không teleport, camera chuyển đổi không đổi state
- M2: tests cho pass/receive/dribble/tackle/interception/shot/save/rebound/turnover/goal; high/mid/low block khác nhau; pressing có press+cover+shape
- M3: replay từ log/snapshot, seek không duplicate/mất event, cùng manifest/seed tạo trace giống nhau
- M4: mỗi metric có công thức, đơn vị, fixture, tolerance, version, missing-data policy
- M5: baseline + variants versioned, paired seed, report có sample count/variance/failure cases, held-out validation
- M7: 60 FPS 1080p, p50/p95/p99 frame time, tick time, worker queue, memory, draw calls

---

## 7. Rủi ro & giảm thiểu (tóm tắt)

- `.fmf` định dạng không rõ → Gate 0 xác định; dùng synthetic data cho test nếu chưa parse được
- Quyền dữ liệu/asset không rõ → không nhúng asset bản quyền trước khi review; synthetic cho test
- AI đuổi bóng → team coordination fixtures (press/cover/rest defence)
- Render ảnh hưởng gameplay → simulation fixed timestep, renderer chỉ nội suy
- Metric giả chính xác → công thức + fixture + version + uncertainty, không dùng xG chưa calibrate làm mục tiêu chuẩn

---

## 8. Bước tiếp theo cần bạn xác nhận

1. Phê duyệt stack (Vite + TS + React + Three.js + Vitest) và plan gate ở trên?
2. Bạn muốn tôi bắt đầu Gate 0 (mở file `.fmf`, xác định schema, thiết lập project) ngay?
3. Đội mặc định là Manchester United (theo spec) — giữ hay thay?

Nếu bạn đồng ý, tôi sẽ bắt đầu Gate 0: thiết lập cấu trúc repo, cài dependencies, và viết adapter đọc `.fmf` đầu tiên.
