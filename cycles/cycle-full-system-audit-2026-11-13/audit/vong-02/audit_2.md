# Audit vòng 2 — QC độc lập: verify fix round 1 + adjudicate tally (cycle-full-system-audit-2026-11-13)

- **Ngày**: 13/11/2026 (~21:40–22:30 +07)
- **Người audit**: QC độc lập vòng 2 (subagent riêng, không viết audit, không viết evidence, không viết fixReport_1)
- **Đối tượng**: `cycles/cycle-full-system-audit-2026-11-13/audit/vong-01/fixReport_1.md` (159 dòng) + các vị trí đã sửa trong `EVIDENCE-CYCLES-DECISIONS.md`, `AUDIT-SYSTEM.md`, `EVIDENCE-ENGINE.md` + toàn bộ 66 file verdict dưới `cycles/` (đọc lại từ disk để adjudicate)
- **Bar áp cho verdict**: PASS = 0 blocker + 0 major + 0 minor mở (cùng bar QC vòng 6–7 line-hold và QC vòng 1)
- **Phạm vi**: verify từng fix của round 1 có thật tại file:line đã nêu không; adjudicate bất đồng tally fixer vs QC round 1 bằng cách đọc lại file verdict gốc; kiểm lỗi mới do fix gây ra. Chỉ ghi findings — không sửa file nào khác.
- **Không sửa**: không file audit/evidence nào bị chạm vào trong vòng này; chỉ file này được viết mới. Không commit/push/deploy; git chỉ đọc.

## C15 — Kiểm tra instruction (đọc lại cả hai nguồn trước khi audit)

- Drive `.instruction/AGENTS.md`: **tải trực tiếp từ Drive và verify** (file id `1aQWgjL1Yx-7vc0taSG4JK_-VTlD9uvOk`, 6.896 B, tải trong vòng này), md5 `a97ea92186d5745812e84744b34c8b77` = md5 của mirror local `~/workspace/instruction/AGENTS.md`. Mirror date **2026-10-16** (mtime 2026-10-16 04:12 UTC).
- Repo `officialneaven/instructions` (bản copy local `~/workspace/instructions-repo/AGENTS.md`): md5 `98de8ce905c281787ebf7922cecdebeb` — khác mirror vì là tài liệu khác (framework 8 agent + CHU-TRINH), **không phải mâu thuẫn**.
- **Không có mâu thuẫn instruction.** Nội dung nguồn Drive đã đọc (QC độc lập kiểm chứng, không tự approve, không ghi `☑ Done` / `green_bug_free` khi còn finding mở — C15: ghi ngày mirror đã đọc trong báo cáo).

## Verdict: **FAIL** — 0 blocker, **1 major**, **2 minor**

Fix round 1 đóng đúng 3/5 findings (F-QC-03, F-QC-04, F-QC-05 — đã verify tại file:line),
nhưng **F-QC-01 được sửa bằng một tally khác cũng sai** (36/30/384 thay cho 38/28/391),
và **F-QC-02 chỉ sửa một nửa** (§5.3 + :334 vẫn nói `fixReport_7.md` không tồn tại,
mâu thuẫn trực tiếp với §0 vừa sửa). Tally đúng mà vòng này đứng sau (đọc lại từng
file verdict — xem §2): **66 file / 38 PASS / 28 FAIL (42% FAIL) / 391 new findings**.

## §1. Bảng verify — 5 fix của round 1

