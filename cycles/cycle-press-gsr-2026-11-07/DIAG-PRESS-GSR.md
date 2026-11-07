# DIAG-PRESS-GSR — Pressing thật từ SoccerTrack GSR (đủ 22 cầu thủ)

- **Ngày đo:** 2026-11-07
- **Lệnh:** Danny 2026-11-07 09:21 — "Cảm giác pressing chưa thật như video. Sao ko xem vị trí và cách di chuyển của 22 cầu thủ?"
- **Phạm vi:** CHỈ ĐO. Không sửa engine, không chạy sim production, không tuyên bố Done/green.
- **Trận:** SoccerTrack match 117093, hiệp 1. **Cửa sổ đo: frame 1500–16500 = phút 1:00–11:00 của hiệp 1 (10 phút, 15.001 frame @25fps).**
- **File:** `cycles/cycle-press-gsr-2026-11-07/`
  - `CYCLE.md` — ma trận REQ→TASK + định nghĩa
  - `stream_gsr_window.py` — streamer GSR theo cửa sổ (Drive id `18fRzxM5vEExz0WXOxVqGoOIPeEEFaur2`)
  - `gsr-window-press-10min.json` — dữ liệu thô cửa sổ đo (330.022 record, 15.001 frame)
  - `verify-window.json` — cửa sổ kiểm chứng 1 phút (frame 2500–4000, 33.022 record)
  - `measure_press_gsr.py` — script đo (bản cuối v2)
  - `measure_press_gsr.json` — kết quả đo v2 (141 episode + 105 spell + roster)
  - `measure_press_gsr_raw.json` — kết quả đo v1 (carrier thô, đã lưu trữ để đối chiếu — xem §3.1)

## §0. Kết luận trước (headline)

| Chỉ số | Thật (GSR amateur) | Engine (INTENSITY CHECK 2026-11-01) | Kết luận |
|---|---|---|---|
| Press events 10m / phút (wall) | **16,0** | 17,8 | ~BẰNG — gap "quá nhiều" KHÔNG tái hiện |
| Episodes / hậu vệ / trận @25m | **180,9** | 143,3 | Thật NHIỀU hơn (+26%) |
| Events / episode (vào <10m) | **0,40** | 0,56 | Engine áp sát 10m chắc chắn hơn |
| **pressDist share** | **14,8%** | **38%** | **Engine gấp 2,6× — gap số lớn nhất** |
| Containment spells vs episodes | 105 vs 141 (0,74) | (engine không có posture contain) | Engine THIẾU hẳn tư thế contain |
| 5m episodes / phút | 14,1 | (không có counter) | — |
| Closing velocity trung bình (5m ep) | median 0,16 m/s; 41% ÂM | (không có counter) | Press thật hay jockey, không phải lúc nào cũng áp sát |

**Gap lớn nhất vs engine không phải SỐ LẦN pressing — mà là CƠ CHẾ:**
engine dồn người vào bán kính press (38% quãng đường di chuyển nằm trong 25m quanh carrier, so với 14,8% thật) và áp sát 10m chắc chắn hơn (0,56 vs 0,40 events/episode), trong khi bóng đá thật giữ shape ngoài 25m + contain gần bằng số lần press (105 spell vs 141 episode). Press thật thường là jockey/shadowing (41% episode có vận tốc đóng âm — hậu vệ lùi theo carrier chứ không áp vào), mở ngay tại thời điểm nhận bóng (122/141 episode mở trong 0,5s sau khi carrier được xác lập), và kết quả hay gặp nhất là ép chuyền (30%) hoặc bóng lỏng rồi giành lại (42% regain, một nửa không có pha tắc bóng/chặn bóng nào được ghi nhận).

## §1. Định nghĩa đo (định nghĩa TRƯỚC khi đo — CYCLE.md R1)

Mọi ngưỡng là **PROVISIONAL**; nguồn ghi sau mỗi ngưỡng.

