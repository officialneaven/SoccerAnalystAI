# Checkpoint Engine — giờ 0 (tiếp), mix hỏng chuyền 10 seed

- Nguồn: `runs/measure-pass-failures-verify-20261031.log`, job nền đã hoàn thành (exit 0, 31s).
- Lệnh: `node engine/measure-pass-failures.ts`, seeds [42, 1–9], 10 trận 90 phút. Chỉ đo, không sửa `src/` hay `test/`.

## Kết quả (10 seed) vs coordinator báo (5 seed)

| Hạng mục | Coordinator (5 seed) | Con đo lại (10 seed) | Verdict |
|---|---|---|---|
| Pass success | 72.7% | 73.4% (7876/10728) | ✓ Cùng vùng (chênh do mẫu seed) |
| Mean kick p (pass thành công) | 0.911 | 0.911 | ✓ KHỚP CHÍNH XÁC |
| kickFailed | 499 (34.2%) | 1024 (35.9%) | ✓ Khớp trong 1.7pp |
| controlLost | 479 (32.9%) | 913 (32.0%) | ✓ Khớp trong 0.9pp |
| intercepted | 322 (22.1%) | 631 (22.1%) | ✓ KHỚP CHÍNH XÁC |
| notReached | 157 (10.8%) | 284 (10.0%) | ✓ Khớp trong 0.8pp |
| outOfPlay / other | 0 / — | 0 / 0 | ✓ KHỚP |
| Tổng hỏng | 1457 (291.4/trận) | 2852 (285.2/trận) | ✓ Cùng vùng |
| Hỏng ở khâu tới (intercepted + notReached + controlLost) | 65.8% | 64.1% (1828/2852) | ✓ Kết luận đứng |

## Kết luận đã verify
- "Chuyền hỏng ở khâu tới, không phải cú sút" ĐỨNG trên 10 seed: ~2/3 số hỏng xảy ra sau cú sút thành công (kick p trung bình 0.911).
- Không cần gạt đơn lẻ nào làm nổi: bỏ toàn bộ controlLost chỉ lên ~79.9% (theo tính toán coordinator), bỏ toàn bộ kickFailed cũng chỉ ~80.2% — calibration chuyền (khi được duyệt) phải đa cần gạt hoặc chấp nhận tỉ lệ, không được làm yếu contest khâu tới để làm đẹp số.
- Kết hợp với checkpoint build_up trước đó: khâu tới gồm cả vấn đề GK-nhận-bóng (chuyền ngược về GK hỏng "didn't reach landing") — đó là một mảnh của controlLost/notReached, chưa tách riêng được bằng mix này.

## Việc tiếp theo (cho run 00:22 và các giờ sau)
1. `measure-goal-breakdown.ts` — verify GK save rate 80.5% / blocks 8.1% / goals 1.60.
2. Tỉ lệ hỏng của đường chuyền VỀ GK trên mọi phase + soi model GK-nhận-bóng (gk.ts / receiverReadiness trong pass.ts).
3. Sau đó: foul/thẻ, FK funnel, corner — mỗi giờ một script, không chạy song song nhiều sim.

## Cổng
Không đổi số engine, không deploy, không gửi ra ngoài. Mix này chỉ là đo, chưa phải calibration.
