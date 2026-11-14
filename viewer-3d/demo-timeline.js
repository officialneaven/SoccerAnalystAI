import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
import { FBXLoader } from 'three/addons/loaders/FBXLoader.js';

// Demo timeline: moi cau thu chay clip RIENG theo frame cua minh (khong
// phai 1 clip chung cho ca 22 nguoi). File timeline la MAU, khong phai
// tracking that — xem ghi chu tren HUD.
const LITE = new URLSearchParams(location.search).has('lite');
// ?timeline=<file> cho phep mo timeline khac ma khong doi mac dinh.
// Chi cho phep ten file don (khong duong dan, khong ..) de khong fetch
// file tuy y; ten khong hop le thi ve file mau mac dinh.
const TIMELINE_PARAM = new URLSearchParams(location.search).get('timeline');
const TIMELINE_FILE = TIMELINE_PARAM && /^[A-Za-z0-9._-]+\.json$/.test(TIMELINE_PARAM)
  ? TIMELINE_PARAM : 'mu-bou-sample-buildup-10s.json';
const statusEl = document.getElementById('status');
const labelLayer = document.getElementById('labels');

const ACTION_VN = {
  'Idle.fbx': 'Đứng yên',
  'WALK IN PLACE.fbx': 'Đi bộ',
  'RUN IN PLACE.fbx': 'Chạy',
  'Soccer Pass.fbx': 'Chuyền bóng',
  'Dribble.fbx': 'Dẫn bóng',
  'Soccer Tackle.fbx': 'Xoạc bóng (chồm)',
};
const PHASE_VN = { 'build_up': 'Triển khai bóng', 'progression': 'Tiến lên', 'final_third': '1/3 cuối sân' };
// Muc nang luong DEMO theo thu tu cau thu, de ca 4 icon deu xuat hien.
// Icon CHUAN V3 (2026-10-31 09:09, thay ban pin trang 96x48): 60x24,
// 4 nac tach roi, trang het, khong tia set, khong vien ngoai lien.
// Nguong giu nguyen file 67: full 75-100, normal 50-75, tired 25-50, exhausted 0-25.
const DEMO_LEVELS = [95, 65, 40, 15];
function gaugeFile(level){
  if (level >= 75) return './energy-gauge-v3/energy-full-v3.svg';
  if (level >= 50) return './energy-gauge-v3/energy-normal-v3.svg';
  if (level >= 25) return './energy-gauge-v3/energy-tired-v3.svg';
  return './energy-gauge-v3/energy-exhausted-v3.svg';
}
// Ten hien thi kieu FM: ho (khong phai id noi bo "MU_11_Sesko").
// Co name that -> lay ho (giu hat giong "de Ligt"); khong co name
// (tracking/sample) -> giu nguyen id nhu cu, khong bia ten.
function displayName(pd){
  if (pd.name) {
    const parts = pd.name.trim().split(/\s+/);
    if (parts.length === 1) return pd.name;
    const particles = new Set(['de', 'van', 'dos', 'da', 'di', 'le', 'la', 'el', 'al', 'bin', 'ben', 'ter', 'ten', 'den', 'von', 'der']);
    if (parts.length === 2 && particles.has(parts[0].toLowerCase())) return pd.name;
    if (parts.length > 2 && particles.has(parts[1].toLowerCase())) return parts.slice(1).join(' ');
    return parts.slice(1).join(' ');
  }
  return pd.id;
}
// Pha hanh dong (atlas nguyen tu): moi doan hanh dong (Pass/Dribble/Tackle)
// co REACT (1s tiep can truoc doan, chi khi cau thu dang WALK/RUN),
// ACT (chinh doan clip), FINISH (1s hoi phuc sau doan) + ket qua.
// Ket qua suy theo LUAT DEMO cho timeline mau (khong phai luat tran that
// file 54): chuyen = THANH CONG neu mat xich dong doi tiep theo dien ra
// hoac bong toi dung chan dong doi o khung cuoi; dan bong = THANH CONG
// neu chinh cau thu do giu duoc bong roi hanh dong tiep; xoac = THAT
// BAI neu ghi chu event noi khong cuop duoc (BOU_DM o day). Khong co
// event/khong du du lieu = CHUA RO.
const ACTION_CLIPS = new Set(['Soccer Pass.fbx', 'Dribble.fbx', 'Soccer Tackle.fbx']);
const ACT_VERB = { 'Soccer Pass.fbx': 'đang chuyền', 'Dribble.fbx': 'đang dẫn bóng', 'Soccer Tackle.fbx': 'đang xoạc' };
let segments = [];
function buildSegments(){
  segments = [];
  for (const pd of timeline.players){
    let cur = null;
    timeline.frames.forEach((f, fi) => {
      const fp = f.players.find(q => q.id === pd.id);
      if (fp && ACTION_CLIPS.has(fp.anim)){
        if (cur && cur.anim === fp.anim) cur.endIdx = fi;
        else { if (cur) segments.push(cur); cur = { player: pd.id, anim: fp.anim, startIdx: fi, endIdx: fi }; }
      } else { if (cur) { segments.push(cur); cur = null; } }
    });
    if (cur) segments.push(cur);
  }
  for (const s of segments){
    const st = timeline.frames[s.startIdx].t, en = timeline.frames[s.endIdx].t;
    s.event = timeline.events.find(e => e.player === s.player && e.t >= st - 0.6 && e.t <= en + 0.6) || null;
    s.outcome = outcomeFor(s);
  }
}
function outcomeFor(s){
  if (s.anim === 'Soccer Tackle.fbx'){
    if (s.event && /không cướp được|không cướp|thất bại/.test(s.event.note || '')) return 'FAILED';
    return 'UNKNOWN';
  }
  const en = timeline.frames[s.endIdx].t;
  const team = s.player.split('_')[0];
  if (s.endIdx === timeline.frames.length - 1){
    const lf = timeline.frames[timeline.frames.length - 1];
    const mate = lf.ball && lf.players.find(q => q.team === team && Math.hypot(q.x - lf.ball.x, q.z - lf.ball.z) < 1.0);
    if (mate) return 'SUCCESS';
  }
  // Dan bong: THANH CONG neu chinh cau thu do giu duoc bong roi hanh dong
  // tiep sau do (o day LW dan xong roi chuyen o 9.1) — khac chuyen bong
  // (thanh cong = mat xich dong doi tiep theo dien ra).
  if (s.anim === 'Dribble.fbx'){
    const selfLater = timeline.events.some(e => e.t > en + 1e-6 && e.player === s.player)
      || segments.some(o => o.player === s.player && o.startIdx > s.endIdx);
    return selfLater ? 'SUCCESS' : 'UNKNOWN';
  }
  // P14-outcome-guard (deploy-only fix, synced here as prerequisite):
  // L5c timeline has 6 kickoff events with player=null; without the
  // e.player guard this line throws and the whole demo fails to load
  // ("Cannot read properties of null (reading 'startsWith')").
  // Same one-line guard the deploy build applies (P14-outcome-guard).
  const later = timeline.events.some(e => e.t > en + 1e-6 && e.player && e.player !== s.player && e.player.startsWith(team + '_'));
  return later ? 'SUCCESS' : 'UNKNOWN';
}
function phaseInfo(pid, fi){
  for (const s of segments){
    if (s.player !== pid) continue;
    if (fi >= s.startIdx && fi <= s.endIdx) return { phase: 'ACT', seg: s };
    if (fi < s.startIdx && fi >= s.startIdx - 10){
      const fp = timeline.frames[fi].players.find(q => q.id === pid);
      if (fp && (fp.anim === 'WALK IN PLACE.fbx' || fp.anim === 'RUN IN PLACE.fbx')) return { phase: 'REACT', seg: s };
      return { phase: 'REACT_NODATA', seg: s };
    }
    if (fi > s.endIdx && fi <= s.endIdx + 10) return { phase: 'FINISH', seg: s };
  }
  return null;
}

