# Re-QC vòng 2 — Nháp AMEND-E (L6: việt vị deterministic + chạy chỗ né việt vị)

- **Nháp:** `cycles/cycle-l6-offside-2026-11-06/design-offball-runs-AMEND-E-DRAFT.md` (407 dòng, trạng thái "Đã sửa theo re-QC vòng 1, chờ re-QC vòng 2")
- **QC-1:** `qc-amend-E-1.md` (FAIL — B1, B2 + N1–N8)
- **Người QC:** subagent QC độc lập (verify-only — không sửa nháp, không sửa code, không chạy sim production)
- **Ngày:** 2026-11-06 ~22:40 (+07)
- **Verdict: FAIL — 1 blocking (B1) + 3 non-blocking (N1–N3)**

## Phạm vi + phương pháp

Phạm vi theo đề xuất của fixer: B1 (chuyển đổi ×4 + quy tắc suy ra lại từ D1); B2 (vị trí `currentRun` + pseudocode §3.3); N2 (local `returnLeg` + T4); N4 (T1 counter-based); N6 (định nghĩa counter); soát nhanh N1, N3, N5, N7, N8; nhất quán toàn nháp.

Phương pháp: tính lại từ nguồn, không tin lời nháp hay lời fixer. Đã đọc toàn bộ nháp (407 dòng), QC-1, `DIAG-L5b.md` (Q3), `design-offball-runs-AMEND-D-DRAFT.md` (§2.6), code thật (`engine/src/sim.ts`, `engine/src/offball.ts`, `engine/test/offball-runs.test.ts`, `engine/test/offside-line.test.ts`, `engine/test/defending.test.ts`), và chạy lại `compute-delay.py` trên `diag-l5b-raw.json` (kết quả khớp từng chữ số với nháp — xem §B1/N1 dưới đây). Engine live không đụng: md5 sau vòng QC vẫn đúng L5b (`sim.ts 608abfe549…`, `pass.ts a3c5439d…`, `offball.ts e7eae349…`, `throwin.ts 3bf96fbb…`).

---

## B1 (CHẶN) — T4 ca 2 (§2.6): assert "`runKind` null ngay sau receipt" lệch một tick — test viết theo đúng chữ sẽ FAIL trên code đúng

**Vị trí:** §2.6, test T4, ca 2: *"assert `runKind` null ngay sau receipt (khi thành carrier)"*.

**Chuỗi code thật (đã đối chiếu):**

1. Thứ tự trong `step(tick)` (`sim.ts`): `assignEffort()` → movement loop (~1115–1500) → `advanceFlight` (~1541) → `decide()` (~1771, tick % 90). Receipt xảy ra trong `advanceFlight`, **SAU** movement loop trong cùng một tick.
2. Chỉ có hai chỗ gán `runKind = null` trong toàn bộ `sim.ts` (grep `runKind =`): dòng ~551 (trong `currentRun`, điểm invalidate) và dòng ~1138 (movement loop: `if (p === this.carrier) { p.runKind = null; continue; }`).
3. Với ca receipt: ở tick receipt T, movement loop chạy TRƯỚC khi receipt xảy ra — lúc đó P chưa phải carrier nên run của P không bị null; `advanceFlight` set `carrier = P` (receipt, `sim.ts ~2621`); `currentRun` **không bao giờ được gọi cho carrier** (movement loop `continue` ở ~1138). Không có code nào trong `step(T)` sau `advanceFlight` null `runKind` của P.
4. `runKind` của P chỉ thành null ở **movement loop của tick T+1** (`sim.ts ~1138`).

**Hệ quả:** ngay sau `step(receiptTick)`, `runKind` vẫn là giá trị m1 cũ (stale); chỉ sau `step(receiptTick+1)` mới là null. Test T4 dùng pattern tick-stepping đã có sẵn (`offball-runs.test.ts ~242`: `const sim: any = new Sim(...); sim.step(tick)` từng tick, quan sát `sim.players[i].runKind`) — implementer phát hiện receipt sau `step(T)` và kiểm tra `runKind` ngay trong cùng vòng lặp sẽ thấy m1 → **test FAIL trên code đúng**. Ngược lại, nếu implementer tự nhận ra thứ tự movement-loop và dời kiểm tra sang tick sau, test mới pass — tức là spec đang bắt implementer tự sửa lỗi của spec.

