# Cổng 1 L5b (AMEND-C) — TRƯỢT, đã dừng theo luật (2026-11-06)

- Suite: `suite-l5b.log` — **121 test, 118 pass, 3 fail** (kỳ vọng 119 pass + 2 d3-gk).
- Test mới §4 đều PASS: §4.1 unit thứ nguyên, §4.2 hồi quy lead, §4.3 sim-level
  (mean exactDisp / static fraction). Fail-check trên code hỏng đã kiểm chứng:
  §4.1 + §4.2 FAIL trên helper m/tick, PASS trên code sửa.
- 2 fail đã biết (d3-gk, toGK = 0, Phần 3 deferred): `no toGK attempt from
  the final third`, `short own-third GK recycle survives`.
- **1 fail MỚI (d4-fields):** `pass_failed carries kick-time tags + lead on
  every failure` — `pass_failed @118096 leadX out of pitch`.

## Chẩn đoán fail mới (đã kiểm chứng bằng probe-d4.ts, seed 42 full match)

- Đúng **1** event out-of-pitch trong cả trận (tổng 210 pass_failed):
  tick 118096, David Raya → Bukayo Saka, `p=0.70 err=4.0m`,
  **leadX = -3.552713678800501e-15** (tức -2^-48), leadY = 56.
- Đây là **negative zero — sai số làm tròn floating-point 1 ulp tại biên
  x=0**, không phải lead thật vượt biên. Lead nằm đúng tại biên (x=0)
  sau taper; `taperPoint` tính điểm biên bằng `rx + vx*effT` thay vì giá
  trị biên chính xác, phép nhân/chia ngược để lại dư ~1e-15 dưới 0.
- Cùng lớp với bug fix1 (xử lý biên của taper), nhưng ở mức 1e-15 thay
  vì 0,3 m. L5-fix2 không gặp vì quỹ đạo trận khác (lead hỏng 0,18 m
  không chạm biên theo cách này); AMEND-C (lead thật 4–17 m) làm lộ ra.

## Hướng sửa ứng cử (chờ parent/ba quyết — task yêu cầu DỪNG khi có fail mới)

