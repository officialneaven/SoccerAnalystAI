# Pass 3 — C4: W4 2395–2405 — Carrier "2x" và outcome pha 1v1

- Video nguồn: `videos/ref/FULL MATCH ｜ Manchester City v Liverpool ｜ Quarter-Final ｜ Emirates FA Cup 2025-26-05ny1bmo-Kk.mp4` (5628s, 640×360, KHÔNG scorebug, KHÔNG đồng hồ).
- Mọi mốc dưới đây là **thời gian video danh nghĩa**. Tách bằng fast seek (`-ss` trước `-i`) nên dung sai seek **±1–3s** như các hạng mục trước; **thứ tự các frame trong clip mới là bằng chứng chắc**, mốc giây tuyệt đối là danh nghĩa.
- Clip mới trong `pass3-C4/work/`: 2fps toàn cửa sổ 2395–2405 (`f2_0001`–`f2_0022`, mốc danh nghĩa 2395.0, bước 0.5s) + 5fps quanh chuỗi cận 2398–2404 (`f5_0001`–`f5_0035`, mốc danh nghĩa 2398.0, bước 0.2s) + 2 sheet tổng hợp (`sheet-f2.jpg`, `sheet-f5.jpg`) + crop lưng áo/quần đùi phóng to 4× (`crop-*.jpg`).
- Luật áp dụng: chỉ ghi điều thấy trong frame; chưa quan sát thì BLANK, không suy thành "không tồn tại"; không gán tên cầu thủ từ số áo; frame cutaway loại ra khỏi live state; replay (nếu có) gắn nhãn REPLAY — trong cửa sổ này không quan sát thấy replay, chỉ có cắt cảnh (cutaway); stat board quảng cáo (Asahi, Etihad…) KHÔNG phải dữ liệu trận đấu.
- Game-state: tỉ số chung cuộc UNKNOWN, phút trận UNKNOWN (không scorebug, không đồng hồ). Mọi suy động cơ từ tỉ số giả định đều bị cấm — tư duy cầu thủ dưới đây chỉ suy từ vị trí/bóng/đối thủ trong frame.
- Phạm vi: hạng mục này CHỈ phân xử 2 câu hỏi (số áo carrier, outcome pha 1v1). KHÔNG quyết scorer bàn 3, CROSS, gesture, nhãn W7, 3720, hay bất kỳ mục nào khác trong 16 quyết định chờ ba.
- Trạng thái: ☐ Not done (chưa LAP-10X, chưa audit theo vòng, chưa QC độc lập).

## 1. Tóm tắt theo giây video (danh nghĩa)

