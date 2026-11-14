# EP62 — Simulation Determinism, Randomness Governance & Reproducibility

- Nguồn: đoạn mới "Não Soccer (1)" https://chatgpt.com/c/6af00827-c178-83ec-90fe-2b44df4bdde7, trả lời ChatGPT duy nhất sau tin nhắn người dùng "tiếp tục không dừng lại" (09:49 AM ngày 13/11/2026, gửi theo lệnh trực tiếp của Danny "Tiếp tục" 09:48). Trích bằng browser 2026-11-13 10:26 +07.
- **TRẠNG THÁI: HOÀN TẤT.** Toàn bộ EP62 đã trích hết: §62.1–§62.8, ngay trước tiêu đề EP63. Khối code TypeScript duy nhất (RandomStreamDescriptor) hiển thị đầy đủ trong chế độ đọc, không có chỗ nào bị cắt.
- **TRẠNG THÁI KIẾN THỨC: PROVISIONAL** — giả thuyết chưa đối chiếu/đo kiểm chứng thì không đưa vào engine (theo luật catalog).

---

# EP62 — Simulation Determinism, Randomness Governance & Reproducibility

## 62.1. Mục tiêu

Một engine có randomness không đồng nghĩa với một engine không thể tái lập.

EP62 chuẩn hóa:

- Random number generation.
- Random stream ownership.
- Deterministic scheduling.
- Stable ordering.
- State serialization.
- Replay compatibility.
- Cross-version reproducibility.

## 62.2. Randomness Ownership

Không dùng một global random stream cho tất cả module.

Ví dụ, nếu thêm một lần random vào goalkeeper, toàn bộ kết quả random phía sau không được thay đổi theo dây chuyền.

```TypeScript
interface RandomStreamDescriptor {
  streamId: string;

  ownerModule: string;
  ownerEntityId?: string;

  seed: number;
  counter: number;

  algorithmVersion: string;

  purpose:
    | "PHYSICAL_VARIATION"
    | "PERCEPTION_VARIATION"
    | "DECISION_VARIATION"
    | "ANIMATION_VARIATION"
    | "ENVIRONMENT";
}
```

Tách random streams theo module hoặc entity tùy yêu cầu deterministic isolation.

Không sử dụng randomness để thay thế nguyên nhân vật lý hoặc chiến thuật.

## 62.3. Deterministic Execution

Các điều kiện:

- Input giống nhau.
- Seed và random stream giống nhau.
- Engine version giống nhau.
- Rule/configuration version giống nhau.
- Event ordering ổn định.
- Agent processing không phụ thuộc race condition.
- Floating-point behavior được quản lý.
- World State commit có quy tắc xác định.

## 62.4. Determinism Levels

| Mức | Phạm vi |
|---|---|
| DL1 | Same-run deterministic |
| DL2 | Same-machine replay |
| DL3 | Same-version cross-session replay |
| DL4 | Cross-platform deterministic replay |
| DL5 | Historical version reconstruction |

Không tuyên bố đạt DL4 hoặc DL5 nếu chưa có test thực tế.

## 62.5. Replay Compatibility

Replay manifest phải lưu:

- Engine version.
- Simulation schema version.
- Random algorithm version.
- Seed.
- Random stream states.
- Ruleset.
- Tactical configurations.
- Player profiles.
- Initial World State.
- External inputs.
- Event ordering metadata.

Nếu schema thay đổi, phải có migration hoặc historical runtime tương ứng. Không đọc replay cũ bằng cấu trúc mới rồi giả định kết quả tương đương.

## 62.6. Failure Modes

| ID | Lỗi |
|---|---|
| DE-F01 | Global random stream coupling |
| DE-F02 | Non-deterministic iteration order |
| DE-F03 | Race condition trong intent commit |
| DE-F04 | Uncontrolled floating-point differences |
| DE-F05 | Randomness thay thế cơ chế |
| DE-F06 | Replay thiếu configuration |
| DE-F07 | Engine update phá historical replay |
| DE-F08 | Không lưu random stream state |

## 62.7. Test Matrix

- DE-T01: Same-seed same-version replay.
- DE-T02: Different seed produces permitted variation.
- DE-T03: Adding unrelated module random calls does not alter isolated streams.
- DE-T04: Stable event ordering.
- DE-T05: Stable agent arbitration.
- DE-T06: Replay after process restart.
- DE-T07: Replay after configuration serialization.
- DE-T08: Historical replay compatibility.
- DE-T09: Cross-platform test where supported.
- DE-T10: No regression EP01–EP61.

## 62.8. Acceptance Gates

- G1: Randomness và deterministic contracts được version hóa.
- G2: Same-seed replay tái tạo đúng state và event history.
- G3: Không có nondeterministic behavior chưa được phân loại và chấp nhận.

---

*Tiếp theo trong tin trả lời là EP63 — Match Data Pipeline, Telemetry & Performance Observability.*
