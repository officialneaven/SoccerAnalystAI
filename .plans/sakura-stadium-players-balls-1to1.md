# PLAN SUBSYSTEM STADIUM + PLAYERS + BALLS — TI LỆ 1:1 + PHYSICS MATCH ENGINE

**File plan:** `E:\.plans\sakura-stadium-players-balls-1to1.md`  
**Dự án:** Sakura Brick — Football Manager 11v11 clone  
**Mục tiêu subsystem:** Xây dựng sân, cầu thủ, bóng, mọi vật trên sân với tỉ lệ 1:1 thực tế, khớp vật lý với match engine (fixed timestep 30 Hz, ball drag/Magnus/curl, player steering + acceleration caps).  
**Quan trọng:** Không chỉnh sửa nhiềuスタジアム — dùng nguyên file `.glb` có sẵn.  
**Trạng thái:** Chưa viết code — đây là plan kỹ thuật chi tiết (atomic) cho agent triển khai.

---

## 0. NGUYÊN TẮC CẤT TRÚC

| Nguyên tắc | Nội dung |
|---|---|
| **Tỉ lệ 1:1 thực tế** | Mọi chiều dài, khối lượng, tốc độ, lực đều đúng đơn vị mét (m), kg, m/s, m/s², Newtons. Không scale arbitrary. |
| **Không chỉnh sửa nhiều stadium** | Dùng nguyên `modern_stadium.glb` / `hoa_xuan_stadium.glb` có sẵn. Chỉ căn chỉnh transform (position, scale, rotation) để pitch khớp 105×68 hoặc 110×68m. |
| **Khớp vật lý match engine** | Sim core (pure TS, 30 Hz) làSSOT về vịrix/tốc độ. Renderer (Three.js, 60 FPS) chỉ nội suy và hiển thị. Ball physics (drag, curl, Magnus, bounce) và player movement (steering, accel cap, turn rate) phải giống hệt sim. |
| **Animated models + shadows + glow** | Cầu thủ dùng animated `.glb` (không plain color), có IK chân xuống sân, shadow ellipse dưới chân, glow outline khi được chọn/bất bóng. Bóng có trail + glow khi bay xa. |
| **Fade mọi UI overlay** | Mọi bật/tắt panel, overlay, vẽ tactic dùng fade ease-in-out (Framer Motion). Không bật tắt instantly. |

---

## 1. KÍCH THƯỚC 1:1 (FIBA / FIFA STANDARD)

### 1.1 Sân bóng (Pitch)

| Thông số | Giá trị (m) | Ghi chú |
|---|---|---|
| Chiều dài | 105.0 (hoặc 110.0 theo spec) | FIFA standard 105m; spec nêu 110m — cần chốt 1 giá trị |
| Chiều rộng | 68.0 | FIFA standard |
| Vòng giữa | bán kính 9.15 | |
| Điểm punish | 11.0 từgoal line | |
| Vùng cấm (penalty area) | 40.32 × 16.5 | |
| Vùng môn (6-yard box) | 18.32 × 5.5 | |
| Cung góc | bán kính 1.0 | |
| Cột giao ngang | cao 2.44, rộng 7.32 | Goal size |
| Độ cao sân so với mặt nước | 0.0 (mặt phẳng) | |

**Quyết định:** Dùng 105 × 68m (FIFA standard) làm mặc định. Nếu spec bắt buộc 110m, thay đổi 1 giá trị trong config.

### 1.2 Bóng bóng (Football)

| Thông số | Giá trị | Ghi chú |
|---|---|---|
| Đường kính | 0.22 m | Chuẩn FIFA (chu vi 68–70 cm) |
| Bán kính | 0.11 m | |
| Khối lượng | 0.43 kg | Chuẩn FIFA |
| Chất liệu | Da / composite | Không ảnh hưởng sim, chỉ dùng cho material |

### 1.3 Cầu thủ (Player)

