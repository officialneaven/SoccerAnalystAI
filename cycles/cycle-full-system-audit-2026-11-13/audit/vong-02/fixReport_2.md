# Fix report vòng 2 — sửa 3 findings của QC độc lập vòng 2 (cycle-full-system-audit-2026-11-13)

- **Ngày**: 13/11/2026 (~20:41–20:44 +07)
- **Người sửa**: Fixer round 2 (subagent riêng, không viết audit, không viết evidence vòng 1)
- **Đối tượng**: `audit/vong-02/audit_2.md` (177 dòng, verdict FAIL — 0 blocker, 1 major, 2 minor: F-QC2-01..F-QC2-03)
- **Phạm vi**: chỉ sửa 3 file trong cycle này — `EVIDENCE-CYCLES-DECISIONS.md`, `AUDIT-SYSTEM.md`, `CYCLE-README.md`. Không đụng engine code, design, hay bất kỳ file nào ngoài cycle dir. Không commit/push/deploy.
- **Kết quả**: **3/3 findings đã sửa** (F-QC2-01 major, F-QC2-02 minor, F-QC2-03 minor). Không thêm finding mới, không đổi bottleneck ranking, conflict conclusion, hay cleared item nào.

## C15 — Kiểm tra instruction (đọc lại cả hai nguồn trước khi sửa)

- Mirror local `~/workspace/instruction/AGENTS.md`: md5 `a97ea92186d5745812e84744b34c8b77`, mtime 2026-10-16 04:12 UTC → **ngày mirror đã đọc: 2026-10-16**.
- Repo `officialneaven/instructions` (bản copy local `~/workspace/instructions-repo/AGENTS.md`): md5 `98de8ce905c281787ebf7922cecdebeb`, mtime 2026-10-07 — tài liệu khác (framework 8 agent + CHU-TRINH), **không phải mâu thuẫn**.
- **Không có mâu thuẫn instruction.**
- Ghi chú trung thực về nguồn Drive: session subagent này không có browser task và không có Drive CLI trong `/opt/hatch/bin/`, nên không tải trực tiếp lại file Drive trong vòng này. Chuỗi tin cậy: md5 của mirror khớp từng byte với md5 mà QC vòng 2 đã verify bằng cách tải trực tiếp từ Drive trong cùng ngày (file id `1aQWgjL1Yx-7vc0taSG4JK_-VTlD9uvOk`, 6.896 B, tải ~21:40–22:30 +07), và mirror không đổi từ đó tới nay (cùng md5). Nếu QC vòng 3 muốn siết, nó có thể tải lại Drive và đối chiếu md5 này.

## §0. Adjudication verification — tự kiểm lại 3 claim load-bearing của QC2 từ disk

Cả ba claim đều **ĐÚNG**. Chi tiết đọc (không copy mù số 38/28/391):

### (a) L8 QC-2 = PASS — ĐÚNG

- `cycles/cycle-l8-accel-ramp-2026-11-07/QC-DRAFT-L8-2.md:7`: "**Verdict: PASS (không còn Chặn)** — implement được SAU KHI áp 7 amendment M-new-01→07". Cùng file :145 lặp lại "## Verdict: PASS (không còn Chặn)".
- Cross-check 1 — `QC-DRAFT-L8-3.md:5`: "Checklist: `QC-DRAFT-L8-2.md` (md5 `7a3df504…`, verdict PASS — 0 Chặn / 7 Cần sửa / 4 Khuyến nghị)".
- Cross-check 2 — `FIX-QC-L8-2.md:1` (tiêu đề: "…(QC-DRAFT-L8-2.md, verdict PASS)") và `:5`: "verdict PASS — 0 Chặn / 7 Cần sửa / 4 Khuyến nghị".
- Hệ quả: L8 = 8 PASS / 2 FAIL (QC-1 FAIL, QC-2 PASS, QC-3 FAIL, QC-4..10 PASS). Fixer round 1 ghi "QC-1/2/3 FAIL" là sai.

### (b) 8h hour03 = PASS CÓ ĐIỀU KIỆN, không finding chặn — ĐÚNG

