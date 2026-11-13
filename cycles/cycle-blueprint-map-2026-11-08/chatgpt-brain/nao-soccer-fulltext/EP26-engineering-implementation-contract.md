# EP26 — Engineering Implementation Contract (TOÀN VĂN)

- Nguồn: đoạn "Não Soccer" https://chatgpt.com/c/6aefccb8-b260-83ec-96b0-a62cc86194b7, trả lời ChatGPT chứa EP19–EP28 (bắt đầu sau tin nhắn người dùng "Tiếp"), phần EP26 ngay sau EP25 và trước EP27. Trích bằng browser 2026-11-08 15:16–15:21 +07. Không dùng Ctrl+F.
- Ghi chú: tiêu đề đầy đủ trên trang là "EP26 — Engineering Implementation Contract" — KHỚP với danh mục. Các khối mã trong khung xem văn bản toàn đoạn bị nối thành một dòng dài nên hiển thị bị cắt ngắn, nhưng đã kiểm tra trực tiếp bằng cách cuộn từng khối mã trên giao diện và đọc đủ toàn bộ nội dung, không còn chỗ nào phải đánh [...].

---

# EP26 — Engineering Implementation Contract

EP26 chuyển toàn bộ đặc tả thành hợp đồng triển khai cho các agent kỹ thuật.

## 1. Mỗi module phải có 7 deliverables

1. Module specification.
2. Input/output schema.
3. State ownership declaration.
4. Dependency declaration.
5. Unit tests.
6. Integration tests.
7. Evidence and regression report.

Không chấp nhận một module chỉ có file code và một dòng mô tả.

## 2. Module contract template

```TypeScript
interface ModuleContract {
  moduleId: string;
  moduleName: string;
  version: string;

  responsibility: string[];
  nonResponsibilities: string[];

  ownerAgent: string;

  inputs: string[];
  outputs: string[];

  readsState: string[];
  writesState: string[];

  dependencies: string[];
  consumers: string[];

  eventsConsumed: string[];
  eventsProduced: string[];

  invariants: string[];
  failureModes: string[];

  unitTests: string[];
  integrationTests: string[];
  regressionTests: string[];

  evidenceRequirements: string[];
}
```

`writesState` phải được khai báo rõ. Các module tạo intent không được khai báo quyền ghi trực tiếp vào committed player/ball state.

## 3. Agent responsibility matrix

| Agent | Owns | Cannot own |
|---|---|---|
| Architect | System contracts, architecture, gates | Directly bypassing module ownership |
| BA | Requirements, scenarios, acceptance criteria | Physics implementation |
| Data Engineer | Schemas, data integrity, analytics pipelines | Tactical behaviour decisions |
| Backend Agent | Simulation modules, state processing | UI-only responsibilities |
| Frontend Agent | Viewer, controls, visual analytics | Simulation truth |
| QC Agent | Test harness, assertions, regression | Changing expected result to hide failure |
| Security Agent | Trust boundaries, input validation, data security | Unapproved gameplay logic |
| Platform Agent | Runtime, performance, deployment | Altering gameplay semantics without approval |

## 4. Implementation round protocol

Mỗi module:

```
SPEC
↓
CONTRACT REVIEW
↓
IMPLEMENTATION
↓
UNIT TEST
↓
INTEGRATION TEST
↓
INTERACTION TEST
↓
REGRESSION TEST
↓
EVIDENCE REVIEW
↓
ACCEPT / BLOCK
```

Nếu lỗi ở integration test, không được đánh dấu hoàn thành chỉ vì unit test đã pass.

## 5. Audit record

```TypeScript
interface ModuleAudit {
  moduleId: string;
  auditRound: number;

  findings: Array<{
    findingId: string;
    severity: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
    category: string;
    description: string;
    evidenceIds: string[];
    ownerAgent: string;
  }>;

  fixReportId?: string;
  regressionReportId?: string;

  status:
    | "OPEN"
    | "FIXED_PENDING_VERIFICATION"
    | "VERIFIED"
    | "REJECTED";
}
```

Giữ nguyên lịch sử `audit_n → fixReport_n → audit_n+1`. Không ghi đè báo cáo cũ, không tự chuyển `FIXED_PENDING_VERIFICATION` thành `VERIFIED`.