**Nguy hiểm kèm theo:** nếu implementer tin spec và "sửa" cho test xanh bằng cách null `runKind` ngay trong handler receipt, đó là một thay đổi engine KHÔNG có trong thiết kế (đổi semantics trạng thái run của carrier) — sai hướng sửa.

**Ghi chú về §2.4:** câu *"carrier thì run bị invalidate trước khi `currentRun` được gọi (`p.runCarrier !== carrier` → `runKind = null`, `sim.ts ~550`; movement loop cũng null run của carrier)"* gộp hai cơ chế mà không phân biệt ca nào dùng cơ chế nào. Với ca receipt, cơ chế đúng là **movement loop ~1138 ở tick T+1**, không phải ~550 (currentRun không được gọi cho carrier). Kết luận của §2.4 ("một run đã nhận bóng không bao giờ tới được điểm đánh giá hết cap") vẫn đúng, nhưng trích dẫn cơ chế cần sửa cho chính xác — nếu không, implementer đọc §2.4 sẽ tưởng ~550 là điểm null run sau receipt.

**Sửa yêu cầu (1–2 câu):** trong T4 ca 2, thay *"assert `runKind` null ngay sau receipt"* bằng *"assert `runKind` null tại tick đầu tiên sau receipt (sau `step(receiptTick+1)` — movement loop của tick đó null run của carrier, `sim.ts ~1138`); kiểm tra sau `step(receiptTick)` sẽ thấy giá trị m1 cũ và là sai"*. Đồng thời sửa câu trích dẫn ở §2.4 để ghi rõ cơ chế null run sau receipt là movement loop tick sau, không phải ~550.

**Lưu ý — phần còn lại của ca 2 là ĐÚNG, không nằm trong B1 này:** luận cứ phân biệt "set local tại ~550 sẽ ép lateral sau receipt" đã kiểm chứng lại là đúng cho biến local (khác với phân tích nháp của QC vòng này lúc đầu): khi P thành non-carrier trở lại, `currentRun(P)` đầu tiên sẽ thấy `runKind === null` → điểm ~550 nổ → local `returnLeg` set sai → issue lateral. Nên ca 2 vẫn phân biệt được implementation đúng/sai — chỉ có assert thời điểm là sai. Và luận cứ "set + consume trong cùng invocation" của biến local cũng đúng (live-run check ~556 `return` sớm khi run còn sống — đã đọc code thật `sim.ts:546–560`).

---

## N1 (không chặn) — T4 ca 2 (§2.6): nửa sau thiếu điều kiện hình học

**Vị trí:** §2.6, T4 ca 2: *"khi cầu thủ này lại thành non-carrier và được issue run mới, gating bình thường (không bị ép lateral)"*.

**Vấn đề:** không ghi hình học lúc re-issue. Nếu re-issue xảy ra khi `d ≤ DELAY_M`, gating bình thường **chính là** lateral (delay, §3.3) — assert "không bị ép lateral" sẽ sai ngay cả trên code đúng. Ca 1 của cùng T4 đã ghi đúng mẫu cần theo: *"gating bình thường trở lại (goalward được phát nếu d > DELAY_M)"*.

**Sửa yêu cầu:** thêm điều kiện hình học cho nửa sau ca 2 — re-issue kiểm chứng ở `d > DELAY_M` (runner đủ xa vạch để gate bình thường phải cho goalward); nếu muốn kiểm chứng cả vùng delay thì ghi rõ kỳ vọng lateral ở đó là lateral do delay, không phải return leg (phân biệt bằng `returnLegCount` không tăng hoặc bằng hướng issue).

## N2 (không chặn) — T1(c) (§4): hai cách dựng scenario, không ghi cách nào làm chủ

**Vị trí:** §4, T1(c): *"scenario scan theo mẫu `firstMatchWith` … trên mỗi seed trong [42,1,2,3,7] (5400s), tìm tick đầu tiên …"* rồi ngay sau đó *"Scenario (c) dựng bằng cách đặt trực tiếp vị trí target + secondLast vào sim (không chờ RNG rơi vào tình huống)"*.

**Vấn đề:** đây là hai phương pháp dựng khác nhau, không ghi phương pháp nào làm chủ.