- **Carrier (người giữ bóng):** cầu thủ gần bóng nhất khi bóng được biết vị trí (status ≠ 0), khoảng cách ≤ 2,5m (PROVISIONAL — lưới lượng tử hoá ~1,05×0,68m; ball-to-actor 0,68–1,72m tại BAS event sống, theo convert script). **Bổ sung ở v2 (xem §3.1):** carrier là POSSESSION, không phải proximity — cần 6 frame liên tiếp (0,24s) là nearest mới được xác lập; BAS pass-type đặt carrier = None ngay tại frame chuyền (bóng đang bay, không ai giữ); BAS DRIVE/TACKLE/BLOCK đặt actor làm carrier ngay (actor trong 2,5m); bóng unknown hoặc nearest > 2,5m trong 6 frame liên tiếp cũng xoá carrier.
- **Episode pressing (file 34):** hậu vệ (trừ GK) trong 5,0m của carrier; mở khi vào, đóng khi ra khỏi / carrier đổi đội / BAS chuyền (bypassed) / carrier unknown. Tối thiểu 0,5s (12 frame @25fps) mới tính là episode; ngắn hơn = "touch", báo riêng. (File 34: ≥5 frame @10fps = 0,5s.)
- **Committed press (MỚI, theo vận tốc — đúng câu hỏi của ba về "cách di chuyển"):** episode + vận tốc đóng trung bình ≥ 1,0 m/s (PROVISIONAL) HOẶC khoảng cách tối thiểu < 1,5m. Vận tốc đóng = −d(dist)/dt trên cửa sổ ±12 frame (0,96s).
- **Coordinated:** ≥1 presser khác trong 5m của carrier tại lúc episode mở (file 34). Còn lại là solo.
- **Kết quả (trong 3s sau khi episode đóng, từ BAS + carrier):** REGAIN (đội pressing giành bóng; EFFECTIVE nếu carrier mới CHÍNH LÀ presser — file 34), FORCED_PASS (BAS PASS/HIGH PASS/CROSS của đội carrier trong lúc bị press — bypassed, chỉ tính cho presser gần nhất), BEATEN (đội carrier giữ bóng + carrier di chuyển > 5m không chuyền trong 3s), UNRESOLVED (không có gì trong 3s). FOUL = BLANK (BAS không có class phạm lỗi).
- **Containment spell (file 34):** hậu vệ GOAL-SIDE của carrier (xét từ dữ liệu của chính đội đó), band 5m < dist ≤ 15m, duy trì ≥ 1s (25 frame @25fps), KHÔNG BAO GIỜ vào < 5m (vào là thành approach, huỷ spell); loại GK + cầu thủ trong 6m khung thành đội nhà. Spell không có outcome (contain là tư thế, không phải thành/bại).
- **Trigger (quan sát tại lúc episode mở):** zone bóng (own/mid/final theo attack-coord của carrier), tốc độ carrier, thời gian từ lúc carrier nhận bóng, carrier isolated? (mate gần nhất > 10m?), có cover sau lưng presser? (đồng đội goal-side trong 10m?), số hậu vệ trong 15m.
- **Tốc độ:** sai phân trung tâm ±12 frame (0,96s), như convert script. KHÔNG BAO GIỜ bước frame-to-frame (lưới lượng tử hoá).
- **Engine-definition counters (like-for-like, mirror code sim.ts — xem §5):** press event = lần đầu vào 10m của carrier (một lần mỗi episode bán kính R); episode = lần đầu vào bán kính R ∈ {15, 25, 35}m; pressDist share = quãng đường di chuyển trong 25m quanh carrier / tổng quãng đường. Bán kính engine: 15 + pressIntensity×20, mặc định pressIntensity 0,5 → 25m.
- **Hướng tấn công:** LEFT +x, RIGHT −x (kiểm chứng §2: 2 bàn hiệp 1 đều của LEFT, bóng tại frame GOAL ở x = +36,8 / +48,3; GK LEFT_51 mean x = −37,7, GK RIGHT_99 mean x = +37,6).

