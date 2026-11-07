# Vòng 02 — Events (đoạn 2270–2320, bàn 1)

| # | Event | Video t | Chi tiết quan sát | Class / flag / thông số | Expectation |
|---|---|---|---|---|---|
| E1 | Cutaway (không phải event trận đấu) | 2270–2279 | Cận cảnh mặt Haaland xen kẽ cận cảnh GK Liverpool trước lưới; không có frame rộng | Loại ra khỏi live event log; live state khoảng này = UNKNOWN | — |
| E2 | Final-third attack (movement) | 2280–2283 | City ở mép vòng cấm/vòng cung, hướng cầu môn phía phải frame; Liverpool cụm goal-side, GK set | Không phải pass → không class file 61; là attack movement ở final-third (chưa đủ dữ kiện phân biệt probing vs penetration ở 2280–2282) | BLANK |
| E3 | Tình huống tư thế thấp — bản chất UNKNOWN | ~2283 (f0014) | 1 cầu thủ City áo xanh nhạt ở tư thế thấp/sát mặt đất gần mép trái vòng cấm, có cầu thủ đỏ quanh đó | Không ghi thành tackle / foul / dive — 1 still không phân biệt được; không class, không flag | BLANK |
| E4 | Shot | ~2284–2285 (f0015; mốc dossier t≈2286 ±2s) | Sút từ trong vòng cấm, gần chấm phạt đền, lane mở; 0 goal-side cover trong frame ngoài GK; GK đổi tư thế đứng → nằm trong cầu môn | Shot → goal; goal-side cover count trong frame = 0; presser ngoài lane có mặt nhưng khoảng cách BLANK (không đo chắc ở 360p) | BLANK (không xG thật; không dùng xG Sakura cho trận thật) |
| E5 | Goal | ~2285–2286 | Bàn thắng City (dossier t≈2286 ±2s; ăn mừng bắt đầu ở f0016≈2285) | Outcome = goal; scorer Haaland HIGH (celebration focus #9 ở nhiều frame), không frame-proven | — |
| E6 | Celebration | 2285–2304 | Chạy ăn mừng #9 (f0016–f0019), nhóm ôm nhau quanh #9 (f0025, f0035) | Behavior: celebration (không phải event chiến thuật; dùng xác nhận scorer HIGH) | — |
| E7 | Reaction behaviour | ~2300 (f0031) | Cầu thủ Liverpool áo đỏ đi bộ, dáng thất vọng | Behavior: reaction sau bàn thua (không phải phase state) | — |
| E8 | Cutaway | 2305–2316 | Khán đài (f0041), cận cảnh cầu thủ Liverpool (f0045) | Loại ra khỏi live event log | — |
| E9 | Replay (không phải event live mới) | 2317–2319 | Chiếu lại pha bàn thắng góc sau cầu môn: wide buildup (f0048), GK nằm trong cầu môn (f0050) | Ghi nhãn REPLAY rõ ràng; không tính thành shot/goal thứ hai, không dùng làm live sau kickoff | — |
| E10 | Transition frame (loại ra) | 2320 (f0051) | Frame chồng hình/dissolve kèm mảnh graphic không đọc chắc được | Không dùng làm tỉ số, không dùng làm scorebug | — |

Ghi chú:

- Không có event chuyền nào trong đoạn này đủ rõ để class file 61 (không có đường chuyền cuối nào phân giải rõ ở 360p; đợt tấn công được ghi là movement, không ép thành pass class).
- Không có event kickoff nào trong đoạn này: live sau kickoff không xuất hiện trước 2320 (đoạn kết bằng replay + chuyển cảnh). Liverpool BUILD-UP sau bàn 1 trong đoạn này = BLANK, không ghi "Liverpool không triển khai".
- Không có event tắc bóng, phạm lỗi, phạt góc, phạt đền nào quan sát được trong đoạn này — ghi "chưa quan sát", không ghi "không xảy ra" (đặc biệt khoảng cận cảnh 2270–2279 live không quan sát được).
