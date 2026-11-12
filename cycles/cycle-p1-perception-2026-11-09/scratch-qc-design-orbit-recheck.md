# RE-QC — THIẾT KẾ VÒNG FIX ORBIT, PHẦN SỬA SAU QC LẦN 1 (DESIGN-ORBIT.md)

- Cycle: `cycle-p1-perception-2026-11-09`. Branch: `feat/p1-perception`.
- Base: HEAD `cf8a346e74fe3ee53c1672a96e227eded43fe696` (đã xác minh `git rev-parse HEAD`).
- Tài liệu re-QC: `DESIGN-ORBIT.md` (24.104 B, đã sửa) đối chiếu QC lần 1
  `scratch-qc-design-orbit.md` (verdict FAIL, F1–F5 + R1–R9) và code
  `engine/src/sim.ts` + `engine/src/restart-takers.ts` tại cf8a346.
- Log suite độc lập: `qc-step7fix-suite-rerun.log` (189 test).
- Phương pháp: đọc thiết kế + tính lại bằng tay từng số (python chỉ như máy
  tính bỏ túi) + đọc code khi cần. **Không sửa code, không chạy sim, không
  commit/merge/deploy/push.**
- Ngày re-QC: 2026-11-12. QC: subagent độc lập (không phải tác giả thiết kế).

## 0. VERDICT TỔNG THỂ: ❌ FAIL (CÓ ĐIỀU KIỆN) — SỬA 3 ĐIỂM MỚI RỒI QC LẠI PHẦN SỬA

- **F1–F5: cả 5 đều PASS.** Mọi số và cổng QC lần 1 yêu cầu sửa đều đã sửa
  đúng, đã tính lại độc lập (xem §1).
- **R1–R9: cả 9 đều PASS.** Mọi khuyến nghị đều đã áp dụng đúng (xem §2).
- **Nhưng các sửa đổi tự gây ra 3 finding mới, đều nằm trong chính các phần
  vừa sửa:**
  - **N1 (Cần sửa):** §4.2 dùng tên counter không tồn tại
    (`watchdogInterventions++`, dòng 180) trong khi §4.2 định nghĩa 2
    counter riêng — và dòng 187 lại tăng `watchdogWalkInterventions++`
    "khi latch" cho cùng một sự kiện. Đọc theo nghĩa đen thì một lần
    latch đếm 2 lần (hoặc implementer phải đoán), và assert T-ORB-2
    "counter walk = 1" có thể fail vì đếm đôi.
  - **N2 (Cần sửa):** §4.3 mâu thuẫn nội bộ — công thức fallback tâm sân
    `normalize(sign(55−x), sign(34−y))` cho góc (0, 68) ra target
    (7,18; 60,82), nhưng ví dụ làm sẵn trong cùng đoạn ghi unit
    (0,85; −0,53), target (8,6; 62,6) — đó là hướng về tâm thật
    `normalize(55, −34)`, không phải công thức sign(). Hai đáp án khác
    nhau cho cùng một spot; cả hai đều đúng khoảng cách r+1 nhưng chỉ
    một được chọn làm chuẩn.
  - **N3 (Cần sửa, nhỏ):** §5.1 viết "N = 2W" cho trường hợp W > 750,
    mâu thuẫn với quy tắc cùng đoạn và §4.2 là "N = max(1800, 2W)" —
    lệch nhau khi W ∈ (750, 900).
- **Không có finding Chặn.** Hướng jog + watchdog không bị ảnh hưởng; cả 3
  finding mới đều sửa được trong tài liệu (N1, N2 mỗi cái 1–2 dòng; N3
  1 dòng) mà không đổi hướng tiếp cận.
- **Điều kiện sang giai đoạn 2:** sửa N1–N3 trong DESIGN-ORBIT.md, QC lại
  chỉ 3 điểm đó (+ N4 khuyến nghị nếu làm cùng). Không cần QC lại toàn bộ.

---

## 1. KIỂM TỪNG MỤC SỬA F1–F5 — TẤT CẢ PASS

### F1 — Bảng f(r) §2.2: ✅ PASS

Tính lại độc lập (`TURN_RATE_rad(v) = 5,2360/(1+v/2)`, `f = TURN·r/v`,
jog pace 14: `base = 0,073 + (14/20)·0,102 = 0,1444` m/tick → `v = 4,332` m/s):

