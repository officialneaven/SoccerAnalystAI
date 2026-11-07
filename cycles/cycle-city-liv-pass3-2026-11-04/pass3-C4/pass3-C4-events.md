# Pass 3 — C4: Events (W4 2395–2405)

- 1 dòng = 1 event quan sát được. Mốc là thời gian video danh nghĩa (fast seek, dung sai ±1–3s).
- Class file 61 chỉ ghi cho event chuyền bóng; ở đây không có event chuyền nào quan sát chắc nên class = BLANK, không ép.
- Flag file 54 chỉ ghi khi có kỳ vọng (expectation) kèm theo; ở đây không có baseline kỳ vọng nào được xác lập cho carrier/presser trong pha này nên mọi flag = BLANK (xem params).
- Cutaway không phải event live — ghi riêng ở cuối với nhãn LOẠI RA, không tính vào chuỗi event trận đấu.

| ID | Mốc danh nghĩa | Event | Actor | Class file 61 | Flag 54 | Thông số quan sát được |
|---|---|---|---|---|---|---|
| E-C4-01 | 2395.0–2397.0 | Góc rộng: đội đỏ giữ bóng quanh giữa sân (bối cảnh trước cắt cận) | Đội đỏ (tập thể, không cá nhân hóa) | BLANK (không phải một đường chuyền xác định) | BLANK | Số áo cá nhân đọc được = 0; vị trí chính xác x/z = BLANK |
| E-C4-02 | 2397.5 | Cắt máy sang cận; carrier tóc vàng áo đỏ xuất hiện với bóng ở chân | Carrier Liverpool (sau này chốt #22) | BLANK | BLANK | Quần đùi đọc "2x" ở frame này (chỉ chắc chữ số đầu); đây là cắt máy, không phải event bóng |
| E-C4-03 | 2398.0–2401.0 | Carry dưới back-pressure: carrier mang bóng, presser City bám sát sau lưng/bên, không có presser thứ hai trong frame cận | Carrier Liverpool #22 + Presser City (số áo không đọc được) | BLANK (carry, không phải chuyền) | BLANK | Dispossession = 0; presser thứ hai trong frame cận = 0; frame cận giữ bóng liên tiếp ≥ 16 frame ở 5fps trong đoạn này (f5_0001–f5_0016) |
| E-C4-04 | 2400.0–2401.0 | Carrier xoay lưng về máy quay, che bóng bằng thân người | Carrier Liverpool #22 | BLANK | BLANK | Lưng áo đọc chắc "22" ở f5_0011, 0013, 0015, 0016 (4 frame trong đoạn này) |
| E-C4-05 | 2401.2–2401.4 | Carrier xoay thoát; presser chới với / mất thăng bằng bên trái frame, không chạm bóng phân giải rõ | Carrier Liverpool #22 + Presser City | BLANK | BLANK | Tắc bóng thành công quan sát được = 0; bóng vẫn thuộc carrier sau nhịp này (bóng ở tiền cảnh dưới chân carrier ở f5_0018) |
| E-C4-06 | 2401.6–2402.2 | Carrier đứng vững sau thoát press; bóng tách dần về phía tiền cảnh, tới mép dưới frame | Carrier Liverpool #22 | BLANK (cú chạm tách bóng không lọt frame — không ghi class chuyền) | BLANK | Bóng ở chân carrier lần cuối phân giải rõ ≈ 2402.0–2402.2 (f5_0021); sau đó bóng chỉ còn ở mép dưới frame |
| E-C4-07 | 2402.2–2402.8 | Bóng rời khỏi frame; carrier bước chậm/đứng, không vung chân chuyền, không chạy đuổi bóng, không thấy người nhận | Carrier Liverpool #22 | BLANK | BLANK | Người nhận trong frame = 0; động tác chuyền rõ = 0; động tác sút rõ = 0; tín hiệu trọng tài trong frame = 0 |
| E-C4-08 | 2403.0 | Frame live cuối: carrier lưng "22" đứng, bóng không còn trong frame | Carrier Liverpool #22 | BLANK | BLANK | Lưng áo đọc chắc "22" (f5_0026); đây là điểm cuối live quan sát được trong cửa sổ |
| E-C4-09 | 2403.0–2403.5 (f2) / 2403.2+ (f5) | Cắt cảnh sang cận lưng áo "KHUSANOV 45" + cận mặt — LOẠI RA, không phải event live | (cutaway) | BLANK | BLANK | Không tính vào state trận đấu; không dùng để suy outcome hay presser |

## Event KHÔNG ghi (và vì sao)

- **Chuyền đi:** không ghi — không thấy người nhận, không thấy cú chạm chuyền rõ. Ghi chuyền sẽ là suy đoán.
- **Sút:** không ghi — không có hướng về cầu môn, không có động tác sút.
- **Tắc bóng thành công / dispossession:** không ghi — dispossession = 0 suốt chuỗi live.
- **Phạm lỗi:** không ghi — không thấy trọng tài, không thấy tín hiệu lỗi, không thấy phản ứng lỗi rõ.
- **Tiếp tục carry sau 2402.2:** không ghi — carrier không chạy theo bóng sau khi bóng rời frame.
- **Outcome cuối pha:** không ghi thành một event phân loại — giữ UNKNOWN (xem report §3). E-C4-07 và E-C4-08 là hai event quan sát được gần outcome nhất, nhưng chúng không đủ để phân loại outcome.