| # | Fix | Vị trí đã nêu | Kiểm chứng trên disk | KQ |
|---|---|---|---|---|
| V-01 | F-QC-01: tally 54→66, 30/24→36/30, ~233→384 | `EVIDENCE-CYCLES-DECISIONS.md:16,17,235-237,341`; `AUDIT-SYSTEM.md:269-270,447` | Các sửa **có mặt đúng vị trí và đúng chữ** như fixReport mô tả (§0 :16–17, §5.1 :235–237, :341, B-11 :269–270, :447). **Nhưng các số đã ghi là SAI** (xem F-QC2-01): tally đúng là 38/28/391, không phải 36/30/384. Fix đã áp nhưng mang số sai | **FAIL — F-QC2-01 (major)** |
| V-02 | F-QC-02: `fixReport_7.md` tồn tại | `EVIDENCE-CYCLES-DECISIONS.md:18,52,343` | :18 ("0 genuine open loops"), :52 (cycle-20 row), :343 (Appendix) **đã sửa đúng**. Nhưng **:254 (§5.3) và :334 vẫn stale** — xem F-QC2-02. File `fixReport_7.md` tự verify trên disk: tồn tại, 195 dòng, 24.527 B, mtime 12:48 UTC | **PARTIAL — F-QC2-02 (minor)** |
| V-03 | F-QC-03: C9 "no contradiction" | `EVIDENCE-ENGINE.md:115-117,134` | :115–117 title "(CORRECTED — no contradiction)", severity minor, resolves by re-run; :134 known-defects row đã sửa theo đúng bản "After" của fixReport. Đã đọc trực tiếp | **PASS — đóng** |
| V-04 | F-QC-04: headline ~21 (25 rows) | `AUDIT-SYSTEM.md:38,59-61,346`; `EVIDENCE-CYCLES-DECISIONS.md:19,289` | :38 exec summary, :59–61 B-01, :346 condensed queue, :19 §0, :289 B-1 row — **tất cả đã sửa đúng** thành "~21 decisions awaiting Danny (25 queue rows...)". Queue 25 hàng đã đếm ở QC-1 (V-02), không đếm lại ở vòng này; "~21" là số trung thực (item 2 đã quyết, item 3 decided-not-committed, item 21 agent work, items 22–23 follow F-01) | **PASS — đóng** (trừ leftover CYCLE-README, xem F-QC2-03) |
| V-05 | F-QC-05: row 5 4,6M → ~2,7M | `EVIDENCE-CYCLES-DECISIONS.md:117` | :117 đã sửa đúng: "(i) Optimise `perceivedMate` (~2,7M calls/match — đo thật ≈2,90M; ...)". Các số còn lại trong hàng không đổi, đúng. Các "4.6M" còn lại (`AUDIT-SYSTEM.md:98,441`, `EVIDENCE-ENGINE.md:40`, `CYCLE-README.md:87`) đều là **trích dẫn lịch sử** về phép tính sai của QC7 ("QC7's '~4.6M (86 pairs)' was wrong arithmetic") — đúng như fixReport nói, không cần sửa | **PASS — đóng** |

## §2. Adjudication — tally nào đứng (đọc lại từng file verdict)

### 2.1 Phương pháp (kế thừa fixer, kiểm lại từng điểm)

- **Population:** `find cycles/ -iname "*qc*.md" -o -iname "audit_*.md"` = **77 file** (tự chạy lại trong vòng này, khớp cả QC-1 lẫn fixer) = 66 verdict + 10 fix report không verdict + 1 self-report (`audit/vong-01/audit_1.md` của chính cycle này). 10 file không verdict đã kiểm từng file: `FIX-QC-v3.md`, `FIX-QC-L8-1..7.md`, `FIX-QC-ORBIT.md`, `FIX-QC-STEP7.md` — tất cả chỉ trích lại verdict của QC round tương ứng, không render verdict riêng của mình. Population **66 là đúng** (audit sót 12 file — cả QC-1, fixer và vòng này đều đồng ý).
- **Verdict:** đọc verdict line của từng file, theo bar mà chính vòng đó áp (own-bar rule của fixer — vòng này giữ nguyên rule này vì nó là rule duy nhất đọc được từ file).
- **Findings:** new findings mỗi vòng, như file tự nêu ở verdict/conclusion/findings section; "ghi chú"/notes và nits loại; re-verification của vòng trước không đếm mới. Rule này của fixer là nhất quán — vòng này áp đúng rule đó và kiểm lại từng con số.

### 2.2 PASS/FAIL — fixer sai 2 file, QC-1 sai 1 file, audit sai 1 file