- **Scan:** đủ và đã chứng minh được. Pattern `firstMatchWith` có thật trong `offside-line.test.ts` (quét seeds [42,1,2,3,7], 5400s). Các assert kiểm được: `free_kick` + `possession_change` cùng tick với cờ — đã đối chiếu code: `takeIndirectFreeKick` gọi `startRestart(tick, "indirect_fk", "free_kick", …)` (`sim.ts:3316`), và `startRestart` emit cả hai event cùng tick (`sim.ts ~3633–3634`: `emit(tick, eventType…)` rồi `emit(tick, "possession_change", …)`). "Pass không launch (flight không được tạo)" cũng quan sát được bằng pattern tick-stepping đã có (`sim.flight === null` sau tick decide việt vị — `decide()` `return` ngay sau `takeIndirectFreeKick`, `sim.ts ~2134`, trước `launchFlight`).
- **Đặt trực tiếp:** khả thi về mặt kỹ thuật qua pattern `sim: any` + `sim.step(tick)` (test hiện có đã dùng), nhưng cần chi tiết chưa ghi: step tới tick 89, đặt vị trí với biên ≥ 1m (movement loop của tick 90 dịch chuyển tối đa một bước ~0,39m trước khi `decide(90)` chạy), rồi `step(90)`. Không ghi các chi tiết này thì implementer tự mò — và "không dựa vào seed may mắn" là lý do chính đáng nhưng không đủ để thay scan khi scan đã đủ.

**Sửa yêu cầu:** chọn scan làm phương pháp làm chủ cho (c); hoặc bỏ câu đặt-trực-tiếp, hoặc ghi đầy đủ cách dựng đặt-trực-tiếp (tick-stepping + biên ≥ 1m + `step(90)`) như một phương pháp thay thế. Đồng thời ghi rõ observable cho "flight không được tạo" (`sim.flight === null` sau tick decide việt vị).

## N3 (không chặn) — Quy tắc suy ra lại từ D1 (§2.7): largest-remainder + tối thiểu 1 có thể vượt 13 trong trường hợp lệch cực đoan

**Vị trí:** §2.7, đoạn quy tắc suy ra lại: *"Nếu tổng vượt 13, các cổng được co lại theo tỉ lệ (nhân tất cả với 13/tổng, làm tròn largest-remainder, tối thiểu 1)"*.

**Vấn đề:** largest-remainder phân bổ đúng tổng 13, nhưng ép tối thiểu 1 sau đó có thể đẩy tổng vượt 13 trở lại trong trường hợp lệch cực đoan. Ví dụ tính tay: cổng thô (0,4, 0,4, 0,4, 0,4, 12) tổng 13,6 → scale 13/13,6 ≈ 0,956 → (0,38, 0,38, 0,38, 0,38, 11,47) → largest-remainder cho tổng 13 → (1, 0, 0, 0, 12) → ép tối thiểu 1 → (1, 1, 1, 1, 12) tổng 16 > 13. Trường hợp này đòi D1 lệch tới mức 4/5 lớp gần như bằng 0 (tức là situations gần như đã triệt tiêu — vòng đang ở trạng thái rất tốt, và nháp đã bắt implementer báo ngay khi cổng suy ra lại lệch khỏi tạm), nên không chặn triển khai. Nhưng quy tắc như viết ra là mâu thuẫn nội tại ở biên.

**Sửa yêu cầu:** một câu — khi tối thiểu 1 đẩy tổng vượt 13 thì D2 ≤ 13 thắng (giảm cổng lớn nhất xuống để tổng đúng 13), hoặc ghi rõ "tối thiểu 1 chỉ áp khi tổng sau ép vẫn ≤ 13".

---

## Đã kiểm chứng ĐÚNG (không finding)

### B1 (QC-1) — chuyển đổi ×4 + quy tắc suy ra lại: ĐÚNG

