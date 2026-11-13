# EP23 — Opponent Behaviour & Tactical Personality (TOÀN VĂN)

- Nguồn: đoạn "Não Soccer" https://chatgpt.com/c/6aefccb8-b260-83ec-96b0-a62cc86194b7, trả lời ChatGPT thứ tám (chứa EP19–EP28, bắt đầu sau tin nhắn người dùng "Tiếp"), phần EP23 ngay sau EP22 và trước EP24. Trích bằng browser 2026-11-08 14:57–14:59 +07. Không dùng Ctrl+F.
- Ghi chú: tiêu đề đầy đủ trên trang là "EP23 — Opponent Behaviour & Tactical Personality" — KHỚP với danh mục. Khung mã TypeScript và một số câu dài bị cây truy cập của trang cắt ngắn trong khung xem văn bản, nhưng đã đối chiếu trực tiếp bằng ảnh chụp màn hình khi cuộn tới từng đoạn, không còn chỗ nào phải đánh [...].

---

EP23 — Opponent Behaviour & Tactical Personality

Hai đội không nên phản ứng giống nhau khi gặp cùng một tình huống. Đối thủ phải có tactical identity và behavioural tendencies riêng.

## 1. Team behaviour profile

```TypeScript
interface TeamBehaviourProfile {
  teamId: string;
  attackingIdentity: {
    buildUpStyle: string;
    progressionStyle: string;
    widthPreference: number;
    directness: number;
    combinationPreference: number;
    crossingPreference: number;
    counterAttackPreference: number;
  };
  defensiveIdentity: {
    blockPreference: string;
    pressingPreference: string;
    pressingTriggerSensitivity: number;
    markingApproach: string;
    defensiveLinePreference: number;
    compactnessPreference: number;
  };
  adaptationProfile: {
    adaptationSpeed: number;
    riskTolerance: number;
    tacticalFlexibility: number;
    opponentObservationQuality: number;
  };
}
```

## 2. Tactical identity examples

| Identity | Attacking behaviour | Defensive behaviour |
|---|---|---|
| Possession-oriented | Short build-up, support triangles, positional rotation | Counterpress, compact rest defence |
| Direct attacking | Early progression, forward passes, aerial target | Mid-block, protect central space |
| Wide attacking | Overlap, underlap, cross, cutback | Wide recovery |
| Counterattacking | Exploit transition, fast runners | Compact block, selective press |
| High pressing | Short build-up disruption, forward support | Coordinated pressing traps |
| Low block | Patient circulation, overload, pocket occupation | Deep compact block |

Đây là các profile khởi điểm, không phải các formation cố định.

## 3. Adaptation must be evidence-driven

Opponent manager phải phân biệt:

- Một event đơn lẻ.
- Một pattern lặp lại.
- Một điểm yếu có thể khai thác.
- Một pattern đã bị đối thủ điều chỉnh để đánh lừa.

Ví dụ: Team A liên tục chuyển bóng sang cánh phải. Team B không được ngay lập tức kết luận đây là điểm yếu duy nhất của Team A. Cần đánh giá tần suất, hiệu quả, tình huống và mức độ ổn định của pattern.

## 4. Test matrix

- OP-T01: Hai đội cùng formation nhưng khác tactical identity.
- OP-T02: Đội possession gặp high press.
- OP-T03: Đội direct play gặp low block.
- OP-T04: Đội wide attack gặp defensive overload.
- OP-T05: Opponent thay đổi block sau nhiều lần bị khai thác.
- OP-T06: Opponent nhận diện pressing trap.
- OP-T07: Opponent giả tạo pattern để đánh lừa adaptation.
- OP-T08: Opponent thay đổi risk theo tỷ số.
- OP-T09: Opponent không thích nghi khi confidence thấp.
- OP-T10: Tactical memory qua nhiều tình huống cùng trận.
