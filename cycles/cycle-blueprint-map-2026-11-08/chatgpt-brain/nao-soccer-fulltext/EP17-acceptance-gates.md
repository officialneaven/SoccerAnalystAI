# EP17 — Acceptance Gates cho toàn bộ engine (TOÀN VĂN)

- Nguồn: đoạn "Não Soccer" https://chatgpt.com/c/6aefccb8-b260-83ec-96b0-a62cc86194b7, trả lời chứa EP02–EP18, phần EP17 ngay sau EP16 và trước EP18. Trích bằng browser 2026-11-08 14:19–14:21 +07. Không dùng Ctrl+F.
- Ghi chú: tiêu đề đầy đủ trên trang là "EP17 — Acceptance Gates cho toàn bộ engine" — KHỚP với danh mục. EP17 chỉ gồm tiêu đề và ba nhóm G1 (11 mục), G2 (10 mục), G3 (11 mục), tổng cộng 32 mục checkbox; không có đoạn mở đầu, không có bảng, không có câu nào bị cắt [...].

---

# EP17 — Acceptance Gates cho toàn bộ engine

## G1 — Specification completeness

☐ Tất cả scenario có configuration và preconditions.
☐ Có interaction matrix cho cả 22 cầu thủ.
☐ Có dependency graph.
☐ Có state transition.
☐ Có intent contract.
☐ Có resolver path.
☐ Có failure modes.
☐ Có test matrix.
☐ Có ownership.
☐ Có feature traceability.
☐ Có regression mapping.

## G2 — Functional integration

☐ Các module kết nối đúng shared world state.
☐ Không có hai resolver cạnh tranh.
☐ Không có direct world mutation ngoài transaction.
☐ Multi-agent interactions được giải quyết đồng bộ.
☐ Các scenario chạy được.
☐ Replay ổn định.
☐ Không có lỗi luật nghiêm trọng.
☐ Không có unresolved incompatible intents.
☐ Không có regression so với baseline.
☐ Có evidence cho từng test.

## G3 — Quality and release

☐ Movement có tính liên tục.
☐ Hành vi chiến thuật tạo được lợi thế thực tế.
☐ Defender phản ứng theo threat và context.
☐ Không có formation magnet.
☐ Không có ball chasing.
☐ Không có decision teleport.
☐ Không có lỗi transition nghiêm trọng.
☐ Tactical adaptation có tác dụng đo được.
☐ Goalkeeper và set pieces hoạt động đúng.
☐ Performance đáp ứng budget.
☐ Full-match replay không có critical blocker.
