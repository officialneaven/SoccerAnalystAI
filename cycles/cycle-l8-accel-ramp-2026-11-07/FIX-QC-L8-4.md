# FIX REPORT — Sửa DRAFT L8 theo QC vòng 4 (QC-DRAFT-L8-4.md, verdict PASS)

- Ngày: 2026-11-07. Vòng sửa: draft v4 → v5 (CHƯA implement engine, CHƯA chạy A/B).
- Draft v4: `DRAFT-L8.md` md5 `f444f4d942e963e64aa6c6826f223b4f`, 431 dòng.
- QC vòng 4: `QC-DRAFT-L8-4.md` md5 `b31ee9c83b10b8e0135224be8f448d95`, 134 dòng, verdict PASS — 0 Chặn / 1 Cần sửa mới (M4-01) / 3 Khuyến nghị mới (R4-01→03) / 1 ghi chú nhỏ. QC4 xác minh 7/8 điểm QC3 đã áp đúng; chỉ M3-01 áp chưa đủ ở nửa target-change/run-gating.
- Phương pháp sửa: đối chiếu lại code engine (`engine/src/sim.ts`, `engine/src/offball.ts`) tại mọi dòng QC4 trích trước khi sửa (xem §3); **không mô phỏng mới** — mọi số sim đã có từ FIX-QC-L8-3.md §2 + QC-DRAFT-L8-4.md §4 (mô phỏng độc lập của QC4, viết lại từ đầu, khớp FIX từng chữ số).
- Kết quả: **4/4 findings đã áp** (1 Cần sửa + 3 Khuyến nghị + 1 ghi chú nhỏ, không finding nào bỏ lại). Draft v5 chờ **re-QC hẹp M4-01** rồi mới implement — không implement v4 nguyên trạng. Không đổi cổng/band/cơ chế nào.

## §1. Bảng mapping finding → sửa → vị trí trong draft v5

### Cần sửa (1/1 đã áp)

| Finding | Vấn đề (tóm tắt) | Sửa trong v5 | Vị trí draft v5 | Bằng chứng |
|---|---|---|---|---|
| M4-01 | Run-gating của M3-01 chưa thi hành được: (a) không có quy tắc phát hiện "run mới" (không state, không call site, không trường run-identity nào được nêu tên); (b) target của run là củ cà rốt di động 10 m tính lại mỗi tick nên "target không đổi" không phải tiêu chí theo nghĩa đen — hai cách đọc cho hai quần thể đo khác nhau; (c) movement không-run (anchor drift / defending / GK / carrier) không được định nghĩa "run"; (d) chiều "khoảng cách tiếp cận" không thu thập được (grep `runStartDist\|approachDist` = 0; `prevDist` tại tick ghi ≈ 1,0 theo cấu trúc nên không suy ra được) | (1) Nêu tên signature run `runSig(p) = (p.runKind, p.runCarrier, p.runPossSide, p.runStartX, p.runStartY)` + liveness predicate lấy đúng `currentRun` (`sim.ts:556–564`); helper mới `episodeKey(p, tx, ty)` trong `movePlayer` (`sim.ts:696`, call site duy nhất cho cả hai caller `:1557`/`:1704`); không đổi chữ ký `movePlayer`, không đổi `issue()`/`currentRun`. (2) Thêm field debug-only `approachDist` (+ `prevEpisodeKey`, `episodeKind`, `episodeStartVCurr`) vào §4.1 — `approachDist` = dist(player, target) ở tick đầu episode, ghi vào bản ghi debug cùng `vCurr`/`effort`. (3) Định nghĩa episode cho mọi chế độ không-run bằng bảng `episodeKey`: run / flight / carrier / gk / defend / override / anchor (anchor = mặc định, key `'anchor'` — trả lời câu v4 bỏ ngỏ: hai tick anchor liên tiếp, `runKind = null` cả hai, vẫn là cùng episode). (4) Ranh giới bucket tiếp cận ≤ 3 / 3–5 / 5–10 / 10–20 / > 20 m (lưới sim 2/3/5/10/20 m). (5) Ghi rõ quần thể ghi kỳ vọng: run gần như không bao giờ ghi (dist ≈ 10 m hằng số, chỉ ghi khi clamp biên/wall — báo riêng, không gộp median chính); nguồn chính là anchor drift (walk 59,7% tick), rồi defending/GK/carrier/flight receiver | §4.1 (state mới), §4.2 bước 2 (mục "Run-gating + episode (M4-01)" — thay câu v4 "hook chỉ xét khi run không đổi"), §9.1 G-L8-4b (bucket + quần thể ghi), §9.3, §11 (metric mới + T-L8-01a) | §3: đối chiếu code — `issue()` gán 5 trường run-identity ở `sim.ts:577–588`; liveness = điều kiện tiếp tục run `sim.ts:556–564`; `runTarget` = position + dir × 10 m, tính lại mỗi tick (`offball.ts:16`, `:288–299`); `movePlayer(p, tx, ty)` chỉ nhận target (`sim.ts:696`); `adjustedAnchor` chỉ đổi khi instructions/phase đổi (`sim.ts:527–541`); carrier target `(gx, PITCH_WIDTH/2)` (`sim.ts:1704`); walk 59,7% tick (`sim.ts:787`); grep `runStartDist\|approachDist` toàn `engine/src/` = 0 (xác minh lại) |

