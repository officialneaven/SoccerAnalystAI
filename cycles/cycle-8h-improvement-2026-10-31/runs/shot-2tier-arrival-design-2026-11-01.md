# Sút 2 tầng — design đo arrival-resolved v2 (chuẩn bị, CHƯA chạy, CHƯA đổi số)

- Trạng thái: ☐ Not done (design đo xong; chưa chạy script v2, chưa LAP-10X, chưa QC độc lập, không ghi green_bug_free).
- Trụ: ENGINE + SỐ LIỆU duy nhất. Chỉ đo + chuẩn bị, không sửa `src/` hay `test/`, không đổi số engine, không áp dụng quyết calibration nào khi chưa có duyệt riêng của ba.
- Cơ sở: `engine/SHOT-TWO-TIER.md` (Stage H, 2026-10-31) đối chiếu với code hiện tại (chỉ đọc, `src/sim.ts` + `src/gk.ts`, mtime sim.ts vẫn 2026-10-31 06:15 UTC — trước đợt 8h, không bị sửa trong đêm).

## 1. Map 2 tầng vào code hiện tại (đã verify bằng đọc code, không sửa)

### Tầng 1 — Accuracy, tại thời điểm sút (`decide()`, sim.ts)

| Loại | Kick-time roll (sim.ts) | Ghi chú |
|---|---|---|
| Box | ~1461–1525: `pOnTarget = clamp(q × 0.75 × fin × energy × chain × relStrength × (1 − turnPen), 0.20, 0.85)`, `fin = 0.5 + finishing/20 × 0.5`; xG ghi `q × 0.045` (đã rescale 0.22 → 0.045 ở Stage H) | Chỉ accuracy được roll ở đây; GK KHÔNG còn trong roll này (tránh double-count) |
| Long | ~1532–1570: cùng pattern, `longFin` từ `long_shots`, clamp [0.15, 0.70]; xG ghi `q × 0.10` | Điều kiện: khoảng cách 16–30m, roll 2% |
| Free kick | ~2594–2665: `pOnTarget = clamp((0.30 + longSkill × 0.40) × (1 − pressure × 0.3), 0.20, 0.70)`; xG ghi `q × 0.10` | Launch flight thật (không instant), xem §2 về tường |
| Header (corner) | ~2762–2792: `pOnTargetHeader = clamp(0.30 + head × 0.45, 0.30, 0.80)`, `head = (heading + jumping_reach)/40`; xG ghi `q × 0.22` | Instant-style: GK contest ngay tại kick time, không flight |
| Penalty | ~2437–2445 + `resolvePenaltyFlight`: taker-only, KHÔNG qua `gkSaveProb` | Nhánh riêng, LOẠI khỏi bảng 2 tầng (báo riêng) |

`q = shotQualityEst(distance, angle, pressure)` (sim.ts ~162) là quality index, KHÔNG phải Opta xG — cấm ghi nhãn Opta.

### Tầng 2 — Conversion, tại arrival (`resolveShotFlight`, sim.ts ~2210–2360)

Thứ tự đúng cho flight shots (box / long / FK): **off-target → về goal kick, không tới GK** (~2236–2256) → **block** (defender < 2.5m từ target, roll `0.30 + (tackling+marking)/40 × 0.50`, [0.30, 0.80], chỉ nearest defender, 1 attempt; block thành công: 40% corner, còn lại loose ball) (~2282–2315) → **GK contest** (`gkSaveProb` trong gk.ts: base 0.83, −0.18/m vượt reach, +handling nudge, [0.05, 0.90]) (~2302–2320) → **catch/parry** (`gkCatchProb = 0.35 + handling/20 × 0.55`; caught giữ bóng; parried: loose ball, hoặc 25% behind → corner; near-post/stretch: 30% deflect → corner) (~2330–2360).

Header corner: **KHÔNG qua block check, KHÔNG qua flight** — GK contest inline tại kick time (sim.ts ~2773–2792), parry header → `changePossession("corner cleared")`, không loose ball như parry open-play. Đây là gap đã document, không phải bug mới.

## 2. Ba điểm SHOT-TWO-TIER.md đã LỆCH với code hiện tại (v2 phải đo theo code, không theo doc cũ)

1. **FK KHÔNG còn "instant-style, no wall" (doc cũ sai).** Code hiện tại: tường thật — tối đa 3 đối thủ gần nhất (trừ GK) xếp ở 9.15m trên đường spot→goal-centre, cách nhau 1m (sim.ts ~2605–2630); flight FK kiểm tra tường trong bay (`fkWallChecked`, sim.ts ~2063) rồi mới tới `resolveShotFlight` chung với box/long (block + GK contest đủ). Doc ghi "no wall, no GK set — GK contests from wherever they stood" là mô tả regime cũ; v2 ghi FK là flight shot đầy đủ, và đo riêng tỉ lệ FK bị tường chặn (nếu emit có — kiểm tra trước khi chạy, xem §4).
2. **"Box on-target ~0.27 implied" là số regime cũ, KHÔNG trích làm baseline hiện tại.** V2 đo realized on-target trực tiếp theo loại (arrival-resolved, §3) rồi mới kết luận accuracy có thấp hay không.
3. **Comment đầu `gk.ts` ("on-target ~50%, save rate ~87%") lệch baseline 10 seed giờ 3** (on-target thật 88/245 = 35.9%, save rate khóa 80.7%). V2 đo lại cả hai trực tiếp; không trích comment gk.ts làm số.

