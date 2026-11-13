# DIAG-RAMP-BRANCHES — Chẩn đoán ramp bằng BRANCH-AND-COMPARE — ☐ Not done

- Ngày: 2026-11-08. Chẩn đoán viên: subagent (session fc646c29).
- Luật: Danny 2026-11-08 22:06 — "Cái nào con ko chắc thì cứ tạo branch mới mà so sánh. Tối ưu nhất, chân thực nhất so với video thì lấy".
- Phạm vi: **CHỈ CHẨN ĐOÁN** — không merge branch nào vào baseline khi chưa qua cổng, không deploy, không push.
- Baseline: v10 (Danny quyết phương án 6, 22:06 — giữ v10 làm baseline mới). Commit baseline `94697f0` ("Baseline v10 (L8 pivot b, P0 STOP -> Danny option 6: keep v10 as new baseline)"), sim.ts md5 `d91d11b6b410e4e96d8c7f3628b3dd67`, pass.ts `cdc8186cb1447c8ecf10c2709905f153`. Chỉ commit local, không push.
- Nối tiếp: `cycles/cycle-l8-accel-ramp-2026-11-07/DIAG-L8-v10-REGRESSION.md` (§3.3: ramp L8 v1–v8 là nguồn hồi quy chính; sub-mechanism nào giết stand còn BLANK).
- Trạng thái: ☐ Not done. Không ghi Done / green_bug_free.

## 0. Phương pháp

- Mỗi ablation = 1 branch riêng fork từ commit baseline `94697f0`, chỉ đổi ĐÚNG 1 cơ chế trong `engine/src/sim.ts` (diff kiểm chứng bằng `git diff` trước khi commit branch). Script áp ablation: `apply-ablation.py` (mỗi pattern assert đúng 1 match).
- Mỗi branch chạy suite (`node --test --test-concurrency=1 test/*.test.ts` từ `engine/`) + A/B 3 seed cố định (42/1/2, 5400 s/trận) bằng cùng script đo P0 (`measure-headline.ts` + `measure-lead.ts`, import Sim từ working tree — tức code của branch đang checkout). Lead script có reproduction check digit-for-digit vs headline JSON cùng branch.
- So sánh kép: (i) với baseline v10 (đo lại trên commit baseline: A/B khớp digit-for-digit số P0; suite 164/168); (ii) với video thật (stand 7,5%, recvDisp median 2,3 m — exactDisp kick→resolve, receiver static 17,1%).
- Định nghĩa "% khôi phục về L5c" (như DIAG v10): (v10 − branch) / (v10 − L5c) × 100%. > 0% = branch kéo metric về phía L5c. Chỉ có ý nghĩa khi khoảng cách v10–L5c đủ lớn.
- Git: `git-lfs` chưa có lúc ĐẦU vòng (parent đang chạy `sudo apt-get install -y git-lfs` ở background; `git lfs version` báo "not a git command") nên mọi lệnh git dùng workaround `git -c filter.lfs.process= -c filter.lfs.clean= -c filter.lfs.smudge= -c filter.lfs.required=false`; chỉ commit file code (.ts), không đụng file LFS. **Đính chính (QC-R-01, 22:50): git-lfs 3.4.1 đã cài xong giữa vòng (22:20), parent verify `git lfs version` + `git status` chạy bình thường — vòng sau dùng git bình thường.**

## 1. Branches

| Branch | Commit | Cơ chế đổi (1 biến duy nhất) | Diff |
|---|---|---|---|
| `diag/ramp-novalow` | `417a286` | (a) `disableVAllow` mặc định false → true (dùng switch T-L8-02b có sẵn): vWantEff = vWant, bỏ cap vAllow = sqrt(2·4·d) | `sim.ts:1433` (+3 dòng comment, 1 dòng đổi) |
| `diag/ramp-noturncap` | `409638e` | (b) turn-cap TẮT: heading snap về hWant mỗi tick (bỏ `turnRateDegPerSec` 300/(1+v/2)) | `sim.ts:971` (−5 dòng turn-cap, +4 dòng comment/snap) |
| `diag/ramp-nosnapreset` | `c3e1274` | (c) snap-reset §4.5 TẮT: backstop snap không zero `vCurr`/`headingCurr` (giữ vx/vy restore cho decide()) | `sim.ts:1905` (−2 dòng reset, +4 dòng comment) |
| `diag/ramp-slowdecel` | `11e76fd` | (d) TAU_DEC (0,25 s) → tauAcc ở nhánh decel arrival (sim.ts:931): phanh đối xứng với tăng tốc. `pass.ts` TAU_DEC không đổi (lead model vẫn dùng) | `sim.ts:931` (−1 dòng, +5 dòng comment) |