let renderer;
try { renderer = new THREE.WebGLRenderer({ antialias: !LITE }); }
catch (err){ statusEl.textContent = 'Không vẽ 3D được: ' + err.message; throw err; }
renderer.setPixelRatio(LITE ? 1 : Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = false;
renderer.outputColorSpace = THREE.SRGBColorSpace;
document.getElementById('app').appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87a6c4);
scene.fog = new THREE.Fog(0x87a6c4, 220, 520);
const camera = new THREE.PerspectiveCamera(30, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(0, 26, 40);
const controls = new OrbitControls(camera, renderer.domElement);
// P13: camera locked — no free view. OrbitControls kept only as a
// target holder; every input disabled (mouse + touch).
controls.enabled = false;
controls.enableRotate = false;
controls.enableZoom = false;
controls.enablePan = false;
controls.enableDamping = false;
controls.target.set(0, 0, 0);
controls.maxPolarAngle = Math.PI * 0.49;
controls.update();
// P13 views: tv = in-bowl broadcast (0,25,45) FOV 40, target pans with
// the ball (smoothed, clamped) — the camera itself stays fixed, so the
// ends of the pitch would otherwise lose the ball (measured: ball at
// x=55 leaves the desktop frame at target 0). overhead = top-down
// (0,65,0.5) FOV 60, whole pitch, no follow (z=0.5 avoids the lookAt
// degeneracy of an exactly vertical view; FOV 60 covers the 68m width:
// half-height 65*tan(30)=37.5m). closeup = broadcast angle zoomed onto
// the ball (offset (0,10,14), clamped), looks at the ball every frame.
let camView = 'tv';
let camTargetX = 0;
const CAM_FOV = { tv: 40, overhead: 60, closeup: 40 };
function setCamView(v){
  if (!CAM_FOV[v]) return;
  camView = v;
  if (camera.fov !== CAM_FOV[v]){ camera.fov = CAM_FOV[v]; camera.updateProjectionMatrix(); }
  document.querySelectorAll('[data-camview]').forEach(x => x.classList.toggle('active', x.dataset.camview === v));
  applyCamView();
}
function applyCamView(){
  if (!timeline || !ballGroup) return;
  const b = ballGroup.position;
  if (camView === 'tv'){
    camTargetX += (THREE.MathUtils.clamp(b.x, -35, 35) - camTargetX) * 0.08;
    camera.position.set(0, 25, 45);
    controls.target.set(camTargetX, 0, 0);
  } else if (camView === 'overhead'){
    camera.position.set(0, 65, 0.5);
    controls.target.set(0, 0, 0);
  } else {
    camera.position.set(THREE.MathUtils.clamp(b.x, -50, 50), 10, THREE.MathUtils.clamp(b.z + 14, -42, 42));
    controls.target.set(b.x, Math.max(0, b.y), b.z);
  }
}
document.querySelectorAll('[data-camview]').forEach(b => { b.onclick = () => setCamView(b.dataset.camview); });
// SHAPE (2026-11-13): toggle for the line overlay — ON by default.
const shapeToggleBtn = document.getElementById('shapeToggle');
if (shapeToggleBtn) shapeToggleBtn.onclick = () => {
  shapeVisible = !shapeVisible;
  shapeToggleBtn.textContent = shapeVisible ? '🔗 Shape: Bật' : '🔗 Shape: Tắt';
  shapeToggleBtn.classList.toggle('active', shapeVisible);
};
scene.add(new THREE.HemisphereLight(0xffffff, 0x2e7d32, 0.9));
const sun = new THREE.DirectionalLight(0xffffff, 1.6);
sun.position.set(60, 90, 30);
scene.add(sun);

function hexRgb(hex){ return [(hex >> 16) & 255, (hex >> 8) & 255, hex & 255]; }
function makeGlowTexture(hex){
  const c = document.createElement('canvas'); c.width = 128; c.height = 128;
  const g = c.getContext('2d');
  const [r, gg, b] = hexRgb(hex);
  const grad = g.createRadialGradient(64, 64, 4, 64, 64, 64);
  grad.addColorStop(0, `rgba(${r},${gg},${b},0.55)`);
  grad.addColorStop(0.5, `rgba(${r},${gg},${b},0.22)`);
  grad.addColorStop(1, `rgba(${r},${gg},${b},0)`);
  g.fillStyle = grad; g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}
function makeCursor(color){
  const group = new THREE.Group();
  const glowTex = makeGlowTexture(color);
  const triGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  triGlow.scale.set(1.6, 1.6, 1); triGlow.position.y = 2.15;
  const tri = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.45, 4), new THREE.MeshBasicMaterial({ color }));
  tri.rotation.x = Math.PI; tri.position.y = 2.15;
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.72, 32),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.95, side: THREE.DoubleSide, depthWrite: false }));
  ring.rotation.x = -Math.PI / 2; ring.position.y = 0.07;
  group.add(triGlow, tri, ring);
  return group;
}
function tintKit(root, shirt, shorts, socks){
  root.traverse(o => {
    if (!o.isMesh || !o.material) return;
    o.material = o.material.clone();
    const mat = o.material;
    if (mat.name === 'Shirt_Material') { mat.map = null; mat.color.set(shirt); mat.needsUpdate = true; }
    if (mat.name === 'Shorts_Material') { mat.map = null; mat.color.set(shorts); mat.needsUpdate = true; }
    if (mat.name === 'Socks_Material') { mat.map = null; mat.color.set(socks); mat.needsUpdate = true; }
  });
}
// Retarget giong app.js: ten xuong luc chay KHONG co ':' nen map theo ten
// ket thuc bang ten FBX; FBX luu cm nen scale x0.01 khi track position > 5.
function retargetClip(clip, targetRoot){
  let posScale = 1;
  for (const t of clip.tracks){
    if (t.name.endsWith('.position')){
      let mx = 0;
      for (const v of t.values) mx = Math.max(mx, Math.abs(v));
      if (mx > 5) posScale = 0.01;
    }
  }
  const liveBones = new Set();
  if (targetRoot) targetRoot.traverse(o => { if (o.isBone) liveBones.add(o.name); });
  const nameMap = {}; let skipped = 0; const tracks = [];
  for (const t of clip.tracks){
    const dot = t.name.indexOf('.');
    const bone = dot >= 0 ? t.name.slice(0, dot) : t.name;
    const prop = dot >= 0 ? t.name.slice(dot) : '';
    if (!(bone in nameMap)){
      let match = null;
      for (const n of liveBones){ if (n === bone || n.endsWith(bone)) { match = n; break; } }
      nameMap[bone] = match;
    }
    if (!nameMap[bone]){ skipped++; continue; }
    const nt = t.clone();
    nt.name = nameMap[bone] + prop;
    if (prop === '.position' && posScale !== 1){
      for (let i = 0; i < nt.values.length; i++) nt.values[i] *= posScale;
    }
    tracks.push(nt);
  }
  const out = new THREE.AnimationClip(clip.name, clip.duration, tracks);
  out.userData = { posScale, srcTracks: clip.tracks.length, skipped };
  return out;
}

