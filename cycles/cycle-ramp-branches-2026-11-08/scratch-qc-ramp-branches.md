# QC ĐỘC LẬP — DIAG-RAMP-BRANCHES (chẩn đoán ramp bằng branch-and-compare)

- File QC: `cycles/cycle-ramp-branches-2026-11-08/scratch-qc-ramp-branches.md`
- File được QC: `cycles/cycle-ramp-branches-2026-11-08/DIAG-RAMP-BRANCHES.md` (142 dòng, 18.791 byte — khớp mô tả task)
- Ngày QC: 2026-11-08 ~22:44–22:50 +07. QC bằng lệnh/grep/script trên disk, không tin lời báo cáo.
- Phạm vi QC: repo/branch/diff, toàn bộ số headline + lead, % khôi phục, đếm cổng cứng, đối chiếu baseline vs P0, suite logs, khuyến nghị, git-lfs.

## Verdict: PASS — không có finding Chặn

Mọi số chính trong báo cáo đã tính lại từ evidence trên disk và khớp. Không branch nào bị merge, không có thay đổi lén, không có số sai.

## 1. Repo / branch / working tree — ĐÚNG

| Kiểm tra | Lệnh | Kết quả |
|---|---|---|
| Baseline commit | `git log --oneline -1 94697f0` | `94697f0 Baseline v10 (L8 pivot b, P0 STOP -> Danny option 6: keep v10 as new baseline)` — khớp từng chữ |
| Branch (a) | `git rev-parse --short diag/ramp-novalow` | `417a286` ✓ |
| Branch (b) | `git rev-parse --short diag/ramp-noturncap` | `409638e` ✓ |
| Branch (c) | `git rev-parse --short diag/ramp-nosnapreset` | `c3e1274` ✓ |
| Branch (d) | `git rev-parse --short diag/ramp-slowdecel` | `11e76fd` ✓ |
| Mỗi branch | `git log --oneline 94697f0..<branch>` | Đúng 1 commit/branch, fork từ baseline |
| Working tree | `git rev-parse HEAD`, `md5sum engine/src/sim.ts` | main `94697f0`, sim.ts `d91d11b6b410e4e96d8c7f3628b3dd67` ✓ |
| pass.ts baseline | `md5sum engine/src/pass.ts` | `cdc8186cb1447c8ecf10c2709905f153` — khớp báo cáo ✓ |
| main log | `git log main --oneline` | `94697f0` trên `712772c` — chỉ có baseline trên remote head, không branch nào merge |
| Merge check | `git branch --merged main`; `merge-base --is-ancestor` | Chỉ có `main`; `diag/ramp-noturncap` KHÔNG phải ancestor của main ✓ |
| File evidence | `ls` cycle dir | Đủ 5 headline JSON + 5 lead JSON + 5 suite log + `measure-headline.ts` + `measure-lead.ts` + `apply-ablation.py` ✓ |

Lưu ý (không phải finding): working tree có file modified chưa commit (`cycles/FC27-MECHANISMS-QUEUE.md`, vài file `modern-football/`) — không liên quan vòng ramp (không phải `engine/src/sim.ts`), báo cáo không tuyên bố tree sạch nên không sai.

## 2. Mỗi branch đúng 1 cơ chế — ĐÚNG (đọc full diff)

| Branch | `git diff 94697f0..branch --stat` | Nội dung diff đã đọc |
|---|---|---|
| (a) novalow | `sim.ts` 4+/1−, 1 file | Chỉ `disableVAllow = false → true` + 3 dòng comment. Dòng 1433 ✓. Dùng switch T-L8-02b có sẵn ✓ |
| (b) noturncap | `sim.ts` 4+/5−, 1 file | Chỉ thay khối turn-cap 5 dòng (`maxTurn`/`d` normalize/clamp) bằng `p.headingCurr = hWant` + comment. Dòng 971 ✓ |
| (c) nosnapreset | `sim.ts` 5+/2−, 1 file | Chỉ bỏ `p.vCurr = 0; p.headingCurr = null;` (−2) + 4 dòng comment; giữ `vx/vy restore`. Dòng 1905 ✓ |
| (d) slowdecel | `sim.ts` 6+/1−, 1 file | Chỉ đổi `TAU_DEC → tauAcc` 1 dòng + 5 dòng comment. Dòng 931 ✓. `pass.ts` không đổi ✓ |
| `tauAcc` trong scope? | `grep tauAcc sim.ts` | Định nghĩa tại `:919` (`const tauAcc = accelTau(...)`), cùng hàm với điểm ablation `:931` — code branch (d) hợp lệ (suite chạy được 159/168, không crash) |
| `apply-ablation.py` | đọc script | Mỗi pattern `assert t.count(old) == 1`; 4 pattern khớp đúng diff đã commit ✓ |

