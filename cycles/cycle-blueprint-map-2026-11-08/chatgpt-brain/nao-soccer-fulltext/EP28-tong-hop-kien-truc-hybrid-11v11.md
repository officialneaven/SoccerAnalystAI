# EP28 — Tổng hợp kiến trúc Hybrid 11v11 (TOÀN VĂN)

- Nguồn: đoạn "Não Soccer" https://chatgpt.com/c/6aefccb8-b260-83ec-96b0-a62cc86194b7, trả lời ChatGPT thứ tám (chứa EP19–EP28, bắt đầu sau tin nhắn người dùng "Tiếp"), phần EP28 ngay sau EP27, là phần cuối cùng của trả lời đó; ngay sau EP28 là tin nhắn người dùng "Tiếp tục ko dừng lại" và phần EP29. Trích bằng browser 2026-11-08 15:23–15:27 +07. Không dùng Ctrl+F.
- Ghi chú: tiêu đề đầy đủ trên trang là "EP28 — Tổng hợp kiến trúc Hybrid 11v11" — KHỚP với danh mục. Câu cuối trong khung xem văn bản ban đầu bị cắt ở "đi sâu đến từng", nhưng đã kiểm chứng đầy đủ bằng ảnh chụp màn hình trực tiếp tại vị trí EP28, không còn chỗ nào phải đánh [...].

---

# EP28 — Tổng hợp kiến trúc Hybrid 11v11

Đến đây, toàn bộ kiến trúc được tổ chức thành các lớp sau:

## Hybrid 11v11 Interaction Engine

Kiến trúc logic tổng hợp — không phải 28 engine độc lập

LAYER 1 — World & Match State
Match context · Player state · Ball state · Possession · Rules · Snapshot

LAYER 2 — Perception & Spatial Intelligence
Visual field · Scanning · Awareness · Space ownership · Lane accessibility

LAYER 3 — Player Intelligence
Decision · Movement · Off-ball · On-ball · Player personality · Physical readiness

LAYER 4 — Interaction Intelligence
Duels · Marking · Pressing · Support · Runs · Combination · Goalkeeper interaction

LAYER 5 — Collective Tactical Intelligence
Formation · Roles · Instructions · Transition · Opponent manager · Tactical effectiveness

LAYER 6 — Interaction Resolution & Execution
Intent validation · Arbitration · Multi-player resolution · Physics · Rules

LAYER 7 — Match Intelligence
Events · Replay · Analytics · Heatmaps · Tactical visualisation · Metrics

CROSS-CUTTING — Calibration & Verification
EP19–EP27 · Scenario Harness · Benchmark · Regression · Evidence · Release Gates

## Tổng phạm vi đặc tả

| Nhóm | Phạm vi |
|---|---|
| EP01–EP08 | Tám tình huống chiến thuật cốt lõi |
| EP09–EP11 | Set pieces, luật, goalkeeper |
| EP12–EP13 | Multi-agent coordination, decision timing |
| EP14–EP18 | Integrated match, stress, traceability, gates |
| EP19–EP20 | Calibration và reference benchmark |
| EP21–EP24 | Analytics, player identity, opponent intelligence, data ownership |
| EP25–EP27 | Automated testing, engineering contracts, release |
| EP28 | Kiến trúc tổng hợp |

Bước kế tiếp hợp lý là EP29 — Full Technical Specification của Simulation Tick 30Hz, đi sâu đến từng giai đoạn trong một tick, cách 22 Player Agent sinh intent đồng thời, cách resolver giải quyết multi-player interactions, cách physics cập nhật, commit world state và phát event. Đây là đặc tả nền tảng cần khóa trước khi triển khai sâu các module còn lại.
