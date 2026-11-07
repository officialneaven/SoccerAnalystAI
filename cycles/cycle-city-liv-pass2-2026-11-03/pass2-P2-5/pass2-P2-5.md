☐ Not done — hạng mục pass 2, chưa qua LAP-10X, chưa audit theo vòng, chưa QC độc lập, không ghi green_bug_free.

# P2-5 — Set-piece routine + GK dive/save kiểm chứng bằng clip liên tục (pass 2, City–Liverpool)

- Nguồn: video `videos/ref/FULL MATCH ｜ Manchester City v Liverpool ｜ Quarter-Final ｜ Emirates FA Cup 2025-26-05ny1bmo-Kk.mp4` (5628s, 640×360, KHÔNG scorebug live, KHÔNG đồng hồ). Mọi mốc đều là thời gian video, KHÔNG quy phút trận.
- Sự thật nền giữ nguyên từ cycle 8h + P2-3: 4 bàn City t≈2286, t≈2806, t≈3155, t≈3586 (dung sai seek ±1–3s so với dossier); tỉ số chung cuộc UNKNOWN; bàn Liverpool KHÔNG QUAN SÁT ĐƯỢC ≠ Liverpool không ghi bàn; scorer bàn 3 HIGH-theo-ăn-mừng (#42 SEMENYO) nhưng CHƯA frame-proven. Mọi quyết định ở CLOSING cycle 8h §4/§5 vẫn thuộc về ba — file này KHÔNG tự quyết thay.
- Phương pháp: clip liên tục, KHÔNG chỉ still 1fps. 5 cửa sổ 2fps = 400 frame (`frames/`: g1 2245–2295, g2 2775–2815, g3 3125–3165, g4 3555–3595, p4030 4015–4045; bước 0.5s, mốc danh nghĩa = start + index×0.5s, dung sai tuyệt đối ±1s). 5 cửa sổ 5fps quanh khoảnh khắc chốt = 160 frame (`frames-hi/`: hg1 2279–2286, hg2 2802–2808, hg3 3149–3155, hg4 3584–3590, hp4030 4025–4032; bước 0.2s) + 70 frame crop vùng cầu môn (crop-hg1, crop-hp4030, phóng 2×). Sheet tổng hợp: 20 sheet 2fps (`sheets/`) + 14 sheet 5fps/crop (`sheets-hi/`). Mọi khung hình dive đều đọc ở cả frame rộng 5fps lẫn crop cầu môn; thời lượng dive đo bằng đếm frame 5fps (bước 0.2s) nên thời lượng TƯƠNG ĐỐI trong một clip là tin cậy, mốc tuyệt đối vẫn ±1s.
- Frame cutaway (HLV, khán đài/box, cận mặt, ăn mừng cận cảnh) loại ra khỏi live state; replay: không có gói replay nào trong 5 cửa sổ này (các frame ăn mừng sau bàn là live celebration, không phải replay). Stat board quảng cáo KHÔNG phải dữ liệu trận đấu.
- Đọc kèm: CYCLE pass 2 (`../CYCLE.md`), file P2-3 (`../pass2-P2-3/pass2-P2-3.md`, nguồn câu hỏi chuyển sang P2-5: bóng chết bàn 1 + ứng viên f4028), file chiến thuật P2-2 (`../tactics/tactics-pass2-P2-2.md` — xem §6: không có claim set-piece/GK nào mới để đối chiếu; file chiến thuật P2-5 CHƯA CÓ trong `tactics/`).

## 0. Kết luận chốt — đọc trước

1. **Bàn 1 KHÔNG phải bàn đá phạt trực tiếp đã chứng minh, KHÔNG phải bàn phạt góc.** Đây là bàn trong cùng cửa sổ SAU một restart bóng chết của City, nhưng pha đá phạt thực thi + đường bóng trung gian KHÔNG quan sát được (bị cận cảnh phủ kín 2263–2278). Phân loại đúng cho engine: `post-dead-ball passage, execution BLANK` — KHÔNG được đếm vào tỉ lệ "bàn từ bóng chết" nếu tỉ lệ đó đòi hỏi delivery + sút đã chứng minh. Đây là đáp án cho câu hỏi P2-3 chuyển sang ("bàn 1 có tính là bàn từ bóng chết không"): theo chuẩn chứng minh của cycle này, KHÔNG — hoặc chính xác hơn: CHƯA PHÂN LOẠI ĐƯỢC thành bàn bóng chết, chỉ biết là bàn sau restart.
2. **Ứng viên f4028 của P2-3 đã phân xử xong một nửa: DIVE = XÁC NHẬN, SAVE = vẫn CHƯA XÁC NHẬN.** GK Liverpool áo vàng đổ người ngang thấp ở t≈4027.4–4027.8 (5fps, crop cầu môn), nằm sát vạch tới ≈4028.8, đứng lại ≈4029.2–4029.4, không bàn thắng. Nhưng KHÔNG thấy tiếp xúc sút, KHÔNG thấy bóng bay, KHÔNG thấy bóng chạm GK hay đổi hướng — nên sút = CHƯA XÁC NHẬN, cứu thua = CHƯA XÁC NHẬN, bóng sau dive = BLANK. Mẫu GK save-prob KHÔNG tăng: vẫn 0 cứu thua đã chứng minh (xem §5).
3. **GK dive đã chứng minh thứ hai: bàn 1, dive THẤT BẠI (bàn vẫn vào).** GK Liverpool set 2279–2283.4 → đổ người về phía trái khung hình ở t≈2283.6 → nằm sát vạch 2283.8–2284.4 → bàn thắng (ăn mừng từ 2285). Hướng dive so với hướng sút = BLANK (tiếp xúc sút không thấy) nên KHÔNG được viết "GK đổ sai hướng".
4. **Các bàn 2, 3, 4: KHÔNG có dive nào bắt được trong góc rộng trước khi cắt sang ăn mừng.** Ghi đúng là "dive chưa quan sát", KHÔNG ghi "GK đứng yên / không đổ người" — camera rộng 360p + cắt cảnh ăn mừng có thể đã giấu dive.
5. **Phạt góc: 0 quả quan sát được trong cả 5 cửa sổ. Phạt trực tiếp/gián tiếp: loại đá của restart bàn 1 = BLANK. Ném biên: 1 quả (Liverpool #6, cửa sổ bàn 2, giữ bóng trên đầu ≥11.5s).** Không có routine set-piece nào đo được shape (không thấy hàng rào, không thấy đội hình trong vòng cấm lúc đá, không thấy đường chạy đà) — mọi tham số routine shape = BLANK, chỉ có tham số thời gian chờ + trình tự camera là đo được.

## 1. Bàn 1 (t≈2286): restart bóng chết — trình tự đầy đủ, thực thi BLANK

| Video t | Diễn biến | Nguồn |
|---|---|---|
| 2245.0–2246.5 | Góc rộng: cụm dừng trận — trọng tài áo đen + các cầu thủ hai đội đứng quanh một điểm trên sân, GK Liverpool áo vàng trong cụm. Nguyên nhân dừng (phạm lỗi nào, ai lỗi) = UNKNOWN, không thấy pha lỗi trong cửa sổ này | g1 sheet-01, frame 2fps |
| 2247.0–2254.5 | Cận cảnh GK Liverpool áo vàng (mặt, thân trên) + lưng áo Liverpool #17 (chữ "JONES" đọc được ở t2250–2253) và lưng áo City đọc được "MATHEUS N." ở t2249–2250 — chỉ là người đứng trong cụm dừng trận, không có action | g1 sheet-01 |
| 2255.5–2262.5 | Cận cảnh người giữ bóng: cầu thủ City áo xanh nhạt, tóc vàng buộc đuôi ngựa, ôm bóng bằng hai tay, trọng tài áo đen đứng cạnh nói chuyện. Giữ bóng liên tục ≥7.0s trong cửa sổ (mốc đầu đã cầm bóng — thời gian chờ thật có thể dài hơn, chỉ ghi cận dưới). Số áo người giữ bóng = không đọc được ở các frame này | g1 sheet-02; frame f_0023 (t2256) đối chiếu P2-3 |
| 2263.0–2265.5 | Góc sau cầu môn Liverpool: GK áo vàng #25 (lưng áo "25" đọc được) đứng gần cột, cụm cầu thủ hai đội ở khoảng giữa sân (xa, không đếm được). Góc này không đọc được vị trí đá chính xác — chỉ biết restart ở khoảng cách giữa sân nhìn từ sau cầu môn, không phải trong vòng cấm | g1 sheet-02/03 |
| 2266.0–2269.5 | Cận cảnh người giữ bóng cúi người (đặt bóng / chuẩn bị đá — động tác cúi là fact, "đặt bóng xuống đất" là suy diễn từ tư thế, ghi ở mức tư thế). Lưng áo ở frame cúi (f_0045, t2267) chỉ thấy một phần số ở mép trên lưng áo, KHÔNG đọc chắc → số áo vẫn BLANK, KHÔNG gộp với #9 dù cùng kiểu tóc (quy tắc P2-3 giữ nguyên) | g1 sheet-03; frame f_0045 full-res |
| 2270.0–2274.5 | Cận mặt người giữ bóng đứng thẳng, nhìn quanh (không thấy bóng, không thấy vị trí đá, không thấy hàng rào) | g1 sheet-03 |
| 2274.5–2278.5 | Cận mặt GK Liverpool áo vàng, rồi cận mặt người giữ bóng — vẫn không thấy bóng được đá | g1 sheet-03/04 |
| 2279.0–2282.8 | Live rộng trở lại: City tấn công cầu môn Liverpool (phải-trên, GK vàng trong cầu môn, set, đứng). Cụm bóng ở phía trái vòng cấm, City visible 5–6, Liverpool goal-side ~8 + GK (số P2-3, không đếm lại) | hg1 sheet-01; crop-hg1-01 (GK set, không dive) |
| 2283.0–2283.4 | GK vàng vẫn set trong cầu môn (crop cầu môn: đứng, dịch chuyển ngang nhỏ) | crop-hg1-01/02 |
| ≈2283.6 | **GK DIVE (bàn 1):** GK đổ người ngang thấp về phía trái khung hình (xem §4.1) | crop-hg1-02 (5fps) |
| 2283.8–2284.4 | GK nằm sát vạch cầu môn, thân nằm ngang dọc vạch; cụm cầu thủ quanh vòng cấm; bóng trong lưới KHÔNG phân giải chắc ở 360p | crop-hg1-02 |
| 2284.6–2284.8 | GK bắt đầu đứng dậy; cầu thủ City áo xanh nhạt chạy vào từ phía trái khung (hướng ăn mừng) | crop-hg1-02 |
| 2285.0+ | Ăn mừng cận cảnh: cầu thủ City tóc vàng buộc đuôi ngựa chạy ăn mừng; lưng áo "9" đọc được ở t2287.5–2288.0 (card ăn mừng, không phải bằng chứng sút) | g1 sheet-05 |

- **Phân loại bàn 1:** restart bóng chết cho City (fact: bóng trong tay + trọng tài cạnh bên + góc sau cầu môn setup) → [thực thi + đường bóng trung gian BLANK, 2266–2278 bị cận cảnh phủ] → live rộng final-third 2279 → bàn 2284–2285. Khoảng cách từ frame giữ bóng cuối (2262.5) tới bàn (≈2284.5) là ≈22s, trong đó ≥16s là cận cảnh không thấy bóng. Vì vậy:
  - KHÔNG ghi "bàn đá phạt trực tiếp" (không thấy cú đá phạt nào bay vào lưới hay chạm ai).
  - KHÔNG ghi "bàn phạt góc" (không có quả phạt góc nào trong cửa sổ).
  - KHÔNG ghi "bàn từ pha bóng sống thuần túy" (pha bóng bắt đầu từ restart, không phải từ open play liên tục quan sát được).
  - Ghi đúng: **bàn sau restart bóng chết, chuỗi restart → bàn = BLANK ở đoạn thực thi; tag engine = POST-DEAD-BALL-UNKNOWN, loại khỏi cả tử số "bàn bóng chết" lẫn mẫu "bàn bóng sống" cho tới khi có clip thấy được delivery.**
- **Routine shape bàn 1 = BLANK toàn bộ:** không thấy vị trí đặt bóng chính xác, không thấy hàng rào Liverpool, không thấy đội hình City trong vòng cấm lúc đá, không thấy người chạy đà, không thấy hướng delivery. Chỉ đo được: thời gian giữ bóng ≥7s, trọng tài đứng cạnh trong suốt thời gian giữ (restart dưới sự kiểm soát của trọng tài, không phải đá nhanh), và vị trí restart ở khoảng giữa sân (suy từ góc sau cầu môn, không đo mét).

## 2. Bàn 2 (t≈2806): ném biên Liverpool #6 — routine đo được, bàn KHÔNG phải bàn ném biên

| Video t | Diễn biến | Nguồn |
|---|---|---|
| 2775.0–2786.5 | Cận cảnh + góc sau lưng người ném biên: Liverpool #6 (lưng áo "6" đọc được suốt) cầm bóng trên đầu, giữ nguyên tư thế ≥11.5s trong cửa sổ (mốc đầu cửa sổ đã cầm bóng — cận dưới, thời gian chờ thật có thể dài hơn). Góc sau lưng cho thấy các cầu thủ hai đội dàn rộng ở khoảng giữa sân, không thấy kèm sát người ném biên trong góc này; người nhận ném biên = BLANK (không thấy mặt người nhận trong góc sau lưng) | g2 sheet-01/02 |
| ≈2786.5–2787.0 | Ném biên được thực hiện (chuyển từ cận cảnh người ném sang góc rộng giữa sân; khoảnh khắc bóng rời tay không bắt được frame riêng — khoanh khoảng 0.5s) | g2 sheet-02 |
| 2787.0–2800.0 | Live rộng giữa sân, hai đội dàn đều; từng đường chuyền = BLANK ở 360p (bóng là chấm nhỏ, không phân giải chắc từng đường) | g2 sheet-02/03 |
| 2801.0–2806.6 | Live rộng final-third: City tấn công cầu môn Liverpool (phải-trên, GK vàng trong cầu môn). GK vàng đứng/set tới 2806.6 trong góc rộng 5fps, KHÔNG bắt được frame dive ngang rõ trước khi cắt cảnh | hg2 sheet-01/02 |
| ≈2806.6–2807.0 | Cắt sang ăn mừng: cầu thủ City tóc vàng buộc đuôi ngựa chạy ăn mừng (lưng áo "9" đọc được ở các frame ăn mừng sau đó, card ăn mừng — scorer ở mức HIGH-theo-ăn-mừng, CHƯA frame-proven ở mức tiếp xúc sút) | hg2 sheet-02; g2 sheet-04 |
| 2807.0–2814.5 | Ăn mừng nhóm (trong đó có lưng áo "42" ở t2814.5 — chỉ là người tham gia ăn mừng, không phải bằng chứng sút bàn 2) | g2 sheet-04 |

- **Phân loại bàn 2:** ném biên của Liverpool (đội sau đó bị thủng lưới) → bóng sống giữa sân ~13s → City vào final-third → bàn, cách thời điểm ném ≈19–20s. Sự kiện đổi bóng (Liverpool mất bóng như thế nào) = BLANK ở mức chuyền. Vì vậy bàn 2 KHÔNG phải "bàn từ ném biên" theo bất kỳ nghĩa nào (không phải đội ném biên ghi bàn, không phải bóng ném thẳng vào lưới hay kiến tạo trực tiếp đã chứng minh). Tag engine: `goal after opponent throw-in (lag ≈20s, turnover BLANK)` — không đưa vào mẫu set-piece attack của City.
- **Routine ném biên đo được:** thời gian giữ bóng trên đầu ≥11.5s (dài, có chủ đích chờ — không phải ném nhanh); tư thế giữ bóng trên đầu ổn định suốt thời gian chờ (không hạ bóng xuống); đội hình lúc ném = dàn rộng (góc sau lưng), không thấy bài ném biên có tổ chức (không thấy người chạy chỗ đón ném ở cự ly gần trong góc quay này). Người nhận + hướng ném chính xác = BLANK.

## 3. Bàn 3 (t≈3155) và bàn 4 (t≈3586): không có set-piece nào trong cửa sổ

- **Bàn 3:** cửa sổ mở đầu bằng cutaway box 3125.0–3142.0 (17s, người ngồi box — loại khỏi live state, khớp P2-3). Live rộng trở lại từ 3142.5 đã là City ở final-third cầu môn Liverpool (trái-trên, GK vàng trong cầu môn). Không có restart nào quan sát được trong cửa sổ trước bàn: restart trước 3142.5 (nếu có) nằm trong đoạn cutaway = chưa quan sát, KHÔNG suy là "không có restart" (chỉ ghi "không có restart nào quan sát được trong cửa sổ"). Bàn ≈3153.2 (live rộng 5fps tới 3153.2 vẫn là play trong vòng cấm, GK vàng đứng/set trong góc rộng, không bắt được frame dive ngang rõ) → ăn mừng từ 3153.4, lưng áo "42" đọc được ở t3155.0+ (khớp HIGH-theo-ăn-mừng #42 SEMENYO của vòng 04, vẫn CHƯA frame-proven ở mức tiếp xúc sút). GK dive bàn 3 = chưa quan sát (không ghi "GK không đổ người").
- **Bàn 4:** toàn cửa sổ là bóng sống: giữa sân 3555–3570 → tiến dần final-third 3571–3584 → vòng cấm 3585–3589. Không có restart, không có phạt góc, không có ném biên nào trong cửa sổ. Bàn ≈3588.8 (live rộng 5fps tới 3589.0 vẫn là play trong vòng cấm, GK vàng đứng trong cầu môn, không bắt được frame dive ngang rõ) → ăn mừng từ 3589.2, cầu thủ City tóc vàng buộc đuôi ngựa chạy ăn mừng (lưng áo "9" đọc được ở các frame ăn mừng sau đó — card ăn mừng, scorer CHƯA frame-proven ở mức tiếp xúc sút). GK dive bàn 4 = chưa quan sát.
- **Kết luận set-piece 4 bàn:** chỉ bàn 1 có restart quan sát được trước bàn (và thực thi BLANK); bàn 2 có restart của ĐỘI BỊ THỦNG LƯỚI (ném biên Liverpool) trước bàn; bàn 3 restart = chưa quan sát (cutaway đầu cửa sổ); bàn 4 = bóng sống thuần túy trong cửa sổ. Không bàn nào trong 4 bàn là bàn phạt góc hay bàn đá phạt trực tiếp đã chứng minh.

## 4. GK dive/save — catalog bằng clip liên tục

### 4.1 Dive bàn 1 — ĐÃ XÁC NHẬN, THẤT BẠI (bàn vẫn vào)

- Trình tự 5fps + crop cầu môn (hg1/crop-hg1): GK vàng set trong cầu môn 2279.0–2283.4 (đứng, dịch ngang nhỏ, hướng mặt về phía bóng ở phía trái vòng cấm) → **bắt đầu đổ người ≈2283.6** (thân nghiêng ngang, rời tư thế đứng trong 1 frame 0.2s) → **nằm ngang sát vạch 2283.8–2284.4** (thân dọc theo vạch cầu môn, ở phía trái khung hình) → bắt đầu đứng dậy 2284.6–2284.8 → ăn mừng đối phương từ 2285.0.
- Thời lượng (đếm frame 5fps): set → nằm ≈0.2–0.4s; nằm sát vạch ≈0.6–0.8s; toàn episode từ bắt đầu đổ tới bắt đầu đứng dậy ≈1.0–1.2s.
- Outcome: BÀN THẮNG (dive thất bại ở mức outcome). Nhưng: tiếp xúc sút = BLANK, bóng bay = BLANK, vị trí bóng lúc GK bắt đầu đổ = BLANK (bóng là chấm nhỏ không phân giải chắc trong góc rộng). Vì vậy KHÔNG được viết "GK đổ sai hướng", "GK chậm 0.x giây so với sút", hay "sút vào góc xa" — mọi câu đó đều cần bóng bay + tiếp xúc sút mà clip này không có.
- Ý nghĩa cho engine: đây là mẫu dive-thất-bại duy nhất đã chứng minh trong cycle pass 2: dive ngang thấp, thời gian set→nằm <0.5s, GK vẫn nằm khi bàn được xác nhận (ăn mừng bắt đầu). Không dùng mẫu này để suy "GK luôn đổ người khi bị sút trong vòng cấm" (3 bàn còn lại không bắt được dive).

### 4.2 Dive peak 4030 — ĐÃ XÁC NHẬN DIVE, CHƯA XÁC NHẬN SAVE (phân xử xong câu hỏi P2-3)

- Bối cảnh: đầu cửa sổ là setup ở đầu sân City — GK áo xanh lá sau cầu môn City 4015.0–4019.0, giơ hai tay lên ở t4017.0 (động tác chuẩn bị phân phối — loại phân phối: phát bóng lên / đá phạt / ném bóng đều BLANK, không thấy bóng trong tay GK ở góc này). Sau đó cutaway cận mặt cầu thủ Liverpool râu 4019.5–4024.5 (behaviour only, không action, không nối được sang pha 4025+ vì cutaway ở giữa). Live rộng trở lại 4025.0: City tấn công cầu môn Liverpool (phải-trên, GK vàng trong cầu môn).
- Trình tự 5fps + crop cầu môn (hp4030/crop-hp4030): GK vàng set 4025.0–4027.2 (đứng trong cầu môn, dịch ngang nhỏ) → **bắt đầu đổ người ≈4027.4** (thân hạ thấp, rời tư thế đứng) → **nằm ngang sát vạch 4027.6–4028.8** (thân dọc vạch, ở phía phải khung crop) → bắt đầu đứng dậy 4029.0–4029.2 → đứng lại trong cầu môn 4029.2–4029.4, bóng vẫn ở khu vực vòng cấm, không ăn mừng, không bàn thắng.
- Thời lượng (đếm frame 5fps): set → nằm ≈0.2–0.4s; nằm sát vạch ≈1.0–1.2s (dài hơn dive bàn 1); toàn episode từ bắt đầu đổ tới đứng lại ≈1.8–2.0s.
- **Phân xử:** DIVE = XÁC NHẬN (đủ 3 dấu hiệu clip liên tục: rời tư thế set → thân ngang → tiếp đất sát vạch, rồi đứng dậy — không còn là "chuỗi tư thế qua 3 frame 1fps" như P2-3). SÚT = CHƯA XÁC NHẬN (không thấy chân chạm bóng tạo sút, không thấy bóng bay thành vệt; cầu thủ City áo xanh nhạt nằm sân gần vòng cung ở t4028.0–4028.4 trong góc rộng — nguyên nhân nằm = UNKNOWN, không ghi là "người sút ngã sau khi sút"). SAVE = CHƯA XÁC NHẬN (không thấy bóng chạm tay/người GK, không thấy bóng đổi hướng sau GK, không thấy GK ôm bóng hay đẩy bóng ra, không thấy phạt góc sau đó trong cửa sổ — bóng sau dive = BLANK). Các khả năng còn mở, đều chưa loại trừ được: sút đi chệch khung thành (GK đổ theo phản xạ), bóng bị chặn trước khi tới GK, GK cản phá thành công nhưng bóng ra ngoài khung crop, hoặc bóng không phải sút mà là căng ngang/chuyền xuyên mà GK đổ ra cắt. File này KHÔNG chọn một khả năng nào.
- **Chuyển động GK thấp lần nữa ở t4030.2–4030.6 trong crop = CHƯA PHÂN XỬ, KHÔNG đếm thành dive thứ hai.** Lý do: camera đang lia sang trái ở đoạn này (cầu môn dịch chuyển trong khung crop), một cầu thủ City chạy qua khung crop cùng lúc — không tách được "GK đổ người lần hai" khỏi chuyển động camera + người chạy qua. Chỉ ghi là "GK thấp người trong khung crop đang lia — chưa phân xử".
- **Hệ quả cho mẫu GK save-prob:** mẫu sút đã chứng minh KHÔNG tăng (vẫn 4 bàn, 0 cứu thua đã chứng minh). Dive 4030 được thêm vào catalog dive với outcome = "không bàn thắng, save chưa xác nhận" — KHÔNG được cộng vào tử số save, cũng KHÔNG được cộng vào mẫu sút (vì sút chưa xác nhận). Nếu ai đó cộng dive này thành "1 save", đó là lỗi đếm mà P2-3 đã cảnh báo (peak ≠ sút).

### 4.3 Bảng catalog GK dive trong P2-5

| # | Thời điểm | GK | Dive? | Save? | Outcome | Bằng chứng |
|---|---|---|---|---|---|---|
| D1 | Bàn 1, ≈2283.6–2284.8 | Liverpool áo vàng | XÁC NHẬN (ngang thấp, trái khung) | Không áp dụng (bàn vào) | BÀN THẮNG | 5fps + crop cầu môn hg1/crop-hg1 |
| D2 | Peak 4030, ≈4027.4–4029.4 | Liverpool áo vàng | XÁC NHẬN (ngang thấp, phải khung crop) | CHƯA XÁC NHẬN | Không bàn thắng, bóng sau dive BLANK | 5fps + crop cầu môn hp4030/crop-hp4030 |
| D3 | Bàn 2, tới 2806.6 | Liverpool áo vàng | Chưa quan sát (không frame dive rõ trước cắt ăn mừng) | — | BÀN THẮNG | Góc rộng 5fps hg2 |
| D4 | Bàn 3, tới 3153.2 | Liverpool áo vàng | Chưa quan sát | — | BÀN THẮNG | Góc rộng 5fps hg3 |
| D5 | Bàn 4, tới 3589.0 | Liverpool áo vàng | Chưa quan sát | — | BÀN THẮNG | Góc rộng 5fps hg4 |
| D6 | Đầu cửa sổ peak 4030, 4015–4019 | City áo xanh lá (sau cầu môn City) | Không phải dive (đứng, giơ tay chuẩn bị phân phối) | — | Setup chưa phân loại | Góc sau cầu môn p4030 sheet-01 |

- GK City áo xanh lá trong các cửa sổ bàn (góc frame khi play ở nửa sân Liverpool): chỉ xuất hiện ở mép frame, không có dive/save nào quan sát được — không đưa vào catalog (không phải "GK City không phải làm việc", chỉ là ngoài phạm vi cửa sổ này).

## 5. Tầng tư duy cầu thủ (luật ba chốt 2026-11-03 — perception → game-state → style → intent → action → consequence)

Mọi mục ghi đủ 6 tầng; game-state luôn ghi rõ phần UNKNOWN (tỉ số, phút trận, quân số ngoài frame) để không suy động cơ từ tỉ số giả định. "Style" chỉ là style đọc được từ shape/restart trong frame, không phải triết lý HLV.

### 5.1 Người giữ bóng ở restart bàn 1 (City, tóc vàng buộc đuôi ngựa, số áo không đọc được)

- Perception: bóng trong hai tay, trọng tài áo đen đứng cạnh nói chuyện, đồng đội/đối thủ ngoài khung cận (chỉ thấy lại ở góc sau cầu môn 2263: cụm giữa sân).
- Game-state: restart bóng chết cho City; tỉ số UNKNOWN; phút trận UNKNOWN; vị trí đá chính xác BLANK (khoảng giữa sân theo góc sau cầu môn).
- Style: tấn công có tổ chức từ bóng chết, không đá nhanh — đọc từ việc giữ bóng ≥7s dưới sự kiểm soát của trọng tài thay vì phát bóng ngay.
- Intent: đưa bóng vào cuộc theo phương án đã định, chuẩn bị đưa bóng vào khu vực cầu môn Liverpool (phương án cụ thể = BLANK vì không thấy delivery).
- Action: ôm bóng, chờ trọng tài, cúi người ở 2266–2269 (tư thế chuẩn bị), đứng thẳng quan sát 2270–2274.
- Consequence / bước tiếp theo chuẩn bị: live rộng 2279 cho thấy City đã ở final-third và ghi bàn 2284 — nhưng chuỗi nối giữa "chuẩn bị đá" và "vào final-third" là BLANK (cận cảnh phủ kín), nên KHÔNG ghi "quả đá này dẫn trực tiếp tới bàn thắng", chỉ ghi "cùng cửa sổ, trước bàn thắng". Bước tiếp theo mà hành động chuẩn bị (delivery) = BLANK, không suy.

### 5.2 Người ném biên bàn 2 (Liverpool #6)

- Perception: bóng trên đầu, tư thế ném biên, góc sau lưng cho thấy đồng đội/đối thủ dàn rộng ở giữa sân.
- Game-state: restart ném biên cho Liverpool → theo luật phase, Liverpool BUILD-UP trước; tỉ số UNKNOWN; biên bên sân nào = chưa xác định chắc từ góc sau lưng.
- Style: restart giữ bóng có chủ đích, không ném vội — đọc từ thời gian giữ bóng trên đầu ≥11.5s (dài hơn hẳn một lần ném biên thông thường trong các cửa sổ khác của cycle này, nhưng không có baseline toàn trận để gọi là "bất thường").
- Intent: chờ đồng đội di chuyển vào vị trí nhận bóng rồi mới ném (người nhận cụ thể = BLANK), chuẩn bị triển khai lên trên thay vì phá bóng.
- Action: giữ bóng trên đầu ổn định 2775–2786.5, ném ở ≈2786.5–2787.0.
- Consequence / bước tiếp theo chuẩn bị: bóng sống giữa sân 2787–2800, rồi City tấn công và ghi bàn ở cuối cửa sổ — đây là hậu quả của đội đối phương, và sự kiện đổi bóng ở giữa = BLANK, nên KHÔNG ghi "ném biên này mở ra bàn thua" (không có chuỗi nhân quả đã chứng minh). Bước tiếp theo mà ném biên chuẩn bị (đợt triển khai của Liverpool) có outcome = UNKNOWN trong cửa sổ này (đợt đó kết thúc bằng mất bóng không quan sát được ở mức chuyền).

### 5.3 GK Liverpool ở dive bàn 1 (D1) và dive peak 4030 (D2)

- D1 — Perception: bóng ở phía trái vòng cấm (cụm cầu thủ, bóng không phân giải chắc), GK set trong cầu môn 2279–2283.4. Game-state: City final-third presence, tỉ số UNKNOWN. Style: GK giữ cầu môn ở tư thế set, phản ứng bằng dive ngang thấp khi đe dọa tới gần. Intent (mức vai trò): bảo vệ cầu môn trước đe dọa — intent cụ thể (đón sút/cắt căng ngang) = BLANK vì không thấy bóng bay. Action: đổ người ngang thấp về phía trái khung hình ≈2283.6, nằm sát vạch tới 2284.4. Consequence: bàn thắng (dive thất bại ở mức outcome); bước tiếp theo sau bàn (phát bóng/kickoff) = ngoài cửa sổ, BLANK.
- D2 — Perception: cụm City ở vòng cung/vòng cấm, GK set trong cầu môn 4025–4027.2. Game-state: City final-third presence, tỉ số UNKNOWN. Style: như D1 (set → dive ngang thấp). Intent (mức vai trò): bảo vệ cầu môn — intent cụ thể = BLANK (sút/căng ngang/chuyền xuyên đều chưa phân biệt được). Action: đổ người ngang thấp ≈4027.4, nằm sát vạch tới 4028.8, đứng lại 4029.2–4029.4. Consequence: không bàn thắng; bước tiếp theo mà dive chuẩn bị (ôm bóng / đẩy bóng ra / tái set cho bóng hai) = BLANK vì bóng sau dive không thấy — GK đứng lại trong cầu môn là fact duy nhất sau dive, không suy thành "GK đã cứu thua thành công và ôm bóng".

### 5.4 GK City áo xanh lá ở setup đầu cửa sổ peak 4030

- Perception: GK đứng sau cầu môn City, giơ hai tay lên ở t4017, cụm cầu thủ hai đội ở khoảng giữa sân trong góc sau cầu môn.
- Game-state: dừng/setup ở đầu sân City, loại phân phối = BLANK; tỉ số UNKNOWN.
- Style: GK chủ động ra hiệu / chuẩn bị phân phối (đọc từ động tác giơ tay, không phải từ bóng vì bóng không thấy trong góc này).
- Intent: tổ chức lại đợt phân phối bóng từ phía sau (hướng phân phối = BLANK).
- Action: đứng gần cầu môn, giơ tay, di chuyển ngang nhỏ 4015–4019.
- Consequence: cutaway 4019.5–4024.5 cắt đứt chuỗi — phân phối thực tế + người nhận = BLANK, KHÔNG nối setup này sang pha City tấn công ở đầu sân Liverpool (4025+).

## 6. Đối chiếu file chiến thuật + giới hạn / không quan sát được

- **File chiến thuật trong cycle:** `tactics/` chỉ có file P2-2 (Liverpool build-up sau thủng lưới). File chiến thuật P2-5 CHƯA CÓ → không có claim chiến thuật nào về set-piece/GK để đối chiếu hay bác bỏ trong hạng mục này. Điểm duy nhất có thể đối chiếu chéo: tactics P2-2 ghi "không có set-piece trong các cửa sổ build-up sau bàn" — P2-5 không mâu thuẫn (các cửa sổ P2-5 là cửa sổ bàn/peak, khác cửa sổ P2-2; set-piece bàn 1 và ném biên bàn 2 đều nằm ngoài cửa sổ build-up của P2-2).
- **Giới hạn đo lường (đọc kèm bảng §4.3):**
  1. Loại đá phạt bàn 1 (trực tiếp/gián tiếp), vị trí đá chính xác (mét), hàng rào, đội hình trong vòng cấm lúc đá, hướng delivery = BLANK toàn bộ (thực thi bị cận cảnh phủ).
  2. Người sút cả 4 bàn = CHƯA frame-proven ở mức tiếp xúc sút (chỉ có ăn mừng trung tâm: bàn 1/2/4 là cầu thủ tóc vàng buộc đuôi ngựa với lưng áo "9" đọc được ở frame ăn mừng; bàn 3 là lưng áo "42" — cả hai đều ở mức HIGH-theo-ăn-mừng, không nâng thành fact sút chỉ vì clip liên tục).
  3. Bóng bay của mọi cú sút/dive = BLANK ở 360p (bóng là chấm nhỏ, không thành vệt đo được) — nên mọi tham số về tốc độ bóng, góc sút, vị trí bóng lúc GK đổ người = BLANK.
  4. Sút ở peak 4030 = CHƯA XÁC NHẬN (dive đã xác nhận không suy ra sút đã xác nhận); save ở peak 4030 = CHƯA XÁC NHẬN (dive + không bàn thắng không suy ra save).
  5. Dive ở bàn 2/3/4 = chưa quan sát (không phải "không có dive").
  6. Phạt góc toàn trận = chưa quan sát (0 quả trong 5 cửa sổ ≠ 0 quả trong trận).
  7. Khoảng giữa các cửa sổ = chưa quan sát (đặc biệt 2295→2775, 2815→3125, 3165→3555, 3595→4015): không nối các cửa sổ thành một pha bóng hay một chuỗi nguyên nhân.
  8. Tỉ số thật tại mỗi thời điểm, phút trận, vị trí giờ nghỉ = UNKNOWN. Không dùng graphic trong cutaway/ăn mừng làm tỉ số.
  9. Class file 61 cho mọi đường chuyền trong 5 cửa sổ = BLANK (bóng không phân giải chắc ở frame rộng; không ép vào build-up/progression/final-third ở mức từng đường). Flag file 54 cho mọi event = BLANK (không có expectation/xG/xGoT/denominator từ video).
  10. Energy (tốc độ, quãng đường) = BLANK (tư thế/dive qua frame không cho tốc độ đo được; dive duration ở §4 là thời lượng tư thế, không phải vận tốc).

## 7. Phát hiện quan trọng nhất (ghi cho CLOSING-pass2)

- **Chuẩn đếm "bàn từ bóng chết" phải đòi hỏi delivery đã chứng minh.** Bàn 1 là trường hợp kiểm chứng: có restart bóng chết trước bàn 22s, nhưng thực thi BLANK — nếu đếm nó thành "bàn bóng chết" chỉ vì restart đứng trước bàn, tỉ lệ set-piece của engine sẽ nhiễm một ca chưa chứng minh. Quy tắc đề xuất (xem params S1): bàn chỉ được tag SET-PIECE-GOAL khi delivery + sút/đánh đầu vào lưới nằm trong cùng một chuỗi wide liên tục quan sát được; còn lại tag POST-DEAD-BALL-UNKNOWN và loại khỏi cả hai mẫu.
- **Dive ≠ save, và dive đã xác nhận không cứu được mẫu sút.** Peak 4030 cho thấy một dive ngang thấp hoàn chỉnh (set→nằm 0.2–0.4s, nằm 1.0–1.2s, đứng lại sau ~2s) mà vẫn không cho ra một cú sút hay một cứu thua nào đã chứng minh. Engine nào sinh GK dive từ "có sút" và đếm dive thành save sẽ sai cả hai chiều: dive có thể xảy ra mà sút chưa chứng minh, và không bàn thắng sau dive chưa chứng minh save.
- **GK Liverpool có ít nhất 2 dive ngang thấp đã chứng minh trong 5 cửa sổ (1 thất bại → bàn, 1 không bàn thắng → save chưa xác nhận), và 0 dive nào bắt được ở 3 bàn còn lại.** Mẫu dive này quá nhỏ và lệch (chỉ đo được khi camera crop cầu môn + clip 5fps) để suy ra "GK Liverpool hay đổ người" thành luật — chỉ ghi thành catalog 2 ca.