- Đọc toàn file `cycles/cycle-8h-improvement-2026-10-31/runs/qc-independent-hour03-2026-11-01.md` (61 dòng).
- Verdict cuối :57: "## Verdict tổng: PASS CÓ ĐIỀU KIỆN". :58: "Tất cả 7 claim trong phạm vi TV + close + mobile đều PASS, trừ một sub-claim diễn đạt sai … và hai finding mới F1 … + F2 …".
- F1 (:36): "mức trung bình-thấp", ngoài phạm vi TV/close, "không chặn verdict TV/close".
- F2 (:43): "mức thấp, cosmetic" (select mobile bị cắt chữ).
- `grep -c 'cần sửa chặn'` trong file = **0** — cụm "2 findings Cần sửa chặn F1/F2" trong §5.1 cũ là bịa thêm mức độ, như QC2 nói.
- Hệ quả: 8h = 2 PASS / 0 FAIL. Evidence row 1 bảng cycle (hour03 "PASS CÓ ĐIỀU KIỆN") đã đúng từ đầu — §5.1 cũ tự mâu thuẫn với chính nó.

### (c) Real-speed findings = 19, không phải 12 — ĐÚNG (đếm từng item trong findings section)

Rule áp: đếm theo findings section của từng file; notes/nits và re-verification loại; "Quan sát" tách riêng dưới heading riêng thì loại; item nằm trong findings section kèm hướng xử lý thì đếm.

| File | Items trong findings section | Đếm |
|---|---|---|
| `qc-c1.md` | M1, M2 là findings; M3 ghi rõ "**không phải finding C1**" → loại | **2** |
| `qc-c2.md` | M1 duy nhất | **1** |
| `qc-d1.md` | F1–F7 ("## Finding (tất cả minor, không đổi verdict)") | **7** |
| `qc-d2.md` | F1 + M1–M4 (5 items dưới "## Finding đã sửa bởi parent") | **5** |
| `qc-d3.md` | M1 duy nhất; O1/O2 dưới "## Quan sát (không phải finding, không cần sửa)" → loại | **1** |
| `qc-d4.md` | M1, M2, M3 (cả 3 dưới "## Finding: không có finding chặn. Minor — xử lý bởi parent") | **3** |
| **Tổng** | | **19** |

- Về d4-M3 (borderline, ghi rõ cách đếm): M3 ghi "Quan sát có sẵn từ trước, KHÔNG phải lỗi D4", NHƯNG nó nằm trong findings section (không phải dưới heading "Quan sát" riêng như O1/O2 của d3) và kèm hướng xử lý ("gộp sửa comment + xem xét align ngưỡng 0.33m vào lần sửa tiếp theo"). Theo rule đếm-theo-findings-section thì đếm (d4 = 3, tổng 19). Nếu áp rule chặt hơn (loại quan sát có sẵn) thì d4 = 2 và tổng = **390** — khoảng dao động 390–391 đã ghi vào §5.1 mới, vòng sau khỏi tranh cãi lại.
- Fixer round 1 đếm 12 vì chỉ đếm 1 cho mỗi file c1/d2/d4 dù findings section liệt kê 2/5/3 items — không nhất quán với chính rule của fixer.

### Kiểm số học tổng thể (tự cộng lại)

- Original 54 theo bảng adjudication §2.2: PASS 3+1+1+1+1+1+1+8+2+1+1+6+2 = **29**; FAIL 2+1+1+1+1+3+5+2+5+3+1+0+0 = **25**; 29+25 = 54 ✓.
- Missed 12 = 9 PASS / 3 FAIL (cả ba bên đồng ý, QC2 xác nhận từng file).
- **Tổng: 29+9 = 38 PASS, 25+3 = 28 FAIL, 38+28 = 66**; 28/66 = 42,4% ≈ **42% FAIL** ✓.
- Findings original 54: 20+9+7+11+9+15+24+58+11+58+55+19+2 = **298** ✓ (tự cộng).
- Cầu nối: 233 + 90 − 25 + 93 = 391 (233+90=323; 323−25=298; 298+93=391) ✓; mean 391/66 ≈ **5,9/round** ✓.
- QC round 1 (39/27) so với tally này (38/28): lệch đúng **1 file** (giữ headline 30/24 sai của audit cho original 54) — §5.1 mới đã sửa câu "lệch 3 file" của fixReport_1 thành "lệch 1 file".

## §1. F-QC2-01 (major) — tally sửa thành 66 / 38 PASS / 28 FAIL (42% FAIL) / 391, mean ~5,9

Áp tại đủ 7 vị trí QC2 nêu (file:line trước → sau):

