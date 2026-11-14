# EP18 — Thứ tự triển khai tích hợp (TOÀN VĂN)

- Nguồn: đoạn "Não Soccer" https://chatgpt.com/c/6aefccb8-b260-83ec-96b0-a62cc86194b7, trả lời ChatGPT thứ bảy (chứa EP02–EP18), phần EP18 ngay sau EP17 và trước tiêu đề "Phần tiếp theo: EP19 — Match Realism Calibration" trong cùng trả lời đó (EP19 đầy đủ nằm ở trả lời khác). Trích bằng browser 2026-11-08 14:21–14:24 +07. Không dùng Ctrl+F.
- Ghi chú: tiêu đề đầy đủ trên trang là "EP18 — Thứ tự triển khai tích hợp" — KHỚP với danh mục. Toàn bộ đã đọc đầy đủ qua hai lần cuộn; bản trích văn bản tự động có cắt ngắn một số câu dài nhưng đã đối chiếu lại bằng ảnh chụp màn hình, không còn chỗ nào phải đánh [...].

---

EP18 — Thứ tự triển khai tích hợp

Không nên triển khai đồng thời tất cả module mới. Phải ưu tiên dependency và rủi ro kiến trúc, không ưu tiên theo độ hấp dẫn của tính năng.

1. Foundation integrity
Shared World State, transaction, state version, deterministic replay, resolver, event bus.

2. Player interaction foundation
Perception, movement continuity, player decision, intent lifecycle, multi-player conflict.

3. Spatial and off-ball intelligence
Space ownership, lane accessibility, marking, cover, support, runs, rotations.

4. On-ball and duel integration
First touch, dribbling, passing, shooting, tackle, aerial, shielding, rebound.

5. Tactical and transition integration
Dual formation, role transition, instruction arbitration, pressing, counterpress, counterattack.

6. Scenario EP01–EP08
Build-up, low block, transition, wing, central combination, direct play, defensive block, late-game adaptation.

7. Rules, goalkeeper and set pieces
EP09–EP11.

8. Full-system verification
EP12–EP18, stress test, performance, feature traceability và release gates.

Một lưu ý quan trọng: Nếu Foundation chưa đảm bảo tính transaction và deterministic replay, không nên tiếp tục thêm hàng loạt tactical behaviours. Những lỗi kiến trúc này sẽ khiến kết quả scenario khó tái hiện và khó tìm nguyên nhân.