| Mốc danh nghĩa | Frame | Điều thấy (live, trừ khi ghi CUTAWAY) |
|---|---|---|
| 2395.0–2397.0 | f2_0001–f2_0005 | Góc rộng. Đội đỏ giữ bóng quanh khu vực giữa sân, cầu thủ nhỏ trong frame, **không đọc được số áo ai**. Chưa đủ để gán pha này cho một carrier cụ thể — chỉ là bối cảnh trước khi cắt cận. |
| 2397.5 | f2_0006 | **Cắt máy sang cận** (không phải lia máy liên tục). Carrier tóc vàng áo đỏ xuất hiện giữa frame, bóng trước chân, một cầu thủ City áo xanh nhạt bên trái dang tay. Quần đùi carrier: vệt số trắng mờ, chỉ đọc chắc chữ số đầu là 2 → ghi "2x" ở frame này, **không** dùng frame này để chốt số. |
| 2398.0–2399.8 | f5_0001–f5_0010 | Chuỗi cận 1v1. Carrier tóc vàng mang bóng, cầu thủ City áp sát từ bên rồi vòng ra sau lưng carrier khi carrier xoay người. Bóng luôn ở chân carrier trong mọi frame này. Dispossession trong đoạn này = 0. Presser thứ hai trong frame cận = 0. |
| 2400.0–2401.0 | f5_0011–f5_0016 | Carrier xoay lưng về phía máy quay, lưng áo đọc rõ (xem §2). Presser City bám sát sau lưng/bên, carrier che bóng bằng thân người. Bóng vẫn ở chân carrier. Dispossession = 0. |
| 2401.2–2401.4 | f5_0017–f5_0018 | Carrier xoay thoát khỏi presser. Presser City bên trái chới với / mất thăng bằng, người nghiêng, tay vung. Bóng bắt đầu tách về phía trước khung hình (tiền cảnh, to dần do gần máy quay). |
| 2401.6–2402.0 | f5_0019–f5_0021 | Presser đã ở phía sau/bên trái, cúi/gục, không còn tranh bóng. Carrier đứng thẳng giữa frame, lưng áo "22". Bóng lớn ở tiền cảnh dưới chân carrier, rồi chỉ còn một phần ở mép dưới frame. |
| 2402.2–2402.8 | f5_0022–f5_0025 | Carrier lưng "22", bước chậm / đứng, **không chạy theo bóng**, không có động tác sút, không có động tác chuyền rõ (không thấy chân vung chuyền, không thấy người nhận trong frame). Bóng chỉ còn một vệt nhỏ ở mép dưới rồi biến khỏi frame. Không thấy trọng tài, không thấy tín hiệu còi, không thấy vạch biên trong frame — nên không kết luận bóng ra ngoài, không kết luận phạm lỗi, không kết luận chuyền. |
| 2403.0 | f5_0026 | **Frame live cuối cùng trong loạt f5**: carrier lưng "22" đứng, một cầu thủ City khác ở phía phải frame. Bóng không còn trong frame. |
| 2403.0–2403.5 (f2) / 2403.2 trở đi (f5) | f2_0017–f2_0022; f5_0027–f5_0035 | **CUTAWAY, loại ra.** Cận lưng áo "KHUSANOV 45" rồi cận mặt cầu thủ City. Không dùng cutaway để gán vai trò presser, không dùng để kết luận outcome. Xem §3 về lệch mốc seek giữa hai loạt tách. |
| 2405 trở đi | — | Ngoài cửa sổ C4. Live có trở lại sau cutaway hay không = BLANK trong phạm vi cửa sổ này (không quan sát). |

Lưu ý về tính liên tục: từ góc rộng (2395–2397) sang cận (2397.5) là **một lần cắt máy**, không phải một cú lia liền mạch. Việc nhận diện carrier cận = carrier của pha 1v1 dựa trên áo đỏ + tóc vàng + bóng ở chân, theo đúng định danh của hạng mục (P2-4, vòng 07 đoạn B); không có tracking liền mạch từ góc rộng sang cận để chứng minh bằng một chuỗi frame không đứt.

## 2. Câu hỏi 1 — Số áo carrier: 22 hay 23?

### 2.1 Verdict: ĐÃ PHÂN XỬ — số áo là 22

Carrier tóc vàng Liverpool trong chuỗi cận mang số áo **22**. Kết luận này đáp ứng đúng luật của hạng mục: đọc chắc ở **≥2 frame độc lập** (góc/khoảnh khắc khác nhau), không dựa vào 1 frame duy nhất. Thực tế có **7 frame lưng áo đọc chắc "22"** ở các khoảnh khắc khác nhau, cộng 2 frame quần đùi đọc dạng "22" mang tính hỗ trợ.

Tên cầu thủ vẫn **BLANK** (xem §2.3): số áo 22 không tự động cho tên, và chữ tên trên lưng áo ở 360p không đọc chắc nên không phiên âm.

### 2.2 Bảng từng frame đọc được gì

Quy ước đọc: "chắc" = cả hai chữ số đều phân giải rõ, hình dạng chữ số thứ hai phân biệt được với các chữ số khác; "dạng" = đọc được nhưng có mờ/chuyển động, chỉ dùng hỗ trợ; "2x" = chỉ chắc chữ số đầu là 2.

