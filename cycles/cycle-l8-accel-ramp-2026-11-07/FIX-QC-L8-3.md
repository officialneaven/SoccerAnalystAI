# FIX REPORT — Sửa DRAFT L8 theo QC vòng 3 (QC-DRAFT-L8-3.md, verdict FAIL)

- Ngày: 2026-11-07. Vòng sửa: draft v3 → v4 (CHƯA implement engine, CHƯA chạy A/B).
- Draft v3: `DRAFT-L8.md` md5 `5a8f01f3df4caef131a5e21038dd6600`, 408 dòng.
- QC vòng 3: `QC-DRAFT-L8-3.md` md5 `240d93bb1e49a72de35b4085057c27da`, verdict FAIL — 1 Chặn / 2 Cần sửa / 5 Khuyến nghị (10/11 điểm vòng 2 đã áp đúng; chỉ M-new-02 phần test và M-new-05 áp chưa đủ).
- Phương pháp sửa: đối chiếu lại code engine (`engine/src/sim.ts`, `engine/src/pass.ts`) tại mọi dòng QC trích trước khi sửa; **tự mô phỏng lại cơ chế §4.2 bằng Python độc lập** (không dùng số của QC3 làm đầu vào — chỉ đối chiếu sau khi tính xong), xem §2.
- Kết quả: **8/8 findings đã áp** (1 Chặn + 2 Cần sửa + 5 Khuyến nghị, không finding nào bỏ lại). Draft v4 chờ QC vòng 4 hẹp 3 mục + 5 khuyến nghị, rồi mới implement.

## §1. Bảng mapping finding → sửa → vị trí trong draft v4

### Chặn (1/1 đã áp)

| Finding | Vấn đề (tóm tắt) | Sửa trong v4 | Vị trí draft v4 | Bằng chứng tính/mô phỏng lại |
|---|---|---|---|---|
| C-3-01 | Kỳ vọng G-L8-4b ~2,9–3,1 m/s sai theo đúng cơ chế draft (tiền đề `vCurr` bước vào tick ghi bằng `vAllow`); band [2,0, 3,5] chưa chứng minh là pass; dòng tương đương ABRAKE ∈ [2,0, 6,1] sai theo cùng lý do | Viết lại kỳ vọng thành **dải theo khoảng cách tiếp cận/effort** (~2,9 tiếp cận ≤ 3 m tới ~3,6 jog dài / ~3,9–4,1 sprint dài; walk ~2,0) **+ nới biên trên band tới [2,0, 4,2] (PROVISIONAL)** + **xoá dòng tương đương ABRAKE** (ghi rõ sau khi trừ lag nó chỉ còn là dải rộng ~[0,2, 5,5], median một mình không hiệu chuẩn được ABRAKE) + bắt buộc A/B báo **phân phối giá trị ghi theo effort + khoảng cách tiếp cận kèm median** trước khi kết luận pass/fail (kèm tách riêng đuôi sprint đang chạy tiếp cận ngắn 2–3 m, ghi tới ~4,6–5,4) | §5 (ABRAKE), §9.1 G-L8-4b (cả cột band + ô ghi chú), §9.3, §11 (metric mới) | §2.1: mô phỏng trung thực §4.2 khớp bảng QC3 từng chữ số ở mọi ca QC3 đã nêu; §2.2: lag; §2.5: ABRAKE tương đương |

### Cần sửa (2/2 đã áp)

| Finding | Vấn đề (tóm tắt) | Sửa trong v4 | Vị trí draft v4 | Bằng chứng |
|---|---|---|---|---|
| M3-01 | Spec `prevDist` mơ hồ: "cập nhật `prevDist = dist` cuối tick" có hai cách đọc — đọc B (dist sau displacement) thì hook không bao giờ kích hoạt; `prevDist` không có trong danh sách state §4.1; target-change chưa xử lý | Ghi rõ **`prevDist` = dist đầu tick** (biến `dist` đã tính ở §4.2 bước 2), **không** tính lại sau displacement; cập nhật ở cuối `movePlayer`; thêm `prevDist` vào danh sách state §4.1 (debug-only, init = dist tick đầu run, reset cùng run mới); hook chỉ xét khi run không đổi giữa hai tick liên tiếp — run mới thì reset `prevDist` và không ghi ở tick đổi run | §4.1, §4.2 bước 2, §9.1 G-L8-4b, §11 (metric mới) | §2.3: đọc A kích hoạt đúng 1 lần/ca; đọc B cho `None` 25/25 ca |
| M3-02 | T-L8-06b thiếu điều kiện decide ở đúng tick snap — test có thể pass tầm thường | Thêm vào T-L8-06b: setup backstop snap ở tick N, gọi `decide()` **ngay trong tick N, trước `movePlayer` tiếp theo** | §8 REQ-L8-06, §11 T-L8-06b | — (điều kiện test, không có số mới) |

