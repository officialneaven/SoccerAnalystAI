# RE-QC LẦN 2 — 4 ĐIỂM MỚI N1–N4 CỦA THIẾT KẾ VÒNG FIX ORBIT (DESIGN-ORBIT.md)

- Cycle: `cycle-p1-perception-2026-11-09`. Branch: `feat/p1-perception`.
- Base: HEAD `cf8a346e74fe3ee53c1672a96e227eded43fe696` (đã xác minh `git rev-parse HEAD`).
- Tài liệu re-QC: `DESIGN-ORBIT.md` (**24.291 B**, đã sửa lần 2) đối chiếu re-QC lần 1
  `scratch-qc-design-orbit-recheck.md` (verdict FAIL có điều kiện; F1–F5 + R1–R9
  đều PASS, còn 3 findings mới N1–N3 + khuyến nghị N4).
- Phương pháp: đọc thiết kế + tính lại bằng tay từng số (python chỉ như máy
  tính bỏ túi) + grep toàn doc để kiểm tên/số sót. **Không sửa code, không chạy
  sim, không commit/merge/deploy/push.**
- Ngày re-QC: 2026-11-12. QC: subagent độc lập (không phải tác giả thiết kế).

## 0. VERDICT TỔNG THỂ: ✅ PASS — ĐƯỢC SANG GIAI ĐOẠN 2

- **N1–N4: cả 4 đều PASS.** Mọi điểm re-QC lần 1 yêu cầu sửa đều đã sửa đúng,
  đã tính lại độc lập và grep kiểm chứng (xem §1).
- **Không có finding mới nào** do các sửa N1–N4 gây ra (quét toàn doc, xem §2).
  Chỉ còn 1 khuyến nghị tùy chọn O1 (không chặn): viết tên counter đầy đủ
  trong T-ORB-2.
- **Kết luận:** DESIGN-ORBIT.md được duyệt sang giai đoạn 2 (bước 0 đo phân
  phối → implement ORBIT-1/2/3 theo §5.4). Không cần QC lại thiết kế nữa
  trừ khi giai đoạn 2 đổi đặc tả.

---

## 1. KIỂM TỪNG ĐIỂM N1–N4 — TẤT CẢ PASS

| # | Điểm | Kết quả |
|---|---|---|
| N1 | §4.2 tên counter + đếm đôi | ✅ PASS |
| N2 | §4.3 ví dụ vs công thức fallback tâm sân | ✅ PASS |
| N3 | §5.1 "N = 2W" thiếu sàn 1800 | ✅ PASS |
| N4 | §3 (1) cơ sở pace của corner 40 m | ✅ PASS |

### N1 — §4.2 counter: ✅ PASS

**Kiểm tra bằng grep (toàn doc):**

| Kiểm tra | Kỳ vọng | Kết quả thực tế |
|---|---|---|
| Tên cũ `watchdogInterventions` (không tiền tố Walk/Snap) | 0 hit | **0 hit** (grep exit 1) |
| `watchdogWalkInterventions++` | đúng 1 lần, đúng 1 chỗ | **đúng 1 hit — dòng 180**, tại trigger trong `step()` |
| Mọi `Interventions++` khác | không có | chỉ dòng 180 |
| Câu "mỗi lần latch tăng đúng 1 lần, đúng 1 counter …" | có | **có, dòng 181–182, nguyên văn:** "Mỗi lần latch tăng đúng 1 lần, đúng 1 counter, tại trigger trong `step()`; branch `assignEffort` chỉ đọc flag, không tăng counter." |

**Dòng 180 nay viết:** latch → `` `watchdogWalk = true`, `watchdogWalkInterventions++` `` —
đúng tên counter đã định nghĩa ở dòng 173–175
(`watchdogWalkInterventions` / `watchdogSnapInterventions`).

**Assert T-ORB-2 "counter walk = 1" (§5.3, dòng 291) còn nguy cơ đếm đôi không? Không.**

- Trigger có guard "và chưa latch" (dòng 179–180): latch = đặt flag
  `watchdogWalk = true`, nên điều kiện kích hoạt chỉ đúng khi flag còn false.
  Flag chỉ mất khi `restartPending` bị null lúc pickup (latch tự mất theo,
  dòng ~200) — vậy **mỗi `restartPending` latch tối đa 1 lần, tăng counter
  tối đa 1 lần**.
- Branch `assignEffort` (dòng 185) chỉ đọc `restartPending.watchdogWalk`,
  không tăng counter — đúng như câu đã ghi.