| Thông số | Giá trị | Ghi chú |
|---|---|---|
| Chiều cao | 1.70 – 1.90 m | Theo vị trí (GK cao hơn) |
| Chiều rộng người | 0.30 m | Collision capsule width |
| Chiều cao người | 1.80 m | Collision capsule height |
| Bán kính chạm bóng | 1.5 m | `player.reach_ball_radius` |
| Bán kính đá bóng | 0.3 m | `player.kick_radius` |
| Tốc độ tối đa | 10.5 m/s | ~37.8 km/h |
| Gia tốc tối đa | 8.5 m/s² | |
| Giam tốc tối đa | 6.0 m/s² | |
| Tốc độ quay tối đa | 720 °/s | `turn_rate_max` |

---

## 2. TÀI SẢN CÓ SẢN (KHÔNG ĐƯỢC THAY ĐỔI NHIỀU)

| Asset | Đường dẫn | Loại | Mục đích trong subsystem |
|---|---|---|---|
| Stadium chính | `E:\Work Hold\Football\Source\Stadium\modern_stadium.glb` | `.glb` | Mô hình sân chính, load nguyên bản, chỉ căn transform |
| Stadium phụ | `E:\Work Hold\Football\Source\Stadium\hoa_xuan_stadium.glb` | `.glb` | Sân alternate, dùng nếu muốn |
| Texture bundle | `E:\Work Hold\Football\Source\Stadium\Texture.rar` | `.rar` | Extract, áp dụng texture cho pitch + stadium |
| Stadium blend | `E:\Work Hold\Football\Source\Stadium\Stad+de+tangerBlend.rar` | `.rar` | Extract nếu có blend file cần thiết |

**Hành động Gate 0 (asset):** Extract 2 file `.rar` vào `assets/textures/`, kiểm tra tên file texture. Không convert hay chỉnh sửa mô hình `.glb` ngoài transform.

---

## 3. KIẾN TRÚC SUBSYSTEM

```
┌──────────────────────────────────────────────────────────────┐
│  RENDERER (Three.js r16x, 60 FPS)                            │
│  - Stadium .glb (nguyên bản, chỉ transform)                  │
│  - Pitch plane 105×68m với vạch trắng                        │
│  - 22 PlayerModel (animated .glb) + 2 GK                     │
│  - BallModel (ico-sphere hoặc .glb, trail + glow)            │
│  - Shadow ellipse (dưới chân + dưới bóng)                    │
│  - Bloom postprocessing (glow outer)                         │
│  - Camera: tactical (góc xa mặc định), broadcast, follow     │
└──────────────────────────────────────────────────────────────┘
                          ▲
                          │ nội suy 30Hz → 60FPS
                          │
┌──────────────────────────────────────────────────────────────┐
│  SIMULATION CORE (Pure TS, fixed timestep 30 Hz)             │
│  - BallState (pos, vel, spin) + BallPhysics (drag, Magnus,   │
│    curl, bounce restitution 0.75)                            │
│  - PlayerState (pos, vel, heading, stamina) + PlayerPhysics  │
│    (steering, accel cap 8.5, speed cap 10.5, turn cap 720°)  │
│  - IK foot grounding (raycast xuống sân)                     │
└──────────────────────────────────────────────────────────────┘
                          ▲
                          │ SSOT (Zustand store)
                          │
┌──────────────────────────────────────────────────────────────┐
│  SSOT STORE                                                  │
│  - match_state (positions, velocities, ball)                 │
│  - team_state (pressing/attacking/...)                       │
│  - tactics_config (formation, role, instructions)            │
└──────────────────────────────────────────────────────────────┘
```

---

## 4. CHI TIẾT VI MÔ THEO COMPONENT

### 4.1 Stadium Loader (không chỉnh mô hình)

**4.1.1 Load `.glb`**
```ts
// Pseudo-code, không viết thực tế trong plan này
const stadium = await loader.loadAsync('/assets/models/stadium/modern_stadium.glb');
// Chỉ căn transform:
// - position: (0, 0, 0)
// - scale: 1.0 (không scale arbitrary)
// - rotation: 0 (không xoay)
// Nếu model pitch lớn hơn 105×68m, chỉ điều chỉnh camera/pitch plane,
// KHÔNG scale mô hình stadium xuống nhỏ (phá tỉ lệ 1:1)
```

