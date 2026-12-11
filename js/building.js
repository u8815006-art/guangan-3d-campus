/**
 * 廣安國小 3D 虛擬校園 — L 型三層樓校舍建築生成器
 * 嚴格依照民國 78 年 1/100 竣工藍晒圖＋民國 85 年增建圖＋115.04.20 最新各樓層配置＋4 支現場實拍影片建立
 * - 中走廊主樓梯：1F→2F「T 字單進雙出對稱主梯」＋ 2F→3F「蝴蝶形／X 形雙進雙出對稱折返梯」
 * - 東側（A 棟北端）與西側（B 棟西端）端點樓梯：沿東西 X 軸順時針 U 形雙跑折返＋外牆開窗半層平台（3F 不上 4F）
 * - 真實挖空 1.25m 教室門洞（門組全標記 noCollide）、2F/3F 閉合女兒牆、L 型內角白色大鋁窗與磚橘紅走廊頂棚
 */
window.CampusApp = window.CampusApp || {};

window.CampusApp.buildSchoolBuilding = function (scene, tex) {
  const root = new THREE.Group();
  root.name = 'GuanganSchoolBuilding';
  scene.add(root);

  // 分層群組：支援 1:100 模型模式的「切層剖視」
  const floorGroups = {
    1: new THREE.Group(),
    2: new THREE.Group(),
    3: new THREE.Group(),
    roof: new THREE.Group()
  };
  floorGroups[1].name = 'Floor1';
  floorGroups[2].name = 'Floor2';
  floorGroups[3].name = 'Floor3';
  floorGroups.roof.name = 'RoofSolar';
  Object.values(floorGroups).forEach((g) => root.add(g));

  // 共用材質與動態 Canvas 貼圖工具
  function repeatMat(baseTex, rx, ry, roughness = 0.8) {
    const t = baseTex.clone();
    t.needsUpdate = true;
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(rx, ry);
    return new THREE.MeshStandardMaterial({ map: t, roughness });
  }

  function makeBuildingCanvasMat(w, h, drawFn, rx = 1, ry = 1, roughness = 0.65) {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    drawFn(ctx, w, h);
    const t = new THREE.CanvasTexture(canvas);
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(rx, ry);
    t.encoding = THREE.sRGBEncoding;
    t.anisotropy = 4;
    return new THREE.MeshStandardMaterial({ map: t, roughness });
  }

  // 實景新增材質：米黃二丁掛磁磚（1.5F 主梯西牆）、LED 跑馬燈、彩色校徽牆、廣安藝廊、視聽室標牌
  const stairYellowTileMat = makeBuildingCanvasMat(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#8b7b60';
    ctx.fillRect(0, 0, w, h);
    const rows = 16, cols = 4, rh = h / rows, cw = w / cols;
    const pal = ['#dcc58e', '#d3ba80', '#e2cc98', '#cbb074'];
    for (let r = 0; r < rows; r++) {
      const off = (r % 2) * (cw * 0.5);
      for (let c = -1; c <= cols; c++) {
        ctx.fillStyle = pal[(r * 5 + c * 9 + 16) % pal.length];
        ctx.fillRect(c * cw + off + 2, r * rh + 1.5, cw - 3.5, rh - 2.6);
      }
    }
  }, 3, 2, 0.72);

  const ledMarqueeMat = makeBuildingCanvasMat(512, 64, (ctx, w, h) => {
    ctx.fillStyle = '#14171a';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#3a4046';
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, w - 4, h - 4);
    ctx.fillStyle = '#ff4b3e';
    ctx.font = 'bold 28px "Microsoft JhengHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('★ 歡迎蒞臨屏東縣萬丹鄉廣安國民小學 ★', w / 2, h / 2 + 1);
  }, 1, 1, 0.35);

  const schoolEmblemWallMat = makeBuildingCanvasMat(512, 320, (ctx, w, h) => {
    ctx.fillStyle = '#f8f6f0';
    ctx.fillRect(0, 0, w, h);
    const cx = w / 2, cy = 148;
    const petalCols = ['#e53935', '#fb8c00', '#fdd835', '#43a047', '#1e88e5', '#8e24aa'];
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 - Math.PI / 2;
      ctx.save();
      ctx.translate(cx + Math.cos(a) * 52, cy + Math.sin(a) * 52);
      ctx.rotate(a);
      ctx.fillStyle = petalCols[i];
      ctx.beginPath();
      ctx.ellipse(0, 0, 42, 24, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = '#ffd54f';
    ctx.beginPath(); ctx.arc(cx, cy, 28, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1f3a5c';
    ctx.font = 'bold 26px "DFKai-SB", "Microsoft JhengHei", serif';
    ctx.textAlign = 'center';
    ctx.fillText('廣 安 國 小', cx, 276);
  }, 1, 1, 0.7);

  const guanganGalleryMat = makeBuildingCanvasMat(128, 512, (ctx, w, h) => {
    ctx.fillStyle = '#f2eee5';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#2d7a36';
    ctx.font = 'bold 74px "DFKai-SB", "BiauKai", "Microsoft JhengHei", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ['廣', '安', '藝', '廊'].forEach((ch, idx) => {
      ctx.fillText(ch, w / 2, 84 + idx * 112);
    });
  }, 1, 1, 0.72);

  const avPillarSignMat = makeBuildingCanvasMat(160, 420, (ctx, w, h) => {
    ctx.fillStyle = '#f3f1eb';
    ctx.fillRect(0, 0, w, h);
    // 獨輪車標誌（對照 20261211_105437.jpg、635818_0.jpg）
    ctx.strokeStyle = '#f0a62b';
    ctx.lineWidth = 10;
    ctx.fillStyle = '#2a9bc4';
    ctx.beginPath(); ctx.arc(w / 2, 108, 34, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#f0a62b';
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(w / 2, 42); ctx.lineTo(w / 2, 142); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(w / 2 - 22, 40); ctx.lineTo(w / 2 + 26, 46); ctx.stroke();
    ctx.fillStyle = '#1e242b';
    ctx.font = 'bold 54px "DFKai-SB", "Microsoft JhengHei", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ['視', '聽', '室'].forEach((ch, idx) => {
      ctx.fillText(ch, w / 2, 206 + idx * 72);
    });
  }, 1, 1, 0.65);

  function makeAtriumPhotoBannerMat(title, accentHex) {
    return makeBuildingCanvasMat(512, 224, (ctx, w, h) => {
      ctx.fillStyle = '#faf8f2';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = accentHex;
      ctx.fillRect(0, 0, w, 54);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 30px "Microsoft JhengHei", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(title, w / 2, 28);
      const cardCols = ['#4fa3e0', '#f39c4b', '#67c27c', '#e66c6c', '#9b72cf'];
      for (let i = 0; i < 5; i++) {
        const px = 18 + i * 96;
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(px, 70, 84, 134);
        ctx.strokeStyle = '#d4d0c8';
        ctx.lineWidth = 2;
        ctx.strokeRect(px, 70, 84, 134);
        ctx.fillStyle = cardCols[i];
        ctx.fillRect(px + 6, 76, 72, 82);
        ctx.fillStyle = '#7fc26a';
        ctx.fillRect(px + 6, 126, 72, 32);
        ctx.fillStyle = '#ffd966';
        ctx.beginPath(); ctx.arc(px + 24, 96, 9, 0, Math.PI * 2); ctx.fill();
      }
    }, 1, 1, 0.7);
  }

  const atriumNorthBannerMat = makeAtriumPhotoBannerMat('扎根本土  •  多元學習', '#2b7a5b');
  const atriumSouthBannerMat = makeAtriumPhotoBannerMat('飛躍國際  •  放眼世界', '#2a6cb0');

  // 穿堂西排白色大圓柱金色直書對聯（對照 20261211_150520.mp4 36s~48s）
  function makePillarCoupletMat(chars) {
    return makeBuildingCanvasMat(112, 640, (ctx, w, h) => {
      ctx.fillStyle = '#f2f0ec';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#c89e44';
      ctx.lineWidth = 4;
      ctx.strokeRect(10, 10, w - 20, h - 20);
      ctx.fillStyle = '#b8861e';
      ctx.font = 'bold 52px "DFKai-SB", "BiauKai", "Microsoft JhengHei", serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const step = (h - 64) / chars.length;
      chars.forEach((ch, idx) => {
        ctx.fillText(ch, w / 2, 34 + step * (idx + 0.5));
      });
    }, 1, 1, 0.55);
  }
  const coupletNorthMat = makePillarCoupletMat(['勤', '學', '習', '常', '反', '省', '長', '智', '慧']);
  const coupletSouthMat = makePillarCoupletMat(['愛', '清', '潔', '守', '秩', '序', '有', '禮', '貌']);

  const mats = {
    redBrick: (rx, ry) => repeatMat(tex.redBrick, rx, ry, 0.78),
    balcony: (rx) => repeatMat(tex.balconyParapet, rx, 1, 0.75),
    window: (rx, ry) => repeatMat(tex.classroomWindow, rx, ry, 0.25),
    terrazzo: (rx, ry) => repeatMat(tex.terrazzo, rx, ry, 0.65),
    whitePlaster: new THREE.MeshStandardMaterial({ color: 0xefece6, roughness: 0.85 }),
    creamWall: new THREE.MeshStandardMaterial({ color: 0xf4eee0, roughness: 0.88 }),
    columnWhite: new THREE.MeshStandardMaterial({ color: 0xf1f0ec, roughness: 0.6 }),
    columnRed: new THREE.MeshStandardMaterial({ color: 0x8f2c22, roughness: 0.75 }),
    concreteGray: new THREE.MeshStandardMaterial({ color: 0xc2c6ca, roughness: 0.9 }),
    ceilingBlue: new THREE.MeshStandardMaterial({ color: 0xcbe0ec, roughness: 0.9 }),
    corridorOrangeCeiling: new THREE.MeshStandardMaterial({ color: 0xc45a3a, roughness: 0.85 }),
    corridorSkyBlueCeiling: new THREE.MeshStandardMaterial({ color: 0x8ec4e8, roughness: 0.85 }),
    pillarBaseDark: new THREE.MeshStandardMaterial({ color: 0x22262b, roughness: 0.45, metalness: 0.2 }),
    coupletNorth: coupletNorthMat,
    coupletSouth: coupletSouthMat,
    darkMetal: new THREE.MeshStandardMaterial({ color: 0x3b444d, roughness: 0.45, metalness: 0.55 }),
    stainlessRail: new THREE.MeshStandardMaterial({ color: 0xd8e0e6, roughness: 0.22, metalness: 0.85 }),
    woodDesk: new THREE.MeshStandardMaterial({ color: 0xc4955e, roughness: 0.7 }),
    labTable: new THREE.MeshStandardMaterial({ color: 0x2b333a, roughness: 0.5 }),
    stairStep: new THREE.MeshStandardMaterial({ color: 0xd5cec2, roughness: 0.75 }),
    stairAccent: new THREE.MeshStandardMaterial({ color: 0x5d8aa8, roughness: 0.7 }),
    stairGreenDado: new THREE.MeshStandardMaterial({ color: 0x7ca66c, roughness: 0.78 }),
    stairGrayDado: new THREE.MeshStandardMaterial({ color: 0x6c7278, roughness: 0.75 }),
    stairYellowTile: stairYellowTileMat,
    ledMarquee: ledMarqueeMat,
    schoolEmblemWall: schoolEmblemWallMat,
    guanganGallery: guanganGalleryMat,
    avPillarSign: avPillarSignMat,
    atriumNorthBanner: atriumNorthBannerMat,
    atriumSouthBanner: atriumSouthBannerMat,
    greenTerrazzo: new THREE.MeshStandardMaterial({ color: 0x6f8e76, roughness: 0.65 }),
    woodLouver: new THREE.MeshStandardMaterial({ color: 0xba8b54, roughness: 0.7 }),
    bulletinGreen: new THREE.MeshStandardMaterial({ color: 0x2f6e49, roughness: 0.8 }),
    planterGreen: new THREE.MeshStandardMaterial({ color: 0x458b3c, roughness: 0.85 }),
    darkShutter: new THREE.MeshStandardMaterial({ color: 0x343c44, roughness: 0.5, metalness: 0.5 }),
    fireHydrantRed: new THREE.MeshStandardMaterial({ color: 0xc92a2a, roughness: 0.45 }),
    shutterMetal: new THREE.MeshStandardMaterial({ color: 0xd4d2cc, roughness: 0.55, metalness: 0.35 }),
    riserColors: [
      new THREE.MeshStandardMaterial({ color: 0xe67e51, roughness: 0.65 }),
      new THREE.MeshStandardMaterial({ color: 0xf0b849, roughness: 0.65 }),
      new THREE.MeshStandardMaterial({ color: 0x58a67d, roughness: 0.65 }),
      new THREE.MeshStandardMaterial({ color: 0x4b92c8, roughness: 0.65 }),
      new THREE.MeshStandardMaterial({ color: 0x9b72b5, roughness: 0.65 })
    ],
    roofWaterproof: new THREE.MeshStandardMaterial({ color: 0x84988a, roughness: 0.9 }),
    solarPanel: repeatMat(tex.solarPanel, 8, 2, 0.28),
    schoolSign: new THREE.MeshStandardMaterial({ map: tex.schoolSign, roughness: 0.6 }),
    mottoPlaque: new THREE.MeshStandardMaterial({ map: tex.mottoPlaque, roughness: 0.5 }),
    taiwanMural: new THREE.MeshStandardMaterial({ map: tex.taiwanMural, roughness: 0.75 }),
    studentArt: new THREE.MeshStandardMaterial({ map: tex.studentArt, roughness: 0.7 }),
    blackboard: new THREE.MeshStandardMaterial({ map: tex.blackboard, roughness: 0.85 }),
    doorWood: new THREE.MeshStandardMaterial({ color: 0x845a38, roughness: 0.65 }),
    doorFrame: new THREE.MeshStandardMaterial({ color: 0x52341e, roughness: 0.65 }),
    doorGlass: new THREE.MeshStandardMaterial({
      color: 0xbde0f2, roughness: 0.18, metalness: 0.1, transparent: true, opacity: 0.68
    }),
    metalHandle: new THREE.MeshStandardMaterial({ color: 0xd4dae0, roughness: 0.22, metalness: 0.85 }),
    windowSill: new THREE.MeshStandardMaterial({ color: 0xdad5ca, roughness: 0.7 }),
    toiletTile: new THREE.MeshStandardMaterial({ color: 0xdce9ec, roughness: 0.55 }),
    sdgsBanner: new THREE.MeshStandardMaterial({ map: tex.sdgsBanner, roughness: 0.6 }),
    pinkBench: new THREE.MeshStandardMaterial({ color: 0xe68b96, roughness: 0.75 }),
    yellowBench: new THREE.MeshStandardMaterial({ color: 0xefd06b, roughness: 0.75 }),
    elevatorGlass: new THREE.MeshStandardMaterial({ color: 0xaad2e6, roughness: 0.25, metalness: 0.2 })
  };

  // 工具函式：建立方塊並設定陰影
  function addBox(parent, w, h, d, x, y, z, mat, cast = true, receive = true) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = cast;
    mesh.receiveShadow = receive;
    parent.add(mesh);
    return mesh;
  }

  // 輔助函式：建立水平不鏽鋼欄杆（含上橫桿、中橫桿與等距立柱）
  function addStainlessRail(parent, x1, z1, x2, z2, baseY, height = 1.05) {
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    if (len < 0.05) return;
    const cx = (x1 + x2) / 2;
    const cz = (z1 + z2) / 2;
    const isAlongX = Math.abs(dx) >= Math.abs(dz);
    const railW = isAlongX ? len : 0.06;
    const railD = isAlongX ? 0.06 : len;

    addBox(parent, railW, 0.055, railD, cx, baseY + height, cz, mats.stainlessRail, false, false);
    addBox(parent, railW, 0.035, railD, cx, baseY + height * 0.52, cz, mats.stainlessRail, false, false);
    const posts = Math.max(2, Math.round(len / 1.1) + 1);
    for (let i = 0; i < posts; i++) {
      const t = i / (posts - 1);
      addBox(parent, 0.05, height, 0.05, x1 + dx * t, baseY + height / 2, z1 + dz * t, mats.stainlessRail, false, false);
    }
  }

  // 輔助函式：建立沿樓梯斜坡的不鏽鋼扶手（純裝飾與引導，不卡踏面）
  function addSlopedRail(parent, x1, y1, z1, x2, y2, z2, railH = 0.95) {
    const g = new THREE.Group();
    g.userData.noCollide = true;
    const dx = x2 - x1;
    const dy = y2 - y1;
    const dz = z2 - z1;
    const len = Math.hypot(dx, dy, dz);
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, len, 8), mats.stainlessRail);
    const p1 = new THREE.Vector3(x1, y1 + railH, z1);
    const p2 = new THREE.Vector3(x2, y2 + railH, z2);
    bar.position.copy(p1).add(p2).multiplyScalar(0.5);
    const dir = new THREE.Vector3().subVectors(p2, p1).normalize();
    bar.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    g.add(bar);

    const posts = 4;
    for (let i = 0; i <= posts; i++) {
      const t = i / posts;
      const px = x1 + dx * t;
      const py = y1 + dy * t;
      const pz = z1 + dz * t;
      addBox(g, 0.04, railH, 0.04, px, py + railH / 2, pz, mats.stainlessRail, false, false);
    }
    parent.add(g);
  }

  // 樓層高程
  const H = 3.6;
  const HALF_H = 1.8;
  const Y1 = 0.45;
  const Y1_5 = Y1 + HALF_H;  // 2.25
  const Y2 = Y1 + H;         // 4.05
  const Y2_5 = Y2 + HALF_H;  // 5.85
  const Y3 = Y1 + H * 2;     // 7.65
  const YROOF = Y1 + H * 3;  // 11.25

  // ---------------------------------------------------------------------------
  // 輔助函式：立體深木色門框 ＋ 向內推開約 35 度微開木門扇（全組標記 noCollide 可穿透！）
  // ---------------------------------------------------------------------------
  function buildDoorAssembly(parent, cx, baseY, cz, doorW, doorH, wallT, doorSide, hingeSide, openAngleRad = 0.61, whiteGlassStyle = false) {
    const doorGroup = new THREE.Group();
    doorGroup.userData.noCollide = true;
    doorGroup.position.set(cx, baseY, cz);
    if (doorSide === 'N') doorGroup.rotation.y = 0;
    else if (doorSide === 'W') doorGroup.rotation.y = Math.PI / 2;
    else if (doorSide === 'E') doorGroup.rotation.y = -Math.PI / 2;
    else if (doorSide === 'S') doorGroup.rotation.y = Math.PI;
    parent.add(doorGroup);

    const frameD = wallT + 0.05;
    const jambW = 0.06;
    const headerH = 0.07;
    const frameMat = whiteGlassStyle ? mats.columnWhite : mats.doorFrame;
    const leafMat = whiteGlassStyle ? mats.columnWhite : mats.doorWood;

    // 立體門框（左右門柱＋上楣）
    addBox(doorGroup, jambW, doorH, frameD, -doorW / 2 + jambW / 2, doorH / 2, 0, frameMat);
    addBox(doorGroup, jambW, doorH, frameD, doorW / 2 - jambW / 2, doorH / 2, 0, frameMat);
    addBox(doorGroup, doorW, headerH, frameD, 0, doorH - headerH / 2, 0, frameMat);

    // 半開立體門扇
    const leafW = doorW - jambW * 2 - 0.01;
    const leafH = doorH - headerH - 0.01;
    const leafT = 0.052;
    const pivot = new THREE.Group();
    pivot.userData.noCollide = true;
    const dir = -hingeSide;
    pivot.position.set(hingeSide * (doorW / 2 - jambW), 0, 0.03);
    pivot.rotation.y = hingeSide * openAngleRad;
    doorGroup.add(pivot);

    const lowerH = whiteGlassStyle ? 0.22 : 1.08;
    const topRailH = 0.22;
    const glassH = leafH - lowerH - topRailH;
    const stileW = whiteGlassStyle ? 0.11 : 0.16;
    const glassW = Math.max(0.28, leafW - stileW * 2);
    const midX = dir * (leafW / 2);

    addBox(pivot, leafW, lowerH, leafT, midX, lowerH / 2 + 0.01, 0, leafMat);
    addBox(pivot, stileW, glassH, leafT, dir * (stileW / 2), lowerH + glassH / 2 + 0.01, 0, leafMat);
    addBox(pivot, stileW, glassH, leafT, dir * (leafW - stileW / 2), lowerH + glassH / 2 + 0.01, 0, leafMat);
    addBox(pivot, leafW, topRailH, leafT, midX, leafH - topRailH / 2, 0, leafMat);
    addBox(pivot, glassW, glassH, 0.02, midX, lowerH + glassH / 2 + 0.01, 0, mats.doorGlass, false, false);
    addBox(pivot, glassW, 0.04, 0.038, midX, whiteGlassStyle ? 1.04 : (lowerH + glassH / 2 + 0.01), 0, frameMat, false, false);
    if (!whiteGlassStyle) {
      addBox(pivot, 0.032, glassH, 0.035, midX, lowerH + glassH / 2 + 0.01, 0, frameMat, false, false);
    }

    const handleX = dir * (leafW - 0.1);
    addBox(pivot, 0.045, 0.16, 0.068, handleX, 0.98, 0, mats.metalHandle, false, false);
    addBox(pivot, 0.11, 0.026, 0.026, handleX - dir * 0.04, 0.98, 0.055, mats.metalHandle, false, false);
    addBox(pivot, 0.11, 0.026, 0.026, handleX - dir * 0.04, 0.98, -0.055, mats.metalHandle, false, false);
    addBox(pivot, 0.03, 0.1, 0.06, dir * 0.015, 0.36, 0, mats.metalHandle, false, false);
    addBox(pivot, 0.03, 0.1, 0.06, dir * 0.015, leafH - 0.34, 0, mats.metalHandle, false, false);
  }

  // ---------------------------------------------------------------------------
  // 輔助函式：分段建構「教室走廊側牆壁」（前後 1.25m 真門洞徹底留空，矮牆僅在兩門之間！）
  // ---------------------------------------------------------------------------
  function buildCorridorWallWithDoors(parent, cx, baseY, cz, wallLen, wallT, doorSide, whiteGlassStyle = false) {
    const doorW = 1.25;
    const doorH = 2.25;
    const kneeH = 0.95;
    const winH = 1.85;
    const topWinH = H - (kneeH + winH); // 0.80m
    const lintelH = H - doorH;          // 1.35m

    const endPier = wallLen <= 5.5 ? 0.25 : (wallLen >= 11.5 ? 0.65 : 0.40);
    const midW = wallLen - 2 * (endPier + doorW);
    const d1 = -wallLen / 2 + endPier + doorW / 2;
    const d2 = wallLen / 2 - endPier - doorW / 2;

    const isAlongX = doorSide === 'N' || doorSide === 'S';
    function placeSeg(segLen, segH, segT, offsetAlong, yCenter, mat, cast = true, receive = true) {
      if (isAlongX) {
        addBox(parent, segLen, segH, segT, cx + offsetAlong, baseY + yCenter, cz, mat, cast, receive);
      } else {
        addBox(parent, segT, segH, segLen, cx, baseY + yCenter, cz + offsetAlong, mat, cast, receive);
      }
    }

    placeSeg(endPier, H, wallT, -wallLen / 2 + endPier / 2, H / 2, mats.creamWall);
    placeSeg(endPier, H, wallT, wallLen / 2 - endPier / 2, H / 2, mats.creamWall);
    placeSeg(doorW, lintelH, wallT, d1, doorH + lintelH / 2, mats.creamWall);
    placeSeg(doorW, lintelH, wallT, d2, doorH + lintelH / 2, mats.creamWall);

    if (midW > 0.2) {
      placeSeg(midW, kneeH, wallT, 0, kneeH / 2, mats.creamWall);
      placeSeg(midW + 0.04, 0.05, wallT + 0.04, 0, kneeH + 0.01, mats.windowSill, false, true);
      const winRep = Math.max(1, Math.round(midW / 2.0));
      placeSeg(midW, winH, 0.1, 0, kneeH + winH / 2, mats.window(winRep, 1), false, false);
      placeSeg(midW, topWinH, wallT, 0, kneeH + winH + topWinH / 2, mats.creamWall);
    }

    let hinge1 = -1;
    let hinge2 = 1;
    if (doorSide === 'W') {
      hinge1 = 1;
      hinge2 = -1;
    }
    if (isAlongX) {
      buildDoorAssembly(parent, cx + d1, baseY, cz, doorW, doorH, wallT, doorSide, hinge1, 0.61, whiteGlassStyle);
      buildDoorAssembly(parent, cx + d2, baseY, cz, doorW, doorH, wallT, doorSide, hinge2, 0.61, whiteGlassStyle);
    } else {
      buildDoorAssembly(parent, cx, baseY, cz + d1, doorW, doorH, wallT, doorSide, hinge1, 0.61, whiteGlassStyle);
      buildDoorAssembly(parent, cx, baseY, cz + d2, doorW, doorH, wallT, doorSide, hinge2, 0.61, whiteGlassStyle);
    }
  }

  // ---------------------------------------------------------------------------
  // 輔助函式：分段建構「深紅二丁掛磁磚外牆＋田字大窗」
  // ---------------------------------------------------------------------------
  function buildBrickWindowWall(parent, cx, baseY, cz, wallLen, wallT, isAlongX) {
    const kneeH = 0.95;
    const winH = 1.85;
    const topH = H - (kneeH + winH);
    const sidePier = Math.min(0.7, wallLen * 0.16);
    const winW = wallLen - sidePier * 2;
    const brickRepX = Math.max(1, wallLen / 2.5);

    function placeSeg(segLen, segH, segT, offsetAlong, yCenter, mat, cast = true, receive = true) {
      if (isAlongX) {
        addBox(parent, segLen, segH, segT, cx + offsetAlong, baseY + yCenter, cz, mat, cast, receive);
      } else {
        addBox(parent, segT, segH, segLen, cx, baseY + yCenter, cz + offsetAlong, mat, cast, receive);
      }
    }

    placeSeg(wallLen, kneeH, wallT, 0, kneeH / 2, mats.redBrick(brickRepX, 0.5));
    placeSeg(sidePier, winH, wallT, -wallLen / 2 + sidePier / 2, kneeH + winH / 2, mats.redBrick(0.4, 0.9));
    placeSeg(sidePier, winH, wallT, wallLen / 2 - sidePier / 2, kneeH + winH / 2, mats.redBrick(0.4, 0.9));
    const winRep = Math.max(1, Math.round(winW / 1.95));
    placeSeg(winW, winH, 0.12, 0, kneeH + winH / 2, mats.window(winRep, 1), false, false);
    placeSeg(wallLen, topH, wallT, 0, kneeH + winH + topH / 2, mats.redBrick(brickRepX, 0.45));
  }

  // ---------------------------------------------------------------------------
  // 輔助函式：繪製一間完整教室外殼，並呼叫 classrooms.js 建立差異化內裝
  // ---------------------------------------------------------------------------
  function buildClassroom(parent, roomSpec) {
    const { cx, baseY, cz, lenX, lenZ, orient } = roomSpec;
    const doorSide = roomSpec.doorSide || (orient === 'EW' ? 'N' : 'W');
    const wallT = 0.22;

    addBox(parent, lenX, 0.16, lenZ, cx, baseY - 0.08, cz, mats.terrazzo(lenX / 3, lenZ / 3), false, true);

    if (orient === 'EW') {
      addBox(parent, wallT, H, lenZ, cx - lenX / 2, baseY + H / 2, cz, mats.creamWall);
      addBox(parent, wallT, H, lenZ, cx + lenX / 2, baseY + H / 2, cz, mats.creamWall);
      buildCorridorWallWithDoors(parent, cx, baseY, cz - lenZ / 2, lenX, wallT, 'N');
      buildBrickWindowWall(parent, cx, baseY, cz + lenZ / 2, lenX, wallT, true);
    } else {
      addBox(parent, lenX, H, wallT, cx, baseY + H / 2, cz - lenZ / 2, mats.creamWall);
      addBox(parent, lenX, H, wallT, cx, baseY + H / 2, cz + lenZ / 2, mats.creamWall);
      if (doorSide === 'E') {
        buildCorridorWallWithDoors(parent, cx + lenX / 2, baseY, cz, lenZ, wallT, 'E');
        buildBrickWindowWall(parent, cx - lenX / 2, baseY, cz, lenZ, wallT, false);
        addBox(parent, lenX + 0.12, H, 0.14, cx, baseY + H / 2, cz - lenZ / 2 - 0.06, mats.redBrick(3.0, 1.5));
      } else {
        buildCorridorWallWithDoors(parent, cx - lenX / 2, baseY, cz, lenZ, wallT, 'W', roomSpec.type === 'av');
        buildBrickWindowWall(parent, cx + lenX / 2, baseY, cz, lenZ, wallT, false);
      }
    }

    if (window.CampusApp && typeof window.CampusApp.buildRoomInterior === 'function') {
      window.CampusApp.buildRoomInterior(parent, { ...roomSpec, doorSide }, mats);
    }
  }

  // ---------------------------------------------------------------------------
  // ★ 實景重構：東側（A 棟北端）與西側（B 棟西端）端點樓梯（對照 20261211_105321.mp4＋藍晒圖）
  // 兩座端點梯成 180° 旋轉對稱：皆沿東西 X 軸順時針 U 形雙跑折返、半層平台靠外牆開窗，3F 不建 3F→4F！
  // ---------------------------------------------------------------------------
  function buildEndStairAndToilet(parent, cx, baseY, cz, widthX, stairLen, toiletLen, dir, floorNum) {
    const isN = dir === 'N';
    const sMidZ = isN ? (cz - stairLen / 2) : (cz + stairLen / 2);
    const tMidZ = isN ? (cz - stairLen - toiletLen / 2) : (cz + stairLen + toiletLen / 2);

    // 建立端點樓梯局部群組：
    // 局部座標定義（對齊 dir === 'N'，dir === 'W' 旋轉 Math.PI 自動達成 180° 旋轉對稱！）：
    // - Local X ∈ [-3.75, +3.75]：-3.75 為走廊入口側、+3.75 為外牆（半層平台開窗側）
    // - Local Z ∈ [-1.75, +1.75]：-1.75 為廁所側（第 1 跑往上）、+1.75 為教室側（第 2 跑折返出走廊）
    // 驗證世界座標：
    // - A 棟北端 (dir:'N', cx=-0.75, sMidZ=-33.60, rotY=0):
    //     入口玄關 X∈[-4.50, -3.50], 第 1 跑 Z∈[-35.25,-33.65] X:-3.50→+0.30, 平台 X∈[+0.30,+2.90], 第 2 跑 Z∈[-33.55,-31.95] X:+0.30→-3.50
    // - B 棟西端 (dir:'W', cx=-50.85, sMidZ=+7.00, rotY=PI):
    //     入口玄關 X∈[-48.10, -47.10], 第 1 跑 Z∈[+7.05,+8.65] X:-48.10→-51.90, 平台 X∈[-54.50,-51.90], 第 2 跑 Z∈[+5.35,+6.95] X:-51.90→-48.10
    const sg = new THREE.Group();
    sg.name = `EndStair_${dir}_${floorNum}F`;
    sg.position.set(cx, baseY, sMidZ);
    sg.rotation.y = isN ? 0 : Math.PI;
    parent.add(sg);

    const halfX = widthX / 2;  // 3.75
    const halfZ = stairLen / 2; // 1.75
    const wallT = 0.22;

    // 1. 樓板配置：1F 全鋪底層地坪；2F/3F 僅鋪走廊側玄關 1.0m（X∈[-3.75,-2.75]），梯井留空絕不封死！
    const floorGrp = new THREE.Group();
    floorGrp.userData.noCollide = true;
    sg.add(floorGrp);
    if (floorNum === 1) {
      addBox(floorGrp, widthX, 0.16, stairLen, 0, -0.08, 0, mats.terrazzo(2.5, 1.5), false, true);
    } else {
      addBox(floorGrp, 1.05, 0.18, stairLen, -halfX + 0.525, -0.09, 0, mats.terrazzo(0.6, 1.5), false, true);
    }

    // 2. 外牆（Local X = +halfX）：下段紅磚＋半層平台高採光橫窗＋上段紅磚（對照 105321.mp4 藝廊平台窗！）
    addBox(sg, wallT, 1.85, stairLen, halfX, 0.925, 0, mats.redBrick(1.4, 0.8));
    addBox(sg, 0.12, 1.15, stairLen - 0.7, halfX, 2.425, 0, mats.window(2, 1), false, false);
    addBox(sg, wallT, 1.15, 0.35, halfX, 2.425, -halfZ + 0.175, mats.redBrick(0.25, 0.5));
    addBox(sg, wallT, 1.15, 0.35, halfX, 2.425, halfZ - 0.175, mats.redBrick(0.25, 0.5));
    addBox(sg, wallT, H - 3.0, stairLen, halfX, 3.0 + (H - 3.0) / 2, 0, mats.redBrick(1.4, 0.3));

    // 室內牆面實景草綠腰壁（高 1.15m）＋米白上牆＋藝廊掛畫裝飾
    const decorGrp = new THREE.Group();
    decorGrp.userData.noCollide = true;
    sg.add(decorGrp);
    addBox(decorGrp, 0.03, 1.25, stairLen - 0.24, halfX - 0.12, 0.625, 0, mats.stairGreenDado, false, true);
    addBox(decorGrp, widthX - 0.24, 1.25, 0.03, 0, 0.625, -halfZ + 0.12, mats.stairGreenDado, false, true);
    addBox(decorGrp, widthX - 0.24, 1.25, 0.03, 0, 0.625, halfZ - 0.12, mats.stairGreenDado, false, true);
    // 藝廊平台上方掛畫點綴（1F/2F 平台高度）
    if (floorNum < 3) {
      addBox(decorGrp, 0.95, 0.68, 0.04, 2.2, HALF_H + 1.45, -halfZ + 0.14, mats.studentArt, false, false);
      addBox(decorGrp, 0.95, 0.68, 0.04, 2.2, HALF_H + 1.45, halfZ - 0.14, mats.studentArt, false, false);
    }

    // 3. 1F 走廊入口特色細節：鐵捲門箱、廣安藝廊柱字、以及梯下儲藏室白牆白門（防誤入第 2 跑梯底）
    if (floorNum === 1) {
      addBox(decorGrp, 0.28, 0.68, stairLen - 0.2, -halfX, H - 0.38, 0, mats.shutterMetal, false, false);
      if (isN) {
        addBox(decorGrp, 0.03, 1.85, 0.42, -halfX - 0.12, 2.05, -halfZ + 0.22, mats.guanganGallery, false, false);
      }
      // 梯下儲藏室封閉白牆與白門（位於第 2 跑下方 Z ∈ [+0.05, +1.75]）
      addBox(sg, 0.18, 2.45, halfZ - 0.08, -halfX + 0.09, 1.225, halfZ / 2 + 0.04, mats.whitePlaster);
      addBox(decorGrp, 0.05, 2.0, 0.88, -halfX - 0.02, 1.0, halfZ / 2 + 0.08, mats.creamWall, false, false);
      addBox(decorGrp, 0.06, 0.12, 0.06, -halfX - 0.05, 0.96, halfZ / 2 - 0.26, mats.metalHandle, false, false);
    }

    // 4. 2F 與 3F 出口處紅色消防栓箱（對照 105321.mp4 出口左側牆）
    if (floorNum >= 2) {
      addBox(decorGrp, 0.16, 0.78, 0.46, -halfX + 0.18, 1.35, halfZ - 0.16, mats.fireHydrantRed, false, false);
    }

    // 5. 樓梯踏步與半層平台（僅 1F→2F 與 2F→3F 建梯；3F 不上 4F，改設梯井安全護欄！）
    if (floorNum < 3) {
      const walkGrp = new THREE.Group();
      walkGrp.userData.noCollide = true;
      sg.add(walkGrp);

      const steps = 10;
      const runStartX = -2.75; // 對應世界 A:-3.50 / B:-48.10
      const runEndX = 1.05;    // 對應世界 A:+0.30 / B:-51.90（跑長 3.80m，每級深 0.38m）
      const stepD = (runEndX - runStartX) / steps; // 0.38m
      const stepH = HALF_H / steps;                // 0.18m

      // 第 1 跑（靠廁所半側 Z ∈ [-1.65, -0.05]，寬 1.60m）：由 -2.75 往 +1.05 爬升至 HALF_H
      for (let i = 0; i < steps; i++) {
        const sx = runStartX + (i + 0.5) * stepD;
        const syTop = (i + 1) * stepH;
        addBox(walkGrp, stepD + 0.02, stepH + 0.04, 1.60, sx, syTop - stepH / 2, -0.85, mats.stairStep, false, true);
      }

      // 外牆側半層藝廊大平台（X ∈ [+1.05, +3.65]，Z ∈ [-1.65, +1.65]，頂面 Y = HALF_H = 1.80）
      addBox(walkGrp, 2.60, 0.20, 3.30, 2.35, HALF_H - 0.10, 0, mats.terrazzo(1.5, 2), false, true);

      // 第 2 跑（靠教室半側 Z ∈ [+0.05, +1.65]，寬 1.60m）：由 +1.05 折返往 -2.75 爬升至 H
      for (let i = 0; i < steps; i++) {
        const sx = runEndX - (i + 0.5) * stepD;
        const syTop = HALF_H + (i + 1) * stepH;
        addBox(walkGrp, stepD + 0.02, stepH + 0.04, 1.60, sx, syTop - stepH / 2, 0.85, mats.stairStep, false, true);
      }

      // 兩跑中央斜向不鏽鋼扶手（Z = 0）
      addSlopedRail(sg, runStartX, 0, -0.05, runEndX, HALF_H, -0.05, 0.92);
      addSlopedRail(sg, runEndX, HALF_H, 0.05, runStartX, H, 0.05, 0.92);
      // 外牆側半層平台矮欄點綴
      addSlopedRail(sg, runStartX, 0, -1.62, runEndX, HALF_H, -1.62, 0.88);
      addSlopedRail(sg, runEndX, HALF_H, 1.62, runStartX, H, 1.62, 0.88);
    } else {
      // 3F 頂層：不建 3F→4F 樓梯！在梯井開口（X=-2.75 靠廁所半側 Z∈[-1.68, 0.02] 與中央分隔）設 1.05m 金屬安全護欄
      addStainlessRail(sg, -2.75, -1.68, -2.75, 0.02, 0, 1.05);
      addStainlessRail(sg, -2.75, 0.02, 1.05, 0.02, 0, 1.05);
    }

    // 6. 串接 toilets.js 建立端點實景廁所（1F~3F 共 6 座）
    if (window.CampusApp && typeof window.CampusApp.buildToiletUnit === 'function') {
      window.CampusApp.buildToiletUnit(parent, {
        cx, baseY, cz: tMidZ, widthX, depthZ: toiletLen, dir, floor: floorNum, height: H
      }, mats);
    }
  }

  // ---------------------------------------------------------------------------
  // ★ 實景重構：中走廊主樓梯（對照 20261211_105639.mp4！）
  //   - 1F → 2F：T 字單進雙出對稱主梯（中央寬直梯 → 1.5F 米黃磁磚大平台 → 西排南北雙分岔出 2F）
  //   - 2F → 3F：蝴蝶形／X 形雙進雙出對稱折返梯（東排南北對向入中央 2.5F 大平台 → 西排南北雙分岔出 3F）
  // ---------------------------------------------------------------------------
  function buildCentralMainStair1F(parent) {
    const walkGrp = new THREE.Group();
    walkGrp.name = 'CentralMainStair_1F_to_2F';
    walkGrp.userData.noCollide = true;
    parent.add(walkGrp);

    // 1. 第 1 跑（中央寬直梯，1F→1.5F）：X: -3.70 → -6.40（10 級，每級深 0.27m、高 0.18m），Z ∈ [-1.50, +1.50]（寬 3.0m）
    //    起點收至 -3.70 確保穿過 2F 空中走廊西緣 (X=-5.58) 下方時保有 2.15m 充裕淨高絕不撞頭！
    const steps1 = 10;
    const xStart1 = -3.70;
    const xEnd1 = -6.40;
    const stepD1 = (xStart1 - xEnd1) / steps1; // 0.27m
    const stepH = HALF_H / steps1;             // 0.18m
    for (let i = 0; i < steps1; i++) {
      const sx = xStart1 - (i + 0.5) * stepD1;
      const syTop = Y1 + (i + 1) * stepH;
      // 實心踏步＋彩色勵志立面踢面
      addBox(walkGrp, stepD1 + 0.02, syTop - Y1, 3.0, sx, Y1 + (syTop - Y1) / 2, 0, mats.stairStep, true, true);
      addBox(walkGrp, 0.03, stepH - 0.03, 2.94, sx + stepD1 / 2 + 0.005, syTop - stepH / 2, 0, mats.riserColors[i % mats.riserColors.length], false, false);
    }
    // 第 1 跑雙側不鏽鋼橢圓環扶手（Z = ±1.54）
    addSlopedRail(parent, xStart1, Y1, -1.54, xEnd1, Y1_5, -1.54, 0.96);
    addSlopedRail(parent, xStart1, Y1, 1.54, xEnd1, Y1_5, 1.54, 0.96);

    // 2. 1.5F 中央轉折大平台：X ∈ [-8.38, -6.40]（寬 1.98m），Z ∈ [-1.50, +1.50]（長 3.0m），頂面 Y = 2.25
    addBox(walkGrp, 1.98, 0.22, 3.0, -7.39, Y1_5 - 0.11, 0, mats.terrazzo(1.5, 2), true, true);
    // 平台下方支撐柱（不影響 1F 動線）
    addBox(parent, 0.28, HALF_H, 0.28, -6.55, Y1 + HALF_H / 2, -1.35, mats.whitePlaster);
    addBox(parent, 0.28, HALF_H, 0.28, -6.55, Y1 + HALF_H / 2, 1.35, mats.whitePlaster);

    // 1.5F 西牆（貼於 B 棟 1F 值夜室東面 X = -8.38）：全幅米黃二丁掛磁磚＋標語掛畫（對照 105639.mp4；背牆已有實體碰撞故表貼標記 noCollide）
    addBox(walkGrp, 0.04, H, 7.4, -8.37, Y1 + H / 2, 0, mats.stairYellowTile, false, true);
    addBox(walkGrp, 0.04, 1.1, 2.2, -8.33, Y1_5 + 1.35, 0, mats.studentArt, false, false);

    // 3. 第 2 跑（西排南北對稱雙分岔，1.5F→2F）：X ∈ [-8.38, -6.98]（寬 1.40m），10 級，Y: 2.25 → 4.05
    //    - 北分支：Z: -1.50 → -4.20（往北 -Z 升，出 2F 北梯廳）
    //    - 南分支：Z: +1.50 → +4.20（往南 +Z 升，出 2F 南梯廳）
    const steps2 = 10;
    const zRun2 = 4.20 - 1.50; // 2.70m
    const stepD2 = zRun2 / steps2; // 0.27m
    for (let i = 0; i < steps2; i++) {
      const syTop = Y1_5 + (i + 1) * stepH;
      const zN = -1.50 - (i + 0.5) * stepD2;
      const zS = 1.50 + (i + 0.5) * stepD2;
      addBox(walkGrp, 1.40, stepH + 0.06, stepD2 + 0.02, -7.68, syTop - stepH / 2, zN, mats.stairStep, true, true);
      addBox(walkGrp, 1.40, stepH + 0.06, stepD2 + 0.02, -7.68, syTop - stepH / 2, zS, mats.stairStep, true, true);
    }
    // 西排雙分支東側斜向不鏽鋼扶手（X = -6.95）
    addSlopedRail(parent, -6.95, Y1_5, -1.50, -6.95, Y2, -4.20, 0.95);
    addSlopedRail(parent, -6.95, Y1_5, 1.50, -6.95, Y2, 4.20, 0.95);
  }

  function buildCentralMainStair2F(parent) {
    const walkGrp = new THREE.Group();
    walkGrp.name = 'CentralMainStair_2F_to_3F';
    walkGrp.userData.noCollide = true;
    parent.add(walkGrp);

    const steps = 10;
    const stepH = HALF_H / steps; // 0.18m
    const zRun = 4.20 - 1.30;     // 2.90m
    const stepD = zRun / steps;   // 0.29m

    // 1. 第 1 跑（東排，臨 2F 中廊挑空，2F→2.5F）：X ∈ [-6.88, -5.58]（寬 1.30m）
    //    - 北進梯：Z: -4.20 → -1.30（往南 +Z 升）
    //    - 南進梯：Z: +4.20 → +1.30（往北 -Z 升）
    for (let i = 0; i < steps; i++) {
      const syTop = Y2 + (i + 1) * stepH;
      const zN = -4.20 + (i + 0.5) * stepD;
      const zS = 4.20 - (i + 0.5) * stepD;
      addBox(walkGrp, 1.30, stepH + 0.06, stepD + 0.02, -6.23, syTop - stepH / 2, zN, mats.stairStep, true, true);
      addBox(walkGrp, 1.30, stepH + 0.06, stepD + 0.02, -6.23, syTop - stepH / 2, zS, mats.stairStep, true, true);
    }
    // 東排臨中廊挑空面不鏽鋼雙側扶手（X = -5.58 與中央分道 X = -6.93）
    addSlopedRail(parent, -5.58, Y2, -4.20, -5.58, Y2_5, -1.30, 0.98);
    addSlopedRail(parent, -5.58, Y2, 4.20, -5.58, Y2_5, 1.30, 0.98);
    addSlopedRail(parent, -6.93, Y2, -4.20, -6.93, Y2_5, -1.30, 0.95);
    addSlopedRail(parent, -6.93, Y2, 4.20, -6.93, Y2_5, 1.30, 0.95);

    // 2. 2.5F 中央匯合大平台：X ∈ [-8.38, -5.58]（寬 2.80m，貫通東西兩排），Z ∈ [-1.30, +1.30]（長 2.60m），Y = 5.85
    addBox(walkGrp, 2.80, 0.22, 2.60, -6.98, Y2_5 - 0.11, 0, mats.terrazzo(2, 2), true, true);
    // 2.5F 平台東緣臨中廊挑空安全護欄（X = -5.58, Z ∈ [-1.30, +1.30]）
    addStainlessRail(parent, -5.58, -1.30, -5.58, 1.30, Y2_5, 1.05);

    // 2.5F 西牆（貼於 B 棟 2F 三年甲班東牆 X = -8.38）：下段深灰磨石子腰牆＋上段白牆（對照 105639.mp4）
    addBox(walkGrp, 0.04, 1.25, 7.4, -8.37, Y2 + 0.625, 0, mats.stairGrayDado, false, true);
    addBox(walkGrp, 0.04, 1.25, 7.4, -8.37, Y2_5 + 0.625, 0, mats.stairGrayDado, false, true);

    // 3. 第 2 跑（西排，靠 B 棟教室東牆，2.5F→3F）：X ∈ [-8.38, -6.98]（寬 1.40m）
    //    - 北出梯：Z: -1.30 → -4.20（往北 -Z 升，出 3F 北梯廳）
    //    - 南出梯：Z: +1.30 → +4.20（往南 +Z 升，出 3F 南梯廳）
    for (let i = 0; i < steps; i++) {
      const syTop = Y2_5 + (i + 1) * stepH;
      const zN = -1.30 - (i + 0.5) * stepD;
      const zS = 1.30 + (i + 0.5) * stepD;
      addBox(walkGrp, 1.40, stepH + 0.06, stepD + 0.02, -7.68, syTop - stepH / 2, zN, mats.stairStep, true, true);
      addBox(walkGrp, 1.40, stepH + 0.06, stepD + 0.02, -7.68, syTop - stepH / 2, zS, mats.stairStep, true, true);
    }
    // 西排雙出梯東側斜向不鏽鋼扶手（X = -6.95）
    addSlopedRail(parent, -6.95, Y2_5, -1.30, -6.95, Y3, -4.20, 0.96);
    addSlopedRail(parent, -6.95, Y2_5, 1.30, -6.95, Y3, 4.20, 0.96);
  }

  // ---------------------------------------------------------------------------
  // 1F 主體（依 115.04.20 最新平面圖與實景影片配置）
  // ---------------------------------------------------------------------------
  const f1 = floorGroups[1];

  // 全棟 1F 基座台階（+0.45m，標記 noCollide）
  const baseSlabGroup = new THREE.Group();
  baseSlabGroup.userData.noCollide = true;
  f1.add(baseSlabGroup);
  addBox(baseSlabGroup, 13.8, Y1, 28.2, -0.2, Y1 / 2, 0, mats.concreteGray, false, true);
  addBox(baseSlabGroup, 10.6, Y1, 25.6, -1.8, Y1 / 2, -26.4, mats.concreteGray, false, true);
  addBox(baseSlabGroup, 43.0, Y1, 13.0, -25.8, Y1 / 2, 0, mats.concreteGray, false, true);
  addBox(baseSlabGroup, 10.6, Y1, 17.2, -49.6, Y1 / 2, 4.2, mats.concreteGray, false, true);

  // 1F 穿堂（中廊）：X ∈ [-4.5, +4.5], Z ∈ [-6.35, +6.35]（全開闊穿堂，無紅色柱子！）
  addBox(f1, 9.0, 0.14, 12.7, 0, Y1 - 0.07, 0, mats.terrazzo(4, 5), false, true);

  // ★ 穿堂兩排「貫穿 1F → 2F 頂（Y1=0.45 → Y3=7.65）」實景白色大圓柱（1F 下半段，與 2F 上半段同軸無縫密合！）
  // (a) 西排 2 根「對聯白瓷磚大圓柱」（-3.20, ±4.60），半徑 0.40m＋深黑圓底座＋金色直書對聯
  [
    { z: -4.6, couplet: mats.coupletNorth },
    { z: 4.6, couplet: mats.coupletSouth }
  ].forEach(({ z, couplet }) => {
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.45, 0.30, 20), mats.pillarBaseDark);
    base.position.set(-3.2, Y1 + 0.15, z);
    base.receiveShadow = true;
    f1.add(base);
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.40, 0.40, H - 0.30, 22), mats.columnWhite);
    col.position.set(-3.2, Y1 + 0.30 + (H - 0.30) / 2, z);
    col.castShadow = true;
    col.receiveShadow = true;
    f1.add(col);
    // 面向東（+X 校門）之金色立體直書對聯
    const cMesh = addBox(f1, 0.03, 2.45, 0.34, -2.79, Y1 + 2.02, z, couplet, false, false);
    cMesh.userData.noCollide = true;
  });
  // (b) 東排 4 根「正面羅馬白色大圓柱」（X = +4.50, Z = ±5.20, ±3.00，兩兩成對留出 6m 氣派大跨距入口！）
  [-5.2, -3.0, 3.0, 5.2].forEach((pz) => {
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.43, 0.30, 20), mats.pillarBaseDark);
    base.position.set(4.5, Y1 + 0.15, pz);
    base.receiveShadow = true;
    f1.add(base);
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, H - 0.30, 22), mats.columnWhite);
    col.position.set(4.5, Y1 + 0.30 + (H - 0.30) / 2, pz);
    col.castShadow = true;
    col.receiveShadow = true;
    f1.add(col);
  });

  // 1F 穿堂南北牆面實景裝飾（木條斜雨庇玻璃佈告欄＋綠海報牆＋靠牆長椅，中央保持超大開闊空間！）
  const lobbyDecor = new THREE.Group();
  lobbyDecor.userData.noCollide = true;
  f1.add(lobbyDecor);
  [-6.22, 6.22].forEach((wz) => {
    const signZ = wz < 0 ? 1 : -1;
    // 綠色海報牆底＋玻璃佈告欄木框＋斜雨庇
    addBox(lobbyDecor, 4.8, 1.55, 0.06, 0.8, Y1 + 1.48, wz, mats.bulletinGreen, false, false);
    addBox(lobbyDecor, 4.4, 1.15, 0.08, 0.8, Y1 + 1.52, wz + signZ * 0.03, mats.studentArt, false, false);
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.08, 0.55), mats.woodDesk);
    canopy.position.set(0.8, Y1 + 2.38, wz + signZ * 0.24);
    canopy.rotation.x = signZ * 0.24;
    lobbyDecor.add(canopy);
    // 貼牆木長椅
    addBox(lobbyDecor, 2.4, 0.44, 0.42, 0.8, Y1 + 0.22, wz + signZ * 0.28, mats.woodDesk, false, true);
  });
  // 白底彩色花瓣校徽彩繪（貼於主梯南側通道牆面）
  addBox(lobbyDecor, 2.6, 1.65, 0.04, -5.6, Y1 + 1.78, 6.22, mats.schoolEmblemWall, false, false);
  // 粉紅／淡黃休憩桌移至主樓梯兩側旁，還原穿堂中央大空間
  addBox(f1, 1.4, 0.72, 0.85, -4.8, Y1 + 0.36, -3.6, mats.pinkBench, false, true);
  addBox(f1, 1.4, 0.72, 0.85, -4.8, Y1 + 0.36, 3.6, mats.yellowBench, false, true);

  // ★ 氣派「白色四柱羅馬玄關門廊」（跨越 1F～2F）
  const porticoGroup = new THREE.Group();
  f1.add(porticoGroup);
  const porticoStepsGroup = new THREE.Group();
  porticoStepsGroup.userData.noCollide = true;
  porticoGroup.add(porticoStepsGroup);
  addBox(porticoStepsGroup, 4.2, Y1, 12.4, 6.4, Y1 / 2, 0, mats.concreteGray, false, true);
  addBox(porticoStepsGroup, 0.6, Y1 * 0.65, 11.4, 8.7, Y1 * 0.325, 0, mats.concreteGray, false, true);
  addBox(porticoStepsGroup, 0.6, Y1 * 0.32, 11.4, 9.2, Y1 * 0.16, 0, mats.concreteGray, false, true);
  [-5.4, -3.1, 3.1, 5.4].forEach((pz) => {
    addBox(porticoGroup, 0.95, 0.45, 0.95, 7.6, Y1 + 0.225, pz, mats.darkMetal);
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.41, 6.1, 20), mats.columnWhite);
    cyl.position.set(7.6, Y1 + 0.45 + 3.05, pz);
    cyl.castShadow = true;
    cyl.receiveShadow = true;
    porticoGroup.add(cyl);
    addBox(porticoGroup, 0.98, 0.35, 0.98, 7.6, Y1 + 6.72, pz, mats.columnWhite);
  });
  addBox(porticoGroup, 4.1, 0.55, 12.6, 6.45, Y1 + 7.05, 0, mats.columnWhite);
  addBox(porticoGroup, 0.55, 2.25, 12.6, 8.15, Y1 + 7.95, 0, mats.columnWhite);
  addBox(porticoGroup, 3.2, 0.7, 0.5, 6.0, Y1 + 6.55, -5.4, mats.columnWhite);
  addBox(porticoGroup, 3.2, 0.7, 0.5, 6.0, Y1 + 6.55, 5.4, mats.columnWhite);
  const signMesh = new THREE.Mesh(new THREE.PlaneGeometry(12.2, 2.15), mats.schoolSign);
  signMesh.rotation.y = Math.PI / 2;
  signMesh.position.set(8.46, Y1 + 7.98, 0);
  porticoGroup.add(signMesh);

  // ★ 中走廊主樓梯 1F → 2F（T 字單進雙出對稱主梯！）
  buildCentralMainStair1F(f1);

  // 1F A棟南側：體育器材室
  buildClassroom(f1, {
    id: 'pe_room', name: '體育器材室', sub: '1F A棟南側', type: 'pe',
    cx: 0, baseY: Y1, cz: 10.1, lenX: 9.0, lenZ: 7.5, orient: 'NS', floor: 1, doorSide: 'W'
  });
  addBox(f1, 9.2, H, 0.24, 0, Y1 + H / 2, 13.9, mats.redBrick(3.5, 1.5));

  // 1F A棟中廊北側：校長室
  buildClassroom(f1, {
    id: 'principal', name: '校長室', sub: '1F A棟北側', type: 'principal',
    cx: 0, baseY: Y1, cz: -10.1, lenX: 9.0, lenZ: 7.5, orient: 'NS', floor: 1, doorSide: 'W'
  });

  // 1F A棟北翼前段與後段：辦公室 ＋ 東側端點 U 形樓梯與 1F 北端廁所
  buildClassroom(f1, {
    id: 'office_front', name: '辦公室', sub: '1F A棟北翼前段', type: 'office',
    cx: -0.75, baseY: Y1, cz: -18.35, lenX: 7.5, lenZ: 9.0, orient: 'NS', floor: 1, doorSide: 'W'
  });
  buildClassroom(f1, {
    id: 'office_rear', name: '辦公室', sub: '1F A棟北翼後段', type: 'office',
    cx: -0.75, baseY: Y1, cz: -27.35, lenX: 7.5, lenZ: 9.0, orient: 'NS', floor: 1, doorSide: 'W'
  });
  buildEndStairAndToilet(f1, -0.75, Y1, -31.85, 7.5, 3.5, 3.5, 'N', 1);

  // 1F A棟西側純懸臂走廊（外側全數無紅柱！上方補白色懸臂橫樑＋單面朝下磚橘紅頂棚）
  addBox(f1, 2.7, 0.16, 32.5, -5.8, Y1 - 0.08, -22.6, mats.terrazzo(1, 10), false, true);
  addBox(f1, 2.7, 0.16, 7.6, -5.8, Y1 - 0.08, 10.15, mats.terrazzo(1, 3), false, true);
  addBox(f1, 4.4, 0.16, 12.8, -6.5, Y1 - 0.08, 0, mats.terrazzo(2, 4), false, true);
  const f1Ceil = new THREE.Group();
  f1Ceil.userData.noCollide = true;
  f1.add(f1Ceil);
  const f1CeilMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 32.4), mats.corridorOrangeCeiling);
  f1CeilMesh.rotation.x = Math.PI / 2; // 單面朝下：漫遊抬頭可見實景磚橘紅頂棚，1:100 俯瞰剖視不遮擋走廊！
  f1CeilMesh.position.set(-5.8, Y1 + H - 0.16, -22.6);
  f1Ceil.add(f1CeilMesh);
  for (let z = -7.0; z >= -38.5; z -= 3.5) {
    addBox(f1Ceil, 2.65, 0.16, 0.22, -5.8, Y1 + H - 0.22, z, mats.columnWhite, false, false);
  }
  [7.0, 10.5, 13.7].forEach((z) => {
    addBox(f1Ceil, 2.65, 0.16, 0.22, -5.8, Y1 + H - 0.22, z, mats.columnWhite, false, false);
  });

  // 1F 北翼辦公室操場側美勞展板（僅貼窗下矮牆段）
  [-18.35, -27.35].forEach((artZ) => {
    const artMesh = new THREE.Mesh(new THREE.PlaneGeometry(5.3, 0.82), mats.studentArt);
    artMesh.rotation.y = -Math.PI / 2;
    artMesh.position.set(-4.63, Y1 + 0.48, artZ);
    f1.add(artMesh);
  });

  // 1F B棟：值夜室 ＋ 保健室 ＋ 風雨操場柱廊
  buildClassroom(f1, {
    id: 'duty_room', name: '值夜室', sub: '1F B棟東側', type: 'duty',
    cx: -10.75, baseY: Y1, cz: 0, lenX: 4.5, lenZ: 7.5, orient: 'EW', floor: 1, doorSide: 'N'
  });
  buildClassroom(f1, {
    id: 'health_room', name: '保健室', sub: '1F B棟東側', type: 'health',
    cx: -15.25, baseY: Y1, cz: 0, lenX: 4.5, lenZ: 7.5, orient: 'EW', floor: 1, doorSide: 'N'
  });
  // 彩繪台灣地圖（依 150520.mp4 實景置於 1F B 棟北走廊值夜室窗下牆面，面向 -Z 操場，絕不擋門窗）
  const twMural = addBox(f1, 1.38, 0.84, 0.03, -10.75, Y1 + 0.48, -3.88, mats.taiwanMural, false, false);
  twMural.userData.noCollide = true;

  // 1F 風雨操場開放柱廊：X ∈ [-44.5, -17.5]（僅保留教室軸線 Z=±3.75 主結構紅磚柱，走廊外側無紅柱！）
  addBox(f1, 27.0, 0.16, 12.7, -31.0, Y1 - 0.08, 0, mats.terrazzo(9, 4), false, true);
  for (let x = -17.5; x >= -44.5; x -= 3.0) {
    addBox(f1, 0.45, H, 0.45, x, Y1 + H / 2, -3.75, mats.columnRed);
    addBox(f1, 0.45, H, 0.45, x, Y1 + H / 2, 3.75, mats.columnRed);
  }
  [-22.0, -31.0, -40.0].forEach((bx) => {
    addBox(f1, 0.12, 0.58, 7.2, bx, Y1 + H - 0.36, 0, mats.sdgsBanner, false, false);
  });

  // B 棟南側「無障礙電梯井」（1F）
  addBox(f1, 2.8, H, 2.8, -11.5, Y1 + H / 2, 8.1, mats.whitePlaster);
  addBox(f1, 1.4, 2.3, 0.14, -11.5, Y1 + 1.15, 6.68, mats.elevatorGlass, false, false);

  // 1F 主教學翼雙側純懸臂走廊（外側全無紅柱＋天藍色懸臂頂棚與白色橫樑！）
  addBox(f1, 8.8, 0.16, 2.6, -13.1, Y1 - 0.08, -5.05, mats.terrazzo(3, 1), false, true);
  addBox(f1, 8.8, 0.16, 2.6, -13.1, Y1 - 0.08, 5.05, mats.terrazzo(3, 1), false, true);
  const f1BCeil = new THREE.Mesh(new THREE.PlaneGeometry(35.6, 2.6), mats.corridorSkyBlueCeiling);
  f1BCeil.rotation.x = Math.PI / 2;
  f1BCeil.position.set(-26.6, Y1 + H - 0.16, -5.05);
  f1Ceil.add(f1BCeil);
  for (let x = -8.5; x >= -44.5; x -= 4.5) {
    addBox(f1Ceil, 0.22, 0.16, 2.65, x, Y1 + H - 0.22, -5.05, mats.columnWhite, false, false);
  }

  // 1F B棟西端純懸臂連通走廊（X ∈ [-47.2, -44.5]，外側無紅柱！）
  addBox(f1, 2.7, 0.16, 18.75, -45.85, Y1 - 0.08, 3.0, mats.terrazzo(1, 6), false, true);

  // 1F B棟西端凸出翼：非營利幼兒園 2 歲專班 ＋ 西側端點 U 形樓梯 ＋ 1F 西端廁所
  buildClassroom(f1, {
    id: 'kinder1', name: '非營利幼兒園2歲專班', sub: '1F B棟西端', type: 'kinder',
    cx: -50.85, baseY: Y1, cz: 0.75, lenX: 7.5, lenZ: 9.0, orient: 'NS', floor: 1, doorSide: 'E'
  });
  buildEndStairAndToilet(f1, -50.85, Y1, 5.25, 7.5, 3.5, 3.5, 'W', 1);

  // ---------------------------------------------------------------------------
  // 2F 與 3F 通用建立函式（依 115.04.20 最新全校各樓層配置與 4 支實景影片修正）
  // ---------------------------------------------------------------------------
  function buildUpperFloor(floorNum, baseY) {
    const fg = floorGroups[floorNum];

    // 1. 中央穿堂、2F 樓梯邊空中走廊與 3F 視聽室寬闊走廊（嚴格對照 635818~635825 實景照！）
    if (floorNum === 2) {
      // ★ 2F 南北梯廳樓板（X ∈ [-8.80, -3.20], Z ∈ [-6.35, -4.20] 與 [+4.20, +6.35]），拆除此處 X>-3.20 偽過道還原完整挑空 OPEN！
      addBox(fg, 5.6, 0.2, 2.15, -6.0, baseY - 0.1, -5.275, mats.terrazzo(2.5, 1), false, true);
      addBox(fg, 5.6, 0.2, 2.15, -6.0, baseY - 0.1, 5.275, mats.terrazzo(2.5, 1), false, true);

      // ★ 2F 樓梯邊「微弧形空中走廊」（X ∈ [-5.58, xCurve(z)], Z ∈ [-4.60, +4.60]，南北貫通直連圖書室與會議室走廊！）
      const skyCurveX = (z) => -3.65 + 0.45 * Math.pow(Math.min(1, Math.abs(z) / 4.2), 2); // 兩端 Z=±4.20 精準對齊 -3.20，中央弧頂 -3.65（淨寬 1.93m）
      const curveSegs = 10;
      const skyFloorGrp = new THREE.Group();
      skyFloorGrp.userData.noCollide = true;
      fg.add(skyFloorGrp);
      // 以平滑 Shape 擠出微弧形空中走廊磨石子樓板（零重疊、零鋸齒）
      const skyShape = new THREE.Shape();
      skyShape.moveTo(-5.58, -4.20);
      for (let i = 0; i <= curveSegs; i++) {
        const z = -4.20 + (8.40 * i) / curveSegs;
        skyShape.lineTo(skyCurveX(z), z);
      }
      skyShape.lineTo(-5.58, 4.20);
      skyShape.closePath();
      const skyGeo = new THREE.ExtrudeGeometry(skyShape, { depth: 0.2, bevelEnabled: false });
      skyGeo.rotateX(Math.PI / 2); // Shape (x, y) -> 世界 (x, +y -> +z)，depth 朝 -Y 往下 0.20m
      const skyMesh = new THREE.Mesh(skyGeo, mats.terrazzo(0.35, 0.35));
      skyMesh.position.set(0, baseY, 0);
      skyMesh.receiveShadow = true;
      skyFloorGrp.add(skyMesh);

      // 沿微弧形東緣建構：12cm 淺灰磚低坎 ＋ 1.10m 不鏽鋼橢圓環安全欄杆（保留實體碰撞防墜！）
      for (let i = 0; i < curveSegs; i++) {
        const z0 = -4.55 + (9.10 * i) / curveSegs;
        const z1 = -4.55 + (9.10 * (i + 1)) / curveSegs;
        const x0 = skyCurveX(z0);
        const x1 = skyCurveX(z1);
        const segLen = Math.hypot(x1 - x0, z1 - z0);
        const midX = (x0 + x1) / 2;
        const midZ = (z0 + z1) / 2;
        const ang = Math.atan2(x1 - x0, z1 - z0);

        const segGrp = new THREE.Group();
        segGrp.position.set(midX, baseY, midZ);
        segGrp.rotation.y = ang;
        fg.add(segGrp);
        // 12cm 淺灰磚低坎
        addBox(segGrp, 0.14, 0.14, segLen + 0.03, 0, 0.07, 0, mats.whitePlaster, false, true);
        // 上下不鏽鋼橫桿＋立柱＋標誌性橢圓環（對照 635822_0.jpg、635824_0.jpg）
        addBox(segGrp, 0.055, 0.055, segLen + 0.03, 0, 1.12, 0, mats.stainlessRail, false, false);
        addBox(segGrp, 0.035, 0.035, segLen + 0.03, 0, 0.62, 0, mats.stainlessRail, false, false);
        addBox(segGrp, 0.045, 1.0, 0.045, 0, 0.62, -segLen / 2, mats.stainlessRail, false, false);
        const ovalRing = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.018, 6, 14), mats.stainlessRail);
        ovalRing.rotation.y = Math.PI / 2;
        ovalRing.scale.set(1.0, 1.35, 1.0);
        ovalRing.position.set(0, 0.62, 0);
        ovalRing.userData.noCollide = true;
        segGrp.add(ovalRing);
      }

      // ★ 空中走廊南北兩端：貫穿 1F→2F 頂之白瓷磚大圓柱（-3.20, Z=±4.60，r=0.40m 與 1F 同軸無縫直頂 Y3=7.65！）＋半圓木樁盆栽花台
      [-4.6, 4.6].forEach((cz) => {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.40, 0.40, H, 22), mats.columnWhite);
        col.position.set(-3.2, baseY + H / 2, cz);
        col.castShadow = true;
        col.receiveShadow = true;
        fg.add(col);
        const planter = new THREE.Mesh(new THREE.CylinderGeometry(0.64, 0.60, 0.45, 16), mats.woodDesk);
        planter.position.set(-3.2, baseY + 0.225, cz);
        fg.add(planter);
        const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.42, 0), mats.planterGreen);
        bush.position.set(-2.92, baseY + 0.65, cz);
        bush.userData.noCollide = true;
        fg.add(bush);
        // 柱與教室牆之間封口安全護欄（Z=±4.60 → ±6.25，防止從柱旁掉進挑空）
        const wallZ = cz < 0 ? -6.25 : 6.25;
        addStainlessRail(fg, -3.2, cz, -3.2, wallZ, baseY, 1.1);
      });

      // ★ 實景歸位：「禮義廉恥」金字匾額＋下方黑色 LED 跑馬燈，正掛於 2F 空中走廊東緣中央樑前（X=-3.55, Z=0 面向 +X 大門！）
      const skySignGrp = new THREE.Group();
      skySignGrp.userData.noCollide = true;
      fg.add(skySignGrp);
      addBox(skySignGrp, 0.16, 0.68, 2.9, -3.55, baseY + 0.12, 0, mats.mottoPlaque, false, false);
      addBox(skySignGrp, 0.14, 0.34, 3.1, -3.55, baseY - 0.46, 0, mats.ledMarquee, false, false);

      // 空中走廊西側背牆（X = -5.56, Z ∈ [-4.10, +4.10]）：木格柵隔屏＋綠色學生作品公告欄＋矮櫃（保護不側穿入 2F→3F 主梯）
      addBox(fg, 0.08, 2.35, 8.2, -5.56, baseY + 1.175, 0, mats.woodLouver, false, true);
      const boardDeco = new THREE.Group();
      boardDeco.userData.noCollide = true;
      fg.add(boardDeco);
      addBox(boardDeco, 0.04, 1.15, 3.6, -5.5, baseY + 1.55, 0, mats.bulletinGreen, false, false);
      addBox(boardDeco, 0.05, 0.9, 3.2, -5.47, baseY + 1.55, 0, mats.studentArt, false, false);
      addBox(boardDeco, 0.32, 0.72, 3.8, -5.36, baseY + 0.36, 0, mats.woodDesk, false, true);

      // 東西兩排梯口之間的分隔安全立柱（X = -6.93, Z = ±4.20）
      addBox(fg, 0.08, 1.05, 0.08, -6.93, baseY + 0.525, -4.20, mats.stainlessRail, false, false);
      addBox(fg, 0.08, 1.05, 0.08, -6.93, baseY + 0.525, 4.20, mats.stainlessRail, false, false);

      // ★ 2F 中廊東側正面（X = +4.50）：4 根貫穿 1F→2F 頂之白色羅馬大圓柱（r=0.38m, Z=±5.2, ±3.0）＋頂部連續白色大拱樑（中段全通透無欄杆！）
      [-5.2, -3.0, 3.0, 5.2].forEach((cz) => {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, H, 22), mats.columnWhite);
        col.position.set(4.5, baseY + H / 2, cz);
        col.castShadow = true;
        col.receiveShadow = true;
        fg.add(col);
      });
      addBox(fg, 0.44, 0.72, 12.7, 4.5, baseY + H - 0.36, 0, mats.columnWhite);

      // 2F 挑空南北兩面實牆大型彩色校務展板 ＋ 磚橘紅白格子樑挑空頂棚（單面朝下，1:100 切層不擋俯視）
      const atriumDeco = new THREE.Group();
      atriumDeco.userData.noCollide = true;
      fg.add(atriumDeco);
      addBox(atriumDeco, 5.2, 2.1, 0.05, 0.6, baseY + 1.85, -6.22, mats.atriumNorthBanner, false, false);
      addBox(atriumDeco, 5.2, 2.1, 0.05, 0.6, baseY + 1.85, 6.22, mats.atriumSouthBanner, false, false);
      const atrCeil = new THREE.Mesh(new THREE.PlaneGeometry(10.0, 12.5), mats.corridorOrangeCeiling);
      atrCeil.rotation.x = Math.PI / 2;
      atrCeil.position.set(-0.5, baseY + H - 0.14, 0);
      atriumDeco.add(atrCeil);
      [-3.0, 0, 3.0].forEach((bz) => {
        addBox(atriumDeco, 9.8, 0.18, 0.24, -0.5, baseY + H - 0.24, bz, mats.columnWhite, false, false);
      });
      [-2.5, 1.0].forEach((bx) => {
        addBox(atriumDeco, 0.24, 0.18, 12.4, bx, baseY + H - 0.24, 0, mats.columnWhite, false, false);
      });

      // ★ 2F → 3F 蝴蝶形／X 形雙進雙出對稱折返主樓梯！
      buildCentralMainStair2F(fg);
    } else {
      // ★ 3F 中央視聽教室（西牆往東退縮 1.20m 至 X = -3.30，留出實景 2.28m 寬敞視聽室走廊；配白框玻璃門！）
      buildClassroom(fg, {
        id: 'av3', name: '視聽教室', sub: '3F A棟中央', type: 'av',
        cx: 0.6, baseY, cz: 0, lenX: 7.8, lenZ: 12.7, orient: 'NS', floor: 3, doorSide: 'W'
      });

      // ★ 3F 寬敞視聽室西側走廊（X ∈ [-5.58, -3.30], Z ∈ [-6.35, +6.35]，寬 2.28m！）＋ 3F 南北梯廳（X ∈ [-8.80, -5.58]）
      addBox(fg, 2.28, 0.2, 12.7, -4.44, baseY - 0.1, 0, mats.terrazzo(1.2, 4.5), false, true);
      addBox(fg, 3.22, 0.2, 2.15, -7.19, baseY - 0.1, -5.275, mats.terrazzo(1.5, 1), false, true);
      addBox(fg, 3.22, 0.2, 2.15, -7.19, baseY - 0.1, 5.275, mats.terrazzo(1.5, 1), false, true);

      // 3F 視聽室走廊實景裝飾（對照 635818_0.jpg、635819_0.jpg，全標記 noCollide 不擋 2.28m 寬廊）
      const avCorrDeco = new THREE.Group();
      avCorrDeco.userData.noCollide = true;
      fg.add(avCorrDeco);
      // 南北門旁立柱「獨輪車標誌＋直書視聽室」招牌
      addBox(avCorrDeco, 0.03, 1.4, 0.54, -3.43, baseY + 1.85, -3.95, mats.avPillarSign, false, false);
      addBox(avCorrDeco, 0.03, 1.4, 0.54, -3.43, baseY + 1.85, 3.95, mats.avPillarSign, false, false);
      // 視聽室窗下 2 張木面折疊長桌
      [-1.35, 1.35].forEach((tz) => {
        addBox(avCorrDeco, 0.52, 0.05, 1.85, -3.62, baseY + 0.74, tz, mats.woodDesk, false, true);
        addBox(avCorrDeco, 0.04, 0.72, 0.04, -3.82, baseY + 0.36, tz - 0.82, mats.darkMetal, false, false);
        addBox(avCorrDeco, 0.04, 0.72, 0.04, -3.82, baseY + 0.36, tz + 0.82, mats.darkMetal, false, false);
      });
      // 走廊西緣 2 張粉紅／橘木休憩長椅
      addBox(avCorrDeco, 0.42, 0.45, 1.5, -5.32, baseY + 0.225, -2.25, mats.pinkBench, false, true);
      addBox(avCorrDeco, 0.42, 0.45, 1.5, -5.32, baseY + 0.225, 2.25, mats.yellowBench, false, true);
      // 3F 南北出梯口綠磨石子地坪與西牆紅色消防栓箱
      addBox(avCorrDeco, 1.55, 0.02, 1.25, -7.68, baseY + 0.012, -4.85, mats.greenTerrazzo, false, true);
      addBox(avCorrDeco, 1.55, 0.02, 1.25, -7.68, baseY + 0.012, 4.85, mats.greenTerrazzo, false, true);
      addBox(avCorrDeco, 0.16, 0.78, 0.46, -8.32, baseY + 1.35, -4.95, mats.fireHydrantRed, false, false);
      addBox(avCorrDeco, 0.16, 0.78, 0.46, -8.32, baseY + 1.35, 4.95, mats.fireHydrantRed, false, false);
      // 3F 視聽室走廊單面朝下磚橘紅頂棚＋銀色線槽
      const avCeil = new THREE.Mesh(new THREE.PlaneGeometry(2.26, 12.6), mats.corridorOrangeCeiling);
      avCeil.rotation.x = Math.PI / 2;
      avCeil.position.set(-4.44, baseY + H - 0.16, 0);
      avCorrDeco.add(avCeil);
      addBox(avCorrDeco, 0.34, 0.08, 12.4, -3.72, baseY + H - 0.24, 0, mats.shutterMetal, false, false);

      // ★ 3F 東排「3F→屋頂雙向上行裝飾梯＋關閉深色鐵捲門」（X ∈ [-6.88, -5.58], Z ∈ [-4.20, +4.20]，對照 635818/635819）
      const roofStairGrp = new THREE.Group();
      roofStairGrp.userData.noCollide = true;
      fg.add(roofStairGrp);
      const rSteps = 10;
      const rStepH = HALF_H / rSteps;
      const rStepD = (4.20 - 1.30) / rSteps;
      for (let i = 0; i < rSteps; i++) {
        const syTop = baseY + (i + 1) * rStepH;
        const zN = -4.20 + (i + 0.5) * rStepD;
        const zS = 4.20 - (i + 0.5) * rStepD;
        addBox(roofStairGrp, 1.30, rStepH + 0.06, rStepD + 0.02, -6.23, syTop - rStepH / 2, zN, mats.stairStep, false, true);
        addBox(roofStairGrp, 1.30, rStepH + 0.06, rStepD + 0.02, -6.23, syTop - rStepH / 2, zS, mats.stairStep, false, true);
      }
      // 頂部中央封閉式深色金屬鐵捲門（不開放上屋頂）
      addBox(fg, 1.32, 2.2, 0.14, -6.23, baseY + HALF_H + 1.0, -1.32, mats.darkShutter);
      addBox(fg, 1.32, 2.2, 0.14, -6.23, baseY + HALF_H + 1.0, 1.32, mats.darkShutter);
      addBox(roofStairGrp, 1.32, 0.18, 2.64, -6.23, baseY + HALF_H - 0.09, 0, mats.terrazzo(1, 2), false, true);

      // 3F 梯井四周安全護欄（東側 X=-5.56 隔開視聽室走廊與屋頂梯；南北端 X∈[-6.93,-5.56] 擋住屋頂梯入口，西半 X∈[-8.38,-6.98] 開放為 2.5F→3F 雙出梯口！）
      addStainlessRail(fg, -5.56, -4.20, -5.56, 4.20, baseY, 1.05);
      addStainlessRail(fg, -6.93, -4.20, -5.56, -4.20, baseY, 1.05);
      addStainlessRail(fg, -6.93, 4.20, -5.56, 4.20, baseY, 1.05);

      // 正面 3F 標誌性「連續紅磚拱形窗楣」
      for (let i = 0; i < 6; i++) {
        const az = -5.2 + i * 2.08;
        addBox(fg, 0.38, 0.55, 1.85, 4.6, baseY + H - 0.32, az, mats.columnRed);
      }
    }

    // 2. A棟正面翼南側與北側教室
    if (floorNum === 2) {
      buildClassroom(fg, {
        id: 'meeting2', name: '會議室', sub: '2F A棟南側', type: 'meeting',
        cx: 0, baseY, cz: 10.1, lenX: 9.0, lenZ: 7.5, orient: 'NS', floor: 2, doorSide: 'W'
      });
      buildClassroom(fg, {
        id: 'library2_south', name: '圖書室', sub: '2F A棟中廊北側', type: 'library',
        cx: 0, baseY, cz: -10.1, lenX: 9.0, lenZ: 7.5, orient: 'NS', floor: 2, doorSide: 'W'
      });
    } else {
      buildClassroom(fg, {
        id: 'aid3', name: '教具室', sub: '3F A棟南側', type: 'aids',
        cx: 0, baseY, cz: 10.1, lenX: 9.0, lenZ: 7.5, orient: 'NS', floor: 3, doorSide: 'W'
      });
      buildClassroom(fg, {
        id: 'after3', name: '課照教室', sub: '3F A棟中廊北側', type: 'afterschool',
        cx: 0, baseY, cz: -10.1, lenX: 9.0, lenZ: 7.5, orient: 'NS', floor: 3, doorSide: 'W'
      });
    }
    addBox(fg, 9.2, H, 0.24, 0, baseY + H / 2, 13.9, mats.redBrick(3.5, 1.5));

    // 3. A棟北翼兩間教室 ＋ 東側端點 U 形樓梯與 2F / 3F 北端廁所
    if (floorNum === 2) {
      buildClassroom(fg, {
        id: 'library2_north', name: '圖書室', sub: '2F A棟北翼前段', type: 'library',
        cx: -0.75, baseY, cz: -18.35, lenX: 7.5, lenZ: 9.0, orient: 'NS', floor: 2, doorSide: 'W'
      });
      buildClassroom(fg, {
        id: 'lab2', name: '自然教室', sub: '2F A棟北翼後段', type: 'science',
        cx: -0.75, baseY, cz: -27.35, lenX: 7.5, lenZ: 9.0, orient: 'NS', floor: 2, doorSide: 'W'
      });
    } else {
      buildClassroom(fg, {
        id: 'pc3', name: '電腦教室', sub: '3F A棟北翼前段', type: 'computer',
        cx: -0.75, baseY, cz: -18.35, lenX: 7.5, lenZ: 9.0, orient: 'NS', floor: 3, doorSide: 'W'
      });
      buildClassroom(fg, {
        id: 'arch3', name: '檔案室', sub: '3F A棟北翼後段', type: 'archive',
        cx: -0.75, baseY, cz: -27.35, lenX: 7.5, lenZ: 9.0, orient: 'NS', floor: 3, doorSide: 'W'
      });
    }
    buildEndStairAndToilet(fg, -0.75, baseY, -31.85, 7.5, 3.5, 3.5, 'N', floorNum);

    // ★ A棟操場側純懸臂走廊（外側全無紅柱！完整閉合白磚紅花磚女兒牆＋壓頂收邊＋白色懸臂橫樑）
    addBox(fg, 2.7, 0.2, 32.5, -5.8, baseY - 0.1, -22.6, mats.terrazzo(1, 10), false, true);
    addBox(fg, 0.22, 1.15, 32.55, -7.08, baseY + 0.58, -22.62, mats.balcony(10));
    addBox(fg, 0.28, 0.07, 32.6, -7.08, baseY + 1.18, -22.62, mats.whitePlaster, false, true);
    // A棟北端廁所旁走廊盡頭封口女兒牆（無縫直角咬合西側女兒牆與廁所北外牆）
    addBox(fg, 2.74, 1.15, 0.22, -5.82, baseY + 0.58, -38.82, mats.balcony(1));
    addBox(fg, 2.78, 0.07, 0.28, -5.82, baseY + 1.182, -38.82, mats.whitePlaster, false, true);
    // A棟南側走廊樓板與西／南閉合女兒牆
    addBox(fg, 2.7, 0.2, 7.6, -5.8, baseY - 0.1, 10.15, mats.terrazzo(1, 3), false, true);
    addBox(fg, 0.22, 1.15, 7.65, -7.08, baseY + 0.58, 10.12, mats.balcony(3));
    addBox(fg, 0.28, 0.07, 7.7, -7.08, baseY + 1.18, 10.12, mats.whitePlaster, false, true);
    addBox(fg, 2.74, 1.15, 0.22, -5.82, baseY + 0.58, 13.85, mats.balcony(1));
    addBox(fg, 2.78, 0.07, 0.28, -5.82, baseY + 1.182, 13.85, mats.whitePlaster, false, true);

    // 走廊實景頂棚（A 棟磚橘紅、B 棟天藍色）＋ 白色懸臂橫樑（單面朝下，1:100 剖視俯瞰不擋視線，且標記 noCollide）
    const corrCeil = new THREE.Group();
    corrCeil.userData.noCollide = true;
    fg.add(corrCeil);
    const ceilA = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 32.4), mats.corridorOrangeCeiling);
    ceilA.rotation.x = Math.PI / 2;
    ceilA.position.set(-5.8, baseY + H - 0.16, -22.6);
    corrCeil.add(ceilA);
    for (let z = -7.0; z >= -38.5; z -= 3.5) {
      addBox(corrCeil, 2.65, 0.16, 0.22, -5.8, baseY + H - 0.22, z, mats.columnWhite, false, false);
    }
    const ceilB = new THREE.Mesh(new THREE.PlaneGeometry(35.6, 2.6), mats.corridorSkyBlueCeiling);
    ceilB.rotation.x = Math.PI / 2;
    ceilB.position.set(-26.6, baseY + H - 0.16, -5.05);
    corrCeil.add(ceilB);
    for (let x = -8.5; x >= -44.5; x -= 4.5) {
      addBox(corrCeil, 0.22, 0.16, 2.65, x, baseY + H - 0.22, -5.05, mats.columnWhite, false, false);
    }

    // 4. B棟主教學翼 4 間教室（依 115.04.20 最新班級配置）
    const bRooms = floorNum === 2
      ? [
          { id: 'c3a', name: '三年甲班', sub: '2F B棟', type: 'class' },
          { id: 'c4a', name: '四年甲班', sub: '2F B棟', type: 'class' },
          { id: 'c1a', name: '一年甲班', sub: '2F B棟', type: 'class' },
          { id: 'c2a', name: '二年甲班', sub: '2F B棟', type: 'class' }
        ]
      : [
          { id: 'eng3', name: '英語教室', sub: '3F B棟', type: 'english' },
          { id: 'c5a', name: '五年甲班', sub: '3F B棟', type: 'class' },
          { id: 'c6a', name: '六年甲班', sub: '3F B棟', type: 'class' },
          { id: 'music3', name: '音樂教室', sub: '3F B棟', type: 'music' }
        ];
    bRooms.forEach((info, i) => {
      const cx = -13.0 - i * 9.0;
      buildClassroom(fg, {
        ...info, cx, baseY, cz: 0, lenX: 9.0, lenZ: 7.5, orient: 'EW', floor: floorNum, doorSide: 'N'
      });
    });

    // B棟雙側走廊（X ∈ [-44.4, -8.8]）
    addBox(fg, 35.6, 0.2, 2.75, -26.6, baseY - 0.1, -5.05, mats.terrazzo(11, 1), false, true);
    addBox(fg, 35.6, 0.2, 2.75, -26.6, baseY - 0.1, 5.05, mats.terrazzo(11, 1), false, true);

    // B棟西端連通通道樓板（X ∈ [-47.2, -44.4], Z ∈ [-6.37, +12.37]）
    addBox(fg, 2.8, 0.2, 18.75, -45.8, baseY - 0.1, 3.0, mats.terrazzo(1, 6), false, true);
    // B棟西端廁所與樓梯間外側純懸臂閉合女兒牆＋壓頂收邊（外側全無紅柱，90° 密合無縫！）
    addBox(fg, 0.22, 1.15, 6.2, -44.48, baseY + 0.58, 9.3, mats.balcony(2));
    addBox(fg, 0.28, 0.07, 6.24, -44.48, baseY + 1.182, 9.3, mats.whitePlaster, false, true);
    addBox(fg, 2.86, 1.15, 0.22, -45.82, baseY + 0.58, 12.28, mats.balcony(1));
    addBox(fg, 2.9, 0.07, 0.28, -45.82, baseY + 1.184, 12.28, mats.whitePlaster, false, true);
    addBox(fg, 0.22, 1.15, 2.68, -47.12, baseY + 0.58, -5.06, mats.balcony(1));
    addBox(fg, 0.28, 0.07, 2.72, -47.12, baseY + 1.182, -5.06, mats.whitePlaster, false, true);

    // AB 棟 L 型內角實心連通轉角樓板
    addBox(fg, 1.65, 0.2, 1.4, -7.975, baseY - 0.1, -7.1, mats.terrazzo(1, 1), false, true);

    // ★ 操場側與南側純懸臂白磚紅花磚女兒牆＋壓頂收邊（外側全無紅柱！）
    addBox(fg, 40.25, 1.15, 0.22, -27.1, baseY + 0.58, -6.3, mats.balcony(13));
    addBox(fg, 40.3, 0.07, 0.28, -27.1, baseY + 1.18, -6.3, mats.whitePlaster, false, true);
    addBox(fg, 37.55, 1.15, 0.22, -25.75, baseY + 0.58, 6.3, mats.balcony(12));
    addBox(fg, 37.6, 0.07, 0.28, -25.75, baseY + 1.18, 6.3, mats.whitePlaster, false, true);

    // ★ L 型內角 45 度斜切連通陽台女兒牆＋實景大面白色鋁框採光玻璃窗（對照 105301/105537/105639）
    const cornerBridge = new THREE.Mesh(new THREE.BoxGeometry(3.6, 1.15, 0.24), mats.balcony(1));
    cornerBridge.position.set(-8.1, baseY + 0.58, -7.4);
    cornerBridge.rotation.y = Math.PI / 4;
    fg.add(cornerBridge);
    const cornerGlass = new THREE.Mesh(new THREE.BoxGeometry(3.55, 2.15, 0.14), mats.window(2, 1));
    cornerGlass.position.set(-8.1, baseY + 2.25, -7.4);
    cornerGlass.rotation.y = Math.PI / 4;
    fg.add(cornerGlass);

    // 無障礙電梯井（2F / 3F）
    addBox(fg, 2.8, H, 2.8, -11.5, baseY + H / 2, 8.1, mats.whitePlaster);
    addBox(fg, 1.4, 2.3, 0.14, -11.5, baseY + 1.15, 6.68, mats.elevatorGlass, false, false);

    // 5. B棟西端凸出翼教室 ＋ 西側端點 U 形樓梯 ＋ 2F/3F 西端廁所
    if (floorNum === 2) {
      buildClassroom(fg, {
        id: 'kinder2', name: '非營利幼兒園混齡班', sub: '2F B棟西端', type: 'kinder',
        cx: -50.85, baseY, cz: 0.75, lenX: 7.5, lenZ: 9.0, orient: 'NS', floor: 2, doorSide: 'E'
      });
    } else {
      buildClassroom(fg, {
        id: 'art3', name: '美勞教室', sub: '3F B棟西端', type: 'art',
        cx: -50.85, baseY, cz: 0.75, lenX: 7.5, lenZ: 9.0, orient: 'NS', floor: 3, doorSide: 'E'
      });
    }
    buildEndStairAndToilet(fg, -50.85, baseY, 5.25, 7.5, 3.5, 3.5, 'W', floorNum);
  }

  buildUpperFloor(2, Y2);
  buildUpperFloor(3, Y3);

  // ---------------------------------------------------------------------------
  // 屋頂樓板、頂層白磚紅花磚女兒牆、以及整排「太陽能光電棚架」
  // ---------------------------------------------------------------------------
  const rf = floorGroups.roof;

  addBox(rf, 9.4, 0.24, 28.0, 0, YROOF, 0, mats.roofWaterproof, false, true);
  addBox(rf, 2.8, 0.24, 7.8, -5.8, YROOF, 10.15, mats.roofWaterproof, false, true);
  addBox(rf, 10.6, 0.24, 25.6, -1.8, YROOF, -26.4, mats.roofWaterproof, false, true);
  addBox(rf, 43.2, 0.24, 13.0, -25.8, YROOF, 0, mats.roofWaterproof, false, true);
  addBox(rf, 10.6, 0.24, 16.6, -49.5, YROOF, 4.2, mats.roofWaterproof, false, true);

  addBox(rf, 0.24, 1.15, 32.55, -7.08, YROOF + 0.65, -22.62, mats.balcony(10));
  addBox(rf, 2.8, 1.15, 0.24, -5.8, YROOF + 0.65, -38.82, mats.balcony(1));
  addBox(rf, 0.24, 1.15, 7.65, -7.08, YROOF + 0.65, 10.12, mats.balcony(3));
  addBox(rf, 2.8, 1.15, 0.24, -5.8, YROOF + 0.65, 13.85, mats.balcony(1));
  addBox(rf, 40.25, 1.15, 0.24, -27.1, YROOF + 0.65, -6.3, mats.balcony(13));
  addBox(rf, 37.55, 1.15, 0.24, -25.75, YROOF + 0.65, 6.3, mats.balcony(12));
  addBox(rf, 0.24, 1.15, 6.18, -44.48, YROOF + 0.65, 9.3, mats.balcony(2));
  addBox(rf, 2.9, 1.15, 0.24, -45.8, YROOF + 0.65, 12.28, mats.balcony(1));
  addBox(rf, 0.24, 1.15, 2.7, -47.12, YROOF + 0.65, -5.03, mats.balcony(1));
  addBox(rf, 0.26, 1.25, 27.8, 4.55, YROOF + 0.68, 0, mats.redBrick(9, 0.6));
  addBox(rf, 0.26, 1.25, 25.4, 3.05, YROOF + 0.68, -26.3, mats.redBrick(8, 0.6));

  function addSolarCanopy(cx, cz, lenX, lenZ, tiltAxis) {
    const canopy = new THREE.Group();
    const colsX = Math.max(2, Math.floor(lenX / 6));
    const colsZ = Math.max(2, Math.floor(lenZ / 6));
    for (let ix = 0; ix < colsX; ix++) {
      for (let iz = 0; iz < colsZ; iz++) {
        const px = cx - lenX / 2 + 0.8 + (ix / Math.max(1, colsX - 1)) * (lenX - 1.6);
        const pz = cz - lenZ / 2 + 0.8 + (iz / Math.max(1, colsZ - 1)) * (lenZ - 1.6);
        addBox(canopy, 0.14, 1.55, 0.14, px, YROOF + 0.85, pz, mats.darkMetal, false, false);
      }
    }
    const panel = new THREE.Mesh(new THREE.BoxGeometry(lenX, 0.12, lenZ), mats.solarPanel);
    panel.position.set(cx, YROOF + 1.65, cz);
    if (tiltAxis === 'X') panel.rotation.x = 0.08;
    else panel.rotation.z = -0.08;
    panel.castShadow = true;
    canopy.add(panel);
    rf.add(canopy);
  }

  addSolarCanopy(-25.5, 0, 39.0, 10.6, 'X');
  addSolarCanopy(-1.6, -24.5, 8.6, 26.0, 'Z');
  addSolarCanopy(0, 0, 8.4, 24.0, 'Z');

  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.08, 4.5, 8), mats.darkMetal);
  rod.position.set(-4.0, YROOF + 3.2, -37.5);
  rf.add(rod);

  return { root, floorGroups };
};
