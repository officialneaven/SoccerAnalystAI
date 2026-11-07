# Chiến thuật pass 3 — C4: Events (góc chiến thuật, W4 2395–2405)

- ☐ Not done — chưa LAP-10X, chưa audit theo vòng, chưa QC độc lập, không ghi green_bug_free.
- Nguồn và mốc như file chính `tactics-pass3-C4.md`. Không tách frame mới; 1 dòng = 1 event quan sát được, theo đúng bảng event hệ thống `pass3-C4-events.md` (E-C4-01 → E-C4-09), cộng thêm cột "đọc chiến thuật" và cột "không suy ra".
- Class file 61 chỉ ghi cho event chuyền bóng; ở đây không có event chuyền nào quan sát chắc nên class = BLANK toàn bảng, không ép. Flag file 54 chỉ ghi khi có kỳ vọng kèm theo; ở đây không có baseline kỳ vọng nào được xác lập cho carrier/presser trong pha này nên mọi flag = BLANK. Cutaway không phải event live — ghi riêng cuối bảng với nhãn LOẠI RA.
- Phase của pha = BLANK nên không event nào dưới đây được gán nhãn phase (BUILD-UP / PROGRESSION / khác).

| ID | Mốc danh nghĩa | Event | Actor | Đọc chiến thuật | Không suy ra từ event này | Class file 61 | Flag 54 |
|---|---|---|---|---|---|---|---|
| E-C4-01 | 2395.0–2397.0 | Góc rộng: đội đỏ giữ bóng quanh giữa sân (bối cảnh trước cắt cận) | Đội đỏ (tập thể, không cá nhân hóa) | Bối cảnh: bóng thuộc phía đỏ ở giữa sân trước pha cận | Không suy ra carrier góc rộng = #22 bằng tracking (chỉ nối bằng định danh hạng mục, qua một lần cắt máy); không suy phase từ vị trí giữa sân | BLANK (không phải một đường chuyền xác định) | BLANK |
| E-C4-02 | 2397.5 | Cắt máy sang cận; carrier tóc vàng áo đỏ xuất hiện với bóng ở chân | Carrier Liverpool (sau này chốt #22) | Bắt đầu chuỗi 1v1 cận; đây là cắt máy, không phải event bóng | Không suy ra event bóng nào từ chính cú cắt máy | BLANK | BLANK |
| E-C4-03 | 2398.0–2401.0 | Carry dưới back-pressure: carrier mang bóng, presser City bám sát sau lưng/bên, không có presser thứ hai trong frame cận | Carrier Liverpool #22 + Presser City (số áo không đọc được) | Episode T2 back-pressure pursuit đơn lẻ: một presser bám, carrier sống sót; đây là event chiến thuật trung tâm của pha | Không suy ra toàn sân không có presser thứ hai (chỉ trong frame cận = 0); không suy ra City không press theo hệ thống — một episode không đủ | BLANK (carry, không phải chuyền) | BLANK |
| E-C4-04 | 2400.0–2401.0 | Carrier xoay lưng về máy quay, che bóng bằng thân người | Carrier Liverpool #22 | Kỹ thuật giữ bóng: thân làm khiên, ép presser phải vòng qua người; lưng áo đọc chắc "22" ở f5_0011, 0013, 0015, 0016 trong đoạn này | Không suy ra ý đồ "câu presser" hay "chờ đồng đội" (không thấy đồng đội trong frame) | BLANK | BLANK |
| E-C4-05 | 2401.2–2401.4 | Carrier xoay thoát; presser chới với / mất thăng bằng bên trái frame, không chạm bóng phân giải rõ | Carrier Liverpool #22 + Presser City | Nhịp quyết định: carrier thắng nhịp 1v1 bằng xoay người; presser thua nhịp can thiệp | Không ghi "presser ngã" tuyệt đối (chỉ cúi/gục); không suy ra phạm lỗi từ việc presser chới với một mình | BLANK | BLANK |
| E-C4-06 | 2401.6–2402.2 | Carrier đứng vững sau thoát press; bóng tách dần về phía tiền cảnh, tới mép dưới frame | Carrier Liverpool #22 | Nhịp trống sau thoát press: carrier có một nhịp xử lý không còn áp lực trực tiếp trong frame | Không suy ra carrier chuẩn bị chuyền/sút (không thấy động tác chuẩn bị rõ, không thấy người nhận) | BLANK (cú chạm tách bóng không lọt frame — không ghi class chuyền) | BLANK |
| E-C4-07 | 2402.2–2402.8 | Bóng rời khỏi frame; carrier bước chậm/đứng, không vung chân chuyền, không chạy đuổi bóng, không thấy người nhận | Carrier Liverpool #22 | Pha 1v1 khép lại ở mức "thoát press"; phần sau là khoảng trống dữ liệu | Không kết luận chuyền, sút, tắc, phạm lỗi, bóng ra ngoài, hay carry tiếp | BLANK | BLANK |
| E-C4-08 | 2403.0 | Frame live cuối: carrier lưng "22" đứng, bóng không còn trong frame | Carrier Liverpool #22 | Điểm cuối live quan sát được trong cửa sổ; lưng áo đọc chắc "22" (f5_0026) | Không suy ra bất kỳ event nào sau điểm này trong cửa sổ | BLANK | BLANK |
| E-C4-09 | 2403.0–2403.5 (f2) / 2403.2+ (f5) | Cắt cảnh sang cận lưng áo "KHUSANOV 45" + cận mặt — LOẠI RA, không phải event live | (cutaway) | Không có đọc chiến thuật nào từ cutaway | Cấm suy outcome, presser, hay state trận đấu từ cutaway | BLANK | BLANK |

## Chuỗi chiến thuật đọc từ các event — và điểm chuỗi đứt

Chuỗi quan sát được, theo thứ tự frame (không theo mốc giây tuyệt đối, do lệch seek ~0.2–0.5s giữa hai loạt tách ở điểm cắt cảnh):

1. **Giữ bóng (E-C4-01 → E-C4-03):** đội đỏ giữ bóng giữa sân (góc rộng) → carrier mang bóng dưới back-pressure đơn lẻ (chuỗi cận).
2. **Che bóng (E-C4-04):** carrier xoay lưng, dùng thân che bóng.
3. **Thoát press (E-C4-05):** carrier xoay thoát, presser chới với/tụt lại.
4. **Nhịp trống (E-C4-06):** carrier đứng vững, bóng còn ở tiền cảnh dưới chân rồi tách dần.
5. **ĐỨT CHUỖI (E-C4-07 → E-C4-08):** bóng rời frame, carrier không chạy theo, không người nhận, không cú chạm tách bóng nào lọt frame. Chuỗi chiến thuật dừng ở "thoát press" — không có mắt xích nào nối nhịp trống tới một hành động tiếp theo.
6. **CẮT (E-C4-09):** cutaway phủ toàn bộ phần sau; live sau 2403 = BLANK trong cửa sổ.

Hệ quả cho việc đọc chuỗi: bất kỳ câu chuyện chiến thuật nào kể tiếp sau E-C4-06 ("rồi #22 chuyền lên", "rồi Liverpool phản công", "rồi City lấy lại bóng") đều là bịa thêm mắt xích — chuỗi bằng chứng không có mắt xích đó.

## Event KHÔNG ghi (và vì sao) — giữ nguyên từ file hệ thống, góc chiến thuật

- **Chuyền đi:** không ghi — không thấy người nhận, không thấy cú chạm chuyền rõ. Về chiến thuật, điều này có nghĩa pha này **không chứng minh được khả năng thoát pressing bằng chuyền** của carrier hay của Liverpool trong mẫu này; nó chỉ chứng minh khả năng giữ bóng.
- **Sút:** không ghi — không có hướng về cầu môn, không có động tác sút. Pha này không phải cơ hội dứt điểm, không đóng góp vào mẫu sút.
- **Tắc bóng thành công / dispossession:** không ghi — dispossession = 0 suốt chuỗi live. Về chiến thuật, presser T2 này là một **pressing episode thất bại ở nhịp can thiệp**, không phải một pha thắng bóng.
- **Phạm lỗi:** không ghi — không thấy trọng tài, không thấy tín hiệu lỗi, không thấy phản ứng lỗi rõ. Presser chới với một mình không đủ để kết luận phạm lỗi theo hướng nào.
- **Tiếp tục carry sau 2402.2:** không ghi — carrier không chạy theo bóng sau khi bóng rời frame. Nhịp trống không được dùng để carry tiếp trong dữ liệu quan sát được.
- **Outcome cuối pha:** không ghi thành một event phân loại — giữ UNKNOWN. E-C4-07 và E-C4-08 là hai event quan sát được gần outcome nhất, nhưng chúng không đủ để phân loại outcome.
- **Pressing trigger:** không ghi — không có khoảnh khắc trigger quan sát được (presser bám từ đầu chuỗi cận); nguyên nhân trigger = BLANK.
- **Switch phase:** không ghi — không quan sát được switch nào trong cửa sổ; phase BLANK nên không có switch để ghi.