## 2. Bảng số — baseline v10 vs từng branch vs video thật (3 seed 42/1/2, trung bình/trận)

| Metric | Video thật / cổng | L5c | v10 baseline | (a) novalow | (b) noturncap | (c) nosnapreset | (d) slowdecel |
|---|---|---|---|---|---|---|---|
| stand | **7,5%** | 28,8% | 46,2% | **36,1%** (+58%) | **29,9%** (+94%) | **45,8%** (+2%) | **49,3%** (−18%) |
| shots | ~25,6 | 24,0 | 14,0 | 17,33 | 28,33 | 19,33 | 16,0 |
| goals | ~2,4–2,8 | 3,67 | 2,0 | 2,33 | 1,33 | 1,67 | 2,67 |
| pass% | ~77–80% | 77,6% | 78,3% | 76,0% | 75,8% | 76,4% | 78,4% |
| offsides | ≤ 4,5 | 14,33 | 19,67 | 23,0 (−62%) | 12,67 (+131%) | 18,0 (+31%) | 18,0 (+31%) |
| throw-in | [4, 12] | 59,0 | 26,67 | 31,0 | 44,67 | 27,0 | 27,67 |
| save (locked) | [63,8%, 73,8%] | 63,3% | 50,0% | 66,7% | 85,2% | 76,2% | 60,0% |
| mean lead | ≤ 6,15 m | 6,31 m | 6,61 m | 6,12 m | 6,05 m | 6,49 m | 6,37 m |
| NOT_REACHED | ≤ 12 | 10,0 | 6,67 | 10,0 | 9,33 | 12,67 | 10,33 |
| through-ball | — | 102,7 | 83,0 | 90,67 | 112,67 | 85,67 | 76,0 |
| recvDisp median (headline, snapshot 1 s) | — | — | 4,1 m | 4,1 m | 3,9 m | 4,1 m | 4,2 m |
| exactDisp median (lead script, kick→resolve) | **2,3 m** | ~5,2 m | ~5,38 m | ~4,89 m | ~4,70 m | ~5,26 m | ~5,20 m |
| recvStatic | **17,1%** | 20,7% | 17,4% | 19,8% | 18,7% | 18,5% | 17,6% |
| energyEndMean | — | 42,1 | 55,7 | 44,6 | 39,1 | 54,5 | 56,5 |
| sprintTickShare | — | 0,096 | 0,086 | 0,094 | 0,112 | 0,087 | 0,083 |
| wallBackstop | — | 2.734 | 7.977 | 4.878 | 5.511 | 7.018 | 6.122 |
| fouls | > 12 (suite floor) | — | 4,0 | 5,0 | 9,67 | 3,67 | 4,33 |

Số trong ngoặc = % khôi phục về phía L5c (mục §0). exactDisp median = trung bình 3 median per-seed (lead script không xuất pooled median).

## 3. Suite theo branch

