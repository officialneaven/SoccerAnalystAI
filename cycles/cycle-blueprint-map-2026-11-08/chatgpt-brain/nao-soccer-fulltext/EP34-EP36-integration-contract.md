# EP34–EP36: INTEGRATION CONTRACT (MỤC CHUNG, KHÔNG THUỘC RIÊNG EP36)

- Nguồn: đoạn "Não Soccer" https://chatgpt.com/c/6aefccb8-b260-83ec-96b0-a62cc86194b7, nằm ngay sau G3 của EP36, trước tiêu đề EP37. Trích bằng browser 2026-11-08 21:10–21:17 +07 (đọc trực tiếp trên màn hình tại đúng vị trí).
- Mục gồm tiêu đề, một câu dẫn, một bảng 10 dòng và một câu in đậm; không có khối mã, không có danh sách Event flow/Data contract trong mục này. Phần "Chuỗi tiếp theo" liệt kê EP37–EP43 nằm sau câu in đậm là một mục riêng, KHÔNG thuộc Integration contract.

---

EP34–EP36: Integration contract

Ba module này phải sử dụng chung các dữ liệu đã tồn tại:

| Dữ liệu | Owner | Consumer |
| Position / velocity | World Physics | Locomotion, Duel |
| Body orientation | Body Controller | Passing, Dribbling, Defence |
| Ball trajectory | Ball Physics | Reception, Dribbling, GK |
| Contact geometry | Contact Resolver | Duel, Rules |
| Player attributes | Player Profile | Locomotion, Action Execution |
| Fatigue | Physical State | Locomotion, Decision |
| Movement intent | Player Agent | Locomotion |
| Dribble intent | Player Agent | Action Execution |
| Defensive intent | Player Agent | Duel / Contact |
| Tactical purpose | Tactical Controller | Candidate selection |

**Không được tạo một nguồn dữ liệu thứ hai cho position, velocity, body orientation hoặc ball state.**
