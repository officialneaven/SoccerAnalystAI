# CYCLE — Đo pressing từ tracking thật (SoccerTrack GSR, 22 cầu thủ)

- **Lệnh ba (2026-11-07):** "Cảm giác pressing chưa thật như video. Sao ko xem vị trí và cách di chuyển của 22 cầu thủ?"
- **Phạm vi:** CHỈ ĐO. Không sửa engine, không chạy sim production, không tuyên bố Done/green.
- **Nguồn:** SoccerTrack-v2, trận 117093, hiệp 1. GSR 25fps (tọa độ 2D tất cả cầu thủ) + ball npz (đã có local, full hiệp) + BAS 12 loại action (đã có local). File GSR đầy đủ (~2,7GB/hiệp) KHÔNG tải về — stream theo cửa sổ.
- **Cửa sổ đo:** frame 1500–16500 = phút 1:00–11:00 hiệp 1 (10 phút, 15000 frame). Chọn từ pre-scan ball/BAS: ball-known trung bình ~75%, 279 BAS action, đầu hiệp (stream rẻ nhất), tránh phút mù 13 (ball 3,4%) và 34 (14,9%).

## Ma trận REQ → TASK (đã chạy xong 2026-11-07 — đo xong, KHÔNG tuyên bố Done/green)

| REQ | Nội dung | TASK | Evidence |
|-----|----------|------|----------|
| R1 | Định nghĩa đo TRƯỚC khi đo (tránh định nghĩa hậu nghiệm) | Viết §1 vào DIAG-PRESS-GSR.md: carrier, episode, committed press, coordinated, outcome, trigger, spell — mọi ngưỡng PROVISIONAL + nguồn | DIAG-PRESS-GSR.md §1 |
| R2 | Kiểm chứng dữ liệu trước (stream cửa sổ nhỏ) | Stream 1 phút (frame 2500–4000): 22 cầu thủ/frame? track ổn định? GK flip? jersey null? ball coverage? BAS khớp GSR? Carrier-rule (nearest ≤2,5m) đúng bao nhiêu vs BAS actor? | verify-window.json + §2 DIAG |
| R3 | Stream cửa sổ 10 phút | stream_gsr_window.py frames 1500–16500, lưu gsr-window-press-10min.json | file dữ liệu thô (330.022 record, 680,9 MB stream trong 253s) |
| R4 | Chạy đo trên cửa sổ 10 phút | measure_press_gsr.py: episode/phút, presser trung bình + phân phối, khoảng cách lúc bắt đầu, thời gian episode, trigger quan sát được, kết quả (regain / forced pass / beaten / unresolved), containment spells | measure_press_gsr.json (v2) + §3–4 DIAG |
| R5 | Bảng gap vs engine + giới hạn nguồn | Đối chiếu số thật vs engine (press 17,8/phút @10m; episode 130,3/cầu thủ/trận; pressDist 38%; H2 fade −1,7%); GSR là amateur — ghi cả số amateur và số video PL (City–Liv, MU–Bou), không chọn một bên | §5–6 DIAG |
| R6 | Tài liệu hoá | DIAG-PRESS-GSR.md + script đo + dữ liệu thô | file DIAG |

## Kết quả chính (v2 — xem chi tiết DIAG-PRESS-GSR.md §4–6)

- Episode 5m: **141 / 10 phút = 14,1/phút**; committed 59,6%; coordinated 39,7%; presser lúc mở 1,47 (solo 60%); thời lượng median 0,88s; vận tốc đóng median 0,16 m/s (41% âm — jockey).
- Kết quả: ép chuyền 30%, regain 42% (effective 17%), beaten 20%, unresolved 8%.
- Containment spell: **105** (coordinated 75%), gần bằng episode (141).
- Engine-definition: press events 10m @25m **16,0/phút wall** (engine 17,8); episodes/hậu vệ/trận **180,9** (engine 143,3); **pressDist share 14,8% (engine 38%)** — gap số lớn nhất.
- **Gap lớn nhất không phải tần suất mà là cơ chế:** engine hút về bóng + không có contain + presser luôn đóng vào.

## Sửa phương pháp trong lúc đo (ghi rõ, không giấu)