### Khuyến nghị (3/3 đã áp)

| Finding | Xử lý | Vị trí draft v5 | Bằng chứng |
|---|---|---|---|
| R4-01 (quy tắc đuôi chưa đủ chặt: cổng là median nên "không dùng một ca đuôi để kết luận fail median" gần như rỗng; thiếu ngưỡng tỉ lệ đuôi + yêu cầu báo `n_tail/n_total`; lag đuôi lớn hơn dải draft trích) | A/B báo `n_tail/n_total` của bucket đuôi (sprint đang chạy, tiếp cận 2–3 m); đuôi chỉ tách khỏi median khi tỉ lệ nhỏ — ngưỡng đề xuất **< 10% (PROPOSED — parent/architect chốt ngưỡng cuối, không đặt cứng trong draft)**; nếu tỉ lệ ≥ ngưỡng, hoặc median phần không-đuôi vẫn trượt, thì cổng fail / cần chẩn đoán; cập nhật lag đuôi đúng số QC4: sprint đang chạy 2 m → **2,74**, 3 m → **1,86** (so với ~0,9–1,2 của ca từ-đứng-yên) | §5 (ABRAKE — câu lag đuôi), §9.1 G-L8-4b (quy tắc đuôi), §9.4 (verdict vô hiệu nếu thiếu phân phối), §11 (metric mới — checklist báo cáo A/B) | QC4 §2 R4-01 + §4: lag đuôi 2,74 / 1,86 từ mô phỏng độc lập viết lại từ đầu; câu v4 "một ca đuôi" đã thay bằng quy tắc tỉ lệ |
| R4-02 (T-L8-02b chưa chốt scenario: ablation không-vAllow pass tầm thường trên tiếp cận ngắn — jog 2 m → 3,14 trong band; chỉ phân biệt được ở tiếp cận dài) | Chốt scenario ablation: tiếp cận ≥ 5 m, jog/sprint, từ đứng yên và đang chạy; ghi giá trị kỳ vọng khi tắt vAllow: jog ≥ 5 m → ~4,5; sprint 5 m → ~5,1, 20 m → ~7,5; walk → 2,00 (không phân biệt, loại khỏi verdict ablation); ghi rõ jog 2 m khi tắt vAllow → 3,14, TRONG band — đúng lý do scenario loại tiếp cận ngắn. Câu v4 "~4,5 (jog) / 8,1 (sprint)" đính chính là xấp xỉ thô (8,1 là cap vTop, không phải giá trị ghi mô phỏng) | §8 REQ-L8-02 (T-L8-02b), §9.1 G-L8-4b (câu "Không vAllow"), §11 T-L8-02b | QC4 §2 R4-02 + §4: ablation không-vAllow độc lập — jog 2 m → 3,14 (trong band!), 5 m → 4,5, 20 m → 4,5; sprint 2 m → 3,14, 5 m → 5,14, 20 m → 7,52; walk → 2,00 |
| R4-03 (báo cáo A/B cần dải kỳ vọng theo effort, checkable: median gộp có thể pass trong khi cơ chế theo effort sai; walk = 2,00 cả khi có/không có vAllow nên cổng rỗng theo chiều dưới nếu walk chiếm đa số) | Thêm dải kỳ vọng theo effort × bucket tiếp cận × trạng thái đầu episode (lấy từ sim): walk (mọi tiếp cận) ~2,0; jog/sprint từ đứng yên, tiếp cận ≤ 3 m → ~2,9–3,2; jog (đứng yên/đang chạy), tiếp cận ≥ 5 m → ~3,6; sprint (đứng yên/đang chạy), tiếp cận ≥ 5 m → ~3,9–4,1; jog đang chạy, tiếp cận ≤ 3 m → ~3,6–3,7 (riêng — cao hơn dải từ-đứng-yên vì đã có đà); kèm `n` từng bucket; median một bucket lệch khỏi dải của nó thì ghi rõ là lệch cần chẩn đoán, không kết luận pass chỉ bằng median gộp; thêm quy tắc §9.4: thiếu phân phối thì verdict G-L8-4b vô hiệu | §9.1 G-L8-4b (bảng dải kỳ vọng), §9.3 (hàng G-L8-4b), §9.4 (quy tắc mới), §11 (metric mới — checklist báo cáo A/B) | FIX-QC-L8-3.md §2.1 (bảng giá trị ghi sim) + QC4 §4 (khớp từng chữ số): đứng yên 2 m → 2,87, 3 m → 3,23; jog dài 3,56–3,64; sprint dài 3,86–4,10; walk 2,00; jog đang chạy 2–3 m → 3,61–3,68 |