1. `EVIDENCE-CYCLES-DECISIONS.md:16` — `**66 files: 36 PASS / 30 FAIL** (see §5; corrected in fixReport_1 — the audit missed 12 verdict files)` → `**66 files: 38 PASS / 28 FAIL (42% FAIL)** (see §5; corrected in fixReport_2 — the audit missed 12 verdict files; fixReport_1's 36/30 was wrong: L8 QC-2 and 8h hour03 are PASS)`.
2. `EVIDENCE-CYCLES-DECISIONS.md:17` — `**384 across 66 rounds, mean ~5.8/round** (new findings only; re-verifications not double-counted)` → `**391 across 66 rounds, mean ~5.9/round** (new findings only; re-verifications not double-counted; corrected in fixReport_2 — fixReport_1 counted real-speed 12 instead of 19)`.
3. `EVIDENCE-CYCLES-DECISIONS.md:236` (§5.1 verdicts bullet, toàn dòng) — `36 PASS / 30 FAIL (45% FAIL)` → `38 PASS / 28 FAIL (42% FAIL)`; `8h hour03 FAIL (2 findings Cần sửa chặn F1/F2)` → `8h hour03 PASS CÓ ĐIỀU KIỆN (F1 medium-low, F2 low/cosmetic, neither blocking)`; câu "two of its category counts were wrong — L8 is 7 PASS / 3 FAIL … and 8h is 1 PASS / 1 FAIL … (hour03 FAILs)" → "headline slip — the breakdown itself was right: L8 8 PASS / 2 FAIL with QC-2 PASS, 8h 2 PASS / 0 FAIL with hour03 PASS CÓ ĐIỀU KIỆN" + câu mới "fixReport_1's 36/30 was wrong in the other direction: it flipped two PASS verdicts to FAIL (L8 QC-2, 8h hour03)"; "QC round 1's 39/27 differs … by 3 files" → "differs … by 1 file (QC kept the audit's 30/24 headline for the original 54)"; "reported in fixReport_1 §F-QC-01" → "reported in fixReport_2 §F-QC2-01".
4. `EVIDENCE-CYCLES-DECISIONS.md:237` (§5.1 findings bullet, toàn dòng) — `384 across 66 rounds → mean ~5.8` → `391 across 66 rounds → mean ~5.9`; `real-speed 12, 8h 2 (original 54 = 291)` → `real-speed 19 (c1 2, c2 1, d1 7, d2 5, d3 1, d4 3), 8h 2 (original 54 = 298)`; cầu nối `233 + 83 … = 291; 291 + 93 (missed 12) = 384` → `233 + 90 … = 298; 298 + 93 (missed 12) = 391` (kèm "real-speed 19" trong liệt kê 90); thêm ghi chú borderline d4-M3 (đếm → 391; rule chặt hơn → 390); `This 384 is a NEW-findings count` → `This 391 is a NEW-findings count`.
5. `EVIDENCE-CYCLES-DECISIONS.md:341` (Appendix) — `(corrected in fixReport_1):** QC verdict tally (**66 files, 36 PASS / 30 FAIL**, 384 new findings — … miscounted L8/8h/mapping/line-hold — see §5.1)` → `(corrected in fixReport_2):** QC verdict tally (**66 files, 38 PASS / 28 FAIL (42% FAIL)**, 391 new findings — … miscounted L8/8h/mapping/line-hold; fixReport_1's 36/30/384 was also wrong — it flipped L8 QC-2 and 8h hour03 to FAIL and undercounted real-speed 12 vs 19 — see §5.1)`.
6. `AUDIT-SYSTEM.md:269-270` (B-11) — `66 QC/audit files counted: 36 PASS / 30 FAIL (45% FAIL); 384 new findings raised across 66 rounds, mean ~5.8/round (method in EVIDENCE-CYCLES-DECISIONS.md §5.1, corrected in fixReport_1)` → `66 QC/audit files counted: 38 PASS / 28 FAIL (42% FAIL); 391 new findings raised across 66 rounds, mean ~5.9/round (method in EVIDENCE-CYCLES-DECISIONS.md §5.1, corrected in fixReport_2)`.
7. `AUDIT-SYSTEM.md:448` — `the QC tally (66 files, 36 PASS / 30 FAIL, 384 new findings — corrected in fixReport_1)` → `the QC tally (66 files, 38 PASS / 28 FAIL, 391 new findings — corrected in fixReport_2)`.

Verify sau sửa: grep `36 PASS|30 FAIL|45% FAIL|hour03 FAIL|Cần sửa chặn|7 PASS / 3 FAIL|1 PASS / 1 FAIL` trong 2 file evidence + AUDIT-SYSTEM = 0 hit (trừ các câu nhắc lại lịch sử "fixReport_1's 36/30/384 was also wrong" — đó là ghi chú về sai lầm cũ, không phải số hiện hành). Grep `38 PASS / 28 FAIL|391|5.9|42% FAIL` = có mặt đúng 7 vị trí trên.