**4.1.2 Texture**
- Extract `Texture.rar` → `assets/textures/`
- Áp dụng texture pitch (cỏ), vạch trắng, goal net, khán giả nền
- Nếu `.rar` chứa texture cho stadium, áp dụng nguyên bản

**4.1.3 Pitch overlay (vạch trên sân)**
- Tạo `PlaneGeometry(105, 68)` ở y = 0.02 (trên sân nhẹn để z-fighting ít)
- `MeshBasicMaterial` màu trắng, opacity 1, không transparent
- Vạch: đường biên, vòng giữa, vùng cấm, vùng môn, điểm punish, cung góc, đường rút lui 9.15m
- Shadow: `receiveShadow = true` trên pitch plane

### 4.2 Ball Model + Physics

**4.2.1 Ball Model (Three.js)**
- Hình dạng: `IcosphereGeometry(0.11, 24)` hoặc load `.glb` nếu có model bóng chuẩn
- Vật liệu: `MeshStandardMaterial`, màu `#ffffff`, roughness 0.1, metalness 0.2
- Shadow: ellipse shadow dưới bóng (`Ellipse` hoặc `ShadowComponent`), opacity 0.4, scale theo độ cao
- Glow: `BloomPass` (postprocessing) khi bóng bay (y > 0.5m)
- Trail: `RibbonTrail` (từ repo `soccer`) khi đá mạnh hoặc bay xa (>15m)

**4.2.2 Ball Physics (Sim Core, 30 Hz, port từ `soccer` C++ + `ball3d` Python)**

Thuật toán mỗi tick (dt = 1/30s):

```
1. Áp dụng trọng lực: accel += (0, -9.81, 0) * dt
2. Áp dụng drag bậc hai:
   F_drag = -0.5 * rho * Cd * A * |v|^2 * normalize(v)
   rho = 1.225 (mật độ không khí), Cd = 0.25, A = π * r^2
3. Áp dụng lực Magnus (từ spin):
   F_magnus = S * (omega × v)
   S = hệ số từ ball3d angular_velocity model (kl cho lift, ks cho side)
4. Áp dụng curl (từ soccer Ball.cpp curlFactor_):
   curlDir = horizontalSpin × linearVelocity
   F_curl = curlFactor * curlDir * |v| * dt
5. Tích hợp vận tốc: v += accel * dt; pos += v * dt
6. Va chạm mặt sân (y < radius):
   - y = radius
   - v.y *= -restitution (0.75)
   - v.x, v.z *= 0.9 (ma sát mặt sân)
   - Nếu |v| < 0.1 m/s → dừng bóng (v = 0)
7. Ma sát không khí trên spin: spin *= 0.98 mỗi tick
```

**4.2.3 Trajectory Estimator (cho AI quyết định passar/shooting)**
- `estimateTrajectory(startPos, startVel, spin, steps)` → mảng vị trí bóng dự báo
- Dùng cho: pass scoring, shoot scoring, intercept decision

### 4.3 Player Model + Physics

**4.3.1 Player Model (Animated `.glb`)**
- Mô hình: animated `.glb` (kích thước chuẩn 1.7–1.9m), không plain color
- Material: `MeshStandardMaterial` với roughness/metalness map
- Animation states: IDLE, WALK, RUN, SPRINT, KICK, TACKLE, JUMP, CELEBRATE
- AnimationMixer: crossfade 0.2s giữa trạng thái
- IK foot grounding: raycast từ chân xuống sân, điều chỉnh vị trí chân (từ `soccer` FootToGround)
- Head billboard: tên cầu thủ, số áo, role indicator (từ `soccer` BillboardSet)
- Shadow: ellipse shadow dưới chân, opacity 0.4
- Glow outline: `OutlinePass` khi cầu thủ được chọn hoặc đang bóng
- LOD: LOD0 (<30m), LOD1 (30–60m), LOD2 (>60m)

**4.3.2 Player Physics (Sim Core, 30 Hz, port từ `soccer` Player.cpp)**