**Bảng adjudication (original 54 — đọc verdict line từng file):**

| Family | Verdict từng file (tự đọc) | PASS | FAIL |
|---|---|---|---|
| mapping | QC-1 FAIL, QC-2 PASS, QC-3 FAIL ("VERDICT CHUNG: ❌ FAIL (hẹp — chỉ phần mới)"), QC-4 PASS, QC-5 PASS | 3 | 2 |
| carrier | QC-1 FAIL ("1 finding chặn (B1), 8 finding không chặn"), QC-2 PASS | 1 | 1 |
| amend-A | A-1 FAIL, A-2 PASS | 1 | 1 |
| amend-B | B-1 FAIL ("2 finding chặn, 9 finding không chặn"), B-2 PASS | 1 | 1 |
| amend-C | C-1 FAIL ("1 finding chặn (B1)"), C-2 PASS | 1 | 1 |
| amend-D | D-1 FAIL, D-2 FAIL ("1 finding chặn mới (B3) + 3 finding không chặn"), D-3 FAIL ("2 findings chặn mới (B4, B5)"), D-4 PASS | 1 | 3 |
| amend-E | E-1 FAIL (2+8), E-2 FAIL (1+3), E-3 FAIL (1+1), E-4 FAIL (1+3), E-5 FAIL (1+1), E-6 PASS (0 chặn, 2 không chặn) | 1 | 5 |
| **L8** | QC-1 FAIL (4 Chặn), **QC-2 PASS**, QC-3 FAIL (1 Chặn C-3-01), QC-4 PASS, QC-5 PASS, QC-6 PASS, QC-7 PASS, QC-8 PASS ("0 finding mới"), QC-9 PASS, QC-10 PASS | **8** | **2** |
| line-hold | vong-01 FAIL (15), vong-02 FAIL (12), vong-03 PASS ("Kết quả: PASS (theo cổng "0 Chặn")"), vong-04 FAIL (6 mới), vong-05 FAIL (1 mới), vong-06 PASS, vong-07 FAIL (13) | 2 | 5 |
| P1 design | QC-1 FAIL, round2 FAIL, round3 FAIL, round4 PASS ("KHÔNG CÒN CHẶN") | 1 | 3 |
| pose | pose-1 FAIL (1 blocking + 10 non-blocking), pose-2 PASS | 1 | 1 |
| real-speed | c1 PASS, c2 PASS, d1 PASS, d2 PASS, d3 PASS, d4 PASS | 6 | 0 |
| **8h** | **hour03 PASS ("Verdict tổng: PASS CÓ ĐIỀU KIỆN")**, hour05 PASS ("Verdict tổng: PASS cho F1 + F2") | **2** | **0** |
| **Original 54** | | **29** | **25** |

**Hai file fixer đọc sai (cả hai đều vi phạm chính own-bar rule của fixer — "verdict as stated"):**

1. **L8 QC-2 = PASS, không phải FAIL.** Verdict line `QC-DRAFT-L8-2.md:7`: "**Verdict: PASS (không còn Chặn)** — implement được SAU KHI áp 7 amendment M-new-01→07". Xác nhận chéo 2 nguồn độc lập: `QC-DRAFT-L8-3.md:5` trích "verdict PASS — 0 Chặn / 7 Cần sửa / 4 Khuyến nghị" và `FIX-QC-L8-2.md:5` ghi "verdict PASS". Fixer ghi "QC-1/2/3 FAIL" là sai — QC-2 nói PASS bằng chữ. L8 đúng là **8 PASS / 2 FAIL**, khớp số category của chính audit (không phải 7/3 của fixer).
2. **8h hour03 = PASS CÓ ĐIỀU KIỆN, không phải FAIL.** Đã đọc toàn file `qc-independent-hour03-2026-11-01.md`: verdict cuối "## Verdict tổng: PASS CÓ ĐIỀU KIỆN — Tất cả 7 claim trong phạm vi TV + close + mobile đều PASS, trừ một sub-claim diễn đạt sai... và hai finding mới F1 + F2". F1 là "mức trung bình-thấp", ngoài phạm vi TV/close, "không chặn verdict TV/close"; F2 là "mức thấp, cosmetic". **Không finding nào là "Cần sửa chặn"** — cụm "2 findings Cần sửa chặn F1/F2" trong §5.1 đã sửa là bịa thêm mức độ. 8h đúng là **2 PASS / 0 FAIL**, khớp số category của chính audit. (Lưu ý: evidence row 1 bảng cycle vẫn ghi hour03 "PASS CÓ ĐIỀU KIỆN" — câu đó đúng từ đầu và fixer đã không đụng tới, nên giờ evidence tự mâu thuẫn nội bộ: row 1 nói PASS, §5.1 nói FAIL.)