| Branch | Suite pass/fail | Fail mới so với baseline (164/168) | Ghi chú |
|---|---|---|---|
| v10 baseline | **164/168** | — (4 fail đã biết: 2× d3-gk toGK/recycle, foul fields 12 vs >12, goal-kick 12 vs >12) | Đo lại trên commit baseline, khớp P0 |
| (a) novalow | **163/168** | 2 mới: amend-D T5 retreat receiver held at line (m1+m2); tackle wins/losses expectation+flag. 1 hết fail: foul fields (d4-fields — fouls 4,0 → 5,0/trận). Còn 3 fail cũ: 2× d3-gk, goal-kick floor 12 vs >12 | Ròng −1 so với baseline |
| (b) noturncap | **163/168** | 3 mới: amend-D T5 retreat receiver (cũng fail ở (a)); T-L8-03a 180° turn ≥ ~2,7 s và T-L8-03d(iii) boundary — 2 test này assert chính turn-cap nên fail theo thiết kế (không phải hồi quy). 2 hết fail: foul fields + goal-kick floor (fouls 4,0 → 9,67; goal kick > 12). Còn 2 fail cũ: 2× d3-gk | Ròng −1 so với baseline; 2/3 fail mới là assert cơ chế bị tắt |
| (c) nosnapreset | **162/168** | 1 mới theo thiết kế: T-L8-05a backstop snap resets state (assert chính snap-reset bị tắt). 1 mới khác: injury stops play for dropped ball (test sim dài 30 s — chưa xác nhận có phải flaky hay không, cần chạy lại nếu branch này được xét tiếp). Còn 4 fail cũ: 2× d3-gk, foul fields, goal-kick floor | Ròng −2 so với baseline; 1/2 fail mới là assert cơ chế bị tắt |
| (d) slowdecel | **159/168** | 6 mới: GK catches distributes within 300 ticks; off-target shots never produce save event; T-L8-02b arrival speed @1 m (phanh chậm → tốc độ tới nơi cao hơn band — assert hồ sơ tốc độ arrival, liên quan trực tiếp cơ chế bị đổi); T-L8-02b G-L8-4 t 4.5→2.5 ngoài [0,25, 0,65]; T-L8-07a peakSpeedInstant > 9,45 (phanh chậm → giữ tốc độ lâu hơn); injury stops play (cũng fail ở (c) — 2 branch giữ vận tốc lâu hơn cùng fail test sim dài này, chưa xác nhận flaky hay thật). 1 hết fail: foul fields. Còn 3 fail cũ: 2× d3-gk, goal-kick floor | Ròng −5 so với baseline — suite tệ nhất trong 4 branch |

## 4. Verdict từng nghi phạm

### 4.1 (a) vAllow — ĐÓNG GÓP LỚN THỨ HAI, nhưng đánh đổi việt vị

- A/B: stand 46,2% → **36,1%** (khôi phục 58% khoảng cách về L5c — vAllow là đóng góp LỚN, nhưng chưa phải toàn bộ: vẫn còn 7,3 pp trên L5c). Kèm theo: save 50,0% → 66,7% (VÀO band [63,8%, 73,8%]), mean lead 6,61 → 6,12 m (sát cổng ≤ 6,15), through-ball 83 → 90,67, energyEnd 55,7 → 44,6 (≈ L5c 42,1), wallBackstop 7.977 → 4.878, exactDisp median ~5,38 → ~4,89 m (về phía thật 2,3 m).
- Mặt trái: offsides 19,67 → **23,0** (TỆ HƠN — xa cổng ≤ 4,5 hơn, khôi phục −62% so với L5c), throw-in 26,67 → 31,0 (tệ hơn), pass% 78,3% → 76,0% (vẫn PASS nhưng sát sàn), recvStatic 17,4% → 19,8% (xa thật 17,1% hơn).
- Cơ chế phù hợp: bỏ cap vAllow → cầu thủ không phanh sớm khi tới đích → tới nơi nhanh hơn, ít đứng chờ hơn; nhưng cũng lao qua vạch việt vị nhiều hơn và bóng chết nhiều hơn. vAllow vừa là phanh an toàn vừa là phanh hãm.
- Suite: 163/168 (−1 ròng: fail mới amend-D T5 retreat receiver + tackle expectation/flag; hết fail foul fields).

### 4.2 (b) turn-cap — THỦ PHẠM CHÍNH

