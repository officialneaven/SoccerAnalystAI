# BẢN NHÁP — Sửa thiết kế chạy chỗ theo phương án A: Attack chặn line (DRAFT, chưa phải thiết kế chốt)

- **Trạng thái bản nháp:** DRAFT — chưa sửa thiết kế gốc `design-offball-runs.md`, chưa triển khai code, chưa chạy sim.
- **Căn cứ:** thiết kế đã QC PASS vòng 3 (cycle-offball-runs-2026-11-03); đo A/B falsify (cycle-offball-implement-2026-11-03); quyết chọn A (DECISIONS-2026-11-04 §B, ba ủy quyền con chọn, "Con chọn đc kk" 2026-11-04 tối).
- **Phạm vi bản nháp:** chỉ sửa phần M1 Attack + trục lead ngoài sân + ràng buộc tư duy; GK recycle chuyển thành ĐỀ XUẤT HOÃN (phần 3), không phải nội dung triển khai vòng này. Mọi thứ khác của thiết kế cũ giữ nguyên.
- **Engine hiện tại:** đã revert về pre-implement, suite 101/101 xanh. Code cũ giữ lại làm tham chiếu (`src/offball.ts`, `sim.ts.post-implement-v1b`) — bản nháp này không sửa chúng.

## Phần 1 — A: M1 Attack chặn line [ĐÃ CHỐT theo quyết chọn A]

### 1.1. Quyết đảo ngược

Thiết kế cũ (§4 M2, đoạn "Ngoại lệ duy nhất", và §5 Guards) cho phép M1 Attack run ĐƯỢC vượt second-last line, với lý do "rủi ro việt vị thuộc về cơ chế through-ball + band offsides §7".

**Quyết này SAI, đã bị đo A/B bác bỏ.** Cơ chế through-ball/offside hiện tại (sim.ts:1773–1779) chỉ flag 25% số situation tại thời điểm chuyền (`attackFrame(target) > 55 && > secondLast && rng.chance(0.25)`), và không giữ run ở line. Code cũ (`currentRun` trong `sim.ts.post-implement-v1b`) cấp M1 Attack theo hướng `[dir, 0]` thẳng về goal, cap 10m, và hướng CHỈ cấp lại khi run chạm cap hoặc đổi possession/carrier (continuation không re-gate — xem §1.2). `runTarget = pos + dir × 10` chỉ tính lại ĐIỂM ĐÍCH di chuyển mỗi tick từ hướng đã cấp, không phải cấp lại hướng. Code cũ KHÔNG có bất kỳ check line nào. Hậu quả đo được (seeds 42,1,2): tiền đạo cắm sống luôn sau line hậu vệ → gần như mọi chuyền lên đều thành situation → offsides **103, 95, 85/trận** (so với baseline 3 seed 5,3/trận là gấp ~18×; so với cap §7 4,5 là ~21×). Giả định "risk owned" là sai vì mechanism không có khả năng "own" — nó chỉ là một con xúc xắc 25%, không phải một cơ chế giữ line.

**Quyết mới (phần duy nhất đã chốt trong bản nháp này):** M1 Attack run chịu guard line CÙNG HỌ với M2 (cùng secondLast, cùng endpoint check), nhưng KHÔNG đồng nhất — M2 chặt hơn (endpoint ≤ secondLast luôn, trượt là từ chối), M1 thêm nhánh max()/retreat cho trường hợp đã sau line (xem §1.2). Điểm chung bất biến: endpoint của run KHÔNG được vượt second-last line ở BẤT KỲ third nào khi runner còn onside. Không còn ngoại lệ "MAY cross" cho M1.

### 1.2. Luật gate cho M1 Attack (cùng họ guard với M2, không đồng nhất)

Áp dụng cho M1 Attack (M2 giữ nguyên luật cũ của nó — xem §1.5 về chỗ hai luật khác nhau):