**Missed 12 — split 9 PASS / 3 FAIL, cả ba bên đồng ý, vòng này xác nhận từng file:**
scratch-qc-v1 FAIL (11 Chặn, không verdict line — FAIL by rule), scratch-qc-v3 PASS, step7 PASS, step7-fix PASS, step6 PASS, partial PASS ("Tổng thể | PASS"), implement-orbit PASS, design-orbit FAIL, recheck FAIL ("❌ FAIL (CÓ ĐIỀU KIỆN)"), recheck2 PASS, ramp PASS, calib PASS.

**Tally cuối cùng vòng này đứng sau: 66 file / 38 PASS / 28 FAIL (42% FAIL).**
Original 54 = 29/25; missed 12 = 9/3.

**So sánh ba bộ đếm (sai số so với sự thật 38/28):**

| Bộ đếm | PASS/FAIL | Sai số |
|---|---|---|
| Audit (headline) | 30/24 | PASS +1, FAIL −1 (slip: breakdown của chính audit cộng ra 29 PASS — xem dưới) |
| QC round 1 | 39/27 | PASS +1, FAIL −1 (giữ nguyên headline sai của audit) |
| Fixer (fixReport_1) | 36/30 | PASS −2, FAIL +2 (lật sai 2 verdict PASS thành FAIL) |

Nghĩa là: **fixer làm tally PASS/FAIL tệ hơn QC-1** (sai 2 file thay vì 1), trong khi tuyên bố sửa nó. Breakdown per-category của chính audit (L8 8 PASS, 8h 2 PASS, các family còn lại như bảng trên) cộng ra 29 PASS — đúng sự thật; chỉ headline 30/24 của audit là slip. Fixer đúng khi chỉ ra slip đó, nhưng sai khi "sửa" breakdown.

### 2.3 Findings — fixer đúng hướng, sai con số: 384 → 391

**Per-category đã verify từng file (original 54):**