Hằng số báo cáo trích dẫn đã đối chiếu tại `sim.ts` (HEAD): `ABRAKE = 4.0` (`:157`), `TURN_MAX = 300` (`:158`), `TURN_K = 2.0` (`:159`), `D_PIVOT = 3.0` (`:162`), `vAllow = sqrt(2*ABRAKE*dist)` (`:913`), `turnRateDegPerSec(v) = TURN_MAX/(1+v/TURN_K)` (`:167-168`), `TAU_DEC = 0.25 s` (`:917`). Tất cả khớp số báo cáo dùng ở §5.3.

## 3. Bảng headline — TÍNH LẠI TỪ JSON, KHỚP 100%

Script Python đọc `headline-*.json` (perMatch + moveBandPct + recvDisp + fracRecvStatic) và `lead-*.json` (pooledMeanLead + exactDisp median trung bình 3 seed). Mọi ô trong bảng §2 khớp:

| Metric | v10 | (a) | (b) | (c) | (d) |
|---|---|---|---|---|---|
| stand | 46,2% | 36,1% | 29,9% | 45,8% | 49,3% |
| shots | 14,0 | 17,33 | 28,33 | 19,33 | 16,0 |
| goals | 2,0 | 2,33 | 1,33 | 1,67 | 2,67 |
| pass% | 78,3% | 76,0% | 75,8% | 76,4% | 78,4% |
| offsides | 19,67 | 23,0 | 12,67 | 18,0 | 18,0 |
| throw-in | 26,67 | 31,0 | 44,67 | 27,0 | 27,67 |
| save | 50,0% | 66,7% | 85,2% | 76,2% | 60,0% |
| mean lead | 6,61 | 6,12 | 6,05 | 6,49 | 6,37 |
| NOT_REACHED | 6,67 | 10,0 | 9,33 | 12,67 | 10,33 |
| through-ball | 83,0 | 90,67 | 112,67 | 85,67 | 76,0 |
| recvDisp median | 4,1 | 4,1 | 3,9 | 4,1 | 4,2 |
| exactDisp median | 5,38 | 4,89 | 4,70 | 5,26 | 5,20 |
| recvStatic | 17,4% | 19,8% | 18,7% | 18,5% | 17,6% |
| energyEndMean | 55,7 | 44,6 | 39,1 | 54,5 | 56,5 |
| sprintTickShare | 0,086 | 0,094 | 0,112 | 0,087 | 0,083 |
| wallBackstop | 7.977 | 4.878 | 5.511 | 7.018 | 6.122 |
| fouls | 4,0 | 5,0 | 9,67 | 3,67 | 4,33 |

Ghi chú kiểm chứng:
- exactDisp = trung bình 3 median per-seed (v10: 5,52/5,17/5,47 → 5,38; (a): 4,73/5,10/4,84 → 4,89; (b): 4,59/4,76/4,76 → 4,70; (c): 5,12/5,59/5,08 → 5,26; (d): 5,43/4,75/5,41 → 5,20). Khớp báo cáo (d) ghi "~5,20".
- Lead reproduction check: `digitForDigit: True` đủ 3/3 seed ở cả 5 branch (so headline JSON vs live re-run trong lead JSON). Chuỗi đo tin cậy.
- `.json` vs `.log` cùng tên: diff chỉ khác newline cuối file — nội dung giống nhau.
- Seeds trong JSON: 42/1/2; `moveSamples = 356400` = 22 cầu thủ × 5400 tick × 3 seed — khớp mô tả "5400 s/trận".

## 4. % khôi phục stand — TÍNH LẠI, KHỚP

Công thức (v10 − branch)/(v10 − L5c), mẫu số 46,2 − 28,8 = 17,4:
- (a): (46,2−36,1)/17,4 = **58,0%** → báo cáo 58% ✓
- (b): (46,2−29,9)/17,4 = **93,7%** → báo cáo 94% ✓
- (c): (46,2−45,8)/17,4 = **2,3%** → báo cáo 2% ✓
- (d): (46,2−49,3)/17,4 = **−17,8%** → báo cáo −18% ✓

% khôi phục offsides (mẫu số 19,67 − 14,33 = 5,34): (a) −62,4% → −62% ✓; (b) +131,1% → +131% ✓; (c)/(d) +31,3% → +31% ✓.

