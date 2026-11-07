# P2-2 — Liverpool BUILD-UP sau khi thủng lưới (pass 2, cycle City–Liverpool)

- ☐ Not done — hạng mục pass 2, chưa qua LAP-10X, chưa audit theo vòng, chưa QC độc lập, không ghi green_bug_free.
- Nguồn: video `videos/ref/FULL MATCH ｜ Manchester City v Liverpool ｜ Quarter-Final ｜ Emirates FA Cup 2025-26-05ny1bmo-Kk.mp4` (5628s, 640×360, KHÔNG scorebug live, KHÔNG đồng hồ). Mọi mốc đều là thời gian video, KHÔNG quy phút trận.
- Sự thật nền giữ nguyên từ cycle 8h: 4 bàn City t≈2286, t≈2806, t≈3155, t≈3586; tỉ số chung cuộc UNKNOWN; bàn Liverpool KHÔNG QUAN SÁT ĐƯỢC ≠ Liverpool không ghi bàn; scorer bàn 3 HIGH-theo-ăn-mừng (#42 SEMENYO) nhưng CHƯA frame-proven. Mọi quyết định ở CLOSING cycle 8h §4/§5 vẫn thuộc về ba — file này KHÔNG tự quyết thay, kể cả 2 câu hỏi mới nảy sinh ở đây (graphic replay §6.1, replay package bàn 3 §6.2).
- Phương pháp: ffmpeg tách 1fps, 3 cửa sổ × 91 frame = 273 frame, lưu ở `pass2-P2-2/frames/` (after-goal1: f2320–f2410; after-goal2: f2830–f2920; after-goal3: f3180–f3270; tên file = giây video danh nghĩa). Tách bằng fast seek (`-ss` trước `-i`, cùng quy ước cycle 8h, dung sai ±1–2s — kiểm chứng neo: frame f3180 là graphic Emirates FA Cup, khớp vòng 04 ghi graphic ở ≈3180). Quét toàn bộ 273 frame qua 3 sheet tổng hợp (6×16) + đọc full-res 47 frame (mẫu mỗi 5 giây + mọi frame chuyển biến: replay/celebration/cutaway/live). Frame cutaway (HLV, CĐV, cận cảnh mặt, ăn mừng) loại ra khỏi live state; replay gắn nhãn REPLAY, không tính thành event live; stat board quảng cáo không phải dữ liệu.
- Bàn 4 dùng lại dữ liệu vòng 01 cycle 8h, KHÔNG tách lại frame: kickoff t≈3630 (dossier) → Liverpool BUILD-UP tới 3720, switch sau đó BLANK, state City tại 3720 UNKNOWN-từ-still (và mâu thuẫn 3720 BUILD-UP vs PROGRESSION vẫn mở theo CLOSING §4.8).
- Giới hạn đọc ở 360p/1fps (áp dụng xuyên suốt file này): bóng thường KHÔNG phân giải chắc trong frame rộng → possession ở nhiều lát cắt = BLANK; "progression" ở các lát cắt rộng chỉ được ghi ở mức LÃNH THỔ (cụm đội di chuyển về phía cầu môn + đối phương goal-side), không phải ở mức chuyền đã xác minh. Chỉ frame cận có bóng + ≥2 đấu sĩ + mặt sân mới được dùng làm bằng chứng possession/duel (quy tắc L17 vòng 07).

## 1. Cửa sổ A — sau bàn 1 (2320–2410)

| Video t | Diễn biến | Nguồn |
|---|---|---|
| 2320 | Frame dissolve/chồng hình, kèm mảnh scorebug đọc được một phần: "MANCHESTER CITY 0 … 38:00 … 0". Đây là frame chuyển cảnh, KHÔNG phải scorebug live — không dùng làm tỉ số hay phút trận (xem §6.1) | f2320 |
| 2321–2322 | REPLAY bàn 1, góc sau cầu môn, kèm scorebug "MANCHESTER CITY 0 / 38:01 / 0" (f2321) → "38:02" (f2322). GK Liverpool áo vàng nằm/sát đất trong cầu môn; City #45 đứng gần cột trái; Liverpool #7 đứng phía phải. Scorebug trong replay KHÔNG được nâng thành phút trận/tỉ số chính thức | f2321, f2322 |
| ~2323–2328 | REPLAY bàn 1 tiếp (góc sau cầu môn): f2325 GK Liverpool áo vàng số 25 đứng gần cầu môn, cầu thủ hai đội dàn giữa sân. Số 25 đọc được ở frame replay, chỉ ghi số áo, không gán tên | f2325 (mốc cuối replay ước từ sheet) |
| ~2329–2349 | Ăn mừng: cận cảnh Haaland (áo xanh nhạt) + nhóm City; f2335 Haaland cận cảnh trước khán đài. Loại khỏi live state | f2335, sheet |
| 2350–2352 | Cutaway: cận cảnh HLV (đầu hói, áo khoác đen, nền Etihad). Không gán tên HLV. Loại ra | f2350, sheet |
| 2353–2360 | Live rộng trở lại: hai đội dàn đều giữa sân, không còn đội hình kickoff (không thấy bóng ở chấm giữa + hai nửa đội hình). **Kickoff sau bàn 1 = BLANK** (diễn ra trong lúc replay/ăn mừng/cutaway 2320–2352, không bắt được frame rộng nào). Lát cắt đầu tiên đã là open play | f2353, f2355, f2360 |
| 2365–2375 | Vùng bóng ở final-third cầu môn phía trên-trái (bảng Emirates): cầu thủ hai đội quanh vòng cấm, GK áo xanh lá gần cầu môn (màu áo GK ở góc này không đọc chắc → không gán đội cho GK). Possession BLANK (bóng không phân giải chắc) | f2365, f2370, f2375 |
| 2380–2385 | Vùng bóng về lại giữa sân (vòng tròn giữa sân visible): hai đội dàn đều, không thấy pressing swarm nào của City trong frame rộng. Possession BLANK | f2380, f2385 |
| 2390–2395 | Vùng bóng hướng về arc phía trên-phải (bảng Asahi): cầu thủ đỏ dàn về phía arc, cầu thủ xanh nhạt goal-side. Possession BLANK; chỉ ghi lãnh thổ | f2390, f2395 |
| ~2398–2404 | Góc cận live: duel 1v1 — Liverpool áo đỏ số 22 (lưng áo đọc được "22") giữ bóng ở chân, cầu thủ City áo xanh nhạt áp sát từ sau/trái (back-pressure). f2400: bóng visible ở chân cầu thủ đỏ, cầu thủ City sát phía sau. Đây là frame cận đủ 3 yếu tố (bóng + ≥2 đấu sĩ + mặt sân) → dữ liệu live, KHÔNG phải cutaway | f2400, sheet |
| 2405–2409 | Cutaway: cận cảnh mặt cầu thủ City áo xanh nhạt (trẻ, tóc đen). Không bóng, không đối thủ → loại ra | f2405, sheet |
| 2410 | Live rộng: vùng bóng lại ở final-third cầu môn phía trên-trái (Emirates), hai đội dàn quanh vòng cấm. Possession BLANK | f2410 |

### Cặp state từng lát cắt (cửa sổ A)

- **2353–2360 (giữa sân, open play): cặp CHƯA PHÂN LOẠI ĐƯỢC.** Mỗi đội chỉ ghi được "dàn đều giữa sân" từ dữ liệu của chính mình; possession BLANK nên không gán BUILD-UP hay CONTAINMENT cho đội nào. Không ghi cặp trùng.
- **2365–2375 (final-third trên-trái): cặp CHƯA PHÂN LOẠI ĐƯỢC.** Lãnh thổ: bóng ở khu vực vòng cấm trên-trái; đội tấn công (đội nào cầm bóng) BLANK vì bóng không phân giải chắc; không ép tên block cho đội goal-side.
- **2380–2385 (giữa sân): cặp CHƯA PHÂN LOẠI ĐƯỢC** (lý do như trên).
- **2390–2395 (hướng arc trên-phải): cặp CHƯA PHÂN LOẠI ĐƯỢC** (chỉ ghi lãnh thổ).
- **~2400 (duel cận): (Liverpool CARRY DƯỚI BACK-PRESSURE, City SINGLE-SIDE BACK-PRESSURE).** Liverpool: cầu thủ đỏ #22 giữ bóng ở chân dưới áp sát từ sau. City: 1 presser từ sau/trái trong frame cận, không thấy presser thứ hai bọc lót trong frame này (ngoài frame = UNKNOWN). Đây là lát cắt duel, không phải phase cả đội.
- **2410 (final-third trên-trái): cặp CHƯA PHÂN LOẠI ĐƯỢC** (lãnh thổ, possession BLANK).
- **Restart sau bàn 1:** luật restart → BUILD-UP trước KHÔNG áp dụng được ở đây vì kickoff không quan sát được — luật vẫn đứng, điều kiện tiên quyết (restart quan sát được) không thỏa trong cửa sổ này. Liverpool BUILD-UP sau bàn 1 trong cửa sổ này = BLANK (không phải "Liverpool không build-up").

### Kết luận cửa sổ A

1. Kickoff sau bàn 1 vẫn BLANK sau khi mở rộng cửa sổ tới 2410 — lý do đã rõ: replay (2321–2328) + ăn mừng (2329–2349) + cutaway HLV (2350–2352) phủ kín khoảng restart; frame rộng đầu tiên (2353) đã là open play dàn đều.
2. Không quan sát được chuỗi build-up liền mạch nào của Liverpool sau bàn 1: vùng bóng dao động giữa sân ↔ hai final-third trong 2353–2410, không có pha lên bóng nào kéo dài đủ để gọi là build-up, không có sút, không có phạt góc, không có pha bóng bổng dài vội vàng nào quan sát được. Tốc độ/rủi ro của build-up sau bàn 1 = BLANK (không đủ dữ liệu chuyền để đo), không ghi "vội vàng" hay "chậm rãi".
3. Ca duel đáng giá duy nhất: Liverpool #22 giữ bóng dưới back-pressure của City ở ~2400 (1 frame, thời lượng survival BLANK — không nối thành chuỗi ≥5 frame như W4, không dùng làm bằng chứng survival mới, chỉ là điểm dữ liệu độc lập thứ hai cho cơ chế L4; và KHÔNG nối số 22 này với carrier W4 "2x" — khác thời điểm, khác pha bóng, cấm dùng số áo làm khóa nối).

## 2. Cửa sổ B — sau bàn 2 (2830–2920)

| Video t | Diễn biến | Nguồn |
|---|---|---|
| 2830–2835 | Đuôi ăn mừng bàn 2: nhóm City ôm nhau, Haaland #9 (lưng áo). Loại khỏi live state | Sheet, khớp vòng 03 (ăn mừng tới 2820 + cutaway tới 2830) |
| 2836–2839 | Live rộng trở lại: giữa sân, Liverpool áo đỏ cụm về phía phải frame, City áo xanh nhạt dàn đều. Không còn đội hình kickoff → **kickoff sau bàn 2 = BLANK** (diễn ra trong lúc ăn mừng/cutaway trước 2836) | f2836 |
| 2840–2845 | Vùng bóng tiến tới final-third cầu môn phía trên-phải (GK áo vàng trong cầu môn): cầu thủ đỏ quanh mép vòng cấm, cầu thủ xanh nhạt goal-side; f2845 có duel đỏ–xanh gần góc vòng cấm. Ball unresolvable ở frame rộng → progression ghi ở mức lãnh thổ, không phải chuyền đã xác minh | f2840, f2845 |
| 2850–2859 | Vùng bóng về lại giữa sân: hai đội dàn đều, không thấy pressing swarm của City trong frame rộng. Possession BLANK | f2850, f2855 |
| 2860–2871 | REPLAY bàn 2 (góc sau cầu môn + góc cầu môn): f2860 cầu thủ City áo xanh nhạt ở cột trái, bóng đang bay, cầu thủ đỏ Liverpool giơ chân cản; f2865 bóng trong lưới, GK áo vàng nằm trong cầu môn. Đây là replay, KHÔNG phải cơ hội mới — không tính thành shot/goal thứ hai, không dùng để đo L15 bàn 2 (replay không cho frame sút live) | f2860, f2865 |
| 2872–2885 | Cutaway: HLV/khán đài (2872–2877), Haaland chạy/ăn mừng lại (2878–2883, thuộc gói replay), Haaland đi bộ + graphic Emirates FA Cup (2884–2885). Loại ra | Sheet |
| 2886–2889 | Live rộng trở lại: giữa sân, hai đội dàn đều. Possession BLANK | f2886 |
| 2890–2895 | Vùng bóng ở attacking half cầu môn phía trên-phải (GK áo vàng trong cầu môn): cầu thủ đỏ dàn về phía cầu môn, cầu thủ xanh nhạt goal-side. Lãnh thổ, possession BLANK | f2890 |
| 2896–2907 | Cutaway: cận cảnh mặt Haaland (f2900) kéo dài nhiều frame. Không bóng, không đối thủ → loại ra. Lý do dừng trận (nếu có) = UNKNOWN, không ghi phạm lỗi hay chấn thương | f2900, sheet |
| 2910–2920 | Live rộng: giữa sân (vòng tròn giữa sân visible), hai đội dàn đều. Possession BLANK. Cửa sổ kết thúc mà không có sút/cơ hội nào ở live | f2910, f2920 |

### Cặp state từng lát cắt (cửa sổ B)

- **2836–2839 (giữa sân): cặp CHƯA PHÂN LOẠI ĐƯỢC** (possession BLANK).
- **2840–2845 (final-third trên-phải): (Liverpool FINAL-THIRD PROGRESSION — mức lãnh thổ, City GOAL-SIDE SHAPE).** Liverpool: cụm đỏ tiến từ giữa sân tới mép vòng cấm trong ~9 giây quan sát (2836→2845), cầu thủ đỏ có mặt quanh vòng cấm. City: đo từ dữ liệu của chính City — cầu thủ xanh nhạt giữ vị trí goal-side, GK vàng trong cầu môn, không thấy presser xanh nào lao ra khỏi cụm để áp sát có tổ chức trong các frame rộng này. Tên block chi tiết (low/compact) = BLANK (độ nén không đo chắc ở 360p).
- **2850–2859 (giữa sân): cặp CHƯA PHÂN LOẠI ĐƯỢC** (possession BLANK; đợt tiến lên 2840–2845 đã quay về giữa sân, không rõ do recycle, bị cắt bóng hay camera theo bóng về — cả ba đều BLANK).
- **2886–2889 (giữa sân): cặp CHƯA PHÂN LOẠI ĐƯỢC** (possession BLANK).
- **2890–2895 (attacking half trên-phải): cặp CHƯA PHÂN LOẠI ĐƯỢC** (chỉ ghi lãnh thổ; một lát cắt đơn lẻ không đủ gán phase).
- **2910–2920 (giữa sân): cặp CHƯA PHÂN LOẠI ĐƯỢC** (possession BLANK).

### Kết luận cửa sổ B

1. Kickoff sau bàn 2 vẫn BLANK — cùng lý do cửa sổ A: ăn mừng/cutaway phủ tới 2835, frame rộng đầu tiên (2836) đã là open play dàn đều.
2. Đây là cửa sổ duy nhất trong 3 cửa sổ quan sát được Liverpool tiến lãnh thổ có hướng sau khi thủng lưới: giữa sân → final-third trên-phải trong ~9 giây quan sát đầu live (2836→2845), rồi quay về giữa sân. Nhưng vì bóng không phân giải chắc ở frame rộng, chuỗi này chỉ được ghi là "tiến lãnh thổ", KHÔNG được ghi là "build-up N đường chuyền" hay đo tốc độ chuyền. Không thấy mẫu vội vàng (không có bóng dài lên trên, không có sút vội) và cũng không thấy mẫu chậm rãi có chủ đích (không đủ frame chuyền để đo nhịp) — cả hai đều BLANK.
3. Gói replay bàn 2 (2860–2871) là bằng chứng cho quy tắc replay trễ (§6.3): replay lên sóng ~54 giây sau bàn (2806→2860), SAU một khoảng live (2836–2859). Ai xem rời từng frame mà không gắn nhãn REPLAY sẽ đếm trùng bàn thắng hoặc tưởng live đã quay lại tấn công — cùng cảnh báo vòng 02 đã nêu cho replay bàn 1.

## 3. Cửa sổ C — sau bàn 3 (3180–3270)

| Video t | Diễn biến | Nguồn |
|---|---|---|
| 3180 | Graphic Emirates FA Cup (khớp vòng 04 ghi graphic ở ≈3180 — neo kiểm chứng alignment ±1s). Không phải live | Sheet + vòng 04 |
| 3181–3184 | Live rộng trở lại: vùng bóng ở attacking half cầu môn phía trên-trái (GK áo vàng trong cầu môn = cầu môn Liverpool theo màu áo GK các vòng trước), cầu thủ xanh nhạt quanh vòng cấm, cầu thủ đỏ goal-side. Không còn đội hình kickoff → **kickoff sau bàn 3 = BLANK** (diễn ra trong lúc ăn mừng/cutaway 3153–3180, không bắt được frame rộng nào) | f3181 |
| 3185–3190 | Vùng bóng về giữa sân: hai đội dàn đều, cầu thủ đỏ cụm giữa sân, cầu thủ xanh nhạt dàn đều. Possession BLANK | f3185, f3190 |
| 3195 | Góc cận live: cầu thủ City áo xanh nhạt giữ bóng ở chân, cầu thủ Liverpool áo đỏ áp sát từ trái (số áo cả hai đều không đọc được). Đây là frame cận đủ 3 yếu tố → dữ liệu live: City cầm bóng, Liverpool press đơn lẻ | f3195 |
| ~3196–3199 | Góc cận live tiếp (sheet): duel City–Liverpool, bóng ở chân cầu thủ City. Thuộc cùng pha với f3195 (ước từ sheet, không đọc full-res từng frame) | Sheet |
| 3200–3218 | REPLAY bàn 3 (gói trễ): f3200 cầu thủ City áo xanh nhạt (tóc dreadlocks) chạy theo bóng đang lăn phía trước, cầu thủ đỏ Liverpool đuổi sau; f3205 cầu thủ City số 42 chạy về phía cầu môn, bóng lăn trên mặt đất hướng cầu môn; f3206 bóng trong lưới (góc cận cầu môn); f3208 góc rộng sau cầu môn, GK áo vàng đứng gần cầu môn; f3210 góc rộng sau cầu môn; f3216–f3218 ăn mừng: cầu thủ City tóc dreadlocks ăn mừng (fist pump), cầu thủ Liverpool áo đỏ số 11 đứng gần đó (chỉ ghi số áo + vai trò người đứng xem, không gán hành động). Đây là REPLAY, KHÔNG phải bàn thắng mới — xem lập luận §6.2 | f3200, f3205, f3206, f3208, f3210, f3216, f3218 |
| 3219–3221 | Cutaway: cận cảnh mặt cầu thủ Liverpool áo đỏ (f3220, râu, áo Standard Chartered — không gán tên, không đọc được số áo). Loại ra | f3220 |
| 3222–3229 | Live rộng trở lại (sheet): giữa sân → vùng bóng về phía cầu môn trên-trái. Possession BLANK (không đọc full-res từng frame, chỉ ghi lãnh thổ từ sheet) | Sheet |
| 3230–3240 | Vùng bóng ở defensive half cầu môn phía trên-trái (GK áo vàng trong cầu môn): cầu thủ đỏ dàn goal-side, cầu thủ xanh nhạt quanh vòng cấm; f3230 cầu thủ đỏ dưới frame giơ tay (gesture, KHÔNG tính là trigger theo quy tắc vòng 05). Possession BLANK | f3230, f3240 |
| 3252–3269 | Cutaway: cận cảnh HLV (f3250, đầu hói, áo khoác đen, nền Etihad — không gán tên) + khán đài CĐV. Loại ra | f3250, sheet |
| 3270 | Live rộng: vùng bóng ở attacking half cầu môn phía trên-phải (GK áo xanh lá đậm trong cầu môn = cầu môn City theo màu áo GK khác vàng), cầu thủ Liverpool áo đỏ số 2 (lưng áo đọc được "2") ở dưới frame, cầu thủ xanh nhạt goal-side. Một frame đơn lẻ → chỉ ghi lãnh thổ "Liverpool có mặt tấn công ở cầu môn City", possession BLANK, không gán phase | f3270 |

### Cặp state từng lát cắt (cửa sổ C)

- **3181–3184 (attacking half trên-trái): (City FINAL-THIRD PRESENCE — mức lãnh thổ, Liverpool GOAL-SIDE SHAPE).** City: cầu thủ xanh nhạt có mặt quanh vòng cấm Liverpool ngay frame live đầu tiên sau graphic. Liverpool: cầu thủ đỏ giữ vị trí goal-side, GK vàng trong cầu môn. Ball unresolvable → presence ghi ở mức lãnh thổ.
- **3185–3190 (giữa sân): cặp CHƯA PHÂN LOẠI ĐƯỢC** (possession BLANK).
- **3195 (duel cận): (City CARRY, Liverpool SINGLE-SIDE PRESSURE).** City: cầu thủ xanh nhạt giữ bóng ở chân. Liverpool: 1 presser từ trái trong frame cận, không thấy presser thứ hai trong frame (ngoài frame = UNKNOWN). Lát cắt duel, không phải phase cả đội.
- **3200–3218 (replay): KHÔNG gán cặp state live.** Mọi frame trong gói này là replay bàn 3 — dùng để đối chiếu scorer/L15 (xem §6.2), không tính vào live state, không tính thành bàn thắng mới.
- **3230–3240 (defensive half trên-trái): cặp CHƯA PHÂN LOẠI ĐƯỢC** (possession BLANK; chỉ ghi lãnh thổ "bóng ở nửa sân Liverpool").
- **3270 (attacking half trên-phải): cặp CHƯA PHÂN LOẠI ĐƯỢC** (một frame đơn lẻ, possession BLANK).

### Kết luận cửa sổ C

1. Kickoff sau bàn 3 vẫn BLANK — cùng lý do hai cửa sổ trước: ăn mừng (3153–3165) + cutaway (3166–3180) phủ khoảng restart; frame live đầu tiên (3181) đã thấy City ở nửa sân Liverpool.
2. **Đây là phát hiện quan trọng nhất của P2-2: trong toàn bộ cửa sổ 90 giây sau bàn 3, KHÔNG quan sát được chuỗi build-up nào của Liverpool.** Live quan sát được gồm: City ở nửa sân Liverpool ngay từ đầu (3181–3184), City cầm bóng ở duel cận (3195), rồi gói replay bàn 3 (3200–3218), rồi bóng ở nửa sân Liverpool (3230–3240), rồi Liverpool có mặt tấn công ở cầu môn City (3270, 1 frame). Liverpool BUILD-UP sau bàn 3 = BLANK trong cửa sổ này — không phải "Liverpool không build-up", mà là broadcast không cho thấy (live cho thấy City cầm bóng/trước chân nhiều hơn) + bóng không phân giải chắc ở frame rộng. Muốn kết luận Liverpool mất bóng ngay sau kickoff hay City pressing lấy lại bóng thì cần clip liên tục quanh 3180–3200 (xem §5).
3. Gói replay bàn 3 (3200–3218) KHÔNG làm thay đổi trạng thái L15 bàn 3: nó cho thêm góc cận cầu môn (bóng trong lưới f3206) và ăn mừng #42, nhưng tiếp xúc sút + presser tại thời điểm sút vẫn không phân giải được — tranh chấp CLOSING §4.2 (hệ thống "kiểm chứng một phần" vs chiến thuật "THIẾU") vẫn giữ nguyên, cần clip liên tục 3151–3154 mới phân xử.

## 4. Đối chiếu 4 lần thủng lưới — trả lời câu hỏi P2-2

| Sau bàn | Kickoff quan sát được? | Liverpool build-up quan sát được? | Tốc độ / shape / tuyến (chỉ ghi điều thấy) |
|---|---|---|---|
| Bàn 1 (2286) | KHÔNG (BLANK, replay+ăn mừng+cutaway 2320–2352) | KHÔNG có chuỗi liền mạch; vùng bóng dao động giữa sân ↔ 2 final-third; 1 duel #22 dưới back-pressure (~2400) | Tốc độ chuyền BLANK; shape: dàn đều, không co cụm sâu; tuyến: cả 3 tuyến đều có mặt trong frame rộng, không đo được tuyến build-up chính |
| Bàn 2 (2806) | KHÔNG (BLANK, ăn mừng/cutaway tới 2835) | CÓ ở mức lãnh thổ: giữa sân → final-third trên-phải trong ~9s quan sát đầu live (2836→2845), rồi về giữa sân; live 2 (2886–2920) cũng dao động giữa sân ↔ attacking half | Tiến lãnh thổ nhanh (~9s tới final-third) nhưng KHÔNG đo được nhịp chuyền; shape: dàn đều, không co cụm; không thấy mẫu vội vàng (không bóng dài, không sút vội) — nhưng "không vội" này cũng chỉ là absence, không phải đo |
| Bàn 3 (3155) | KHÔNG (BLANK, ăn mừng/cutaway 3153–3180) | KHÔNG quan sát được trong 90s: live cho thấy City cầm bóng/trước chân (3181–3195); phần còn lại là replay + bóng ở nửa sân Liverpool + 1 frame Liverpool tấn công (3270) | Không đo được gì về build-up Liverpool sau bàn 3; City giữ front-foot trong các lát cắt live quan sát được |
| Bàn 4 (3586, vòng 01) | CÓ (dossier, t≈3630) | CÓ (dossier): BUILD-UP tới 3720 (~90s), switch sau đó BLANK; state City tại 3720 UNKNOWN-từ-still | Chỉ có dossier, không có frame-track 1fps trong P2-2 này (không tách lại frame bàn 4 theo lệnh) |

**Trả lời trực tiếp câu hỏi P2-2 (build-up sau thủng lưới khác gì build-up thường?):** Với dữ liệu quan sát được trong cycle này, KHÔNG kết luận được sự khác biệt — vì (a) không có baseline "build-up thường" của Liverpool trong trận này để đối chiếu (W1 là build-up của City, không phải Liverpool); (b) 3/3 lần sau bàn 1/2/3 đều thiếu kickoff + thiếu chuỗi chuyền phân giải được; (c) lần duy nhất có build-up dài quan sát được là sau bàn 4 (dossier, ~90s, không frame-track). Những gì đo được chỉ là: sau bàn 2 Liverpool tiến lãnh thổ nhanh tới final-third trong ~9s đầu live (không đo được nhịp chuyền nên không gọi là "vội"); sau bàn 3 Liverpool không có chuỗi build-up nào quan sát được trong 90s (City giữ front-foot ở các lát cắt live); sau bàn 1 vùng bóng dao động không thành chuỗi. Không có bằng chứng nào trong 3 cửa sổ cho mẫu "vội vàng/rủi ro hơn" (không sút vội, không bóng dài mất bóng, không pressing swarm của City ép lỗi) — nhưng absence này cũng BLANK về mặt đo lường, không được viết thành "Liverpool bình tĩnh" (bình tĩnh là suy luận, không phải quan sát).

## 5. Việc còn BLANK — cần clip liên tục (không tự bịa)

- Kickoff sau bàn 1/2/3 (đội hình kickoff + 5–10 giây đầu): cần clip liên tục quanh 2350–2360 (bàn 1), 2830–2840 (bàn 2), 3175–3190 (bàn 3) — hoặc chấp nhận kickoff mãi BLANK nếu broadcast không chiếu rộng khoảnh khắc đó.
- Chuỗi chuyền Liverpool sau bàn 1/2/3 (số chuyền, tuyến, nhịp): cần clip liên tục + góc rộng ổn định; 1fps/360p không phân giải được bóng ở frame rộng nên mọi con số chuyền ở đây đều BLANK.
- Liverpool mất bóng ngay sau kickoff bàn 3 hay City pressing lấy lại bóng (3181–3195): cần clip liên tục 3180–3200.
- Switch sau BUILD-UP bàn 4 (sau 3720) + state City tại 3720: vẫn BLANK như vòng 01 (mâu thuẫn 3720 BUILD-UP vs PROGRESSION vẫn mở).
- L15 bàn 3 + scorer bàn 3 frame-proven: vẫn như CLOSING §4.1/§4.2 (cần clip 3151–3154).
- CROSS classification (file 61): không có pha đưa bóng cuối nào phân loại được trong 3 cửa sổ này → vẫn BLANK, vẫn chờ quyết của ba.

## 6. Phát hiện phụ + § bổ sung (chưa thành luật, cần ba quyết nếu muốn đưa vào khung)

### 6.1 Graphic replay ở f2320–f2322 — câu hỏi về chuẩn bằng chứng, KHÔNG phải kết luận mới

- Quan sát: frame dissolve f2320 đọc được một phần "MANCHESTER CITY 0 … 38:00 … 0"; f2321–f2322 (replay góc sau cầu môn) đọc rõ scorebug "MANCHESTER CITY 0 / 38:01 / 0" → "38:02". Đây là graphic TRONG REPLAY, không phải scorebug live.
- Xử lý trong file này: KHÔNG dùng làm phút trận (không ghi "bàn 1 ở phút 38") và KHÔNG dùng làm tỉ số (không ghi "0–0 lúc đó" thành fact) — vì (a) cycle giữ quy ước chỉ dùng thời gian video, (b) graphic trong replay có thể là graphic tại thời điểm bàn thắng hoặc graphic chạy lại, không phân biệt được từ 3 frame này, (c) dossier/cycle 8h đã chốt "không scorebug live, phút trận UNKNOWN" trên cơ sở xem toàn trận.
- Chuyển cho ba/dossier: có chấp nhận graphic trong replay làm bằng chứng phụ cho mốc bàn 1 (~38:00) hay giữ chuẩn "chỉ frame live mới tính"? File này giữ UNKNOWN cho tới khi ba quyết.

### 6.2 Gói replay bàn 3 (3200–3218) — vì sao ghi là replay, không phải bàn thắng mới

- Bằng chứng dạng gói: (1) cùng cầu thủ ghi bàn với ăn mừng bàn 3 (City #42, tóc dreadlocks — số 42 đọc được ở f3205, ăn mừng f3216–f3218); (2) cấu trúc gói giống hệt gói replay bàn 2 ở cửa sổ B (live → replay góc sau cầu môn/cận cầu môn → ăn mừng → live lại); (3) dossier xem toàn trận chỉ ghi 4 bàn City — bàn mới ở ~3206 sẽ là bàn thứ 5, mâu thuẫn trực tiếp với đếm toàn trận + không có peak cổ động viên riêng nào được ghi cho mốc này trong dossier.
- Giới hạn: từ still 1fps không thể loại trừ tuyệt đối khả năng "bàn mới" (cần clip liên tục + tiếng cổ động viên để phân xử tuyệt đối). File này ghi REPLAY ở mức tin cậy cao (không phải frame-proven tuyệt đối), và KHÔNG đếm thêm bàn thắng nào, KHÔNG đổi tỉ số, KHÔNG nâng scorer bàn 3 thành proven.

### 6.3 Quy tắc replay trễ (ứng viên, cho các lần mổ sau)

- Quan sát: replay bàn 1 lên sóng ~35 giây sau bàn (2286→2321); replay bàn 2 ~54 giây sau bàn (2806→2860); replay bàn 3 ~45 giây sau bàn (3155→3200). Cả ba đều lên sóng SAU một khoảng live (bàn 2: live 2836–2859 rồi mới replay; bàn 3: live 3181–3199 rồi mới replay).
- Hệ quả đo lường: (a) kickoff sau bàn thường bị replay/cutaway phủ — đừng kỳ vọng bắt được kickoff trong cửa sổ 60–90s đầu sau bàn nếu chỉ xem 1fps; (b) frame replay PHẢI gắn nhãn REPLAY trong event log (đã có quy tắc vòng 02, nay có thêm 2 ca xác nhận); (c) "live trở lại" sau replay không có nghĩa trận đấu vừa reset — Liverpool build-up sau bàn 3 bị "mất" một phần vì replay chiếm 3200–3218 giữa hai khoảng live.

### 6.4 Các ca mechanism khác (ghi nhận, không thành luật)

- Duel #22 dưới back-pressure (~2400, cửa sổ A): điểm dữ liệu độc lập thứ hai cho L4 (presser sau lưng không tự thắng bóng) — nhưng chỉ 1 frame nên thời lượng survival = BLANK, không mở rộng claim W4 (≥5 frame).
- Presser đơn lẻ ở duel cận f3195 (City cầm bóng, 1 presser Liverpool từ trái): cùng mẫu single-side, không thấy kẹp 2 người trong frame cận — phù hợp hướng L15 (0 kẹp đo được) nhưng chỉ là 1 frame duel, không phải bằng chứng phase.
- Gesture giơ tay (f3230 cầu thủ đỏ, f2385 cầu thủ xanh nhạt giơ tay): ghi ở mức behaviour, KHÔNG tính là pressing trigger (quy tắc vòng 05 giữ nguyên).

## 7. Đếm file (đếm bằng find, không bịa)

- Frame: 273 file .jpg (3 cửa sổ × 91) + 3 sheet tổng hợp = 276 file trong `pass2-P2-2/frames/`.
- Báo cáo: 4 file .md trong `pass2-P2-2/` (file này + players + events + params).
- Tổng thư mục pass2-P2-2: 280 file. Không sửa INDEX.md, CYCLE.md hay bất kỳ file nào ngoài thư mục này.