| Family | Findings (tự đếm từ findings section) | Ghi chú verify |
|---|---|---|
| mapping | 20 | QC-1 = 14 (F-C1–C5 + F-N1–N6 + F-R1–R3, đếm từ bảng findings); QC-2 = 0 mới; QC-3 = 4 (F-N7, F-N8, F-R5, F-R6); QC-4 = 1 mới (F-R7); QC-5 = 1 mới (F-R8) |
| carrier | 9 | QC-1 = 9 (B1 + N1–N8, đếm section); QC-2 = 0 mới (9 điểm re-verify) |
| amend-A | 7 | A-1 = 7 (B1, B2 + N1–N5); A-2 = 0 |
| amend-B | 11 | B-1 = 11 (2 Chặn + 9, verdict line); B-2 = 0 |
| amend-C | 9 | C-1 = 9 (B1 + N1–N8); C-2 = 0 |
| amend-D | 15 | D-1 = 9 (B1, B2 + N1–N7 — theo trích D-2); D-2 = 4 (B3 + N8–N10); D-3 = 2 (B4, B5); D-4 = 0 |
| amend-E | 24 | E-1 10 (2+8), E-2 4 (1+3), E-3 2 (1+1), E-4 4 (1+3), E-5 2 (1+1), E-6 2 (N1, N2) — cộng từ verdict line từng file |
| L8 | 58 | 16+11+8+4+6+1+2+0+9+1 — khớp chéo giữa các vòng (QC-2 trích QC-1 16; QC-3 trích QC-2 11; QC-5 trích QC-4 4; QC-6 trích QC-5 6; QC-7 trích QC-6 1; QC-8 trích QC-7 2; QC-10 trích QC-9 9) |
| line-hold | 58 | 15+12+11+6+1+0+13 — đọc từ "Findings mở"/"Tổng findings mới" từng audit file |
| P1 design | 55 | 24+13+9+9 — QC-1 = 24 (5 Chặn + 13 Cần sửa + 6 Khuyến nghị, theo trích round2); round2 = 13 (3+6+4, theo trích round3); round3 = 9 (2+2+5, theo trích round4); round4 = 9 (5 Cần sửa C23–C27 + 4 Khuyến nghị R16–R19) |
| pose | 11 | pose-1 = 11 (1 blocking + 10 non-blocking); pose-2 = 0 mới (3 nits loại) |
| **real-speed** | **19** | **c1 = 2, c2 = 1, d1 = 7, d2 = 5, d3 = 1, d4 = 3 — xem chi tiết dưới** |
| 8h | 2 | hour03 = 2 (F1 + F2); hour05 = 0 ("Một quan sát không chặn", không phải finding) |
| **Original 54** | **298** | (fixer nói 291 — sai ở real-speed) |

**Real-speed 19, không phải 12 — đây là điểm fixer đếm sai (đọc lại từng findings section):**

| File | Items trong "## Finding" | Đếm đúng | Fixer ghi |
|---|---|---|---|
| qc-c1.md | M1, M2 là findings; M3 ghi rõ "**không phải finding C1**" → loại | **2** | 1 |
| qc-c2.md | M1 duy nhất | 1 | 1 |
| qc-d1.md | F1–F7 (tất cả minor) | 7 | 7 |
| qc-d2.md | F1 + M1–M4 (5 items riêng biệt dưới "## Finding đã sửa bởi parent") | **5** | 1 |
| qc-d3.md | M1 duy nhất ("Quan sát" sau đó ghi rõ "không phải finding" → loại) | 1 | 1 |
| qc-d4.md | M1, M2, M3 (cả 3 dưới "## Finding", có hướng xử lý) | **3** | 1 |

Fixer đếm d1 đúng 7 minor nhưng chỉ đếm 1 cho mỗi file c1/d2/d4 dù findings section của chúng liệt kê 2/5/3 items — không nhất quán với chính rule của fixer. Về d4-M3 (borderline, ghi chú rõ): M3 là "Quan sát có sẵn từ trước, KHÔNG phải lỗi D4" nhưng vẫn nằm trong findings section kèm hướng xử lý ("gộp sửa comment + xem xét align ngưỡng") — vòng này đếm nó (rule: đếm theo findings section). Nếu áp rule chặt hơn (loại quan sát có sẵn), d4 = 2 và tổng = **390** — khoảng dao động chỉ 390–391, còn fixer 12 thì sai 6–7 trong mọi cách đọc.

**Missed 12 = 93 (khớp fixer):** v1 34 (headings QC-01..QC-34, đếm trực tiếp), v3 2, step7 6 (QC-B-01/B-02 + QC-R-01..R-04 — QC-1 đếm 3 là sai: số "3" trong file là "3/4 phân loại đứng", không phải số findings), step7-fix 5 (C-01, C-02 + R-01..R-03), step6 4 (QC-R-01..R-04), partial 6 (QC-B-01/02 + 4 Khuyến nghị), implement-orbit 11 (4 Cần sửa + 7 Khuyến nghị), design-orbit 14 (F1–F5 + R1–R9), recheck 4 (N1–N3 Cần sửa + N4 Khuyến nghị — verdict "SỬA 3 ĐIỂM MỚI" chỉ đếm 3 fix bắt buộc, không đếm N4; QC-1 đếm 3 là sai), recheck2 1 (O1), ramp 1 (QC-R-01; 2 "Lưu ý/Quan sát (không phải finding)" loại), calib 5 (4 Cần sửa + 1 Khuyến nghị).

