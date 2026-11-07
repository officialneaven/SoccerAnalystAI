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
  ? TIMELINE_PARAM : 'mu-ars-full-seed8-l5c.json';
const fmtT = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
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
// P14 (pose v1): pose -> clip key. Embedded clips live in player.glb
// (sk.*); 'Dribble' + 'Soccer Tackle' are the retargeted extracts in
// models/anims-only.glb. Standing tackle has NO clip (open gap) -> it
// falls through to locomotion + (later) procedural lean/crouch.
const POSE_CLIP = { pass: 'sk.soccer_pass.anim', dribble: 'Dribble', slide: 'Soccer Tackle', shot: 'sk.strike_forward_jog.anim', throw_in: 'sk.throw_in.anim', header: 'sk.soccer_header.anim' };
const POSE_VN = { idle: 'Đứng yên', walk: 'Đi bộ', jog: 'Chạy', sprint: 'Chạy nhanh', pass: 'Chuyền bóng', dribble: 'Dẫn bóng', slide: 'Xoạc bóng', tackle: 'Tranh bóng (đứng)', shot: 'Sút bóng', throw_in: 'Ném biên', header: 'Đánh đầu', receive: 'Nhận bóng', set: 'Thủ môn sẵn sàng', shuffle: 'Thủ môn di chuyển' };
const POSE_DUR_S = { pass: 1.6, dribble: 3.46, slide: 1.75, shot: 1.3, throw_in: 2.77, header: 2.37 };
const ACTION_POSES = new Set(['pass', 'dribble', 'slide', 'shot', 'throw_in', 'header']);
const ACT_VERB = { pass: 'đang chuyền', dribble: 'đang dẫn bóng', slide: 'đang xoạc', shot: 'đang sút', throw_in: 'đang ném biên', header: 'đang đánh đầu' };
// Slide RIG curve (root motion of the Soccer Tackle clip, measured from
// the FBX data: 43 keys, y 1.095 -> 0.264m, tilt rel max 73.8 deg).
// Injected by the build script from slide-rig.json.
const SLIDE_RIG = {"clip":"Soccer Tackle","duration_s":1.75,"y0_m":1.095,"y_min_m":0.264,"tilt0_deg":6.7,"tilt_max_deg":80.6,"times":[0.0,0.042,0.083,0.125,0.167,0.208,0.25,0.292,0.333,0.375,0.417,0.458,0.5,0.542,0.583,0.625,0.667,0.708,0.75,0.792,0.833,0.875,0.917,0.958,1.0,1.042,1.083,1.125,1.167,1.208,1.25,1.292,1.333,1.375,1.417,1.458,1.5,1.542,1.583,1.625,1.667,1.708,1.75],"y_m":[1.095,1.085,1.051,1.005,0.977,0.929,0.859,0.771,0.663,0.552,0.436,0.352,0.288,0.268,0.264,0.266,0.272,0.276,0.278,0.282,0.286,0.295,0.309,0.325,0.342,0.363,0.4,0.436,0.471,0.51,0.555,0.611,0.669,0.731,0.784,0.821,0.853,0.884,0.912,0.939,0.968,1.002,1.049],"tilt_rel_deg":[0.0,7.1,16.2,20.6,23.6,27.8,31.2,35.4,38.8,40.4,41.5,44.4,49.1,53.7,56.4,58.3,59.7,61.8,65.9,71.2,73.8,70.5,61.5,50.8,41.0,34.3,30.1,25.4,21.6,20.3,17.9,11.7,8.5,8.7,8.1,7.5,7.2,7.3,7.9,8.8,9.8,10.9,10.7]};
function rigAt(off){
  const ts = SLIDE_RIG.times, ys = SLIDE_RIG.y_m, ls = SLIDE_RIG.tilt_rel_deg;
  if (off <= ts[0]) return { y: ys[0], lean: ls[0] };
  if (off >= ts[ts.length - 1]) return { y: ys[ys.length - 1], lean: ls[ls.length - 1] };
  let i = 0; while (i < ts.length - 2 && ts[i + 1] < off) i++;
  const a = (off - ts[i]) / (ts[i + 1] - ts[i]);
  return { y: ys[i] + (ys[i + 1] - ys[i]) * a, lean: ls[i] + (ls[i + 1] - ls[i]) * a };
}
function slideOff(fp, frameT, t){
  // Seconds into the slide at exact time t (frame pose_t is the fraction
  // at the frame time; the rest is the elapsed time since the frame).
  if (fp.pose !== 'slide') return 0;
  return Math.max(0, Math.min(POSE_DUR_S.slide, (fp.pose_t ?? 0) * POSE_DUR_S.slide + (t - frameT)));
}
// Hip height of the player.glb skeleton in T-pose: GLB Hips node Y
// 92.817 x Player scale 0.01 = 0.928m. The FBX RIG curve is in the
// FBX model's proportions (RIG_Y(0) = 1.095m), so it is scaled to this
// skeleton (x HIP0/RIG_Y0 = 0.848) before it can be a hip-height target.
const HIP0_M = 0.928;
function poseYOffset(fp, frameT, t){
  // Corrected RIG->group (2026-11-07, replaces draft §2.3.8 as written):
  // the draft's groupY = RIG_Y(t) - RIG_Y(0) assumes the group origin
  // is AT the hip. It is not — the group origin is at the FEET, and
  // the lean (rotation.x) already lowers the hip by HIP0*(1-cos(lean)).
  // The draft formula double-counts that drop and buries the hip
  // (measured hipY = -0.28m, below the pitch). Correct target: the
  // hip's world Y equals the RIG curve scaled to this skeleton, so
  // groupY = target - hipLocalY with hipLocalY ~= HIP0*cos(lean).
  // Predicted hipY at the deepest slide ~0.25m (target 0.22m,
  // acceptance <=0.35m); verified by __demo.getPose after rebuild.
  if (fp.pose !== 'slide') return 0;
  const r = rigAt(slideOff(fp, frameT, t));
  const leanRad = THREE.MathUtils.degToRad(r.lean);
  return r.y * (HIP0_M / SLIDE_RIG.y0_m) - HIP0_M * Math.cos(leanRad);
}
function poseLean(fp, frameT, t){
  // Slide lean: rotation.x NEGATIVE (head trails, feet lead +Z in model
  // space). Rotation order YXZ (set at creation) puts the lean in the
  // facing plane, not sideways. 0 for every other pose.
  if (fp.pose !== 'slide') return 0;
  return THREE.MathUtils.degToRad(-rigAt(slideOff(fp, frameT, t)).lean);
}
function poseOffsetS(fp, frameT, t){
  // Seconds into the one-shot clip at exact time t (0 for locomotion).
  const dur = POSE_DUR_S[fp.pose];
  if (!dur) return 0;
  return Math.max(0, Math.min(dur, (fp.pose_t ?? 0) * dur + (t - frameT)));
}
function clipForPose(fp){
  const pose = fp.pose || 'idle';
  if (POSE_CLIP[pose]) return POSE_CLIP[pose];
  const s = fp.speed_m_s ?? 0;
  if (pose === 'set') return 'sk.soccer_idle.anim';
  if (pose === 'shuffle') return s >= 2 ? 'sk.jog_backward.anim' : 'sk.walking_backward.anim';
  if (s < 0.5) return 'sk.idle.anim';
  if (s < 2.0) return 'sk.walking.anim';
  return 'sk.jog_forward'; // jog + sprint (sprint adds timeScale)
}
function restartOneShot(act, off){
  // Restart a finished LoopOnce action (a plain .time set does not
  // reliably resume it): reset to the initial state, re-apply the
  // one-shot settings, play from the given offset.
  act.reset();
  act.setLoop(THREE.LoopOnce, Infinity);
  act.clampWhenFinished = true;
  act.play();
  act.time = off;
}
let segments = [];
function buildSegments(){
  segments = [];
  for (const pd of timeline.players){
    let cur = null;
    timeline.frames.forEach((f, fi) => {
      const fp = f.players.find(q => q.id === pd.id);
      const pose = fp && fp.pose;
      if (fp && ACTION_POSES.has(pose)){
        if (cur && cur.pose === pose) cur.endIdx = fi;
        else { if (cur) segments.push(cur); cur = { player: pd.id, pose, anim: POSE_CLIP[pose], startIdx: fi, endIdx: fi }; }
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
  if (s.pose === 'slide'){
    if (s.event && /không cướp được|không cướp|thất bại|outcome=failed/.test(s.event.note || '')) return 'FAILED';
    if (s.event && /outcome=success/.test(s.event.note || '')) return 'SUCCESS';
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
  if (s.pose === 'dribble'){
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
  const f = timeline.frames[fi];
  if (!f) return null;
  for (const s of segments){
    if (s.player !== pid) continue;
    const st = timeline.frames[s.startIdx].t, en = timeline.frames[s.endIdx].t;
    if (f.t >= st && f.t <= en) return { phase: 'ACT', seg: s };
    if (f.t < st && st - f.t <= 1.0){
      const fp = f.players.find(q => q.id === pid);
      if (fp && (fp.pose === 'walk' || fp.pose === 'jog' || fp.pose === 'sprint')) return { phase: 'REACT', seg: s };
      return { phase: 'REACT_NODATA', seg: s };
    }
    if (f.t > en && f.t - en <= 0.5) return { phase: 'FINISH', seg: s };
  }
  return null;
}

let renderer;
try { renderer = new THREE.WebGLRenderer({ antialias: !LITE }); }
catch (err){ statusEl.textContent = 'Không vẽ 3D được: ' + err.message; throw err; }
renderer.setPixelRatio(LITE ? 1 : Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
document.getElementById('app').appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87a6c4);
scene.fog = new THREE.Fog(0x87a6c4, 220, 520);
const camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(0, 25, 45);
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
let camFollowPid = null; // P14: screenshot/QC hook — closeup follows this player instead of the ball.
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
    let fx = b.x, fz = b.z, fy = Math.max(0, b.y);
    if (camFollowPid && players[camFollowPid]){
      const gp = players[camFollowPid].group.position;
      fx = gp.x; fz = gp.z; fy = Math.max(0, gp.y);
    }
    camera.position.set(THREE.MathUtils.clamp(fx, -50, 50), 10, THREE.MathUtils.clamp(fz + 14, -42, 42));
    controls.target.set(fx, fy, fz);
  }
}
document.querySelectorAll('[data-camview]').forEach(b => { b.onclick = () => setCamView(b.dataset.camview); });
scene.add(new THREE.HemisphereLight(0xffffff, 0x2e7d32, 0.9));
const sun = new THREE.DirectionalLight(0xffffff, 1.6);
sun.position.set(60, 90, 30);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -80; sun.shadow.camera.right = 80;
sun.shadow.camera.top = 80; sun.shadow.camera.bottom = -80;
sun.shadow.camera.near = 10; sun.shadow.camera.far = 300;
sun.shadow.bias = -0.0001; sun.shadow.normalBias = 0.8;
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
document.getElementById('hudToggle').onclick = (e) => {
  const d = document.getElementById('hudDetail');
  const open = d.style.display !== 'none';
  d.style.display = open ? 'none' : 'block';
  e.target.textContent = open ? 'Mở rộng' : 'Thu gọn';
};
document.querySelectorAll('[data-speed]').forEach(b => b.onclick = () => {
  speed = parseFloat(b.dataset.speed);
  document.querySelectorAll('[data-speed]').forEach(x => x.classList.toggle('active', x === b));
});
scrub.addEventListener('pointerdown', () => scrubbing = true);
scrub.addEventListener('pointerup', () => scrubbing = false);
scrub.addEventListener('input', () => { seek(parseFloat(scrub.value) / 100); });

// P14: pose-driven clip switching (replaces setAction). Crossfade
// 0.10s in / 0.20s out (PROVISIONAL) while playing; SNAP when paused
// (mixer.update(0) would freeze a fade at weight 0, leaving the new
// clip invisible). One-shot clips are LoopOnce + clampWhenFinished
// (hold the last frame until the pose window ends); locomotion loops.
// The clip time is re-synced to the event-anchored offset when it
// drifts >0.1s (e.g. after a seek). Sprint has no clip of its own:
// the jog clip plays faster (timeScale = speed / 3.0, v_clip 3.0 m/s
// PROVISIONAL, B2/B8). Procedural extras (hands-on-hips / arms-out /
// standing-tackle lean) are NOT in v1 — deferred, time-boxed in the
// implement doc; the pose label still shows the intent.
function setPose(p, fp, offsetS){
  const pose = fp.pose || 'idle';
  const key = clipForPose(fp);
  const clip = clipCache[key] || glbIdle;
  const isOneShot = !!POSE_CLIP[pose];
  const wantScale = pose === 'sprint' ? Math.max(1, (fp.speed_m_s || 3) / 3.0) : 1;
  if (p.curClipKey !== key){
    const prev = p.curAction;
    const act = p.mixer.clipAction(clip);
    act.reset();
    act.setLoop(isOneShot ? THREE.LoopOnce : THREE.LoopRepeat, Infinity);
    act.clampWhenFinished = isOneShot;
    act.setEffectiveTimeScale(wantScale);
    if (isOneShot) act.time = Math.max(0, Math.min(offsetS, clip.duration - 0.01));
    if (playing && prev && prev !== act) prev.fadeOut(0.20);
    if (playing) act.fadeIn(0.10);
    act.play();
    if (!playing){
      if (prev && prev !== act) prev.stop();
      act.setEffectiveWeight(1);
    }
    p.curAction = act; p.curClipKey = key;
  } else {
    const act = p.curAction;
    if (act && wantScale !== p.curScale) act.setEffectiveTimeScale(wantScale);
    if (act && isOneShot){
      const dur = clip.duration;
      if (act.time >= dur - 0.01 && offsetS < dur - 0.05) restartOneShot(act, offsetS);
      else if (Math.abs(act.time - offsetS) > 0.1) act.time = offsetS;
    }
  }
  p.curScale = wantScale; p.curPose = pose; p.curAnim = key;
  p.actionEl.textContent = POSE_VN[pose] || pose;
}
function hipWorldY(p){
  // World Y of the Hips bone — the slide acceptance number (<=0.35m at
  // the deepest point). Used by __demo.getPose for screenshots/QC.
  // 2026-11-07: exact-name lookup returned null in the live page even
  // though the GLB skin lists 'mixamorig5:Hips' — fall back to a
  // suffix search (same rule as retargetClip) and remember which name
  // matched so the mismatch is diagnosable, not silent.
  let bone = p.group.getObjectByName('mixamorig5:Hips');
  if (!bone) p.group.traverse((o) => { if (!bone && o.isBone && o.name.endsWith('Hips')) bone = o; });
  if (!bone) return null;
  p.hipBoneName = bone.name;
  const v = new THREE.Vector3();
  bone.getWorldPosition(v);
  return +v.y.toFixed(3);
}
function phaseLabel(pi, fi){
  if (!pi) return { ph: '', oc: '' };
  if (pi.phase === 'REACT') return { ph: 'REACT: tiếp cận', oc: '' };
  if (pi.phase === 'REACT_NODATA') return { ph: 'REACT: không có dữ liệu trong timeline', oc: '' };
  if (pi.phase === 'ACT') return { ph: 'ACT: ' + (ACT_VERB[pi.seg.pose] || 'đang thực hiện'), oc: '' };
  if (pi.phase === 'FINISH'){
    const oc = pi.seg.outcome === 'SUCCESS' ? '✓ THÀNH CÔNG'
      : pi.seg.outcome === 'FAILED' ? '✗ THẤT BẠI' : '? CHƯA RÕ';
    return { ph: 'FINISH: hồi phục', oc };
  }
  return { ph: '', oc: '' };
}
function applyFrame(fi, tExact){
  if (!timeline || fi === curFrame) return;
  curFrame = fi;
  const f = timeline.frames[fi];
  const t = tExact !== undefined ? tExact : f.t;
  for (const fp of f.players){
    const p = players[fp.id];
    if (!p) continue;
    // P14: group Y + lean from the slide RIG curve (frame-t offset
    // here; applyFrameAt refines both to the exact t in its lerp).
    // Facing from facing_deg (body direction), NOT heading_deg
    // (travel direction).
    p.group.position.set(fp.x, poseYOffset(fp, f.t, t), fp.z);
    p.group.rotation.y = THREE.MathUtils.degToRad(90 - (fp.facing_deg ?? fp.heading_deg));
    p.group.rotation.x = poseLean(fp, f.t, t);
    setPose(p, fp, poseOffsetS(fp, f.t, t));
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
  tlabel.textContent = `t = ${fmtT(f.t)} / ${fmtT(timeline.meta.duration_s)}`;
  if (!scrubbing) scrub.value = Math.round(f.t * 100);
}

// DEPLOY (full-match, 1 fps frames): interpolate positions/ball
// linearly between adjacent 1-sec frames at runtime — the same
// math the 10 fps exporter used offline. Labels/phases/segments
// still use the nearest frame (round(t)); only positions/ball
// are lerped, headings stay nearest-frame (no wraparound risk).
let goalCache = null;
function updateScore(t){
  const el = document.getElementById('scorelabel');
  if (!el || !timeline) return;
  if (!goalCache) goalCache = timeline.events.filter((e) => e.action === 'goal');
  let h = 0, a = 0;
  for (const g of goalCache){
    if (g.t > t + 1e-6) break;
    if (g.player && g.player.startsWith('MU_')) h++;
    else if (g.player && g.player.startsWith('ARS_')) a++;
  }
  el.textContent = `MU ${h}–${a} ARS`;
}
function applyFrameAt(t){
  if (!timeline) return;
  const fi = Math.max(0, Math.min(timeline.frames.length - 1, Math.round(t)));
  applyFrame(fi, t); // P14: exact t (not just the frame time) so one-shot clips + slide RIG follow the scrub position, not the nearest frame.
  const i0 = Math.max(0, Math.min(timeline.frames.length - 2, Math.floor(t)));
  const frac = Math.max(0, Math.min(1, t - i0));
  if (frac !== 0){
    const f0 = timeline.frames[i0], f1 = timeline.frames[i0 + 1];
    if (f0 && f1){
      const m1 = new Map(f1.players.map((q) => [q.id, q]));
      for (const fp of f0.players){
        const p = players[fp.id]; const q = m1.get(fp.id);
        if (!p || !q) continue;
        const dx = q.x - fp.x, dz = q.z - fp.z;
        const spd = Math.hypot(dx, dz); // m/s (frame cach nhau 1s)
        const bob = spd > 0.5 ? Math.abs(Math.sin(t * Math.PI * 2 * Math.min(spd / 1.1, 3.2))) * (spd > 2 ? 0.045 : 0.02) : 0;
        const fn = timeline.frames[fi];
        const fpn = fn ? fn.players.find(q => q.id === fp.id) : null;
        p.group.position.set(fp.x + dx * frac, bob + (fpn ? poseYOffset(fpn, fn.t, t) : 0), fp.z + dz * frac);
        if (fpn) p.group.rotation.x = poseLean(fpn, fn.t, t);
      }
      if (f0.ball && f1.ball) ballGroup.position.set(
        f0.ball.x + (f1.ball.x - f0.ball.x) * frac,
        (f0.ball.y ?? 0) + ((f1.ball.y ?? 0) - (f0.ball.y ?? 0)) * frac,
        f0.ball.z + (f1.ball.z - f0.ball.z) * frac);
    }
  }
  // P14: paused scrub — applyFrame returns early when the frame index is
  // unchanged, so setPose is not re-run within a frame; pin one-shot clip
  // times to the exact t here, otherwise a scrub inside one frame leaves
  // the joints at the old offset while the RIG Y/lean already moved.
  if (!playing){
    const fn = timeline.frames[fi];
    if (fn){
      for (const fp of fn.players){
        const p = players[fp.id];
        if (!p || !p.curAction || !POSE_CLIP[fp.pose]) continue;
        const off = poseOffsetS(fp, fn.t, t);
        const act = p.curAction, dur = act.getClip().duration;
        if (act.time >= dur - 0.01 && off < dur - 0.05) restartOneShot(act, off);
        else act.time = off;
      }
    }
  }
  updateScore(t);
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
  // P14: pose state for screenshots/QC (hipY proves the slide).
  getPose: (pid) => {
    const p = players[pid]; if (!p) return null;
    const f = timeline.frames[curFrame];
    const fp = f && f.players.find(q => q.id === pid);
    return { pose: fp && fp.pose, pose_t: fp && fp.pose_t, facing_deg: fp && fp.facing_deg, curAnim: p.curAnim,
      hipY: hipWorldY(p), hipBone: p.hipBoneName || null, groupY: +p.group.position.y.toFixed(3),
      leanDeg: +THREE.MathUtils.radToDeg(p.group.rotation.x).toFixed(1) };
  },
  getClipCache: () => Object.keys(clipCache),
  // P14: closeup follow-player hook (screenshot/QC only; default null = ball-follow, unchanged for users).
  followPlayer: (pid) => { camFollowPid = pid; },
  unfollowPlayer: () => { camFollowPid = null; },
};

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
    el.style.fontSize = fs.toFixed(0) + 'px';
    el.style.transform = `translate(${sx}px, ${Math.max(sy, rbY) + gap}px) translateX(-50%)`;
  }
  renderer.render(scene, camera);
}


// DEPLOY: goal-jump buttons (seek to 10s before each goal, then play).
function buildGoalButtons(){
  const box = document.getElementById('goals');
  if (!box || !timeline) return;
  const goals = timeline.events.filter((e) => e.action === 'goal');
  if (!goals.length){ box.textContent = 'Không có bàn thắng.'; return; }
  for (const g of goals){
    const b = document.createElement('button');
    const team = g.player && g.player.startsWith('MU_') ? 'MU' : 'ARS';
    const who = g.player ? g.player.replace(/^[A-Z]+_\d+_/, '') : '';
    b.textContent = `⚽ ${fmtT(g.t)} ${team} ${who}`;
    b.onclick = () => { seek(Math.max(0, g.t - 10)); if (!playing) btnPlay.click(); };
    box.appendChild(b);
  }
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
    stadium.scene.traverse(o => { if (o.isMesh) o.receiveShadow = true; });
    glbIdle = player.animations.find(c => c.name === 'sk.idle.anim') || null;
    // LEFT/RIGHT: mau demo cho timeline SoccerTrack (kit that khong ro,
    // khong phai mau ao that cua doi). MU/BOU giu nguyen cho file mau.
    const KITS = { 'MU': [0xd00027, 0xffffff, 0x111111, 0xd00027], 'BOU': [0xffffff, 0x111111, 0x111111, 0x111111],
      'LEFT': [0x1a4fd0, 0xffffff, 0x1a4fd0, 0x1a4fd0], 'RIGHT': [0xff8c00, 0x111111, 0x111111, 0xff8c00],
      'ARS': [0xF7D117, 0x0A1E3C, 0xF7D117, 0xF7D117] };
    tl.players.forEach((pd, idx) => {
      const kit = KITS[pd.team] || KITS['MU'];
      const p = SkeletonUtils.clone(player.scene);
      const f0 = tl.frames[0].players.find(q => q.id === pd.id);
      p.position.set(f0 ? f0.x : 0, 0, f0 ? f0.z : 0);
      tintKit(p, kit[0], kit[1], kit[2]);
      p.add(makeCursor(kit[3]));
      p.rotation.order = 'YXZ'; // P14: lean (rotation.x) applies in the facing (rotation.y) frame — a slide leans back in the facing plane, not sideways.
      p.traverse(o => { if (o.isMesh) o.castShadow = true; });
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
      players[pd.id] = { group: p, mixer, labelEl: el, actionEl: ac, phaseEl: ph, outcomeEl: oc, errEl: er, curAnim: null, level, curAction: null, curPose: null, curClipKey: null, curScale: 1 };
    });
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
    // P14 (pose v1): embedded clips (sk.*) come from player.glb itself
    // (already the right skeleton, no retarget needed); Dribble +
    // Soccer Tackle are the 2 extracted FBX clips in
    // models/anims-only.glb (0.14 MB — the 39 MB FBX files are NOT
    // deployed). Retarget by bone name (same retargetClip as FBX);
    // the RIG root-motion tracks are skipped (no RIG bone in
    // player.glb) — the slide's drop + lean come from SLIDE_RIG.
    // If the extract fails, Dribble/Tackle fall back to glbIdle
    // (clipCache miss -> setPose uses glbIdle) instead of breaking.
    for (const c of player.animations) clipCache[c.name] = c;
    try {
      statusEl.textContent = 'Đang tải clip Dribble + Soccer Tackle…';
      const g = await playerLoader.loadAsync('./models/anims-only.glb');
      const root0 = Object.values(players)[0].group;
      for (const clip of g.animations){
        const rc = retargetClip(clip, root0);
        clipCache[clip.name] = rc;
        console.log('[pose-v1] retarget', clip.name, 'tracks', rc.tracks.length, 'skipped', rc.userData.skipped, 'posScale', rc.userData.posScale);
      }
      statusEl.textContent = 'Đã tải đủ clip pose v1. Nhấn Phát để xem timeline.';
      statusEl.style.color = '#b6ffbf';
    } catch (e){
      const msg = 'anims-only.glb: ' + (e.message || e);
      clipErrors.push(msg);
      console.error('[demo-timeline] clip failed:', msg);
      statusEl.textContent = 'Lỗi clip: ' + msg + ' — Dribble/Tackle rơi về dáng idle.';
      statusEl.style.color = '#ffb3b3';
    }
    buildSegments();
    buildGoalButtons();
    applyFrameAt(0);
    animate();
  } catch (err){
    statusEl.textContent = 'Không tải được demo: ' + err.message;
    console.error(err);
  }
})();
