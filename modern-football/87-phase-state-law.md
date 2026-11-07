# File 87 — Luật phase state mới (PROVISIONAL, chưa established)

Nguồn: lệnh ba 2026-10-31 23:15 qua chat UI Game, chuyển sang chat Chiến thuật trong cycle 8h cải thiện 2026-10-31.
Trạng thái: ☐ Not done. Đây là bản nháp giờ 0, chưa qua LAP-10X, chưa qua QC độc lập, chưa đủ N=3 nguồn độc lập theo file 56, nên KHÔNG được ghi là established, KHÔNG được dùng để khóa engine.

## 1. Định nghĩa cần tách rõ
- Phase: giai đoạn của một đội trong một khoảng thời gian (ví dụ BUILD-UP, tấn công tổ chức, chuyển đổi, phòng ngự tổ chức). File 55 đã nói formation là hàm của phase, nhưng chưa nói rõ phase của hai đội quan hệ với nhau ra sao.
- Phase state: trạng thái phase của MỘT đội tại MỘT thời điểm, kèm theo đội đó đang có bóng hay không, và bóng đang ở đâu (vùng sân, tình huống chết hay sống).
- Cặp phase state: hai phase state cùng thời điểm, một của đội A và một của đội B. Luật mới nói về cặp này, không nói về một đội đơn lẻ.

## 2. Luật 1 — Hai đội không bao giờ cùng một phase state
- Nếu đội có bóng đang ở BUILD-UP, đội không bóng không thể cũng ở BUILD-UP. Đội không bóng lúc đó phải ở một state khác, ví dụ pressing, phòng ngự tổ chức, hoặc chuyển đổi phòng ngự, tùy theo vị trí và áp lực.
- Nếu đội có bóng đang ở tấn công tổ chức, đội không bóng phải ở phòng ngự tổ chức hoặc một state phòng ngự khác, không phải tấn công tổ chức.
- Hệ quả cho mô hình: không được gán cùng một nhãn phase cho cả hai đội trong cùng một tick. Timeline và event log (file 66) phải ghi phase state riêng cho từng đội trong cùng một tick, nếu không sẽ không đối chiếu được với trận thật.
- Điều chưa rõ, ghi BLANK: danh sách đầy đủ các state đối tác cho từng state là gì, và bảng chuyển state đầy đủ. File này chỉ nêu nguyên tắc, và §7 đã có nhóm lý do chuyển đầu tiên (trong đó có lý do tỉ số + thời gian do ba bổ sung 2026-11-03), chưa đủ thành bảng đầy đủ.

## 3. Luật 2 — Ném biên và thủ môn phát bóng đều là BUILD-UP trước, rồi mới switch
- Ném biên: khi bóng vào tay người ném, đội ném chưa ở tấn công tổ chức hay bất kỳ phase nào khác. State đầu tiên sau khi bóng vào cuộc là BUILD-UP của đội ném, cho tới khi có một trigger switch (ví dụ bóng đã qua tuyến pressing đầu tiên, hoặc bóng đã vào 1/3 cuối, hoặc đội ném mất bóng).
- Thủ môn phát bóng: tương tự, state đầu tiên là BUILD-UP của đội phát bóng, không phải tấn công tổ chức ngay từ quả phát bóng.
- Hệ quả cho mô hình: các event throw_in và goal_kick trong engine hiện tại chỉ là đổi quyền hoặc phát bóng, chưa có state BUILD-UP gắn theo sau. Việc gắn state này là việc của chat Hệ thống khi họ quyết, chat Chiến thuật chỉ ghi luật và bằng chứng cần, không sửa engine.
- Điều chưa rõ, ghi BLANK: trigger switch chính xác là gì cho từng trường hợp (ném biên nhanh, ném biên dài, phát bóng ngắn, phát bóng dài), và thời gian tối đa một đội ở BUILD-UP sau restart là bao lâu trước khi bị coi là không tiến triển.

## 4. Luật 3 — Catalog phase/state học từ trận thật, kể cả state chưa có tên
- Khi phân rã video trận thật (City–Liverpool full match, MU–Bournemouth), nếu gặp một trạng thái không khớp với bất kỳ state nào đã có trong file 55, không được ép nó vào state gần nhất. Ghi nó vào catalog với mô tả, bằng chứng (thời điểm, đội, vị trí, hành động), và nhãn UNNAMED, chờ đủ N=3 nguồn độc lập mới đặt tên và established.
- Một video không lật mô hình. Một state chưa có tên trong một video chỉ là provisional, không phải luật mới.
- Verdict cho từng state trong catalog theo file 56: CÓ (state đã có trong mô hình và video xác nhận), THIẾU (video có state mà mô hình chưa có), SAI (mô hình nói có state đó nhưng video cho thấy không đúng), GIẢI_QUYẾT (đã sửa mô hình và video sau xác nhận).

