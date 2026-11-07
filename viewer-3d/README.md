# Viewer 3D MU vs Arsenal — du an load local

## Chay

```bash
./serve.sh
# mo http://127.0.0.1:8892/ tren trinh duyet
```

Lu y: mo truc tiep bang file:// se KHONG tai duoc mo hinh (trinh duyet chan fetch file://).
Bat buoc chay qua server local (lenh tren) hoac bat ky static server nao.

## File

- `index.html` + `app.js`: giao dien + logic viewer (ten theo ti le anh Haaland,
  camera truyen hinh / theo bong / doc san / gan cau thu).
- `models/player.glb` (4.1MB): cau thu xuong khop tu repo football-match-viewer.
- `models/stadium.glb` (7.4MB): san Hoa Xuan, nen Draco (goc 84MB).
- `libs/`: three r160 + addons + bo giai ma Draco.

## Dong tac (24 clip FBX)

Chon clip o dropdown goc phai tren, clip se chay tren ca 22 cau thu.
File FBX goc nam o `../refs/ANIMATIONS/ANIMATIONS/` (902MB), thu muc
`models/anim/` chi chua symlink toi do, khong copy, nen copy du an di
noi khac phai copy kem ca thu muc refs. Clip Mixamo: ten xuong duoc map
sang `mixamorig5:` cua model GLB, don vi cm doi sang m khi can.
