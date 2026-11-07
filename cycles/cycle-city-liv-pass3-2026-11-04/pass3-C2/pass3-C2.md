# Pass 3 — C2: Phân xử ứng viên TRANSITION CHASE, cửa sổ W5 3000–3005

- **Trận:** Manchester City v Liverpool, Quarter-Final, Emirates FA Cup 2025-26 (theo tên file video).
- **Video nguồn:** `~/workspace/SoccerAnalystAI/videos/ref/FULL MATCH ｜ Manchester City v Liverpool ｜ Quarter-Final ｜ Emirates FA Cup 2025-26-05ny1bmo-Kk.mp4` — 5628s, 640×360, KHÔNG scorebug, KHÔNG đồng hồ.
- **Thời gian dùng:** thời gian video (giây video). Tỉ số chung cuộc: **UNKNOWN**. Phút trận: **UNKNOWN**. Mọi suy động cơ từ tỉ số giả định đều bị cấm — báo cáo này không suy động cơ từ tỉ số.
- **Phạm vi:** CHỈ phân xử chase W5. Không quyết thay scorer bàn 3, CROSS, gesture, 3720, hay bất kỳ mục nào khác.
- **Trạng thái:** ☐ Not done (chưa LAP-10X, chưa audit theo vòng, chưa QC độc lập — đây là bằng chứng hạng mục, không phải verdict cuối của ba).

## 1. Phương pháp và dung sai

- Tách mới bằng ffmpeg vào thư mục hạng mục này:
  - 2fps toàn cửa sổ nới ±3s hai đầu: **2997–3008** (22 frame `frames_2fps/f_0001.png` … `f_0022.png`; f_0001 = 2997.0 danh nghĩa, bước 0.5s).
  - 5fps quanh khoảnh khắc chốt: **3003–3006** (15 frame `frames_5fps/g_0001.png` … `g_0015.png`; g_0001 = 3003.0 danh nghĩa, bước 0.2s; g_0006 = 3004.0, g_0011 = 3005.0).
  - Crop phóng to: cặp tiền cảnh (`crops/*_fg.png`, vùng x 0.30–0.72, y 0.62–1.00) và vùng bóng giữa sân (`crops/*_mid.png`, vùng x 0.40–0.88, y 0.28–0.72) cho f_0013, f_0014, f_0015, f_0016, f_0017.
  - Sheet tổng hợp quét: `tiles/tile_2fps.png` (6×4), `tiles/tile_5fps.png` (5×3); các frame chốt đã đọc lại ở full-res 640×360, không chỉ đọc tile.
- **Dung sai seek:** lệnh dùng `-ss` trước `-i` (fast seek) nên mốc tuyệt đối là **danh nghĩa, dung sai ±1–3s**; khoảng cách tương đối giữa các frame (0.5s ở 2fps, 0.2s ở 5fps) và thứ tự diễn biến là chắc chắn. Mọi mốc dưới đây đều là mốc danh nghĩa theo quy ước này.
- **Tính liên tục:** toàn bộ 2997–3008 là **một shot wide live duy nhất, camera pan phải mượt** theo bóng. Không có frame cutaway nào trong cửa sổ, không có replay, không có nhãn REPLAY, không có scorebug/đồng hồ. Board quảng cáo "betway" chỉ là quảng cáo — KHÔNG phải dữ liệu trận đấu, không dùng làm stat.
- **Luật ghi:** chỉ ghi điều thấy trong frame. Chưa quan sát = BLANK, không suy thành "không tồn tại". Không đoán tên cầu thủ, không gán số áo khi không đọc chắc — toàn bộ số áo trong cửa sổ này đều **không đọc được chắc** (xem `pass3-C2-players.md`).

## 2. Báo cáo theo giây video (danh nghĩa)

Hướng quy chiếu: "phải màn hình" = hướng camera pan và hướng bóng trôi trong cửa sổ này. Không gán hướng này thành khung thành đội nào (không có thông tin khung thành trong shot).