### Ghi chú nhỏ QC4 (không lập finding riêng — đã xử lý)

| Ghi chú | Xử lý | Vị trí draft v5 |
|---|---|---|
| Comment backstop thật là 3 dòng `sim.ts:1570–1572`, draft ghi `:1570–1571` | Sửa thành `:1570–1572` (dòng 1572 là "// actually reached.") | §4.5 |
| Hàng changelog v3→v4 (M3-01: "hook chỉ xét khi run không đổi…") và v2→v3 (M-new-05: "reset cùng run mới") còn ghi wording v4/v3 | Không sửa — đó là **lịch sử v3/v4**, không phải khẳng định của v5 (v5 đã sửa ở §4.1/§4.2/§9.1/§11); ghi nhận ở đây để vòng sau khỏi đọc nhầm. Tương tự, hàng changelog v3→v4 (C-3-01, M3-02, R3-01→05) giữ nguyên làm lịch sử. | — (không đổi) |

## §2. Số QC4 đã dùng trong v5 (không tính lại — trích nguyên từ QC-DRAFT-L8-4.md §4, đã khớp FIX-QC-L8-3.md §2)

| Số | Giá trị | Nguồn |
|---|---|---|
| Lag đuôi sprint đang chạy | 2 m → 2,74; 3 m → 1,86 | QC4 §4 (số mới của QC4; FIX-QC-L8-3 không nêu) |
| Ablation không-vAllow | jog 2 m → 3,14 (trong band [2,0, 4,2]); jog 5 m → 4,5; jog 20 m → 4,5; sprint 2 m → 3,14; sprint 5 m → 5,14; sprint 20 m → 7,52; walk → 2,00 | QC4 §2 R4-02 + §4 |
| Giá trị ghi G-L8-4b (dải kỳ vọng R4-03) | Đứng yên 2 m → 2,87; 3 m → 3,23; 5 m → 3,56; 10 m jog 3,61/sprint 3,86; 20 m jog 3,57/sprint 4,00; walk 2,00; đang chạy jog 5–20 m → 3,59–3,64; sprint 5–20 m → 3,88–4,10; jog đang chạy 2 m → 3,61, 3 m → 3,68 | FIX-QC-L8-3.md §2.1 + QC4 §4 (khớp từng chữ số) |
| Ngưỡng tỉ lệ đuôi | < 10% — PROPOSED, parent/architect chốt ngưỡng cuối | QC4 §2 R4-01 ("ngưỡng do parent/architect chốt, không tự đặt cứng trong QC này") — draft v5 tuân thủ đúng: ghi là đề xuất, không đặt cứng |