**Tổng findings vòng này đứng sau: 298 + 93 = 391 (mean 391/66 ≈ 5,9/round).**

**Cầu nối từ ~233 của audit (sửa lại cầu nối của fixer):**
233 + 90 (các vòng audit loại — amend-A 7 + amend-C 9 + P1 design 55 + real-speed **19**) − 25 (mapping 24→20, carrier 18→9, amend-D 6→15, L8 76→58, line-hold 61→58) + 93 (missed 12) = **391**.
Fixer ghi 83 thay cho 90 vì real-speed 12 thay vì 19 — đó là chỗ duy nhất cầu nối của fixer sai số học. (233 + 83 − 25 + 93 = 384 của fixer tự cộng đúng, nhưng đầu vào 83 sai.)

**So sánh sai số findings:** audit ~233 (thiếu 158), QC-1 ≈322 (thiếu 69), fixer 384 (thiếu 7). Về findings thì fixer cải thiện lớn; về PASS/FAIL thì fixer tệ đi. Hai chiều phải đánh giá riêng — không được vì findings gần đúng mà cho qua verdict sai.

## §3. Findings vòng 2

### F-QC2-01 (major) — Tally đã "sửa" vẫn sai cả ba số: 36/30/384 thay cho 38/28/391

- **Vị trí**: `EVIDENCE-CYCLES-DECISIONS.md:16,17,236,237,341`; `AUDIT-SYSTEM.md:269-270,448` — toàn bộ 7 chỗ fixReport_1 đã chạm để ghi tally.
- **Sai ở đâu (3 lỗi độc lập):**
  1. **L8 QC-2 bị lật PASS → FAIL.** File nói PASS (3 nguồn xác nhận — xem §2.2). Hệ quả: PASS −1, FAIL +1.
  2. **8h hour03 bị lật PASS → FAIL + bịa mức độ.** File nói "PASS CÓ ĐIỀU KIỆN", F1 trung bình-thấp, F2 thấp/cosmetic. §5.1 :236 ghi "hour03 FAIL (2 findings Cần sửa chặn F1/F2)" — cả verdict lẫn severity đều sai. Hệ quả: PASS −1, FAIL +1. Thêm hệ quả: evidence giờ tự mâu thuẫn (row 1 bảng cycle :~40 nói hour03 "PASS CÓ ĐIỀU KIỆN" — đúng — trong khi §5.1 nói FAIL).
  3. **Real-speed đếm thiếu 7 findings.** 12 thay cho 19 (c1 1→2, d2 1→5, d4 1→3 — xem §2.3). Hệ quả: tổng findings −7; cầu nối 233+83−25+93 sai đầu vào (83 phải là 90).
- **Mức độ**: major — cùng loại với F-QC-01 (headline tally sai). Tally là số headline của §5, B-11 và báo cáo chính; vòng này không thể PASS khi chính số đã sửa vẫn sai.
- **Sửa**: đổi toàn bộ 7 vị trí trên thành **66 file / 38 PASS / 28 FAIL (42% FAIL) / 391 new findings, mean ~5,9/round**; §5.1 sửa lại: L8 = 8 PASS / 2 FAIL (QC-2 PASS), 8h = 2 PASS / 0 FAIL (hour03 PASS CÓ ĐIỀU KIỆN, F1/F2 không chặn), real-speed = 19 (c1 2, c2 1, d1 7, d2 5, d3 1, d4 3), original 54 = 298, cầu nối 233 + 90 − 25 + 93 = 391. Ghi rõ rule đếm và trường hợp borderline d4-M3 (390 nếu loại).

### F-QC2-02 (minor) — F-QC-02 chỉ sửa một nửa: §5.3 + :334 vẫn nói fixReport_7.md không tồn tại

