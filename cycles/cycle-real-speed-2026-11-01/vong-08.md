# Vòng 8 — C1: box caution + batch comment (IMPLEMENT + ĐO, 2026-11-01)

- Theo chẩn đoán vòng 7: root chung là box foul 5.3/trận. Vòng này làm ĐÚNG 1 lever behaviour + batch comment đã chờ từ QC-D2/QC-D4/QC-D3 (gộp để khỏi phá diff nhiều lần).

## Implement (diff vs sim-pre-c1.ts + types-pre-c1.ts)

- BEHAVIOUR duy nhất — box caution tại điểm roll foul (sim.ts, nhánh failed tackle): `foulProb = distToOwnGoal < 18 ? 0.15 × 0.25 : 0.15`, trong đó distToOwnGoal tính từ vị trí tackler, cùng định nghĩa nhánh penalty bên dưới (penalty branch vẫn tự tính lại như cũ, không reorder — tránh rủi ro diff). PROVISIONAL factor 0.25 nhắm box foul ~1.3/trận. KHÔNG đụng: roll pen 25%, ngưỡng FK 30m, roll sút box 7% (cố tình hoãn sang vòng 9 — xem kết luận), roll thẻ 0.28.
- COMMENT (5 mục, không đổi behaviour — QC-C1 đối chiếu riêng):
  1. Foul comment "20%" → "15%" (code vốn là 0.15).
  2. Intent comment: dangerous KHÔNG cần chain, buildup cần chain ≥ 3 (bản cũ viết sai cả hai).
  3. FoulerThird note: biên 37/73 vs pass-third 36.67/73.33 (lệch 0.33m, pre-existing, cố tình KHÔNG align code).
  4. types.ts lead comment: 5 emit pass_failed đều mang intendedX/Y, fallback targetX/Y thực tế không kích hoạt.
  5. D3 ban comment "10 outfield" → "9 outfield".
- Test: **87/87 PASS** (không test nào assert số foul/pen tuyệt đối nên không vỡ; d3-gk structural vẫn đứng).

## Đo — 10 seed (42,1–9), C1 vs post-D3 (log c1-measure + c1-headline)

- Box foul 53 → **13 (1.3/trận ✓ đúng mục tiêu)**; pen 13 → **3 (0.30/trận ✓ đúng rate thật)**; implied box→pen 23.1% ≈ roll 25% (lệch do đo carrier-based vs code fouler-based, không đáng kể).
- FK sút 66 → **41** (đúng dự đoán ~40); FK event 189 → 162.
- NHƯNG tổng sút chỉ 394 → **379** (không phải ~354 như model tuyến tính) và bàn 33 → **33 (phẳng, không phải ~25)**: động lực học bù lại — box shots 268 → **283** (+15), long 43 → **47** (+4), boxSnap 5443 → 5674 (carrier vào box nhiều hơn khi ít set-piece ngắt trận). Open goals 19 → **24** bù đúng phần pen goals mất (8 → 2). FK goals 4 → 6 (n nhỏ, trong noise, không kết luận).
- Save khóa 79.1% → **75.7%** (về hướng thật). Chuyền 76.9% → **77.2%**. Corner 34 → 26. Việt vị 36 → **41 (4.1/trận — trên target 2–3, drift ghi nhận cho vòng 9)**.
- Thẻ: fouls 166 → 124 nhưng cardsB 40 → **45 (4.5/trận, trên target)** — realization 24.1% → 36.3% quanh nominal 28%; pooled 2 mẫu (85/290) = 29.3% ≈ nominal → **variance, không phải tác dụng C1** (C1 không đụng roll thẻ). Đỏ 9 (0.9/trận, vẫn cao — backlog: đỏ là hệ quả của volume thẻ + 2nd-yellow, không sửa riêng ở đây).
- Fail mix: intercepted 593 → 560, controlLost 851 → 811, notReached 31 → 43, kickFailed 987 → 1019; tổng fail 2462 → 2433.

## Kết luận: C1 = mechanism fix THÀNH CÔNG, nhưng chưa đủ cho target sút/bàn

- Box foul + pen đã đúng số thật bằng cơ chế (không phải fudge roll). Nhưng open play tự bù ~1/2 phần set-piece bị cắt, nên sút/bàn vẫn trên target (37.9 và 33 vs target 22–28 và 25–30).
- Vòng 9 phải giải bài toán chung (không phải cắt lẻ): cắt box volume (roll 7% → thấp hơn và/hoặc giảm box decisions) ĐỒNG THỜI canh conversion — ở 28 sút cần conversion ~8.9% mới đủ 25 bàn, hiện tại 8.7% (33/379); ở 25 sút cần ~11%. Cắt volume mù sẽ kéo bàn xuống dưới target (model tuyến tính vòng 7 đã cảnh báo). Roll sút hoãn sang vòng 9 là có chủ đích, không phải quên.
- QC-C1 chạy sau vòng này. Cycle vẫn ☐ Not done.

## Ghi chú QC-C1 bổ sung (không đổi số, chỉ ghi phương pháp)

- Hai bảng sút trong log chênh nhau đúng 1 shot (byType heuristic: open 282 / fk 42; EXACT theo bản chất: box 283 / fk 41) — cả hai đều đúng theo phương pháp riêng: cầu nối là shot seed 4, tick 78493, home, sút open từ 13.2m nhưng rơi vào cửa 300 tick sau một FK pass-restart nên heuristic đếm là fk, còn EXACT đếm là box.
- Bẫy phân loại: `e.x`/`e.y` của shot event là vị trí bóng lúc resolve (gần khung thành), KHÔNG phải điểm sút — muốn khoảng cách sút thì dùng field `distance` của event (shot seed 4: distance = 13.2m). Phân loại bằng `e.x` ra box 371 là sai.
- Log đo đã lưu của vòng này bị cắt ngắn (head) ở vài dòng diagnostic cuối — các số headline đã đủ và QC-C1 đo lại khớp hết, phần thiếu chỉ là diagnostic phụ.