- **Endpoint check tại ISSUE, không phải mỗi tick:** khi cấp hướng mới, tính d = secondLastAttackX − attackX hiện tại (d > 0: còn onside, cách line d mét; d = 0: tại line; d < 0: đã sau line). Dùng `secondLastAttackX` của `offball.ts`, input là opponents đã filter — cùng hàm M2 dùng.
- **Goalward được CAPPED khoảng cách tại line (sửa B1(a)):** khi d > 0, endpoint attackX = min(attackX hiện tại + 10, secondLast) — runner onside cách line 2m vẫn chạy goalward 2m tới line, KHÔNG bị ép chạy ngang từ xa. Dead zone 10m của bản nháp cũ (vượt line → ngang) là sai: tiền đạo sống quanh line sẽ gần như không bao giờ chạy goalward và không bao giờ "giữ line" TẠI line.
- **Run cap chính là cơ chế cưỡng chế:** runCapM của run goalward = min(10, d) — run KẾT THÚC tại line. Vì continuation không re-gate (xem dưới), cap này là thứ duy nhất ngăn runner vượt line trong run đó; lần issue tiếp theo runner đã tại line → chạy ngang.
- **Tại line thì chạy ngang:** khi d = 0 tại thời điểm issue, hướng run đổi thành **chạy ngang** `[0, flank]` (flank = biên gần nhất, cùng quy tắc `py < pitchWidth/2 ? −1 : 1` của `m1Direction`), tốc độ **jog** (không sprint — sprint chỉ dành cho run xuyên tuyến, xem §1.4). Runner vẫn có vận tốc > 0 nên không rơi vào bẫy đứng yên; và khi line dâng lên (d > 0 trở lại ở lần issue sau), hướng goalward được cấp lại, capped tại line mới — đây chính là hành vi "canh line, giữ line, chờ thời điểm" của tiền đạo thật.
- **Sau line thì LÙI về (không chạy ngang mãi):** khi d < 0 tại thời điểm issue — xảy ra khi receiver bị lead đưa qua line trong flight hợp lệ (hợp lệ lúc chuyền) hoặc line tụt xuống sau turnover — hướng run là **lùi về** `[-dir, 0]` (thẳng về phía sân nhà), tốc độ jog, cap = min(10, −d) — lùi tới line rồi lần issue sau đó tại line → chạy ngang. Chọn lùi thay vì "chỉ ngang" vì: runner kẹt sau line mà chỉ chạy ngang thì kẹt mãi — mọi chuyền tới sau đó đều thành situation; lùi về khôi phục tư cách onside cho pha tiếp theo. (Vị trí liên tục nên d = 0 tuyệt đối hiếm khi xảy ra đúng từng milimet; sai số ~1 tick di chuyển (~0,3m ở sprint) được hấp thụ tự nhiên vì retreat cap = khoảng cách về line — không cần hằng số ε riêng.)
- **Continuation KHÔNG re-gate (sửa B1(c)):** `currentRun` trả hướng đã cấp cho tới khi dist từ điểm cấp run ≥ runCapM hoặc đổi possession/carrier (runKind bị invalidate) — giữa run, line có tụt cũng không chặn lại. Hậu quả còn lại, ghi trung thực: run goalward cấp khi onside vẫn có thể kết thúc sau line nếu hậu vệ đối phương tụt nhanh trong ≤10m run; lần issue kế tiếp sửa bằng retreat. Pass-time offside check 25% vẫn áp tại thời điểm chuyền. Gate cưỡng chế ở ISSUE (qua runCapM = min(10, d)), không phải kiểm tra liên tục.
- **Cadence thật (sửa mô tả cũ "check mỗi tick"):** `currentRun` được GỌI mỗi tick từ movement loop, nhưng HƯỚNG MỚI chỉ cấp khi (i) chưa có live run, (ii) live run chạm cap, (iii) đổi possession/carrier. Điểm đích di chuyển (`runTarget = pos + dir × 10`) tính lại mỗi tick từ hướng đã cấp — đó là lý do runner không bao giờ arrive-and-stop, nhưng không phải là re-gate. Mọi câu "check mỗi tick" trong bản nháp cũ đều phải đọc lại thành "check tại ISSUE".

### 1.3. Through-ball KHÔNG chết (giữ nguyên cơ chế, đổi cách hiểu)

Ba thứ giữ nguyên tuyệt đối:

- **Offside check tại thời điểm chuyền** (sim.ts:1773–1779, flag 25%, ngưỡng attackFrame > 55): không đổi.
- **Through-ball gate** (off_the_ball ≥14, sim.ts:1813–1822): không đổi.
- **Lead point sau chuyền:** receiver tiếp tục chạy trong flight tới lead tính từ vận tốc — không đổi (xem phần 2 về mô hình lead).