### Khuyến nghị (5/5 đã áp)

| Finding | Xử lý | Vị trí draft v4 | Bằng chứng tính lại |
|---|---|---|---|
| R3-01 (coupling bỏ qua `vAllow`: guard decel về `vCap`, `movePlayer` decel về `vWantEff`) | Ghi chú xấp xỉ có chủ ý trong §6: lệch tối đa ~1,3 m/s (≈ 1,3 m lead) khi receiver cách target ~1 m; ca thường gặp (xa target, `vAllow ≥ exec`) không lệch; theo dõi qua NOT_REACHED ở A/B; **không sửa công thức trong v4** | §6 (trước "Tác động reselection") | §2.4: guard 5,11 vs thật 4,74 (dist 2 m, lệch ~0,38) / 3,85 (dist 1 m, lệch 1,26) |
| R3-02 (comment code cũ tại backstop sẽ mâu thuẫn với khôi phục `preVx`) | Ghi chú cho implementer trong §4.5: cập nhật comment `sim.ts:1570–1571` khi sửa code (`vx/vy` sau snap là pre-backstop, vị trí vẫn clamped); ghi rõ đã kiểm: khôi phục `preVx` không làm sai `vCurr` tick sau snap | §4.5 | §3: comment thật tại `:1570–1571` khớp nguyên văn QC3 trích; `vCurr = 0` gán sau bước 4 §4.2 trong cùng nhánh snap, tick sau ramp lại từ 0 |
| R3-03 (§5 còn câu dùng số spread của bias cũ: "1,10 nằm giữa 1,13 và 1,2" sai; spread τ 0,15–0,28 chưa tính lại) | Sửa câu đó: 1,10 **thấp hơn** 1,13 là 0,03 s; spread τ đúng **0,03–0,09 s**, tương đương **~0,07 s** t_to_jog | §5 (TAU_ACC) | §2.6: jog 0,086 s, sprint 0,035 s; tương đương t_to_jog 0,070 s; dải cũ khớp phép tính bằng bias cũ 0,24 s (jog 0,294 / sprint 0,119) |
| R3-04 (§11 T-L8-06a ca biên 1 chỉ "không NaN", thiếu "= vTop" như §8) | Đồng bộ §11 với §8: thêm "= vTop" | §11 T-L8-06a | — (đồng bộ wording, số đã có ở §8) |
| R3-05 (assert TURN_RATE ≤ 70 °/s chưa chốt tốc độ đo) | Chốt assert ở **7–8 m/s** (như test 180°) | §8 REQ-L8-03, §11 T-L8-03a | §2.7: TURN_RATE v2 70,6 °/s ở 6,5 m/s; 66,7 ở 7; 59,6 ở 8,07 — đo ở 6,5 m/s thì v2 đúng vẫn trượt assert |

### Ghi chú nhỏ QC3 (không lập finding riêng — đã xử lý)

| Ghi chú | Xử lý | Vị trí draft v4 |
|---|---|---|
| `decide()` thật ở `sim.ts:1882`, draft ghi `:1881` (§4.5) / `:1880` (§3) | Sửa cả hai thành `:1882` | §3, §4.5 |
| Hàng changelog v1→v2 còn ghi "(dự báo 2,83)" (C-02) và "switch p50 dự báo ≤ ~0,5" (M-08) | Không sửa — đó là **lịch sử v2**, không phải khẳng định của v4 (v4 đã sửa ở §9.1/§9.3); ghi nhận ở đây để vòng sau khỏi đọc nhầm. Tương tự, hàng changelog v2→v3 (M-new-05, "~2,9–3,1 / band giữ nguyên") giữ nguyên làm lịch sử — số đúng của v4 ở changelog v3→v4 đầu file + §5/§9.1/§9.3/§11 | — (không đổi) |