## §3. Đối chiếu code đã làm (trước khi sửa — xác minh lại mọi dòng QC4 trích)

| Dòng QC4 trích | Xác minh trên disk | Kết quả |
|---|---|---|
| `sim.ts:552–600` (`currentRun` + `issue()`) | Đọc `:540–600` | ĐÚNG: `issue()` gán `runDirX/runDirY` (`:577–578`), `runStartX/runStartY` (`:582–583`), `runCapM` (`:584`), `runKind` (`:585`), `runCarrier` (`:587`), `runPossSide` (`:588`); điều kiện tiếp tục run ở `:556–564` (invalidate khi possession/carrier đổi; tiếp tục khi `dist(p, runStart) < runCapM`); `runBranch` suy từ hướng đã reflect (`:580–581`), không phải identity. Liveness predicate v5 lấy đúng 4 điều kiện ở `:556` + `:563` |
| `sim.ts:696` (`movePlayer(p, tx, ty)`) | Đọc `:696–745` | ĐÚNG: chỉ nhận `(p, tx, ty)` — không nhận run identity; cả hai caller (`:1557` vòng lặp non-carrier, `:1704` carrier) đều qua đây nên hook/`episodeKey` đặt trong `movePlayer` là call site duy nhất |
| `offball.ts:16` + `:288–299` (`RUN_HORIZON_M`, `runTarget`) | Đọc `:1–30`, `:280–299` | ĐÚNG: `RUN_HORIZON_M = 10`; `runTarget` trả `pos + dir × 10`, clamp biên (`:296–297`); comment đầu file: "a run is a DIRECTION, not a point… re-issued every tick" — tiền đề v4 "target không đổi" sai đúng như QC4 nói |
| `sim.ts:931/:1063/:1190/:1591` (`adjustedAnchor`) | Đọc `:527–541` + grep | ĐÚNG: `adjustedAnchor(p)` = formation anchor + `lineHeight`/`width` của instructions — chỉ đổi khi instructions/phase đổi, target gần như tĩnh trong một phase; anchor drift là episode mặc định hợp lệ. Call sites `:931` (assignEffort walk/jog gate), `:1063` (kickoff), `:1190` (movement loop), `:1591` (out-of-shape check) |
| `sim.ts:1704` (carrier) | Đọc `:1690–1715` | ĐÚNG: `this.movePlayer(c, gx, PITCH_WIDTH/2)` với `gx = this.goalX(c.side)`; `PITCH_WIDTH = 68` (`:142`) nên target carrier = `(gx, 34)` cố định |
| `sim.ts:1570–1572` (comment backstop) | Đọc `:1568–1573` | ĐÚNG 3 dòng: `:1570` "// vx,vy are recomputed from the CLAMPED displacement, so the", `:1571` "// next tick's lead projection sees the position the player", `:1572` "// actually reached." — draft v4 ghi `:1570–1571` là lệch 1 dòng ở cuối, v5 sửa thành `:1570–1572` |
| `sim.ts:787` (walk 59,7% tick) | Đọc `:785–790` | ĐÚNG: comment Stage I — "measured tick shares are sprint 8,7%, jog 31,6%, walk 59,7%" — cơ sở cho nhận định anchor drift là nguồn ghi chính |
| grep `runStartDist\|approachDist` toàn `engine/src/` | Chạy grep | **0 kết quả** (xác minh lại) — chiều tiếp cận chưa tồn tại trong code; field `approachDist` v5 là mới hoàn toàn, tên do draft đặt (không trùng tên có sẵn) |
| Vòng lặp movement `:1184–1556` (thứ tự ưu tiên target) | Đọc `:1184–1560` | ĐÚNG thứ tự mà bảng `episodeKey` v5 dùng: run (`currentRun` + `runTarget`, `:1243–1252`) → defending (`defState`/`markTarget`, `:1290–1380`) → flight receiver (`:1382–1415`) → GK (`:1416–1480`, `gkState`) → loose-ball / restart / corner / wall overrides (`:1481–1555`) → `movePlayer(p, tx, ty)` (`:1557`). Lưu ý: `defState`/`markTarget`/`gkState` đều được gán xong trước `:1557` nên `episodeKey` đọc được chúng trong `movePlayer`; `runDecided`/`flightFired` là local của vòng lặp nên `episodeKey` suy flight từ `this.flight?.targetPlayer === p` thay vì đọc local — ghi rõ trong draft |

