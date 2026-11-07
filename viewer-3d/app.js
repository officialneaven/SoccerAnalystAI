
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
import { FBXLoader } from 'three/addons/loaders/FBXLoader.js';


const playerLoader = new GLTFLoader();
const dracoLoader = new DRACOLoader();
dracoLoader.setDecoderPath('./libs/draco/');
const stadiumLoader = new GLTFLoader();
stadiumLoader.setDRACOLoader(dracoLoader);
function loadGlb(url, loader){
  return loader.loadAsync(url);
}
function hexRgb(hex){
  return [(hex >> 16) & 255, (hex >> 8) & 255, hex & 255];
}
function makeGlowTexture(hex){
  // Quầng sáng mờ dần từ tâm ra ngoài: vừa fade vừa glow.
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
// Tên kiểu game: nhãn màn hình, không phải sprite 3D — chiếu vị trí chân
// cầu thủ ra màn hình rồi đặt chữ DƯỚI điểm đó 26px, nên từ mọi góc
// camera chữ vẫn nằm dưới cầu thủ như trong game, không bị góc thấp
// đẩy lên đè vào chân như sprite 3D.
const labelLayer = document.getElementById('labels');
const labels = [];
let labelsOn = true;
function makeCursor(color){
  // Cursor kiểu game: tam giác trên đầu + vòng tròn dưới chân, màu áo đội,
  // kèm quầng sáng (glow) mờ dần (fade) ở cả tam giác và vòng chân.
  const group = new THREE.Group();
  const glowTex = makeGlowTexture(color);
  const triGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  triGlow.scale.set(1.6, 1.6, 1);
  triGlow.position.y = 2.15;
  const tri = new THREE.Mesh(
    new THREE.ConeGeometry(0.22, 0.45, 4),
    new THREE.MeshBasicMaterial({ color: color })
  );
  tri.rotation.x = Math.PI; // chóp hướng xuống
  tri.position.y = 2.15;
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.55, 0.72, 32),
    new THREE.MeshBasicMaterial({ color: color, transparent: true, opacity: 0.95, side: THREE.DoubleSide, depthWrite: false })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.07;
  const groundGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(2.4, 2.4),
    new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  groundGlow.rotation.x = -Math.PI / 2;
  groundGlow.position.y = 0.05;
  group.add(triGlow, tri, ring, groundGlow);
  return group;
}
function pitchLinesTexture(){
  const c = document.createElement('canvas'); c.width = 1100; c.height = 680;
  const g = c.getContext('2d');
  g.clearRect(0, 0, 1100, 680);
  g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = 3;
  g.strokeRect(2, 2, 1096, 676);
  g.beginPath(); g.moveTo(550, 2); g.lineTo(550, 678); g.stroke();
  g.beginPath(); g.arc(550, 340, 91, 0, Math.PI * 2); g.stroke();
  // boxes: 16.5m deep, 40.32m wide ; 5.5m deep, 18.32m wide (x10 scale)
  g.strokeRect(2, 340 - 201, 165, 402); g.strokeRect(1100 - 167, 340 - 201, 165, 402);
  g.strokeRect(2, 340 - 91, 55, 182); g.strokeRect(1100 - 57, 340 - 91, 55, 182);
  g.fillStyle = '#fff';
  g.beginPath(); g.arc(110, 340, 5, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.arc(990, 340, 5, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.arc(550, 340, 5, 0, Math.PI * 2); g.fill();
  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 4;
  return tex;
}

const statusEl = document.getElementById('status');
const countsEl = document.getElementById('counts');

// Chế độ nhẹ (?lite=1): tắt bóng đổ + khử răng cưa để máy yếu vẽ nhanh.
// Dùng để chụp ảnh kiểm chứng trên máy con, nội dung sân + cầu thủ không đổi.
const LITE = new URLSearchParams(location.search).has('lite');

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ antialias: !LITE });
} catch (err) {
  statusEl.textContent = 'Thiết bị không hỗ trợ WebGL nên không vẽ 3D được: ' + err.message;
  throw err;
}
renderer.setPixelRatio(LITE ? 1 : Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = !LITE;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
document.getElementById('app').appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87a6c4);
scene.fog = new THREE.Fog(0x87a6c4, 220, 520);