## §2. Bằng chứng tính/mô phỏng lại (Python độc lập — `sim-g-l8-4b-v4.py` cùng thư mục)

Cơ chế mô phỏng (đúng từng bước draft §4.2): `vAllow = √(2·4·dist)`; `vWantEff = min(vWant, vAllow)`; tăng tốc về `vTop` (τ_acc = 1,35) rồi clip tại `vWantEff`; giảm tốc về `vWantEff` với TAU_DEC = 0,25; dt = 1/30; deadband sprint 5% vTop (chỉ nhánh tăng tốc); displacement = `vCurr×dt` cap bởi `dist`, sau đó `vCurr` = displacement thật/dt (bước 4 §4.2); ghi `vCurr` sau ramp, trước displacement, ở tick đầu `dist < 1,0`. vTop = 8,07; vWant walk/jog/sprint = 2,0 / 4,5 / 8,07.

### 2.1 Giá trị ghi G-L8-4b (đọc A — `prevDist` = dist đầu tick)

| Tiếp cận | jog (từ đứng yên) | sprint (từ đứng yên) | walk | jog (đang chạy, v0=vWant) | sprint (đang chạy, v0=vWant) |
|---|---|---|---|---|---|
| 2 m | **2,87** | 2,87 | 2,00 | 3,61 | 5,41 |
| 3 m | **3,23** | 3,23 | 2,00 | 3,68 | 4,59 |
| 5 m | **3,56** | 3,56 | 2,00 | 3,59 | 4,10 |
| 10 m | **3,61** | **3,86** | 2,00 | 3,64 | 4,02 |
| 20 m | **3,57** | **4,00** | 2,00 | 3,59 | 3,88 |

- **Khớp bảng QC3 từng chữ số ở mọi ca QC3 đã nêu:** từ đứng yên toàn bảng; đang chạy jog 5–20 m → 3,59–3,64; đang chạy sprint 5–20 m → 3,88–4,10. Hai ô QC3 không nêu (sprint đang chạy, tiếp cận 2–3 m: 4,59–5,41) là **số mới của vòng này** — cầu thủ đang sprint mà target chỉ còn 2–3 m thì chưa kịp phanh; draft v4 ghi rõ đây là đuôi phân phối, tách riêng trong diagnostic, không dùng để kết luận fail median. Band mới [2,0, 4,2] bao được mọi ca từ đứng yên + jog/sprint dài đang chạy; đuôi sprint-ngắn đang chạy nằm ngoài band theo đúng vật lý (chưa kịp phanh), không phải lỗi implementation.
- Kỳ vọng v4 viết từ bảng này: ~2,9 (tiếp cận ≤ 3 m) tới ~3,6 (jog dài) / ~3,9–4,1 (sprint dài); walk ~2,0.

### 2.2 Lag của `vCurr` trên `vAllow` tại tick ghi (từ đứng yên)

| Tiếp cận | jog: ghi / vAllow / lag | sprint: ghi / vAllow / lag |
|---|---|---|
| 2 m | 2,87 / 2,72 / **0,15** | 2,87 / 2,72 / 0,15 |
| 3 m | 3,23 / 2,69 / **0,54** | 3,23 / 2,69 / 0,54 |
| 5 m | 3,56 / 2,69 / **0,86** | 3,56 / 2,69 / 0,86 |
| 10 m | 3,61 / 2,73 / **0,88** | 3,86 / 2,77 / 1,09 |
| 20 m | 3,57 / 2,67 / **0,90** | 4,00 / 2,82 / **1,18** |

- Lag ~0,9–1,2 m/s ở tiếp cận dài (≥ 5 m) — khớp phân tích QC3 (τ·|dvAllow/dt| ≈ 0,25 × 4,8 ≈ 1,2). Lag nhỏ hơn ở tiếp cận ngắn (0,15 ở 2 m) vì `vCurr` chưa kịp tích luỹ độ trễ — draft v4 ghi dải lag "~0,9–1,2 m/s ở tiếp cận dài", không ghi blanket cho mọi ca.
- Kiểm chứng phép tính v3/FIX §2.4: số học đúng (vAllow(1,27 m) = 3,19; sau 1 tick decel hệ số 1−e^(−1/7,5) = 0,125 → 3,14) nhưng tiền đề sai — `vCurr` bước vào tick ghi không bằng `vAllow` (lag 0,15–1,18 tuỳ ca, xem bảng trên).