## §2. F-QC2-02 (minor) — đóng dứt điểm F-QC-02: fixReport_7.md tồn tại

Verify trước sửa: `cycles/cycle-line-hold-2026-11-13/audit/vong-07/fixReport_7.md` tồn tại trên disk — **195 dòng, 24.527 B, mtime 12:48 UTC (= 19:48 +07)**. Khớp QC2.

1. `EVIDENCE-CYCLES-DECISIONS.md:254` (§5.3, row vong-07) — `| Line-hold vong-07 (FAIL, 13 findings) | ❌ none — fix round in flight, uncommitted | **The one genuine open loop.** Task brief anticipated this ("may not exist yet — note as a status fact, do not write it"). Status fact confirmed: \`audit/vong-07/\` contains only \`audit_7.md\` (27,116 bytes, 12:29 13/11) |` → `| Line-hold vong-07 (FAIL, 13 findings) | ✅ \`fixReport_7.md\` exists (195 lines, appeared 19:48 +07 during the audit; fix round in flight, uncommitted) | **Not an open loop** — the fix report exists; the fix round itself is still in flight, uncommitted |`.
2. `EVIDENCE-CYCLES-DECISIONS.md:334` — `Only vong-07's is genuinely missing.` → `No fixReport is genuinely missing (vong-07 HAS fixReport_7.md — 195 lines, appeared 19:48 +07 during the audit; vong-06 owes none).`
- §0 :18 ("0 genuine open loops") đã đúng từ fixReport_1, không cần chạm. Verify sau sửa: grep `genuinely missing` chỉ còn câu mới ở :334 (dạng phủ định); không còn chỗ nào nói vong-07 thiếu file.

## §3. F-QC2-03 (minor) — CYCLE-README.md:87–88

1. `CYCLE-README.md:87-88` — `Top bottleneck: the decision queue (25+ open).` → `Top bottleneck: the decision queue (~21 awaiting Danny, 25 rows).` (phần còn lại của dòng — "Top new conflict: two PL 2026/27 universes…" — giữ nguyên).
- Kiểm các số khác trong CYCLE-README cùng đợt: grep toàn file cho tally/decision-count — chỉ còn "25 ranked conflicts" (:85, đúng: X-01..X-25) và "12 ranked bottlenecks" (:84–85, đúng: B-01..B-12). Không có tally 66/38/28/391 trong file này nên không còn gì phải sửa theo cùng correction.
- Ghi chú ngoài phạm vi (KHÔNG sửa, để QC3 xem): CYCLE-README ghi `AUDIT-SYSTEM.md` là "463 lines" nhưng `wc -l` hiện tại là 464 — lệch 1 dòng, có thể do fix round 1 chạm 5 vị trí trong AUDIT-SYSTEM. Đây không phải tally/decision-count nên vòng này không đổi, chỉ ghi lại.

## §4. Còn lại

- **Không còn finding nào của QC2 chưa đóng.** F-QC2-01 (major) + F-QC2-02 + F-QC2-03 (minor) đều đã sửa và verify bằng grep + đọc lại file gốc.
- **Không đổi**: bottleneck ranking (B-01..B-12), conflict conclusions (X-01..X-25, incl. X-04/X-06), cleared items, severity của bất kỳ item nào. Không thêm finding hay claim mới.
- **Không chạm**: engine code, design, các file verdict gốc dưới `cycles/`, các file ngoài cycle dir. Chỉ 3 file trong cycle này bị sửa + file fix note này được viết mới.
- **Không commit/push/deploy.**
- **Chuyển QC vòng 3**: verify riêng (i) 7 vị trí tally đã ghi 38/28/391, (ii) 2 vị trí fixReport_7.md đã đóng, (iii) CYCLE-README :87–88 đã ghi ~21, (iv) đọc lại 3 file gốc của adjudication (QC-DRAFT-L8-2.md:7, qc-independent-hour03-2026-11-01.md:57, qc-c1/d2/d4 findings sections) nếu muốn kiểm độc lập lần nữa. Bài học ghi lại cho vòng fix tally sau này (kế thừa QC2 §6): đếm verdict PHẢI đọc verdict line từng file (không suy từ severity, "PASS CÓ ĐIỀU KIỆN" vẫn là PASS); đếm findings PHẢI đếm từng item trong findings section (không đếm "1 file = 1 finding").