## §4. File thay đổi trong vòng sửa này (chỉ trong cycle dir L8 — KHÔNG sửa engine, BASELINE, QC-1→4, FIX-QC-L8-1→3)

| File | Thay đổi | md5 sau sửa |
|---|---|---|
| `DRAFT-L8.md` | Viết lại v5 (changelog v4→v5 đầu file + §1, §4.1, §4.2 bước 2, §4.5, §5, §8, §9.1, §9.3, §9.4, §11; 466 dòng) | `d1dcdbd8cf2f28df09d91bf887224d86` (md5 này ghi trong báo cáo bàn giao cho parent — xem cuối file này; nếu md5 trong báo cáo khác md5 trên disk thì lấy disk làm chuẩn) |
| `FIX-QC-L8-4.md` | File này — mapping + bằng chứng đối chiếu code (không mô phỏng mới) | — (md5 của file này ghi trong báo cáo bàn giao cho parent, không tự ghi trong file để tránh tự tham chiếu) |

Không sửa: `BASELINE-L8.md`, `QC-DRAFT-L8-1.md`, `QC-DRAFT-L8-2.md`, `QC-DRAFT-L8-3.md`, `QC-DRAFT-L8-4.md` (`b31ee9c83b10b8e0135224be8f448d95`), `FIX-QC-L8-1.md`, `FIX-QC-L8-2.md`, `FIX-QC-L8-3.md` (`90b2457b455c4244335f4dff554cca16`), code engine, script đo baseline, `sim-g-l8-4b-v4.py` (`b8e2b1e14133d061ba21f03fef63edd8`).

## §5. Finding nào chưa áp được — KHÔNG CÓ

4/4 findings đã áp trong draft v5 (1 Cần sửa + 3 Khuyến nghị + 1 ghi chú nhỏ QC4). Không finding nào bỏ lại với lý do. Hai điểm ghi nhận thêm (không phải finding chưa sửa — đã xử lý trong draft v5 theo đúng cách QC4 dặn):

1. **Ngưỡng tỉ lệ đuôi < 10% chỉ là đề xuất, chưa phải ngưỡng cứng** — QC4 dặn "ngưỡng do parent/architect chốt, không tự đặt cứng trong QC này"; draft v5 ghi rõ **PROPOSED — parent/architect chốt ngưỡng cuối**. Re-QC hẹp M4-01 cần xác nhận cách ghi này là đủ, hoặc parent chốt luôn số cuối trước khi implement.
2. **Câu v4 "~4,5 (jog) / 8,1 (sprint)" khi tắt vAllow là xấp xỉ thô** — 8,1 là cap vTop, không phải giá trị ghi mô phỏng; v5 đính chính thành ~5,1 (sprint 5 m) / ~7,5 (sprint 20 m) theo đúng mô phỏng QC4, và ghi rõ đính chính trong §9.1 để vòng sau khỏi đọc nhầm.

Các mục còn mở là câu hỏi cho re-QC hẹp M4-01 / implement / A/B (không phải finding chưa sửa): re-QC hẹp chỉ M4-01 (theo QC4 §5 "Điều kiện tiếp theo"); implement theo §14 draft; T-L8-00 fail-check trước implement.

---
*Fix report v4→v5, 2026-11-07. Draft v5 chờ re-QC độc lập hẹp M4-01 trước khi implement. Không tuyên bố Done/green_bug_free.*