Vì sao A không giết through-ball: through-ball thật là đường chuyền cho runner **onside TẠI THỜI ĐIỂM CHUYỀN**, rồi runner vượt line SAU chuyền nhờ lead point (check offside xét vị trí receiver tại thời điểm chuyền, không xét lead point — đúng như thiết kế cũ đã ghi). Cái A giết là hành vi **sống sau line giữa các pha chuyền** — thứ không tồn tại trong bóng đá thật (tiền đạo thật canh line, không cắm rễ sau line chờ bóng). Dự kiến sau A: situation sụp từ ~377/trận (các seed: 412/380/340 — lưu ý: 94 là trung bình số CỜ 103/95/85, không phải situation) về mức thấp, vì receiver tại thời điểm chuyền phần lớn đã onside. Cổng flag 4,5 cần situation ≲18/trận (18 × 25% = 4,5): nếu situation chỉ về ~40 thì flag ≈ 10, VẪN TRÊN cap — chuỗi suy luận cũ ("~94 → một chữ số") đánh giá thấp rủi ro cổng. Số flag còn lại sau A là 25% của số situation còn lại — đúng vai trò "tỉ lệ mistiming" mà comment code đã ghi.

### 1.4. Sprint tại line

- Sprint M1 Attack chỉ khi đồng thời: hướng goalward (throughLine) + lane trống + pace ≥14 (luật cũ, giữ nguyên).
- Run ngang tại line: tốc độ jog, không sprint — chạy ngang dọc line không phải run xuyên tuyến, sprint ở đó chỉ tốn drain mà không tạo ra through-ball nào.
- Khi hướng goalward được cấp lại (line đã dâng), sprint được xét lại từ đầu theo đủ 3 điều kiện — không có trạng thái sprint "dính" qua lần chặn line.

### 1.5. § thiết kế cũ bị thay bởi phần 1 (danh sách đầy đủ)

| § cũ | Thay đổi |
|---|---|
| §4 M2, đoạn "Ngoại lệ duy nhất" | XÓA ngoại lệ M1 Attack được vượt line. M1 chịu guard line cùng họ với M2 (cùng secondLast, cùng endpoint check), nhưng KHÔNG đồng nhất: M2 chặt hơn (endpoint ≤ secondLast luôn, trượt là từ chối); M1 dùng max() + nhánh retreat cho trường hợp đã sau line. Hai luật chỉ trùng nhau khi runner onside (khi đó max() = secondLast). |
| §4 M2, đoạn "Guard không giết through-ball" | GIỮ nguyên lý (check tại thời điểm chuyền, không xét lead) + bổ sung §1.3: A giết hành vi sống sau line, không giết through-ball. |
| §4 M1 (hướng run Attack) | THÊM luật gate §1.2 (endpoint check tại ISSUE + goalward capped tại line + chạy ngang tại line + lùi về khi sau line + continuation không re-gate) và luật sprint §1.4. Phạm vi M1 (tiền vệ + tiền đạo, trừ GK + hậu vệ) không đổi. |
| §5 Guards, bullet Offside | SỬA: xóa câu "M1 Attack run được vượt line (mục đích là chạy xuyên tuyến, rủi ro thuộc cơ chế through-ball + band offsides §7)". Thay bằng: "M1 Attack và M2 đều chịu guard line; through-ball vận hành qua pass-time check + lead sau chuyền, không qua việc sống sau line." |
| §10, bullet "chạy xuyên tuyến vượt line vs chạy ngắn giữ onside" | SỬA mapping: chạy xuyên tuyến trong engine mới = canh line + vượt line SAU chuyền nhờ lead (pass-time timing), không phải chạy xuyên line trước chuyền rồi chờ bóng. Chạy ngắn giữ onside (M2) không đổi. |

### 1.6. §7 acceptance GIỮ NGUYÊN toàn bộ (không nới, không siết)

stand ≤40,0% (từ 45,0%) · recvStatic ≤49,4% (từ 59,4%) · recvDisp median > 0 · goals 2,4±0,5 · shots 25,6±3 · save 68,8%±5pp · pass giảm ≤2pp · **offsides ≤4,5/trận** · 87 test cũ pass + test mới.