| Ô | Thiết kế (đã sửa) | Tính lại | Kết quả |
|---|---|---|---|
| Jog r = 5 | 1,909 | 1,9088 → 1,909 | ✅ |
| Jog r = 6 | 2,291 | 2,2906 → 2,291 | ✅ |
| Jog r = 3 (đối chứng) | 1,146 | 1,1453 → 1,146 | ✅ |
| Dải orbit sprint | [3, ~5,2], f = 1 tại r = 5,24 | f = 1 tại r = 5,2367 → 5,24 | ✅ |

Quét toàn doc: không còn `1,527` / `1,833` / `~5,5` ở đâu (grep 0 hit).
Kết luận `f > 1` đứng, mạnh hơn trước.

### F2 — G-ORB-4 §5.2: ✅ PASS

Đọc độc lập `qc-step7fix-suite-rerun.log`:

- `ℹ tests 189`, `ℹ pass 188`, `ℹ fail 1` (dòng 197–200).
- Mục failing duy nhất: `test at test/restarts.test.ts:46:1` —
  "goal kicks lead to a GK distribution (or an 8s corner), never a stall",
  `expected > 12 goal kicks across 4x1800s, got 7` (dòng 206–210).
- d3-gk: không có test nào tên d3-gk trong mục failing; test hồi quy
  goal-kick stall T-L8-03c (seed 42) ✔ PASS (dòng 71). d3-gk PASS theo
  loại trừ — đúng như thiết kế ghi.

Thiết kế §5.2 G-ORB-4 nay ghi đúng: "trừ 1 fail đã biết (goal-kick floor,
`restarts.test.ts:46` …; d3-gk đang PASS tại cf8a346 … nên hồi quy d3-gk
là fail cổng, không được xếp vào 'đã biết')". Không còn "2 fail đã biết".

### F3 — Mâu thuẫn G-ORB-3 ↔ fallback (b): ✅ PASS (với lưu ý N1)

- §4.2 (dòng 172–177): tách đúng 2 counter —
  `watchdogWalkInterventions` và `watchdogSnapInterventions` (khởi 0,
  "tăng mỗi lần kích hoạt loại tương ứng"), kèm câu giải thích "Hai
  counter tách riêng để G-ORB-3 và fallback (b) (§6) không mâu thuẫn nhau".
- G-ORB-3 §5.2: "0 lần watchdog can thiệp (cả walk-latch lẫn snap — hai
  counter riêng, §4.2) trên mọi lần chạy (A/B + probe)" — đếm cả hai loại. ✅
- §6 fallback (b): "snap là loại can thiệp riêng
  (`watchdogSnapInterventions`, §4.2), và G-ORB-3 phải được viết lại
  thành '0 snap' (walk-latch đếm riêng) + QC lại cổng đó TRƯỚC khi chạy
  A/B — fallback (b) không bao giờ được dùng với cổng G-ORB-3 gốc
  (0 can thiệp mọi loại), vì mọi lần snap đều đi qua latch và sẽ fail
  cổng gốc theo định nghĩa." ✅
- §4.2 cuối: "Không snap heading ở bất kỳ đâu trong vòng này (trừ
  fallback (b) §6, vốn đòi viết lại cổng + QC lại trước khi được dùng)." ✅

Mâu thuẫn QC lần 1 đã được giải quyết đúng như yêu cầu. **Lưu ý:** cơ chế
2 counter này chính là nơi sinh ra finding mới N1 (dòng 180 dùng tên
counter thứ ba không tồn tại) — xem §3.

### F4 — Fallback ORBIT-3 §4.3: ✅ PASS (với lưu ý N2)