### 2.3 M3-01 — Đọc B của `prevDist` (tính lại sau displacement): hook không bao giờ kích hoạt

Mô phỏng cả hai cách đọc trên 25 ca (2–20 m × jog/sprint/walk × từ đứng yên/đang chạy):

| Cách đọc | Kết quả |
|---|---|
| A — `prevDist` = dist đầu tick (literal, v4 chọn) | Kích hoạt đúng 1 lần/ca, giá trị như bảng §2.1 |
| B — `prevDist` = dist sau displacement | **`None` 25/25 ca** — vì khi target không đổi, `prevDist` (cuối tick trước) bằng đúng `dist` (đầu tick này) nên `prevDist ≥ 1,0 và dist < 1,0` không thể đồng thời đúng |

### 2.4 R3-01 — Coupling bỏ qua `vAllow` (v0 = 7, vCap = 4,5, T = 1, TAU_DEC = 0,25)

| Ca | Trung bình decel |
|---|---|
| Guard (`rampedAvgSpeedClipped` decel về vCap = 4,5) | **5,11** m/s |
| Thật với `vAllow` tại dist 2 m (= 4,0) | **4,74** m/s (lệch ~0,38) |
| Thật với `vAllow` tại dist 1 m (= 2,83) | **3,85** m/s (lệch **1,26** m/s ≈ 1,3 m lead ở t0 = 1 s) |

- Ghi chú: lệch 0,38 (không phải 0,37 như QC3 ghi) là làm tròn từ số chưa làm tròn (5,1136 − 4,7363 = 0,3773 → 0,38); lệch 1,26 khớp QC3. Draft v4 ghi "~0,38" / "1,26".

### 2.5 Tương đương ABRAKE (sau khi trừ lag) — vì sao dòng cũ bị xoá

Band ghi mới [2,0, 4,2]; trừ lag ~0,9–1,3 m/s → vAllow ≈ ghi − lag; ABRAKE = vAllow²/2:

| Ghi | lag 0,9 → ABRAKE | lag 1,3 → ABRAKE |
|---|---|---|
| 2,0 | 0,61 | 0,24 |
| 4,2 | 5,45 | 4,21 |

- Dải tương đương ~[0,2, 5,5] tuỳ lag giả định — quá rộng để làm khẳng định hiệu chuẩn; dòng cũ [2,0, 6,1] (đồng nhất giá trị ghi với `vAllow` tại dist = 1,0, tức giả định lag = 0) bị xoá, thay bằng ghi chú này. ABRAKE chỉ suy được từ phân phối giá trị ghi theo khoảng cách tiếp cận sau khi trừ lag.

### 2.6 R3-03 — Spread τ với bias hệ thống đúng 0,07 s

- Hệ số: t(4,5) = 0,816·τ; t(7,0) = 2,020·τ (vTop = 8,07).
- Spread τ: jog 1,2/0,816 − 1,13/0,816 = **0,086 s**; sprint 3,0/2,020 − 2,93/2,020 = **0,035 s** → **0,03–0,09 s**; tương đương t_to_jog 0,086 × 0,816 = **0,070 s (~0,07 s)**.
- Đối chiếu bias cũ 0,24 s: jog 1,2/0,816 − 0,96/0,816 = 0,294; sprint 3,0/2,020 − 2,76/2,020 = 0,119 → dải 0,15–0,28 / 0,12–0,23 trong v3 đúng là số của bias cũ. Kết luận "nhỏ so với band cổng" vẫn đúng (thậm chí đúng hơn).

### 2.7 R3-05 — TURN_RATE v2 theo tốc độ (chốt 7–8 m/s)

| Tốc độ | TURN_RATE v2 = 300/(1+v/2) | 180° mất |
|---|---|---|
| 6,5 m/s | **70,6** °/s | 2,55 s |
| 7 m/s | **66,7** °/s | 2,70 s |
| 8,07 m/s | **59,6** °/s | 3,02 s |