## 3. Spec đo v2 (script mới, 1 pass tuần tự, cùng 10 seed 42,1–9 + fixture MU–Arsenal để so được với baseline giờ 3)

### 3.1 Phân loại event (arrival-resolved, không dùng proxy kick-time)

- Loại sút từ `shot` event detail: prefix `free kick` → FK; prefix `header` → header; chứa `long` → long; còn lại → box. Penalty: nhánh `resolvePenaltyFlight` riêng — **kiểm tra trước khi chạy xem nhánh này emit event type nào** (`shot` hay chỉ `penalty`/`goal`), để classifier không double-count penalty vào box.
- Flight shots (box/long/FK), mỗi shot đúng 1 `shot` event tại arrival:
  - off-target = detail chứa `onTarget=false` VÀ không có `saveProb=` VÀ không có `blocked by`.
  - blocked = detail chứa `blocked by` (kèm `block` event riêng; block chỉ xảy ra với on-target arrival — off-target return trước block check).
  - GK-contest = detail chứa `saveProb=` và không blocked. Trong đó: goal = `outcomeFlag=success`; saved = `outcomeFlag=failed`.
  - P(onTarget) = (blocked + GK-contest) / n; P(block | onTarget) = blocked / (blocked + GK-contest); P(save | unblocked onTarget) = saved / GK-contest; P(goal) = goals / n.
- Header (instant): on-target = detail `onTarget=true`; saveProb có mặt ⟺ on-target; block = BLANK-by-construction (không có block check — ghi rõ, không ghi 0 như số đo); goal/saved từ `outcomeFlag`.
- Catch/parry: đếm từ `save` events theo sau, phân loại bằng detail chính xác: `caught ` / `parried behind` / `parried ` (lưu ý: parry header có detail `parried header …` — đếm vào parry, nhưng báo riêng header vs open-play) / `deflected to corner`. Mọi `save` event không match 4 mẫu → bucket UNMATCHED, báo số, không ép vào loại nào. (Bài học giờ 3: đếm saveKind bằng prefix đã fail cho header/penalty — v2 không lặp lại.)

### 3.2 Bảng v2 phải ra (mỗi loại: box / long / header / FK; penalty báo riêng 1 dòng)

Mỗi loại: n, mean pOnTarget (kick-time roll, parse từ detail) vs realized P(onTarget) — tách tầng 1 khỏi tầng 2; mean saveProb (arrival expectation, parse từ detail, chỉ GK-contest) vs realized P(save | unblocked onTarget); P(block | onTarget); mean recorded xG vs realized P(goal); tích implied P(not blocked) × P(onTarget) × (1 − saveProb trung bình) vs realized P(goal). So sánh với SHOT-TWO-TIER.md regime cũ (box n=231, mean xG 0.159 pre-rescale, rate 0.030) CHỈ để ghi diễn biến regime, không để kết luận drift khi n khác.

### 3.3 Quy tắc diễn giải (khóa trước khi chạy)

- Long/header/FK n nhỏ (regime cũ: 44/17/65) → báo n kèm mọi tỉ lệ; KHÔNG rescale xG, KHÔNG chỉnh accuracy/save chỉ từ v2 một mình.
- xG là recording: rescale (nếu ba duyệt sau này) không đổi behaviour; mọi thay đổi behaviour (accuracy roll, save base, block radius) là quyết calibration riêng, chờ duyệt như 4 quyết giờ 3.
- Thiếu field = BLANK: FK wall-block (nếu không có emit riêng) là BLANK, không suy từ block event chung; header block là BLANK-by-construction, không phải 0.

## 4. Việc còn mở sau design này

1. Viết script v2 theo §3 (chưa viết trong giờ này — giờ này chỉ design + map code), chạy 1 pass tuần tự 10 seed, đối chiếu subset với baseline giờ 3 (tổng sút 245, on-target 88, blocked 22, save events 71, bàn 17).
2. Kiểm tra trước khi chạy: (a) event type nhánh penalty emit; (b) FK có emit riêng khi tường chặn không; (c) save event của header-parry vs open-parry có tách được bằng detail không (code cho thấy có: `parried header` vs `parried `).
3. Foul/card (xem checkpoint giờ 4): realization thẻ 19.7% vs nominal 28% + buildup-stop 0/54 — đưa vào calibration thẻ, không chỉnh trong đêm.
4. 4 quyết giờ 3 vẫn chờ ba duyệt riêng; design này không thêm quyết mới, chỉ thêm câu hỏi đo cho vòng sút 2 tầng.
