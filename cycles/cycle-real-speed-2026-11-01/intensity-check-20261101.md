# Kiểm tra cường độ: sim (MU-Arsenal, engine D2) vs video thật (Man City-Liverpool)

- Lệnh ba 2026-11-01 10:38: "xem thử trận arsenal xem cường độ như thế đúng chưa. Bố thấy chưa đâu" + "Ko thì xem trận MC, CÁC VIDEO BỐ TẢI VỀ".
- Kiểm tra đĩa: KHÔNG có video trận Arsenal nào. Video thật có: MU-Bournemouth (107.8 phút, 720p) và Man City-Liverpool (93.8 phút, 360p, đã xem full + dossier 2026-10-31). Theo lệnh fallback của ba, lấy MC làm chuẩn thật; sim lấy MU-Arsenal (10 seed, code D2 hiện tại).
- Định nghĩa cường độ dùng ở đây: (1) pressing: tần suất + cự ly kích hoạt; (2) sprint: quãng đường + tốc độ đỉnh; (3) tổng quãng đường; (4) tranh chấp: số lần + tỉ lệ thắng sạch; (5) độ fade hiệp 2; (6) tính bùng nổ (tăng tốc/giảm tốc). Số tham chiếu PL là mức thường thấy, KHÔNG phải số đo trận MC cụ thể (broadcast 360p không đo được tốc độ/quãng đường chính xác — dossier đã ghi rõ giới hạn này).

## Số sim (10 seed, code D2 — đo thật)
- Tổng quãng đường: 8610m/cầu thủ/trận (sprint-effort 2049, jog 4339, walk 2222). Tham chiếu PL ~10.500m → sim THIẾU ~18%.
- Sprint-effort: 2049m = 24% tổng quãng đường. Lưu ý định nghĩa: đây là quãng đường ở effort "sprint" (carrier có khoảng trống sprint, presser <10m sprint, tranh bóng lỏng sprint, chạy chỗ phạt góc sprint), KHÔNG phải quãng đường tốc độ >7 m/s. Sprint tốc độ thật PL chỉ ~300m (~3%). Dù trừ chênh định nghĩa, sim vẫn sprint quá nhiều.
- Tốc độ đỉnh per-tick (max 220 cầu thủ-trận): 8.62 m/s. Tham chiếu đỉnh PL ~10–10.3 m/s → sim THẤP hơn ~15%.
- Pressing: events (vào 10m carrier) 1598/trận = 17.8/phút; episodes (vào bán kính 15–35m) 130.3/cầu thủ/trận; pressDist 3300m/cầu thủ = 38% tổng quãng đường trong bán kính press. Real: pressing có chọn lọc (xem dưới), không phải lúc nào cũng press.
- Sprint-to-steal: 1.0/cầu thủ/trận — bùng nổ cướp bóng HIẾM dù episodes 130 lần. Pressing sim nhiều nhưng không bùng nổ.
- Tranh chấp: tackle events 117.8/trận; metrics tacklesAttempted 6.2/cầu thủ (136/trận — hai counter lệch nhau, ghi rõ counter nào); thắng sạch 1.0/cầu thủ (~16% attempts). Real thắng tranh chấp cao hơn nhiều (~60%+ cho tackle có kết quả).
- Fade hiệp 2: press H1 806 vs H2 792 (−1.7%); quãng đường H1 4410 vs H2 4200 (−4.8%) — pressing gần như KHÔNG giảm cuối trận.
- Chuyền 1053/trận (tham chiếu ~900, cao nhẹ); phạm lỗi 18.6/trận (tham chiếu ~20–24, gần đúng).
- Lưu ý đo: distanceCovered KHÔNG có trong playerMetrics mapping (chỉ có band sums) — script v1 đọc field này ra NaN là lỗi script của con, KHÔNG phải bug sim; quãng đường sạch lấy từ band sums (8610m). Snapshot-chord 8221m và top1s 63.95 m/s bị nhiễm restart snaps (teleport) — không dùng.

## Video thật MC (dossier full-watch + 4 frame mẫu mới, cách nhau ~8 phút)
- Frame mẫu ~8 phút: đội hình giăng, dáng đứng thẳng, không cụm press sát bóng — cường độ THẤP ở khoảnh khắc này.
- Frame mẫu ~31 phút: cụm cầu thủ quanh vòng cấm (tình huống tấn công vs block), dáng đứng/chạy nhẹ, không sprint rõ — cường độ positional, không phải pressing swarm.
- Frame mẫu ~55 phút: camera chiến thuật cao, đội hình giăng đều, không press sát — THẤP.
- Frame mẫu ~79 phút: khoảnh khắc CẢM NHẬN mạnh nhất: 1 cầu thủ đỏ chạy sải dài đuổi theo người cầm bóng + 1 pha tranh chấp có người nằm sân — chase + duel, cường độ CAO ở khoảnh khắc này.
- Dossier (full watch): pressing thật là containment (không presser trong ~5m ở W1), single-side approach (W3), transition chase sprint từ sau (W5), back-pressure carry (W4). KHÔNG thấy 2-man clamp. Kết luận dossier: cường độ thật là BURSTY — đoạn dài giữ shape/contain, xen kẽ bùng nổ chase/duel — không phải press liên tục.

## Verdict: ba ĐÚNG — sim chưa đúng cường độ, ở 6 điểm
1. Pressing quá thường xuyên + quá lỏng: 17.8 lần/phút ở trigger 10m, 130 episodes/cầu thủ, 38% quãng đường trong bán kính press — vs thật: chọn lọc, có đoạn contain hoàn toàn, approach 1 phía.
2. Sprint quá nhiều nhưng đỉnh quá thấp: effort-sprint 24% quãng đường vs đỉnh chỉ 8.62 m/s (thật ~10.3). Sprint hoài mà không bao giờ thật nhanh.
3. Không có số "run" và không có tăng tốc: effort chỉ có walk/jog/sprint (jog ~5 → sprint ~9.45, nhảy cóc, không có gear 6–7.5 m/s); movePlayer chạy tốc độ hằng số mỗi tick, không ramp tăng tốc/giảm tốc → chuyển động nhìn "trôi", không bùng nổ.
4. Tổng quãng đường thiếu ~18% (8610 vs ~10.500m).
5. Tranh chấp nhiều nhưng thắng sạch ít (~16%) — cảm giác scrappy, không physical-clean.
6. Fade hiệp 2 quá yếu ở pressing (−1.7%) — thật pressing/high-speed cuối trận giảm rõ hơn.

## Lever sửa (chưa implement — chờ ba hoặc vào calibration)
- Tách "approach" (10m) khỏi "press" (5m) trong đếm + hành vi contain: chỉ press khi đủ trigger (vùng bẫy, chỉ thị pressing), còn lại giữ shape — dùng pressIntensity đã có sẵn làm cổng.
- Thêm gear "run" (6.5–7.5 m/s) giữa jog và sprint; sprint chỉ dành cho: sprint-to-steal, chase từ sau, run in behind, carrier bứt tốc vào khoảng trống — kèm ramp tăng tốc ~1s thay vì tốc độ hằng số.
- Nâng đỉnh sprint về ~10–10.5 m/s ở pace 20 + năng lượng đầy (đo lại sau D1).
- Tỉ lệ thắng tackle: kiểm tra resolveTackle (điều kiện thắng) ở vòng sau.
- Quãng đường: thêm di chuyển không bóng (support runs, shape shifts) để đóng gap 18%.
