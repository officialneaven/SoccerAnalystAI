# PLAN XÂY DỰNG FOOTBALL MANAGER 11V11 — Sakura Brick (v3.0 HARD TRUTH)

**File plan:** `E:\.plans\1793255907987-football-manager-11v11-clone.md`  
**Dự án:** Football Manager 11v11 clone — chiến thuật & formation performance cho HLV CLB Manchester United  
**Mục tiêu:** Match play xịn như Football Manager, chạy kiểm thử tìm lỗ hổng, giải quyết bằng mua người / điều chỉnh chiến thuật / lấp lỗ hổng bằng nhân tố — như nhà phân tích và huấn luyện đội bóng thật.  
**Trạng thái:** Plan chi tiết atomic, chưa viết code.  
**Quy tắc cốt lõi:** Không bias, không giới hạn, luôn hỏi "tại sao chưa được?", "thiếu gì?", "cần gì?", "tại sao không dùng cái cũ?", "tại sao cũ hỏng?".

---

## 0. NGUYÊN TẮC HARD TRUTH (KHÔNG BIAS)

| Câu hỏi bắt buộc | Mục đích |
|---|---|
| Tại sao chưa được? | Buộc phải chỉ ra gap thực tế, không che giấu |
| Thiếu gì? | Liệt kê thiếu hụt cụ thể, không vague |
| Cần gì? | Định nghĩa yêu cầu tối thiểu để đạt mục tiêu |
| Tại sao không dùng cái cũ? | Phân biệt legacy có giá trị vs legacy hỏng |
| Tại sao cũ hỏng? | Chẩn đoán根 nguyên nhân, không kể chuyện |

**Quyết định thiết kế:** Không xây game quản lý (transfer, hợp đồng, tài chính...). Chỉ xây **match play engine + tactics lab + backtest** — giống như bộ công cụ phân tích chiến thuật của một nhà phân tích bóng đá chuyên nghiệp. HLV Man United dùng để: xem trận, phân tích lỗ hổng, điều chỉnh formation, kiểm thử làn strategy mới, mua người dựa trên dữ liệu suýt thật.

---

## 1. SSOT CSDL CẦU THỦ — LIÊN KẾT THỰC TẾ (YÊU CẦU 1 & 2)

### 1.1 SSOT Schema (mọi con số đều từ data thật hoặc tính toán từ data thật)

**`players`** (mỗi cầu thủ 1 dòng, đầy đủ nhất, liên kết toàn bộ chỉ số):

| Field | Loại | Mô tả | Nguồn |
|---|---|---|---|
| `player_id` | UUID | Khóa chính | SSOT |
| `source_id` | string | ID từ `.fmf` (FM26) | Zip FM |
| `name` | string | Tên đầy đủ | Zip FM |
| `club_id` | UUID | FK → clubs | Zip FM |
| `position` | enum | GK, CB, LB, RB, DM, CM, LM, RM, LW, RW, AM, ST | Zip FM |
| `role_preferred` | string | Vị trí thích hợp nhất (tính toán) | SSOT derived |
| `foot` | enum | Left, Right, Both | Zip FM |
| `age` | int | Tuổi | Zip FM |
| `nationality` | string | Quốc tịch | Zip FM |

**Attributes kỹ thuật (scale 1–20, chuẩn FM):**
| Field | Mô tả | Nguồn |
|---|---|---|
| `passing` | Chuyền bóng | Zip FM |
| `first_touch` | Nhận bóng | Zip FM |
| `technique` | Kỹ thuật cá nhân | Zip FM |
| `dribbling` | Đá bóng chạy | Zip FM |
| `crossing` | Flanking cross | Zip FM |
| `finishing` | Đối goal | Zip FM |
| `tackling` | Phá bóng | Zip FM |
| `heading` | Đầu bóng | Zip FM |

