# Thiết kế chạy chỗ (off-ball runs) — D-spec, chưa triển khai

**Vấn đề (đo được, cycle video-compare 2026-11-02→03):** cầu thủ engine đứng yên 45.0% thời gian (thật 7.5% tích lũy 9 window GSR); người nhận đứng yên hoàn toàn trong lúc bóng bay 59.4% (thật 17.1%, 6/35); recvDisp median = 0m (thật 2.3m median, n=31 vòng 07); nhận bị kèm <3m chỉ 9.6%. Headline đã calibrate vẫn giữ (goals 2.4, shots 25.6, save 68.8%, pass 77.2%) — thiết kế này không được phá chúng.

## 1. Định nghĩa

- **Anchor:** điểm đội hình tĩnh (formation slot + lineHeight/width điều chỉnh) — `adjustedAnchor()` (sim.ts ~485).
- **Run target hiện tại:** anchor + offset tĩnh theo hướng tấn công (Attack 8m, Progress 4m, scale theo off_the_ball/20, sim.ts ~917–919). Đây là ĐIỂM, không phải chuyển động.
- **Run (thiết kế mới):** một vector chuyển động — hướng + tốc độ + điều kiện dừng — được cấp lại mỗi chu kỳ quyết định (90 ticks, cùng nhịp decide()). Cầu thủ chạy chỗ là cầu thủ đang thực hiện 1 run, không phải đang đứng ở 1 điểm.
- **Anticipation (chạy trước khi chuyền):** người nhận tiềm năng bắt đầu di chuyển TRƯỚC khi bóng được chuyền, để tạo khoảng trống và điểm nhận — ngược với thứ tự hiện tại (chọn mục tiêu đang đứng → chuyền → chạy tới lead point).
- **Block shift:** cả khối đội giữ bóng dịch chuyển theo bóng, giữ cự ly đội hình thay vì từng người trở về anchor cố định.

## 2. Cơ chế hiện tại (đọc từ code, không suy đoán)

- **Movement loop (sim.ts ~820–1190; movePlayer ở 1182, các override flight/GK/loose/restart nằm 1060–1180 vẫn trong cùng loop):** mỗi tick, non-carrier cùng đội với carrier lấy target = anchor đã điều chỉnh + run offset tĩnh (Attack/Progress) + shift vòng 08 (chỉ MC/DM/ML/MR: +25% vector carrier-target, cap 6m từ anchor; khi carrier là GK thì shift VỀ PHÍA GK, tức vượt qua anchor về phía sân nhà — ví dụ anchor 50 → target 41 khi GK ở 0 — chứ không phải "về anchor"). Đối thủ: mark/jockey/press theo carrier. Restart override cuối cùng (taker tới dead ball, đối thủ retreat khỏi zone).
- **assignEffort (sim.ts ~626):** fallthrough cuối: cách adjustedAnchor >5m → jog, ≤5m → walk. Lưu ý đúng bản chất (sửa nhãn cũ): tới đích → displacement = 0 → vận tốc = 0, đó mới là stand (band <0.5 m/s); còn walk ≈ 2.0 m/s ở pace 15 (comment trong code) thuộc band low, không phải stand. Stand 45% đến từ **đích tới = dừng hẳn**, không phải từ nhãn walk. Người nhận trong flight được giữ tối thiểu jog (vòng 04).
- **Flight (sim.ts ~1060):** người nhận chạy tới lead point (targetX/targetY) TRONG lúc bóng bay. Trước khi có flight, người nhận không có hành vi đón bóng nào — ngồi ở run target tĩnh.
- **Pass scoring (pass.ts: scorePassTarget, :101–110):** relProg×0.55 + openness×0.35 + roleBonus − lateral×0.15 − gkPenalty. **Lead point (pass.ts: computeLeadPoint):** vị trí người nhận + vận tốc × thời gian bay, KHÔNG clamp. Hệ quả: người nhận đứng yên → vận tốc ≈ 0 → lead ≈ vị trí hiện tại → chuyền tới người đang đứng → người nhận không cần chạy. Vòng tự củng cố này là gốc của recvDisp median = 0.
- **Vì sao các lever cũ hiệu ứng nhỏ:** shift vòng 08 chỉ cho tiền vệ, cap 6m từ anchor, target vẫn là điểm — tới điểm là dừng (walk). Jog cho người nhận trong flight (vòng 04) chỉ tác động SAU khi bóng đã bay, không sửa được việc người nhận đứng trước khi chuyền.