**A. Lưng áo — các frame chốt (đếm vào verdict):**

| Frame (mốc danh nghĩa) | Góc/khoảnh khắc | Đọc được | Crop 4× | Ghi chú |
|---|---|---|---|---|
| f5_0011 (2400.0) | Carrier xoay lưng về máy quay, đang che bóng | **22 chắc** | `crop-back-f5_0011.jpg` | Hai chữ số cùng hình dạng: cong trên, chéo xuống, gạch ngang dưới — đều là "2". |
| f5_0013 (2400.4) | Lưng áo, presser sát sau lưng | **22 chắc** | `crop-back-f5_0013b.jpg` | Crop đầu (`crop-back-f5_0013.jpg`) cắt mất một phần chữ số thứ hai nên đã tách lại crop rộng `…b`; bản rộng đọc đủ "22". |
| f5_0015 (2400.8) | Lưng áo, presser bên trái | **22 chắc** | `crop-back-f5_0015.jpg` | "22" rõ, hai chữ số giống hệt nhau. |
| f5_0016 (2401.0) | Lưng áo, presser sát bên | **22 chắc** | `crop-back-f5_0016b.jpg` | Crop đầu (`crop-back-f5_0016.jpg`) lệch khung (rơi vào presser) nên đã tách lại crop rộng `…b`; bản rộng đọc đủ "22". |
| f5_0021 (2402.0) | Lưng áo, carrier sau khi thoát presser | **22 chắc** | `crop-back-f5_0021b.jpg` | "22" rõ trên nền đỏ. |
| f5_0023 (2402.4) | Lưng áo, carrier đứng/bước chậm | **22 chắc** | `crop-back-f5_0023.jpg` | Frame rõ nhất: hai chữ số "2" giống hệt nhau, chữ số thứ hai có gạch ngang dưới — không phải dạng hai vòng của "3". |
| f5_0026 (2403.0) | Lưng áo, frame live cuối loạt f5 | **22 chắc** | `crop-back-f5_0026.jpg` | "22" rõ; chữ tên phía trên lưng áo mờ, không đọc (xem §2.3). |

Các frame f2 cùng thời điểm (f2_0011 ≈ 2400.0, f2_0015 ≈ 2402.0) cũng đọc "22", nhưng chúng là **cùng một khoảnh khắc video** với loạt f5 nên chỉ tính là đối chứng, không tính thêm vào số frame độc lập.

**B. Quần đùi — hỗ trợ, không dùng làm bằng chứng duy nhất:**

| Frame (mốc danh nghĩa) | Đọc được | Crop 4× | Ghi chú |
|---|---|---|---|
| f5_0002 (2398.2) | Dạng "22" (nghiêng theo chân) | `crop-shorts-f5_0002.jpg` | Hai chữ số trắng trên quần đùi trái, mờ do chuyển động — hỗ trợ, không chốt một mình. |
| f5_0003 (2398.4) | Dạng "22" | (full-res) | Số trắng nhỏ trên quần đùi, cùng hướng với f5_0002. |
| f5_0006 (2399.0) | Dạng "22" (nghiêng) | `crop-shorts-f5_0006.jpg` | Hai chữ số trắng nghiêng, hình dạng giống "2" + "2". |
| f2_0006 (2397.5) | "2x" | `crop-shorts-f2_0006.jpg` | Vệt số trắng mờ, chỉ chắc chữ số đầu là 2; chữ số thứ hai không đọc chắc ở frame này — ghi "2x", không ép thành 22. |
| f5_0009 (2399.6) | BLANK (quần đùi) | `crop-shorts-f5_0009.jpg` | Vệt trắng mờ trên quần đùi, không phân giải thành chữ số — ghi BLANK, không đoán. |

**C. Vì sao không phải 23:**