## 5. Cổng cứng 8 cổng — ĐẾM LẠI TỪNG CỔNG, KHỚP

Cổng: pass% ≥ 75,6%; offsides ≤ 4,5; throw-in ∈ [4, 12]; save ∈ [63,8%, 73,8%]; mean lead ≤ 6,15 m; NOT_REACHED ≤ 12; suite foul-fields PASS; suite goal-kick floor PASS.

| Cổng | v10 | (a) | (b) | (c) | (d) |
|---|---|---|---|---|---|
| pass% | ✓ 78,3 | ✓ 76,0 | ✓ 75,8 | ✓ 76,4 | ✓ 78,4 |
| offsides | ✗ 19,67 | ✗ 23,0 | ✗ 12,67 | ✗ 18,0 | ✗ 18,0 |
| throw-in | ✗ 26,67 | ✗ 31,0 | ✗ 44,67 | ✗ 27,0 | ✗ 27,67 |
| save | ✗ 50,0 | ✓ 66,7 | ✗ 85,2 | ✗ 76,2 | ✗ 60,0 |
| mean lead | ✗ 6,61 | ✓ 6,12 | ✓ 6,05 | ✗ 6,49 | ✗ 6,37 |
| NOT_REACHED | ✓ 6,67 | ✓ 10,0 | ✓ 9,33 | ✗ 12,67 | ✓ 10,33 |
| suite foul | ✗ | ✓ | ✓ | ✗ | ✓ |
| suite GK floor | ✗ | ✗ | ✓ | ✗ | ✗ |
| **Tổng** | **2/8** | **5/8** | **5/8** | **1/8** | **3/8** |

Khớp báo cáo §5.2. Trượt khác nhau giữa (a)/(b) như báo cáo ghi: (a) trượt offsides/throw-in/GK-floor; (b) trượt offsides/throw-in/save ✓.
Quan sát (không phải finding): (b) qua cổng pass% chỉ với biên 0,2 pp (75,8 vs ≥ 75,6) và (a) qua cổng lead chỉ với biên 0,03 m (6,12 vs ≤ 6,15) — hai cổng PASS này mong manh trên 3 seed; vòng hiệu chuẩn sau nên đo lại trên nhiều seed trước khi coi là đạt.

## 6. Baseline A/B khớp P0 digit-for-digit — ĐÚNG

So `headline-baseline.json` với `measure-l8-ab-headline.json` (P0) bằng script: `perMatch ==` **True**, `moveBandPct ==` **True**, `recvDisp ==` **True**, `fracRecvStatic ==` **True**. Đối chiếu thêm với `IMPLEMENT-L8-v10.md` §9.2: stand 46,2%, shots 14 (18/11/13), goals 2,0 (3/0/3), pass% 78,3%, offsides 19,67 (15/19/25), throw-in 26,67 (24/31/25), save 50,0% (0,50/1,00/0,25), lead 6,61, NOT_REACHED 6,67 (9/10/1), through-ball 83, energyEndMean 55,7, wallBackstop 7.977 — tất cả khớp.

## 7. Suite theo branch — ĐẾM LẠI TỪ LOG, KHỚP §3

Dòng tổng `ℹ pass/fail` trong mỗi `suite-*.log` (mỗi test fail xuất hiện 2 lần trong log — 1 lần lúc chạy + 1 lần trong mục "failing tests:", chỉ tính 1 lần):

| Branch | Log | Fail mới so baseline | Hết fail | Ròng |
|---|---|---|---|---|
| v10 baseline | 164/168 | — (2× d3-gk toGK/recycle, foul fields, goal-kick floor) | — | — |
| (a) novalow | 163/168 | amend-D T5 retreat receiver; tackle wins/losses expectation+flag | foul fields | −1 ✓ |
| (b) noturncap | 163/168 | amend-D T5; T-L8-03a 180° turn ≥ ~2,7 s; T-L8-03d(iii) boundary (2 test sau assert chính turn-cap → fail theo thiết kế) | foul fields + goal-kick floor | −1 ✓ |
| (c) nosnapreset | 162/168 | T-L8-05a backstop snap resets state (assert chính snap-reset → theo thiết kế); injury stops play for dropped ball | — | −2 ✓ |
| (d) slowdecel | 159/168 | GK distributes within 300 ticks; off-target shots never save; T-L8-02b arrival speed @1 m; T-L8-02b G-L8-4; T-L8-07a peakSpeed > 9,45; injury stops play | foul fields | −5 ✓ |