## §2. Kiểm chứng dữ liệu (CYCLE.md R2 — đo trên cửa sổ 1 phút frame 2500–4000 trước)

Stream: Drive GSR 2,5GB stream theo cửa sổ, ~2,7–3,1 MB/s (cửa sổ 10 phút: 680,9 MB trong 253s). Script streamer sửa 1 lỗi regex (form confirm có thêm `method="get"` sau `action` — bản gốc `stream_gsr.py` có `[^>]*`, bản tham số hoá lúc đầu thiếu).

| Kiểm chứng | Kết quả |
|---|---|
| Cầu thủ / frame | **22/22/22,0 mọi frame** (11 mỗi đội) — cả cửa sổ 1 phút lẫn 10 phút |
| Track ID | **22 track, mỗi track có mặt đủ 1501/1501 frame (1 phút)**; ổn định trong cửa sổ |
| Role | player 30.020, goalkeeper 3.002 (= 2/frame); **KHÔNG có track nào đổi role (GK flip = 0)** trong cửa sổ 1 phút |
| Jersey | **KHÔNG BAO GIỜ null: 0/33.022 (1 phút), 0/330.022 (10 phút)** — tốt hơn giả định "jersey thường null" trong brief |
| player_id / x / y | không bao giờ null |
| GK | track 3 = LEFT_51, track 17 = RIGHT_99 (khớp cả hai cửa sổ) |
| Bóng (npz) | biết vị trí 91,6% frame trong cửa sổ 1 phút; **75,4% trong cửa sổ 10 phút**; status 1/2/3: 42,5% / 25,4% / 4,8% toàn hiệp (ý nghĩa status 1/2/3 KHÔNG có tài liệu — mọi nonzero đều tính là "có vị trí") |
| BAS ↔ GSR | 34 action trong cửa sổ 1 phút; tại frame BAS có bóng: **actor là cầu thủ gần bóng nhất 29/32 (90,6%)**, rank 1: 3, rank ≥ 2: 0; actor–bóng median 1,15m, mean 1,01m, max 3,40m; actor ≤ 2,5m: 31/32 |
| BAS toàn file | 2.252 action (hiệp 1: 1.138); chỉ **6/2.252 action thiếu player_id** (2 DRIVE + 4 PASS) — không đáng kể |
| Gaps bóng unknown | 16 gap trong 10 phút, median 8,44s, 14/16 gap > 5s, max 16,9s — khi mất bóng là mất lâu (out-of-play / che khuất), không phải nhiễu 1–2 frame |

**Cửa sổ đo đã chọn (từ pre-scan): frame 1500–16500 = phút 1:00–11:00 hiệp 1.** Ball-known trung bình ~75% (70,1 / 91,6 / 75,6 / 92,9 / 84,3 / 67,7 / 53,8 / 77,4 / 68,4 / 72,6), 279 BAS action, đầu hiệp (stream rẻ nhất, ~660MB), tránh phút mù 13 (3,4% bóng, 3 action) và 34 (14,9% bóng, 5 action).

## §3. Phương pháp — hai lần sửa phương pháp trong lúc đo (ghi rõ, không giấu)

### §3.1 Carrier v1 → v2: nearest thô FLICKER, phải đổi thành possession

**V1 (nearest ≤ 2,5m từng frame): SAI.** Chẩn đoán trên cửa sổ 10 phút:
- 551 carrier segment / 10 phút = 55,1 lần đổi/phút; median segment **0,2s**; 379/551 segment < 0,5s.
- Tốc độ bóng tại lúc đổi carrier: median **7,08 m/s**, 69% > 5 m/s — đổi carrier xảy ra khi bóng ĐANG BAY, không phải khi đổi quyền giữ bóng.
- A→B→A (quay lại carrier cũ trong < 1s): 164/451 (36%) — jostle carrier↔presser.
- Kết quả v1 (đã lưu trữ `measure_press_gsr_raw.json`, KHÔNG dùng làm số chính): 144 episode, regain 83/144 (**58%** — cao phi lý), engine events 842/10 phút (reset state mỗi lần carrier None → mỗi lần nhận bóng là một loạt event mới cho mọi hậu vệ đã đứng trong 10m).