const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 1000);
function broadcastCam(){ camera.position.set(0, 42, 72); }
broadcastCam();
const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, 0, 0);
controls.maxPolarAngle = Math.PI * 0.49;
controls.update();

scene.add(new THREE.HemisphereLight(0xffffff, 0x2e7d32, 0.9));
const sun = new THREE.DirectionalLight(0xffffff, 1.6);
sun.position.set(60, 90, 30);
sun.castShadow = !LITE;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -90; sun.shadow.camera.right = 90;
sun.shadow.camera.top = 90; sun.shadow.camera.bottom = -90;
sun.shadow.camera.far = 300;
scene.add(sun);

// Sân Hòa Xuân KHÔNG dùng vạch kẻ phủ thêm: mặt sân của nó đã có vạch
// sơn sẵn trong texture (vòng tròn giữa, khung thành...), phủ thêm sẽ
// thành 2 lớp vạch lệch nhau.

const MU = [
  ['Lammens', -50, 0], ['Shaw', -36, -24], ['de Ligt', -36, -8], ['Yoro', -36, 8], ['Mazraoui', -36, 24],
  ['Baleba', -22, -10], ['Mainoo', -22, 10],
  ['Rashford', -6, -24], ['Bruno', -6, 0], ['Amad', -6, 24], ['Sesko', 10, 0]
];
const ARS = [
  ['Raya', 50, 0], ['Calafiori', 36, -24], ['Gabriel', 36, -8], ['Saliba', 36, 8], ['Timber', 36, 24],
  ['Rice', 22, -10], ['Zubimendi', 22, 10],
  ['Tzolis', 6, -24], ['Eze', 6, 0], ['Saka', 6, 24], ['Havertz', -10, 0]
];
const mixers = [];
let idleClip = null;
const ANIM_CLIPS = ['Chip.fbx', 'Dribble.fbx', 'Header (1).fbx', 'Header Soccerball (1).fbx', 'Header Soccerball.fbx', 'Header.fbx', 'Idle.fbx', 'RUN FOWARD.fbx', 'RUN IN PLACE.fbx', 'Receive Soccerball.fbx', 'Scissor Kick.fbx', 'Soccer Header.fbx', 'Soccer Idle.fbx', 'Soccer Pass (1).fbx', 'Soccer Pass.fbx', 'Soccer Penalty Kick.fbx', 'Soccer Spin.fbx', 'Soccer Tackle (1).fbx', 'Soccer Tackle.fbx', 'Soccer Trip.fbx', 'Stall Soccerball (1).fbx', 'Stall Soccerball.fbx', 'WALK FOWARD.fbx', 'WALK IN PLACE.fbx'];
const fbxLoader = new FBXLoader();
const clipCache = {};
// Map ten xuong FBX (khong tien to) sang GLB (mixamorig5:); FBX Mixamo luu
// don vi cm nen neu track position lon hon ~5 thi doi sang m (x0.01).
// NGUYEN NHAN LOI TAY GIO (2026-10-31): ten xuong luc chay KHONG co dau ':'
// ('mixamorig5LeftArm') trong khi ten trong file GLB co dau ':' — cach map cu
// gan 'mixamorig5:LeftArm' nen track khong bam vao xuong nao, cau thu dung
// yen o tu the goc (T-pose, tay dang ngang). Tu nay map theo ten xuong THAT
// luc chay: tim bone co ten ket thuc bang ten FBX, track nao khong co bone
// thi bo qua (dem vao skipped).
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
  const nameMap = {};
  let skipped = 0;
  const tracks = [];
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
async function playAnim(file){
  const st = document.getElementById('status');
  try {
    if (!file){
      for (const m of mixers){ m.stopAllAction(); if (idleClip) m.clipAction(idleClip).play(); }
      const ce0 = document.getElementById('counts');
      if (ce0) ce0.textContent = 'Da tai: san Hoa Xuan + 22 cau thu (dong tac dung yen). Bong o giua san.';
      window.__animInfo = { file: null };
      return;
    }
    if (st){ st.style.display = 'block'; st.textContent = 'Dang tai clip ' + file + '...'; }
    let clip = clipCache[file];
    if (!clip){
      const g = await fbxLoader.loadAsync('./models/anim/' + encodeURIComponent(file));
      if (!g.animations.length) throw new Error('FBX khong co animation');
      const root = mixers.length ? mixers[0].getRoot() : null;
      clip = retargetClip(g.animations[0], root);
      clipCache[file] = clip;
    }
    for (const m of mixers){ m.stopAllAction(); m.clipAction(clip).play(); }
    window.__currentClip = clip;
    const ce = document.getElementById('counts');
    if (ce) ce.textContent = 'Dang chay clip: ' + file + ' (ca 22 cau thu).';
    window.__animInfo = { file, duration: clip.duration, tracks: clip.tracks.length, posScale: clip.userData.posScale, skipped: clip.userData.skipped };
    if (st) st.style.display = 'none';
  } catch (e){
    if (st){ st.style.display = 'block'; st.textContent = 'Khong chay duoc clip: ' + (e.message || e); }
    window.__animInfo = { file, error: String((e && e.message) || e) };
  }
}
window.playAnim = playAnim;
window.__mixers = mixers;
window.__labels = labels;
window.__currentClip = null;