| Giây video (danh nghĩa) | Frame | Điều thấy trong frame |
|---|---|---|
| 2997.0 (nới, trước cửa sổ) | f_0001 | Shot wide giữa sân. Bóng ở vùng giữa sân lệch phải, quanh đó có cả áo đỏ và áo xanh da trời nhưng không có cầu thủ nào được phân giải chắc là đang khống chế bóng ở chân. Chưa có cặp chase nào xác định được. |
| 3000.0 | f_0007 | Bóng là chấm trắng nhỏ ở giữa sân, quanh vòng tròn giữa sân; không có cầu thủ nào có bóng chắc ở chân. Các cầu thủ đứng/chạy nhẹ quanh vòng tròn, chưa có cặp đuổi nhau rõ. |
| 3000.5–3002.0 | f_0008–f_0011 | Bóng vẫn ở vùng giữa sân, vị trí trôi dần sang phải màn hình theo camera pan. Không frame nào phân giải chắc một carrier (bóng ở chân một cầu thủ xác định). Cặp tiền cảnh (đỏ + xanh da trời) bắt đầu hiện rõ ở nửa dưới khung hình, chạy cùng hướng phải màn hình nhưng chưa sát nhau. |
| 3003.0 | f_0013 (+ crop fg/mid) | Cặp tiền cảnh: đỏ ở phía trước-trái, xanh da trời ở phía sau-phải, cách nhau theo đường chéo (ước lượng thị giác ~1–1.5 thân người theo chiều ngang khung hình gốc). Không có bóng ở chân cặp này — bóng (nếu thấy) vẫn ở vùng giữa sân, tách biệt làn chạy của cặp tiền cảnh. |
| 3003.5 | f_0014 (+ crop fg) | Cặp tiền cảnh giữ nguyên quan hệ: đỏ trước-trái, xanh da trời sau-phải, cùng hướng phải màn hình. Vẫn không có bóng ở chân cặp này. |
| 3004.0 — khoảnh khắc chốt theo P2-4 | f_0015 = g_0006 (+ crop fg/mid) | Cặp tiền cảnh **sát nhau nhất**: đỏ và xanh da trời chạy song song, gần như vai kề vai, đỏ ở bên trái, xanh da trời ở bên phải. Đây chính là "tư thế giống chase" mà P2-4 ghi ở f3004–f3005 — ở clip liên tục nó chỉ là một khoảnh khắc sát nhau, không kèm bóng. Vùng bóng giữa sân (crop mid): bóng là chấm trắng nằm trơ giữa sân, cầu thủ áo xanh da trời ở giữa đứng cách bóng, cầu thủ đỏ ở bên phải cách bóng — **không cầu thủ nào có bóng ở chân**. |
| 3004.2–3004.8 | g_0007–g_0010 | Cặp tiền cảnh đổi vai: đỏ tăng tốc vượt lên phía trước-phải, xanh da trời tụt lại phía sau-trái. Khoảng cách bắt đầu giãn ra thay vì thu hẹp. Bóng giữa sân vẫn không gắn với chân cầu thủ xác định nào. |
| 3004.5 | f_0016 (+ crop fg/mid) | Crop tiền cảnh: xanh da trời ở trên-trái, đỏ ở dưới-phải trong tư thế sprint, đã vượt lên trước. Crop giữa sân: bóng vẫn là chấm trắng trơ, cầu thủ đỏ ở gần bóng nhưng bóng không ở chân anh ta; cầu thủ xanh da trời ở dưới cầu thủ đỏ đó. Không có cặp carrier–chaser nào. |
| 3005.0 — cuối cửa sổ chính | f_0017 = g_0011 (+ crop fg/mid) | Crop tiền cảnh: **khoảng cách đã giãn rõ** — xanh da trời ở hẳn phía sau-trái, đỏ sprint ở hẳn phía trước-phải, cách nhau vài thân người (ước lượng thị giác, không phải số mét chính xác ở 360p). Crop giữa sân: bóng ở phía dưới-trái vùng crop, cầu thủ đỏ ở ngay bên phải bóng trong tư thế sải bước tới bóng (tiếp cận bóng rời, xem §4), cầu thủ xanh da trời ở phía trên cầu thủ đỏ đó — không ai đuổi sau lưng cầu thủ đỏ này để tạo thành cặp chase. |
| 3005.5 (nới, sau cửa sổ) | f_0018 | Cầu thủ đỏ tiền cảnh tiếp tục sprint phải màn hình, một mình ở làn tiền cảnh; cầu thủ xanh da trời tiền cảnh không còn chạy sát bên anh ta. Bóng giữa sân vẫn tách biệt. |
| 3006.0–3007.5 (nới) | f_0019–f_0022 | Cầu thủ đỏ tiền cảnh vẫn sprint phải màn hình, tới mép phải khung hình ở f_0022, vẫn một mình ở làn đó — không ai thu hẹp khoảng cách với anh ta, không có bóng ở chân anh ta. Bóng giữa sân tiếp tục trôi phải màn hình; ở f_0021–f_0022, cung vòng cấm bắt đầu lọt vào mép phải-trên khung hình nhưng không có pha dứt điểm hay tranh chấp nào ở đó trong các frame này. **Episode không tiếp tục qua biên cửa sổ thành một chase** — phần nới chỉ xác nhận sự phân kỳ tiếp diễn, không đảo verdict. |