- **Vị trí**: `EVIDENCE-CYCLES-DECISIONS.md:254` (§5.3, dòng bảng vong-07) và `:334` (ghi chú dưới bảng).
- **Thực tế**: :254 vẫn ghi "| Line-hold vong-07 (FAIL, 13 findings) | ❌ none — fix round in flight, uncommitted | **The one genuine open loop.** ... `audit/vong-07/` contains only `audit_7.md` (27,116 bytes, 12:29 13/11) |"; :334 vẫn ghi "Only vong-07's is genuinely missing." Trong khi fixer đã sửa :18, :52, :343 thành "0 genuine open loops — fixReport_7.md HAS...". File tồn tại thật trên disk (195 dòng, 24.527 B, mtime 12:48 UTC — tự verify). Evidence giờ **tự mâu thuẫn nội bộ**: §0 nói 0 open loop + file tồn tại; §5.3 nói vong-07 là open loop duy nhất vì thiếu file.
- **Mức độ**: minor — cùng loại với F-QC-02 gốc (staleness), nhưng lần này là fix dở dang + tự mâu thuẫn, nên phải đóng dứt điểm chứ không ghi chú.
- **Sửa**: :254 đổi thành fixReport_7.md ✅ exists (195 lines, appeared 19:48 +07; fix round in flight, uncommitted — không phải open loop vì thiếu file); :334 đổi "Only vong-07's is genuinely missing" thành "No fixReport is genuinely missing (vong-07 HAS fixReport_7.md; vong-06 owes none)".

### F-QC2-03 (minor) — CYCLE-README.md:87–88 vẫn giữ headline cũ "decision queue (25+ open)"

- **Vị trí**: `CYCLE-README.md:87-88` (Deliverables: "Top bottleneck: the decision queue (25+ open).").
- **Thực tế**: fixer ghi rõ trong fixReport là "deliberately left (cycle log, outside the report/evidence files QC named)". Nhưng đây là cùng một headline number mà F-QC-04 đã sửa ở 5 vị trí khác (:38, :59–61, :346, :19, :289) — để lại một chỗ cũ trong file tổng của cycle là staleness có thể gây hiểu lầm cho người đọc sau (đặc biệt vì CYCLE-README là file đầu tiên người ta mở).
- **Mức độ**: minor.
- **Sửa**: một dòng — đổi "Top bottleneck: the decision queue (25+ open)" thành "Top bottleneck: the decision queue (~21 awaiting Danny, 25 rows)" cho khớp headline đã sửa. Nếu muốn giữ nguyên văn log thì thêm chú thích "(corrected to ~21 in fixReport_1)" ngay sau đó — không để số cũ đứng một mình.

## §4. Cần sửa trước khi audit này được dùng làm căn cứ

1. **F-QC2-01 (major)**: sửa 7 vị trí tally thành 38/28/391 + sửa §5.1 (L8 8/2, 8h 2/0, real-speed 19, original 54 = 298, cầu nối 233+90−25+93=391, mean ~5,9, FAIL 42%).
2. **F-QC2-02 (minor)**: sửa :254 + :334 về fixReport_7.md (đóng dứt điểm F-QC-02).
3. **F-QC2-03 (minor)**: sửa CYCLE-README.md:87–88.
4. Sau khi sửa: **QC lại vòng 3** (verify riêng tally đã sửa + 2 minor đã đóng), rồi mới tuyên bố audit này PASS.

Không có finding nào yêu cầu viết lại bottleneck/conflict: B-01..B-12 và X-01..X-25 đã verify ở QC-1 đều đứng; hai mâu thuẫn mới X-04, X-06 đã verify thật ở QC-1 (V-07, V-08) và không bị fix lần này đụng tới.

## §5. Trạng thái đã audit: COMMITTED (HEAD) + on-disk — working tree khác ở đâu