- Nguồn: `DIAG-L5b.md` dòng 102: *"L5b 48 cờ: JOINT_NEITHER 21, RETREAT_SLOW 18, LINE_DROP 5, JOINT_BOTH 3, ALREADY_BEYOND 1"*. Chuyển đổi cờ/0,25: 21→**84**, 18→**72**, 5→**20**, 3→**12**, 1→**4**, tổng **192** — tính lại khớp (python: 21/0,25 = 84,0; 18/0,25 = 72,0; 5/0,25 = 20,0; 3/0,25 = 12,0; 1/0,25 = 4,0; 48/0,25 = 192,0).
- Cổng mới JN ≤ 3, RS ≤ 5, LD ≤ 2, JB ≤ 2, AB ≤ 1 — tổng **13 = D2 (§5.3)** — đồng bộ ở cả 4 chỗ: §2.7 (bảng dòng 205–210 + hàng cổng 220–223), §3.7 (LD ≤ 2, dòng 293), §5.2 (bảng tổng hợp, dòng 329+), Phụ lục A.
- Tỉ lệ f: 3/84 ≈ 0,036; 5/72 ≈ 0,069; 2/20 = 0,10; 2/12 ≈ 0,167; 1/4 = 0,25 — khớp bảng §2.7.
- Quy tắc suy ra lại tự nhất quán trong miền kỳ vọng: D1 = baseline ×4 → cổng (3,5,2,2,1) tổng đúng 13 (tính lại bằng python); D1 bằng một nửa baseline → (1,2,1,1,1) tổng 6, không cần co. D1 §1.4 đã bổ sung đo phân rã theo lớp bằng classifier v2 (cùng classifier DIAG-L5b) — kiểm tra có.
- Ghi chú RS rủi ro nhất: 14/18 cờ có lead flight vượt vạch → 14×4 = **56/72** tình huống có cơ chế rõ; 4 cờ còn lại → 4×4 = **16** tình huống không có cơ chế trực tiếp — khớp `DIAG-L5b.md` dòng 105 (*"lead của flight TRƯỚC ĐÓ vượt vạch 14/18 (onside 4, no-join 0)"*).
- Ghi chú trùng số: AMEND-D §2.6 đúng là JN ≤ 3, RS ≤ 5 **theo đơn vị cờ** (dòng 242–243: *"PROVISIONAL — từ 21"* / *"từ 18"*), còn cổng L6 theo đơn vị tình huống (100%) — trùng số, khác đơn vị, chặt hơn 4× về kỳ vọng. Ghi chú đúng.

### B2 (QC-1) — vị trí áp `spaceAwareFlank`: ĐÚNG

- §2.5 và §3.5 đều ghi `currentRun`, nhánh Attack (~631–640), sau `attackRunGate`, trước `issue()` — đối chiếu code thật: gate được gọi trong `currentRun` (~631: `const gate = attackRunGate(…)`), tiêu thụ bởi `issue()` ngay sau; movement loop (~1185) chỉ có `const run = this.currentRun(p, ax, ay)` — không có đối tượng gate. Pseudocode §3.3 đã sửa đúng (gate trả `dirY` của nó, caller thay bằng `spaceAwareFlank`).
- Quét toàn nháp: "movement loop ~1185" chỉ còn trong changelog (dòng 15, trích lỗi cũ) và trong hai dòng §2.5/§3.5 dưới dạng câu giải thích đúng (*"movement loop ~1185 không có đối tượng gate nên không áp ở đó"*), cộng hai câu về thứ tự step (§0 dòng 64) và drift trong flight (§2.3 dòng 153) — không còn dòng nào chỉ sai vị trí.

### N2 (QC-1) — local `returnLeg` + T4: ĐÚNG, trừ B1/N1 trên đây

- Set + consume trong cùng invocation: live-run check `sim.ts ~556` `return` sớm khi run còn sống (`if (p.runKind !== null && dist(…) < p.runCapM) return {…}` — đã đọc code thật dòng 546–560); điểm set ngay sau đó, trước khối M2 (~581) và nhánh Attack (~631) — biến local nằm trong scope cả hai. Điều kiện set (`runKind !== null` + `dist ≥ capM` + kind m1 + `teamRole === "Attack"` + `runDirX × attackDir > 0`) khớp cấu trúc code.
- `teamRole === "Attack"` là cần thiết, không thừa: `m1Direction` cho Progress trả `norm(dir, flank)` (`offball.ts:92–95`) nên `runDirX = dir/√2 > 0` — kiểm tra hướng đơn thuần sẽ set flag sai cho runner Progress. `attackDir` có export (`offball.ts:27`).
- Không thêm field bền vững: `runStartTick` chỉ còn trong changelog (dòng 17) + §0 (dòng 67) + §2.4 (dòng 163) — cả ba đều ở ngữ cảnh "đã bỏ / không dùng"; `runReturnLeg` chỉ còn trong changelog (dòng 17).
- Không lặp vô hạn: return leg lateral có `runDirX = 0` → `0 > 0` sai → không set `returnLeg` mới — kiểm chứng đúng.
- T4 ca 1 không có vấn đề thời điểm: run hết cap được phát hiện trong cùng tick của movement loop, lateral issue ngay trong cùng invocation đó.

