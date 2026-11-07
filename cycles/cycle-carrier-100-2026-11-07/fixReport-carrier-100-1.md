# Fix Report — CARRIER-100.md vòng 1 (sau QC FAIL)

- **Ngày:** 2026-11-07
- **File sửa:** `cycles/cycle-carrier-100-2026-11-07/CARRIER-100.md` — draft v1 → **v1.1** (ghi ở header dòng 4)
- **Báo cáo QC gốc:** `qc-carrier-100-1.md` — verdict FAIL: 1 chặn (B1) + 8 không chặn (N1–N8)
- **Backup trước sửa:** `CARRIER-100.md.pre-fix1-bak` (md5 `735bbb1e…`, byte-identical với v1 trước khi sửa)
- **File sau sửa:** 1.044 dòng (v1: 1.041; +3 dòng: +2 ghi chú ma trận N7, +1 bullet N8), md5 `df78636b…`
- **Phạm vi sửa:** đúng 9 điểm B1 + N1–N8. Không thêm/bớt item, không đánh lại số, không đổi phạm vi. Item vẫn đủ 100 (C-001–C-100, kiểm bằng `grep -c '^### C-'` = 100, số thứ tự không thiếu/không trùng).
- **Trạng thái:** ☐ Not done — chờ **re-QC tập trung vào đúng 9 điểm này**. Không tuyên bố Done/green_bug_free.

## Bằng chứng đối chiếu trước khi sửa (đọc từ code live, engine L5b+§1+§2)

- `sim.ts` md5 `5df6eeb0…` (khớp md5 QC đã đối chiếu).
- B1: `sim.ts:239` — defState comment có `Covering`; `sim.ts:1115–1129` — Stage E pre-pass tính `backLineEngaged`; `sim.ts:1304–1312` — Covering drop 2 m (`tx = ax - dir * 2`, `p.defState = "Covering"`); `team-roles.ts:29` — TeamRole `"Cover"` (khai báo trong type; `roleOutOfPossession` chỉ trả HoldLine/Guard/Press/Mark, chưa bao giờ trả Cover — xem thêm ở C-053).
- N3: `rng.chance(0.25)` còn 3 chỗ — sim.ts:1776 (box foul), **sim.ts:2192** (cờ việt vị), sim.ts:2870. Số 2124 đã lệch ~68 dòng sau §2.
- N6: `team-roles.ts` grep `3-2-5|2-2-6|2-3-5|4-4-2` = 0 hit.
- N5: GSR `DIAG-PRESS-GSR.md` — cover 57% ở dòng 112 (§4.2, header §4.2 dòng 106); 60% presser lúc mở ở dòng 98 (§4.1, header §4.1 dòng 92); nhãn G6 ở dòng 147 (§5, header §5 dòng 136); 41% ở §4.1, 14,8% ở §4.4 (header §4.4 dòng 123).

## Từng finding — đã sửa gì, ở dòng nào, bằng chứng nào

### B1 (chặn) — C-052/C-053/C-054/C-055: "hiện engine không có cover" là SAI

- **C-052, dòng 550 (trước: ~548):** trường Engine mapping viết lại toàn bộ theo mẫu QC: "Có sẵn một phần: `sim.ts` Covering state + drop 2 m (Stage E pre-pass `backLineEngaged`, sim.ts:1115–1129, 1304–1312), chỉ cho hàng thủ. Thiếu (NEW, L7): mode COVER §5.2 — cắt hướng thoát + side-on containment (OP-3) + cover ngoài hàng thủ + luân chuyển I05." Câu cũ "hiện engine không có cover (presser chạy thẳng vào bóng)" đã xóa. Bằng chứng: sim.ts:239, 1115–1129, 1304–1312 (đọc lại, xem trên).
- **C-053, dòng 559 (trước: ~557):** viết lại: "Có sẵn một phần: Guard/Mark đã tồn tại ở mức role (`team-roles.ts` — `Guard`/`Mark` trong type TeamRole; `roleOutOfPossession` trả Guard cho DM, Mark cho MF) và mức defState (`Guarding` sim.ts:1320, `Marking` sim.ts:1327). Thiếu (NEW, L7): hành vi cover chọn guard thay vì mark khi presser bị vượt qua — mode COVER §5.2." Bằng chứng: team-roles.ts:29–31, 73–106 (`roleOutOfPossession`); sim.ts:1320 (`Guarding`), 1327 (`Marking`).
- **C-054, dòng 568 (trước: ~566):** viết lại như mẫu C-052 (Covering state + drop 2 m có sẵn, chỉ hàng thủ; thiếu mode COVER §5.2). Câu cũ "NEW: mode COVER trong `offball.ts`/`sim.ts`" đã xóa.
- **C-055, dòng 577 (trước: ~575):** viết lại: có sẵn một phần như trên; thiếu (NEW, L7) mode COVER §5.2 — luân chuyển cover I05 (người lấp vị trí của người đi bọc lót) + cover ngoài hàng thủ. Câu cũ "NEW: cover rotation (I05) trong `team-roles.ts`/`offball.ts`" đã xóa.