// P12 (2026-11-07, ba feedback "Ko thay ball"; sync tu deploy patch vao
// canonical 2026-11-07): bong 0.16m ~3px o camera truyen hinh — ve lai to
// hon + marker lo lung. Visual aid only, khong doi so lieu/timeline.
// Bong 0.35m, vong trang 1.0-1.25m, glow 3.2m, marker octahedron cyan
// 0.38 o y=2.2 (cao hon dau cau thu; y=1.15 se bi than carrier che khuat
// tu goc truyen hinh). Cyan de khoi lan tam giac do/vang va ao vang Arsenal.
const ballGroup = new THREE.Group();
const ballMesh = new THREE.Mesh(new THREE.SphereGeometry(0.35, 24, 18),
  new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 }));
ballMesh.position.y = 0.35;
const ballRing = new THREE.Mesh(new THREE.RingGeometry(1.0, 1.25, 32),
  new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false }));
ballRing.rotation.x = -Math.PI / 2; ballRing.position.y = 0.06;
const ballGlow = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 3.2),
  new THREE.MeshBasicMaterial({ map: makeGlowTexture(0xffffff), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
ballGlow.rotation.x = -Math.PI / 2; ballGlow.position.y = 0.05;
ballGroup.add(ballMesh, ballRing, ballGlow);
// P12: floating ball marker (visual aid)
const ballMarker = new THREE.Mesh(new THREE.OctahedronGeometry(0.38),
  new THREE.MeshBasicMaterial({ color: 0x00d5ff }));
ballMarker.position.y = 2.2;
ballGroup.add(ballMarker);
scene.add(ballGroup);
// Duong dut do noi bong voi cau thu dang ACT khi bong lech khoi chan
// (>1.5m): de loi du lieu mau thieu dong bo bong-chan LO RA thay vi giau.
// Demo KHONG tu keo bong ve chan cau thu (do la bia duong bong).
const syncGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
const syncLine = new THREE.Line(syncGeo, new THREE.LineDashedMaterial({ color: 0xff4444, dashSize: 0.6, gapSize: 0.4, transparent: true, opacity: 0.95 }));
syncLine.visible = false;
syncLine.frustumCulled = false;
scene.add(syncLine);
const syncNoteEl = document.getElementById('syncnote');
function updateBallSync(){
  if (!timeline || curFrame < 0){ syncLine.visible = false; if (syncNoteEl) syncNoteEl.textContent = ''; return []; }
  const f = timeline.frames[curFrame];
  // Timeline that (vd SoccerTrack): bong co the null khi vi tri khong tin
  // cay (ball status 0). AN bong thay vi ve bong gia hoac crash (f.ball.x
  // tren null se throw va dung vong animate). File mau luon co ball nen
  // nhanh nay khong doi hanh vi mac dinh.
  if (!f.ball){
    syncLine.visible = false;
    if (syncNoteEl) syncNoteEl.textContent = 'Bóng: không có vị trí tin cậy trong dữ liệu (ball status 0) — ẩn bóng thay vì vẽ bóng giả.';
    return [];
  }
  const out = [];
  for (const s of segments){
    if (curFrame < s.startIdx || curFrame > s.endIdx) continue;
    const p = players[s.player];
    if (!p) continue;
    const dd = Math.hypot(p.group.position.x - f.ball.x, p.group.position.z - f.ball.z);
    out.push({ player: s.player, anim: s.anim, distance: +dd.toFixed(2), synced: dd <= 1.5 });
  }
  const bad = out.filter(o => !o.synced);
  if (bad.length){
    const p0 = players[bad[0].player];
    const pos = syncGeo.attributes.position;
    pos.setXYZ(0, f.ball.x, 0.3, f.ball.z);
    pos.setXYZ(1, p0.group.position.x, 0.3, p0.group.position.z);
    pos.needsUpdate = true;
    syncLine.computeLineDistances();
    syncLine.visible = true;
    const isSample = timeline.meta && timeline.meta.kind === 'SAMPLE_ONLY_NOT_REAL_DATA';
    const isSim = timeline.meta && timeline.meta.kind === 'SIMULATED_NOT_REAL_DATA';
    if (syncNoteEl) syncNoteEl.textContent = '⚠ Bóng lệch khỏi chân: ' + bad.map(o => o.player + ' ' + o.distance + 'm').join(', ') + (isSample ? ' — dữ liệu mẫu chưa đồng bộ bóng-chân (xem atlas: cần thêm contact_t + receiver).' : isSim ? ' — mô phỏng: lệch có thể do nội suy 1 giây/khâu nối giữa snapshot, không phải lỗi đồng bộ tracking.' : ' — dữ liệu tracking thật: lệch có thể do lưới GSR thô / ball status, không tự kết luận là lỗi đồng bộ.');
  } else {
    syncLine.visible = false;
    if (syncNoteEl) syncNoteEl.textContent = out.length ? 'Bóng đang ở chân cầu thủ ACT.' : '';
  }
  return out;
}

// SHAPE — line-hold graph overlay (2026-11-13, v1).
// 21 PERMANENT lines only (DESIGN-LINE-HOLD-4231.md §1.2 — the set
// matches the task's 21-list exactly; cross-checked vs the 4-2-1-3
// reference drawing shape-4-2-1-3-Lines.html — its TEXT labels
// enumerate 18 unique pairs (LCB—RCB and ST—RW appear only as SVG
// geometry, not as text), the DESIGN's 21 is used as source of truth.
// NO phase lines, NO mirror lines in v1. NO state colour: the live
// timeline JSON carries no lineHold field (grep: 0 matches), so there
// is nothing to colour by — v1 lines were neutral white ribbons
// (width 0.4 m, y=0.06). V2 (2026-11-14, ba feedback "Line mỏng có
// outer glow hoặc shadows. Theo màu đội bóng ko phải màu trắng"):
// thin core 0.14 m + outer glow halo 0.8 m (linear-gradient texture,
// AdditiveBlending), coloured per team (SHAPE_TEAM_COLOR below).
// Updated every frame from the players' DISPLAYED positions
// (P15-eased), so they follow the interpolation. Slot resolution is by engine position code +
// kickoff geometry for the two DCs, NOT by name; names are only a
// runtime sanity check (console warning on mismatch).
const SHAPE_LINES = [
  ['GK', 'LCB'], ['GK', 'RCB'], ['LB', 'LCB'], ['LCB', 'RCB'], ['RCB', 'RB'],
  ['LB', 'LDM'], ['LCB', 'LDM'], ['RCB', 'RDM'], ['RB', 'RDM'], ['LDM', 'RDM'],
  ['LDM', 'CAM'], ['RDM', 'CAM'], ['LB', 'LW'], ['RB', 'RW'], ['LDM', 'LW'],
  ['RDM', 'RW'], ['CAM', 'LW'], ['CAM', 'ST'], ['CAM', 'RW'], ['LW', 'ST'],
  ['ST', 'RW'],
];
const SHAPE_POS2SLOT = { GK: 'GK', DL: 'LB', DR: 'RB', DM: 'LDM', MC: 'RDM', AML: 'LW', AMC: 'CAM', AMR: 'RW', STC: 'ST' };
// SHAPE v2 colours (2026-11-14): team tokens from the v8.9 standalone
// viewer (:root in tactical-lab-matchviewer-real-v8-9-p1s7.html):
// --team-mu #dc2626 (red), --team-ars #f59e0b (amber = Arsenal away
// yellow, decided in v6 "Arsenal in away yellow"; P12 comment in this
// file also calls the Arsenal shirt "áo vàng"). NOT KITS[team][3] in
// this file: KITS MU=0xd00027, ARS=0xEF0107 — BOTH RED, so lines of the
// two teams would be indistinguishable where they cross mid-pitch
// (exactly what ba criticised in v1: both white, unreadable).
// MU line red #dc2626 is the same family as KITS MU red.
const SHAPE_TEAM_COLOR = { MU: 0xdc2626, ARS: 0xf59e0b };
const SHAPE_CORE_WIDTH = 0.14; // thin core (v1: 0.4 m)
const SHAPE_GLOW_WIDTH = 0.8; // outer-glow halo width
const SHAPE_CORE_Y = 0.075;
const SHAPE_GLOW_Y = 0.055;
function makeLineGlowTexture(hex){
  // Linear gradient across the line width (canvas Y = plane local Y =
  // across the ribbon): transparent at both edges, peak at centre.
  // Symmetric, so canvas flipY does not matter. Reuses the file's
  // makeGlowTexture pattern (ballGlow / cursor triGlow, Additive).
  const c = document.createElement('canvas'); c.width = 64; c.height = 64;
  const g = c.getContext('2d');
  const [r, gg, b] = hexRgb(hex);
  const grad = g.createLinearGradient(0, 0, 0, 64);
  grad.addColorStop(0, `rgba(${r},${gg},${b},0)`);
  grad.addColorStop(0.35, `rgba(${r},${gg},${b},0.30)`);
  grad.addColorStop(0.5, `rgba(${r},${gg},${b},0.45)`);
  grad.addColorStop(0.65, `rgba(${r},${gg},${b},0.30)`);
  grad.addColorStop(1, `rgba(${r},${gg},${b},0)`);
  g.fillStyle = grad; g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}
let shapeSlotByTeam = null; // { MU: { GK: id, LCB: id, ... }, ARS: {...} }
let shapeGroup = null;
let shapeVisible = true;
function buildShapeSlots(){
  shapeSlotByTeam = {};
  const f0 = timeline.frames[0];
  const posAt0 = {};
  for (const fp of f0.players) posAt0[fp.id] = fp;
  for (const team of [...new Set(timeline.players.map(p => p.team))]){
    const members = timeline.players.filter(p => p.team === team);
    const gk = members.find(p => p.position === 'GK');
    const dir = gk && posAt0[gk.id] && posAt0[gk.id].x < 0 ? 1 : -1; // attack direction: GK at -x attacks +x
    const slot = {};
    // Two DCs: LCB is the one on the team's LEFT when facing the
    // attack direction (left = -z when attacking +x, +z when -x).
    const dcs = members.filter(p => p.position === 'DC')
      .sort((a, b) => ((posAt0[a.id] ? posAt0[a.id].z : 0) * dir) - ((posAt0[b.id] ? posAt0[b.id].z : 0) * dir));
    if (dcs[0]) slot.LCB = dcs[0].id;
    if (dcs[1]) slot.RCB = dcs[1].id;
    for (const pd of members){
      const s = SHAPE_POS2SLOT[pd.position];
      if (s) slot[s] = pd.id;
    }
    shapeSlotByTeam[team] = slot;
    const expect = { MU: { LCB: 'de Ligt', RCB: 'Yoro' }, ARS: { LCB: 'Saliba', RCB: 'Gabriel' } }[team];
    if (expect){
      for (const [sl, nm] of Object.entries(expect)){
        const got = timeline.players.find(p => p.id === slot[sl]);
        if (!got || !(got.name || '').includes(nm)) console.warn('[shape] slot mismatch', team, sl, 'got', got && got.name, 'expected', nm);
      }
    }
  }
}
function buildShapeLines(){
  shapeGroup = new THREE.Group();
  shapeGroup.name = 'shapeLines';
  for (const team of Object.keys(shapeSlotByTeam)){
    const color = SHAPE_TEAM_COLOR[team] ?? 0xffffff;
    const coreMat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.95, side: THREE.DoubleSide, depthWrite: false });
    const glowMat = new THREE.MeshBasicMaterial({ map: makeLineGlowTexture(color), transparent: true, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false });
    for (const [a, b] of SHAPE_LINES){
      const core = new THREE.Mesh(new THREE.PlaneGeometry(1, SHAPE_CORE_WIDTH), coreMat);
      core.rotation.order = 'YXZ';
      core.userData = { team, a, b, layer: 'core' };
      core.frustumCulled = false;
      const glow = new THREE.Mesh(new THREE.PlaneGeometry(1, SHAPE_GLOW_WIDTH), glowMat);
      glow.rotation.order = 'YXZ';
      glow.userData = { team, a, b, layer: 'glow' };
      glow.frustumCulled = false;
      shapeGroup.add(core, glow);
    }
  }
  scene.add(shapeGroup);
}
function updateShapeLines(){
  if (!shapeGroup || !timeline) return;
  shapeGroup.visible = shapeVisible;
  if (!shapeVisible) return;
  for (const m of shapeGroup.children){
    const { team, a, b, layer } = m.userData;
    const slot = shapeSlotByTeam[team];
    const pa = slot && players[slot[a]], pb = slot && players[slot[b]];
    if (!pa || !pb){ m.visible = false; continue; }
    const ax = pa.group.position.x, az = pa.group.position.z;
    const bx = pb.group.position.x, bz = pb.group.position.z;
    const dx = bx - ax, dz = bz - az;
    const len = Math.hypot(dx, dz);
    if (len < 0.05){ m.visible = false; continue; }
    m.visible = true;
    m.position.set((ax + bx) / 2, layer === 'core' ? SHAPE_CORE_Y : SHAPE_GLOW_Y, (az + bz) / 2);
    // Plane length is local +x; rotation YXZ: Ry(θ) after Rx(-90°)
    // maps +x to (cosθ, 0, -sinθ), so θ = atan2(-dz, dx).
    m.rotation.x = -Math.PI / 2;
    m.rotation.y = Math.atan2(-dz, dx);
    m.scale.set(len, 1, 1);
  }
}
// Label deconfliction (2026-11-13): second pass ONLY — the positioning
// loop above is untouched. Labels whose boxes overlap are pushed DOWN
// in screen space (cap 150px so they stay near their player); the
// push is recomputed every frame from the current screen positions.
function deconflictLabels(){
  const items = [];
  for (const id in players){
    const p = players[id], el = p.labelEl;
    if (!el || el.style.display === 'none') continue;
    const w = el.offsetWidth, h = el.offsetHeight;
    if (!w || !h) continue;
    const m = /translate\(([-\d.]+)px,\s*([-\d.]+)px\)/.exec(el.style.transform);
    if (!m) continue;
    items.push({ el, cx: parseFloat(m[1]), top: parseFloat(m[2]), w, h });
  }
  items.sort((a, b) => a.top - b.top);
  const placed = [];
  for (const it of items){
    let top = it.top;
    for (const q of placed){
      // SHAPE (2026-11-13 fix): factor 0.9 left up to ~5px of edge overlap
      // undetected (diag [de Ligt, Fernandes] xOverlap 2.1). Full half-width
      // sum + 2px margin so any real touch triggers a push.
      const xOverlap = Math.abs(it.cx - q.cx) < (it.w + q.w) / 2 + 2;
      const yOverlap = top < q.top + q.h + 2 && top + it.h > q.top;
      if (xOverlap && yOverlap) top = q.top + q.h + 2;
    }
    const push = Math.min(top - it.top, 150);
    it.el.style.transform = `translate(${it.cx}px, ${it.top + push}px) translateX(-50%)`;
    placed.push({ cx: it.cx, top: it.top + push, w: it.w, h: it.h });
  }
}

