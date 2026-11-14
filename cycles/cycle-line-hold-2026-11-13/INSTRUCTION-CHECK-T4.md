# INSTRUCTION CHECK — T4 (vòng awareness + movement, cycle-line-hold-2026-11-13)

Ngày: 2026-11-14. Coordinator T4. Đọc lại cả hai nguồn instruction TRƯỚC khi làm việc (C15).

## Nguồn 1 — Drive `.instruction` (mirror local)
- File: `~/workspace/instruction/AGENTS.md`
- md5: `a97ea92186d5745812e84744b34c8b77`
- mtime (ngày mirror): **2026-10-16**
- Nội dung: 46 dòng — văn bản gốc (13 dòng) + các bài học C7–C15 (C7 câu hai nghĩa,
  C8 ảnh giả, C9 credential, C15 phiên bản instruction, C10 design tokens, C11 flow/ERD,
  C12 phân rã yêu cầu, C13 gating theo role + 5W+3Q, C14 distill từ ChatGPT).

## Nguồn 2 — Repo `officialneaven/instructions`
- File: `~/workspace/instructions-repo/AGENTS.md`
- md5: `98de8ce905c281787ebf7922cecdebeb`
- Nội dung: 13 dòng — đúng văn bản gốc, không có các mục bài học C7–C15.

## Đối chiếu
- Hai file khác md5 vì là HAI TÀI LIỆU KHÁC NHAU (bản repo là văn bản gốc, bản mirror
  = gốc + bài học bổ sung). Đây KHÔNG phải mâu thuẫn — 13 dòng đầu khớp nhau, mirror
  chỉ thêm các mục bài học. Không có điểm nào trong hai nguồn mâu thuẫn nhau về nội
  dung của vòng T4 (công thức kéo, đo lường, freeze, hysteresis, cổng QC, LAP-10X,
  builder không tự approve, BLANK discipline).
- Phiên bản áp dụng (theo C15) = **ngày đồng bộ mirror local: 2026-10-16**.
- Không chọn một bên. Không có mâu thuẫn cần báo ba.

## Luật áp dụng cho T4 (từ hai nguồn)
- LỆNH THÉP: mọi việc theo cả hai nguồn; mở CYCLE (đã có cycle-line-hold-2026-11-13);
  LAP-10X + audit theo vòng cho deliverable; builder không tự approve (QC độc lập);
  chưa đủ vòng/bằng chứng thì giữ ☐ Not done, không ghi green_bug_free.
- C11: flow trước code — design delta này là flow/luật nghiệp vụ; implementer vẽ lại
  bằng draw.io trước code theo DESIGN §4.4 (đã có từ T1).
- C12: phân rã yêu cầu — REQ-LH-01→LH-07 đã phân rã trong CYCLE-README; T4 là
  TASK tiếp theo của cùng REQ, không phải yêu cầu mới.
- C14: mỗi quy tắc normative trong delta phải ghi rõ phạm vi, ngoại lệ, cách thực thi,
  tiêu chí fail, bằng chứng verify — delta tuân thủ (mỗi mục có đủ 5 yếu tố).