**Tư duy (Mental):**
| Field | Mô tả | Nguồn |
|---|---|---|
| `anticipation` | Dự đoán | Zip FM |
| `decisions` | Quyết định | Zip FM |
| `vision` | Tầm nhìn | Zip FM |
| `concentration` | Tập trung | Zip FM |
| `composure` | Tinh thần trong tình huống | Zip FM |
| `positioning` | Vị trí đi đúng chỗ | Zip FM |
| `teamwork` | Tình đồng đội | Zip FM |
| `work_rate` | Catching rate | Zip FM |
| `off_the_ball` | Di chuyển không bóng | Zip FM |
| `flair` | Sáng tạo | Zip FM |
| `aggression` | Tấn công tác chiến | Zip FM |
| `bravery` | Dũng cảm va chạm | Zip FM |

**Thể chất (Physical):**
| Field | Mô tả | Nguồn |
|---|---|---|
| `acceleration` | Gia tốc | Zip FM |
| `pace` | Tốc độ | Zip FM |
| `agility` | Thân phục hồi | Zip FM |
| `balance` | Cân bằng | Zip FM |
| `stamina` | Sức bền | Zip FM |
| `strength` | Sức mạnh | Zip FM |
| `jumping_reach` | Nhảy cao | Zip FM |

**Thủ môn (nếu GK):**
| Field | Mô tả | Nguồn |
|---|---|---|
| `gk_positioning` | Vị trí | Zip FM |
| `gk_reflexes` | Phản xạ | Zip FM |
| `gk_handling` | Bắt bóng | Zip FM |
| `gk_one_on_ones` | 1v1 | Zip FM |
| `gk_aerial_command` | Khống chế không trung | Zip FM |
| `gk_distribution` | Phát bóng | Zip FM |

**Context & derived (tính toán từ sim real-time):**
| Field | Mô tả | Nguồn |
|---|---|---|
| `fatigue` | Mệt mỏi 0–100 | Sim real-time |
| `injury_status` | Tình trạng chấn thương | Zip FM + sim |
| `availability` | Có thể đá hay không | Sim |
| `role_fit_score` | Điểm phù hợp role (Sakura version) | SSOT derived |
| `pass_completion_est` | Tỷ lệ chuyền dự kiến | Tính toán |
| `shot_quality_est` | Chất lượng sút dự kiến | Tính toán |
| `pressing_effectiveness_est` | Hiệu quả pressing | Tính toán |
| `dataset_id`, `dataset_version`, `mapping_version`, `ingested_at`, `rights_status` | Quản lý dữ liệu | SSOT |

### 1.2 Bảng liên kết khác (mọi thứ đều liên kết)

**`clubs`:**
- `club_id`, `source_id`, `name`, `country`, `league`, `stadium_id`, `squad_value`, `avg_age`, `reputation`

**`player_stats` (derived, real-time từ sim, không tĩnh):**
- `player_id`, `match_id`, `minutes`, `passes`, `pass_completion`, `key_passes`, `shots`, `shots_on_target`, `xG`, `xA`, `tackles`, `interceptions`, `pressures`, `successful_presses`, `regains`, `distance_covered`, `sprints`, `duels_won`, `aerials_won`, `rating`

**`stadiums`:**
- `stadium_id`, `name`, `city`, `capacity`, `pitch_length`, `pitch_width`, `model_3d_path`, `texture_path`, `home_club_id`

**`match_events` (event log, append-only):**
- `event_id`, `tick`, `timestamp`, `type` (PASS/SHOT/TACKLE/INTERCEPTION/TURN/OVER/GOAL/STATE_CHANGE/PRESS/COVER), `player_id`, `team_id`, `x`, `y`, `z`, `outcome`, `trace_id`

**`team_state`:**
- `team_id`, `state` (PRESSING/ATTACKING/DEFENDING/COUNTER/BUILD_UP/TRANSITION), `tick`, `reason`

**`tactics_config`:**
- `formation`, `build_up`, `width`, `tempo`, `press_intensity`, `defensive_line`, `cover`, `transition`, `role_assignments` (mapping player_id → role)

**`drawn_tactics`:**
- `stroke_id`, `type` (ARROW/LINE/CIRCLE/POLYGON), `points[]`, `color`, `width`, `glow`, `shadow`, `timestamp`

