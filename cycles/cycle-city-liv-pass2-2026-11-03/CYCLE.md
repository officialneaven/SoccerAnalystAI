# CYCLE — Man City vs Liverpool, pass 2 (tiếp nối cycle 8h ngày 2026-11-03)

- Lệnh ba: 2026-11-03 18:21 +07 "Tiếp tục mổ xẻ" = mở cycle mới làm tiếp pass 2 trong CLOSING.md của cycle 8h (`../cycle-city-liv-8h-2026-11-03/CLOSING.md` §5). Cycle 8h đã chốt ☐ Not done, cron cũ đã tắt — cycle này là lần chạy mới, không nối cron cũ.
- Nguồn: cùng video `~/workspace/SoccerAnalystAI/videos/ref/FULL MATCH ｜ Manchester City v Liverpool ｜ Quarter-Final ｜ Emirates FA Cup 2025-26-05ny1bmo-Kk.mp4` (5628s, 640×360, KHÔNG scorebug, KHÔNG đồng hồ — chỉ dùng thời gian video).
- Sự thật nền (giữ nguyên từ cycle 8h): 4 bàn City t≈2286, t≈2806, t≈3155, t≈3586; tỉ số chung cuộc UNKNOWN; bàn Liverpool KHÔNG QUAN SÁT ĐƯỢC ≠ không ghi bàn; scorer bàn 3 HIGH-theo-ăn-mừng (#42 SEMENYO) nhưng CHƯA frame-proven — mọi quyết định ở CLOSING §4/§5 vẫn thuộc về ba, cycle này KHÔNG tự quyết thay.

## Luật (kế thừa cycle 8h, bắt buộc)

- Chỉ ghi điều thấy trong frame. Frame cutaway (HLV, CĐV, cận cảnh mặt) loại ra. Stat board quảng cáo không phải dữ liệu trận đấu.
- Luật phase: mỗi đội ghi state từ dữ liệu của chính nó (cấm suy phủ định), cặp state luôn khác nhau, restart → BUILD-UP trước.
- Chưa quan sát = ghi "chưa quan sát", không ghi "không tồn tại". Số áo không đọc được thì ghi role + "số áo không đọc được", KHÔNG đoán tên.
- Mỗi hạng mục = 1 thư mục riêng (pass2-P2-N), 4 file hệ thống (report, players, events, params) — KHÔNG ghi đè thư mục đã có, KHÔNG sửa file vòng pass 1.
- Các vòng giữa chỉ ghi file, không nhắn cho ba. Chỉ file chốt (CLOSING-pass2.md) mới tổng kết và báo cáo.

## Luật tư duy cầu thủ (ba chốt 2026-11-03 18:41–18:42, áp dụng mọi việc hệ thống từ nay)

- Cầu thủ là chủ thể tư duy, không phải máy phản xạ 1 bước: mỗi quyết định phải có lý do + bước tiếp theo mà nó chuẩn bị (tư duy phản ứng nhiều bước).
- Quyết định phục vụ một lối chơi: chiến thuật là tầng trên — cùng một tình huống, style khác nhau cho quyết định khác nhau (vd: dẫn đủ bàn → control/recycle, thủ nhẹ bảo toàn quân số). Không ghi mechanics trần, không phân tích hành động tách khỏi lối chơi nó phục vụ.
- Kiến trúc nhiều tầng conditions + chains: perception → game-state (tỉ số, thời gian, quân số) → style → intent → action → consequence (bước tiếp theo). Khung chains/ (thought/conditions/actions/predictions) là khung thực thi của luật này, không chỉ công cụ phân tích sau trận.
- Áp dụng ngay: P2-3..P2-5 ghi thêm trường tư duy/lý do + lối chơi phục vụ; bản sửa off-ball (A/B, đang chờ ba chọn) phải thiết kế qua tầng tư duy, không chỉ chặn line theo hình học.

## Thứ tự hạng mục

1. **P2-2 — Liverpool BUILD-UP sau khi thủng lưới.** Mở rộng đoạn sau kickoff bàn 1 (từ 2320), bàn 2 (từ 2830), bàn 3 (từ 3180); bàn 4 dùng lại dữ liệu vòng 01 (kickoff t≈3630 → BUILD-UP tới 3720, switch sau đó BLANK). Hỏi: build-up sau thủng lưới khác gì build-up thường (tốc độ, shape, tuyến)? Sau bàn 1/2/3 có kickoff trong đoạn cũ = BLANK — lần này phải bắt được kickoff + ít nhất 60–90s build-up.
2. **P2-3 — Rest defence của City qua cả 4 bàn + các chance (peak 1380, 2180, 4030).** Ghi HAI số như bài học P2-1: (a) số người goal-side visible, (b) số người ở làn sút/bọc lót. Peak chưa mổ trong cycle 8h.
3. **P2-4 — Catalog pressing trigger.** Từ nguyên liệu pass 1 (điểm âm + tiền trạng thái: vòng 05 0/11 frame, gesture không tính là trigger, press-jump count) → catalog có ngưỡng, chưa đủ ca thì ghi rõ thiếu ca nào.
4. **P2-5 — Set-piece routine + GK dive/save kiểm chứng lại bằng clip liên tục.** Quanh các bàn + quanh 2260–2285 (câu hỏi set-piece vs bóng sống ở bàn 1). Vẫn giữ "chưa quan sát" nếu clip không phân giải được.

## QUY TẮC DỪNG

- Khi cả 4 hạng mục đã có thư mục + 4 file: viết CLOSING-pass2.md (các hạng mục xong, tổng số file thật đếm bằng find, phát hiện chính, việc còn dở, quyết định vẫn chờ ba) rồi kết thúc. Người quản lý tắt cron sau khi nhận file chốt.
- Không tự nối dài trong im lặng: hết pass 2 thì dừng, không tự mở pass 3.

## Tiến trình

- [ ] P2-2 (đang chạy — subagent, thư mục pass2-P2-2)
- [ ] P2-3 (cron hourly)
- [ ] P2-4 (cron hourly)
- [ ] P2-5 (cron hourly)
- [ ] CLOSING-pass2.md + tắt cron + báo ba