Ghi chú: test "injury stops play" fail ở cả (c) và (d) — báo cáo ghi rõ "chưa xác nhận có phải flaky hay không, cần chạy lại nếu branch này được xét tiếp" và chỉ nêu giả thuyết liên hệ (2 branch giữ vận tốc lâu hơn). Cách ghi trung thực, không kết luận quá.

## 8. Kết luận "turn-cap là thủ phạm chính" — ĐỨNG

- (b) khôi phục 94% hồi quy stand — cao nhất, gấp ~1,6 lần (a) 58%; (c) 2% và (d) −18% loại hai nghi phạm còn lại. Thứ hạng trong §5.1 khớp số đo.
- Báo cáo không viết quá: nó nói rõ bỏ hẳn turn-cap KHÔNG phải đáp án (phá goals 1,33 / save 85,2% / throw-in 44,67) và hướng đúng là hiệu chuẩn lại cap. Nhận định "(a)+(b) cộng lại 152% > 100% — chồng nhau, không cộng tính độc lập" là đúng và được ghi rõ.
- Các nhận định phụ đã spot-check: (a) save vào band là duy nhất trong 4 branch ✓ (v10 50,0 / (b) 85,2 / (c) 76,2 / (d) 60,0 đều ngoài band); (a) offsides 23,0 tệ nhất ✓; (b) throw-in 44,67 tệ nhất ✓; (b) shots 28,33 ≈ gấp đôi v10 14,0 trong khi goals giảm 2,0 → 1,33 ✓; (b) energyEnd 39,1 dưới cả L5c 42,1 ✓; (a) energyEnd 44,6 ≈ L5c ✓.

## 9. Khuyến nghị §5.3 có theo số đo không — CÓ

1. Hiệu chuẩn turn-cap thay vì tắt: theo (b) +94% stand nhưng phá 3 cổng — đúng hướng; các giá trị đề xuất (TURN_MAX 300→450/600, TURN_K 2,0→3,0/4,0, D_PIVOT 3,0→4,0/5,0 m) là giả thuyết chưa đo, báo cáo trình bày đúng dạng "branch mới để test + chọn giá trị" — không tuyên bố là đã hiệu chuẩn. Không viết quá.
2. Nới vAllow một phần (ABRAKE 4,0→6,0/8,0): theo (a) +58% stand với giá offsides 23 — nới một phần thay vì tắt hẳn là suy luận hợp lý từ số đo.
3. Giữ snap-reset + TAU_DEC: theo (c) +2% và (d) −18% + suite tệ nhất 159/168 — đúng.
4. Điều tra amend-D T5: fail ở (a) và (b), PASS ở baseline/(c)/(d) — đúng pattern trong log.
5. Không mở branch kết hợp (a+b) trước khi hiệu chuẩn xong: theo overlap 152% — đúng.
6. M1/L6 theo hàng đợi cũ: phát biểu phạm vi, không xung đột với vòng này.

## Findings QC

### Khuyến nghị

- **QC-R-01 — §0 ghi chú git-lfs đã lỗi thời (không chặn).** Báo cáo §0 viết "`git-lfs` VẪN CHƯA CÀI ĐƯỢC lúc làm vòng này ... Báo parent biết git-lfs vẫn thiếu." Tại thời điểm QC (22:44+): `git lfs version` trả `git-lfs/3.4.1`, `git status` chạy bình thường không cần workaround. Bằng chứng: parent đã cài 3.4.1 lúc 22:20 (giữa vòng chẩn đoán — file evidence 15:14–15:41 UTC), nên câu này đúng ở đầu vòng nhưng sai ở thời điểm báo cáo hoàn tất (~22:43). Đề xuất: đính chính 1 dòng ở §0 ("git-lfs 3.4.1 đã cài lúc 22:20; các vòng sau không cần workaround `filter.lfs.*`") ở lần bảo trì tới. Không ảnh hưởng số đo hay kết luận nào — mọi commit branch đã xong trước khi cài.

### Không có finding Chặn / Cần sửa

- Không số nào sai, không diff nào lén, không cổng nào đếm sai, không kết luận nào viết quá ở mức substance.

## Kết luận

**PASS — không có finding Chặn.** Báo cáo chẩn đoán dùng được làm đầu vào vòng hiệu chuẩn turn-cap/vAllow tiếp theo. Hai cổng PASS mong manh cần lưu ý khi đo lại: (b) pass% biên 0,2 pp, (a) mean lead biên 0,03 m (trên 3 seed).