const dracoLoader = new DRACOLoader();
dracoLoader.setDecoderPath('./libs/draco/');
const stadiumLoader = new GLTFLoader();
stadiumLoader.setDRACOLoader(dracoLoader);
const playerLoader = new GLTFLoader();
const fbxLoader = new FBXLoader();

const players = {};   // id -> {group, mixer, labelEls, curAnim, level}
const clipCache = {};
const clipErrors = [];
let timeline = null;
let glbIdle = null;
let playing = true;
let speed = 1;
let curT = 0;
let curFrame = -1;
let scrubbing = false;

const btnPlay = document.getElementById('btnPlay');
const scrub = document.getElementById('scrub');
const tlabel = document.getElementById('tlabel');
const phaselabel = document.getElementById('phaselabel');
const eventlabel = document.getElementById('eventlabel');
btnPlay.onclick = () => { playing = !playing; btnPlay.textContent = playing ? '⏸ Tạm dừng' : '▶ Phát'; };
// SHAPE/banner (2026-11-13): the HUD starts COLLAPSED — only a small
// "MÔ PHỎNG" pill + the toggle button, so it never covers the pitch.
// One click expands to the full banner (title + warning + status +
// detail); one more click collapses it again.
document.getElementById('hudToggle').onclick = (e) => {
  const hud = document.getElementById('hud');
  const d = document.getElementById('hudDetail');
  const collapsed = hud.classList.toggle('collapsed');
  d.style.display = collapsed ? 'none' : 'block';
  e.target.textContent = collapsed ? 'Mở rộng' : 'Thu gọn';
};
document.querySelectorAll('[data-speed]').forEach(b => b.onclick = () => {
  speed = parseFloat(b.dataset.speed);
  document.querySelectorAll('[data-speed]').forEach(x => x.classList.toggle('active', x === b));
});
scrub.addEventListener('pointerdown', () => scrubbing = true);
scrub.addEventListener('pointerup', () => scrubbing = false);
scrub.addEventListener('input', () => { seek(parseFloat(scrub.value) / 100); });