function tintKit(root, shirt, shorts, socks){
  root.traverse(o => {
    if (!o.isMesh) return;
    o.castShadow = !LITE;
    // Vật liệu clone ra mới tô màu được riêng từng đội: clone() mặc định
    // dùng chung vật liệu, không clone ở đây thì đội tô sau sẽ đè đội trước.
    if (o.material) o.material = o.material.clone();
    const mat = o.material;
    if (!mat) return;
    // Bỏ texture gốc của áo/quần/tất rồi tô màu trơn: texture gốc tối nên
    // nhân màu lên vẫn ra đen (bản cũ áo đỏ thành áo đen là vì vậy).
    if (mat.name === 'Shirt_Material') { mat.map = null; mat.color.set(shirt); mat.needsUpdate = true; }
    if (mat.name === 'Shorts_Material') { mat.map = null; mat.color.set(shorts); mat.needsUpdate = true; }
    if (mat.name === 'Socks_Material') { mat.map = null; mat.color.set(socks); mat.needsUpdate = true; }
  });
}
function placeTeam(gltf, team, kit, faceDir){
  const clips = {};
  for (const c of gltf.animations) clips[c.name] = c;
  for (const [name, x, z] of team){
    // Nhân bản đúng xương khớp: clone() thường cho 22 người dùng chung
    // một bộ xương nên động tác không chạy riêng được, phải dùng
    // SkeletonUtils.clone (đúng cách repo match-viewer làm).
    const p = SkeletonUtils.clone(gltf.scene);
    p.position.set(x, 0, z);
    p.rotation.y = faceDir;
    tintKit(p, kit[0], kit[1], kit[2]);
    const el = document.createElement('div');
    el.className = 'plabel';
    el.textContent = name;
    labelLayer.appendChild(el);
    labels.push({ el, obj: p });
    p.add(makeCursor(kit[0]));
    scene.add(p);
    if (clips['sk.idle.anim']){
      idleClip = idleClip || clips['sk.idle.anim'];
      const mixer = new THREE.AnimationMixer(p);
      mixer.clipAction(clips['sk.idle.anim']).play();
      mixers.push(mixer);
    }
  }
}

