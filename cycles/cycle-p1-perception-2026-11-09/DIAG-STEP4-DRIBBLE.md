# DIAG-STEP4-DRIBBLE — fail mới ở bước 4: "carrier never dribbles backward"

- Ngày: 2026-11-09. Vòng: P1 Perception, bước 4 (P1-CLK) — **CHƯA commit, DỪNG ở bước 4 theo luật vòng** (fail mới → chẩn đoán, báo parent, không đi tiếp bước 5–7).
- Trạng thái suite bước 4: **172 tests, 169 pass, 3 fail** = 2 d3-gk (đã biết ở baseline) + **1 fail MỚI** dưới đây. Hai fail đã biết khác (foul-fields, goal-kick floor) nay **PASS** sau bước 4.
- Branch: `feat/p1-perception`, HEAD `f11859e` (bước 3). Thay đổi bước 4 chưa commit: `engine/src/sim.ts` (micro-decide, intent read, guard, episodeKey intent branch, event-kick/turnover clearing) + `engine/test/l8-accel-ramp.test.ts` (test intent:* mới, PASS).

## 1. Fail

`engine/test/sim.test.ts:204` — "video-study parity: carrier never dribbles backward" (seed 42, cửa sổ 180 s = 5400 tick):

```
carrier Amad moved backward: 74.45118186067063 -> 71.93207910715749
(tick 2010 -> 2040, d = -2.52 m)
```

Test chỉ xét các cặp snapshot liên tiếp cùng carrier, không có pass/pass_failed/possession_change ở giữa: attackX của carrier không được giảm.

## 2. Cơ chế gây lùi (đo từng tick, seed 42, code bước 4)

| tick | carrier | pos (x,y) | heading | vCurr | run | episode |
|---|---|---|---|---|---|---|
| 1960–1975 | không | (81.8→79.6, 53.7→54.6) | 158° | 4.61 | m1/goalward (stale) | intent |
| 1980–1995 | không | (78.9→76.8, 54.9→55.8) | 158° | 4.9→3.85 | m1/goalward | flight (pass tới Amad) |
| 2000 | có | (76.0, 55.9) | 174° | 4.29 | null | carrier |
| 2010 | có | (74.5, 55.6) | 204° | 5.23 | null | carrier |
| 2020–2040 | có | (73.0→71.9, 54.5→50.4) | 230°→277° | 5.96→6.93 | null | carrier |

- Amad nhận bóng lúc heading ≈ 158°–174° (đang chạy về phía −x/+y: trước đó chạy dưới **intent** — run M1 goalward đã stale vì carrier đổi — rồi chạy tới flight target).
- Sau khi thành carrier, dribble target là (110, 34), hướng −33°, nhưng **turn-cap L8 chỉ xoay ~3°/tick** nên cầu thủ tiếp tục trôi theo heading cũ (lùi theo attackX) trong lúc xoay; vCurr còn TĂNG 4.29 → 7.26 trong lúc xoay.
- Toàn trận 90 phút (code bước 4, seed 42): 11 đoạn lùi, đoạn Amad chỉ là đoạn đầu tiên trong cửa sổ 180 s.

## 3. Code bước 4 KHÔNG di chuyển carrier — bằng chứng

- Carrier bỏ qua movement loop (`if (p === this.carrier) { ...; continue; }`): intent không bao giờ được đọc cho carrier; guard không áp cho carrier; `p.effort = "jog"` của guard-intent nằm sau lệnh `continue` đó.
- `episodeKey` chỉ là debug-only: `episodeKind` chỉ được ghi vào `arrivalRecords` (diagnostic), không có đường nào từ `episodeKind`/`episodeKey` quay lại movement (đã grep toàn bộ `src/*.ts`).
- Scan / micro-decide / `lineShift` chỉ đọc perception/vị trí, không ghi `x/y/vx/vy` của carrier.
- Cái bước 4 làm là **đổi quỹ đạo trận đấu**: non-carrier chạy theo intent trong cửa sổ carrier-null → Amad nhận bóng ở vị trí/heading khác với quỹ đạo bước 3. Hành vi lùi sau reception là của **turn-cap L8 có sẵn**, không phải cơ chế mới.

## 4. Cơ chế đã có sẵn ở baseline v10 — bằng chứng đối chứng

Chạy cùng probe trên worktree baseline `94697f0` (`~/workspace/.worktrees/p1-baseline-94697f0`, full 90 phút):

| seed | backward segments (90 phút) | tệ nhất |
|---|---|---|
| 42 | 11 | −2.58 m (Şeşko, tick 22500) |
| 1 | 18 | −4.48 m |
| 2 | 13 | −4.55 m |

Test chỉ chạy **180 s**; đoạn lùi đầu tiên của baseline seed 42 ở **tick 13800** (ngoài cửa sổ 5400 tick) nên test tình cờ PASS ở baseline. Bước 4 chỉ đẩy một đoạn lùi vào trong cửa sổ 180 s. Kết luận: **test invariant "carrier không bao giờ lùi" chưa từng được turn-cap bảo đảm** — carrier nhận bóng lúc đang chạy ngược hướng luôn có thể trôi lùi qua ranh giới snapshot; test là invariant mong manh theo quỹ đạo (trajectory-fragile), không phải regression cơ chế P1-CLK.

## 5. Lựa chọn cho parent (con không tự quyết)

- (a) **Hiệu chuẩn test** (như tiền lệ T5/pass_failed ở bước 1): nới invariant cho trường hợp reception — ví dụ bỏ qua N tick đầu sau khi thành carrier (turn-cap đang xoay), hoặc cho phép lùi ≤ X m trong Y tick sau reception. Cần parent/ba chốt ngưỡng và lý do.
- (b) **Fix cơ chế (ngoài phạm vi P1)**: snap heading về hướng dribble khi nhận bóng, hoặc dribble target tôn trọng momentum — đây là thay đổi L8 (turn-cap/ramp), cần vòng/design riêng, không làm trong P1.
- (c) **Chấp nhận fail mới như fail đã biết** và đi tiếp bước 5–7 (ghi rõ trong IMPLEMENT-P1.md) — cần parent chốt vì đây là fail suite mới, không phải fail baseline.

## 6. Ghi chú khác (bước 4)

- Intent được đọc thật: 35,2% player-ticks key `intent` trong 60 s probe (9997 trong flight); intentEndCounts 60 s: superseded-by-run 1913, superseded-by-defend 1473, target-reached 378, carrier-change 57, event-kick 70, superseded-by-flight 91, event-turnover 63; guardAdjustCount = 0 (guard chưa từng kích hoạt trong 60 s — intent đã phủ các cửa sổ đứng yên).
- Nhiễu diagnostic đã biết: WBL/WBR key `intent` trong `episodeKey` dù loop không đọc intent của họ (point-based chặn) — theo đúng chữ §3(g) ("nhánh chỉ kích hoạt khi intent tồn tại"); ghi vào IMPLEMENT-P1.md, không tự sửa thiết kế.
- Worktree baseline `~/workspace/.worktrees/p1-baseline-94697f0` giữ lại để đối chứng; parent dọn khi xong.