function setAction(p, animFile){
  if (p.curAnim === animFile) return;
  p.curAnim = animFile;
  p.actionEl.textContent = ACTION_VN[animFile] || animFile.replace(/\.fbx$/i, '');
  const clip = clipCache[animFile];
  p.mixer.stopAllAction();
  if (clip){ p.mixer.clipAction(clip).play(); p.errEl.textContent = ''; }
  else {
    if (glbIdle) p.mixer.clipAction(glbIdle).play();
    p.errEl.textContent = '⚠ clip lỗi: ' + animFile;
  }
}
function phaseLabel(pi, fi){
  if (!pi) return { ph: '', oc: '' };
  if (pi.phase === 'REACT') return { ph: 'REACT: tiếp cận', oc: '' };
  if (pi.phase === 'REACT_NODATA') return { ph: 'REACT: không có dữ liệu trong timeline', oc: '' };
  if (pi.phase === 'ACT') return { ph: 'ACT: ' + (ACT_VERB[pi.seg.anim] || 'đang thực hiện'), oc: '' };
  if (pi.phase === 'FINISH'){
    const oc = pi.seg.outcome === 'SUCCESS' ? '✓ THÀNH CÔNG'
      : pi.seg.outcome === 'FAILED' ? '✗ THẤT BẠI' : '? CHƯA RÕ';
    return { ph: 'FINISH: hồi phục', oc };
  }
  return { ph: '', oc: '' };
}
function applyFrame(fi){
  if (!timeline || fi === curFrame) return;
  curFrame = fi;
  const f = timeline.frames[fi];
  for (const fp of f.players){
    const p = players[fp.id];
    if (!p) continue;
    p.group.position.set(fp.x, 0, fp.z);
    // P15: facing is a TARGET now — applyFrameAt rotates the displayed
    // facing toward it at most P15_TURN_DEG_S (no instant snap).
    // First frame snaps (no previous facing to rotate from).
    // facing_deg (body) when present, else heading_deg (travel).
    const tgtY = THREE.MathUtils.degToRad(90 - (fp.facing_deg ?? fp.heading_deg));
    if (p.targetRotY === undefined) p.group.rotation.y = tgtY;
    p.targetRotY = tgtY;
    setAction(p, fp.anim);
  }
  for (const id in players){
    const p = players[id];
    const pi = phaseInfo(id, fi);
    p.curPhase = pi ? pi.phase : null;
    const { ph, oc } = phaseLabel(pi, fi);
    p.phaseEl.textContent = ph;
    p.outcomeEl.textContent = oc;
    p.outcomeEl.style.color = oc.includes('THÀNH CÔNG') ? '#7dff9a' : oc.includes('THẤT BẠI') ? '#ff8a8a' : '#ffd166';
  }
  updateBallSync();
  if (f.ball){ ballGroup.visible = true; ballGroup.position.set(f.ball.x, f.ball.y ?? 0, f.ball.z); }
  else ballGroup.visible = false;
  phaselabel.textContent = PHASE_VN[f.phase] || f.phase;
  let ev = null;
  for (const e of timeline.events){ if (e.t <= f.t + 1e-6) ev = e; else break; }
  eventlabel.textContent = ev ? `Sự kiện ${ev.t.toFixed(1)}s: ${ev.note} (${ev.player} — ${ev.action})` : 'Sự kiện: —';
  tlabel.textContent = `t = ${f.t.toFixed(1)}s / ${timeline.meta.duration_s.toFixed(1)}s`;
  if (!scrubbing) scrub.value = Math.round(f.t * 100);
}
// P2-minimal (synced 2026-11-07, from deploy build script): runtime
// interpolation between adjacent frames — the same math the 10 fps
// exporter used offline. Labels/phases/segments still use the nearest
// frame; only positions/ball are lerped, headings stay nearest-frame
// (no wraparound risk). Frame-rate aware: deploy P2 assumes 1s frames,
// but canonical's default timeline is the 10s sample at 0.1s, so dt is
// read from the timeline — for 1s frames this is exactly deploy's math,
// for 0.1s frames it preserves canonical's old indexing (round(t*10)).
// The P14 paused-scrub block is NOT synced (canonical has no pose
// system: POSE_CLIP/poseOffsetS/restartOneShot don't exist); neither
// are updateScore (no #scorelabel in canonical HTML) nor
// buildGoalButtons (P5, separate patch, no #goals element).
// P15 (easing + turn-rate, display-only — see build script).
const P15_TURN_DEG_S = 360; // PROVISIONAL, see build script comment.
let p15LastT = null;
function p15Hermite(x0, x1, m0, m1, u){
  const u2 = u * u, u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * x0 + (u3 - 2 * u2 + u) * m0 + (-2 * u3 + 3 * u2) * x1 + (u3 - u2) * m1;
}
function applyFrameAt(t){
  if (!timeline) return;
  const dt = (timeline.frames.length > 1 && timeline.frames[1].t > timeline.frames[0].t)
    ? timeline.frames[1].t - timeline.frames[0].t : 1;
  const fi = Math.max(0, Math.min(timeline.frames.length - 1, Math.round(t / dt)));
  applyFrame(fi, t); // tExact is ignored here (no pose system yet); deploy P14 uses it for the slide RIG + one-shot clip times.
  const i0 = Math.max(0, Math.min(timeline.frames.length - 2, Math.floor(t / dt)));
  const frac = Math.max(0, Math.min(1, (t - i0 * dt) / dt));
  if (frac !== 0){
    const f0 = timeline.frames[i0], f1 = timeline.frames[i0 + 1];
    if (f0 && f1){
      const m1 = new Map(f1.players.map((q) => [q.id, q]));
      const mPrev = i0 > 0 ? new Map(timeline.frames[i0 - 1].players.map((q) => [q.id, q])) : null;
      const mNext = i0 + 2 < timeline.frames.length ? new Map(timeline.frames[i0 + 2].players.map((q) => [q.id, q])) : null;
      for (const fp of f0.players){
        const p = players[fp.id]; const q = m1.get(fp.id);
        if (!p || !q) continue;
        const dx = q.x - fp.x, dz = q.z - fp.z;
        const spd = Math.hypot(dx, dz) / dt; // m/s
        // P11 run-bob (synced 2026-11-07 with P15): <=4.5cm, display-only.
        const bob = spd > 0.5 ? Math.abs(Math.sin(t * Math.PI * 2 * Math.min(spd / 1.1, 3.2))) * (spd > 2 ? 0.045 : 0.02) : 0;
        const pp = mPrev ? mPrev.get(fp.id) : null;
        const nn = mNext ? mNext.get(fp.id) : null;
        let ex = fp.x + dx * frac, ez = fp.z + dz * frac;
        const dPrev = pp ? Math.hypot(fp.x - pp.x, fp.z - pp.z) / dt : 0;
        const dNext = nn ? Math.hypot(nn.x - q.x, nn.z - q.z) / dt : 0;
        // P15: Hermite easing (Catmull-Rom central differences, inferred
        // from the snapshots — nothing invented). Endpoint tangents in
        // u-units are (x[i+1]-x[i-1])/2 regardless of dt (dt cancels),
        // so the deploy formulas apply unchanged. Guard: any adjacent
        // displacement over 12 m/s is a teleport/reset — fall back to
        // linear. Ball stays linear on purpose (kicks are not smooth
        // acceleration — a Hermite through a kick would ease the WRONG way).
        if (Math.max(spd, dPrev, dNext) <= 12){
          const m0x = pp ? (q.x - pp.x) / 2 : dx, m1x = nn ? (nn.x - fp.x) / 2 : dx;
          const m0z = pp ? (q.z - pp.z) / 2 : dz, m1z = nn ? (nn.z - fp.z) / 2 : dz;
          ex = p15Hermite(fp.x, q.x, m0x, m1x, frac);
          ez = p15Hermite(fp.z, q.z, m0z, m1z, frac);
        }
        p.group.position.set(ex, bob, ez);
      }
      if (f0.ball && f1.ball) ballGroup.position.set(
        f0.ball.x + (f1.ball.x - f0.ball.x) * frac,
        (f0.ball.y ?? 0) + ((f1.ball.y ?? 0) - (f0.ball.y ?? 0)) * frac,
        f0.ball.z + (f1.ball.z - f0.ball.z) * frac);
    }
  }
  // P15: turn-rate limit — rotate the displayed facing toward
  // targetRotY (set by applyFrame) at most P15_TURN_DEG_S per sim
  // second, shortest arc. dtSim is sim time since the last
  // applyFrameAt call; a jump > 0.5s (seek/scrub) snaps instead of
  // spinning through stale frames.
  {
    const dtSim = p15LastT === null ? Infinity : t - p15LastT;
    p15LastT = t;
    const stepMax = (dtSim === Infinity || dtSim <= 0 || dtSim > 0.5) ? Infinity : P15_TURN_DEG_S * Math.PI / 180 * dtSim;
    const fT = timeline.frames[fi];
    if (fT){
      for (const fp of fT.players){
        const p = players[fp.id];
        if (!p || p.targetRotY === undefined) continue;
        let d = p.targetRotY - p.group.rotation.y;
        d = ((d + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
        p.group.rotation.y += Math.max(-stepMax, Math.min(stepMax, d));
      }
    }
  }
}
function seek(t){
  curT = Math.max(0, Math.min(timeline.meta.duration_s, t));
  applyFrameAt(curT);
}
window.__demo = {
  get ready(){ return !!timeline && curFrame >= 0; },
  errors: clipErrors,
  getT: () => curT,
  seek,
  setPlaying: (v) => { playing = !!v; btnPlay.textContent = playing ? '⏸ Tạm dừng' : '▶ Phát'; },
  getPlayerAnims: () => Object.fromEntries(Object.entries(players).map(([id, p]) => [id, p.curAnim])),
  getSegments: () => segments.map(s => ({ player: s.player, anim: s.anim,
    start: timeline.frames[s.startIdx].t, end: timeline.frames[s.endIdx].t,
    outcome: s.outcome, event: s.event ? s.event.note : null })),
  getPhase: (pid) => { const pi = phaseInfo(pid, curFrame); return pi ? pi.phase + (pi.seg ? ' ' + pi.seg.anim + ' outcome=' + pi.seg.outcome : '') : 'NONE'; },
  getBallSync: () => updateBallSync(),
  // P15: easing/turn-rate probe — renders t exactly (paused or
  // playing) and returns interpolated positions + displayed facing.
  getInterpAt: (t) => {
    applyFrameAt(t);
    const out = { t, players: {}, ball: null };
    for (const id in players){
      const g = players[id].group.position;
      out.players[id] = { x: +g.x.toFixed(3), z: +g.z.toFixed(3), rotYDeg: +THREE.MathUtils.radToDeg(players[id].group.rotation.y).toFixed(1) };
    }
    if (ballGroup) out.ball = { x: +ballGroup.position.x.toFixed(3), y: +ballGroup.position.y.toFixed(3), z: +ballGroup.position.z.toFixed(3) };
    return out;
  },
};
// SHAPE (2026-11-13): probe + toggle API, added AFTER the literal so
// the deploy P14-demo patch anchor above is untouched.
window.__demo.setShapeVisible = (v) => {
  shapeVisible = !!v;
  const b = document.getElementById('shapeToggle');
  if (b){ b.textContent = shapeVisible ? '🔗 Shape: Bật' : '🔗 Shape: Tắt'; b.classList.toggle('active', shapeVisible); }
};
window.__demo.getShapeVisible = () => shapeVisible;
window.__demo.getShapeSlots = () => shapeSlotByTeam;
window.__demo.getShapeLineCount = () => (!shapeVisible || !shapeGroup ? 0 : shapeGroup.children.filter(m => m.visible && m.userData.layer === 'core').length);

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

const clock = new THREE.Clock();
const _v = new THREE.Vector3(), _h = new THREE.Vector3(), _rb = new THREE.Vector3(), _dir = new THREE.Vector3();
// P13 (canonical adaptation A1): deploy needs no init call — its camera
// is already FOV 40 at (0,25,45) from P9. Canonical camera is FOV 30 at
// (0,26,40), so set the initial view to TV here (after all declarations;
// applyCamView() guards on timeline/ballGroup, both null until load).
setCamView('tv');
function animate(){
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  if (playing && timeline){
    curT += dt * speed;
    if (curT > timeline.meta.duration_s) curT = 0;
    applyFrameAt(curT);
  }
  for (const id in players) players[id].mixer.update(playing ? dt * speed : 0);
  applyCamView(); // P13: locked views follow the ball every frame
  controls.update();
  updateShapeLines(); // SHAPE: ribbons follow the displayed (P15-eased) positions
  for (const id in players){
    const p = players[id], el = p.labelEl, obj = p.group;
    _v.set(obj.position.x, 0.2, obj.position.z).project(camera);
    if (_v.z > 1){ el.style.display = 'none'; continue; }
    el.style.display = 'flex';
    // Nhan dang lam dong tac noi len (opacity 1), con lai mo di (0.55)
    // de mat khoi roi vao dung cho khi nhin tu goc toan san.
    el.style.opacity = p.curPhase ? 1 : 0.55;
    const sx = (_v.x * 0.5 + 0.5) * window.innerWidth;
    const sy = (-_v.y * 0.5 + 0.5) * window.innerHeight;
    _h.set(obj.position.x, 1.78, obj.position.z).project(camera);
    const hy = (-_h.y * 0.5 + 0.5) * window.innerHeight;
    const H = Math.abs(sy - hy);
    _dir.set(camera.position.x - obj.position.x, 0, camera.position.z - obj.position.z).normalize();
    _rb.set(obj.position.x + _dir.x * 0.72, 0.2, obj.position.z + _dir.z * 0.72).project(camera);
    const rbY = (-_rb.y * 0.5 + 0.5) * window.innerHeight;
    const fs = Math.max(11, Math.min(22, H * 0.30));
    const gap = Math.max(4, H * 0.12);
    // SHAPE (2026-11-13 fix): hide labels whose rendered centre is off-screen
    // (tv view / portrait overhead leave most players outside the frustum;
    // their labels sat at absurd coords e.g. x=-619, y=3293 and polluted
    // deconfliction + overlap measurement). 60px margin keeps labels that
    // only peek over the edge.
    const ly = Math.max(sy, rbY) + gap;
    if (sx < -60 || sx > window.innerWidth + 60 || ly < -60 || ly > window.innerHeight + 60){ el.style.display = 'none'; continue; }
    el.style.fontSize = fs.toFixed(0) + 'px';
    el.style.transform = `translate(${sx}px, ${ly}px) translateX(-50%)`;
  }
  deconflictLabels(); // SHAPE: push overlapping name labels apart (second pass only)
  renderer.render(scene, camera);
}

(async () => {
  try {
    statusEl.textContent = 'Đang tải sân + cầu thủ + timeline…';
    const [stadium, player, tl] = await Promise.all([
      stadiumLoader.loadAsync('./models/stadium.glb'),
      playerLoader.loadAsync('./models/player.glb'),
      fetch('./timelines/' + TIMELINE_FILE).then(r => r.json()),
    ]);
    timeline = tl;
    // Timeline that (khong phai sample): doi canh bao HUD cho dung thay vi
    // de canh bao "khong phai tracking that" (sai). File mau giu nguyen.
    // Scrub scale theo duration that (file mau 10s -> max 1000 nhu cu).
    scrub.max = Math.round(timeline.meta.duration_s * 100);
    if (tl.meta && tl.meta.title){
      const h1 = document.querySelector('#hud h1');
      if (h1) h1.textContent = tl.meta.title;
      document.title = tl.meta.title;
    }
    if (tl.meta && tl.meta.kind === 'SIMULATED_NOT_REAL_DATA'){
      // Mo phong: KHONG BAO GIO hien text tracking that. Ghi chu mo phong
      // o HUD + them 1 doan vao hudDetail (an mac dinh, hien khi Mo rong).
      const warnEl = document.querySelector('.warn');
      if (warnEl) warnEl.textContent = tl.meta.simulation_note || 'MÔ PHỎNG — KHÔNG PHẢI TRẬN THẬT.';
      const detail = document.getElementById('hudDetail');
      if (detail && tl.meta.simulation_note){ const p = document.createElement('p'); p.textContent = tl.meta.simulation_note; detail.prepend(p); }
    } else if (tl.meta && tl.meta.kind && tl.meta.kind !== 'SAMPLE_ONLY_NOT_REAL_DATA'){
      const warnEl = document.querySelector('.warn');
      if (warnEl) warnEl.textContent = 'Dữ liệu tracking thật: ' + (tl.meta.source || '') + ' — ' + (tl.meta.license || '');
    }
    // Events trong file mau KHONG sap theo t (event 9.0 dung sau 10.0)
    // nen phai sort truoc khi tim "event gan nhat" — khong sort thi nhan
    // o t=9.5 lai hien event 7.0 thay vi 9.0.
    timeline.events.sort((a, b) => a.t - b.t);
    const stad = new THREE.Group();
    stad.add(stadium.scene);
    stad.scale.setScalar(2.386);
    stad.rotation.y = -Math.PI / 2;
    stad.position.set(11.69, -0.72, 3.10);
    scene.add(stad);
    stadium.scene.traverse(o => { if (o.isMesh) o.receiveShadow = false; });
    glbIdle = player.animations.find(c => c.name === 'sk.idle.anim') || null;
    // LEFT/RIGHT: mau demo cho timeline SoccerTrack (kit that khong ro,
    // khong phai mau ao that cua doi). MU/BOU giu nguyen cho file mau.
    const KITS = { 'MU': [0xd00027, 0xffffff, 0x111111, 0xd00027], 'BOU': [0xffffff, 0x111111, 0x111111, 0x111111],
      'LEFT': [0x1a4fd0, 0xffffff, 0x1a4fd0, 0x1a4fd0], 'RIGHT': [0xff8c00, 0x111111, 0x111111, 0xff8c00],
      'ARS': [0xEF0107, 0xffffff, 0xEF0107, 0xEF0107] };
    tl.players.forEach((pd, idx) => {
      const kit = KITS[pd.team] || KITS['MU'];
      const p = SkeletonUtils.clone(player.scene);
      const f0 = tl.frames[0].players.find(q => q.id === pd.id);
      p.position.set(f0 ? f0.x : 0, 0, f0 ? f0.z : 0);
      tintKit(p, kit[0], kit[1], kit[2]);
      p.add(makeCursor(kit[3]));
      scene.add(p);
      const mixer = new THREE.AnimationMixer(p);
      const el = document.createElement('div');
      el.className = 'plabel';
      const nm = document.createElement('div'); nm.className = 'nm'; nm.textContent = displayName(pd);
      const ac = document.createElement('div'); ac.className = 'ac'; ac.textContent = '…';
      const ph = document.createElement('div'); ph.className = 'ph'; ph.textContent = '';
      const oc = document.createElement('div'); oc.className = 'oc'; oc.textContent = '';
      const er = document.createElement('div'); er.className = 'err'; er.textContent = '';
      // Khong gauge duoi ten nua (ba chot): nang luong chuyen xuong
      // bang Squad duoi cung. Label chi con ten + action + phase + ket qua.
      const level = DEMO_LEVELS[idx % DEMO_LEVELS.length];
      el.append(nm, ac, ph, oc, er);
      labelLayer.appendChild(el);
      players[pd.id] = { group: p, mixer, labelEl: el, actionEl: ac, phaseEl: ph, outcomeEl: oc, errEl: er, curAnim: null, level };
    });
    // SHAPE (2026-11-13): build slot map + line ribbons once players exist.
    buildShapeSlots();
    buildShapeLines();
    // Bang Squad kieu FM: 1 doi hien tai, 11 cot; khoi trai "Squad" +
    // nut doi doi; moi cot: badge so ao (nen mau kit) + ten + vach
    // nang luong 4 nac V3. Thu tu: GK truoc, roi hau ve -> tien dao
    // theo x o frame 0 (hau = x nho voi LEFT, x lon voi RIGHT).
    // DU LIEU CHI CO GK vs player (khong co D/M/ST) nen KHONG ghi
    // nhan vi tri FM (D (R), AM (L)...) — ghi the la bia vi tri.
    {
      const squadEl = document.getElementById('squad');
      const head = document.createElement('div'); head.className = 'squad-head';
      const title = document.createElement('div'); title.className = 'squad-title'; title.textContent = 'Squad';
      const teamName = document.createElement('div'); teamName.className = 'squad-team';
      const btns = document.createElement('div'); btns.className = 'team-btns';
      const teams = [...new Set(tl.players.map(p => p.team))];
      const row = document.createElement('div'); row.className = 'team';
      const f0x = {};
      for (const fp of (tl.frames[0]?.players || [])) f0x[fp.id] = fp.x;
      const renderSquad = (team) => {
        teamName.textContent = team;
        btns.querySelectorAll('.team-btn').forEach(b => b.classList.toggle('active', b.textContent === team));
        row.replaceChildren();
        const kit = KITS[team] || KITS['MU'];
        const css = '#' + kit[0].toString(16).padStart(6, '0');
        const members = tl.players.filter(p => p.team === team);
        const gk = members.filter(p => p.role === 'goalkeeper');
        const out = members.filter(p => p.role !== 'goalkeeper');
        // Huong sap xep theo GK frame 0 (GK o x am -> doi tan cong +x,
        // sap tang dan; GK o x duong -> giam dan). SoccerTrack LEFT/RIGHT
        // cho ket qua y het logic cu (LEFT +1, RIGHT -1); MU/ARS cung dung.
        const gkX = gk.length ? (f0x[gk[0].id] ?? 0) : 0;
        const dir = gkX < 0 ? 1 : -1;
        out.sort((a, b) => dir * ((f0x[a.id] ?? 0) - (f0x[b.id] ?? 0)));
        for (const pd of [...gk, ...out]) {
          const level = players[pd.id].level;
          const filled = level >= 75 ? 4 : level >= 50 ? 3 : level >= 25 ? 2 : 1;
          const chip = document.createElement('div'); chip.className = 'chip'; chip.title = 'Năng lượng demo: ' + level;
          // Vi tri FM chi khi timeline mang position (sim timeline);
          // SoccerTrack/sample khong co field nay -> khong header, khong doi.
          const parts = [];
          if (pd.position) { const pos = document.createElement('div'); pos.className = 'pos'; pos.textContent = pd.position; parts.push(pos); }
          const num = document.createElement('span'); num.className = 'num'; num.style.background = css; num.textContent = (pd.jersey || pd.id.split('_')[1] || '');
          const who = document.createElement('div'); who.className = 'who'; who.textContent = displayName(pd);
          const segs = document.createElement('div'); segs.className = 'segs';
          for (let i = 0; i < 4; i++) { const s = document.createElement('span'); if (i >= filled) s.className = 'off'; segs.appendChild(s); }
          chip.append(...parts, num, who, segs); row.appendChild(chip);
        }
      };
      for (const team of teams) {
        const b = document.createElement('button'); b.className = 'team-btn'; b.textContent = team;
        b.onclick = () => renderSquad(team);
        btns.appendChild(b);
      }
      head.append(title, teamName, btns);
      squadEl.append(head, row);
      renderSquad(teams[0]);
    }
    // Preload cac clip xuat hien trong timeline (6 clip), ghi loi that, khong thay the lang.
    const need = [...new Set(tl.frames.flatMap(f => f.players.map(q => q.anim)))];
    const root0 = Object.values(players)[0].group;
    for (const file of need){
      try {
        statusEl.textContent = 'Đang tải clip ' + file + '…';
        const g = await fbxLoader.loadAsync('./models/anim/' + encodeURIComponent(file));
        if (!g.animations.length) throw new Error('FBX không có animation');
        const clip = retargetClip(g.animations[0], root0);
        clipCache[file] = clip;
      } catch (e){
        const msg = file + ': ' + (e.message || e);
        clipErrors.push(msg);
        console.error('[demo-timeline] clip failed:', msg);
      }
    }
    if (clipErrors.length) statusEl.textContent = 'Lỗi clip: ' + clipErrors.join(' | ');
    else statusEl.textContent = 'Đã tải đủ clip. Nhấn Phát để xem timeline.';
    statusEl.style.color = clipErrors.length ? '#ffb3b3' : '#b6ffbf';
    buildSegments();
    applyFrameAt(0);
    animate();
  } catch (err){
    statusEl.textContent = 'Không tải được demo: ' + err.message;
    console.error(err);
  }
})();