Lưu ý trung thực về số đo A/B: baseline pre-implement trên 3 seed A/B là offsides 7, 4, 5 (trung bình 5,3) — đã trên cap 4,5. Cap 4,5 là cổng trên **10 seed (42,1–9)**, không phải cổng trên 3 seed A/B. Trên 3 seed A/B, yêu cầu chỉ là **định hướng**: offsides sụp từ ~94 về một chữ số; cổng 4,5 quyết định ở đo 10 seed. Không dùng 3 seed để tuyên bố pass/fail cổng §7.

## Phần 2 — Lead ra ngoài sân: phân tích + đề xuất fix [ĐỀ XUẤT, chờ re-QC]

### 2.1. Phân tích cơ chế (từ code, đối chiếu số đo A/B)

- **Công thức lead** (`pass.ts: computeLeadPoint`): lead = vị trí receiver + vận tốc receiver × travelTime, travelTime = khoảng cách carrier–receiver / 20 (PASS_SPEED_M_S = 20). **Không clamp, có chủ đích** (comment Slice 2): clamp từng che mọi đường chuyền overhit và làm chết path throw-in (file 71). Passer chỉ "discount (not forbid)" lead ngoài sân trong scoring (sim.ts).
- **Vì sao pre-implement lead luôn trong sân:** receiver giảm tốc về target tĩnh → vận tốc tại decide() ≈ 0 → lead ≈ vị trí hiện tại → trong sân. D4 test trước đây pass là nhờ may mắn này, không phải lead luôn đúng (ghi rõ trong CYCLE implement).
- **Vì sao post-implement lead vọt ra ngoài sân:** vận tốc duy trì (jog ~5 m/s, sprint ~9,45 m/s — vận tốc suy từ displacement mỗi tick) nhân với travelTime dài. Ví dụ (pace-20: sprint 9,45 m/s, jog ~5,25 m/s; pace-15: sprint 8,1 m/s, jog 4,5 m/s — theo movePlayer): chuyền 40m → travelTime 2,0s → receiver pace-20 sprint vọt **~19m** quá vị trí hiện tại; ngay cả jog pace-20 cũng vọt ~10m; pace-15 vẫn vọt 16,2m (sprint) / 9m (jog). Receiver chạy về phía biên/touchline thì lead rơi ngoài sân là hệ quả toán học, không phải lỗi random. Đo được: **56, 65, 59 pass_failed có lead ngoài sân/trận** (pre: 0, 0, 0), giải thích phần lớn mức tăng fail (~+80 fail) và pass% rớt −13pp (0,756→0,638; 0,793→0,619; 0,777→0,672).
- **Điểm sai thật sự:** mô hình dự đoán giả định receiver giữ nguyên vận tốc mãi mãi. Cầu thủ thật chạy về phía biên sẽ **check run / giảm tốc ở mép sân** — họ không sprint xuyên qua đường biên. Lỗi nằm ở mô hình chuyển động của receiver trong dự đoán, không nằm ở vật lý bóng và không nằm ở quyết định chọn mục tiêu.

### 2.2. Đề xuất fix: lead dự đoán có check biên (boundary-aware receiver prediction)

**Nguyên tắc (cấm kẹp lặng):** không clamp output lead một cách câm. Thay đổi duy nhất nằm trong **mô hình chuyển động của receiver bên trong `computeLeadPoint`**: vận tốc dự đoán được taper về 0 tại mép sân (receiver check run ở biên), rồi mới nhân với travelTime. Cụ thể:

- Dự đoán vị trí receiver = vị trí hiện tại + vận tốc × travelTime, **nhưng** nếu quỹ đạo dự đoán cắt biên sân trong khoảng travelTime, vận tốc sau điểm cắt biên = 0 (receiver dừng ở biên, không đi tiếp ra ngoài). Nói cách khác: predicted position = min(theo quỹ đạo, biên sân) dọc theo từng trục — với lý do vật lý rõ ràng (người dừng được ở biên, bóng thì không), không phải "cho số đẹp".
- **Flight target thay đổi ra sao:** flight target = lead point (quan hệ cũ giữ nguyên — flight vẫn bay tới lead). Vì lead mới nằm trong sân trong các ca check-biên, bóng không còn bay ra ngoài một cách hệ thống ở các ca này. Các ca bóng thật sự phải ra ngoài (lead trong sân nhưng receiver không tới kịp → fail mode `notReached`; hoặc các exit path khác của Slice 2) vẫn đi qua exit path cũ, không bị bịt.
- **Event lead thay đổi ra sao:** event lead = cùng một lead point đó (một nguồn duy nhất, không tách flight target và event lead thành hai số khác nhau). D4 test (pass_failed lead trong sân) được thỏa bằng lead đúng vật lý, không bằng việc ghi một số khác với số bóng bay tới.
- **Vì sao không giết pass hợp lệ:** (a) Pass hợp lệ pre-implement (receiver giảm tốc về target tĩnh, lead trong sân) không đổi — mô hình check-biên chỉ tác động khi quỹ đạo dự đoán cắt biên. (b) Through-ball dọc biên thật: receiver sprint về biên, check ở biên, nhận bóng ở biên — đúng hành vi thật, lead mới nằm ở biên thay vì ngoài sân, pass vẫn thành công thay vì thành throw-in oan. (c) Pass overhit thật (bóng nhanh hơn receiver tới được) vẫn fail qua `notReached`/`intercepted`, không bị biến thành thành công giả.
- **Vì sao KHÔNG chọn phương án còn lại (tăng discount / reject lead ngoài sân trong scoring):** đó là chữa lỗi dự đoán bằng quyết định chọn mục tiêu — nó sẽ giết cả through-ball dọc biên hợp lệ (nơi receiver WOULD check ở biên và nhận bóng), trong khi lỗi thật nằm ở mô hình dự đoán. Ghi lại để re-QC khỏi đề xuất lại.
- **Ghi chú triển khai (N5):** taper PHẢI nằm BÊN TRONG `computeLeadPoint` — vận tốc dự đoán taper về 0 tại điểm cắt biên TRƯỚC KHI nhân với travelTime, không clamp output sau khi tính lead. Unit test thuần không phân biệt được hai cách (cùng output trong ca test) → lúc triển khai phải soát code: grep `computeLeadPoint` xác nhận không có clamp sau return, taper áp lên vận tốc trước phép nhân.

### 2.3. Test cho fix lead (đề xuất, chờ re-QC chốt)

- **Unit (pure, `pass.ts`):** receiver sprint về phía touchline, travelTime đủ dài để quỹ đạo cắt biên → lead trong sân, tại/near biên (không ngoài sân). Receiver ở giữa sân, quỹ đạo không cắt biên → lead = công thức cũ (không đổi).
- **D4 regression:** pass_failed lead trong sân trên mọi seed đo (test cũ từng fail ở tick 691 đầu tiên).
- **Baseline throw-in (đo 2026-11-04, engine pre-implement hiện tại):** full 5400s, seeds 42,1,2, cùng fixture + tham số Sim như `measure-ab.ts`, đếm `e.type === 'throw_in'` (emit từ `startRestart` cho Law throw-in): **12, 4, 5 → trung bình 7,0/trận, min 4, max 12**. Đối chiếu: pass_failed "ball out of play" = 0 cả 3 seed — throw-in pre-implement đi qua exit path khác (tackle deflect v.v.), không phải pass oob.
- **Throw-in guard (chống over-correct VÀ under-correct):** đo A/B CÔ LẬP fix lead (cùng engine trừ fix lead, để drift của A không nhiễu): trên cùng 3 seed, trung bình throw-in phải ở trong **[4, 12]** (khoảng baseline) VÀ không seed nào = 0. Sụp về ~0 = fix đi quá (biến overhit thành thành công) → revert fix, không nới thêm. Vọt quá 12 = fix chưa đủ (sideline pass vẫn thành throw-in oan) → xem lại taper.
- **Test thành công §2.2(b) — receiver dọc biên nhận được tại biên:** unit (pure, `computeLeadPoint`): receiver sprint về touchline, quỹ đạo cắt biên trong travelTime → lead trong sân, tại/gần biên (không ngoài sân), và pass tới lead đó không rơi vào exit oob trong mô hình. Sim-level: guard throw-in trên + D4 regression bao phủ (through-ball dọc biên sai sẽ hiện thành throw-in tăng hoặc D4 fail).
- **Đo A/B:** pass_failed lead ngoài sân phải về ~0–vài ca/trận (từ 56–65), pass% hồi về trong band §7 (giảm ≤2pp so với pre-implement).