### N1 — Footer breakdown "12 + 16" sai thành phần

- **Dòng 1020 (trước: 1018):** sửa thành "28 item còn lại: 5 item validation (C-089, C-090, C-093, C-094, C-099) có số đo thật làm gốc + 23 item dạng tính toán/ràng buộc/mode phòng ngự có cơ chế engine hiện hữu làm gốc…". Tổng 28 không đổi. Bằng chứng: đếm lại theo cách của QC (item không chứa "PROVISIONAL" = 28; trong đó validation chỉ có 5 — C-091, C-092, C-095, C-096, C-097, C-098, C-100 CÓ mang PROVISIONAL).

### N2 — Header quy tắc 3: "Chỉ có C-099" mâu thuẫn footer

- **Dòng 13:** sửa thành "…Chỉ có C-081 (ràng buộc 6) và C-099 (V11) đếm + ghi nhãn GIẢ ĐỊNH nếu engine sinh ra." Khớp footer dòng ~1023 ("2 item ghi nhãn GIẢ ĐỊNH: C-081 (ràng buộc 6) và C-099 (V11)").

### N3 — C-076: trích `sim.ts:2124` đã lệch

- **Dòng 786 (trước: 784):** sửa thành `sim.ts:2192` (chọn phương án giữ số dòng theo đề xuất đầu của QC, không bỏ số dòng). Bằng chứng: grep `rng.chance(0.25)` trên code live — cờ việt vị ở sim.ts:2192 (xem trên).

### N4 — C-065: "60% của presser" gộp 2 mẫu số

- **Dòng 676 (trước: ~674):** sửa thành "…75% coordinated (spells); 60% episode mở với 1 presser (episodes — khác mẫu số, chỉ để tham chiếu)." Bằng chứng: GSR §4.3 spells coordinated 79/105 = 75%; GSR §4.1 dòng 98 "Số presser lúc mở: 1: 85 (60%)" — số của episode, không phải của spell.

### N5 — Trích dẫn section GSR lệch ở 3 item (số đúng, section sai)

- **C-052, dòng 551 (trước: ~549):** Nguồn "GSR §4.3" → **"GSR §4.2"** (số cover 57% ở GSR dòng 112, thuộc §4.2).
- **C-064, dòng 669 (trước: ~667):** Nguồn "GSR §4.3 (G6)" → **"GSR §4.3 (spells) + §5 (G6)"** (dữ liệu spell ở §4.3; nhãn G6 là dòng bảng gap ở §5, GSR dòng 147).
- **C-058, dòng 611 (trước: ~609):** Nguồn "GSR §4.4" → **"GSR §4.1 (41%) + §4.4 (14,8%)"** (41% ở §4.1, chỉ 14,8% mới ở §4.4).

### N6 — C-042/C-050/C-069/C-073: "phase shape … (có sẵn)" nói quá