**V2 (sticky + BAS-anchored, bản đo chính):** carrier cần 6 frame liên tiếp là nearest mới xác lập; BAS pass-type (PASS/HIGH PASS/CROSS/SHOT/HEADER/OUT/GOAL/FREE KICK/THROW IN) đặt carrier = None ngay tại frame đó; BAS DRIVE/TACKLE/BLOCK đặt actor làm carrier ngay; bóng unknown hoặc nearest > 2,5m trong 6 frame liên tiếp cũng xoá carrier. Kết quả: **319 segment, median 0,48s, carrier-known 43,4% frame** (ball-known 75,4% — chênh 32 điểm % là bóng đang bay / bóng lỏng / out-of-play).

**Segment kết thúc ra sao (319 segment):** 115 (36%) tại BAS pass event; 79 (25%) K-flip sang cầu thủ khác; **125 (39%) rơi vào None mà KHÔNG có BAS pass event** — trong đó chỉ 6 là bóng unknown, **119 là bóng KNOWN nhưng lỏng (không ai trong 2,5m)**. Bóng đá amateur: bóng lỏng thật sự rất nhiều — mất bóng không qua tắc bóng/chuyền hỏng được ghi nhận. BAS chỉ ghi 2 tắc bóng thành công + 3 block trong 10 phút: từ điển BAS ghi thiếu hành động phòng ngự, nên outcome "regain" phải dựa vào carrier flip, không chỉ event ghi nhận.

**Short segment còn lại (152 segment < 0,5s):** 25 kết thúc tại BAS pass (one-touch thật), 39 K-flip, 88 rơi vào None không có pass event — phần lớn là bóng lỏng sau chạm bóng lỗi / tranh chấp không ghi nhận, không phải nhiễu đo.

### §3.2 Engine counters v1 → v2: mirror đúng state machine của sim.ts

Đọc lại code thật `engine/src/sim.ts` (~707–780) trước khi sửa:
- Block press chỉ chạy khi `this.carrier` tồn tại; khi carrier null (đang bay), `pressing` và `pressCloseEmitted` **KHÔNG reset — state ĐÓNG BĂNG**.
- Episode = vào bán kính R; event 10m chỉ bắn **một lần mỗi episode R** (`pressCloseEmitted` chỉ reset khi ra khỏi R, không phải khi ra khỏi 10m).
- State KHÔNG reset khi carrier đổi người.

V1 reset inside-state mỗi frame carrier None → 842 events (gấp 4,7×). **V2 mirror đúng:** state persist qua frame carrier None và qua đổi carrier; event 10m một lần mỗi episode R. Số v2 mới là số so sánh được với INTENSITY CHECK.

## §4. Kết quả đo — pressing thật (cửa sổ 10 phút, 279 BAS action)

### §4.1 Episode pressing 5m (file 34): 141 episode = 14,1/phút wall (32,5/phút carrier-known)

