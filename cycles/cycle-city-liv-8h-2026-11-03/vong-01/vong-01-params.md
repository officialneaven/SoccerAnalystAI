# Vòng 01 — Bảng mapping thông số + bổ sung

## Mapping: quan sát → thông số hiện có

| Quan sát (vòng 1) | Thông số hiện có | Đối chiếu / câu hỏi cho engine |
|---|---|---|
| Người sút chỉ đối mặt ≤1 presser trực tiếp + 0 cover trong frame | L15 (4 bàn City đều ≤1 presser) | Vòng 1 khớp mẫu L15. Engine cần kiểm tra: rest defence có về kịp thường xuyên hơn trận thật không? |
| GK set trong cầu môn, bóng vào lưới, dive không quan sát được | GK base save 0.69 (C2b), gk.ts | GK engine có cứu quá nhiều khi shot góc hẹp + 1 presser không? Save prob hiện tại không điều kiện theo presser count/góc → xem § bổ sung S2 |
| Final-third: bóng đi thẳng vào cầu môn (penetration) | L12: probing vs penetration (đề xuất tách state) | Vòng 1 là penetration mẫu: bóng tiến vào vòng cấm + hướng cầu môn. Tiêu chí đo đề xuất ở S3 |
| Presser áp sát từ phía ngang, solo | File 34 pressing (solo/coordinated); L2 (single-side approach) | "Coordinated" trong module cần định nghĩa rõ: solo có hướng (side approach) ≠ coordinated (2+ presser cùng lúc trong 5m). Vòng 1 là solo-side |
| Shape chỉ đếm được cầu thủ visible | File 55 shape; L8 partial shape | Vòng 1 KHÔNG dùng số đếm broadcast làm formation. Formation chỉ từ tracking đủ 22 vị trí |
| Kickoff → Liverpool BUILD-UP | Luật phase (restart → BUILD-UP) | Vòng 1 tuân luật; state City sau kickoff UNKNOWN (pass 2) |
| Shot này không có expectation | File 54 (flag = outcome ≥ expectation); file 62 (thiếu = BLANK) | Không gắn flag cho shot thật khi chưa có expectation. Không dùng xG Sakura (provisional) cho trận thật |

## § Bổ sung (chỉ khi quan sát đòi hỏi — đều có nguồn từ vòng này)

- **S1 — Rest-defence arrival time (thông số mới đề xuất):** thời gian từ lúc shot-threat xuất hiện (carry vào mép vòng cấm) tới lúc hậu vệ thứ hai về tới vùng sút. Vòng 1: trong frame sút, cover = 0 → arrival time > thời gian carry→sút. Cách đo trong engine: tick của shot-threat − tick hậu vệ thứ hai vào bán kính 5m của vùng sút; nếu không ai vào thì ghi BLANK (không về kịp), không ghi 0. Nguồn: frame t3585 + L15.
- **S2 — GK save prob có điều kiện (đề xuất sửa, chưa quyết):** save prob hiện tại (base 0.69) không điều kiện theo số presser và góc sút. Vòng 1 gợi ý kiểm tra: shot góc hẹp + 1 presser có save prob thấp hơn shot trung lộ không presser không? Đây là câu hỏi đo, chưa phải quyết định đổi số — cần đối chiếu nhiều shot (pass 2 P2-3: rest defence + GK qua cả 4 bàn và các chance peak 1380/2180/4030) trước khi đổi.
- **S3 — Tiêu chí penetration (định nghĩa đề xuất cho phase-of-play, L12):** penetration = bóng tiến vào vòng cấm HOẶC qua line-cluster gần nhất theo hướng cầu môn; probing = còn lại (giữ bóng, di chuyển ngang, chưa xuyên). Vòng 1 là penetration mẫu; W2 là probing mẫu. Cần chains builder đối chiếu (dossier đã ghi mâu thuẫn C1: chains hiện viết kiểu suy phủ định — cần sửa theo luật phase mới).
- **S4 — Hướng presser (phân loại bổ sung cho file 34):** presser trước mặt / ngang / sau lưng là 3 trường hợp khác nhau (L4 back-pressure đã có; vòng 1 thêm side approach). Module pressing-from-trajectory cần ghi hướng approach, không chỉ solo/coordinated.