- **C-042, dòng 458 (trước: ~456):** "…`team-roles.ts` phase shape 3-2-5 (có sẵn)" → "Role mapping theo phase (có sẵn — `roleInPossession`/`roleOutOfPossession` trong `team-roles.ts`; shape 3-2-5 chỉ tồn tại ở file 55 + fixture, chưa có dạng hằng số code)".
- **C-050, dòng 530 (trước: ~528):** tương tự, shape 2-3-5.
- **C-069, dòng 715 (trước: ~713):** "phase shape switch (4-4-2) — có sẵn khung" → role mapping theo phase (có sẵn); shape 4-4-2 chỉ ở file 55 + fixture.
- **C-073, dòng 757 (trước: ~755):** "phase shapes (có sẵn khung)" → role mapping theo phase (có sẵn); shape theo phase chỉ ở file 55 + fixture.
- Bằng chứng: grep shape trong `team-roles.ts` = 0 hit; file chỉ có mapping role theo vị trí×phase (`roleInPossession` dòng 43, `roleOutOfPossession` dòng 73).
- Còn lại 2 chỗ nhắc "phase shape" ở C-028 (dòng 318) và C-046 (dòng 494) — cả hai đều là item **NEW** ("NEW: LB-1 width role…", "NEW: RD 3-CB shape…"), không khẳng định đã có sẵn; QC không finding ở 2 chỗ này nên **giữ nguyên**.

### N7 — RECYCLE→PR và CONTAIN→DT là mở rộng ngoài §5.2, ghi rõ

- **Ghi chú dưới bảng ma trận, dòng 51–52 (mới thêm):** "RECYCLE→PR và CONTAIN→DT là mở rộng ngoài dòng 'Khi nào dùng' của §5.2 (lấy từ logic mode, chưa có pattern §2 trực tiếp đỡ) — ghi rõ để vòng sau khỏi tưởng là trích nguyên văn spec."
- **C-035, dòng 388 (trước: ~386):** thêm vào trường Nguồn: "**Mở rộng:** RECYCLE→PR vượt dòng 'Khi nào dùng' của §5.2 (lấy từ logic mode, chưa có pattern §2 trực tiếp đỡ)."
- **C-064, dòng 669:** thêm vào trường Nguồn: "**Mở rộng:** CONTAIN→DT vượt dòng 'Khi nào dùng' của §5.2 (bằng chứng contain f300–f310 không được spec gắn nhãn phase DT)."

### N8 — 11 pattern §2 không có mode §5.2, liệt kê vào "Ngoài phạm vi"

- **Dòng 1044 (mới thêm, cuối file):** bullet "Các pattern §2 không có mode §5.2 tương ứng (B2, C5, F2, D2, D3, D4, PR-2, PR-3, LD-1, C7, GP-2)" — kèm mô tả từng pattern + section spec + câu "không có item riêng theo thiết kế ma trận mode×phase; nếu spec sau này gán mode cho chúng thì bổ sung."

## KHÔNG sửa (theo đúng ghi chú của QC)

- **C-081 / Q4 MỞ:** "Q4 MỞ dính vào C-081 trong lần đếm thô của QC là artifact cắt chuỗi" — file đúng (blockquote giới thiệu mục D3 nằm giữa C-081 và C-082; Q4 chỉ gắn C-082–C-088). Không sửa gì ở C-081.
- **Báo cáo QC (`qc-carrier-100-1.md`):** không sửa.
- **Code engine/viewer:** không sửa (`sim.ts`, `team-roles.ts`, `offball.ts` chỉ đọc để đối chiếu).
- **Tension ≥/BLANK ở C-092:** nguyên văn spec, không phải lỗi draft.
- **41% "jockey":** cách gọi của chính spec (§1.4, §6 V5) và GSR, không phải số bịa.

## Kiểm chứng sau sửa

- `diff` với backup: đúng 18 hunk, tất cả tại các vị trí trên (dòng 4, 13, 50a51–52, 386, 456, 528, 548–549, 557, 566, 575, 609, 667, 674, 713, 755, 784, 1018, 1041a1044 — số dòng cũ; file mới lệch +2 dòng sau ghi chú ma trận, +1 dòng sau bullet N8).
- Tàn dư chuỗi sai: grep `hiện engine không có cover|sim.ts:2124|12 item validation|Chỉ có C-099` = 0 hit.
- Đếm: `grep -c '^### C-'` = 100; số thứ tự 001–100 không thiếu, không trùng.
- Các chỗ "phase shape" còn lại: chỉ C-028 và C-046, cả hai đều là NEW (xem N6).