- A/B: stand 46,2% → **29,9%** (khôi phục **94%** khoảng cách về L5c 28,8% — gần như toàn bộ hồi quy stand nằm ở turn-cap). Giả thuyết orbit ở DIAG v10 §3.3 được số đo ủng hộ mạnh: heading không kịp cua → cầu thủ quẩn quanh mục tiêu thay vì tới nơi; bỏ cap thì tới nơi ngay.
- Kèm theo (hướng tốt): offsides 19,67 → 12,67 (khôi phục 131% — vượt cả L5c), mean lead 6,61 → 6,05 m (PASS cổng ≤ 6,15), through-ball 83 → 112,67 (vượt L5c 102,7), shots 14 → 28,33, energyEnd 55,7 → 39,1 (dưới cả L5c — cầu thủ tốn sức hơn), sprintTickShare 0,086 → 0,112, exactDisp median ~5,38 → ~4,70 m (về phía thật 2,3 m), fouls 4,0 → 9,67 (về phía floor > 12).
- Mặt trái (nặng): goals 2,0 → **1,33** (TỆ HƠN cả v10 — xa chuẩn thật ~2,4–2,8), save 50,0% → **85,2%** (vượt xa band [63,8%, 73,8%] theo chiều ngược lại — sút nhiều gần gấp đôi mà ghi bàn ít hơn: sút kém hiệu quả hơn, có thể do hậu vệ cũng cua tức thì nên kèm chặt hơn / sút từ vị trí tệ hơn), throw-in 26,67 → **44,67** (tệ hơn nhiều), pass% 78,3% → 75,8% (sát sàn PASS).
- Hệ quả: turn-cap là thủ phạm chính của stand, NHƯNG bỏ hẳn nó không phải đáp án — nó phá goals/save/throw-in. Hướng sửa đúng có thể là hiệu chuẩn lại cap (TURN_MAX/TURN_K cao hơn, hoặc cap theo effort) thay vì tắt hẳn, hoặc sửa cơ chế arrival/orbit ở tầng khác. Cần vòng thiết kế riêng, không lấy branch này nguyên xi.
- Suite: 163/168 (−1 ròng: fail mới amend-D T5 retreat receiver + 2 test assert chính turn-cap — T-L8-03a, T-L8-03d(iii) — fail theo thiết kế; hết fail foul fields + goal-kick floor).

### 4.3 (c) snap-reset §4.5 — VÔ TỘI với stand

- A/B: stand 46,2% → **45,8%** (khôi phục chỉ **2%** — snap-reset gần như không đóng góp gì vào hồi quy stand. Vòng P0 ghi "bỏ run snap → 44,4%" là hiệu ứng của run snap, không phải của snap-reset này; hai cơ chế khác nhau, không nhầm).
- Các metric khác gần như đứng yên: energyEnd 55,7 → 54,5; sprintTickShare 0,086 → 0,087; wallBackstop 7.977 → 7.018; exactDisp ~5,38 → ~5,26 m; recvDisp 4,1 → 4,1 m; throw-in 26,67 → 27,0.
- Mặt trái duy nhất đáng kể: NOT_REACHED 6,67 → **12,67** (VƯỢT cổng ≤ 12 — snap-reset có vẻ đang đỡ NOT_REACHED: zero vận tốc sau snap giúp receiver dừng đúng chỗ nhận bóng thay vì trôi qua). Save 50,0% → 76,2% (vượt band trên), goals 2,0 → 1,67.
- Kết luận tạm: snap-reset giữ nguyên, không đụng vào. Nó không phải thủ phạm stand và có thể đang có ích cho NOT_REACHED.
- Suite: 162/168 (−2 ròng: fail mới T-L8-05a — assert chính snap-reset, fail theo thiết kế — và injury stops play (chưa xác nhận flaky); 4 fail cũ còn nguyên).

### 4.4 (d) TAU_DEC — GIẢ THUYẾT BỊ BÁC: phanh nhanh đang GIÚP stand