- Assert ≤ 70 °/s chỉ pass ở 7–8 m/s; đo ở 6,5 m/s thì v2 đúng vẫn trượt (70,6 > 70) — vì vậy v4 chốt tốc độ đo 7–8 m/s.

### 2.8 Script mô phỏng (`sim-g-l8-4b-v4.py` cùng thư mục — chạy bằng `python3 sim-g-l8-4b-v4.py`)

```python
#!/usr/bin/env python3
"""Mo phong trung thuc co che draft L8 v3/v4 §4.2 de hieu chuan G-L8-4b (QC3 C-3-01).

Co che (dung tung buoc draft):
  dist = khoang cach toi target (dau tick)
  vAllow = sqrt(2 * ABRAKE * dist); vWantEff = min(vWant, vAllow)
  tang toc: vCurr += (vTop - vCurr) * (1 - exp(-dt/TAU_ACC)), roi clip min(vCurr, vWantEff)
  giam toc: vCurr += (vWantEff - vCurr) * (1 - exp(-dt/TAU_DEC))
  deadband (chi nhanh tang toc, chi effort sprint): |vCurr - vTop| < 5% vTop -> vTop
  hook G-L8-4b: ghi vCurr SAU ramp, TRUOC displacement, o tick dau tien dist < 1.0
  displacement = min(vCurr*dt, dist); sau do vCurr = displacement that / dt (buoc 4 §4.2)
  prevDist doc A (literal): luu dist DAU tick vao cuoi tick.
  prevDist doc B (tinh lai sau displacement): luu dist SAU displacement vao cuoi tick.

Hang so: vTop = 8.07, TAU_ACC = 1.35, TAU_DEC = 0.25, ABRAKE = 4.0, dt = 1/30.
"""
import math

VTOP = 8.07
TAU_ACC = 1.35
TAU_DEC = 0.25
ABRAKE = 4.0
DT = 1 / 30
VWANT = {"walk": 2.0, "jog": 4.5, "sprint": 8.07}


def simulate(approach, effort, v0, prev_mode="A"):
    """Tra ve (gia tri ghi, dist luc ghi, vAllow luc ghi, lag) hoac None neu hook ko kich hoat."""
    vWant = VWANT[effort]
    vCurr = v0
    dist = float(approach)
    prevDist = dist  # init = dist o tick dau cua run (draft §9.1)
    for _ in range(20000):
        dist_start = dist
        vAllow = math.sqrt(2 * ABRAKE * dist_start) if dist_start > 0 else 0.0
        vWantEff = min(vWant, vAllow)
        # --- ramp (buoc 3 §4.2) ---
        if vWantEff > vCurr:
            vCurr += (VTOP - vCurr) * (1 - math.exp(-DT / TAU_ACC))
            if effort == "sprint" and abs(vCurr - VTOP) < 0.05 * VTOP:
                vCurr = VTOP
            vCurr = min(vCurr, vWantEff)
        elif vWantEff < vCurr:
            vCurr += (vWantEff - vCurr) * (1 - math.exp(-DT / TAU_DEC))
        # --- hook: sau ramp, truoc displacement ---
        if prevDist >= 1.0 and dist_start < 1.0:
            return vCurr, dist_start, vAllow, vCurr - vAllow
        # --- displacement + buoc 4: vCurr = displacement that / dt ---
        disp = min(vCurr * DT, dist_start)
        dist = dist_start - disp
        if disp > 0:
            vCurr = disp / DT
        # --- cap nhat prevDist cuoi tick ---
        if prev_mode == "A":
            prevDist = dist_start  # dist DAU tick (bien dist §4.2 buoc 2)
        else:  # doc B: tinh lai sau displacement
            prevDist = dist
        if dist <= 1e-12:
            return None
    return None
```

(Phần `main()` in bảng §2.1–§2.6 nằm trong file script; output đầy đủ đã trích ở các bảng trên.)

## §3. Đối chiếu code đã làm (trước khi sửa)