### 1.3 Quy tắc liên kết (interconnection)

- Mọi chỉ số cầu thủ trong SSOT phải có `source_id` trace được về `.fmf` hoặc `dataset_version` nếu là derived.
- Mọi sự kiện trong trận đấu (match_events) phải tham chiếu `player_id` và `team_id` trong SSOT.
- Mọi chỉ số derived (role_fit_score, pass_completion_est, ...) phải có công thức, version, và sample count kèm theo.
- Không có dữ liệu tĩnh nhập tay vào match viewer — mọi con số hiển thị phải tính từ SSOT qua sim real-time.

---

## 2. BA (BUSINESS ANALYSIS) — YÊU CẦU 4

### 2.1 Vai trò BA trong dự án

BA phụ trách:
- Phân rã yêu cầu thô thành bảng 6 nhóm: **Ai / Cái gì / Dữ liệu / Luật / Xong / Không làm**
- Mở rộng edge case, failure mode, luồng ngược, quyền
- Vẽ user flow + ERD trước khi code (theo C11 trong `.instruction`)
- Chốt file owner và phiên bản đầu vào trước khi giao phần triển khai
- Kiểm tra đủ yêu cầu trước khi Dev nhận việc

### 2.2 BA Deliverables (tối thiểu trước Gate 0)

| Deliverable | Mô tả | Trạng thái |
|---|---|---|
| Yêu cầu phân rã 6 nhóm | Bảng phân rã chi tiết cho từng tính năng | Chưa làm |
| User flow | Happy path + nhánh lỗi, vẽ draw.io | Chưa làm |
| ERD | Mối liên kết giữa các bảng SSOT | Có trong plan này |
| Edge case & failure mode | Danh sách trường hợp thất bại | Chưa làm |
| File owner & phiên bản đầu vào | Chốt ai làm gì, phiên bản dữ liệu nào | Chưa làm |

### 2.3 Câu hỏi BA cần trả lời (≤3 câu mỗi lần)

1. HLV Man United muốn so sánh chiến thuật trên dữ liệu câu thủ thật từ FM hay dữ liệu tổng hợp? → **Đề xuất: Dữ liệu thật từ `.fmf` zip, synthetic làm backup test.**
2. "Lỗ hổng chiến thuật" được định nghĩa như thế nào? (bị phòng ngự quá nhiều? bị tạo ra quá nhiều khoảng trống? mất bóng quá dễ?) → **Đề xuất: Lỗ hổng = chỉ số hiệu quả dưới ngưỡng cho phép (xG concede cao, pressing_success_rate thấp, central_space_exposure cao).**
3. Bạn muốn dự án chạy trên local hoàn toàn, hay cần backend API sau này? → **Đề xuất: Local hoàn toàn trong MVP, IndexedDB export/import, không backend bắt buộc.**

---

## 3. CHIẾN THUẬT & SẮP XẾP ĐẦY ĐỦ (YÊU CẦU 5)

### 3.1 Formations (đầy đủ, có thể sắp xếp 11 vs 11)

| Formation | Có bóng | Không bóng | Mô tả |
|---|---|---|---|
| 4-3-3 | 4-3-3 | 4-5-1 hoặc 4-4-2 | Tấn công hai cánh, DM bảo vệ |
| 4-4-2 | 4-4-2 | 4-4-2 | Cân bằng, hai tien dao |
| 3-5-2 | 3-5-2 | 5-3-2 | Ba trung vệ, hai wing-back |
| 4-2-3-1 | 4-2-3-1 | 4-5-1 | Hai DM, một AM, một ST |
| 3-4-3 | 3-4-3 | 5-4-1 | Ba trung vệ, tấn công mạnh hai cánh |
| 5-3-2 | 5-3-2 | 5-3-2 | Phòng thủ chặt, tấn công balik nhanh |
| 4-1-4-1 | 4-1-4-1 | 4-1-4-1 | Một DM chốt tiền, bốn mittler |
| 4-3-2-1 | 4-3-2-1 | 4-5-1 | Ba trong cõi, hai AM, một ST (Christmas tree) |
| 3-4-2-1 | 3-4-2-1 | 5-2-2-1 | Ba trung vệ, hai AM hỗ trợ ST |
| 4-2-2-2 | 4-2-2-2 | 4-4-2 | Hai DM, hai AM, hai ST |

