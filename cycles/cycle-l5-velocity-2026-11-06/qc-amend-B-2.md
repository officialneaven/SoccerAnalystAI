# Re-QC vòng 2 — Bản nháp thiết kế sửa L5 (AMEND-B) (2026-11-06)

- Verdict: **PASS** — đủ để triển khai toàn bộ AMEND-B (quy tắc (a)(b)(c) + tường line hai lớp + shouldClear giữ nguyên làm chỉ số hạ nguồn). Không còn finding chặn.
- QC: subagent độc lập (verify-only), không sửa file, không triển khai code. Bản ghi này do con chép lại từ báo cáo QC giao 2026-11-06 ~15:07.
- File QC: `design-offball-runs-AMEND-B-DRAFT.md` (51.463 byte, sửa 2026-11-06 15:04). Thiết kế gốc, AMEND-A và engine live không đụng.

## Soát lại finding QC vòng 1 — tất cả đã sửa đúng

- **B1:** §1.1 có đoạn "Phân biệt bắt buộc: vKick ≠ runSpeed" đầy đủ; QC kiểm chứng độc lập bằng grep trên diag-l4b-raw.json (0 lần xuất hiện runSpeed); nhánh loose-ball (~sim.ts:642) và corner-zone (~:657) đều đứng TRƯỚC nhánh flight-receiver (:701), đúng như nháp viết. Câu cũ tuyên bố bao phủ đã gỡ sạch: lần xuất hiện duy nhất của "bao phủ toàn bộ" là trong câu phủ định "KHÔNG được tuyên bố là đã bao phủ...". §1.5 thành kỳ vọng có điều kiện. Breakdown NOT_REACHED theo runSpeed đã thành cổng CỨNG trong §5.3.
- **B2:** câu thứ tự §2.3 đúng code (nhánh run tính tx,ty trước, flight ghi đè sau, một movePlayer chung sim.ts:1182 — QC kiểm chứng trên code live). Cơ chế miễn cho backstop §2.1 (ii) đầy đủ: cờ flightFired + kiểm tra hướng retreat. Hai test sim-level mới có trong §6.2. Quét toàn file: không còn mô tả cũ nào trái với cơ chế mới; lần duy nhất "flight đặt trước" xuất hiện là trong câu phủ định mô hình cũ.
- **N1–N9 tất cả đã sửa đúng:** cap lặp lên 8 lần (§1.2, test §6.1, bảng PROVISIONAL — trừ sót phụ lục N10); test trực tiếp quy tắc (a) có trong §6.2; rủi ro dư BuildUp/M2 ghi nhận; "PRE gộp = 9" thành 8 ở cả hai chỗ; hai cách nói quá mạnh đã sửa; hướng chiếu khi |v|≈0 dùng hướng run; "~30 flight/trận" ghi nhãn ước tính; mapping p12 ghi rõ; floor toGK thành TRIPWIRE ở §5.3, §6.2 và bảng PROVISIONAL kèm phản ứng khi trượt.

## Nit không chặn (sửa kèm lúc triển khai, không cần re-QC vòng 3)

- **N10:** Phụ lục dòng 260 còn sót "tối đa 4 lần" — §1.2 (normative) và bảng hằng số PROVISIONAL (dòng 277) đều đã là "0,1m / 8 lần". Sửa một chữ số 4 → 8 lúc triển khai.
- **N11:** Cổng cứng breakdown runSpeed (§5.3) chưa ghi rõ điều kiện trượt khi không đo được. Nên thêm một dòng: không báo breakdown = cổng trượt, dừng vòng — để §5.4 áp được không mơ hồ.
- **N12:** Miễn "override cao hơn" của backstop chưa có cơ chế (trường hợp góc). §2.2 ghi "Không áp: mọi override cao hơn (restart, corner, wall, flight...)" nhưng cơ chế §2.1 (ii) chỉ khóa flightFired + hướng retreat. Nên thêm một dòng: backstop chỉ áp khi chính nhánh run quyết định chuyển động (hoặc ghi cờ override). Trường hợp góc, ý định normative đã rõ — không chặn PASS.

## Đã xác minh ĐÚNG (không finding)

§7 giữ nguyên khớp từng ngưỡng với thiết kế gốc. Vị trí quy tắc (a): nhánh flight-receiver sim.ts:701; computeLeadPoint pass.ts:39; secondLastAttackX trong offball.ts. Phạm vi: thiết kế gốc, AMEND-A và engine live không đụng; toàn bộ AMEND-B vẫn là ĐỀ XUẤT (bảng trạng thái cuối file). Tính nhất quán nội bộ: §1.2 (b2), §6.1 và bảng hằng số PROVISIONAL đều khớp "8 lần / 0,1m / 0,1s" (trừ sót phụ lục N10); số đo §0 giữ nguyên và đúng nguồn DIAG-L4B; cả 4 hằng số mới vẫn ghi PROVISIONAL.

## Kết luận

**PASS.** Triển khai được toàn bộ AMEND-B, với 3 nit N10–N12 sửa kèm lúc triển khai.