Audit này kiểm chứng **HEAD đã commit** (`ee7b290`, branch `feat/line-hold-4231`) cho mọi trích dẫn code, và **nội dung on-disk** của các file verdict/report/evidence (cycle audit này là untracked dir, như toàn bộ `cycles/` — population đếm theo file trên disk, cùng phương pháp với QC-1 và fixer).
- **HEAD vẫn `ee7b290`** (log xác nhận trong vòng này). Working tree lúc audit: **49 items** (`git status --porcelain`, tăng 1 so với 48 lúc QC-1 — thêm 1 item untracked trong lúc fix round 7 chạy).
- **Fix round 7 (F-01 engine) vẫn đang chạy, chưa commit** — khác HEAD ở: `engine/src/line-hold.ts`, `engine/src/sim.ts`, `engine/src/types.ts`, `engine/test/line-hold.test.ts`, `cycles/cycle-line-hold-2026-11-13/IMPLEMENT-LINE-HOLD.md`, `measure-line-hold-ab.ts`, `audit/vong-07/fixReport_7.md` (mới, 195 dòng, **không có trong HEAD** — đã verify `git show HEAD:...fixReport_7.md` không tồn tại). **Không file verdict nào trong 66 file bị fix round 7 đụng tới** (diff WT chỉ gồm engine + line-hold cycle + các file parked cũ) — tally adjudication không bị ảnh hưởng bởi WT.
- **Parked từ trước (chưa commit, không phải của fix round 7)**: `engine/test/restarts.test.ts` (floor `>12` → `>4`), `cycles/cycle-p1-perception-2026-11-09/IMPLEMENT-P1.md`, `DIAG-SHOT-DROP.md`, `IMPLEMENT-ORBIT.md`, `cycles/FC27-MECHANISMS-QUEUE.md`, `engine/run-sim-export-full-l5c.ts`, `modern-football/knowledge-update-state.md`, `viewer-3d/demo-timeline.html`, `viewer-3d/demo-timeline.js`, `viewer-3d/timelines/mu-ars-full-seed8-l5c.json`, `engine/src/sim.ts.orbit-bak`.
- **Không commit/push/deploy nào được thực hiện trong vòng QC này** (git read-only; chỉ đọc + `find`/`grep`/`wc`/`sed`, 1 lần tải Drive read-only cho C15, 1 lần ghi file audit này).

## §6. Ghi chú thêm (không phải finding)

- **Scope của population rule (ghi rõ, không phải lỗi):** tally đếm file verdict theo rule `*qc*.md` + `audit_*.md` dưới `cycles/`. Có file khác chứa chữ "verdict" nhưng ngoài population theo định nghĩa (builder hour logs, design/implementation docs, fix reports, `AUDIT-EP-GAPS-v3.md` — gap audit của catalog, không phải QC-verdict round). Rule này nhất quán qua cả ba bộ đếm; nếu muốn mở rộng population thì phải định nghĩa lại rule và đếm lại toàn bộ — không thuộc phạm vi vòng này.
- **Header §5.1 nói "all audit/QC files" nhưng inventory liệt kê mới là định nghĩa population** — wording lỏng, không đổi số; ghi chú để vòng sau siết chữ nếu muốn.
- **fixReport_1 có một đoạn tự sửa giữa chừng về 10 file non-verdict** (liệt kê rồi đính chính ngay trong đoạn) — cuối cùng split 77 = 66 + 10 + 1 là đúng và enumeration bảng 66 file khớp `find` của vòng này; chỉ là văn bản cẩu thả, không phải finding.
- **d4-M3 borderline:** nếu rule chặt hơn loại quan sát có sẵn khỏi findings thì tổng là 390 thay vì 391 — vòng này giữ 391 (đếm theo findings section) và ghi rõ khoảng 390–391 để vòng sau khỏi tranh cãi lại.
- **Bài học cho vòng fix tally sau này:** đếm verdict PHẢI đọc verdict line của từng file (không suy từ severity, không suy từ "có điều kiện" = FAIL — "PASS CÓ ĐIỀU KIỆN" vẫn là PASS); đếm findings PHẢI đếm từng item trong findings section (không đếm "1 file = 1 finding" cho file có nhiều items).