- **(a) Khuyến nghị — snap số học trong `taperPoint`:** khi `effT` đến từ
  một edge time thì đặt tọa độ đó đúng bằng giá trị biên (0 / 110 /
  0 / 68) thay vì tính lại `rx + vx*effT`. Đúng mô hình ("receiver dừng
  TẠI biên") — không phải clamp output; sửa 1–2 dòng trong `pass.ts`,
  không đổi thiết kế, không đổi test.
- **(b) Nới test d4:** assert `leadX >= -1e-9` (dung sai epsilon). Chỉ
  sửa test; thừa nhận floating-point nhưng làm yếu invariant một chút.
- **(c) KHÔNG khuyến nghị — clamp output trong `computeLeadPoint`:**
  trái với rationale thiết kế đã ghi (taper là thay đổi mô hình chuyển
  động, KHÔNG phải clamp output; clamp từng che mọi overhit pass).

## Fix1 — snap số học trong `taperPoint` (a), đã áp 2026-11-06

- Sửa trong `engine/src/pass.ts`, hàm `taperPoint` duy nhất: khi `effT`
  đến từ một edge time thì tọa độ đó đặt đúng bằng giá trị biên
  (0 / 110 / 0 / 68) thay vì tính lại `rx + vx*effT`. Logic tính `effT`
  giữ nguyên (min của `t` và các edge time ≥ 0); chỉ phép trả về đổi từ
  recompute sang giá trị biên analytic — đúng mô hình "receiver dừng
  TẠI biên", không phải clamp output, không đổi thiết kế, không đổi test.
  (Ghi chú: thân hàm viết lại dạng track-edge thay vì sửa đúng 1–2 dòng
  chữ — cùng logic, chỉ khác cách trả về; không đụng gì khác.)
- Backup trước sửa: `backups/pass.ts.pre-fix1-bak` (md5 `ad529e6b…`,
  khớp file live trước edit).
- KHÔNG làm (b) nới test d4, KHÔNG làm (c) clamp output trong
  `computeLeadPoint`.

## A/B 3 seed (42,1,2) — TRƯỢT 5 cổng cứng, dừng vòng (2026-11-06)

- Suite fix1: **119 pass + 2 fail** (chỉ 2 d3-gk cũ, d4-fields xanh) —
  đủ điều kiện chạy A/B theo ngoại lệ đã ghi.
- File đo: `measure-l5b-ab.json` + `measure-l5b-breakdown.json`
  (reproduction digit-for-digit 3/3 seed ✔) + `measure-l5b-lead.json`
  (reproduction digit-for-digit 3/3 seed ✔ sau khi sửa bug script:
  vòng step tay của lead script v1 thiếu nghỉ hiệp 1 (+12 energy ở
  tick 81000 trong `Sim.run()`), làm lệch hiệp 2 cả 3 seed; đã thêm
  đúng dòng đó vào script đo, chạy lại, tái tạo khớp từng chữ số.
  Scratch breakdown đã đồng bộ fix1 vào `scratch-l5b-instr/src/pass.ts`
  trước khi chạy để scratch chỉ khác live ở log DIAG-ONLY.)

| Chỉ số / trận | PRE | L5-broken | **L5b** | Cổng | Verdict |
|---|---|---|---|---|---|
| mean lead receives thành công | 1,24m | 0,18m | **6,27m** (6,24/6,29/6,28) | > 1m (CỨNG) | ✔ |
| NOT_REACHED | 0/1/0 | 0/0/0 | **0/0/0** | ≤ 10/trận | ✔ |
| breakdown NOT_REACHED theo runSpeed | — | 0 | **0 (sprint 0 / jog 0 / no-live 0)** | bắt buộc báo | ✔ (không dư jog-run → lever vNeed KHÔNG kích hoạt) |
| recvStatic | 60,9% | 77,8% | **24,6%** | ≤ 49,4% | ✔ |
| recvDisp median | 0 | 0,2m | **3,8m** (mean 5,27) | > 0 | ✔ |
| pass% | 0,772 | 0,806 | **0,793** (0,788/0,778/0,812) | giảm ≤ 2pp | ✔ (tăng, không giảm) |
| locked save | 0,688 | 0,739 | **0,698** (0,733/0,667/0,692) | 0,688 ± 0,05 | ✔ |
| through-ball | ~115,7 | 73 | **131,7** (127/138/130) | > 0 | ✔ |
| goals | 2,4 | 2,0 | **4,33** (4/5/4) | 2,4 ± 0,5 | ❌ |
| shots | 25,6 | 33,7 | **34** (33/37/32) | 25,6 ± 3 | ❌ |
| offsides | 7/4/5 | 29/19/17 | **15/16/17** | một chữ số | ❌ |
| throw-in | 12/4/5 | 16/22/20 | **48/56/34** | [4,12], không seed = 0 | ❌ |
| stand | 44,9% | 41,1% | **44,4%** | ≤ 40,0% | ❌ |
| reachDiscountCount | — | 0 | **0** | watch (kỳ vọng > 0 thỉnh thoảng) | watch — chưa từng kích hoạt |
| toGK / ownSucc | 1/1/2 + 1/1/2 | 0 / 0 | **0 / 0** | tripwire gộp ≥ 2 | ⚠️ tripwire trượt — điều tra, KHÔNG dừng vòng vì riêng nó |

- **Tripwire toGK+recycle (0 < 2):** nguyên nhân đã biết, không phải
  phát hiện mới — AMEND-B/C không đụng cơ chế GK nào; điểm mục tiêu GK
  vẫn thua MC (QC-1: GK ≈ 0,52 < MC ≈ 0,75) nên GK không bao giờ thắng
  trong `scorePassTarget`, cùng gốc chết recycle từ L3. Phần 3 vẫn
  deferred.
- **Verdict:** A/B TRƯỢT 5 cổng cứng (goals, shots, offsides,
  throw-in, stand) — theo §5.4 trượt 1 cổng cứng trên 3 seed là dừng
  vòng. **KHÔNG export seed 8 L5b, KHÔNG deploy live, KHÔNG đo 10 seed.**
  Sửa đơn vị đúng cho phía receiver (recvStatic 24,6%, mean lead 6,27m,
  NOT_REACHED 0) nhưng calibration cấp trận vỡ ở hướng khác: bàn thắng
  gần gấp đôi PRE, throw-in/clearance tăng vọt (clearP12 45/trận),
  việt vị vẫn 15–17, stand quay lại 44,4%.

## Chưa chạy (đã dừng)

- A/B 3 seed, export seed 8 L5b, deploy live, đo 10 seed — CHƯA chạy.
- Script đo đã chuẩn bị sẵn, đường dẫn đã grep-verify: `measure-l5b-ab.ts`,
  `measure-l5b-breakdown.ts` (+ `scratch-l5b-instr/` đã instrument, diff
  chỉ 2 hunk diag), `measure-l5b-lead.ts` (exact-tick join trên engine live).