### 3.2 Roles (mỗi vị trí, có role-suitability score)

| Vị trí | Roles có sẵn |
|---|---|
| GK | Sweeper Keeper, Shot Stopper |
| CB | Ball-Playing Defender, Stopper, Cover |
| LB/RB | Inverted Wing-Back, Full Back, Wing Back |
| DM | Anchor, Deep-Lying Playmaker, Half Back |
| CM | Box-to Box, Deep-Lying Playmaker, Mezzala |
| LM/RM | Winger, Inside Forward, Wide Playmaker |
| LW/RW | Inverted Winger, Traditional Winger, Complete Forward |
| AM | Trequartista, Shadow Striker, Advanced Playmaker |
| ST | Pressing Forward, Poacher, Target Man, False 9 |

### 3.3 Team Instructions (tùy chỉnh chi tiết)

| Thuộc tính | Giá trị | Mô tả |
|---|---|---|
| Build-up | Short / Mixed / Direct | Cách xây dựng từ sân nhà |
| Width | 0.05 – 0.95 | Rộng trường |
| Tempo | 0.05 – 0.95 | Nhịp độ |
| Press intensity | 0.05 – 0.95 | Mức độ pressing |
| Defensive line | 0.05 – 0.95 | Cao độ đường phòng ngự |
| Cover | 0.05 – 0.95 | Mức độ đỡ bền |
| Transition | Fast / Slow | Chuyển đổi tấn công/phòng ngự |

### 3.4 Draw Tactic (vẽ trên sân)

- Người dùng vẽ: mũi tên, đường, vòng tròn, đa giác trên sân 3D
- Mỗi nét vẽ có: shadow, outer glow, màu từ token variables
- Lưu vào `drawn_tactics.json`, liên kết với `tactics_config`
- Xem lại trong Match Viewer và Tactics Lab

---

## 4. SO SÁNH TRỰC TIẾP VỚI FOOTBALL MANAGER (YÊU CẦU 6)

### 4.1 Giống điểm (định hướng)

| Đặc điểm | Football Manager | Sakura Brick (mục tiêu) |
|---|---|---|
| Match play 11v11 | Có | Có |
| Chỉ số cầu thủ thật (1–20) | Có | Từ `.fmf` |
| Formation & role | Có | Có đầy đủ |
| Pressing / tấn công / phòng thủ | Có | Có qua Team State Machine |
| Kiểm thử lỗ hổng chiến thuật | Có (qua mô phỏng) | Có qua backtest paired-seed |
| Điều chỉnh tactics real-time | Có | Có qua Tactics Lab |
| Xem lại trận (replay) | Có | Có timeline seek 3D |

### 4.2 Khác điểm (biết rõ để không vọng)

| Đặc điểm | Football Manager | Sakura Brick |
|---|---|---|
| Quản lý club (transfer, hợp đồng, tài chính) | Có | **Không** (theo yêu cầu) |
| Đào tạo trẻ, academy | Có | **Không** |
| Lịch saison, giải đấu | Có | **Không** (chỉ match lẻ) |
| Giao diện quản lý sâu | Có | **Không** |
| Match engine 3D mô phỏng hoàn toàn | Có | Có (Three.js, 1:1 scale) |
| Backtest nhiều seed, ablation | Có (giới hạn) | Có (đầy đủ, paired-seed) |

### 4.3 Kiểm thử lỗ hổng (loophole testing)

**Cách chạy:**
1. Chọn formation baseline (ví dụ: 4-3-3 pressing cao)
2. Chọn đối thủ (ví dụ: Manchester City low block)
3. Chạy 100 lần với paired seeds (cùng seed cho cả hai bên)
4. Thu thập metrics: xG concede, pressing_success_rate, central_space_exposure, turnovers_lost, counterattacks_conceded
5. Xác định lỗ hổng: chỉ số dưới ngưỡng cho phép (ví dụ: central_space_exposure > 60 = lấp lỗ hổng cần mua DM hoặc điều chỉnh defensive line)