- A/B: stand 46,2% → **49,3%** (khôi phục **−18%** — phanh chậm làm stand TỆ HƠN. Giả thuyết "phanh nhanh TAU_DEC = 0,25 s nhốt cầu thủ trong creep chậm gần đích" bị số đo bác: phanh nhanh đang có ích cho stand — có thể vì dừng nhanh thì đổi hướng/đi tiếp nhanh hơn, còn phanh chậm thì trôi qua đích rồi phải quay lại).
- Mặt khác: goals 2,0 → 2,67 (về phía thật ~2,4–2,8 — tốt nhất trong 4 branch), save 50,0% → 60,0% (về phía band), mean lead 6,61 → 6,37 m, wallBackstop 7.977 → 6.122, offsides 19,67 → 18,0. Nhưng stand là metric hồi quy chính của vòng này — branch này đi sai hướng ở metric đó.
- Kết luận tạm: TAU_DEC giữ nguyên 0,25 s. Không nới phanh. Suite tệ nhất trong 4 branch (159/168, −5) củng cố thêm: phanh chậm phá nhiều thứ (GK phân phối, shot/save, peakSpeed) mà stand vẫn tệ hơn.

## 5. Kết luận

### 5.1 Thủ phạm chính: TURN-CAP

Thứ hạng theo % khôi phục stand về phía L5c (46,2% → 28,8%):

| # | Sub-mechanism | Stand | Khôi phục | Phán quyết |
|---|---|---|---|---|
| 1 | **(b) turn-cap** | 46,2% → **29,9%** | **+94%** | **THỦ PHẠM CHÍNH.** Giả thuyết orbit (DIAG v10 §3.3) được số đo ủng hộ mạnh: heading không kịp cua theo mục tiêu → cầu thủ quẩn quanh thay vì tới nơi. Bỏ cap là gần như xóa toàn bộ hồi quy stand. |
| 2 | **(a) vAllow** | 46,2% → **36,1%** | **+58%** | Đóng góp lớn thứ hai. Phanh tới đích (vAllow = sqrt(2·4·d)) làm cầu thủ tới nơi chậm hơn, kéo dài thời gian đứng/chờ. |
| 3 | (c) snap-reset §4.5 | 46,2% → 45,8% | +2% | Vô tội với stand. Giữ nguyên (có thể đang đỡ NOT_REACHED: bỏ nó → NOT_REACHED 6,67 → 12,67, vượt cổng). |
| 4 | (d) TAU_DEC | 46,2% → **49,3%** | −18% | Giả thuyết bị bác: phanh nhanh 0,25 s đang GIÚP stand; phanh chậm làm tệ hơn. Giữ nguyên. |

Lưu ý: (a) + (b) cộng lại 152% > 100% — hai cơ chế chồng nhau (cùng làm chậm arrival: một cái chặn tốc độ tới đích, một cái chặn hướng tới đích), không cộng tính độc lập được. Không suy ra "bỏ cả hai thì stand về 0" — branch kết hợp (a+b) chưa chạy, và luật vòng này là 1 biến/branch nên không chạy ở đây.

### 5.2 Branch nào tối ưu nhất + chân thực nhất so với video?

**Không branch nào qua đủ cổng cứng** (bảng cổng dưới). Xét theo metric hồi quy chính (stand, thật 7,5%):

- **(b) noturncap thắng stand**: 29,9% — gần L5c nhất, exactDisp ~4,70 m gần thật nhất, mean lead PASS (6,05 ≤ 6,15), offsides tốt nhất (12,67). Nhưng phá nặng 3 cổng khác: goals 1,33 (thấp nhất), save 85,2% (vượt band trên xa), throw-in 44,67 (tệ nhất). Không lấy nguyên xi được.
- **(a) novalow cân bằng nhất**: stand 36,1%, save VÀO band (66,7% — duy nhất trong 4 branch), lead 6,12 (sát PASS), goals 2,33 (về phía thật). Nhưng offsides tệ nhất (23,0) và throw-in tệ hơn baseline.
- (c) và (d) không cạnh tranh: stand gần như không đổi (c) hoặc tệ hơn (d); (d) có suite tệ nhất (159/168).

**Số cổng cứng qua được** (8 cổng: pass% ≥ 75,6%; offsides ≤ 4,5; throw-in ∈ [4, 12]; save ∈ [63,8%, 73,8%]; mean lead ≤ 6,15 m; NOT_REACHED ≤ 12; suite foul-fields PASS; suite goal-kick floor PASS):

| | v10 | (a) novalow | (b) noturncap | (c) nosnapreset | (d) slowdecel |
|---|---|---|---|---|---|
| Cổng qua | **2/8** | **5/8** | **5/8** | 1/8 | 3/8 |

