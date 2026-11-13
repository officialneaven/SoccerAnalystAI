# EP27 — Final Engine Acceptance & Release Readiness (TOÀN VĂN)

- Nguồn: đoạn "Não Soccer" https://chatgpt.com/c/6aefccb8-b260-83ec-96b0-a62cc86194b7, trả lời ChatGPT chứa EP19–EP28 (bắt đầu sau tin nhắn người dùng "Tiếp"), phần EP27 ngay sau EP26 và trước EP28. Trích bằng browser 2026-11-08 15:21–15:23 +07. Không dùng Ctrl+F.
- Ghi chú: tiêu đề đầy đủ trên trang là "EP27 — Final Engine Acceptance & Release Readiness" — KHỚP với danh mục. **2 [...] đã lấy bù hết 21:06 +07:** (1) interface EngineReleaseManifest đầy đủ (calibrationProfileVersion, ruleSetVersion, scenarioSuiteVersion, benchmarkDatasetVersion, accepted/blockedFeatures, 4 loại reportIds, criticalBlockers, unresolvedRisks, gateStatus G1/G2/G3); (2) câu cuối đầy đủ (beta/experimental, phạm vi tính năng công bố rõ ràng, không gọi là full-quality release). File này hiện không còn [...] nào trong nội dung.

---

# EP27 — Final Engine Acceptance & Release Readiness

Đây là điểm kiểm tra trước khi đưa engine vào sử dụng thực tế.

## 1. Quality dimensions

| Dimension | Required evidence |
|---|---|
| Architecture integrity | Module contracts, dependency audit |
| Functional correctness | Unit/integration/scenario tests |
| Football realism | Calibration reports, reference comparisons |
| Interaction quality | Causal traces, scenario replays |
| Tactical intelligence | EP01–EP08 reports |
| Rules correctness | EP09–EP10 reports |
| Goalkeeper behaviour | EP11 reports |
| Multi-agent correctness | EP12 perturbation tests |
| Naturalness | EP13 calibration |
| Analytics correctness | EP21 metric validation |
| Player individuality | EP22 behavioural tests |
| Opponent intelligence | EP23 adaptation tests |
| Data integrity | EP24 ownership audit |
| Stability | EP25 stress and replay reports |
| Implementation quality | EP26 module audits |
| Performance | Runtime profiling |

## 2. Release blockers

Các lỗi sau không được phép bị che bằng điểm trung bình:

- Possession corruption.
- Invalid ball ownership.
- Player teleportation.
- Unresolved incompatible physical actions.
- Illegal rule outcome.
- Deterministic replay corruption.
- Processing order-dependent outcome.
- Direct state mutation outside transaction.
- Critical event loss.
- Infinite transition or intent loop.
- Match state cannot be reconstructed.
- A critical feature is marked complete without evidence.

## 3. Final release manifest

```TypeScript
interface EngineReleaseManifest {
  releaseId: string;
  engineVersion: string;
  featureRegistryVersion: string;
  calibrationProfileVersion: string;
  ruleSetVersion: string;
  scenarioSuiteVersion: string;
  benchmarkDatasetVersion: string;
  acceptedFeatures: string[];
  blockedFeatures: string[];
  regressionReportIds: string[];
  performanceReportIds: string[];
  realismReportIds: string[];
  criticalBlockers: string[];
  unresolvedRisks: string[];
  gateStatus: {
    G1: "PASS" | "FAIL";
    G2: "PASS" | "FAIL";
    G3: "PASS" | "FAIL";
  };
}
```

Chỉ phát hành khi G1, G2, G3 đều đạt. Nếu một phần chưa đạt, phải phát hành dưới trạng thái beta/experimental với phạm vi tính năng được công bố rõ ràng, không gọi là full-quality release.