**Giải quyết lỗ hổng:**
- Mua người: tìm cầu thủ có chỉ số phù hợp từ SSOT (ví dụ: cần DM với tackling cao, positioning cao)
- Điều chỉnh chiến thuật: thay đổi press_intensity, defensive_line, width
- Lấp lỗ hổng bằng nhân tố: gán role phù hợp, thay đổi formation

---

## 5. MINIMUM REQUIREMENTS CHO DEV & QC (YÊU CẦU 3)

### 5.1 Dev — Minimum Requirements (trước khi nhận việc)

| Mục | Yêu cầu tối thiểu |
|---|---|
| Stack | Vite + TypeScript + React + Three.js r16x + Zustand + Framer Motion + Vitest |
| SSOT | Zustand store + IndexedDB, tất cả dữ liệu qua SSOT, không state cục bộ về vịrix |
| Token variables | `tokens.json` + `physics.json`, không magic number trong component |
| Sim core | Fixed timestep 30 Hz, pure TS, không DOM/Three.js |
| AI Calculation Layer | Decision engine, pressing trigger, cover assignment, role compliance — tồn tại từ Gate 1 |
| Ball physics | Drag, Magnus, curl, bounce (restitution 0.75), trajectory estimator |
| Player physics | Steering, accel cap 8.5, speed cap 10.5, turn cap 720°/s, IK foot grounding |
| Renderer | Sân 105×68m, 22 animated `.glb` + 2 GK + 1 bóng, camera tactical mặc định, bloom postprocessing |
| Overlay | Press vector, pass lane, cover zone, heatmap, player trail — có shadow + outer glow |
| Draw tactic | Vẽ mũi tên/đường/vùng trên sân, lưu vào tactics_config |
| UI fade | Mọi bật/tắt panel dùng Framer Motion `fade` ease-in-out, không instantly |
| Timeline | Thanh seek 0–90 phút, phát lại full 3D, không rerun AI khi tua |
| Test | Vitest cho sim + metrics + AI calc layer, fixture tests cho high/mid/low block |
| Perf | 60 FPS 1080p, p50/p95/p99 frame time trong ngưỡng |

### 5.2 QC — Minimum Requirements (trước khi nghiệm thu)

| Mục | Yêu cầu tối thiểu |
|---|---|
| SSOT traceability | Mọi chỉ số cầu thủ có `source_id` trace về `.fmf` hoặc `dataset_version` |
| Interconnection | Mọi sự kiện match_events tham chiếu `player_id`/`team_id` trong SSOT |
| Physics correctness | Ball restitution 0.75, player speed ≤ 10.5 m/s, accel ≤ 8.5 m/s² |
| Determinism | Cùng manifest/seed tạo trace giống nhau (replay đúng) |
| No "dead game" | Cầu thủ di chuyển liên tục, không đứng chờ bóng > N tick khi bóng gần |
| Overlay quality | Mọi vẽ có shadow + glow, không flicker, không re-render React khi overlay thay đổi |
| UI fade | Không bật tắt instantly, tất cả dùng ease-in-out |
| FM comparison | Có báo cáo so sánh trực tiếp với FM (giống/khác điểm) |
| Loophole report | Có báo cáo lỗ hổng chiến thuật + cách giải quyết (mua người / điều chỉnh tactics) |
| Hard truth log | Ghi log câu hỏi "tại sao chưa được / thiếu gì / cần gì / tại sao cũ hỏng" và câu trả lời |

### 5.3 Definition of Done (DoD) cho từng Gate

