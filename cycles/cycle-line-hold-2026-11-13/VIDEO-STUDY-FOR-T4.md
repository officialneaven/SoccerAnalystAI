# Handoff: kết quả xem video thật City–Liverpool → vòng T4

**Ngày:** 2026-11-14 11:08 +07. **Nguồn:** `VIDEO-STUDY-CITYLIV.md` (agent video-study b6b49259, đã xong 11:08).
**Đã kiểm chứng bởi parent:** mở và xem trực tiếp 4 frame chính (u_10, u_44, u_02, u_35) — khớp mô tả
trong báo cáo; đếm bảng scene: 37 open play + 1 phạt góc + 9 không dùng được = 47 frame mẫu đều, khớp.

## Trả lời ba (2 câu)

**(a) Pressing có thật sự sát và gắt? — CÓ, nhưng gắt = 1v1 sát rạt + người thứ hai cắt đường thoát.**
Trong 37 frame open play: 0/37 có quá 2 người trong ~5 m quanh bóng; tối đa toàn bộ (kể cả frame phụ)
là 2–3 người. Không trigger thì không press (u_44 t=5160: City gần nhất cách carrier ~10–15 m).
Press hụt → tái lập block, không đuổi tiếp (suy từ frame settled liên tiếp — caveat, chưa phải chuỗi
1 fps liên tục).

**(b) Khối đội hình có duy trì khi pressing gắt? — CÓ, nhờ 3 thứ:**
1. Rest defence (2 CB + pivot/DM) không bao giờ lên bóng, luôn đứng tách nhau goal-side.
2. Cánh xa giữ chiều rộng chờ chuyển cánh.
3. Mọi cầu thủ thủ đứng giữa bóng và gôn nhà thành line/vòng cung.
Hàng công: front line cao + rộng + có chiều sâu, không bao giờ phẳng hay dồn về bóng.
Cả khối DỊCH THEO BÓNG — đồng đội carrier luôn ở cự ly chuyền 5–15 m tạo tam giác.

## 5 điểm so với engine (chi tiết: VIDEO-STUDY-CITYLIV.md §4)

1. Engine gửi 5 hậu vệ lên bóng (19,5% frame settled); video tối đa 2.
   Fix = trigger gate + contain (L7), không phải tăng lực kéo line.
2. Engine đồng đội drift ra xa (+2,4 m/3 s, 49,9% đứng >30 m); video dịch THEO bóng ở cự ly
   chuyền 5–15 m — lỗi block không shift theo bóng.
3. Engine front line đứng 45–50% khi tấn công; video front line cao + rộng + có chiều sâu.
4. Engine 2 pivot sụp thành 1 điểm (0,5 m, T3); video rest-defence box phẳng 4 người tách nhau.
5. Engine knot 5 người quanh bóng 5,2% frame; video chỗ đông nhất là phạt góc mà vẫn xếp theo
   cặp kèm/zone — knot là lỗi intent, không phải lỗi vẽ.

## Caveat bắt buộc

- MỘT trận duy nhất (City–Liverpool, FA Cup QF 2025-26, 4 bàn đều City) — không khái quát thành
  mọi trận Ngoại Hạng; cần cửa sổ thứ hai trước khi khóa gate nào.
- Benchmark amateur 1,0% (đo carrier thật 10:17) KHÔNG được khóa làm gate T4 — chuẩn PL là
  "pressing sát + gắt CÓ trigger VÀ giữ shape" như trên.
- t = GIÂY VIDEO, không phải phút trận (file 5628 s là bản cut đã lược dead time; giờ trận thật BLANK).
- Press count ước lượng bằng mắt từ frame 640×360 (±1 người); "không bao giờ 5+" không phụ thuộc
  sai số này.
- Frame tĩnh cách 2 phút không quay được chuỗi 5–8 s sau 1 pha press.
- Nhỏ: báo cáo §1 ghi "~25 frame phụ" nhưng tổng kết ghi "49 frame phụ" — số frame phụ không khớp
  nhau trong văn bản; 47 frame mẫu đều thì chắc chắn (đếm file: 47 u_ + 34 v_). Dùng 47 frame
  mẫu đều làm cơ sở số, frame phụ chỉ làm bằng chứng định tính.
- Frame X trùng nhãn sai đã loại khỏi bằng chứng (báo cáo §5).

## Trạng thái chuyển giao

- Đã gửi cho coordinator T4 (submission 7284ab96, 11:10 14/11) sau khi resume coordinator
  (trước đó coordinator im lặng từ 10:24, subagent.send báo "agent not found"; resume OK).
- Nghiên cứu sâu của chat Chiến thuật về cùng trận vẫn CHƯA trả lời (coordinator bên đó vẫn chạy)
  — khi về sẽ chuyển tiếp riêng, T4 không chờ.
- Phần pressing/contain (DESIGN-T4-DELTA §11.10.2, trước đây chờ chuẩn PL): báo cáo video này
  chính là bằng chứng chuẩn PL — đưa vào thiết kế theo đúng luật (design QC nếu đổi cơ chế).
