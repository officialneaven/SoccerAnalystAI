# Re-QC vòng 2 — Bản nháp sửa thiết kế off-ball phương án A (2026-11-04)

- Verdict: **PASS** — đủ để triển khai **Phần 1 + Phần 2** (Phần 3 GK recycle hoãn). Không còn finding chặn.
- QC: subagent độc lập (verify-only), không sửa file, không triển khai code. Bản ghi này do con chép lại từ báo cáo QC giao 2026-11-04 ~20:45.
- File QC: `design-offball-runs-AMEND-A-DRAFT.md` (26.386 byte, sửa 2026-11-04 20:42). Thiết kế gốc và code không đụng.

## Soát lại finding QC vòng 1 — tất cả đã sửa đúng

- **B1(a) dead zone: XÓA SẠCH.** §1.2 mới: d > 0 → endpoint = min(attackX+10, secondLast), runCapM = min(10, d). Runner cách line 2m chạy goalward đúng 2m tới line; chạy ngang chỉ khi d = 0. Cap chính xác vì run Attack/retreat đều dọc trục x (Euclid = attack-frame).
- **B1(b) luật lùi: ĐỦ.** d < 0 → [-dir, 0] jog, cap = min(10, −d), tới line rồi lần issue sau mới chạy ngang — bao cả hai nguyên nhân (receiver bị lead đưa qua line trong flight hợp lệ; line tụt sau turnover). Đang flight thì nhánh flight override, retreat áp ở lần issue sau — nhất quán.
- **B1(c) continuation: KHỚP CODE.** currentRun v1b: invalidate khi đổi possession/carrier, tiếp tục run sống khi dist < runCapM, hướng mới chỉ cấp khi (i) chưa có live run, (ii) chạm cap, (iii) đổi possession/carrier. Hậu quả còn lại ghi trung thực kèm cách sửa ở lần issue sau.
- **N1 số situation: ĐÚNG.** 103/95/85 ÷ 0,25 = 412/380/340, trung bình 377,3 ≈ 377; cờ trung bình 94,3 ≈ 94; cổng 18 × 25% = 4,5 và 40 × 25% = 10 đều đúng. Ghi chú nhỏ (không phải finding): 377 đếm các situation đủ điều kiện flag (check sim.ts:1778 còn đòi attackFrame > 55), số target thật vượt line có thể cao hơn chút — chỉ làm cảnh báo "cổng khó" mạnh thêm, dấu "~" đã bao được.
- **N2 baseline throw-in: KIỂM CHỨNG ĐỘC LẬP BẰNG CHẠY LẠI.** QC chạy lại engine pre-implement (cùng fixture, cùng tham số Sim như measure-ab.ts, seeds 42/1/2, full 5400s) và tái tạo chính xác: **throw_in 12/4/5, pass_failed oob 0/0/0, offside 7/4/5**. Phương pháp đếm khớp code (startRestart emit 'throw_in'). Guard [4, 12] + không seed nào = 0 thực thi được; xử lý bất đối xứng hợp lý (sụp về ~0 → revert; vọt quá 12 → xem lại taper).
- **N3/N4/N5: ĐÚNG.** §1.5 đã sửa ("cùng họ, không đồng nhất; M2 chặt hơn; chỉ trùng khi onside"); mẫu số ghi rõ (18× so với baseline 5,3; 21× so với cap 4,5); pace khớp comment movePlayer (pace-15: jog 4,5/sprint 8,1; pace-20: jog 5,25/sprint 9,45; overshoot chuyền 40m: 19/10,5/16,2/9m); ghi chú taper BÊN TRONG computeLeadPoint có mặt.
- **Phần 3 hoãn: SẠCH VÀ NHẤT QUÁN.** Nội dung triển khai cũ §3.1–§3.4 đã gỡ hết (chỉ còn một câu ghi "đã gỡ"); phần 3 chỉ giữ vấn đề + lý do B2 + điều kiện vòng sau. Bảng trạng thái, dòng phạm vi, bullet §4, phụ lục đều khớp "deferred".
- **Phạm vi: SẠCH.** §7 trong §1.6 khớp từng ngưỡng với gốc; Phần 1 vẫn "ĐÃ CHỐT", Phần 2 vẫn là đề xuất — và vòng re-QC này chính là bước duyệt cơ chế Phần 2 (quyết cuối vẫn thuộc ba theo bảng trạng thái).

## Nit không chặn (sửa lúc triển khai, không cần re-QC vòng 3)

- N-t1: ref through-ball "sim.ts:1819" — phép so sánh gate thực tế ở dòng 1822 (block 1813–1822); nên ghi 1813–1822 hoặc 1822.
- N-t2: §4 viết "mỗi tick re-check goalward" — lỏng so với luật §1.2 (re-check tại ISSUE); nên viết "mỗi lần issue lại, re-check goalward". §1.2 (normative) đã đúng, §4 chỉ là intent metadata.
- N-t3: §1.3 viết "(trung bình 412/380/340)" — đó là 3 giá trị theo seed, trung bình mới là 377; nên viết "(các seed: 412/380/340)".

## Quan sát không chặn (cho đo A/B sau triển khai)

M1 **Progress** (hướng norm(dir, flank), cap 10m) **không nằm trong phạm vi gate của amendment này** — phạm vi theo quyết A và QC vòng 1 chỉ là Attack. Một Progress runner gần line tăng tối đa ~7,07m attackX mỗi run và có thể vượt line qua nhiều run liên tiếp. Đây là gap có từ trước, không phải do bản sửa gây ra, và nháp không hề tuyên bố Progress được gate — nên không chặn PASS. Nhưng nếu sau A mà offsides vẫn trên cap, Progress là nghi phạm đầu tiên cho vòng lặp tiếp theo; đề nghị bản đo A/B ghi chú offside theo role của runner nếu làm được với chi phí thấp, tối thiểu thì cổng §7 vẫn là trọng tài cuối cùng.

## Kết luận

**PASS.** Triển khai được Phần 1 (M1 Attack chặn line theo §1.2 + sprint §1.4) và Phần 2 (lead check-biên theo §2.2 + test §2.3, kèm guard throw-in [4, 12]); Phần 3 giữ deferred.