- 258 "touch" (< 0,5s) — ranh giới 5m bị cắt ngang thoáng qua gần gấp đôi số episode thật.
- Thời lượng: mean 1,02s, median 0,88s. Khoảng cách lúc mở: median 3,43m (<2m: 24, 2–3m: 35, 3–4m: 33, 4–5m: 49). Khoảng cách tối thiểu: median 2,1m.
- **Committed 59,6% (84/141):** qua vận tốc đóng ≥ 1 m/s: 51; qua min-dist < 1,5m: 50; cả hai: 17; **không committed theo cả hai tiêu chí: 57 (40%)** — "presence press" (đứng gần, jockey/shadowing, không áp vào).
- **Vận tốc đóng trung bình: median 0,16 m/s; p25 −1,18; p75 2,19; ÂM trong 58/141 (41%)** — hậu vệ lùi theo carrier (goal-side) thay vì đóng vào. Đây là chữ ký hành vi của press thật: không phải lúc nào cũng "chạy vào".
- Coordinated 39,7% (56/141). Số presser lúc mở: 1: 85 (60%), 2: 46 (33%), 3: 10 (7%); trung bình 1,47.
- **Kết quả:** forced_pass 43 (30%), regain_team 35 (25%), regain_effective 24 (17%), beaten 28 (20%), unresolved 11 (8%). Tổng regain 42%.
  - Regain chỉ ~50% có neo BAS (tackle/block/drive của đội pressing trong cửa sổ ±1s/3s): effective 12/24, team 15/35. Nửa còn lại là **nhặt bóng lỏng** — không có pha tranh chấp nào được ghi nhận.
  - Effective regain gần như toàn bộ từ committed press (23/24); press không committed gần như không bao giờ tự giành bóng (1/24).
  - Coordinated → team regain 23 (solo 12); solo → forced pass 36, effective 16. Press solo ép chuyền + tự giành; press phối hợp kết thúc bằng ĐỒNG ĐỘI nhặt bóng (bẫy khép lại, người khác thu).
  - Theo zone: beaten cao nhất ở own third (13/48 = 27%), thấp nhất final third (4/42 = 10%); forced pass cao nhất final third (17/42 = 40%).
  - Thời lượng theo outcome: forced_pass median 1,00s; regain_team 0,80s; regain_effective 0,94s; beaten 0,74s.

### §4.2 Trigger — press bắt đầu khi nào

- Zone: own 48, mid 51, final 42 — **không có chọn lọc theo zone** (press xảy ra đều khắp sân).
- Carrier lúc mở: tốc độ median 3,36 m/s; chỉ 6/141 đứng yên (< 0,5 m/s); 98/141 đang chạy > 2 m/s. Press bắt đầu trên carrier ĐANG DI CHUYỂN, không phải carrier đứng nhận bóng.
- **122/141 episode (87%) mở trong 0,5s sau khi carrier được xác lập; median frames-since-receipt = 0.** Presser thường ĐÃ ở trong 5m ngay lúc nhận bóng — áp lực có ngay tại receipt, không xây dựng dần trong 2–3s. **Confound phải ghi rõ:** episode không thể mở trong cửa sổ xác nhận 0,24s (carrier chưa tồn tại), nên "tại receipt" thực chất là "trong 0,24s sau khi receiver được xác nhận" — và episode cũ đóng khi bóng bay, nên episode mới buộc phải mở lại tại receipt. Phần "presser đã đứng sẵn" là thật, phần "đúng frame 0" là hệ quả của phương pháp.
- Carrier isolated (mate gần nhất > 10m): chỉ 24/141 (17%); mate gần nhất median 6,9m — press KHÔNG chủ yếu nhắm carrier cô lập.
- Cover sau lưng presser: 80/141 (57%) có; 43% press KHÔNG có cover. (Tương quan cover ↔ outcome CHƯA đo — BLANK, để vòng sau.)
- Hậu vệ trong 15m lúc mở: median 4,0 — press diễn ra khi ~4 hậu vệ ở gần, không phải presser đơn độc giữa sân trống.
- **Biến động theo phút: 9, 13, 24, 17, 10, 2, 18, 23, 6, 19 episode/phút.** Pressing đến theo đợt, không đều. Phút 5 chỉ 2 episode KHÔNG phải lỗ dữ liệu (ball-known 67,7%, 23 BAS action) — đó là một đoạn đội kia cầm bóng tuần hoàn mà đội này giữ block không press.

### §4.3 Containment spell (file 34): 105 spell — gần bằng số episode (141)

- Thời lượng: mean 1,76s, median 1,48s; ≥ 3s: 7. Min dist median 8,43m.
- **Coordinated 79/105 (75%)** — contain là tư thế của CẢ ĐỘI (so với episode chỉ 40% coordinated). Top: RIGHT_40 (14), RIGHT_8 (13), RIGHT_11 (11).
- GK trong 5m của carrier: 66 frame (2,6s) — không đáng kể.
- Kết luận: bóng đá thật có gần như nhiều spell contain (105) như episode press (141). Engine không có detector/posture contain — hậu vệ engine hoặc đang press, hoặc đứng anchor.

