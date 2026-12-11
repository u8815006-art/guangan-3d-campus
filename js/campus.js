/**
 * 廣安國小 3D 虛擬校園 — 戶外校園景觀、大門、廣園、中庭花園與 7 道跑道操場
 * 依據實景校景照片（校門、廣園、中庭、跑道、司令台、屏東檳榔樹天際線）純程式碼建構
 */
window.CampusApp = window.CampusApp || {};

window.CampusApp.buildCampusGrounds = function (scene, tex) {
  const root = new THREE.Group();
  root.name = 'GuanganCampusGrounds';
  scene.add(root);

  function repeatMat(baseTex, rx, ry, roughness = 0.85) {
    const t = baseTex.clone();
    t.needsUpdate = true;
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(rx, ry);
    return new THREE.MeshStandardMaterial({ map: t, roughness });
  }

  const mats = {
    grass: new THREE.MeshStandardMaterial({ color: 0x6ea34e, roughness: 0.95 }),
    asphalt: new THREE.MeshStandardMaterial({
      color: 0x4b4e52,
      roughness: 0.92,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1
    }),
    plaza: repeatMat(tex.plazaTile, 4, 6, 0.78),
    concreteRoadMain: repeatMat(tex.concreteRoad, 16, 1, 0.86),
    concreteRoadEast: repeatMat(tex.concreteRoad, 3, 1, 0.86),
    concreteRoadApron: repeatMat(tex.concreteRoad, 3, 1, 0.86),
    sidewalk: repeatMat(tex.redSidewalk, 2, 36, 0.84),
    sidewalkCurb: new THREE.MeshStandardMaterial({ color: 0xb8b2a8, roughness: 0.85 }),
    redPath: repeatMat(tex.redPath, 2, 8, 0.82),
    pebble: repeatMat(tex.pebbleStone, 2, 2, 0.82),
    whiteWallTile: new THREE.MeshStandardMaterial({ color: 0xe6e4de, roughness: 0.7 }),
    paintedWall: repeatMat(tex.paintedWall, 6, 1, 0.85),
    trackField: new THREE.MeshStandardMaterial({ map: tex.trackField, roughness: 0.88 }),
    basketballCourt: new THREE.MeshStandardMaterial({ map: tex.basketballCourt, roughness: 0.85 }),
    sand: new THREE.MeshStandardMaterial({ color: 0xe3cfa3, roughness: 0.96 }),
    redRunway: new THREE.MeshStandardMaterial({ color: 0xbd4734, roughness: 0.88 }),
    soil: new THREE.MeshStandardMaterial({ color: 0x6f5136, roughness: 0.96 }),
    shedRoof: new THREE.MeshStandardMaterial({ color: 0x5c7c73, roughness: 0.72 }),
    kitchenSign: new THREE.MeshStandardMaterial({ map: tex.kitchenSign, roughness: 0.55 }),
    kitchenWindow: repeatMat(tex.classroomWindow, 2, 1, 0.28),
    kitchenDoor: new THREE.MeshStandardMaterial({ color: 0xb7c2c8, roughness: 0.42, metalness: 0.35 }),
    kitchenTrim: new THREE.MeshStandardMaterial({ color: 0x9e4b3c, roughness: 0.82 }),
    fenceBlue: new THREE.MeshStandardMaterial({ color: 0x3b86c4, roughness: 0.5, metalness: 0.4 }),
    stageMural: new THREE.MeshStandardMaterial({ map: tex.stageMural, roughness: 0.8 }),
    guangYuanSign: new THREE.MeshStandardMaterial({ map: tex.guangYuanSign, roughness: 0.7 }),
    redRoofTile: new THREE.MeshStandardMaterial({ color: 0xc2442d, roughness: 0.65 }),
    creamConcrete: new THREE.MeshStandardMaterial({ color: 0xeadfc8, roughness: 0.8 }),
    deepGreen: new THREE.MeshStandardMaterial({ color: 0x1e5c3a, roughness: 0.8 }),
    stripeRed: new THREE.MeshStandardMaterial({ color: 0xd33b2d, roughness: 0.7 }),
    stripeWhite: new THREE.MeshStandardMaterial({ color: 0xf4f4f2, roughness: 0.7 }),
    gateGreen: new THREE.MeshStandardMaterial({ color: 0xadc2a8, roughness: 0.45, metalness: 0.4 }),
    goldMetal: new THREE.MeshStandardMaterial({ color: 0xf0c420, roughness: 0.35, metalness: 0.6 }),
    clockBlue: new THREE.MeshStandardMaterial({ color: 0x7cb8e0, roughness: 0.35, metalness: 0.3 }),
    darkMetal: new THREE.MeshStandardMaterial({ color: 0x353c42, roughness: 0.5, metalness: 0.5 }),
    wood: new THREE.MeshStandardMaterial({ color: 0x8d5b34, roughness: 0.8 }),
    water: new THREE.MeshStandardMaterial({ color: 0x3d8b8c, roughness: 0.2, metalness: 0.15 }),
    lilyPad: new THREE.MeshStandardMaterial({ color: 0x4f9940, roughness: 0.75 }),
    trunk: new THREE.MeshStandardMaterial({ color: 0x6b4f38, roughness: 0.92 }),
    foliage1: new THREE.MeshStandardMaterial({ color: 0x3e7d32, roughness: 0.88 }),
    foliage2: new THREE.MeshStandardMaterial({ color: 0x569938, roughness: 0.88 }),
    foliageGold: new THREE.MeshStandardMaterial({ color: 0x9bb53a, roughness: 0.88 }),
    hedge: new THREE.MeshStandardMaterial({ color: 0x3a702c, roughness: 0.92 }),
    betelSoil: repeatMat(tex.betelSoil, 6, 12, 0.96),
    orchardShrub: new THREE.MeshStandardMaterial({ color: 0x2f5f26, roughness: 0.94 }),
    bund: new THREE.MeshStandardMaterial({ color: 0x7c6548, roughness: 0.94 }),
    bundGrass: new THREE.MeshStandardMaterial({ color: 0x5c803b, roughness: 0.93 }),
    ditchConcrete: new THREE.MeshStandardMaterial({ color: 0xa6a39c, roughness: 0.88 }),
    ditchWater: new THREE.MeshStandardMaterial({ color: 0x3b7f82, roughness: 0.25, metalness: 0.12 }),
    redBeanLeaf1: new THREE.MeshStandardMaterial({ color: 0x3c7d32, roughness: 0.9 }),
    redBeanLeaf2: new THREE.MeshStandardMaterial({ color: 0x4f8e3a, roughness: 0.9 }),
    redBeanPod: new THREE.MeshStandardMaterial({ color: 0x8f2c26, roughness: 0.85 }),
    rubberPad: new THREE.MeshStandardMaterial({ color: 0x3c4c48, roughness: 0.95 }),
    playBlue: new THREE.MeshStandardMaterial({ color: 0x1c66c4, roughness: 0.5 }),
    playYellow: new THREE.MeshStandardMaterial({ color: 0xf4c328, roughness: 0.5 }),
    playGreen: new THREE.MeshStandardMaterial({ color: 0x1b8a5a, roughness: 0.55 }),
    playRed: new THREE.MeshStandardMaterial({ color: 0xd93c2b, roughness: 0.5 })
  };

  function addBox(parent, w, h, d, x, y, z, mat, cast = true, receive = true) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    m.castShadow = cast;
    m.receiveShadow = receive;
    parent.add(m);
    return m;
  }

  // ---------------------------------------------------------------------------
  // 1. 基礎大地與校外馬路
  // ---------------------------------------------------------------------------
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(280, 280), mats.grass);
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(-22, -0.02, -22);
  ground.receiveShadow = true;
  root.add(ground);

  // 校門前柏油路（廣志街 8 巷：X ∈ [26.3, 37.3], Z ∈ [-136, +80]，貫穿南北紅豆田且與人行道零重疊）
  const road = new THREE.Mesh(new THREE.PlaneGeometry(11, 216), mats.asphalt);
  road.rotation.x = -Math.PI / 2;
  road.position.set(31.8, 0.01, -28);
  road.receiveShadow = true;
  root.add(road);

  // 校門前磚紅碎石紋人行道（改用厚度 0.09 實體量體，頂面位於 Y=0.075，高於馬路 0.01 與大地 -0.02，X ∈ [22.7, 26.3] 徹底消除 z-fighting）
  const sidewalkMats = [
    mats.sidewalkCurb,
    mats.sidewalkCurb,
    mats.sidewalk,
    mats.sidewalkCurb,
    mats.sidewalkCurb,
    mats.sidewalkCurb
  ];
  const sidewalk = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.09, 108), sidewalkMats);
  sidewalk.position.set(24.5, 0.03, -22);
  sidewalk.receiveShadow = true;
  root.add(sidewalk);

  // 校門內紅黃格紋迎賓廣場（實體地坪 X ∈ [8.6, 22.7], Z ∈ [-15, +15]，頂面 Y=0.045，與人行道與馬路完全不重疊）
  const plazaMats = [
    mats.sidewalkCurb,
    mats.sidewalkCurb,
    mats.plaza,
    mats.sidewalkCurb,
    mats.sidewalkCurb,
    mats.sidewalkCurb
  ];
  const plaza = new THREE.Mesh(new THREE.BoxGeometry(14.1, 0.06, 30), plazaMats);
  plaza.position.set(15.65, 0.015, 0);
  plaza.receiveShadow = true;
  root.add(plaza);

  // ---------------------------------------------------------------------------
  // 2. 廣安國小洗石子校門＋左右特色雕塑（花瓣校徽與圓鐘）＋伸縮門
  // ---------------------------------------------------------------------------
  const gateGroup = new THREE.Group();
  root.add(gateGroup);

  function addGatePillar(zPos, withSidePillar) {
    // 主洗石子大方柱
    addBox(gateGroup, 2.2, 3.0, 2.2, 22.3, 1.5, zPos, mats.pebble);
    addBox(gateGroup, 2.5, 0.32, 2.5, 22.3, 3.16, zPos, mats.pebble);
    addBox(gateGroup, 1.9, 0.35, 1.9, 22.3, 3.48, zPos, mats.pebble);
    if (withSidePillar) {
      const sz = zPos > 0 ? zPos + 2.8 : zPos - 2.8;
      addBox(gateGroup, 1.4, 2.35, 1.6, 22.3, 1.18, sz, mats.pebble);
    }
  }
  addGatePillar(5.8, true);   // 左柱（面對校門左側 +Z）
  addGatePillar(-5.8, true);  // 右柱（面對校門右側 -Z）

  // ★ 左門柱頂：黃黑太陽花／校徽金屬雕塑（參照 MAK_7114.JPG，補上底座支撐柱避免懸空）
  addBox(gateGroup, 0.24, 0.36, 0.24, 22.3, 3.76, 5.8, mats.darkMetal);
  const emblemGroup = new THREE.Group();
  emblemGroup.position.set(22.3, 4.75, 5.8);
  const outerRing = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.09, 10, 28), mats.darkMetal);
  outerRing.rotation.y = Math.PI / 2;
  emblemGroup.add(outerRing);
  const emblemCore = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.16, 16), mats.darkMetal);
  emblemCore.rotation.z = Math.PI / 2;
  emblemGroup.add(emblemCore);
  const emblemDot = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.19, 14), mats.goldMetal);
  emblemDot.rotation.z = Math.PI / 2;
  emblemGroup.add(emblemDot);
  for (let i = 0; i < 8; i++) {
    const petal = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.72, 0.22), mats.goldMetal);
    const ang = (i / 8) * Math.PI * 2;
    petal.position.set(0, Math.sin(ang) * 0.52, Math.cos(ang) * 0.52);
    petal.rotation.x = -ang + Math.PI / 2;
    emblemGroup.add(petal);
  }
  gateGroup.add(emblemGroup);

  // ★ 右門柱頂：藍色圓形時鐘雕塑（參照 MAK_7114.JPG，補上底座支撐柱與雙面整點刻度）
  addBox(gateGroup, 0.24, 0.36, 0.24, 22.3, 3.76, -5.8, mats.darkMetal);
  const clockGroup = new THREE.Group();
  clockGroup.position.set(22.3, 4.75, -5.8);
  const clockFace = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.16, 24), mats.clockBlue);
  clockFace.rotation.z = Math.PI / 2;
  clockGroup.add(clockFace);
  const clockRim = new THREE.Mesh(new THREE.TorusGeometry(0.96, 0.09, 10, 28), mats.darkMetal);
  clockRim.rotation.y = Math.PI / 2;
  clockGroup.add(clockRim);
  // 12 整點刻度（雙面皆可見）
  for (let h = 0; h < 12; h++) {
    const a = (h / 12) * Math.PI * 2;
    const isMajor = h % 3 === 0;
    const tick = new THREE.Mesh(
      new THREE.BoxGeometry(0.19, isMajor ? 0.14 : 0.08, isMajor ? 0.06 : 0.04),
      mats.stripeWhite
    );
    tick.position.set(0, Math.sin(a) * 0.76, Math.cos(a) * 0.76);
    tick.rotation.x = -a + Math.PI / 2;
    clockGroup.add(tick);
  }
  // 雙面時針、分針與中心軸蓋
  addBox(clockGroup, 0.22, 0.52, 0.06, 0, 0.2, 0, mats.darkMetal, false, false);
  addBox(clockGroup, 0.22, 0.06, 0.42, 0, 0, 0.17, mats.darkMetal, false, false);
  const clockHub = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.24, 12), mats.goldMetal);
  clockHub.rotation.z = Math.PI / 2;
  clockGroup.add(clockHub);
  gateGroup.add(clockGroup);

  // 校門電動伸縮門（開半邊方便玩家直接走進去，補上上下橫桿更有結構感）
  for (let z = -4.3; z <= -2.1; z += 0.35) {
    addBox(gateGroup, 0.12, 1.75, 0.08, 22.3, 0.9, z, mats.gateGreen, false, false);
  }
  addBox(gateGroup, 0.14, 0.08, 2.35, 22.3, 1.65, -3.2, mats.gateGreen, false, false);
  addBox(gateGroup, 0.14, 0.08, 2.35, 22.3, 0.28, -3.2, mats.gateGreen, false, false);
  for (let z = 2.1; z <= 4.3; z += 0.35) {
    addBox(gateGroup, 0.12, 1.75, 0.08, 22.3, 0.9, z, mats.gateGreen, false, false);
  }
  addBox(gateGroup, 0.14, 0.08, 2.35, 22.3, 1.65, 3.2, mats.gateGreen, false, false);
  addBox(gateGroup, 0.14, 0.08, 2.35, 22.3, 0.28, 3.2, mats.gateGreen, false, false);

  // 校門兩側白磁磚圍牆＋頂部水泥壓頂＋門前綠籬花台（南段接南圍牆 Z=+22.5；北段一路連續延伸至東北後門南柱 Z=-66.5）
  addBox(gateGroup, 0.35, 1.9, 13.0, 22.3, 0.95, 16.0, mats.whiteWallTile);
  addBox(gateGroup, 0.42, 0.12, 13.1, 22.3, 1.96, 16.0, mats.creamConcrete, false, true);
  // 東側北段連續校園圍牆（Z ∈ [-66.5, -9.5]，長 57.0m，完整包覆在獨輪車練習牆 X=20.0 外側後方直通後門！）
  addBox(gateGroup, 0.35, 1.9, 57.0, 22.3, 0.95, -38.0, mats.whiteWallTile);
  addBox(gateGroup, 0.42, 0.12, 57.0, 22.3, 1.96, -38.0, mats.creamConcrete, false, true);
  addBox(gateGroup, 0.85, 0.75, 14, 23.0, 0.38, -16.5, mats.hedge);

  // ---------------------------------------------------------------------------
  // 3. ★ 廣園（大門北側外側：紅瓦牌樓、牛車輪石臼水景、蓮花池彩虹橋、兒童遊戲場）
  // ---------------------------------------------------------------------------
  const gardenGroup = new THREE.Group();
  root.add(gardenGroup);

  // 廣園紅瓦牌樓（位於前廣場北緣 Z = -14.8, X = +13.5，面對前廣場，補齊柱礎、頂樑、屋脊與木匾吊樑）
  addBox(gardenGroup, 0.82, 0.34, 0.82, 11.4, 0.17, -14.8, mats.pebble);
  addBox(gardenGroup, 0.82, 0.34, 0.82, 15.6, 0.17, -14.8, mats.pebble);
  addBox(gardenGroup, 0.55, 3.1, 0.55, 11.4, 1.55, -14.8, mats.pebble);
  addBox(gardenGroup, 0.55, 3.1, 0.55, 15.6, 1.55, -14.8, mats.pebble);
  // 洗石子橫樑與木匾承樑
  addBox(gardenGroup, 4.9, 0.3, 0.54, 13.5, 3.12, -14.8, mats.pebble);
  addBox(gardenGroup, 3.85, 0.14, 0.24, 13.5, 2.94, -14.8, mats.wood);
  // 紅瓦雙坡屋頂與屋脊
  const roofL = new THREE.Mesh(new THREE.BoxGeometry(5.3, 0.18, 1.45), mats.redRoofTile);
  roofL.position.set(13.5, 3.48, -14.28);
  roofL.rotation.x = 0.42;
  roofL.castShadow = true;
  gardenGroup.add(roofL);
  const roofR = new THREE.Mesh(new THREE.BoxGeometry(5.3, 0.18, 1.45), mats.redRoofTile);
  roofR.position.set(13.5, 3.48, -15.32);
  roofR.rotation.x = -0.42;
  roofR.castShadow = true;
  gardenGroup.add(roofR);
  addBox(gardenGroup, 5.45, 0.16, 0.22, 13.5, 3.8, -14.8, mats.redRoofTile);
  // 廣園木匾牌（緊密懸掛於橫樑下方）
  addBox(gardenGroup, 2.25, 0.84, 0.14, 13.5, 2.52, -14.8, mats.guangYuanSign, false, false);
  // 廣園兩側洗石子矮牆
  addBox(gardenGroup, 6.4, 0.85, 0.32, 8.0, 0.42, -14.8, mats.pebble);
  addBox(gardenGroup, 5.5, 0.85, 0.32, 18.6, 0.42, -14.8, mats.pebble);

  // 生態蓮花池（X = +11.5, Z = -22.5）與七彩彩虹拱橋（參照 MAK_7146.JPG）
  const pond = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.0, 0.2, 24), mats.water);
  pond.position.set(11.5, 0.06, -22.5);
  pond.scale.set(1.15, 1, 1.45);
  gardenGroup.add(pond);
  // 池畔鵝卵石圈與荷葉
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    const stone = new THREE.Mesh(new THREE.DodecahedronGeometry(0.45, 0), mats.pebble);
    stone.position.set(11.5 + Math.cos(a) * 4.7, 0.2, -22.5 + Math.sin(a) * 5.9);
    stone.scale.set(1.1, 0.55, 1.1);
    gardenGroup.add(stone);
  }
  for (let i = 0; i < 14; i++) {
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.04, 12), mats.lilyPad);
    pad.position.set(9.5 + (i % 4) * 1.3, 0.18, -25.5 + Math.floor(i / 4) * 1.6);
    gardenGroup.add(pad);
  }
  // ★ 七彩欄杆彩虹拱橋
  const bridgeGroup = new THREE.Group();
  bridgeGroup.position.set(11.5, 0.25, -19.2);
  addBox(bridgeGroup, 1.6, 0.14, 4.4, 0, 0.35, 0, mats.wood);
  const railColors = [mats.playRed, mats.playYellow, mats.playGreen, mats.playBlue];
  [-0.75, 0.75].forEach((rx) => {
    const arch = new THREE.Mesh(new THREE.TorusGeometry(2.1, 0.06, 8, 20, Math.PI), mats.playGreen);
    arch.rotation.y = Math.PI / 2;
    arch.position.set(rx, 0.25, 0);
    bridgeGroup.add(arch);
    for (let k = -3; k <= 3; k++) {
      const bz = k * 0.55;
      const bh = Math.sqrt(Math.max(0.1, 2.1 * 2.1 - bz * bz)) * 0.85;
      addBox(bridgeGroup, 0.06, bh, 0.06, rx, 0.25 + bh / 2, bz, railColors[(k + 4) % 4], false, false);
    }
  });
  gardenGroup.add(bridgeGroup);

  // ★ 傳統木牛車輪水景（參照 MAK_7127.JPG，靠近北翼紅磚牆旁）
  const wheelGroup = new THREE.Group();
  wheelGroup.position.set(6.5, 0, -17.5);
  addBox(wheelGroup, 0.22, 2.6, 0.22, 0, 1.3, -0.5, mats.wood);
  addBox(wheelGroup, 0.22, 2.6, 0.22, 0, 1.3, 0.5, mats.wood);
  const wheelRim = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.09, 10, 20), mats.redRoofTile);
  wheelRim.position.set(0.2, 1.75, 0);
  wheelRim.rotation.y = Math.PI / 2;
  wheelGroup.add(wheelRim);
  for (let s = 0; s < 6; s++) {
    const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.85, 6), mats.redRoofTile);
    sp.position.set(0.2, 1.75, 0);
    sp.rotation.x = (s / 6) * Math.PI;
    wheelGroup.add(sp);
  }
  const basin = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 0.85, 0.65, 16), mats.pebble);
  basin.position.set(0.6, 0.33, 0);
  wheelGroup.add(basin);
  gardenGroup.add(wheelGroup);

  // ★ 兒童遊戲場（綠龜屋頂藍黃溜滑梯、藍色鞦韆、紅瓦木涼亭，參照 MAK_7155.JPG）
  const playX = 11.5, playZ = -35.5;
  const padMesh = new THREE.Mesh(new THREE.PlaneGeometry(13, 10), mats.rubberPad);
  padMesh.rotation.x = -Math.PI / 2;
  padMesh.position.set(playX, 0.04, playZ);
  padMesh.receiveShadow = true;
  gardenGroup.add(padMesh);
  // 溜滑梯塔與綠龜屋頂
  addBox(gardenGroup, 2.2, 2.4, 2.2, playX - 1.5, 1.2, playZ, mats.playBlue);
  const turtleRoof = new THREE.Mesh(new THREE.SphereGeometry(1.65, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), mats.playGreen);
  turtleRoof.position.set(playX - 1.5, 2.35, playZ);
  turtleRoof.castShadow = true;
  gardenGroup.add(turtleRoof);
  // 黃色滑道
  const slide = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.14, 3.2), mats.playYellow);
  slide.position.set(playX - 1.5, 0.85, playZ + 2.3);
  slide.rotation.x = 0.45;
  gardenGroup.add(slide);
  // 藍色雙座鞦韆架
  for (let i = 0; i < 3; i++) {
    const arch = new THREE.Mesh(new THREE.TorusGeometry(1.3, 0.1, 8, 16, Math.PI), mats.playBlue);
    arch.position.set(playX + 3.2, 1.2, playZ - 2.0 + i * 1.9);
    gardenGroup.add(arch);
  }
  addBox(gardenGroup, 0.16, 0.16, 4.2, playX + 3.2, 2.5, playZ, mats.playBlue);
  // 紅瓦木造涼亭（在遊戲場南側）
  const pavX = 15.8, pavZ = -29.2;
  [[-2.2, -1.6], [2.2, -1.6], [-2.2, 1.6], [2.2, 1.6]].forEach(([dx, dz]) => {
    addBox(gardenGroup, 0.24, 2.8, 0.24, pavX + dx, 1.4, pavZ + dz, mats.wood);
  });
  const pavRoof = new THREE.Mesh(new THREE.ConeGeometry(3.8, 1.35, 4), mats.redRoofTile);
  pavRoof.position.set(pavX, 3.45, pavZ);
  pavRoof.rotation.y = Math.PI / 4;
  pavRoof.castShadow = true;
  gardenGroup.add(pavRoof);

  // ---------------------------------------------------------------------------
  // 4. ★ L 型中庭花園、紅磚步道、方正矮綠籬與校舍大樹（參照 MAK_7179.JPG）
  // ---------------------------------------------------------------------------
  const courtGroup = new THREE.Group();
  root.add(courtGroup);

  // 穿堂通往操場的紅磚人行步道
  const pathMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 14), mats.redPath);
  pathMesh.rotation.x = -Math.PI / 2;
  pathMesh.rotation.z = -0.38;
  pathMesh.position.set(-11.2, 0.04, -10.8);
  pathMesh.receiveShadow = true;
  courtGroup.add(pathMesh);

  // 修剪方正的矮灌木綠籬（保留風雨操場 X∈[-44.5, -17.5] 往操場方向完全暢通無阻，僅於保健室前與 A 棟北翼分段點綴）
  addBox(courtGroup, 4.2, 0.65, 0.8, -15.2, 0.325, -9.2, mats.hedge);
  // A 棟北翼操場側矮綠籬（退至 X=-10.8 留寬敞步道，並於中段留 5m 通行缺口）
  addBox(courtGroup, 0.85, 0.68, 7.0, -10.8, 0.34, -18.0, mats.hedge);
  addBox(courtGroup, 0.85, 0.68, 7.0, -10.8, 0.34, -30.0, mats.hedge);

  // ---------------------------------------------------------------------------
  // 5. ★ 200 米 7 道紅土 PU 操場 ＋ 司令台前 100 公尺直線跑道一路連通至幼兒園廚房旁
  // ---------------------------------------------------------------------------
  // 世界範圍：X ∈ [-70.5, -12.5]（寬 58m），Z ∈ [-75.5, +12.5]（長 88m，百米直道直通廚房旁！）
  const trackW = 58;
  const trackH = 88;
  const trackX = -41.5;
  const trackZ = -31.5;
  const trackPlane = new THREE.Mesh(new THREE.PlaneGeometry(trackW, trackH), mats.trackField);
  trackPlane.rotation.x = -Math.PI / 2;
  trackPlane.position.set(trackX, 0.05, trackZ);
  trackPlane.receiveShadow = true;
  root.add(trackPlane);

  // ---------------------------------------------------------------------------
  // 5B. ★ 真正「戶外籃球場（東北角近廣志街側門）」— 雙籃球架 ＋ 靠圍牆側獨輪車練習牆！
  // ---------------------------------------------------------------------------
  const bbGroup = new THREE.Group();
  const bbX = 11.2, bbZ = -55.5;
  bbGroup.position.set(bbX, 0, bbZ);
  root.add(bbGroup);

  const bbPlane = new THREE.Mesh(new THREE.PlaneGeometry(15.6, 22.8), mats.basketballCourt);
  bbPlane.rotation.x = -Math.PI / 2;
  bbPlane.position.y = 0.055;
  bbPlane.receiveShadow = true;
  bbGroup.add(bbPlane);

  // 兩座標準戶外籃球架（南北兩端，對齊籃球場長軸！）
  [-10.2, 10.2].forEach((dz) => {
    const dir = dz > 0 ? -1 : 1;
    // 主立柱＋懸臂
    addBox(bbGroup, 0.24, 3.4, 0.24, 0, 1.7, dz, mats.darkMetal);
    addBox(bbGroup, 0.22, 0.22, 1.15, 0, 3.18, dz + dir * 0.55, mats.darkMetal);
    // 白色籃板＋紅框線＋橘紅籃圈
    addBox(bbGroup, 1.85, 1.15, 0.1, 0, 3.12, dz + dir * 1.12, mats.stripeWhite);
    addBox(bbGroup, 0.65, 0.45, 0.12, 0, 2.96, dz + dir * 1.13, mats.playRed, false, false);
    const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.035, 8, 18), mats.playRed);
    hoop.rotation.x = Math.PI / 2;
    hoop.position.set(0, 2.82, dz + dir * 1.44);
    bbGroup.add(hoop);
  });

  // ★ 籃球場「獨輪車練習用牆＋藍色護網」：移至東側靠廣志街圍牆邊（+8.8），而非操場邊！
  addBox(bbGroup, 0.42, 3.2, 15.0, 8.8, 1.6, 0, mats.creamConcrete);
  addBox(bbGroup, 0.12, 1.4, 15.0, 8.8, 3.9, 0, mats.fenceBlue, false, false);

  // 夜間照明燈柱（兩支高桿，置於北側兩角避免遮擋西南側最佳取景視角）
  [[8.6, -10.8], [-8.4, -10.8]].forEach(([lx, lz]) => {
    const lampPole = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 9.5, 8), mats.darkMetal);
    lampPole.position.set(lx, 4.75, lz);
    bbGroup.add(lampPole);
    addBox(bbGroup, 1.2, 0.32, 0.35, lx, 9.5, lz, mats.stripeWhite, false, false);
  });

  // ---------------------------------------------------------------------------
  // 5C. ★ 跳遠助跑道與沙坑 ＋ 農作物教學園區（對齊 114 平面圖與空拍圖）
  // ---------------------------------------------------------------------------
  // 跳遠場：位於 A 棟北端外與籃球場之間（X = -1.8, Z = -52.0，實體量體＋內凹沙坑零 z-fighting）
  addBox(root, 1.9, 0.05, 13.5, -1.8, 0.025, -48.2, mats.redRunway, false, true);
  // 助跑道兩側白邊線
  addBox(root, 0.06, 0.015, 13.5, -2.72, 0.053, -48.2, mats.stripeWhite, false, false);
  addBox(root, 0.06, 0.015, 13.5, -0.88, 0.053, -48.2, mats.stripeWhite, false, false);
  // 白色起跳板（緊貼助跑道北端）
  addBox(root, 1.9, 0.06, 0.32, -1.8, 0.03, -55.05, mats.stripeWhite, false, true);
  // 跳遠沙坑四邊水泥護緣（頂面 Y=0.18）＋ 內凹實體細沙（頂面 Y=0.11，無共面重疊）
  addBox(root, 3.6, 0.18, 0.22, -1.8, 0.09, -55.6, mats.creamConcrete, false, true);
  addBox(root, 3.6, 0.18, 0.22, -1.8, 0.09, -61.6, mats.creamConcrete, false, true);
  addBox(root, 0.22, 0.18, 5.8, -3.49, 0.09, -58.6, mats.creamConcrete, false, true);
  addBox(root, 0.22, 0.18, 5.8, -0.11, 0.09, -58.6, mats.creamConcrete, false, true);
  addBox(root, 3.16, 0.12, 5.78, -1.8, 0.05, -58.6, mats.sand, false, true);

  // 農作物教學園區（操場東北弧外側綠地 X = -12.5, Z = -64.5）
  for (let r = 0; r < 3; r++) {
    addBox(root, 7.2, 0.28, 1.4, -12.5, 0.14, -62.5 - r * 2.2, mats.soil, false, true);
    for (let c = 0; c < 6; c++) {
      const veg = new THREE.Mesh(new THREE.DodecahedronGeometry(0.32, 0), mats.foliage2);
      veg.position.set(-15.4 + c * 1.15, 0.42, -62.5 - r * 2.2);
      root.add(veg);
    }
  }

  // ---------------------------------------------------------------------------
  // 5D. ★ 校園南側附屬設施與直通廚房「水泥路面」（全部車棚與房舍緊靠南圍牆 Z=+22.5 一字排開！）
  // ---------------------------------------------------------------------------
  // ★ 車棚與校舍之間一整條寬闊「水泥路面」：由校門前廣場南緣（X=+20.2）筆直向西直通幼兒園廚房與百米跑道南端！
  // 採三段邊對邊實體薄板（厚 0.08，頂面 Y=0.048，標記 noCollide=true），與前廣場（Z<=15.0）及操場（Z<=12.5）零重疊
  function addConcreteRoadSlab(w, d, cx, cz, topMat) {
    const slabMats = [
      mats.sidewalkCurb, mats.sidewalkCurb, topMat,
      mats.sidewalkCurb, mats.sidewalkCurb, mats.sidewalkCurb
    ];
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.08, d), slabMats);
    m.position.set(cx, 0.008, cz);
    m.receiveShadow = true;
    m.userData.noCollide = true;
    root.add(m);
    return m;
  }
  // 東段（銜接前廣場南緣 Z=15.0，行經教師汽車棚前方：X∈[8.6, 20.2], Z∈[15.0, 17.4]）
  addConcreteRoadSlab(11.6, 2.4, 14.4, 16.2, mats.concreteRoadEast);
  // 中段主幹道（校舍與靠南圍牆學生車棚／機房之間：X∈[-56.5, 8.6], Z∈[14.2, 17.4]，寬 3.2m）
  addConcreteRoadSlab(65.1, 3.2, -23.95, 15.8, mats.concreteRoadMain);
  // 西段廚房前廣場（銜接主幹道、百米直道南端與幼兒園廚房正門口：X∈[-66.5, -56.5], Z∈[12.6, 16.0]）
  addConcreteRoadSlab(10.0, 3.4, -61.5, 14.3, mats.concreteRoadApron);

  // 教師汽車停車棚（緊靠南側圍牆內側 Z∈[17.6, 22.2]，東段 X∈[5.5, 20.0]）
  addBox(root, 14.5, 0.16, 4.6, 12.75, 2.75, 19.9, mats.shedRoof);
  [5.8, 10.4, 15.0, 19.6].forEach((px) => {
    addBox(root, 0.18, 2.7, 0.18, px, 1.35, 17.85, mats.darkMetal);
    addBox(root, 0.18, 2.7, 0.18, px, 1.35, 22.0, mats.darkMetal);
  });

  // 學生腳踏車棚（緊靠南側圍牆內側 Z∈[18.2, 22.2]，中段 X∈[-28.0, -4.0]）
  addBox(root, 24.0, 0.14, 4.0, -16.0, 2.45, 20.2, mats.shedRoof);
  for (let px = -27.5; px <= -4.5; px += 4.6) {
    addBox(root, 0.16, 2.4, 0.16, px, 1.2, 18.4, mats.darkMetal);
    addBox(root, 0.16, 2.4, 0.16, px, 1.2, 22.0, mats.darkMetal);
  }

  // 消防機房 ＋ 回收場（緊靠南側圍牆內側 Z∈[18.4, 22.2]，往西依序排列，門皆朝北面向水泥路面）
  addBox(root, 3.8, 2.6, 3.8, -36.5, 1.3, 20.3, mats.creamConcrete); // 消防機房
  addBox(root, 4.2, 0.18, 4.2, -36.5, 2.68, 20.15, mats.shedRoof);
  addBox(root, 1.25, 2.05, 0.12, -36.5, 1.03, 18.38, mats.playRed, false, false);
  addBox(root, 4.8, 2.6, 3.8, -43.0, 1.3, 20.3, mats.creamConcrete); // 回收場／資源回收室
  addBox(root, 5.2, 0.18, 4.2, -43.0, 2.68, 20.15, mats.shedRoof);
  addBox(root, 1.9, 2.05, 0.12, -43.0, 1.03, 18.38, mats.kitchenDoor, false, false);

  // 非營利幼兒園廚房（移至西南角緊靠南圍牆 Z∈[16.1, 22.1] 與百米直線跑道南端旁，不壓跑道且正對水泥路面！）
  const kitchenGroup = new THREE.Group();
  kitchenGroup.position.set(-62.4, 0, 19.1);
  root.add(kitchenGroup);
  // 主建築量體與底部磚紅腰線（深度 6.0，南背貼緊 Z=+22.1、北門面 Z=+16.1）
  addBox(kitchenGroup, 8.2, 3.25, 6.0, 0, 1.625, 0, mats.creamConcrete);
  addBox(kitchenGroup, 8.32, 0.72, 6.12, 0, 0.36, 0, mats.kitchenTrim, false, true);
  // 斜屋頂主體＋北側（面向水泥路面與百米跑道）挑出遮雨屋簷與立柱
  const kitchenRoof = new THREE.Mesh(new THREE.BoxGeometry(8.9, 0.22, 7.3), mats.shedRoof);
  kitchenRoof.position.set(0, 3.42, -0.35);
  kitchenRoof.rotation.x = -0.05;
  kitchenRoof.castShadow = true;
  kitchenRoof.receiveShadow = true;
  kitchenGroup.add(kitchenRoof);
  // 屋簷前緣收邊條與兩支支撐鋼柱（寬敞 7.3m 入口不擋動線）
  addBox(kitchenGroup, 8.92, 0.16, 0.1, 0, 3.2, -3.98, mats.creamConcrete, false, false);
  [-3.65, 3.65].forEach((px) => {
    addBox(kitchenGroup, 0.14, 3.16, 0.14, px, 1.58, -3.72, mats.darkMetal);
  });
  // 廚房排煙風管罩（屋頂西側點綴生活感）
  addBox(kitchenGroup, 0.75, 0.75, 0.75, -2.3, 3.85, 0.6, mats.kitchenDoor);
  addBox(kitchenGroup, 0.95, 0.12, 0.95, -2.3, 4.28, 0.6, mats.darkMetal, false, false);
  // 北面（local Z = -3.0，面向水泥路與百米跑道起點）不鏽鋼雙框廚房入口門＋玻璃視窗＋門檻階梯
  addBox(kitchenGroup, 1.42, 2.26, 0.14, 2.15, 1.13, -3.01, mats.darkMetal, false, false);
  addBox(kitchenGroup, 1.24, 2.12, 0.16, 2.15, 1.11, -3.03, mats.kitchenDoor, false, false);
  addBox(kitchenGroup, 0.72, 0.72, 0.19, 2.15, 1.56, -3.04, mats.kitchenWindow, false, false);
  addBox(kitchenGroup, 0.08, 0.24, 0.24, 1.68, 1.05, -3.06, mats.darkMetal, false, false);
  const kitchenStep = addBox(kitchenGroup, 1.85, 0.14, 0.75, 2.15, 0.07, -3.38, mats.creamConcrete, false, true);
  kitchenStep.userData.noCollide = true;
  // 北面（面向跑道）寬大鋁框配膳／通風窗與窗台
  addBox(kitchenGroup, 2.9, 1.28, 0.14, -1.45, 1.72, -3.02, mats.kitchenWindow, false, false);
  addBox(kitchenGroup, 3.12, 0.12, 0.28, -1.45, 1.04, -3.08, mats.creamConcrete, false, true);
  // 東側面通風窗（面向水泥路面來向）
  addBox(kitchenGroup, 0.14, 1.15, 2.2, 4.12, 1.72, 0, mats.kitchenWindow, false, false);
  // ★「幼兒園廚房」小招牌（掛於屋簷下方正中央，從水泥路與百米跑道起點清晰可見！）
  addBox(kitchenGroup, 3.4, 0.66, 0.1, 0, 2.74, -3.12, mats.kitchenSign, false, false);

  // 東北後門（籃球場東側臨廣志街 8 巷，含洗石子柱帽、淡綠半開伸縮鐵門與後門北柱至東北角收口圍牆）
  addBox(root, 1.2, 2.4, 1.2, 22.3, 1.2, -66.5, mats.pebble);
  addBox(root, 1.4, 0.2, 1.4, 22.3, 2.5, -66.5, mats.pebble);
  addBox(root, 1.2, 2.4, 1.2, 22.3, 1.2, -71.5, mats.pebble);
  addBox(root, 1.4, 0.2, 1.4, 22.3, 2.5, -71.5, mats.pebble);
  // 東北後門淡綠伸縮鐵門（兩側半開，中央保留 1.2m 通道）
  for (let z = -70.7; z <= -69.6; z += 0.35) {
    addBox(root, 0.1, 1.7, 0.08, 22.3, 0.88, z, mats.gateGreen, false, false);
  }
  addBox(root, 0.12, 0.08, 1.25, 22.3, 1.62, -70.18, mats.gateGreen, false, false);
  addBox(root, 0.12, 0.08, 1.25, 22.3, 0.26, -70.18, mats.gateGreen, false, false);
  for (let z = -68.4; z <= -67.3; z += 0.35) {
    addBox(root, 0.1, 1.7, 0.08, 22.3, 0.88, z, mats.gateGreen, false, false);
  }
  addBox(root, 0.12, 0.08, 1.25, 22.3, 1.62, -67.82, mats.gateGreen, false, false);
  addBox(root, 0.12, 0.08, 1.25, 22.3, 0.26, -67.82, mats.gateGreen, false, false);
  // 後門北柱（Z=-71.5）至東北轉角北圍牆（Z=-75.5）收口圍牆＋壓頂
  addBox(root, 0.35, 1.9, 4.15, 22.3, 0.95, -73.575, mats.whiteWallTile);
  addBox(root, 0.42, 0.12, 4.2, 22.3, 1.96, -73.58, mats.creamConcrete, false, true);

  // ★ 紅白條紋棚司令台（位於操場西側百米直道外側 X = -67.5, Z = -37.5，面向 +X 校舍）
  const stageGroup = new THREE.Group();
  stageGroup.position.set(-67.5, 0, -37.5);
  root.add(stageGroup);
  // 深綠水泥基座（參照 MAK_7169.JPG）
  addBox(stageGroup, 5.2, 0.95, 11.2, 0, 0.475, 0, mats.deepGreen);
  // 台面與前方三階登台台階
  addBox(stageGroup, 4.8, 0.16, 10.6, 0, 1.02, 0, mats.creamConcrete);
  addBox(stageGroup, 0.42, 0.82, 3.2, 2.68, 0.41, 0, mats.creamConcrete);
  addBox(stageGroup, 0.42, 0.54, 3.2, 3.08, 0.27, 0, mats.creamConcrete);
  addBox(stageGroup, 0.42, 0.26, 3.2, 3.48, 0.13, 0, mats.creamConcrete);
  // 司令台中央木質講台與兩側護欄
  addBox(stageGroup, 0.62, 1.02, 1.15, 1.65, 1.61, 0, mats.wood);
  addBox(stageGroup, 0.74, 0.08, 1.28, 1.65, 2.14, 0, mats.creamConcrete, false, false);
  [-5.1, 5.1].forEach((rz) => {
    addBox(stageGroup, 4.2, 0.1, 0.1, 0.1, 1.88, rz, mats.creamConcrete, false, false);
    addBox(stageGroup, 4.2, 0.08, 0.08, 0.1, 1.48, rz, mats.darkMetal, false, false);
  });
  // 背牆與彩繪壁畫
  addBox(stageGroup, 0.35, 3.6, 10.2, -2.1, 2.75, 0, mats.creamConcrete);
  const stageMuralMesh = new THREE.Mesh(new THREE.PlaneGeometry(9.2, 2.9), mats.stageMural);
  stageMuralMesh.rotation.y = Math.PI / 2;
  stageMuralMesh.position.set(-1.9, 2.65, 0);
  stageGroup.add(stageMuralMesh);
  // 四根米色斜頂柱
  [[-2.0, -4.8], [-2.0, 4.8], [2.1, -4.8], [2.1, 4.8]].forEach(([dx, dz]) => {
    addBox(stageGroup, 0.4, 3.8, 0.4, dx, 2.9, dz, mats.creamConcrete);
  });
  // 斜屋頂與標誌性「紅白相間遮雨棚」
  const stRoof = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.32, 12.0), mats.creamConcrete);
  stRoof.position.set(0.2, 4.85, 0);
  stRoof.rotation.z = 0.08;
  stRoof.castShadow = true;
  stageGroup.add(stRoof);
  for (let i = 0; i < 18; i++) {
    const zStripe = -5.6 + i * 0.65;
    addBox(stageGroup, 0.18, 0.55, 0.62, 3.25, 4.65, zStripe, i % 2 === 0 ? mats.stripeRed : mats.stripeWhite, false, false);
  }
  // 國旗旗桿、金色頂球與雙面立體飄揚國旗（以旗桿為軸心自然擺動）
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.1, 10.5, 10), mats.stripeWhite);
  pole.position.set(2.8, 5.25, 7.2);
  stageGroup.add(pole);
  const poleBall = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), mats.goldMetal);
  poleBall.position.set(2.8, 10.56, 7.2);
  stageGroup.add(poleBall);
  const flag = new THREE.Group();
  flag.position.set(2.85, 9.6, 7.2);
  flag.name = 'NationalFlag';
  addBox(flag, 2.1, 1.35, 0.03, 1.05, 0, 0, mats.playRed, false, false);
  addBox(flag, 1.02, 0.68, 0.045, 0.51, 0.335, 0, mats.playBlue, false, false);
  const sunDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.055, 12), mats.stripeWhite);
  sunDisc.rotation.x = Math.PI / 2;
  sunDisc.position.set(0.51, 0.335, 0);
  flag.add(sunDisc);
  stageGroup.add(flag);

  // ---------------------------------------------------------------------------
  // 6. 彩繪圍牆與★ 屏東萬丹風情：高聳檳榔樹林 & 茂密校園大樹
  // ---------------------------------------------------------------------------
  // 西側彩繪圍牆（司令台後方 X = -72.5，一路延伸至西南角 Z = +22.5）、北側圍牆（Z = -75.5，東緣精準收齊 X = 22.48）與南側完整圍牆（Z = +22.5）
  addBox(root, 0.35, 2.2, 98.5, -72.5, 1.1, -26.75, mats.paintedWall);
  addBox(root, 95.15, 2.2, 0.35, -25.1, 1.1, -75.5, mats.paintedWall);
  // ★ 南側校園完整白磁磚圍牆（Z = +22.5，從校門南段 X = +22.3 一路連通至西側圍牆 X = -72.5，清楚隔開南側紅豆田）
  addBox(root, 95.15, 2.0, 0.35, -25.1, 1.0, 22.5, mats.whiteWallTile);
  addBox(root, 95.3, 0.12, 0.44, -25.1, 2.06, 22.5, mats.creamConcrete, false, true);

  // 通用圓冠大樹生成器（多層球冠＋樹幹；樹葉球冠標記 noCollide=true 絕不阻擋 2F/3F 走廊）
  function addCampusTree(x, z, scale = 1.0, goldTint = false) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    const trunkH = 3.2 * scale;
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22 * scale, 0.34 * scale, trunkH, 8), mats.trunk);
    trunk.position.y = trunkH / 2;
    trunk.castShadow = true;
    g.add(trunk);

    const leafMat = goldTint ? mats.foliageGold : (Math.abs(Math.round(x + z)) % 2 === 0 ? mats.foliage1 : mats.foliage2);
    const blobs = [
      [0, trunkH + 1.5 * scale, 0, 2.0 * scale],
      [0.95 * scale, trunkH + 0.95 * scale, 0.65 * scale, 1.35 * scale],
      [-0.9 * scale, trunkH + 1.1 * scale, -0.6 * scale, 1.45 * scale],
      [0.3 * scale, trunkH + 2.3 * scale, -0.5 * scale, 1.3 * scale]
    ];
    blobs.forEach(([bx, by, bz, br]) => {
      const sp = new THREE.Mesh(new THREE.DodecahedronGeometry(br, 1), leafMat);
      sp.position.set(bx, by, bz);
      sp.castShadow = true;
      sp.receiveShadow = true;
      sp.userData.noCollide = true;
      g.add(sp);
    });
    root.add(g);
  }

  // 屏東萬丹特色：瘦長高聳檳榔樹（共用幾何體提升效能，集中種植於西側司令台後方檳榔園）
  const palmTrunkGeo = new THREE.CylinderGeometry(0.11, 0.17, 1, 7);
  const palmFrondGeo = new THREE.ConeGeometry(0.46, 2.5, 5);
  const shrubGeo = new THREE.DodecahedronGeometry(0.85, 0);

  function addBetelPalm(parent, x, z, h = 11.5) {
    const g = new THREE.Group();
    g.position.set(x, 0.04, z);
    const trunk = new THREE.Mesh(palmTrunkGeo, mats.trunk);
    trunk.scale.set(1, h, 1);
    trunk.position.y = h / 2;
    trunk.rotation.z = ((Math.abs(Math.round(x * 13 + z * 7)) % 7) - 3) * 0.011;
    g.add(trunk);
    // 羽狀頂葉叢（標記 noCollide=true）
    const leafMat = Math.abs(Math.round(x + z)) % 2 === 0 ? mats.foliage1 : mats.foliage2;
    for (let i = 0; i < 7; i++) {
      const ang = (i / 7) * Math.PI * 2;
      const frond = new THREE.Mesh(palmFrondGeo, leafMat);
      frond.position.set(Math.cos(ang) * 0.92, h + 0.1, Math.sin(ang) * 0.92);
      frond.rotation.z = -Math.cos(ang) * 1.15;
      frond.rotation.x = Math.sin(ang) * 1.15;
      frond.userData.noCollide = true;
      g.add(frond);
    }
    parent.add(g);
  }

  // 擺放中庭、操場邊、廣園大樹（全面外移並精算樹冠外緣，距校舍牆面及 2F/3F 走廊外緣皆保持 >= 2.1m 淨空！）
  const treeCoords = [
    // A 棟北翼操場側行道樹（走廊外緣 X=-7.08，樹冠最東緣 <= -9.27，淨空 >= 2.19m）
    [-11.8, -16.5, 1.05, false], [-11.8, -23.5, 1.1, false], [-11.8, -31.0, 1.0, true],
    // B 棟主教學翼操場側樹木（走廊外緣 Z=-6.3，樹冠最南緣 <= -8.60，淨空 >= 2.30m，且保留風雨操場開闊通透）
    [-15.5, -10.6, 0.98, true], [-23.0, -10.6, 1.0, true], [-31.0, -10.6, 0.96, true],
    // 廣園東側林蔭大樹（A 棟東牆 X=4.5 / 3.0，樹冠最西緣皆保持 >= 2.20m 淨空）
    [9.0, -12.6, 0.98, false], [17.8, -18.5, 1.2, true], [18.5, -25.0, 1.1, true], [8.0, -40.2, 1.0, false],
    // 籃球場北側與操場北側綠樹
    [18.5, -69.0, 1.25, false], [-66, -54, 1.0, true], [-66, -61, 1.05, true], [-58, -71, 1.2, false], [-22, -71, 1.25, false],
    // B 棟與水泥路之間的南側草坪綠帶大樹（距 B 棟南廊 Z=6.3 與 A 棟東牆皆 >= 2.45m，且全數避開 Z∈[14.2, 17.4] 水泥路面）
    [9.2, 11.6, 0.95, false], [-15.5, 10.8, 1.0, false], [-23.5, 10.8, 1.0, true], [-33.0, 10.8, 1.0, false]
  ];
  treeCoords.forEach(([x, z, sc, gold]) => addCampusTree(x, z, sc, gold));

  // ---------------------------------------------------------------------------
  // 6B. ★ 西側司令台後方「萬丹檳榔園」（X < -73.5，多排整齊成列高聳檳榔林＋深色園土灌木底層）
  // ---------------------------------------------------------------------------
  const betelGroup = new THREE.Group();
  betelGroup.name = 'WandanBetelOrchard';
  root.add(betelGroup);

  // 檳榔園深色濕潤園土地坪（實體厚度 0.08，頂面 Y=0.04 高於大地 -0.02 零 z-fighting）
  const betelPadMats = [
    mats.bund, mats.bund, mats.betelSoil, mats.bund, mats.bund, mats.bund
  ];
  const betelPad = new THREE.Mesh(new THREE.BoxGeometry(48, 0.08, 102), betelPadMats);
  betelPad.position.set(-97.5, 0.0, -28);
  betelPad.receiveShadow = true;
  betelGroup.add(betelPad);
  // 圍牆外園土邊埂
  addBox(betelGroup, 0.7, 0.22, 102, -73.6, 0.11, -28, mats.bund, false, true);

  // 6 排深向西延伸的整齊萬丹檳榔園（保留中央農作便道與自然高矮錯落）
  const palmColsX = [-76.4, -82.2, -88.2, -94.6, -101.2, -108.2];
  palmColsX.forEach((bx, ci) => {
    for (let z = -73; z <= 18; z += 5.4) {
      // 呼應空拍圖司令台正後方細長農耕綠帶，保留微量條帶通透感
      if (ci >= 2 && z > -31 && z < -23) continue;
      const hash = Math.abs(Math.round(bx * 11 + z * 17));
      const jx = ((hash % 5) - 2) * 0.35;
      const jz = (((hash >> 2) % 5) - 2) * 0.35;
      const h = 10.4 + (hash % 5) * 0.85;
      addBetelPalm(betelGroup, bx + jx, z + jz, h);
      // 檳榔園底層灌木叢（營造濃厚熱帶園林層次）
      if ((ci + Math.abs(Math.round(z))) % 2 === 0) {
        const sh = new THREE.Mesh(shrubGeo, mats.orchardShrub);
        sh.position.set(bx + jx + 1.2, 0.42, z + jz + 1.4);
        sh.scale.set(1.35, 0.62, 1.35);
        betelGroup.add(sh);
      }
    }
  });

  // ---------------------------------------------------------------------------
  // 6C. ★ 屏東萬丹「紅豆故鄉」：校園南北兩側與廣志街對面分格紅豆田（田埂＋立體紅豆畦列＋灌溉水溝）
  // ---------------------------------------------------------------------------
  const farmGroup = new THREE.Group();
  farmGroup.name = 'WandanRedBeanFields';
  root.add(farmGroup);

  function addIrrigationDitch(cx, cz, len, orient) {
    if (orient === 'EW') {
      // 水泥溝槽與清澈灌溉水帶（頂面 Y=0.037，與南北向溝槽微差 0.002 消除交叉口 z-fighting）
      addBox(farmGroup, len, 0.08, 0.96, cx, 0.002, cz, mats.ditchConcrete, false, true);
      addBox(farmGroup, len, 0.04, 0.62, cx, 0.037, cz, mats.ditchWater, false, false);
    } else {
      addBox(farmGroup, 0.96, 0.08, len, cx, 0.0, cz, mats.ditchConcrete, false, true);
      addBox(farmGroup, 0.62, 0.04, len, cx, 0.035, cz, mats.ditchWater, false, false);
    }
  }

  function addRedBeanPlot(cx, cz, w, d, rowDir = 'EW', with3DRidges = true, useAlt = false) {
    const baseTex = useAlt ? tex.redBeanFieldAlt : tex.redBeanField;
    const t = baseTex.clone();
    t.needsUpdate = true;
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    if (rowDir === 'NS') {
      t.center.set(0.5, 0.5);
      t.rotation = Math.PI / 2;
      t.repeat.set(d / 10.5, w / 10.5);
    } else {
      t.repeat.set(w / 10.5, d / 10.5);
    }
    const topMat = new THREE.MeshStandardMaterial({ map: t, roughness: 0.92 });
    const plotMats = [mats.bund, mats.bund, topMat, mats.bund, mats.bund, mats.bund];
    // 實體紅豆田畦面（厚 0.12，頂面 Y=0.06，徹底杜絕與大地 -0.02 的 z-fighting）
    const fieldMesh = new THREE.Mesh(new THREE.BoxGeometry(w, 0.12, d), plotMats);
    fieldMesh.position.set(cx, 0.0, cz);
    fieldMesh.receiveShadow = true;
    farmGroup.add(fieldMesh);

    // 四周立體泥土田埂（頂面 Y=0.19）＋ 頂部草緣
    const bt = 0.55;
    addBox(farmGroup, w + bt, 0.2, bt, cx, 0.08, cz - d / 2, mats.bund, false, true);
    addBox(farmGroup, w + bt, 0.2, bt, cx, 0.08, cz + d / 2, mats.bund, false, true);
    addBox(farmGroup, bt, 0.2, d - bt, cx - w / 2, 0.08, cz, mats.bund, false, true);
    addBox(farmGroup, bt, 0.2, d - bt, cx + w / 2, 0.08, cz, mats.bund, false, true);
    addBox(farmGroup, w + bt * 0.6, 0.04, bt * 0.7, cx, 0.195, cz - d / 2, mats.bundGrass, false, false);
    addBox(farmGroup, w + bt * 0.6, 0.04, bt * 0.7, cx, 0.195, cz + d / 2, mats.bundGrass, false, false);
    addBox(farmGroup, bt * 0.7, 0.04, d - bt, cx - w / 2, 0.195, cz, mats.bundGrass, false, false);
    addBox(farmGroup, bt * 0.7, 0.04, d - bt, cx + w / 2, 0.195, cz, mats.bundGrass, false, false);

    // 鄰近校園視線的農田加上低矮立體紅豆植株畦列與深紅豆莢點綴（高 0.26m，不遮擋任何建築與校門視線）
    if (with3DRidges) {
      const margin = 1.4;
      const step = 2.6;
      if (rowDir === 'EW') {
        const ridgeLen = w - margin * 2;
        let idx = 0;
        for (let rz = cz - d / 2 + margin; rz <= cz + d / 2 - margin; rz += step) {
          const leafMat = (idx % 2 === 0) ? mats.redBeanLeaf1 : mats.redBeanLeaf2;
          addBox(farmGroup, ridgeLen, 0.24, 0.92, cx, 0.18, rz, leafMat, false, true);
          // 熟紅豆莢點綴條（微凸於葉冠上方，呈現萬丹紅豆熟果特色）
          const podOffset = ((idx * 3.7) % 6) - 3;
          addBox(farmGroup, ridgeLen * 0.22, 0.05, 0.28, cx + podOffset, 0.31, rz, mats.redBeanPod, false, false);
          addBox(farmGroup, ridgeLen * 0.18, 0.05, 0.28, cx - podOffset * 1.4, 0.31, rz, mats.redBeanPod, false, false);
          idx++;
        }
      } else {
        const ridgeLen = d - margin * 2;
        let idx = 0;
        for (let rx = cx - w / 2 + margin; rx <= cx + w / 2 - margin; rx += step) {
          const leafMat = (idx % 2 === 0) ? mats.redBeanLeaf1 : mats.redBeanLeaf2;
          addBox(farmGroup, 0.92, 0.24, ridgeLen, rx, 0.18, cz, leafMat, false, true);
          const podOffset = ((idx * 3.5) % 6) - 3;
          addBox(farmGroup, 0.28, 0.05, ridgeLen * 0.22, rx, 0.31, cz + podOffset, mats.redBeanPod, false, false);
          addBox(farmGroup, 0.28, 0.05, ridgeLen * 0.18, rx, 0.31, cz - podOffset * 1.3, mats.redBeanPod, false, false);
          idx++;
        }
      }
    }
  }

  // (1) 北側圍牆外「萬丹紅豆田」（Z < -76.5，X ∈ [-72.1, +21.9] 避開人行道，已完全移除舊檳榔樹！）
  addIrrigationDitch(-25.2, -76.5, 94.5, 'EW');
  addIrrigationDitch(-25.2, -105.2, 94.5, 'EW');
  addIrrigationDitch(-41.1, -105.2, 56.5, 'NS');
  addIrrigationDitch(-8.9, -105.2, 56.5, 'NS');
  // 第一排（緊鄰操場與籃球場北圍牆，具立體紅豆畦列）
  addRedBeanPlot(-57.2, -90.8, 29.8, 26.2, 'EW', true, false);
  addRedBeanPlot(-25.0, -90.8, 30.0, 26.2, 'NS', true, true);
  addRedBeanPlot(7.0, -90.8, 29.8, 26.2, 'EW', true, false);
  // 第二排（往北延伸增添俯瞰與遠眺景深）
  addRedBeanPlot(-57.2, -119.5, 29.8, 26.2, 'NS', false, true);
  addRedBeanPlot(-25.0, -119.5, 30.0, 26.2, 'EW', false, false);
  addRedBeanPlot(7.0, -119.5, 29.8, 26.2, 'NS', false, true);

  // (2) 南側圍牆外「萬丹紅豆田」（Z > +24.0，X ∈ [-72.1, +21.9] 完全避開人行道、車棚與南側圍牆）
  addIrrigationDitch(-25.2, 24.0, 94.5, 'EW');
  addIrrigationDitch(-25.2, 51.4, 94.5, 'EW');
  addIrrigationDitch(-41.1, 51.4, 54.0, 'NS');
  addIrrigationDitch(-8.9, 51.4, 54.0, 'NS');
  // 第一排（緊鄰校園南側，具立體紅豆畦列）
  addRedBeanPlot(-57.2, 37.6, 29.8, 25.4, 'EW', true, true);
  addRedBeanPlot(-25.0, 37.6, 30.0, 25.4, 'EW', true, false);
  addRedBeanPlot(7.0, 37.6, 29.8, 25.4, 'NS', true, true);
  // 第二排（往南延伸）
  addRedBeanPlot(-57.2, 65.0, 29.8, 25.2, 'NS', false, false);
  addRedBeanPlot(-25.0, 65.0, 30.0, 25.2, 'EW', false, true);
  addRedBeanPlot(7.0, 65.0, 29.8, 25.2, 'EW', false, false);

  // (3) 校門前廣志街 8 巷對面農地區「萬丹紅豆田」（X > +38.5，完全不遮擋馬路與校門視線）
  addIrrigationDitch(38.1, -25.0, 190.0, 'NS');
  addIrrigationDitch(66.5, -73.0, 54.5, 'EW');
  addIrrigationDitch(66.5, -25.0, 54.5, 'EW');
  addIrrigationDitch(66.5, 23.0, 54.5, 'EW');
  addRedBeanPlot(66.5, -96.0, 53.5, 43.6, 'EW', false, true);
  addRedBeanPlot(66.5, -49.0, 53.5, 45.6, 'NS', true, false);
  addRedBeanPlot(66.5, -1.0, 53.5, 45.6, 'EW', true, true);
  addRedBeanPlot(66.5, 46.0, 53.5, 43.6, 'NS', false, false);

  return { root, flag };
};