| Dòng QC trích | Xác minh trên disk | Kết quả |
|---|---|---|
| `sim.ts:1882` (`decide()` sau movement loop) | Đọc `:1878–1890` | ĐÚNG: `if (this.carrier && tick % 90 === 0) { this.decide(tick); }` ở `:1882`, sau backstop `:1578–1580`, trong cùng `step()` — draft v3 ghi `:1880` (§3) / `:1881` (§4.5) là lệch do drift file; v4 sửa thành `:1882` |
| `sim.ts:1570–1571` (comment backstop) | Đọc `:1555–1585` | ĐÚNG nguyên văn QC3 trích: `// vx,vy are recomputed from the CLAMPED displacement, so the // next tick's lead projection sees the position the player actually reached.` — v4 ghi chú implementer phải cập nhật comment này khi áp cách (a) (§4.5) |
| `sim.ts:1578–1580` (backstop + vx tính lại) | Đọc `:1570–1585` | ĐÚNG: `p.x = clampedX; p.vx = (p.x−preX) × 30` — vị trí lưu `preVx/preVy` trước dòng `p.x = clampedX` là khả thi (đã xác minh ở FIX-QC-L8-2.md §3, không đổi ở v4) |
| `pass.ts:249–257` (hướng lead từ rvx/rvy) | Đã xác minh ở FIX-QC-L8-2.md §3 | Không đổi ở v4 — M3-02 chỉ thêm điều kiện cùng-tick vào test, không đổi cơ chế |

## §4. File thay đổi trong vòng sửa này (chỉ trong cycle dir L8 — KHÔNG sửa engine, BASELINE, QC-1, QC-2, QC-3, FIX-QC-L8-1, FIX-QC-L8-2)

| File | Thay đổi | md5 sau sửa |
|---|---|---|
| `DRAFT-L8.md` | Viết lại v4 (changelog v3→v4 đầu file + §1, §3, §4.1, §4.2 bước 2, §4.5, §5, §6, §8, §9.1, §9.3, §11; 431 dòng) | `f444f4d942e963e64aa6c6826f223b4f` |
| `FIX-QC-L8-3.md` | File này — mapping + bằng chứng tính/mô phỏng lại (213 dòng) | — (md5 của file này ghi trong báo cáo bàn giao cho parent, không tự ghi trong file để tránh tự tham chiếu) |
| `sim-g-l8-4b-v4.py` | Script mô phỏng trung thực §4.2 (mới — bằng chứng cho C-3-01/M3-01/R3-01/R3-03/R3-05) | `b8e2b1e14133d061ba21f03fef63edd8` |

Không sửa: `BASELINE-L8.md`, `QC-DRAFT-L8-1.md`, `QC-DRAFT-L8-2.md`, `QC-DRAFT-L8-3.md` (`240d93bb1e49a72de35b4085057c27da`), `FIX-QC-L8-1.md`, `FIX-QC-L8-2.md`, code engine, script đo baseline.

## §5. Finding nào chưa áp được — KHÔNG CÓ

8/8 findings đã áp trong draft v4 (1 Chặn + 2 Cần sửa + 5 Khuyến nghị + 1 ghi chú nhỏ QC3). Không finding nào bỏ lại với lý do. Hai điểm ghi nhận thêm (không phải finding chưa sửa — đã xử lý trong draft v4):

1. **Đuôi sprint đang chạy tiếp cận ngắn (2–3 m) ghi 4,59–5,41, ngoài band mới [2,0, 4,2]** — đây là số mới do mô phỏng vòng này phát hiện (QC3 không nêu hai ca này). Không nới band thêm để bao đuôi này (band sẽ mất khả năng phân biệt); draft v4 xử lý bằng diagnostic tách riêng đuôi trong A/B + quy tắc "không dùng một ca đuôi để kết luận fail median" (§9.1).
2. **Lệch R3-01 ở dist 2 m là 0,38, không phải 0,37 như QC3 ghi** — chỉ là làm tròn từ số chưa làm tròn (5,1136 − 4,7363 = 0,3773); draft v4 ghi "~0,38". Không ảnh hưởng kết luận (lệch tối đa vẫn ~1,3 m/s ở dist 1 m).

Các mục còn mở là câu hỏi cho QC vòng 4 / implement / A/B (không phải finding chưa sửa): QC vòng 4 kiểm hẹp 3 mục + 5 khuyến nghị này; implement theo §14 draft; T-L8-00 fail-check trước implement.

---
*Fix report v3→v4, 2026-11-07. Draft v4 chờ QC vòng 4 hẹp C-3-01 + M3-01 + M3-02 + R3-01→05 trước khi implement. Không tuyên bố Done/green_bug_free.*