### N4 (QC-1) — T1 counter-based: ĐÚNG, trừ N2 trên đây

- (a) Grep tĩnh khả thi: chỉ có MỘT điểm emit offside (`sim.ts:2125`), điều kiện tại `sim.ts:2124` — grep `rng.chance` trong điều kiện đó là kiểm chứng xác định.
- (b) Identity counter đúng theo cấu trúc: counter tăng bên trong khối if ngay trước emit → trên build đã bỏ RNG, situations == flags theo cấu trúc. (b) một mình không phân biệt được "quên bỏ RNG" (counter vẫn bằng flags khi RNG còn) — nhưng (a) bắt đúng trường hợp đó; bốn kiểm chứng bổ sung cho nhau, không trùng lặp vô ích.
- (c) Scenario scan khả thi (xem N2 — các assert kiểm được từ code thật; `firstMatchWith` có thật trong `offside-line.test.ts`).
- (d) Scratch GIỮ RNG khả thi: so sánh situations vs flags TRÊN CÙNG build scratch (không phải paired-seed qua hai build), nên stream RNG dịch không ảnh hưởng. Tỉ lệ kỳ vọng ≈ 0,25 ± 0,1: với ~192 situations/3 seed, sai số chuẩn ≈ √(0,25×0,75/192) ≈ 0,031 — dải ±0,1 là hơn 3 sigma, vừa đủ chặt để bắt counter đếm sai (đếm cờ thay vì situations sẽ cho tỉ lệ 1,0).

### N6 (QC-1) — định nghĩa counter: ĐÚNG

- §1.2 + §1.3 nhất quán: counter tăng bên trong khối if của cờ, ngay trước emit (zone ∧ line ∧ !exempt); không đếm riêng điều kiện hình học (sẽ đếm thừa restart delivery — đúng, vì `takeIndirectFreeKick` và các restart khác đều đi qua `startRestart`, và exemption `offsideExemptDelivery` tồn tại đúng để loại các đường chuyền đó).
- Hai vị trí đặt counter không mâu thuẫn: production (bỏ RNG — trong khối if trước emit) vs build chẩn đoán D2 (scratch GIỮ RNG — đặt trước liên từ RNG để đếm situations). Đây là hai build khác nhau, nháp phân biệt rõ (§1.2). Không có RNG draw nào thêm trong cả hai vị trí nên stream không bị nhiễu.

### N1 (QC-1) — 14 cờ |d| ≥ 1,5m: ĐÚNG

- Chạy lại `compute-delay.py` trên `diag-l5b-raw.json`: flags total 48; flag d median **−0,134**; |d| < 0,55m: **33/48**; |d| < 1,0m: 33/48; |d| < 1,5m: **34/48** → |d| ≥ 1,5m = **14**; 1 cờ nằm trong [1,0m, 1,5m). 33 + 14 + 1 = 48 ✓. Nhãn "lớp retreat sâu" đã bỏ ở §3.1 và §3.8; §3.1 ghi đúng "14 cờ sâu ≥ 1,5m (tới −11,8m); 1 cờ còn lại nằm giữa 0,55–1,5m" (thực tế 1 cờ đó nằm trong [1,0, 1,5) — vẫn trong khoảng 0,55–1,5m đã ghi, không sai).

### N3 (QC-1) — §2.3 non-target trong flight: ĐÚNG

- Đã đối chiếu code: movement loop chỉ gọi `currentRun` khi `this.carrier` tồn tại và cùng phía (`sim.ts ~1180–1185`); trong flight `carrier = null` → không gọi → `tx = ax, ty = ay` (khởi tạo) → drift về anchor; chỉ trạng thái run đóng băng (không có code nào trong nhánh flight đụng `runKind/runDirX/runDirY/runCapM` của non-carrier — grep `runKind =` toàn file chỉ có 3 chỗ: ~551, ~575 `issue()`, ~1138 carrier-null).