(a) và (b) hòa 5/8 nhưng trượt các cổng khác nhau: (a) trượt offsides/throw-in/GK-floor; (b) trượt offsides/throw-in/save. Không branch nào đạt stand thật 7,5% — ngay cả (b) 29,9% vẫn gấp 4 lần thật. Khoảng cách còn lại (L5c 28,8% → thật 7,5%) không nằm trong 4 sub-mechanism này; nó thuộc về thiết kế nhận bóng/di chuyển không bóng (L9 / receiving-movement design đang chờ duyệt), không phải ramp.

### 5.3 Khuyến nghị (không merge branch nào)

1. **Vòng tiếp theo: hiệu chuẩn turn-cap, không tắt nó.** Branch mới, 1 biến/branch: (i) TURN_MAX 300 → 450 hoặc 600 deg/s; (ii) TURN_K 2,0 → 3,0 hoặc 4,0 (cap nới khi chạy nhanh); (iii) nới D_PIVOT 3,0 → 4,0/5,0 m (pivot snap heading sớm hơn, cắt orbit). A/B cùng 3 seed + suite, chọn giá trị nào kéo stand về gần L5c mà không phá goals/save/throw-in như branch (b).
2. **Song song: nới vAllow một phần, không tắt hẳn.** Branch mới: ABRAKE 4,0 → 6,0 hoặc 8,0 (cap vAllow cao hơn) — kỳ vọng lấy lại một phần +58% của (a) mà không đẩy offsides lên 23.
3. **Giữ nguyên snap-reset §4.5 và TAU_DEC 0,25 s** — hai nghi phạm này được minh oan; đụng vào chỉ tệ hơn.
4. **Điều tra test amend-D T5** (retreat receiver held at the line): fail mới ở cả (a) và (b) nhưng PASS ở baseline/(c)/(d). Mọi thay đổi arrival đều có thể động tới nó — vòng hiệu chuẩn turn-cap/vAllow phải theo dõi test này, và nếu nó fail thì xem là test cần hiệu chuẩn lại hay cơ chế thật sự hỏng.
5. **Không mở branch kết hợp (a+b) trước khi hiệu chuẩn xong từng cái** — hiệu ứng chồng (152%) nghĩa là kết hợp mù sẽ không biết phần nào gây ra tác dụng phụ nào.
6. **M1 anchor fix (P1) và L6 vẫn theo hàng đợi cũ** — vòng này chỉ chẩn đoán ramp, không thay đổi thứ tự đó.

### 5.4 Trạng thái vòng

- Chẩn đoán xong 4/4 branch, mỗi branch đủ cặp A/B + suite. Baseline v10 không đổi (repo đã checkout về main `94697f0` sau khi chạy xong — xác nhận ở §6).
- ☐ Not done — vòng này là chẩn đoán, không có deliverable để merge/deploy. Không ghi green_bug_free.

## 6. Evidence

- Cycle dir: `cycles/cycle-ramp-branches-2026-11-08/` — `apply-ablation.py`, `measure-headline.ts`, `measure-lead.ts`, `headline-*.json/.log`, `lead-*.json/.log`, `suite-*.log`.
- Baseline commit: `94697f0`. Branches: `diag/ramp-novalow` (`417a286`), `diag/ramp-noturncap` (`409638e`), `diag/ramp-nosnapreset` (`c3e1274`), `diag/ramp-slowdecel` (`11e76fd`). Tất cả local only, không push. Working tree trả về main `94697f0` sau khi chạy xong (sim.ts md5 `d91d11b6b410e4e96d8c7f3628b3dd67` — khớp baseline).
- Suite logs: `suite-baseline.log` (164/168), `suite-novalow.log` (163/168), `suite-noturncap.log` (163/168), `suite-nosnapreset.log` (162/168), `suite-slowdecel.log` (159/168).
- Đối chiếu: `cycles/cycle-l8-accel-ramp-2026-11-07/DIAG-L8-v10-REGRESSION.md`, `measure-l8-ab-headline.json` / `measure-l8-ab-lead.json` (P0).