// Bóng: to hơn một chút so với bóng thật (0,11m) + vòng trắng dưới đất
// để nhìn rõ từ góc toàn sân — bóng thật ở xa quá nhỏ, không thấy được.
// P12 (sync 2026-11-07 từ demo-timeline.js, cùng lỗi không thấy bóng):
// bóng 0.35m, vòng 1.0-1.25m, glow 3.2m, marker octahedron cyan 0.38 ở
// y=2.2 (cao hơn đầu cầu thủ; y=1.15 sẽ bị thân carrier che khuất từ góc
// truyền hình). Cyan để khỏi lẫn tam giác đỏ/vàng và áo vàng Arsenal.
const ballGroup = new THREE.Group();
const ball = new THREE.Mesh(
  new THREE.SphereGeometry(0.35, 24, 18),
  new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 })
);
ball.castShadow = !LITE;
ball.position.y = 0.35;
const ballRing = new THREE.Mesh(
  new THREE.RingGeometry(1.0, 1.25, 32),
  new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false })
);
ballRing.rotation.x = -Math.PI / 2;
ballRing.position.y = 0.06;
const ballGlow = new THREE.Mesh(
  new THREE.PlaneGeometry(3.2, 3.2),
  new THREE.MeshBasicMaterial({ map: makeGlowTexture(0xffffff), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })
);
ballGlow.rotation.x = -Math.PI / 2;
ballGlow.position.y = 0.05;
ballGroup.add(ball, ballRing, ballGlow);
// P12: floating ball marker (visual aid)
const ballMarker = new THREE.Mesh(new THREE.OctahedronGeometry(0.38),
  new THREE.MeshBasicMaterial({ color: 0x00d5ff }));
ballMarker.position.y = 2.2;
ballGroup.add(ballMarker);
ballGroup.position.set(0, 0, 0);
scene.add(ballGroup);

let spin = false;
let camMode = 'broadcast';
let sideT = 0;
function setMode(mode){
  camMode = mode;
  spin = false; controls.autoRotate = false;
  if (mode === 'broadcast') { broadcastCam(); controls.target.set(0, 0, 0); controls.update(); }
}
document.getElementById('btnCam').onclick = () => setMode('broadcast');
document.getElementById('btnFollow').onclick = () => setMode('follow');
document.getElementById('btnSide').onclick = () => setMode('side');
document.getElementById('btnClose').onclick = () => setMode('close');
document.getElementById('btnNames').onclick = (e) => {
  labelsOn = !labelsOn;
  labelLayer.style.display = labelsOn ? 'block' : 'none';
  e.target.textContent = labelsOn ? 'Tên: Bật' : 'Tên: Tắt';
};
document.getElementById('btnSpin').onclick = () => { spin = !spin; controls.autoRotate = spin; controls.autoRotateSpeed = 0.6; };

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