- Gate 0: SSOT config, token variables, repo inventory, `.fmf` parse xác định
- Gate 1: Sân, 22 cầu thủ, bóng, sim 30Hz, AI calc layer, team state, timeline seek, UI fade
- Gate 2: Action resolution, team coordination, overlay AAA, phase model
- Gate 3: `.fmf` → DB, derived metrics, draw tactic, Tactics Lab
- Gate 4: Heatmap, line gaps, space exposure, role compliance, real-data adapters
- Gate 5: Backtest paired-seed, held-out validation, ablation, export/import report
- Gate 6: Animated models, shadows/glows, bloom, 60 FPS, UI polish, hard truth review

---

## 6. ROADMAP 6 GATE (CẬP NHẬP THEO YÊU CẦU MỚI)

| Gate | Thời gian | Nội dung chính |
|---|---|---|
| **Gate 0** | 1–2 ngày | BA deliverables, SSOT schema, token variables, `.fmf` parse, repo inventory |
| **Gate 1** | 1–2 tuần | Three.js sân + 22 cầu thủ + bóng, sim 30Hz, AI calc layer, team state, timeline, UI fade, synthetic roster |
| **Gate 2** | 2–3 tuần | Action resolution, team coordination (press+cover+marking), overlay AAA, phase model |
| **Gate 3** | 2 tuần | `.fmf` → normalized DB, derived metrics, stadium table, draw tactic, Tactics Lab, role fit |
| **Gate 4** | 2 tuần | Heatmap, pressing distance/angle, line gaps, space exposure, role compliance, metric drill-down |
| **Gate 5** | 1–2 tuần | Backtest paired-seed, held-out validation, ablation, loophole report, export/import |
| **Gate 6** | 1–2 tuần | Animated models, IK foot, shadows/glows, bloom, profiling 60 FPS, UI polish, hard truth review |

---

## 7. HARD TRUTH ASSESSMENT FRAMEWORK (YÊU CẦU 7)

Mọi tuần hoặc mỗi milestone, phải trả lời 5 câu hỏi hard truth:

| Câu hỏi | Cách trả lời |
|---|---|
| Tại sao chưa được? | Chỉ ra gap cụ thể, không vague |
| Thiếu gì? | Liệt kê missing feature/data |
| Cần gì? | Định nghĩa requirement tối thiểu |
| Tại sao không dùng cái cũ? | Phân biệt legacy hữu ích vs legacy hỏng |
| Tại sao cũ hỏng? | Chẩn đoán root cause, không kể chuyện |

**Ví dụ hard truth log:**
- "Tại sao chưa dùng repo `soccer` (Urho3D C++) trực tiếp?" → "Vì Urho3D không chạy trên trình duyệt, phải port physics sang Three.js/TS."
- "Tại sao cũ (sport-stats) hỏng?" → "Webpack 1, React 15, Three 0.79 — quá cũ, không hỗ trợ Vite/TS/Three r16x."
- "Thiếu gì trong SSOT?" → "Chưa parse được `.fmf` binary, cần xác định định dạng trước."

---

## 8. CRONJOB (30P CHECK LẦN)

Nếu gặp "Upstream idle timeout exceeded":
- Text vào VSCode / KiloCode / => Continue
- Set cronjob check 1 lần / 30 phút

```
cron_create:
  cron: "*/30 * * * *"
  prompt: "Kiểm tra trạng thái session và tiếp tục nếu bị idle timeout"
```

---

## 9. BƯỚC TIẾP THEO

Plan v3.0 đã chi tiết atomic, addresses all 7 requirements:
1. ✅ SSOT CSDL cầu thủ liên kết thực tế từ `.fmf`
2. ✅ Mọi thứ liên kết để tính toán chính xác
3. ✅ Minimum requirements cho Dev & QC
4. ✅ BA role & deliverables
5. ✅ Chiến thuật & sắp xếp đầy đủ (formations, roles, instructions, draw tactic)
6. ✅ So sánh trực tiếp FM + kiểm thử lỗ hổng + giải quyết
7. ✅ Hard truth assessment framework

**Cần bạn xác nhận:**
1. Đồng ý plan v3.0 (hard truth version)?
2. Bắt đầu Gate 0 (BA deliverables + `.fmf` parse + SSOT setup) ngay?
3. Đội mặc định là Manchester United — giữ hay thay?