- T-ORB-2 là test 1 restart đơn ép kéo dài → đúng 1 latch → counter walk = 1.
  Không còn đường nào đếm 2 cho cùng một lần latch (2 chỗ tăng ở re-QC lần 1
  đã gộp thành 1).

**G-ORB-3 còn mơ hồ không? Không.** G-ORB-3 (§5.2, dòng 267–268): "0 lần
watchdog can thiệp (cả walk-latch lẫn snap — hai counter riêng, §4.2) trên
mọi lần chạy (A/B + probe)". Hai counter đều có tên đầy đủ ở §4.2, không còn
tên counter thứ ba lơ lửng — "walk-latch" ↔ `watchdogWalkInterventions`,
"snap" ↔ `watchdogSnapInterventions`, ánh xạ 1–1.

### N2 — §4.3 ví dụ vs công thức fallback tâm sân: ✅ PASS

Công thức (dòng 214–215): `unit = chuẩn hóa của (sign(55−x), sign(34−y))`,
guard (0,0) → (1,0). Spot góc (0, 68), r+1 = 10,15 m (corner r = 9,15 m).
Tính lại độc lập:

| Đại lượng | Tính lại | Thiết kế (dòng 217) | Kết quả |
|---|---|---|---|
| unit | (1/√2, −1/√2) = **(0,7071; −0,7071)** | ≈ (0,71; −0,71) | ✅ |
| target x | 0 + 0,7071 × 10,15 = **7,177** | ≈ 7,2 | ✅ |
| target y | 68 − 0,7071 × 10,15 = **60,823** | ≈ 60,8 | ✅ |
| Cách bóng | √(7,177² + 7,177²) = **10,150 m** | "cách bóng đúng r+1" | ✅ |

**Còn đáp án thứ hai nào không? Không.** Grep toàn doc `0,85` / `0.85` /
`8,6` / `62,6` (đáp án cũ theo hướng về tâm thật `normalize(55, −34)`):
**0 hit**. Chỉ còn đúng 1 đáp án cho spot (0, 68), khớp công thức sign().

### N3 — §5.1 "N = max(1800, 2W)": ✅ PASS

- Dòng quy tắc (§5.1, dòng 245): `N = max(1800, 2 × cửa sổ thường dài nhất
  đã đo)` — không đổi.
- Bullet W > 750 (dòng 249) nay viết: "**N = max(1800, 2W)** tách khỏi trần
  G-ORB-1 = 1500" — khớp quy tắc và §4.2.
- Kiểm khoảng W ∈ (750, 900) — hai cách viết cho cùng một N:

| W | Bullet: max(1800, 2W) | Quy tắc: max(1800, 2W) | Khoảng (1500, N) |
|---|---|---|---|
| 751 | 1800 | 1800 | (1500, 1800) |
| 800 | 1800 | 1800 | (1500, 1800) |
| 850 | 1800 | 1800 | (1500, 1800) |
| 899 | 1800 | 1800 | (1500, 1800) |
| 900 (biên) | 1800 | 1800 | (1500, 1800) |

Không còn lệch nhau ở bất kỳ W nào trong (750, 900] — và với W > 900 thì
2W > 1800 nên hai cách viết cũng trùng nhau. Khoảng cửa sổ "fail G-ORB-1
dù watchdog chưa kịp can thiệp" nay thống nhất là (1500, 1800) khi
W ∈ (750, 900].

### N4 — §3 (1) corner 40 m "~4,1 s (pace 14; dải pace 17→10 là 3,7–4,8 s)": ✅ PASS

Dòng 152 nay viết đúng cụm yêu cầu: "40 m thêm ~4,1 s (pace 14; dải pace
17→10 là 3,7–4,8 s)". Tính lại độc lập từ công thức tốc độ của chính doc
(§1.1: `base = (0,073 + (p/20)·0,102)` m/tick; jog `= base·30`;
sprint `= base·1,8·30`):

| Pace | jog (m/s) | sprint (m/s) | Delta 40 m = 40/jog − 40/sprint | Thiết kế |
|---|---|---|---|---|
| 14 | 4,332 | 7,798 | 40/4,332 − 40/7,798 = **4,104 s** | ~4,1 s ✅ |
| 17 | 4,791 | 8,624 | 40/4,791 − 40/8,624 = **3,711 s** | 3,7 s ✅ |
| 10 | 3,720 | 6,696 | 40/3,720 − 40/6,696 = **4,779 s** | 4,8 s ✅ |