## 3. Bảng đánh giá từng điều kiện S1 (vòng 08)

Tiêu chí: cần đủ cả 3, thiếu 1 là không đủ chuẩn.

| Điều kiện S1 | Kết quả | Bằng chứng frame (danh nghĩa) |
|---|---|---|
| (a) Carrier xác định được — bóng phân giải chắc gần chân một cầu thủ xác định được | **KHÔNG ĐẠT** | f_0015_mid (3004.0): bóng là chấm trắng trơ giữa sân, không ở chân ai. f_0016_mid (3004.5) và f_0017_mid (3005.0): bóng vẫn không ở chân cầu thủ xác định nào; cầu thủ đỏ gần bóng nhất ở 3005.0 chỉ đang sải bước tới bóng rời, chưa được phân giải là khống chế bóng. Cặp tiền cảnh (đỏ + xanh da trời) không có bóng ở chân trong bất kỳ frame nào 3003–3005 (crop fg f_0013–f_0017: mặt cỏ quanh chân cả hai đều trống). |
| (b) Chaser cùng hướng với carrier qua ≥2 frame liên tiếp | **KHÔNG ĐẠT theo nghĩa chase** (chỉ có chạy cùng hướng, không có carrier để đối chiếu) | Nếu tách riêng cặp tiền cảnh: đỏ và xanh da trời cùng hướng phải màn hình qua ≥2 frame liên tiếp (f_0013→f_0014→f_0015, 3003.0–3004.0) — nhưng đó là chạy cùng hướng song song, không phải "cùng hướng với carrier" vì không có carrier (điều kiện (a) đã trượt). Với bóng giữa sân: không xác định được cặp nào gồm một carrier và một người cùng hướng với carrier đó qua ≥2 frame. Ghi đúng mức này, không nâng "cùng hướng" thành "đủ (b)". |
| (c) Chaser thu hẹp khoảng cách với carrier (thấy rõ thu hẹp, không cần số mét chính xác) | **KHÔNG ĐẠT — quan sát được điều ngược lại** | Cặp tiền cảnh: từ sát nhau nhất ở 3004.0 (f_0015_fg), khoảng cách **giãn ra** ở 3004.5 (f_0016_fg: đỏ vượt lên trước-phải) và giãn rõ ở 3005.0 (f_0017_fg: xanh da trời tụt hẳn sau-trái, đỏ ở hẳn trước-phải), rồi tiếp tục giãn ở 3005.5–3007.5 (f_0018–f_0022: đỏ một mình ở làn tiền cảnh). Người phía sau (xanh da trời) không đuổi kịp người phía trước; người phía trước (đỏ) bỏ xa người phía sau. Không có cặp nào khác trong cửa sổ cho thấy thu hẹp khoảng cách với một carrier. Lưu ý chống cherry-pick: từ 3003.0→3004.0 khoảng cách cặp tiền cảnh có thu lại đôi chút trước khi sát nhau, nhưng (i) đối tượng thu hẹp không phải carrier (không có bóng), và (ii) ngay sau đó diễn biến đảo chiều thành giãn ra — một đoạn thu hẹp không-carrier rồi phân kỳ không thể tính là (c) của một chase. |