State mỗi cầu thủ:
```
pos (Vec2), vel (Vec2), heading (angle), stamina, fatigue,
role, fieldPosition, hasBall, moveTarget (Vec2), kickTarget (Vec2)
```

Cập nhật mỗi tick:
1. **Steering behavior:** seek moveTarget, tránh đối thủ, duy trì hình thái
2. **Giới hạn gia tốc:** accel_max 8.5 m/s², decel_max 6.0 m/s²
3. **Giới hạn tốc độ:** speed_max 10.5 m/s
4. **Giới hạn tốc độ quay:** turn_rate_max 720°/s
5. **Dribble:** bóng đi theo cầu thủ khi trong reach radius (1.5m)
6. **Đá bóng:** bóng velocity = kickDirection * kickForce (15–28 m/s)
7. **IK chân:** raycast xuống sân, căn chỉnh chân đối diện bề mặt

### 4.4 IK Foot Grounding (từ `soccer` FootToGround)

```
Voi mỗi chân (leftFoot, rightFoot):
1. Raycast từ vị trí chân + (0, 1, 0) xuống hướng (0, -1, 0), độ dài 2m
2. Nếu va chạm sân:
   a. Raycast lần 2 theo normal từ điểm va chạm
   b. footOffset = footWorldY - playerWorldY
   c. effectorTarget = hitPosition + normal * footOffset * 2
   d. Xoay chân theo normal của mặt sân
3. Gọi IKSolver.Solve() để giải 2 xương (2-Bone IK)
```

### 4.5 Camera (mặc định góc xa tactical)

| Preset | Vị trí | Nhìn về | Dùng cho |
|---|---|---|---|
| TACTICAL (mặc định) | (-25, 25, 10) | (52.5, -20, -10) | Xem toàn bộ sân, hình thái đội |
| BROADCAST | (0, 30, -60) | (0, 0, 0) | Truyền hình thể thao |
| FOLLOW_BALL | theo bóng | bóng | Xem chi tiết bóng |
| FOLLOW_PLAYER | theo cầu thủ được chọn | cầu thủ | Xem chi tiết cầu thủ |
| ORBITAL | do người dùng kéo | trung tâm sân | Tự do xem |

- Chuyển preset: nội suy 250ms ease-out, không đổi match state
- OrbitControls: tự do xoay, zoom, pan

---

## 5. SSOT STATE SCHEMA (CHO SUBSYSTEM NÀY)

```typescript
// match_state
{
  ball: { pos: Vec3, vel: Vec3, spin: Vec3, ownerPlayerId: string|null, lastTouchTick: number },
  players: {
    [playerId: string]: {
      pos: Vec2, vel: Vec2, heading: number,
      stamina: number, fatigue: number,
      role: string, fieldPosition: string,
      hasBall: boolean, moveTarget: Vec2|null, kickTarget: Vec2|null
    }
  },
  teams: {
    [teamId: string]: { state: 'PRESSING'|'ATTACKING'|'DEFENDING'|'COUNTER'|'BUILD_UP'|'TRANSITION' }
  }
}

// tactics_config
{
  formation: '4-3-3' | '4-4-2' | '3-5-2' | ...,
  buildUp: 'short' | 'long' | 'mixed',
  width: number,          // 0.05 – 0.95
  tempo: number,          // 0.05 – 0.95
  pressIntensity: number, // 0.05 – 0.95
  defensiveLine: number,  // 0.05 – 0.95
  cover: number,          // 0.05 – 0.95
  transition: 'fast' | 'slow'
}

// drawn_tactics (người dùng vẽ trên sân)
{
  strokes: [{
    id: string,
    type: 'ARROW'|'LINE'|'CIRCLE'|'POLYGON',
    points: Vec2[],
    color: string,      // từ token variables
    width: number,      // 2–4 px
    glow: boolean,
    shadow: boolean,
    timestamp: number
  }]
}
```

---

## 6. ACCEPTANCE CRITERIA (SUBSYSTEM NÀY)