Tốc độ jog/sprint suy ra từ công thức khớp đúng các số doc đã dùng ở §1.1
(4,332 / 7,80; 4,79) và re-QC lần 1 §1 F5. Dải 3,7–4,8 s bao đúng hai đầu
pace 17 → 10; người đọc tính lại tại pace 17 sẽ thấy 3,7 s, không còn tưởng
4,1 s sai.

---

## 2. QUÉT TOÀN DOC — CÁC SỬA N1–N4 KHÔNG GÂY MÂU THUẪN MỚI

- **Nhất quán tên counter ở mọi chỗ:** §4.2 định nghĩa 2 counter (dòng
  173–175); dòng 180 tăng walk counter 1 lần duy nhất; dòng 185 branch
  `assignEffort` chỉ đọc flag `watchdogWalk`; G-ORB-3 (§5.2) đếm cả hai
  theo tên §4.2; T-ORB-2 (§5.3, dòng 291) assert "counter walk = 1";
  §6 fallback (b) (dòng 324) dùng `watchdogSnapInterventions` + viết lại
  G-ORB-3 thành "0 snap". Không còn chỗ nào dùng tên counter không tồn tại.
- **Số N / G-ORB-1 nhất quán:** §4.2 `RESTART_WATCHDOG_TICKS` tạm 1800
  khớp quy tắc `max(1800, 2×W)`; §5.1 số tạm N = 1800, G-ORB-1 = 900 tick
  khớp `max(1800, 2×450)` / `max(600, 2×450)` với W tạm 450 (xem re-QC
  lần 1 §4).
- **Ví dụ §4.3 duy nhất:** chỉ còn 1 ví dụ góc (0, 68) với đáp án khớp công
  thức; không còn đáp án thứ hai nào trong doc (grep §1 N2).
- **Không còn số/câu cũ nào của QC lần 1:** grep `1,527` / `1,833` / `~5,5` /
  `~0,5 s` / `~0,2 s` / `2 fail` / `watchdogInterventions++` (tên cũ):
  **0 hit**.
- **Không phát hiện finding mới nào khác.** Các phần không đụng tới trong
  lần sửa 2 (§2 cơ học, §3 ma trận trừ cụm N4, §5.2 cổng trừ G-ORB-3 đã
  sạch từ lần 1, §6 fallback) đều giữ nguyên nội dung đã PASS ở re-QC lần 1.

---

## 3. FINDINGS

### Không có finding Chặn / Cần sửa.

### O1 — Khuyến nghị (tùy chọn, không chặn): viết tên counter đầy đủ trong T-ORB-2

- T-ORB-2 (§5.3, dòng 291) viết tắt "counter walk = 1" thay vì tên đầy đủ
  `watchdogWalkInterventions = 1`.
- Không mơ hồ trong thực tế: doc chỉ có đúng 1 walk counter, ánh xạ là duy
  nhất. Chỉ là polish để implementer/tester không phải tra ngược §4.2.
- Có thể làm hoặc bỏ qua khi viết test ở giai đoạn 2; không cần QC lại.

---

## 4. KẾT LUẬN BÁO VỀ PARENT

- **Verdict: ✅ PASS — DESIGN-ORBIT.md được duyệt sang giai đoạn 2.**
  N1 (tên counter cũ 0 hit; `watchdogWalkInterventions++` đúng 1 lần tại
  dòng 180; câu "mỗi lần latch tăng đúng 1 lần, đúng 1 counter" có nguyên
  văn; T-ORB-2 không còn nguy cơ đếm đôi nhờ guard "chưa latch"; G-ORB-3
  không còn mơ hồ), N2 (ví dụ (0,71; −0,71) / (7,2; 60,8) khớp tính lại
  độc lập; đáp án cũ 0 hit), N3 (bullet "N = max(1800, 2W)" khớp quy tắc
  và §4.2 trên toàn khoảng W ∈ (750, 900]), N4 (4,104 s / 3,711 s /
  4,779 s khớp ~4,1 s / 3,7 s / 4,8 s) — tất cả đã tính lại độc lập.
- **Không còn gì chặn sang giai đoạn 2.** Chỉ còn khuyến nghị tùy chọn O1
  (tên counter đầy đủ trong T-ORB-2), làm hay không đều không cần QC lại.
- Không sửa code, không chạy sim, không commit/merge/deploy/push trong vòng
  re-QC lần 2 này.