1. **Carrier v1 → v2:** nearest thô từng frame FLICKER (551 segment, median 0,2s; bóng đổi carrier lúc đang bay 7,08 m/s). V2 = sticky 6 frame + BAS-anchored (pass-type → None; DRIVE/TACKLE/BLOCK → actor). Kết quả v1 lưu trữ `measure_press_gsr_raw.json`, không dùng làm số chính.
2. **Engine counters v1 → v2:** v1 reset inside-state mỗi frame carrier None → 842 events (gấp 4,7×). V2 mirror đúng sim.ts (state đóng băng khi carrier null; event 10m một lần mỗi episode bán kính R).
3. **Streamer:** sửa 1 lỗi regex (form confirm có thêm `method="get"` sau `action`).
4. **Đính chính giả định trong CYCLE này:** jersey GSR KHÔNG null trong trận này (0/330.022) — ngược với "thường null"; episode engine 130,3/cầu thủ tính trên CẢ 22 cầu thủ gồm GK → 143,3/hậu vệ ngoài sân.

## Số engine đã biết (để đối chiếu, từ INTENSITY CHECK 2026-11-01 + sim.ts)

- Press event (file-66, vào 10m carrier): **1598/trận = 17,8/phút**
- Press episode (vào bán kính 15–35m): **130,3/cầu thủ/trận** (~2866 episode đội/trận)
- pressDist: **3300m/cầu thủ = 38% tổng quãng đường** trong bán kính press
- Sprint-to-steal: **1,0/cầu thủ/trận** (bùng nổ cướp bóng hiếm dù episode 130 lần)
- H2 fade: press H1 806 vs H2 792 (**−1,7%**)
- Dossier video PL: pressing thật là BURSTY — đoạn dài contain/shape, xen kẽ bùng nổ chase/duel; không thấy 2-man clamp; containment W1, single-side approach W3, transition chase W5, back-pressure W4

## Định nghĩa đo (DRAFT — chốt ở DIAG §1 trước khi đo)

- **Carrier:** cầu thủ gần bóng nhất, bóng known (status != 0), khoảng cách ≤ 2,5m (PROVISIONAL — grid 1,05×0,68m; ball-to-actor 0,68–1,72m ở BAS live). Ngoài ra = UNKNOWN. Kiểm chứng vs BAS actor.
- **Episode (tương thích file 34):** hậu vệ (không tính GK đội press? — ghi rõ khi đo) trong 5,0m của carrier; bắt đầu khi vào, kết thúc khi ra / bóng unknown / đổi carrier / có pass. Tối thiểu 0,5s (12 frame @25fps) mới tính; ngắn hơn = "touch", báo riêng.
- **Committed press (mới, theo vận tốc — ý ba):** episode + vận tốc khép về carrier ≥ 1,0 m/s trung bình (PROVISIONAL) HOẶC min dist < 1,5m. Vận tốc khép = −d(dist)/dt trên cửa sổ 1s.
- **Coordinated:** ≥1 presser khác trong 5m của carrier lúc episode bắt đầu (file 34). Còn lại solo.
- **Outcome (trong 3s sau episode kết thúc):** REGAIN (đội press giành bóng; new carrier chính là presser = effective file 34), FORCED PASS (BAS PASS/HIGH PASS/CROSS của đội carrier trong lúc bị press — bypassed, chỉ tính presser gần nhất), BEATEN (đội carrier giữ bóng + carrier đi >5m không chuyền — qua mặt bằng carry), UNRESOLVED (hậu vệ rời bán kính, không pass/regain trong 3s). FOUL = BLANK (BAS không có class foul).
- **Containment spell (file 34):** hậu vệ goal-side, băng 5–15m, duy trì ≥1s (25 frame), không bao giờ vào 5m. Hướng tấn công: LEFT +x, RIGHT −x (kiểm chứng từ GOAL/BAS).
- **Trigger (quan sát được lúc episode bắt đầu):** zone bóng (own/mid/final theo attack coord), tốc độ carrier (đứng <0,5 / di chuyển), thời gian từ lúc carrier nhận bóng (frame từ lúc đổi carrier / BAS PASS gần nhất), carrier có bị cô lập không (teammate gần nhất >10m?), cover sau lưng presser (đồng đội presser goal-side trong 10m?), số hậu vệ trong 15m.
- **Tốc độ:** vị trí grid-quantized → tốc độ/hướng qua cửa sổ trung tâm ±12 frame (0,96s), như convert script. Không dùng bước frame-to-frame.

## Giới hạn nguồn (ghi trong DIAG, không giấu)

- GSR = bóng đá đại học/amateur (SoccerTrack-v2), KHÔNG phải Premier League. Không suy "chuẩn PL" từ số amateur.
- Ball status 1/2/3 nghĩa chưa có tài liệu — coi mọi nonzero là "có vị trí".
- Không có hướng cơ thể, không có số áo thật đã đối chiếu (jersey GSR có đầy đủ trong trận này — 0/330.022 null — nhưng chưa đối chiếu áo thật), không có class foul trong BAS.
- BAS trộn hiệp 1+2 — lọc gameTime "1 -".