### §4.4 Số đo theo định nghĩa engine (like-for-like, mirror sim.ts)

| Chỉ số (10 phút) | 15m | **25m (mặc định)** | 35m |
|---|---|---|---|
| Press events 10m | 231 | **160** | 102 |
| Episodes (vào bán kính) | 439 | **402** | 255 |
| Events / phút wall | 23,1 | **16,0** | 10,2 |
| Events / phút carrier-known | 53,2 | **36,8** | 23,5 |
| Episodes / hậu vệ / trận (×9) | 197,6 | **180,9** | 114,8 |

- **pressDist share: 14,8%** (quãng đường hậu vệ di chuyển trong 25m quanh carrier / tổng quãng đường).
- Events/episode @25m: 160/402 = **0,40**.

## §5. Bảng gap vs engine

Engine tham chiếu: INTENSITY CHECK 2026-11-01 (engine pre-L5, 10 seed): press events 1.598/trận = 17,8/phút; episodes 130,3/cầu thủ/trận (tính trên CẢ 22 cầu thủ gồm 2 GK không bao giờ press → **143,3/hậu vệ ngoài sân**); pressDist 3.300m/cầu thủ = 38% tổng quãng đường. Lưu ý: engine hiện tại là L5b+§1, số INTENSITY CHECK là engine pre-L5 — so sánh này là vs baseline đã công bố, không phải vs engine live hôm nay (chạy lại INTENSITY trên engine live là việc vòng sau, không chạy sim trong vòng đo này).

| # | Chỉ số | Thật (GSR) | Engine | Gap |
|---|---|---|---|---|
| G1 | Press events 10m / phút wall | 16,0 | 17,8 | **~BẰNG (−10%) — "quá nhiều" KHÔNG tái hiện** |
| G2 | Press events 10m / phút carrier-known | 36,8 | (BLANK — tỉ lệ live của engine chưa đo) | Không so được — mẫu số khác nhau; ghi cả hai mẫu số, không chọn một bên |
| G3 | Episodes / hậu vệ / trận @25m | 180,9 | 143,3 | **Thật NHIỀU hơn +26%** — ngược hướng INTENSITY CHECK ám chỉ |
| G4 | Events / episode (vào <10m) | 0,40 | 0,56 | Engine áp sát 10m chắc chắn hơn (+40% tương đối) |
| G5 | **pressDist share @25m** | **14,8%** | **38%** | **Engine gấp 2,6× — gap số lớn nhất** |
| G6 | Containment spells / episodes | 105 / 141 = 0,74 | (không có) | Engine THIẾU posture contain |
| G7 | 5m episode: committed share | 59,6% | (không có counter) | — |
| G8 | 5m episode: closing velocity | median 0,16 m/s; 41% âm | (không có counter; assignEffort: presser sprint khi gần) | Engine presser luôn đóng vào; thật hay jockey |
| G9 | 5m episode: outcome | ép chuyền 30%, regain 42%, beaten 20% | pressEffective/pressBypassed có sẵn nhưng không có split công bố | Không so được — cần đo engine cùng split |
| G10 | Trigger: zone | đều 3 thirds | (radius-driven, không có gate) | Engine không có trigger gate |
| G11 | Trigger: carrier speed lúc mở | median 3,36 m/s; đứng yên 4% | (không có counter) | — |

