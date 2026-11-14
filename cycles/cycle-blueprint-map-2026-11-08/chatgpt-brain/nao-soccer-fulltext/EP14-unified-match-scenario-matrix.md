# EP14 — Unified Match Scenario Matrix (TOÀN VĂN)

- Nguồn: đoạn "Não Soccer" https://chatgpt.com/c/6aefccb8-b260-83ec-96b0-a62cc86194b7, trả lời ChatGPT thứ bảy (chứa EP02–EP18), phần EP14 ngay sau EP13 và trước EP15. Trích bằng browser 2026-11-08 14:10–14:12 +07. Không dùng Ctrl+F.
- Ghi chú: tiêu đề đầy đủ trên trang là "EP14 — Unified Match Scenario Matrix" — KHỚP với danh mục. Hai câu thoạt nhìn bị cắt trong khung xem tự động đã kiểm tra lại đầy đủ qua khung xem văn bản toàn đoạn, không còn chỗ nào phải đánh [...]. Ô "Module giao thoa chính" của hàng EP07 hiển thị đúng nguyên văn trên trang là "DB, D, C, SP".

---

# EP14 — Unified Match Scenario Matrix

Đến đây, engine có 14 scenario tổng thể. Phải đảm bảo chúng dùng chung module và cùng một world state.

| Scenario | Trọng tâm | Module giao thoa chính |
|---|---|---|
| EP01 | Build-up vs High Press | P, M, OB, DB, SP, IB, TS |
| EP02 | Positional Attack vs Low Block | OB, DB, SP, C, TS |
| EP03 | Transition & Counterattack | T, M, OB, DB, C |
| EP04 | Wing Attack & Defensive Overload | WI, DV, OB, DB, IB |
| EP05 | Central Combination & Third-man | CC, OB, IB, SP |
| EP06 | Direct Play & Aerial Contest | AR, DV, IB, DB |
| EP07 | Defensive Block & Pressing Trap | DB, D, C, SP |
| EP08 | Late-game Tactical Adaptation | TS, C21–C34, T |
| EP09 | Set Pieces & Restart | SPC, DV, IB, RF |
| EP10 | Offside, Fouls & Referee | RF, Physics, Resolver |
| EP11 | Goalkeeper Interaction | GK, P, M, IB, DV |
| EP12 | Multi-agent Coordination | All |
| EP13 | Decision Timing & Naturalness | P, M, IB, C, TS |
| EP14 | Integrated Match Replay | All |

P, M, OB, DB, SP, IB, DV, C, T, TS là các nhóm module đã đặc tả trước đó. WI, CC, AR, SPC, RF, GK và DT là những module bổ sung trong phần tiếp theo.