### N5 (QC-1) — metric LATERAL + ca T2 phân biệt: ĐÚNG

- Tính lại ca §2.6: A ở (px+9, py+1) → lateral 1m, Euclidean √(81+1) ≈ 9,06m; B ở (px+1, py−8) → lateral 8m, Euclidean √(1+64) ≈ 8,06m. Cả hai đều trong dải dọc |ox − px| ≤ 10m. Lateral chọn phía B (8m > 1m) → flank −1 ✓; Euclidean chọn phía A (9,06m > 8,06m) → flank +1 ✓. Ca phân biệt đúng như nháp ghi.

### N7 (QC-1) — §0 phân biệt cửa sổ: ĐÚNG

- §0 ghi rõ cửa sổ TRONG-TICK (~0,32m, vạch tụt tối đa một bước chân hậu vệ giữa lúc backstop kẹp và lúc decide xét cờ) khác với lớp LINE_DROP của DIAG-L5b (vạch lùi từ lúc issue tới lúc kick, tới 90 tick). Phân biệt đúng, và DELAY_M không dựa trên số 0,32m (§3.2 ghi rõ).

### N8 (QC-1) — §6 Part 0: ĐÚNG

- §6 ghi rõ: T5 giữ nguyên các ca, đồng thời kiểm chứng cả hai ngưỡng — d = 0,8 phân biệt DELAY_M (1,0m) với M_GATE (0,55m) vì 0,8 nằm giữa hai ngưỡng; d = 0,3 kiểm chứng vùng dưới M_GATE; T7 khóa suy ra. Khớp §3.6 T5 (d = 0,8/1,0 → lateral; 1,5 → goalward cap 0,5; 5 → cap 4,0; 0,3 → lateral; −1 → retreat cap 1) và T7 (`DELAY_M >= M_GATE_M + CROSS_MAX_M`, 0,55 + 0,38 = 0,93 ≤ 1,0).

### Nhất quán toàn nháp: ĐÚNG

- "JN ≤ 2": 0 lần xuất hiện. "15 cờ": chỉ còn trong changelog (dòng 16, trích số cũ sai làm lịch sử). "runStartTick"/"runReturnLeg": chỉ còn trong changelog + câu "đã bỏ" (xem N2). "15 tick": chỉ còn trong §0 (dòng 63) và Phụ lục B (dòng 406) dưới dạng đính chính tóm tắt cũ sai. §2.7/§3.7/§5.2/Phụ lục A đồng bộ (JN ≤ 3, RS ≤ 5, LD ≤ 2, JB ≤ 2, AB ≤ 1, tổng 13 = D2).

### Số liệu nền khác (chạy lại, khớp nháp)

- `compute-delay.py` chạy lại: crossings total **30.658**; margin median 0,110m, p90 0,150m, p99 0,220m, max **0,380m**; margin < 0,32m: 30.626 (99,9%); duringFlight True 1.347; theo nhánh goalward 27.102, Progress 2.344, lateral 262, retreat 115, m2 276, không run 559; role Attack 44 / Progress 4; runKind m1 46 / m2 2 — tất cả khớp §0/§2.1/§3.2 của nháp.

---

## Kết luận

**FAIL — 1 blocking.** B1, B2, N1, N3, N4, N5, N6, N7, N8 của QC-1 đều đã sửa đúng và kiểm chứng được từ nguồn. Chỉ còn **B1 (T4 ca 2 lệch một tick)** là chặn: spec test như viết sẽ fail trên code đúng nếu implementer làm theo đúng chữ, và có thể dẫn implementer đi sửa sai hướng (null `runKind` trong handler receipt). Fixer sửa B1 (ghi rõ kiểm tra sau `step(receiptTick+1)`, trích dẫn movement loop `sim.ts ~1138` thay cho ~550 cho ca receipt) + 3 non-blocking N1–N3 rồi re-QC vòng 3 (tập trung vào các điểm đã sửa).

Nháp **chưa đủ để triển khai**. Không tuyên bố Done/green. Không sửa nháp, không sửa code trong vòng này.