const clock = new THREE.Clock();
function animate(){
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  for (const m of mixers) m.update(dt);
  if (camMode === 'follow') {
    // Camera bám bóng: dịch camera theo bóng, giữ nguyên góc nhìn tương đối.
    const bp = ballGroup.position;
    camera.position.x += bp.x - controls.target.x;
    camera.position.z += bp.z - controls.target.z;
    controls.target.set(bp.x, 0, bp.z);
  } else if (camMode === 'side') {
    // Camera dọc sân: trượt theo chiều dài sân, nhìn vào giữa sân.
    sideT += dt;
    const cx = 55 * Math.sin(sideT * 0.08);
    camera.position.set(cx, 16, 42);
    controls.target.set(cx * 0.6, 0, 0);
  } else if (camMode === 'close') {
    // Cận cảnh cầu thủ (Sesko, tiền đạo MU ở x=10): xem rõ tỉ lệ người/sân.
    camera.position.set(14, 2.4, 5);
    controls.target.set(10, 1, 0);
  }
  controls.update();
  // Nhãn kiểu ảnh game ba gửi (Haaland: tam giác trên đầu, vòng mỏng dưới
  // chân, tên trắng DƯỚI vòng, khe hở nhỏ, cỡ chữ vừa phải so với người).
  // Đo từ ảnh: chữ cao ~0.3 lần chiều cao người trên màn hình, khe hở dưới
  // vòng ~0.12 lần chiều cao người. Chữ và khe hở đều theo tỉ lệ người nên
  // góc nào cũng giống ảnh, không cố định pixel như bản cũ.
  const _v = new THREE.Vector3();
  const _h = new THREE.Vector3();
  const _rb = new THREE.Vector3();
  const _dir = new THREE.Vector3();
  for (const { el, obj } of labels){
    _v.set(obj.position.x, 0.2, obj.position.z).project(camera);
    if (_v.z > 1) { el.style.display = 'none'; continue; }
    el.style.display = labelsOn ? 'block' : 'none';
    const sx = (_v.x * 0.5 + 0.5) * window.innerWidth;
    const sy = (-_v.y * 0.5 + 0.5) * window.innerHeight;
    _h.set(obj.position.x, 1.78, obj.position.z).project(camera);
    const hy = (-_h.y * 0.5 + 0.5) * window.innerHeight;
    const H = Math.abs(sy - hy);
    // Mép dưới của vòng chân trên màn hình: điểm đất cách chân 0.72m về
    // phía camera (bán kính vòng), chiếu ra màn hình.
    _dir.set(camera.position.x - obj.position.x, 0, camera.position.z - obj.position.z).normalize();
    _rb.set(obj.position.x + _dir.x * 0.72, 0.2, obj.position.z + _dir.z * 0.72).project(camera);
    const rbY = (-_rb.y * 0.5 + 0.5) * window.innerHeight;
    const fs = Math.max(11, Math.min(22, H * 0.30));
    const gap = Math.max(4, H * 0.12);
    el.style.fontSize = fs.toFixed(0) + 'px';
    el.style.transform = `translate(${sx}px, ${Math.max(sy, rbY) + gap}px) translateX(-50%)`;
    el.style.opacity = camera.position.distanceTo(obj.position) > 100 ? 0.65 : 1;
  }
  renderer.render(scene, camera);
}

Promise.all([loadGlb('./models/stadium.glb', stadiumLoader), loadGlb('./models/player.glb', playerLoader)]).then(([stadium, player]) => {
  statusEl.textContent = 'Đã tải sân + cầu thủ, đang đặt đội hình…';
  // Sân Hòa Xuân: mặt sân thật (vật liệu 'kich-thuoc-san-bong-da') dài theo
  // trục Z (46.1), rộng theo X (28.9), tâm (-1.3, 0.3, 4.9). Xoay -90 độ để
  // chiều dài sân thành trục X như sim, tỉ lệ 110/46.1 = 2.386 để sân dài
  // đúng 110m (rộng thành 68.95m, lệch 1.4% so với 68m), rồi dời tâm sân về
  // gốc và mặt sân về y=0. Cầu thủ giữ nguyên mét sim, không đổi gì thêm.
  const stad = new THREE.Group();
  stad.add(stadium.scene);
  stad.scale.setScalar(2.386);
  stad.rotation.y = -Math.PI / 2;
  stad.position.set(11.69, -0.72, 3.10);
  scene.add(stad);
  stadium.scene.traverse(o => { if (o.isMesh) o.receiveShadow = true; });
  placeTeam(player, MU, [0xd00027, 0xffffff, 0x111111], Math.PI / 2);
  placeTeam(player, ARS, [0xffffff, 0xffffff, 0xcc0000], -Math.PI / 2);
  statusEl.style.display = 'none';
  countsEl.textContent = 'Đã tải: sân Hòa Xuân + 22 cầu thủ (động tác đứng yên). Bóng ở giữa sân.';
  animate();
}).catch(err => {
  statusEl.textContent = 'Không tải được mô hình: ' + err.message;
  console.error(err);
});

window.setMode = setMode;

// Dropdown chon clip.
(function(){
  const sel = document.getElementById('animSel');
  if (!sel) return;
  for (const f of ANIM_CLIPS){
    const o = document.createElement('option');
    o.value = f; o.textContent = f.replace(/\.fbx$/i, '');
    sel.appendChild(o);
  }
  sel.onchange = () => playAnim(sel.value);
})();