## Phần 3 — GK recycle: ĐỀ XUẤT HOÃN (deferred, KHÔNG triển khai vòng này)

- **Vấn đề còn đó (ghi lại làm động lực cho vòng sau, không phải nội dung triển khai):** toGK attempts pre-implement 1, 1, 2 → post-implement **0, 0, 0**; own-third GK recycle thành công 1, 1, 2 → **0, 0, 0**. Hành vi recycle thật (CB trả về GK khi bị press) biến mất khỏi engine.
- **Lý do hoãn (B2 — lever như viết không đổi điểm nào):** GK ĐÃ là ứng viên hợp lệ ngoài final-third — ban D3 chỉ skip GK khi carrierAttack ≥ 2/3 sân. Lever "GK trở thành ứng viên với đúng điểm D3, không cộng bonus" không đổi điểm nào, không đổi tập ứng viên. Tính thử: DC bị press, GK ≈ 0,52 < MC ≈ 0,75 (roleBonus + progress thắng GK); điều kiện "không có forward target đủ mở" không ngăn được vì roleBonus + progress vẫn thắng. Test "GK được chọn" sẽ fail khi còn một tiền vệ có progress dương.
- **Kết luận:** sửa scoring GK để recycle quay lại là một CƠ CHẾ MỚI (score term có điều kiện hoặc giới hạn tập ứng viên + test khống chế fixture), không phải một lever nhỏ. Recycle pre-implement chỉ 1–2/trận — mất nó không phá calibration — nên hoãn an toàn. Vòng lặp sau, nếu hành vi này thực sự cần, mới đề xuất lại lever với: (a) thay đổi score/tập ứng viên thật sự, (b) test khống chế fixture, (c) ràng buộc bất biến: không đụng D3 penalty anchors, không đụng ban final-third, không về mức pre-D3 (477 attempts).
- **Bản đề xuất lever cũ (§3.1–§3.4) đã gỡ khỏi nội dung triển khai của vòng này** — không còn điều kiện kích hoạt, test hay cổng nào của nó có hiệu lực. Phần 3 này chỉ giữ lại vấn đề + lý do hoãn + điều kiện cho vòng sau.

## Phần 4 — Ràng buộc tư duy cầu thủ (luật ba chốt 2026-11-03, áp vào amendment)

Luật: cầu thủ là chủ thể tư duy — mỗi quyết định mang lý do + bước tiếp theo nó chuẩn bị, phục vụ một lối chơi (style là tầng trên cùng: cùng tình huống, style khác → quyết định khác). Áp vào amendment này:

- **Run mang intent + next step + style (ghi trong run object, dạng metadata cho debug/trace, không phải scoring mới):**
  - Run goalward M1 Attack: intent = "tạo lane xuyên tuyến / kéo line hậu vệ"; next step = "nhận through-ball ở lead và dứt điểm/chuyền cuối, hoặc nếu bóng không tới thì re-issue theo line mới"; style phục vụ = lối chơi trực diện (direct in-behind) của đội khi carrier có bóng ở khu vực triển khai.
  - Run ngang tại line (khi gate §1.2 kích hoạt): intent ĐỔI thành "giữ line, chờ line dâng / làm tường ngắn" — **không được giữ intent "xuyên tuyến" trong khi chạy ngang** (đó là nói dối về tư duy: run ngang không tạo ra through-ball nào). Next step = "mỗi lần issue lại, re-check goalward; line dâng thì resume goalward, bóng tới chân thì link-up ngắn". Style phục vụ = kiểm soát nhịp (giữ onside để pha tấn công còn sống) thay vì đánh cược việt vị.
  - Pre-pass run M2: intent = "tạo khoảng trống goal-side trước chuyền"; next step = "nhận ở lead đang di chuyển và tiếp tục pha (carry/chuyền tiếp)"; style = build-up qua người chạy tạo lane.
  - Recycle GK (phần 3, DEFERRED — chỉ tham khảo cho vòng sau, không triển khai vòng này): intent = "thoát press, giữ bóng sống"; next step = "GK phát triển lại từ sân nhà (build-up lại từ đầu)"; style = kiểm soát / recycle khi không có đường lên — đúng nhóm lý do "dẫn đủ bàn thì control qua lại" ở tầng style (không áp vào trận City–Liverpool vì tỉ số/phút UNKNOWN, chỉ là ví dụ về tầng style).