**Đọc bảng đúng cách:**
- **G1/G3 đảo ngược kỳ vọng cũ.** INTENSITY CHECK kết luận "pressing quá thường xuyên + quá lỏng" dựa trên 17,8/min và 130 episode/cầu thủ. Trên tracking thật (amateur), tần suất TƯƠNG ĐƯƠNG (16,0/min) và episode THẬM CHÍ NHIỀU HƠN (180,9 vs 143,3). Tần suất không phải gap — ít nhất là không phải gap chứng minh được từ dữ liệu này.
- **G5 là gap số.** Engine cho hậu vệ di chuyển 38% quãng đường trong bán kính press; thật chỉ 14,8%. Cơ chế: hậu vệ engine bị hút về bóng (radius-driven, không có shape-holding ngoài 25m); hậu vệ thật giữ vị trí ngoài bán kính phần lớn thời gian.
- **G4 + G6 + G8 là gap cơ chế.** Engine presser vào 10m chắc chắn hơn (0,56 vs 0,40), không có contain (G6), và luôn đóng vào (G8 — thật 41% episode jockey/lùi). Ba cái này cùng chỉ một cơ chế thiếu: **pressing = positioning + trigger có chọn lọc** (FC27 queue L7), không phải aura hút về bóng.
- **G2 là BLANK có chủ ý.** Mẫu số "phút carrier-known" của GSR (43,4% wall time) và "phút trận" của engine không tương đương; tỉ lệ live của engine chưa đo trong vòng này (không chạy sim). Không được lấy 36,8 so với 17,8 rồi kết luận "thật press gấp đôi".

## §6. Cơ chế — engine sai cái gì (mỗi câu là cơ chế, không phải triệu chứng)

1. **"Hút về bóng" thay vì "giữ shape + contain".** pressDist 38% vs 14,8% (G5) + events/episode 0,56 vs 0,40 (G4) + 105 spell contain vs 0 posture (G6). Cơ chế engine: bất kỳ ai trong 15–35m đều pressing; không có trạng thái "đứng goal-side giữ khoảng cách 5–15m". Cơ chế thật: phần lớn thời gian hậu vệ ở NGOÀI bán kính press; khi carrier đến gần, một phần contain (spell), một phần press — và press thường là solo (60%).
2. **Không có trigger gate.** Press thật mở đều 3 thirds, trên carrier đang chạy (median 3,36 m/s), ngay tại receipt, với ~4 hậu vệ quanh đó và cover chỉ 57% — tức trigger KHÔNG phải "bóng vào final third" hay "carrier cô lập" hay "có cover". Engine cũng không có gate — nhưng engine trigger bằng bán kính thuần túy (vào 25m là press), còn thật trigger bằng tình huống (presser đã đứng sẵn tại receipt). L7 (pressing gate, FC27 queue) cần định nghĩa trigger từ TÌNH HUỐNG (zone + carrier state + cover + số người quanh bóng), không phải chỉ thu hẹp bán kính.
3. **Không có jockey.** 41% episode thật có vận tốc đóng âm, median 0,16 m/s (G8). Engine `assignEffort`: pressing defender sprint khi gần carrier — luôn đóng vào. Thiếu hành vi "kèm trong 5m mà không lao vào" (jockey/shadowing). Đây là hành vi cần thêm, không phải chỉnh số.
4. **Kết quả press không chỉ có tackle / ép chuyền.** 39% possession kết thúc bằng bóng lỏng không có event BAS nào (§3.1); ~50% regain không có tackle/block/drive neo BAS. Engine: mọi đổi quyền đều qua event (pass/tackle/shot). Cơ chế thiếu: bóng lỏng sau chạm lỗi / tranh chấp — pressEffective/pressBypassed không bao quát được "bóng lỏng rồi đội pressing nhặt".
5. **Solo vs coordinated cho outcome khác nhau.** Solo → ép chuyền (36) + tự giành (16); coordinated → đội giành (23). Engine có counter solo/coordinated nhưng không có split outcome công bố — cơ chế này chưa đo được phía engine (G9 BLANK).

## §7. Giới hạn nguồn (không giấu)