| ID | Tiêu chí |
|---|---|
| S1 | Stadium `.glb` load nguyên bản, không scale arbitrary, pitch khớp 105×68m |
| S2 | Bóng đường kính 0.22m, khối lượng 0.43m, physics đúng drag/Magnus/curl/bounce |
| S3 | Cầu thủ chiều cao 1.70–1.90m, animated model, IK chân xuống sân |
| S4 | Sim chạy fixed timestep 30 Hz, renderer nội suy 60 FPS, không teleport |
| S5 | Player speed ≤ 10.5 m/s, accel ≤ 8.5 m/s², turn ≤ 720°/s |
| S6 | Ball restitution 0.75 khi đỡ sân, dừng khi |v| < 0.1 m/s |
| S7 | Camera tactical góc xa mặc định, chuyển preset không đổi match state |
| S8 | Mọi overlay/panel fade ease-in-out, không bật tắt instantly |
| S9 | Shadow ellipse dưới chân + dưới bóng; glow outer trên bóng khi bay |
| S10 | 60 FPS 1080p, p50/p95/p99 frame time trong ngưỡng chấp nhận |

---

## 7. RỦI RO & GIẢM THIỂU

| Rủi ro | Giải pháp |
|---|---|
| Stadium `.glb` tỉ lệ không khớp 105×68m | Không scale mô hình stadium. Thay vào đó tạo pitch plane riêng 105×68m đặt trên Stadium model, hoặc căn camera cho khớp visual |
| Z-fighting giữa pitch plane và sân trong `.glb` | Đặt pitch plane cao hơn sân 0.02m, hoặc sử dụng `polygonOffset` trong Three.js |
| Cầu thủ chạy qua nhau (không va chạm) | Dùng collision capsule 0.3m, steering tránh đối thủ (repulsion force) |
| Bóng bay bất thường (không đúng vật lý) | Kiểm tra lại hệ số drag, Magnus, curl từ `ball3d` + `soccer` |
| Renderer FPS ảnh hưởng sim | Sim core chạy riêng (Web Worker hoặc requestAnimationFrame tách biệt), renderer chỉ đọc SSOT |
| UI bật tắt đột ngột | Bắt buộc dùng Framer Motion `AnimatePresence` + `fade` variant |

---

## 8. BƯỚC TIẾP THEO (CHO AGENT TRIỂN KHAI)

1. **Gate 0 (asset + config):**
   - Extract `Texture.rar` và `Stad+de+tangerBlend.rar` vào `assets/textures/`
   - Kiểm tra `modern_stadium.glb` / `hoa_xuan_stadium.glb` (kích thước mô hình, tên node)
   - Tạo `config/physics.json` với hệ số từ mục 4.2.2 & 4.3.2
   - Tạo `config/tokens.json` với màu, glow, shadow từ plan v2.0

2. **Gate 1 (renderer):**
   - Three.js scene, sân 105×68m, stadium `.glb` (nguyên bản)
   - 22 animated player model + 2 GK + 1 bóng
   - Camera tactical mặc định, OrbitControls
   - Shadow ellipse, bloom postprocessing

3. **Gate 2 (sim core):**
   - Ball physics (drag, Magnus, curl, bounce)
   - Player physics (steering, accel/speed/turn caps, IK foot)
   - Fixed timestep 30 Hz, SSOT store

4. **Gate 3 (integration):**
   - Kết nối sim → renderer (nội suy 30→60 FPS)
   - Event log + timeline seek
   - UI fade everywhere

---

## 9. CRONJOB (30P CHECK LẦN, TƯƠNG TỪ PLAN V2.0)

Nếu gặp "Upstream idle timeout exceeded":
- Text vào VSCode / KiloCode / => Continue
- Set cronjob check 1 lần / 30 phút

```
cron_create:
  cron: "*/30 * * * *"
  prompt: "Kiểm tra trạng thái session và tiếp tục nếu bị idle timeout"
```

---

**Plan này đã chi tiết đến cấp độ vi mô nguyên tử cho subsystem Stadium/Players/Balls. Agent triển khai có thể bắt đầu Gate 0 ngay sau khi plan này được phê duyệt.**