- **M2/M3/M4 giữ nguyên, trừ chỗ A chạm tới:**
  - M2: không đổi (đã chặn line từ đầu; guard thống nhất §1.2 chỉ làm M1 giống M2).
  - M3: không đổi — **bài học vòng 09 vẫn giữ nguyên vẹn**: không shift tiền đạo, shift tiền vệ 25%/cap 6m chỉ tác động hướng BuildUp + fallback drift. Line-gate (§1.2) KHÔNG phải shift: nó không kéo ai về phía bóng, nó chỉ cấm hướng chạy — khác cơ chế, không xung đột với vòng 09, và test throw-in regression vẫn là gate (throw-in phải sống sau triển khai).
  - M4: không đổi luật effort (walk chỉ là ngoại lệ); run ngang tại line chạy jog nên đi qua nhánh runSpeed sẵn có, không cần luật effort mới.
- **Cấm suy diễn tư duy từ hình học:** run ngang tại line không được ghi thành "tiền đạo chọn lối chơi kiểm soát" — đó là gate cơ chế bắt buộc, intent ghi kèm chỉ mô tả bước tiếp theo trong khuôn khổ gate, không phải ý đồ tự do của cầu thủ. Ý đồ ở tầng style chỉ được ghi khi có đủ dữ liệu (score/time/numbers) — trong engine sim thì style lấy từ instructions của đội, không suy từ một run đơn lẻ.

## Trạng thái chốt / chờ (đọc trước khi re-QC)

| Phần | Trạng thái | Ai chốt |
|---|---|---|
| Phần 1 — M1 Attack chặn line (§1.1–§1.6, §7 giữ nguyên) | **ĐÃ CHỐT** theo quyết chọn A (DECISIONS-2026-11-04 §B) | Ba ủy quyền, con chọn A |
| Phần 2 — Lead check-biên (§2.2 + test §2.3) | **ĐỀ XUẤT, chờ re-QC** — re-QC có quyền bác hoặc đổi cơ chế, miễn là thỏa: không kẹp lặng, flight target và event lead một nguồn, throw-in không chết | Re-QC độc lập, rồi ba |
| Phần 3 — GK recycle | **ĐỀ XUẤT HOÃN (deferred)** — KHÔNG triển khai vòng này (lý do B2: lever cũ không đổi điểm nào; sửa scoring GK là cơ chế mới, để vòng lặp sau) | Re-QC độc lập xác nhận hoãn, rồi ba |
| Phần 4 — Ràng buộc tư duy | Luật tư duy của ba (2026-11-03) là đã chốt; **cách áp vào amendment này** (intent/next step từng loại run) là một phần của draft, chờ re-QC soát | Luật: ba. Áp dụng: re-QC |

## Phụ lục — § thiết kế cũ bị thay (tóm tắt cho re-QC)

1. §4 M2 "Ngoại lệ duy nhất" — XÓA (M1 không còn được vượt line).
2. §4 M2 "Guard không giết through-ball" — GIỮ nguyên lý + bổ sung §1.3.
3. §4 M1 — THÊM gate line §1.2 + sprint tại line §1.4.
4. §5 Guards bullet Offside — SỬA (xóa câu M1 được vượt line).
5. §10 bullet chạy xuyên tuyến vs chạy ngắn — SỬA mapping (xuyên tuyến = canh line + vượt sau chuyền).
6. §7 — KHÔNG ĐỔI (mọi ngưỡng giữ nguyên, kể cả offsides cap 4,5/trận).
7. §6, M2, M3, M4, restart, GK subsystem, pass scoring, shot/save, card/foul, offside 25% flag, through-ball gate — KHÔNG ĐỔI (phần 2 là đề xuất thêm, phần 3 là deferred — cả hai chưa phải thay đổi chốt).