- Ở mọi frame lưng áo đọc chắc, chữ số thứ hai **giống hệt chữ số đầu** về hình dạng (cong trên + chéo + gạch ngang dưới). Chữ số "3" trong cùng font áo sẽ có hai vòng xếp chồng và không có gạch ngang dưới, đồng thời sẽ khác hẳn chữ số đầu — không frame nào trong loạt này cho hình dạng đó.
- Không có frame rõ nào trong clip liên tục này tái hiện cách đọc "23" mà phía hệ thống từng ghi ở frame b_f0008 của cycle 8h. Clip này không giải thích được vì sao frame cũ đọc thành "23" (có thể do mờ/chuyển động/khoảnh khắc khác — **không suy đoán nguyên nhân**), nhưng nó chứng minh rằng ở 7 khoảnh khắc độc lập trong cùng một pha, số áo đọc chắc là 22.
- Tranh chấp cũ trong dossier (#11) và CLOSING-pass2 §4.6 do đó được phân xử bằng clip liên tục: **22 thắng, 23 bị loại cho carrier này, trong pha này**. Cấm dùng số 22 này làm khóa nối sang bất kỳ carrier "2x" nào khác thời điểm nếu không chứng minh được cùng một cầu thủ (luật hạng mục).

### 2.3 Tên cầu thủ: BLANK

- Chữ tên phía trên số áo có xuất hiện trong các crop lưng áo (rõ nhất ở f5_0023, f5_0026) nhưng ở 640×360 nó mờ, không phiên âm chắc được. **Không ghi tên, không đoán tên từ số áo 22, không tra tên từ bên ngoài clip.**
- Mọi file của hạng mục này ghi carrier là "Liverpool #22" (sau khi chốt) hoặc "carrier tóc vàng" — tên = BLANK.

### 2.4 Presser: số áo BLANK — và vì sao không dùng "45"

- Trong chuỗi cận, số áo của presser City (người bám sau lưng carrier ở 2400–2401) **không đọc được**: ở các frame presser sát carrier, quần đùi của presser bị che hoặc quay góc không đọc được; mặt presser thấy được nhưng không gán tên từ mặt ở 360p.
- Ở đầu chuỗi cận (f5_0002–f5_0003), một cầu thủ City bên trái có vệt số trên quần đùi dạng "45", nhưng **không chứng minh được** cầu thủ đó có phải chính là presser trong pha bám sau lưng ở 2400–2401 hay không (carrier xoay người ở 2399–2400, vị trí tương đối đổi, có cầu thủ City khác lọt vào frame). Dùng số đó để gán cho presser sẽ là dùng số áo làm khóa nối qua moment khác — đúng điều hạng mục cấm.
- Cutaway "KHUSANOV 45" (2403 trở đi) **không** được dùng để gán presser = Khusanov, theo đúng quy tắc vòng 07 và lệnh hạng mục. Presser giữ nguyên: role + "số áo không đọc được", tên BLANK.

## 3. Câu hỏi 2 — Outcome cuối pha 1v1

### 3.1 Verdict: VẪN BLANK ở mức phân loại cuối — nhưng có phần quan sát được

- **Phân loại cuối (chuyền đi / sút / bị tắc bóng / phạm lỗi / tiếp tục carry) = UNKNOWN.** Không chọn một bên nào trong các ứng viên trên, vì hành động tách bóng khỏi chân carrier không quan sát được trong frame, và live không trở lại trong cửa sổ sau cutaway.
- **Phần quan sát được (không phải UNKNOWN):** pha 1v1 kết thúc theo hướng **carrier thoát press mà không bị lấy bóng** — dispossession = 0 suốt chuỗi cận tới frame live cuối (2403.0), presser bị bỏ lại phía sau trong trạng thái mất thăng bằng (2401.2–2401.8), carrier vẫn đứng vững và giữ bóng tới khoảng 2402.0–2402.2, sau đó bóng tách khỏi chân carrier và rời khỏi frame về phía tiền cảnh trong khi carrier bước chậm/đứng lại (2402.2–2402.8).
- Nói gọn: **thoát press = quan sát được; cơ chế tách bóng sau đó (chuyền / chạm hỏng / bóng ra ngoài / còi dừng) = UNKNOWN.** Gộp hai mức này lại thành một nhãn duy nhất (ví dụ ghi luôn "chuyền đi" hay "carry tiếp") sẽ là bịa.

### 3.2 Bằng chứng theo trình tự

| Đoạn | Bằng chứng frame | Kết luận mức frame |
|---|---|---|
| Giữ bóng dưới back-pressure | f5_0001–f5_0016 (2398.0–2401.0): bóng ở chân carrier qua mọi frame; presser sát sau lưng/bên nhưng không có frame nào bóng đổi chân sang City. | Dispossession = 0. Không có tắc bóng thành công nào phân giải rõ. |
| Presser thất bại | f5_0017 (2401.2): carrier xoay người thoát, presser chới với tay vung; f5_0018–f5_0019 (2401.4–2401.6): presser cúi/gục bên trái, carrier đứng thẳng giữa frame. | Presser bị đánh bại trong pha này (mức quan sát: mất thăng bằng + tụt lại sau). Không ghi "presser ngã" tuyệt đối — frame cho thấy cúi/gục, không thấy toàn thân chạm đất rõ. |
| Bóng tách khỏi chân | f5_0020–f5_0022 (2401.8–2402.2): bóng lớn ở tiền cảnh, rồi chỉ còn ở mép dưới; f5_0023–f5_0025 (2402.4–2402.8): bóng biến khỏi frame, carrier bước chậm/đứng, không vung chân chuyền, không chạy đuổi bóng. | Bóng tách khỏi chân carrier là có thật, nhưng **cú chạm tách bóng không lọt vào frame nào** (không thấy chân tiếp xúc tách bóng, không thấy người nhận, không thấy bóng chạm đối thủ). |
| Sau tách bóng | f5_0026 (2403.0): carrier đứng, bóng không còn trong frame; sau đó cắt cảnh. | Không có dữ liệu live nào sau đó trong cửa sổ để xác định bóng đi đâu, ai nhận, hay trận đấu có dừng không. |
| Cutaway | f5_0027–f5_0035; f2_0017–f2_0022: lưng "KHUSANOV 45" + cận mặt. | Loại ra khỏi live state. Không suy outcome từ cutaway. |

### 3.3 Vì sao không chọn các ứng viên khác

- **Không phải "bị tắc bóng":** không frame nào bóng đổi sang chân City, và carrier vẫn đứng vững sau khi presser chới với. Tắc bóng thành công sẽ cần bóng rời carrier về phía City — không quan sát được.
- **Không phải "sút":** không có khung thành trong hướng bóng tách (bóng đi về phía tiền cảnh/máy quay, không hướng về cầu môn trong frame), không có động tác vung chân sút.
- **Không phải "chuyền đi" (chốt):** chuyền là ứng viên hợp lý nhất về cảm giác, nhưng **không có người nhận trong frame, không có động tác chuyền rõ, không có hướng chuyền xác định** (bóng đi về phía máy quay, ngoài tầm nhìn). Ghi "chuyền" khi chưa thấy người nhận sẽ là suy đoán, vi phạm luật hạng mục.
- **Không phải "phạm lỗi":** không thấy trọng tài, không thấy tay chỉ lỗi, không thấy cầu thủ nào nằm sân kêu lỗi hay phản ứng lỗi rõ trong frame live. Presser chới với một mình không đủ để kết luận phạm lỗi theo hướng nào.
- **Không phải "tiếp tục carry":** sau 2402.2 carrier không chạy theo bóng; bóng rời frame trong khi carrier đứng/bước chậm. Carry tiếp sẽ cần carrier vẫn kiểm soát và di chuyển cùng bóng — không quan sát được sau 2402.2.
- **Không dùng cutaway để lấp:** cảm xúc/gương mặt trong cutaway không phải bằng chứng về outcome của pha bóng.

### 3.4 Lệch mốc seek giữa hai loạt tách — ghi rõ, không giấu

- Loạt f2 (bắt đầu 2395) cho cutaway bắt đầu ở f2_0017 (danh nghĩa 2403.0), trong khi loạt f5 (bắt đầu 2398) vẫn còn 1 frame live ở f5_0026 (danh nghĩa 2403.0) và cutaway chỉ bắt đầu ở f5_0027 (danh nghĩa 2403.2).
- Lệch này (~0.2–0.5s, trong dung sai ±1–3s của fast seek) chứng tỏ **mốc giây danh nghĩa giữa hai loạt không khớp tuyệt đối**; báo cáo này vì vậy neo bằng chứng vào **thứ tự frame** (live cuối → cutaway) chứ không neo vào một con số giây duy nhất. Không có hai sự kiện khác nhau ở đây — chỉ là cùng một điểm cắt cảnh, đo lệch nhau giữa hai lần tách.

## 4. Tư duy cầu thủ (luật ba chốt 2026-11-03: lý do + bước tiếp theo + lối chơi)

Game-state chung cho mọi hành động dưới đây: tỉ số UNKNOWN, phút trận UNKNOWN, phase của pha này BLANK (góc cận không đủ để gán BUILD-UP/PROGRESSION, góc rộng trước đó chỉ cho vị trí giữa sân — không ép nhãn phase từ một góc cận). Mọi "lý do" dưới đây suy từ vị trí/bóng/đối thủ trong frame, không suy từ tỉ số giả định.

### 4.1 Carrier Liverpool #22 — mang bóng dưới back-pressure, che bóng, xoay thoát

- **Perception (thấy gì):** presser City áp sát từ bên rồi ra sau lưng; không có presser thứ hai trong frame cận; bóng ở chân, phía trước còn khoảng trống theo hướng carrier đang quay (không đo được mét ở 360p).
- **Game-state (hiểu thế trận ra sao):** đội mình đang giữ bóng; bản thân đang bị bám sát từ phía sau — mất bóng ở đây sẽ để đối thủ ở ngay sau lưng, gần hướng tấn công của họ. (Tỉ số/phút = UNKNOWN nên không suy "cần giữ tỉ số" hay "cần gỡ".)
- **Style (lối chơi nó phục vụ):** lối chơi giữ bóng dưới áp lực bằng thân người thay vì chuyền vội khi chưa có phương án rõ — mức hành động đơn lẻ, không suy ra style cả đội từ một pha.
- **Intent (muốn làm gì):** giữ bóng sống, không để presser chạm bóng từ phía sau, xoay người tạo khoảng tách để có thêm một nhịp xử lý.
- **Action (làm gì):** carry sát chân, dùng thân che bóng, xoay lưng về phía presser rồi xoay thoát khi presser chới với.
- **Consequence (hệ quả + bước tiếp theo nó chuẩn bị):** presser tụt lại sau, carrier có một nhịp trống (2401.6–2402.2) để chuẩn bị nhịp tiếp theo — nhưng nhịp tiếp theo đó **không quan sát được** (bóng tách khỏi chân mà không thấy cú chạm, không thấy người nhận), nên bước tiếp theo thực tế = UNKNOWN, không ghi "chuẩn bị chuyền lên" hay "chuẩn bị sút" như sự thật.

### 4.2 Presser City — bám sau lưng, chờ sai lầm, chới với khi carrier xoay thoát

- **Perception:** carrier che bóng bằng thân, bóng ở chân carrier, carrier xoay người.
- **Game-state:** đội mình đang không có bóng; presser là người gần bóng nhất trong frame cận; không thấy đồng đội kẹp cùng trong frame cận (presser thứ hai trong frame cận = 0 — không có nghĩa toàn sân không có ai khác).
- **Style:** pressing bám sát từ phía sau, không lao vào tắc bóng ngay khi carrier còn che bóng tốt — mức hành động đơn lẻ.
- **Intent:** bám đủ gần để carrier không xoay thoải mái, chờ carrier lộ bóng hoặc chạm hỏng để can thiệp.
- **Action:** bám sau lưng/bên qua chuỗi cận, rồi can thiệp ở nhịp carrier xoay (2401.2) nhưng không chạm được bóng phân giải rõ.
- **Consequence:** mất thăng bằng, tụt lại sau, không lấy được bóng (dispossession = 0). Bước tiếp theo của presser sau khi tụt lại = BLANK (presser rời khỏi trọng tâm frame, không quan sát tiếp được).

## 5. Kết luận phân xử

| Câu hỏi | Verdict | Bằng chứng chốt |
|---|---|---|
| Carrier "2x": 22 hay 23? | **ĐÃ PHÂN XỬ: 22** | 7 frame lưng áo đọc chắc "22" ở các khoảnh khắc khác nhau (f5_0011, 0013, 0015, 0016, 0021, 0023, 0026) + 2 frame quần đùi dạng "22" hỗ trợ; chữ số thứ hai giống hệt chữ số đầu, không phải dạng "3". |
| Tên carrier? | **VẪN BLANK** | Số áo không cho tên; chữ tên trên lưng mờ ở 360p, không phiên âm. |
| Outcome cuối pha 1v1 (phân loại)? | **VẪN BLANK (UNKNOWN)** | Cú tách bóng không lọt frame; không người nhận, không sút, không tắc thành công, không lỗi quan sát được; live không trở lại sau cutaway trong cửa sổ. |
| Phần outcome quan sát được? | **ĐÃ PHÂN XỬ (mức hẹp)** | Carrier thoát press, không bị lấy bóng (dispossession = 0 tới frame live cuối), presser chới với/tụt lại, bóng tách khỏi chân carrier khoảng 2402.0–2402.2 rồi rời frame. |
| Presser có phải KHUSANOV 45? | **VẪN BLANK — cấm kết luận** | Cutaway loại ra; số áo presser trong chuỗi cận không đọc được; vệt "45" ở đầu chuỗi không chứng minh được là cùng người với presser bám sau lưng. |
| Phase của pha này? | **VẪN BLANK** | Góc cận không đủ để gán phase; không ép BUILD-UP/PROGRESSION từ một góc cận. |
| Tỉ số / phút trận? | **UNKNOWN (theo nguồn)** | Không scorebug, không đồng hồ trong video. |

## 6. BLANK còn lại (đầy đủ)

1. Tên carrier Liverpool #22 — BLANK (chữ tên trên lưng không đọc chắc).
2. Số áo + tên presser City trong chuỗi cận — BLANK.
3. Cơ chế tách bóng sau 2402.2 (chuyền / chạm hỏng / bóng ra ngoài / còi dừng) — UNKNOWN.
4. Người nhận (nếu có chuyền) và vị trí bóng sau khi rời frame — BLANK.
5. Live sau cutaway (trận đấu tiếp tục ra sao sau 2403) — BLANK trong cửa sổ này; muốn biết phải mở cửa sổ sau 2405 (ngoài phạm vi C4).
6. Phase của pha này (BUILD-UP / PROGRESSION / khác) — BLANK.
7. Tỉ số chung cuộc, phút trận — UNKNOWN (nguồn không có).
8. Tốc độ, khoảng cách (mét), vị trí x/z chính xác — BLANK (không đo được ở 640×360, góc cận, không có dữ liệu tracking trong hạng mục này).
9. Vì sao frame b_f0008 của cycle 8h từng đọc thành "23" — BLANK (clip này chỉ chứng minh 22 ở 7 khoảnh khắc, không tái hiện được cách đọc 23; không suy nguyên nhân).
10. Mọi mục ngoài 2 câu hỏi C4 (scorer bàn 3, CROSS, gesture, nhãn W7, 3720) — không thuộc phạm vi phân xử của file này, giữ nguyên trạng thái chờ ba.
