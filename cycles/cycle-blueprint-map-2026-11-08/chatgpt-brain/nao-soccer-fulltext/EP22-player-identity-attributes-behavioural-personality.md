# EP22 — Player Identity, Attributes & Behavioural Personality (TOÀN VĂN)

- Nguồn: đoạn "Não Soccer" https://chatgpt.com/c/6aefccb8-b260-83ec-96b0-a62cc86194b7, trả lời ChatGPT thứ tám (chứa EP19–EP28, bắt đầu sau tin nhắn người dùng "Tiếp"), phần EP22 ngay sau EP21 và trước EP23. Trích bằng browser 2026-11-08 14:50–14:56 +07. Không dùng Ctrl+F.
- Ghi chú: tiêu đề đầy đủ trên trang là "EP22 — Player Identity, Attributes & Behavioural Personality" — KHỚP với danh mục. **1 [...] ở sơ đồ Mermaid mục 2 đã lấy bù hết 21:06 +07 (mã nguồn sơ đồ đã xác minh):** KHÔNG có mũi tên nối trực tiếp giữa 4 nút Perception/Decision/Execution/Physical Capability — Player Attributes nối tới cả 4, mỗi nút nối ra Interaction Outcome, Match Context và Opponent Interaction cũng nối vào Interaction Outcome. File này hiện không còn [...] nào trong nội dung.

---

# EP22 — Player Identity, Attributes & Behavioural Personality

Cầu thủ không chỉ khác nhau về tốc độ, chuyền bóng hoặc sút bóng. Họ phải khác nhau trong cách nhận biết, đánh giá rủi ro, lựa chọn hành động và thực hiện chiến thuật.

## 1. Attribute layers

Tách thành sáu nhóm:

| Layer | Attributes |
|---|---|
| Technical | Passing, first touch, shooting, crossing, dribbling, tackling, heading |
| Physical | Acceleration, pace, stamina, strength, balance, agility, jumping |
| Mental | Decisions, composure, anticipation, concentration, aggression |
| Perceptual | Awareness, scanning, spatial awareness, opponent awareness |
| Tactical | Positioning, teamwork, work rate, role familiarity, tactical familiarity |
| Goalkeeping | Reflexes, handling, positioning, aerial reach, distribution, anticipation |

Đây là taxonomy để tổ chức dữ liệu, không phải danh sách cuối cùng hay bộ chỉ số bắt buộc phải có ngay.

## 2. Attribute influence model

Một attribute không được trực tiếp quyết định outcome.

Ví dụ:

- Passing cao không có nghĩa mọi đường chuyền đều chính xác.
- Anticipation cao không có nghĩa cầu thủ biết trước mọi tình huống.
- Pace cao không có nghĩa luôn chạy nhanh nhất.
- Strength cao không có nghĩa luôn thắng mọi duel.
- Decisions cao không có nghĩa luôn chọn phương án tối ưu.

Attribute tác động vào từng khâu:

[Sơ đồ Mermaid — mã nguồn đã xác minh (21:06 +07): flowchart LR; A[Player Attributes] --> B[Perception Quality]; A --> C[Decision Quality]; A --> D[Execution Quality]; A --> E[Physical Capability]; B --> F[Interaction Outcome]; C --> F; D --> F; E --> F; G[Match Context] --> F; H[Opponent Interaction] --> F. KHÔNG có mũi tên nối trực tiếp giữa 4 nút Perception/Decision/Execution/Physical Capability với nhau — mỗi nút chỉ nhận từ Player Attributes và nối ra Interaction Outcome.]

## 3. Behavioural profile

```TypeScript
interface PlayerBehaviourProfile {
  playerId: string;

  tendencies: {
    riskTaking: number;
    directness: number;
    creativity: number;
    positionalDiscipline: number;
    pressingAggression: number;
    dribblingFrequency: number;
    supportResponsiveness: number;
    movementVariation: number;
  };

  decisionStyle: {
    preferredActions: string[];
    avoidedActions: string[];
    riskPreference: string;
    pressureResponse: string;
  };

  roleFamiliarity: Record<string, number>;
  tacticalFamiliarity: Record<string, number>;

  physicalReadiness: number;
  currentFatigue: number;
}
```

Các giá trị tendency phải được điều chỉnh bằng dữ liệu và test. Không để `personality` trở thành một lớp random khiến cầu thủ cư xử bất thường.

## 4. Player individuality tests

- Hai winger cùng role nhưng khác dribbling tendency.
- Hai CM cùng attributes nhưng khác risk preference.
- Hai CB cùng pace nhưng khác anticipation.
- Hai ST cùng finishing nhưng khác movement profile.
- Cầu thủ có tactical familiarity thấp thực hiện role mới.
- Cầu thủ có composure thấp khi chịu pressing.
- Cầu thủ có stamina thấp khi repeated sprint.
- Cầu thủ có awareness cao nhưng bị occlusion.
- Cầu thủ có quyết định tốt nhưng execution technique thấp.

Mục tiêu là tạo ra khác biệt có nguyên nhân, không phải tạo ra những animation ngẫu nhiên khác nhau.