## 5. Bằng chứng cần trong 8h này (chưa có, không bịa)
- Ít nhất một cặp phase state đo từ trận thật, ghi rõ tick/thời điểm, đội có bóng, đội không bóng, và state của từng đội.
- Ít nhất một trường hợp ném biên và một trường hợp phát bóng, ghi rõ state BUILD-UP sau restart và trigger switch nếu có, hoặc ghi BLANK nếu không thấy trigger.
- Ít nhất một state UNNAMED nếu gặp, hoặc ghi rõ là trong các pha đã xem chưa gặp state chưa có tên.
- Cho tới khi có ba bằng chứng trên từ nguồn độc lập, file này vẫn là PROVISIONAL.

## 7. Lý do chuyển phase — bắt buộc ghi kèm mỗi lần switch (ba bổ sung 2026-11-03 18:39–18:40)

- Nguyên tắc ghi: mỗi lần một đội chuyển state, file phân tích phải ghi thêm một trường "lý do chuyển" kèm bằng chứng quan sát được (thời gian video, vùng bóng, đổi quyền, restart). Không ghi switch trần không lý do. Lý do không quan sát được thì ghi BLANK, không suy ý đồ.
- Các nhóm lý do đã biết (chưa phải bảng đầy đủ):
  1. Restart: kickoff, ném biên, thủ môn phát bóng, phạt, phạt góc — state đầu tiên sau restart là BUILD-UP (Luật 2), rồi mới switch.
  2. Đổi quyền kiểm soát: mất bóng / cướp bóng / bóng chết đổi đội cầm bóng.
  3. Đổi vùng: bóng qua tuyến pressing đầu tiên, vào 1/3 cuối, hoặc rời final-third về giữa sân (trường hợp này là recycle, xem vòng 06 W7: probing → POSSESSION RECYCLE khi vùng bóng về giữa sân).
  4. Press không nổ / press thất bại: đội không bóng lùi về giữ shape, block, thay vì tiếp tục áp sát.
  5. Trạng thái tỉ số + thời gian còn lại — lý do ba chốt ngày 2026-11-03: đội đang thắng đủ số bàn thì chuyển sang control qua lại (giữ bóng, chuyền qua lại, recycle) và thủ nhẹ nhàng để bảo toàn quân số (giữ shape, không press gắt, giảm tranh chấp rủi ro, tránh thẻ/chấn thương không cần thiết). Ví dụ ba cho: 4-0 ở hiệp hai là ok, hoặc 3-0 ở phút 80.
- Ranh giới quan trọng của nhóm 5:
  - Đây là VÍ DỤ, không phải ngưỡng cứng. "Đủ số bàn" phải xét cùng lúc tỉ số VÀ thời gian còn lại, không xét riêng tỉ số. 3-0 ở phút 80 và 4-0 ở hiệp hai là hai ví dụ về thế dẫn thoải mái cuối trận; ngưỡng chính xác (bao nhiêu bàn + còn bao nhiêu phút thì bắt đầu chuyển) vẫn BLANK, cần đo từ trận thật, không suy từ hai ví dụ.
  - "Bảo toàn quân số" là ý đồ, không đọc được từ một frame shape giữ nguyên. Chỉ được ghi lý do này khi có đồng thời: (a) tỉ số dẫn đủ, (b) thời gian cuối trận, (c) hành vi quan sát được — press giảm rõ, shape giữ, bóng được recycle thay vì đẩy nhanh lên. Thiếu (a) hoặc (b) thì lý do ghi BLANK, không ghi "đang bảo toàn quân số".
  - CẢNH BÁO áp dụng cho trận City–Liverpool đang mổ: video này KHÔNG có scorebug, KHÔNG có đồng hồ trận, tỉ số chung cuộc UNKNOWN, phút trận UNKNOWN. Vì vậy KHÔNG được gán ví dụ "3-0 phút 80" hay "4-0 hiệp hai" vào trận này, và không được dùng nhóm 5 để giải thích một switch trong trận này trừ khi tỉ số + thời gian của chính pha đó được xác lập từ nguồn khác. Nhóm 5 là luật chung ba cho, chờ trận có đủ tỉ số + đồng hồ để kiểm chứng, không phải kết luận về trận City–Liverpool.
- Áp dụng cho pass 2: P2-2, P2-3, P2-4 phải ghi lý do chuyển cho từng switch theo §7 này; P2-4 (catalog pressing trigger) phải có cột lý do chuyển riêng, trong đó lý do tỉ số + thời gian là một cột, không gộp với trigger pressing theo bóng. File này vẫn PROVISIONAL, ☐ Not done, không established, không dùng để khóa engine.

## 8. Cái gì không được làm từ file này
- Không dùng file này để sửa engine, sửa file 55, hay khóa bất kỳ state nào.
- Không ghi green_bug_free, không ghi established.
- Không suy trigger switch từ một pha duy nhất.