- **GSR là bóng đá đại học/amateur (SoccerTrack-v2), KHÔNG phải Premier League.** Không suy ra "chuẩn PL" từ số amateur. Catalog video PL (City–Liv: T1/T2/T3, 5 episode trong các cửa sổ nhỏ; MU–Bou) đồng nhất về LOẠI (contain + approach đều có) nhưng không cho tỉ lệ/phút để so sánh. Bảng gap trên là **amateur vs engine**, không phải PL vs engine.
- Ball status 1/2/3 chưa có tài liệu — mọi nonzero tính là "có vị trí".
- Không có hướng cơ thể, không có số áo thật (jersey GSR có đầy đủ trong trận này nhưng chưa đối chiếu áo thật), không có class phạm lỗi trong BAS → outcome FOUL = BLANK.
- BAS ghi thiếu hành động phòng ngự (2 tackle + 3 block / 10 phút) → ~50% regain không có neo event.
- Lưới lượng tử hoá (~1,05×0,68m) → khoảng cách chính xác ±~1m; tốc độ qua cửa sổ ±12 frame.
- Carrier machine: K=6 frame xác nhận + BAS override. Độ nhạy với K chưa chạy (K=12 sẽ đổi số segment; episode cần 0,5s sustained nên ít nhạy hơn — chưa đo, không khẳng định).
- Cửa sổ duy nhất: phút 1–11 hiệp 1. H2 fade KHÔNG đo được ở đây (BLANK). Không có cửa sổ thứ hai để kiểm chứng.
- Engine tham chiếu là INTENSITY CHECK pre-L5 (2026-11-01), không phải engine live L5b+§1 hôm nay. Chạy lại INTENSITY trên engine live là việc vòng sau.

## §8. Việc tiếp theo (đề xuất, không phải quyết định)

1. **L7 pressing gate (FC27 queue):** thiết kế gate từ trigger đo được ở §4.2 (zone + carrier đang chạy + receipt + cover + số hậu vệ quanh bóng), kèm posture contain (spell 5–15m goal-side) như một trạng thái riêng — không phải chỉ thu hẹp bán kính press. Mục tiêu hiệu chuẩn PROVISIONAL (neo amateur, chưa phải chuẩn PL): pressDist share ~15–20%, events/episode ~0,40, spells/episodes ~0,7.
2. **Đo engine live cùng split:** chạy INTENSITY CHECK trên engine L5b+§1 với cùng các counter (events/phút wall + carrier-known, episodes/hậu vệ/trận, pressDist share, outcome split solo/coordinated, closing velocity) để bảng gap §5 so được apple-to-apple với engine hiện tại.
3. **Đo thêm một cửa sổ hiệp 2** (H2 fade: pressEpisodes H1 vs H2 — file 67/FC27 §2.12) + một cửa sổ trận khác để kiểm chứng độ ổn định của 14,1 episode/phút và 14,8% pressDist.
4. **Tương quan cover ↔ outcome** (BLANK ở §4.2) + độ nhạy K=6 vs K=12 cho carrier machine.
5. **Không làm:** không dùng số amateur này làm "chuẩn PL"; không chỉnh bán kính press engine chỉ để khớp 16,0/min (G1 cho thấy tần suất không phải gap).

## Appendix A. Tái hiện

```bash
# 1. Stream cửa sổ (cần ~/tools/venv-doc/bin/python vì ijson)
cd cycles/cycle-press-gsr-2026-11-07
~/tools/venv-doc/bin/python stream_gsr_window.py 1500 16500 gsr-window-press-10min.json
# 2. Đo
python3 measure_press_gsr.py gsr-window-press-10min.json measure_press_gsr.json
# 3. Kiểm chứng 1 phút
~/tools/venv-doc/bin/python stream_gsr_window.py 2500 4000 verify-window.json
```
Dữ liệu gốc: `soccertrack-data/ball-117093-1st.npz` + `soccertrack-data/bas-117093.json` + GSR Drive id `18fRzxM5vEExz0WXOxVqGoOIPeEEFaur2` (file `117093_1st.json`, 2,5GB). Dataset CC BY 4.0 (Scott et al. 2025, arXiv:2508.01802); code MIT.
