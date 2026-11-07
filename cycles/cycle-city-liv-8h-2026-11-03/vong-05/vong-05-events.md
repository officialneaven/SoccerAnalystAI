# Vòng 05 — Events (đoạn 300–310, W1)

| # | Event | Video t | Chi tiết quan sát | Class / flag / thông số | Expectation |
|---|---|---|---|---|---|
| E1 | BUILD-UP circulation (movement, không phải pass riêng lẻ) | 300–304 | City giữ bóng, dàn rộng, cụm hai đội dịch trái theo camera; Liverpool đỏ giữ goal-side, không rời cụm press | Không class file 61 cho từng đường chuyền — không có đường chuyền nào phân giải chắc ở 360p/1fps để class; state BUILD-UP ở mức đội, không phải class của một đường chuyền (xem vong-05-params.md S1) | BLANK |
| E2 | Dịch chuyển cụm + cử chỉ giơ tay (Liverpool) | 305–306 | Cụm đỏ dịch trái theo bóng; cầu thủ đỏ giữa sân giơ một tay ở f0007 | Không phải pressing trigger — sau cử chỉ này không có cầu thủ đỏ nào lao lên; ghi là gesture quan sát được, không phải event chiến thuật | — |
| E3 | Recycling về phía giữa sân (movement) | 307–310 | Bóng dịch trái tới gần cầu thủ City phía trên-trái frame ở f0011, vạch giữa sân + vòng tròn giữa sân lọt frame; không có pha đưa bóng vào vòng cấm, không sút | Hướng movement: ngang/về giữa sân, khác progression dọc của vòng 04 (3142–3148); không class file 61, không flag | BLANK |
| E4 | Camera lia trái (broadcast, không phải event trận đấu) | 300–310 | Camera lia chậm sang trái suốt đoạn, theo bóng | Loại ra khỏi event log trận đấu; chỉ dùng làm bằng chứng gián tiếp cho hướng di chuyển của bóng | — |

Ghi chú:

- Không có event chuyền nào trong đoạn này đủ rõ để class file 61 (các pha đưa bóng chỉ ghi ở mức movement của đội, không ép thành circulation / build-up / progression class khi không phân biệt được đường chuyền cụ thể ở 360p/1fps). Đây là khác biệt có chủ ý với vòng 04: vòng 04 cũng ghi movement, và vòng 05 giữ nguyên kỷ luật đó.
- Không có event sút, bàn thắng, tắc bóng, phạm lỗi, phạt góc, phạt đền, việt vị hay thẻ phạt nào quan sát được trong đoạn này — ghi "chưa quan sát", không ghi "không xảy ra".
- Không có event press có tổ chức nào của Liverpool trong đoạn này: số lần cầu thủ đỏ rời cụm để áp sát = 0 quan sát được trong 11 frame. Đây là dữ liệu âm tính cho catalog pressing trigger (pass 2 P2-4), không phải là "Liverpool không pressing trong cả trận".
- Không có event restart/kickoff nào trong đoạn này (trận đấu đang diễn ra liên tục, không dừng). Không có replay, không có cutaway, không có graphic tỉ số nào trong đoạn này — tỉ số chung cuộc vẫn UNKNOWN.
- Không có bàn Liverpool nào trong đoạn này: KHÔNG QUAN SÁT ĐƯỢC trong đoạn này, không phải "Liverpool không ghi bàn".