## 4. Verdict

### **KHÔNG PHẢI CHASE** (không đủ chuẩn TRANSITION CHASE; không giữ ở mức "ứng viên" vì clip cho bằng chứng ngược)

- Thiếu cả 3 điều kiện theo nghĩa chase: (a) không có carrier xác định, (b) không có chaser đối chiếu với carrier, (c) chuyển động tương đối quan sát được là **phân kỳ**, không phải thu hẹp.
- Giải thích đúng cho "tư thế giống chase" ở f3004–f3005 của P2-4: đó là khoảnh khắc cặp tiền cảnh (đỏ + xanh da trời) chạy song song sát nhau ở 3004.0, rồi cầu thủ đỏ tăng tốc vượt lên và bỏ xa cầu thủ xanh da trời. Diễn biến đầy đủ là **chạy song song rồi phân kỳ / sprint vượt lên trước**, không phải một người đuổi theo người giữ bóng. Cầu thủ đỏ tiền cảnh sprint phải màn hình một mình tới hết phần nới (3007.5) mà không có bóng ở chân và không có ai đuổi theo sau lưng anh ta.
- Diễn biến phụ ở giữa sân (cầu thủ đỏ tiếp cận bóng rời ở 3005.0) là **tiếp cận bóng rời**, không phải chase: không có carrier bị đuổi, không có người đuổi sau lưng anh ta thu hẹp khoảng cách. Không ghi pha này thành chase, pressing, hay tranh chấp — chỉ ghi là tiếp cận bóng rời, outcome sau 3005.0 (anh ta có khống chế được bóng hay không) nằm ngoài cửa sổ chính và không được suy đoán.
- Do đó ứng viên transition chase W5 **bị loại** ở pass 3. Nếu ba muốn giữ lại một nhãn nào đó cho cặp tiền cảnh, nhãn đúng là "chạy song song rồi phân kỳ (parallel run → separation)", không phải chase, không phải pressing episode.

## 5. Đối chiếu dossier W5

| Điểm dossier W5 nói | Đối chiếu clip liên tục 3000–3005 | Kết luận |
|---|---|---|
| Bóng ở biên phải | **KHÔNG KHỚP.** Trong 3000–3005 bóng (khi phân giải được) ở vùng giữa sân, quanh vòng tròn giữa sân rồi trôi dần sang phải màn hình, còn xa mới tới biên phải; biên phải / vòng cấm chỉ bắt đầu lọt khung ở phần nới 3007.5 (f_0022), và khi đó cũng không có bóng ở biên. | Dossier sai ở vị trí bóng. |
| Cầu thủ đỏ sprint đuổi City | **KHỚP MỘT NỬA, SAI QUAN HỆ.** Có một cầu thủ đỏ sprint phải màn hình ở tiền cảnh (3003–3007.5) và có một cầu thủ City (xanh da trời) ở gần anh ta lúc đầu — nhưng cầu thủ đỏ không đuổi theo cầu thủ City đó: anh ta vượt lên trước rồi bỏ xa, cầu thủ City tụt lại sau. Không có bóng ở chân ai trong cặp này nên cũng không thể nói đỏ "đuổi người giữ bóng". | Dossier đúng là "có đỏ sprint", sai là "đuổi". |
| (Hàm ý) Đây là một episode chase | **KHÔNG KHỚP.** Đủ 3 điều kiện S1 đều không đạt theo nghĩa chase (xem §3); chuyển động tương đối là phân kỳ. | Dossier không được xác nhận; ứng viên bị loại. |

