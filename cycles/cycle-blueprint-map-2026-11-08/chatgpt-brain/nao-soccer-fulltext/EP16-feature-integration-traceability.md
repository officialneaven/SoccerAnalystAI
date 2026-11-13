# EP16 — Feature Integration & Traceability (TOÀN VĂN)

- Nguồn: đoạn "Não Soccer" https://chatgpt.com/c/6aefccb8-b260-83ec-96b0-a62cc86194b7, trả lời ChatGPT thứ bảy (chứa EP02–EP18), phần EP16 ngay sau EP15 và trước EP17. Trích bằng browser 2026-11-08 14:15–14:19 +07. Không dùng Ctrl+F.
- Ghi chú: tiêu đề đầy đủ trên trang là "EP16 — Feature Integration & Traceability" — KHỚP với danh mục. Hai chỗ khung xem văn bản tự động cắt ngắn (khối mã TypeScript ở mục 2 và câu cuối ở mục 3) đã được đọc đầy đủ bằng cách cuộn đưa vào khung hình và đối chiếu trực tiếp trên trang, không còn chỗ nào phải đánh [...].

---

# EP16 — Feature Integration & Traceability

Đây là phần giúp tránh tình trạng có hàng trăm module nhưng thực tế chúng không kết nối.

## 1. Mỗi feature phải có một integration contract

Ví dụ A23 Intelligent Half-space Runs không được chỉ có code tạo đường chạy. Nó phải có:

| Contract | Yêu cầu |
|---|---|
| Input | World state, perception, role, space, opponent pressure |
| Output | MovementIntent |
| Dependencies | P, M, OB, SP, TS |
| Conflict | Lane conflict, duplicate run, role conflict |
| Resolver | Unified Interaction Resolver |
| Events | Space opened, defender displaced, run blocked |
| Tests | EP02, EP04, EP05 |
| Evidence | InteractionTrace + replay + spatial timeline |

## 2. Feature registry

```TypeScript
interface EngineFeature {
  featureId: string;
  name: string;
  category: string;

  status:
    | "PROPOSED"
    | "SPECIFIED"
    | "IMPLEMENTED"
    | "INTEGRATED"
    | "TESTED"
    | "ACCEPTED"
    | "BLOCKED";
  owners: string[];
  dependencies: string[];
  conflicts: string[];

  inputContracts: string[];
  outputContracts: string[];

  scenarioCoverage: string[];
  testIds: string[];
  evidenceIds: string[];

  versionIntroduced: string;
  regressionBaseline: string;
}
```

ACCEPTED chỉ được phép khi đã có bằng chứng kiểm thử và không còn blocker theo gate tương ứng.

IMPLEMENTED không đồng nghĩa INTEGRATED, và INTEGRATED không đồng nghĩa TESTED.

## 3. Module ownership

| Module family | Responsibility |
|---|---|
| World State | Committed state, identity, state version |
| Perception | Thông tin cầu thủ nhận biết |
| Movement | Movement intent và physical continuity |
| Off-ball | Support, runs, marking, positioning |
| On-ball | Ball actions và execution intent |
| Space | Space/lane evaluation |
| Duel | Multi-player contest |
| Tactical State | Team/role/instruction state |
| Opponent Manager | Quan sát và thích nghi |
| Resolver | Validation, arbitration, interaction resolution |
| Physics | Movement, ball flight, contact |
| Rules | Laws of the game |
| Reaction Engine | Event-driven response |
| Match Intelligence | Statistics, maps, traces, tactical analytics |

Một module có thể sử dụng dữ liệu từ module khác, nhưng không được tự chiếm quyền sở hữu trách nhiệm của module khác.