## 3. Chẩn đoán gốc (3 điểm, theo thứ tự quan trọng)

1. **Target là điểm tĩnh, không phải chuyển động.** Mọi hành vi off-ball đều hội tụ về 1 điểm rồi dừng. Muốn cầu thủ "không bao giờ đứng yên" thì target phải luôn di chuyển hoặc được cấp lại liên tục.
2. **Không có anticipation.** Thứ tự hiện tại là chuyền → chạy. Thật là chạy → chuyền → chạy tiếp. Thiếu anticipation nên lead point luôn tính trên vận tốc ≈ 0.
3. **Shift bị cap và giới hạn vị trí.** Vòng 08 chứng minh shift có tác dụng nhưng nhỏ (stand −1.3pp từ 46.3→45.0): cap 6m + chỉ tiền vệ + vẫn là điểm tĩnh.

## 4. Thiết kế (4 cơ chế, triển khai theo thứ tự)

### Mô hình run thống nhất (áp cho M1–M3, sửa khoảng trống QC)

- Mỗi cầu thủ tối đa 1 run object đang active: {hướng, tốc độ, điểm tham chiếu}. **Single-owner:** M2 override hướng của M1 cho top-K (không cấp run thứ hai song song); M3 không cấp run riêng — M3 chỉ dịch **điểm tham chiếu** (anchor đã điều chỉnh) mà M1 dùng để tính hướng, không dịch điểm cuối run. Khi M1 và M3 tương tác (ví dụ run BuildUp tính hướng từ tham chiếu đã shift trong khi carrier đứng sau lưng → góc BuildUp xoay theo tham chiếu), **M2 thắng M1 thắng M3**: hướng pre-pass run (M2) > hướng run theo role (M1, với BuildUp đã bao gồm tham chiếu shift) > shift tham chiếu (M3) đứng riêng. (Lưu ý: hướng Attack/Progress là tuyệt đối, không tính từ tham chiếu nên không xung đột với M3 — ví dụ cũ dùng Attack đã được sửa theo QC vòng 3.)
- **Thứ tự override toàn cục trong movement loop:** restart override > flight (người nhận tới lead) > M2 pre-pass run > M1 run > anchor drift. Các override sẵn có (mark/jockey/press, GK subsystem, corner grid, FK wall) giữ nguyên vị trí của chúng.
- **Mapping M3 → hướng run (chốt theo QC vòng 2, F2'):** M3 không đổi hướng Attack/Progress (hướng khung thành / lên + chéo biên là hướng tuyệt đối, không tính từ tham chiếu). M3 tác động đúng 2 chỗ: (i) hướng run BuildUp — hướng này tính từ điểm tham chiếu (đã shift) về phía khoảng trống tạo góc chuyền, nên shift làm thay đổi góc BuildUp; (ii) fallback drift — cầu thủ chưa có run active thì drift về điểm tham chiếu đã shift (đây chính là hành vi vòng 08 cho cầu thủ idle). Attack/Progress không chịu M3.
- **Lane (định nghĩa, dùng cho M1/M2):** hành lang rộng 5m PROVISIONAL dọc theo hướng run, tính từ vị trí cầu thủ; "lane trống" = không có đối thủ trong hành lang đó.

### M1. Run dạng vector, cấp lại theo chu kỳ (thay điểm tĩnh)

- Mỗi non-carrier cùng đội với carrier, trong open play, giữ 1 run đang active: {hướng, tốc độ (jog/sprint), điều kiện dừng}.
- **Phạm vi:** tiền vệ + tiền đạo. Loại trừ: GK (subsystem GK nguyên trạng, §5); hàng hậu vệ (DC/DL/DR/WBL/WBR — giữ line discipline, di chuyển bằng cơ chế mark/jockey/line sẵn có); cầu thủ đang trong các override cao hơn (restart, flight, corner, wall).
- Hướng run mặc định: theo vai trò teamRole — Attack: hướng khung thành đối phương; Progress: hướng lên + chéo ra biên gần nhất có khoảng trống; BuildUp: hướng tạo góc chuyền, tính từ điểm tham chiếu (đã shift theo M3) về phía khoảng trống phía carrier nhưng giữ khoảng cách ≥5m PROVISIONAL với carrier để không dẫm chân.
- Khi run kết thúc (tới biên sân, tới giới hạn 10m PROVISIONAL, hoặc carrier đổi), cấp run mới ngay trong cùng chu kỳ — KHÔNG rơi về anchor-walk. Anchor chỉ còn là điểm tham chiếu để tính hướng, không phải đích đến.
- **Run hủy khi đổi possession:** mất bóng → run active bị hủy ngay, cầu thủ chuyển sang nhánh phòng ngự (mark/jockey/press). Không để run tấn công chạy tiếp khi đội đã mất bóng.
- Tốc độ: jog mặc định (dùng drain jog sẵn có −0.0005/tick); sprint chỉ cho run xuyên tuyến khi lane trống (không có đối thủ trong hành lang 5m PROVISIONAL phía trước) và cầu thủ có pace ≥14 PROVISIONAL (dùng drain sprint sẵn có −0.0015/tick, không thêm hằng số drain mới).

### M2. Anticipation cho người nhận (đảo thứ tự chuyền → chạy)

- **Timing (nêu rõ lag):** vận tốc tại decide() lấy từ displacement tick trước (sim.ts:183, movePlayer ~527–530: vx = dx × ticksPerSecond), nên pre-pass run gán tại decide() N KHÔNG thể ảnh hưởng lead point của chính lần decide() đó. Cơ chế đúng: top-K tính tại decide() N được lưu lại; movement loop gán pre-pass run từ top-K đã lưu cho tới decide() N+1; lợi ích anticipation tới ở decide() N+1 (3 giây sau) nếu carrier còn giữ bóng. Trong các pha một-chạm (carrier không giữ tới chu kỳ sau), anticipation không kịp tác động — khi đó chuyển động vẫn đến từ M1 (run đang active sẵn).
- Mỗi mục tiêu trong top-K (K=3 PROVISIONAL) nhận 1 pre-pass run: hướng = ra xa đối thủ gần nhất + về phía khoảng trống goal-side, quãng 2–5m PROVISIONAL, tốc độ jog (sprint nếu là run xuyên tuyến và lane trống).
- Sau đó decide() chấm lại: vì người nhận đang chuyển động (vận tốc >0), computeLeadPoint tự động đẩy lead point về phía trước → người nhận tiếp tục chạy trong flight tới lead đang di chuyển. Không cần sửa công thức lead point — chỉ cần vận tốc đầu vào khác 0.
- **Guard việt vị (luật duy nhất, áp mọi khu vực sân — thay 2 quy tắc cũ không nhất quán):** điểm cuối pre-pass run KHÔNG vượt second-last line — tức attackX của điểm cuối ≤ attackX của second-last defender, dùng biến `secondLast` đã có sẵn trong pass code (sim.ts:1778). Luật này áp dụng cả khi bóng ở sân nhà, giữa sân và final-third, vì offside không chỉ xảy ra khi bóng ở sân nhà. **Ngoại lệ duy nhất:** M1 Attack run (chạy xuyên tuyến) ĐƯỢC vượt line — đó chính là mục đích của nó, và rủi ro việt vị thuộc về cơ chế through-ball sẵn có (sim.ts:1813, gate off_the_ball ≥14) + band offsides ở §7. **Guard không giết through-ball:** check offside của engine (sim.ts:1778) xét vị trí receiver tại thời điểm chuyền, không xét lead point — nên runner giữ onside tại thời điểm chuyền (guard chặn endpoint ở line), rồi vượt line SAU chuyền nhờ lead point tính từ vận tốc. Người triển khai không được hiểu guard này là cấm vượt line tuyệt đối.
- Pre-pass run KHÔNG áp dụng cho: GK nhận bóng (giữ nguyên cơ chế phân phối); cầu thủ đang bị kèm <2m PROVISIONAL và không có lane (chạy cũng không thoát — ghi nhận, không ép). ("Không có lane" = không có hướng run nào mà hành lang 5m PROVISIONAL trống đối thủ.)

### M3. Giữ nguyên shift tiền vệ, KHÔNG mở rộng sang tiền đạo (sửa theo bài học vòng 09)

- **Quyết định sửa (QC vòng thiết kế):** bản đầu đề xuất tiền đạo shift 15%/cap 4m + mode-gating. Sai cả chẩn đoán lẫn biện pháp. Vòng 09 thực tế: chỉ 2/3 test fail là throw-in (`throw-ins occur`, `throw-in delivery is a pass`); test thứ nhất là `no toGK attempt from the final third`. Chẩn đoán gốc là **phân kỳ quỹ đạo** — thay đổi di chuyển làm bóng không ra ngoài trong các seed test nên không có throw-in nào để kiểm tra — chứ KHÔNG phải shift can thiệp throw-in setup. Mode-gating (tắt shift khi restart) không thể ngăn phân kỳ xảy ra trong open play, trước khi có bất kỳ throw-in nào. Và bài học vòng 09 đã ghi rõ: "cơ chế dịch-theo-bóng đã chạm trần phạm vi an toàn — tiền vệ qua được, tiền đạo làm chết đường throw-in. Không nên thử mở rộng phạm vi này nữa."
- **M3 chốt:** giữ nguyên shift vòng 08 (chỉ MC/DM/ML/MR, 25%/cap 6m; carrier là GK → shift về phía GK, vượt qua anchor về phía sân nhà). Tiền đạo KHÔNG nhận shift. Chuyển động của tiền đạo đến từ M1 (run theo role) + M2 (anticipation), không phải từ dịch-theo-bóng. Cách shift vận hành dưới mô hình vector xem đoạn "Mapping M3 → hướng run" ở đầu §4 (chỉ tác động hướng BuildUp + fallback drift, không đổi hướng Attack/Progress).
- **Guard thực sự chống phân kỳ:** bộ test hiện tại (chính nó đã bắt lỗi 84/87 ở vòng 09) + so sánh số throw-in qua các seed trước/sau triển khai. Rủi ro phân kỳ vẫn còn và được thừa nhận — không có gate nào loại trừ được nó, chỉ có test bắt được nó. Cân nhắc seed-robustness cho test `throw-ins occur` vì nó nhạy với phân kỳ quỹ đạo.

### M4. Walk thành ngoại lệ, không phải mặc định (sửa rationale)

- Luật effort mới: walk CHỈ khi đồng thời: không có run active + không flight/press/loose-ball + cách anchor ≤5m. Mọi trường hợp còn lại: jog trở lên.
- **Rationale đúng (sửa nhãn cũ):** M4 không kéo stand% xuống bằng cách đổi nhãn walk — stand đến từ displacement = 0 khi tới đích tĩnh. Thứ kéo stand% xuống là M1 (run liên tục, không bao giờ tới đích tĩnh → vận tốc luôn >0). M4 chỉ là hiệu ứng phụ: đảm bảo cầu thủ không có run vẫn không rơi về walk khi còn cách anchor >5m.
- Không đổi bảng tốc độ (D1) và drain — chỉ đổi điều kiện chọn effort. Out-of-shape counter (>20m khỏi anchor) giữ nguyên để giám sát: nếu M1–M3 làm out-of-shape tăng vọt thì đó là tín hiệu shape vỡ, phải giảm hệ số shift thay vì tăng.

## 5. Guards — những thứ cấm đụng (từ các cycle trước)

- Restart: taker tới dead ball, retreat zones (goal kick box, throw-in 2m, indirect 9.15m, dropped ball 4m), corner grid slots, FK wall hold spots — nguyên trạng.
- GK: line positioning (1.5m off line khi danger >73), shot tracking, penalty dive — nguyên trạng. GK carrier → walk + phân phối qua decide(), không dribble (vòng 03).
- Offside (luật duy nhất, §M2): điểm cuối pre-pass run không vượt second-last line ở mọi khu vực sân; M1 Attack run được vượt line (mục đích là chạy xuyên tuyến, rủi ro thuộc cơ chế through-ball + band offsides §7). Hậu vệ không shift, không run (giữ line discipline).
- Không sửa công thức lead point, pass scoring, shot/GK/save, card/foul — thiết kế này chỉ thay hành vi di chuyển không bóng.

## 6. Hằng số PROVISIONAL (ghi nguồn, chờ đo để chốt)

| Hằng số | Giá trị | Nguồn / cách chốt |
|---|---|---|
| Pre-pass run distance | 2–5m | Phân phối thật vong02–07 (n=29): median 2.3m, mean 4.04m, range 0–22m (vong04: 0m; vong05: 22m; vong07: 0m và 10.3m). 2–5m chọn neo theo median, KHÔNG phải theo range; chốt sau đo đầu tiên |
| Top-K anticipation | K=3 | Chưa có nguồn — chốt sau đo (K=2 vs 3 vs 5) |
| Midfield shift | 25%/cap 6m | Giữ nguyên vòng 08, KHÔNG phải hằng số mới — tiền đạo không shift (M3, Q2) |
| Run chain limit | 10m/run | Chưa có nguồn — chống chạy vô hạn 1 hướng |
| Sprint pace gate | ≥14 | Ngưỡng pace cao trong fixture (pace 20 max) — chốt sau đo |
| Anticipation cadence | 90 ticks | Cùng nhịp decide() sẵn có, không thêm nhịp mới |

## 7. Kế hoạch đo + cổng (khi ba duyệt triển khai)

- Đo trên cùng 10 seeds (42,1–9), cùng thước vòng 01/10: stand%, recvStatic%, recvDisp median, tight%, headline (goals/shots/pass/save/fouls/cards/offsides/corners/pens).
- Chấp nhận (ngưỡng delta số, vì stand% thật cả trận chưa có — các window được chọn quanh chuỗi chuyền, thiên về tấn công/build-up nên không đặt mục tiêu tuyệt đối): stand% giảm ≥5pp khỏi 45.0% (xuống ≤40.0%) VÀ recvStatic% giảm ≥10pp khỏi 59.4% (xuống ≤49.4%) VÀ recvDisp median >0 VÀ headline không vỡ khỏi nhiễu (goals 2.4±0.5, shots 25.6±3, save 68.8%±5pp, pass không giảm quá 2pp) VÀ offsides không tệ hơn đáng kể (≤4.5/trận so với 3.9 hiện tại — M2 chạy goal-side là rủi ro trực tiếp, phải có band). Nếu 1 điều kiện fail → iterate, không tuyên bố xong.
- Tests: 87 hiện tại phải pass + test mới cho: run direction (pure), single-owner run (M2 override M1, không double-assign), anticipation timing (top-K chu kỳ N → run có vận tốc tại decide() N+1), throw-in regression — lưu ý test throw-in ĐÃ tồn tại (chính nó bắt lỗi 84/87 ở vòng 09), yêu cầu là bộ test hiện tại phải pass, và cân nhắc seed-robustness cho test `throw-ins occur` vì nó nhạy với phân kỳ quỹ đạo.
- QC độc lập sau triển khai, giống vòng 10. Chưa đủ bằng chứng thì giữ ☐ Not done.

## 8. Prior art (ý tưởng, không copy code)

- Pyrus/CYRUS Unmarking (rà vòng 03): cầu thủ di chuyển tới vị trí tối đa hóa khả năng nhận chuyền — chính là M2 anticipation. License chưa xác minh → chỉ mượn ý tưởng.
- open-football TeamAIController: team layer gán role tách khỏi execution — M1/M3 đi theo hướng này (run là role do team layer gán, execution chạy theo).
- Cutback "3 giây trước chuyền" (rà vòng 03): quan sát hành vi trước chuyền — ủng hộ anticipation, không phải số liệu.
- Geografifa: đang nhờ chat Chiến thuật xem video — nếu có bài học chuyển được sang code, bổ sung vào §8 sau, không sửa thiết kế đã chốt mà không ghi rõ.

## 9. Câu hỏi mở cho ba (không tự quyết trong doc này)

- Q1: Stand% thật cả trận là bao nhiêu? Window thật hiện tại (7.5%) được chọn quanh chuỗi chuyền, thiên về tấn công/build-up — cần dữ liệu cả trận mới đặt mục tiêu tuyệt đối. Tạm thời doc dùng ngưỡng delta (§7).
- Q2 (ĐÃ CHỐT, không cần ba quyết): KHÔNG cho tiền đạo shift — theo bài học vòng 09 (dịch-theo-bóng đã chạm trần an toàn ở tiền vệ). Tiền đạo chạy bằng M1/M2, không phải bằng shift.
- Q3: Có giữ luật walk ≤5m không, hay bỏ hẳn walk cho outfield trong open play? Doc giữ walk làm ngoại lệ (§M4), không bỏ hẳn.

## 10. Đối chiếu bóng đá thật — cái nào thật, cái nào bịa cho engine, cái nào còn thiếu

(Ghi theo câu hỏi của ba 2026-11-03 09:32: "có đúng bóng đá thực tế không". Trả lời thẳng, không tự nhận thiết kế = bóng đá thật.)

**Thật, có bằng chứng đo/xem:**
- Cầu thủ gần như không đứng yên trong open play: GSR stand 7.5%, video MU–Bournemouth phút 20–30 (vòng 10, V1: không thấy đứng chôn chân trong open play) → M1 (run liên tục) đúng hướng.
- Người nhận di chuyển TRONG lúc bóng bay (recvDisp thật median 2.3m, mean 3.97m, n=31 tích lũy vong01–07 — khác mean 4.04m ở §6 là tập vong02–07, n=29) và cả đội dịch theo bóng (V3: cả block shift ball-side) → M2 anticipation + shift tiền vệ có gốc thật.
- Người nhận chạy TRƯỚC khi chuyền để tạo lane: đây là bóng đá cơ bản (người chạy tạo đường chuyền, người chuyền đọc run) + ý tưởng Cutback "3 giây trước chuyền" (vòng 03) → M2 đúng nguyên lý, dù timing 1 chu kỳ decide() là cách triển khai của engine.
- Chạy xuyên tuyến vượt line việt vị, canh thời điểm với đường chuyền (through-ball sẵn có, gate off_the_ball ≥14) vs chạy ngắn giữ onside để làm tường/link-up (M2 guard second-last) → phân biệt M1/M2 khớp với thật: chạy ngắn thì giữ onside, chạy xuyên thì cố tình vượt nhưng phải đúng thời điểm chuyền.

**Bịa cho engine (tiện triển khai, KHÔNG phải luật bóng đá — đều ghi PROVISIONAL):**
- Nhịp 90 ticks (3 giây) cấp run: cầu thủ thật điều chỉnh liên tục, không chạy theo nhịp 3 giây. Đây là nhịp decide() sẵn có, dùng cho tiện.
- Các con số 8m/4m (run offset cũ), 25%/cap 6m (shift), 2–5m (pre-pass), K=3, pace ≥14, hành lang 5m: toàn bộ là tuning của engine, chưa đo từ trận thật. Đừng trích dẫn chúng như số liệu bóng đá.
- Mô hình "1 run object, single-owner, precedence M2>M1>M3": đây là kiến trúc code cho khỏi xung đột, không phải cách cầu thủ thật suy nghĩ.

**Còn thiếu so với thật (ghi nhận, chưa đưa vào thiết kế này):**
- Decoy run: chạy để kéo hậu vệ đi, không phải để nhận bóng. M1/M2 chỉ có run để nhận — thiếu loại run hy sinh này.
- Third-man run, hoán đổi vị trí/rotation: chưa có.
- Scanning (quay đầu quan sát trước khi nhận): clip thiếu trong atlas (movement analysis) — cầu thủ engine nhận bóng mà không "nhìn" trước, khác thật.
- Đi bộ dưỡng sức ở phase lắng: stand% thật cả trận nhiều khả năng cao hơn 7.5% (các window thật được chọn quanh chuỗi chuyền, thiên về tấn công/build-up). M4 (walk chỉ là ngoại lệ) có thể khiến cầu thủ chạy quá nhiều ở phase lắng → phải giám sát energy drain + out-of-shape sau đo đầu tiên; nếu drain tăng vọt thì phải cho phép walk ở phase lắng, không cố "không đứng yên" mọi lúc.