- Lưu ý công bằng với dossier cũ: P2-4 chỉ có frame 1fps và đã tự ghi cửa sổ này ở mức NOT CLEARLY MATCHING (dossier KHÔNG bị tuyên bố sai ở pass 2). Pass 3 với clip liên tục 2fps + 5fps + crop đã phân giải được điều mà 1fps không phân giải được: cặp tiền cảnh phân kỳ, bóng giữa sân không gắn carrier. Vì vậy kết luận này là **nâng mức phân giải của bằng chứng**, không phải "dossier cũ bịa" — dossier đúng phần "có đỏ sprint", sai phần "vị trí bóng ở biên phải" và "quan hệ đuổi".

## 6. Tư duy cầu thủ (luật ba chốt 2026-11-03 — mỗi hành động kèm lý do + bước tiếp theo nó chuẩn bị + lối chơi nó phục vụ; game-state UNKNOWN ghi rõ)

- **Cầu thủ đỏ tiền cảnh — sprint phải màn hình 3003–3007.5.** Lý do quan sát được: làn trước mặt anh ta trống, bóng và khối cầu thủ đang trôi phải màn hình — anh ta chạy trước để tới vị trí mới trước khi bóng tới (đọc từ hướng chạy + làn trống, không suy từ tỉ số). Bước tiếp theo nó chuẩn bị: có mặt ở khu vực phải màn hình trước/trong khi bóng tới đó (vị trí cụ thể sau 3007.5: BLANK, ngoài cửa sổ). Lối chơi nó phục vụ: BLANK — một pha sprint đơn lẻ không đủ để gán lối chơi đội; không suy thành pressing hay phản công khi không có carrier/mục tiêu tranh chấp.
- **Cầu thủ xanh da trời tiền cảnh — chạy cùng hướng rồi tụt lại sau 3004.5–3005.0.** Lý do quan sát được: anh ta không tăng tốc theo kịp nhịp sprint của cầu thủ đỏ (tốc độ tương đối quan sát được, không có số km/h ở 360p). Bước tiếp theo: BLANK (anh ta làm gì sau khi tụt lại: không quan sát được trong cửa sổ chính ngoài việc không còn sát cặp). Lối chơi: BLANK.
- **Cầu thủ đỏ giữa sân — sải bước tới bóng rời 3005.0.** Lý do quan sát được: bóng rời nằm ngay trước hướng di chuyển của anh ta. Bước tiếp theo nó chuẩn bị: tiếp cận để xử lý bóng (chạm đầu tiên / khống chế / chuyền: BLANK — chưa xảy ra trong cửa sổ chính). Lối chơi: BLANK.
- **Game-state cho cả ba:** tỉ số UNKNOWN, phút trận UNKNOWN — không suy động cơ kiểu "đuổi gỡ" hay "bảo toàn tỉ số" cho bất kỳ ai trong cửa sổ này.

## 7. BLANK còn lại (chưa quan sát, không suy đoán)

1. Số áo và tên của mọi cầu thủ trong cửa sổ — không đọc chắc ở 640×360.
2. Carrier của bóng giữa sân ở bất kỳ thời điểm nào 3000–3005 — bóng không phân giải chắc ở chân ai.
3. Tốc độ / quãng đường bằng số (km/h, mét) của pha sprint tiền cảnh — 360p chỉ cho thấy rõ sprint và phân kỳ tương đối, không cho số tuyệt đối.
4. Cầu thủ đỏ tiền cảnh làm gì sau 3007.5; cầu thủ đỏ giữa sân xử lý bóng rời 3005.0 ra sao — ngoài cửa sổ chính / chưa xảy ra trong frame đã đọc.
5. Phase state của từng đội trong cửa sổ này — hạng mục này chỉ phân xử chase, không gán phase; theo luật phase, không suy phase đội này từ đội kia.
6. Động cơ từ tỉ số / phút trận — UNKNOWN, cấm suy.
