# EP12 — Match-wide Multi-agent Coordination & Concurrency (TOÀN VĂN)

- Nguồn: đoạn "Não Soccer" https://chatgpt.com/c/6aefccb8-b260-83ec-96b0-a62cc86194b7, trả lời chứa EP02–EP18, phần EP12 ngay sau EP11 và trước EP13. Trích bằng browser 2026-11-08 14:07–14:09 +07. Không dùng Ctrl+F.
- Ghi chú: tiêu đề đầy đủ trên trang là "EP12 — Match-wide Multi-agent Coordination & Concurrency" — KHỚP với danh mục. **4 chỗ bị khung xem cắt ngắn đã lấy bù hết 20:39 +07 (8/8 cùng EP04):** (1) câu mở đầu đầy đủ (lỗi khi nhiều tương tác xảy ra đồng thời); (2) quy tắc 5 đầy đủ (queue cho tick tiếp theo nếu là reaction tiếp diễn); (3) câu sau bảng conflict matrix đầy đủ (domain, timing, precondition, tactical purpose, physical validity, luật thi đấu); (4) câu về kết quả determinism đầy đủ (tolerance đã được định nghĩa). File này hiện không còn [...] nào trong nội dung. Sơ đồ Mermaid ở mục 1 chỉ ghi các bước theo thứ tự hiển thị.

---

# EP12 — Match-wide Multi-agent Coordination & Concurrency

Đây là bài test tổng hợp quan trọng nhất. Những scenario trước có thể chạy tốt riêng lẻ nhưng vẫn lỗi khi nhiều tương tác xảy ra đồng thời.

Ví dụ một tick có thể xuất hiện:

- Ball carrier chuẩn bị chuyền.
- Winger bắt đầu overlap.
- ST thực hiện double movement.
- Defender chuyển marking assignment.
- CM áp sát ball carrier.
- GK thay đổi vị trí.
- Một cầu thủ khác vừa bị collision.
- Tactical intervention vừa được kích hoạt.

Nếu mỗi module tự xử lý theo thứ tự riêng, kết quả có thể thay đổi theo thứ tự xử lý cầu thủ.

## 1. Bắt buộc sử dụng transaction-based tick

Sơ đồ Mermaid, các bước theo thứ tự hiển thị trên trang:
TickStart → ReadCommittedWorldSnapshot → UpdatePerceptionandContext → GenerateAllPlayerIntents → ValidateIntentPreconditions → ResolveCross-playerConflicts → ResolveInteractions → ExecuteMovementandBallPhysics → ResolveRulesandContactEvents → CommitNewWorldState → EmitReactionEvents → RecordInteractionTraces → NextTick

### Quy tắc quan trọng

1. Tất cả 22 cầu thủ đọc cùng committed snapshot.
2. Intent generation không được trực tiếp sửa world state.
3. Resolver phải giải quyết tương tác nhiều người trong cùng transaction.
4. Physics chỉ chạy sau khi intents đã được validate và arbitration.
5. Event sinh ra trong tick được phân loại rõ: xử lý ngay trong transaction nếu thuộc resolution hiện tại, hoặc đưa vào queue cho tick tiếp theo nếu là reaction tiếp diễn.
6. World state chỉ commit theo một điểm xác định.
7. Replay phải lưu đủ input, seed, config, state version và event ordering.
8. Không cho phép kết quả phụ thuộc vào thứ tự duyệt player array.

## 2. Intent conflict matrix

| Intent A | Intent B | Resolution principle |
|---|---|---|
| Move | Observe | Compatible |
| Sprint | Scan | Compatible nếu perception model cho phép |
| Pass | Move | Compatible nếu cùng cầu thủ và movement phục vụ action |
| Shoot | Tackle | Resolve contact/action timing |
| Overlap | Hold width | Cần role và lane arbitration |
| Mark runner | Protect zone | Chọn follow hoặc handover |
| Counterpress | Recover | Context-dependent |
| Jump | Ground tackle | Không thể cùng thực hiện |
| Catch ball | Header ball | Phải giải quyết theo luật, contact và quyền can thiệp |
| Two players claim same ball | Competing interaction | Multi-agent duel resolution |

Không dùng một bảng ưu tiên cứng để giải quyết mọi trường hợp. Compatibility và arbitration phải xét domain, timing, precondition, tactical purpose, physical validity và luật thi đấu.

## 3. Determinism test

Chạy cùng một seed nhưng thay đổi:

- Thứ tự duyệt 22 cầu thủ.
- Thứ tự sinh intents.
- Thứ tự đăng ký event listeners.
- Thứ tự các module trả về candidate actions.
- Thứ tự xử lý các interaction không phụ thuộc nhau.

Kết quả phải giống nhau về committed world state và causal outcome, hoặc có sai số số học nằm trong tolerance đã được định nghĩa.

Đây là test phát hiện lỗi kiến trúc, không chỉ lỗi gameplay.