- Công thức đã sửa: hướng tâm sân `unit = chuẩn hóa của
  `(sign(55−x), sign(34−y))`; cả hai thành phần đều 0 (spot đúng tâm
  (55, 34)) thì dùng `(1, 0)`. Không còn fallback `(0, +1)` làm chuẩn —
  chỉ còn 1 dòng ghi nó "bị loại vì clamp về đúng điểm bóng tại góc
  y=68" (dòng 217), có lý do rõ ràng. ✅
- Kiểm tra bằng tay 4 góc + tâm (r + 1 = 10,15 m, vì corner r = 9,15 m
  theo `sim.ts:4871-4877` — `restartZoneRadius("corner") = 9.15`,
  `PITCH_LENGTH = 110`, `PITCH_WIDTH = 68` tại `sim.ts:165-166`):

| Spot | unit theo công thức | Target | Cách bóng | Trong sân? |
|---|---|---|---|---|
| (0, 0) | (0,707; 0,707) | (7,18; 7,18) | 10,15 | ✅ |
| (0, 68) | (0,707; −0,707) | (7,18; 60,82) | 10,15 | ✅ |
| (110, 0) | (−0,707; 0,707) | (102,82; 7,18) | 10,15 | ✅ |
| (110, 68) | (−0,707; −0,707) | (102,82; 60,82) | 10,15 | ✅ |
| (55, 34) | guard (1, 0) | (65,15; 34,0) | 10,15 | ✅ |

- Ngưỡng 0,5 m có đúng 1 dòng lý do (dòng ~218–220): "dưới 0.5 m hướng
  từ spot tới đối phương bị nhiễu dưới mét chi phối … nên hướng tránh
  taker có ý nghĩa hơn; trên 0.5 m giữ hướng thật." ✅
- **Lưu ý:** ví dụ làm sẵn trong cùng đoạn (góc (0, 68) → unit
  (0,85; −0,53), target (8,6; 62,6)) KHÔNG khớp công thức trên — đó là
  hướng về tâm thật `normalize(55, −34)`. Xem finding mới N2 (§3).

### F5 — Taker theo loại restart §1.1 + chi phí tempo §3 (1): ✅ PASS

Đọc code lại tại cf8a346:

- Corner: `takeCorner`, `sim.ts:4540-4546` — `candidates.sort((a, b) =>
  (b.input.attributes.crossing ?? 10) - (a.input.attributes.crossing ?? 10))`,
  `const taker = candidates[0]` — chọn theo crossing cao nhất, không qua
  `nearestCandidateIndex`. Trích dẫn dòng đúng. ✅
- Goal-kick: `takeGoalKick`, `sim.ts:4768` —
  `this.startRestart(tick, "goal_kick", "goal_kick", side, spot.x, spot.y, gk, detail)` —
  taker là GK. Trích dẫn dòng đúng. ✅
- Bảng §1.1 nay ghi đúng theo loại: throw-in / indirect FK / dropped-ball
  = nearest (`nearestCandidateIndex`); corner = crossing cao nhất; goal-kick
  = GK. ✅

Tính lại chi phí tempo (jog/sprint theo pace, `base = (0,073 + (p/20)·0,102)`):

| Khoản | Thiết kế | Tính lại | Kết quả |
|---|---|---|---|
| Yoro 6,5 m | +0,67 s (jog 1,50 s vs sprint 0,83 s) | 6,5/4,332 = 1,500 s; 6,5/7,798 = 0,834 s; delta = 0,667 → 0,67 s | ✅ |
| Corner 40 m | +4,1 s | pace 14: 40/4,332 − 40/7,798 = 4,104 → 4,1 s (xem N4 về cơ sở pace) | ✅ |
| Corner ~100 m | +9,3–12,0 s (pace 17→10) | pace 17: 100/4,791 − 100/8,624 = 9,28 → 9,3 s; pace 10: 100/3,72 − 100/6,696 = 11,95 → 12,0 s | ✅ |

Quét toàn doc: không còn `~0,5 s` (grep 0 hit); cụm "người gần nhất" chỉ
còn 1 lần tại dòng 152, đã phân loại rõ ("throw-in/FK taker là người gần
nhất, ca Yoro chỉ 6.5 m …; corner taker chọn theo crossing nên có thể
xa — …"). Không còn câu "taker là người gần nhất" không phân loại. ✅

---

## 2. KIỂM R1–R9 — TẤT CẢ PASS

| # | Yêu cầu QC lần 1 | Trạng thái trong doc đã sửa | Kết quả |
|---|---|---|---|
| R1 | Phân tích clamp thành §2.5 + §6 không còn nêu clamp là rủi ro lớn nhất | §2.5 mới: clamp làm vCurr giảm → f tăng + free pivot snap (`sim.ts:1352-1359`, `:1319`), "không có cơ chế nào để clamp duy trì stall — biên sân không phải rủi ro". §6: rủi ro lớn nhất nay là "jog không đủ với một cấu hình taker chưa từng thấy", kèm "rủi ro còn lại là cấu hình taker, không phải vị trí sân" | ✅ PASS |
| R2 | Lập luận tự thoát §2.3 viết lại theo cân bằng-đẩy-ra; "~0,02 s" thay "~0,2 s" | §2.3: θ_stable = 105,08°; vận tốc hướng tâm −1,25 m/s (tính lại −1,246); thoát khe ~0,09 s (tính lại 0,088 s); θ = 90° không bám được (dθ/dt > 0 tới 3,15°/s, tính lại 3,15°/s); "pha tiến vào … đi qua khe 11 cm trong ~0,02 s (0,11 m / 4,8 m/s)" (tính lại 0,023 s). Không còn "~0,2 s" (grep 0 hit) | ✅ PASS |
| R3 | Bước 0 §5.1: phân phối theo loại restart + kiểm chứng lại N/G-ORB-1 trên cây post-fix + xử lý W > 750 (N = 2W tách trần G-ORB-1 = 1500) | §5.1: "Ghi phân phối theo từng loại restart (đặc biệt corner …)"; "Kiểm chứng lại N / G-ORB-1 trên cây post-fix trước khi chốt số … bước kiểm chứng này bắt buộc"; "Nếu cửa sổ thường dài nhất đã đo > 750 tick … N = 2W tách khỏi trần G-ORB-1 = 1500 — một cửa sổ trong (1500, N) sẽ fail G-ORB-1 dù watchdog chưa kịp can thiệp; đó là fail cổng để chẩn đoán, không phải pass" | ✅ PASS (với lưu ý N3: "N = 2W" thiếu `max(1800, ·)` — xem §3) |
| R4 | Baseline G-ORB-2 đã xanh tại cf8a346 (chỉ chống hồi quy) | G-ORB-2: "cổng này đã xanh tại cf8a346 (suite rerun chỉ fail restarts.test.ts:46) nên ở đây nó chỉ chống hồi quy; bằng chứng chính của fix là G-ORB-1 / G-ORB-6" | ✅ PASS |
| R5 | G-ORB-5 chốt seed 42/1/2 | G-ORB-5: "A/B 3 seed **42/1/2** (chốt seed như A/B P1)" | ✅ PASS |
| R6 | T-ORB-1 taker pace 17 (hoặc 2 pace) + T-ORB-3 spot xa biên | T-ORB-1: "Dùng taker **pace 17 (xấu nhất)** hoặc chạy 2 pace (14 + 17)". T-ORB-3: "Chọn spot xa biên để clamp không làm sai assert r+1" | ✅ PASS |
| R7 | Vị trí chèn branch watchdog (ngay trước Slice 2, sau loose-ball) + ghi nhận interaction loose-ball branch | §4.2: "chèn ngay trước Slice 2 (`sim.ts:1481`), sau loose-ball branch (`sim.ts:1477-1480`)". Đã đọc code xác nhận: loose-ball branch `:1477-1480` (`if (this.looseBall && dist(...) < 15) → sprint`), Slice 2 `:1481-1484`, injured branch `:1463` (`continue` trước). Interaction ghi đầy đủ: sprint tối đa 60 tick đầu pending qua đường duy nhất injury → dropped-ball, guard `:2812` (`if (!this.restartPending && !this.restartRestriction)`), clear bởi `winLooseBall` `:4995`, "~1/25 trận, transient", hardening (clear `looseBall` trong `startRestart`) ngoài phạm vi | ✅ PASS |
| R8 | "~5,5" → "~5,2" | §2.2: "dải orbit `r ∈ [3, ~5.2]` (f = 1 tại r = 5,24)". Grep `5,5` toàn doc: 0 hit | ✅ PASS |
| R9 | Probe bước 0 dump toàn bộ phân phối (không chỉ top-5) | §5.1: "probe hiện chỉ in top-5 nên bước 0 phải viết probe mới (hoặc mở rộng probe hiện có) để dump toàn bộ phân phối" | ✅ PASS |

---

## 3. FINDINGS MỚI (DO CHÍNH CÁC SỬA ĐỔI GÂY RA)

### N1 — Cần sửa: §4.2 dùng tên counter không tồn tại + đếm đôi một lần latch

- §4.2 định nghĩa đúng 2 counter trên Sim (dòng 173–175):
  `watchdogWalkInterventions` và `watchdogSnapInterventions`.
- Nhưng dòng kích hoạt (dòng 180) ghi: latch →
  "`watchdogWalk = true`, `watchdogInterventions++`" — tên
  `watchdogInterventions` (số ít, không tiền tố) **không xuất hiện ở bất
  kỳ đâu khác trong doc** (grep toàn doc: chỉ đúng dòng 180). Đây là tên
  cũ từ bản trước khi tách counter, sót lại sau sửa F3.
- Dòng 187 lại ghi "`watchdogWalkInterventions++` khi latch" — cùng một
  sự kiện latch được tăng counter ở 2 chỗ (dòng 180 + dòng 187).
- Hệ quả nếu implement theo nghĩa đen:
  1. TypeScript báo lỗi field không tồn tại (implementer phải đoán tên
     đúng — đặc tả không implement được như viết).
  2. Nếu implementer "sửa" bằng cách tăng walk counter ở cả 2 chỗ thì
     một lần latch đếm 2 → assert T-ORB-2 "counter walk = 1" (§5.3)
     fail giả.
  3. G-ORB-3 đếm "cả walk-latch lẫn snap — hai counter riêng" trở nên
     mơ hồ vì có tên counter thứ ba lơ lửng.
- **Sửa:** dòng 180 đổi thành `watchdogWalkInterventions++` (hoặc bỏ
  tăng ở dòng 180 và chỉ tăng một lần tại đúng một vị trí duy nhất —
  khuyến nghị tăng tại trigger trong `step()`, vì latch là sự kiện
  kích hoạt; branch `assignEffort` chỉ đọc flag, không tăng counter).
  Ghi rõ "mỗi lần latch tăng đúng 1 lần, đúng 1 counter".

### N2 — Cần sửa: §4.3 ví dụ làm sẵn mâu thuẫn công thức fallback tâm sân

- Công thức (dòng ~214): `unit = chuẩn hóa của (sign(55−x), sign(34−y))`.
  Tại spot phạt góc (0, 68): `(sign(55), sign(−34)) = (1, −1)` →
  unit = (0,707; −0,707) → target = (0 + 0,707·10,15; 68 − 0,707·10,15)
  = **(7,18; 60,82)** (tính lại, xem bảng §1 F4).
- Ví dụ trong cùng đoạn: "spot phạt góc (0, 68) → unit ≈ (0.85, −0.53),
  target ≈ (8.6, 62.6)". Kiểm tra: (0,85; −0,53) = chuẩn hóa của
  (55, −34) — tức **hướng từ spot về tâm sân thật**, không phải công
  thức sign(). Target (8,64; 62,66) khớp hướng này, không khớp công
  thức sign().
- Cả hai đều đúng khoảng cách (cách bóng đúng r+1 = 10,15 m) và đều
  trong sân — không cái nào suy biến. Vấn đề là đặc tả cho **hai đáp án
  khác nhau cho cùng một spot**: implementer theo công thức được
  (7,18; 60,82), theo ví dụ được (8,6; 62,6). T-ORB-3 chỉ assert khoảng
  cách r+1 nên cả hai đều pass test đó — mâu thuẫn chỉ lộ khi có assert
  hướng hoặc khi implementer đối chiếu ví dụ.
- **Sửa:** chọn một và thống nhất — khuyến nghị giữ công thức sign()
  (đơn giản, đã ghi trong đặc tả) và sửa ví dụ thành unit ≈ (0,71; −0,71),
  target ≈ (7,2; 60,8). Hoặc nếu muốn hướng về tâm thật thì đổi công
  thức thành `normalize(55−x, 34−y)` và giữ ví dụ — nhưng phải ghi rõ
  trường hợp spot đúng tâm (55, 34) vẫn cần guard (1, 0).

### N3 — Cần sửa (nhỏ): §5.1 "N = 2W" thiếu sàn 1800, lệch với §4.2 khi W ∈ (750, 900)

- §4.2: `N = max(1800, 2 × cửa sổ thường dài nhất đã đo)`.
  §5.1 dòng quy tắc: `N = max(1800, 2 × …)` — khớp.
- Nhưng §5.1 bullet W > 750 viết: "N = 2W tách khỏi trần G-ORB-1 = 1500".
  Với W = 800: bullet cho N = 1600, quy tắc cho N = 1800. Khoảng cửa sổ
  "fail G-ORB-1 dù watchdog chưa kịp can thiệp" cũng lệch theo:
  (1500, 1600) theo bullet vs (1500, 1800) theo quy tắc.
  (Với W > 900 thì 2W > 1800 nên hai cách viết trùng nhau — chỉ lệch
  trong khoảng W ∈ (750, 900).)
- **Sửa:** bullet viết "N = max(1800, 2W)" cho khớp quy tắc và §4.2.

### N4 — Khuyến nghị: ghi rõ cơ sở pace của con số corner 40 m (+4,1 s)

- +4,1 s là giá trị tại **pace 14** (40/4,332 − 40/7,798 = 4,104 s).
  Dải pace 17→10 cho 40 m là **3,7–4,8 s** (pace 17: 3,71 s; pace 10:
  4,78 s). Doc viết "40 m thêm 4,1 s, ~100 m thêm 9,3–12,0 s
  (pace 17→10)" — ngoặc "(pace 17→10)" gắn với dải 100 m, còn cơ sở
  pace của số 40 m không ghi. Người đọc tính lại tại pace 17 sẽ thấy
  3,7 s và tưởng 4,1 s sai.
- **Sửa (1 cụm):** "40 m thêm ~4,1 s (pace 14; dải pace 17→10 là
  3,7–4,8 s)". Lưu ý thêm: QC lần 1 ghi 100 m "+9–23 s" — đầu 23 s đó
  là trường hợp mệt/chấn thương (jog chậm hơn nhiều); dải 9,3–12,0 s
  trong doc là trường hợp khỏe (energyFactor = 1, theo §2.4) — đúng
  theo yêu cầu re-QC, và tempo xấu nhất do mệt được bao bởi đo thực
  nghiệm G-ORB-7 (§5.2), không cần đổi số.

---

## 4. QUÉT TOÀN DOC — CÁC ĐIỂM KHÁC ĐỀU SẠCH

- **Nhất quán 2 counter** ở mọi chỗ còn lại: G-ORB-3 (§5.2) đếm cả hai;
  T-ORB-2 (§5.3) assert "counter walk = 1"; §6 fallback (b) dùng
  `watchdogSnapInterventions` + viết lại G-ORB-3 thành "0 snap". Chỉ
  dòng 180 (§4.2) là lệch tên — chính là N1, không còn chỗ lệch nào
  khác (grep `watchdogInterventions` không kèm Walk/Snap: 1 hit duy nhất).
- **Số tạm N / G-ORB-1 nhất quán:** N = 1800, G-ORB-1 = 900 tick (§5.1)
  khớp `max(1800, 2×450)` / `max(600, 2×450)` với W tạm 450; §4.2
  `RESTART_WATCHDOG_TICKS` tạm 1800 khớp. (Trừ N3, xem §3.)
- **§0 tóm tắt khớp cổng:** "cổng yêu cầu 0 lần can thiệp" (§0) vs
  G-ORB-3 "0 lần … trên mọi lần chạy (A/B + probe)" (§5.2) — §0 là
  tóm tắt, không mâu thuẫn.
- **Không còn số/câu cũ nào của QC lần 1:** grep `1,527` / `1,833` /
  `~5,5` / `~0,5 s` / `~0,2 s` / `2 fail` / `(0, +1)` làm chuẩn: 0 hit
  (chỉ còn `(0, +1)` trong câu ghi "bị loại" có lý do, và "2 fail" không
  còn xuất hiện).
- **Ranh giới C-01 vẫn giữ:** thiết kế không câu nào đụng sàn goal-kick
  (§0, §4.4 ghi "vòng riêng"); G-ORB-4 gọi fail goal-kick floor là
  "không liên quan orbit" — khớp QC lần 1 §7.
- **Không phát hiện finding mới nào khác** ngoài N1–N4. Cơ học §2.1,
  fixture pace (§2.3: max 17 ×2, 16 ×3 — đã đếm lại ở QC lần 1, doc
  không đổi), verdict bác (2)/(3), đặc tả ORBIT-1/2/3, test T-ORB-1/2/3
  đều không đổi so với bản QC lần 1 đã PASS.

---

## 5. KẾT LUẬN BÁO VỀ PARENT

- **Verdict: ❌ FAIL (có điều kiện) — chưa duyệt DESIGN-ORBIT.md để sang
  giai đoạn 2.** F1–F5 và R1–R9 đều đã sửa đúng (đã tính lại độc lập
  từng số, đối chiếu code tại cf8a346 và log suite 189 test / 188 pass /
  1 fail duy nhất `restarts.test.ts:46`).
- **Còn chặn sang giai đoạn 2:** 3 finding mới do chính các sửa đổi gây
  ra — N1 (tên counter §4.2 dòng 180 + đếm đôi, đe dọa assert T-ORB-2
  "counter walk = 1"), N2 (ví dụ §4.3 mâu thuẫn công thức fallback tâm
  sân), N3 (nhỏ: "N = 2W" thiếu sàn 1800 khi W ∈ (750, 900)).
- **Bước tiếp theo:** tác giả sửa N1–N3 (mỗi cái 1–2 dòng) + N4 nếu làm
  cùng, rồi QC lại chỉ 4 điểm đó. Không cần QC lại toàn bộ thiết kế.
- Không sửa code, không chạy sim, không commit/merge/deploy/push trong
  vòng re-QC này.
