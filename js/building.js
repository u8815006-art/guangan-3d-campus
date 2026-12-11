/**
 * 廣安國小 3D 虛擬校園 — L 型三層樓校舍建築生成器
 * 嚴格依照民國 78 年 1/100 竣工藍晒圖＋民國 85 年增建圖＋115.04.20 最新各樓層配置建立
 * 具備真實挖空教室門洞、立體門框與半開木門扇，並串接 classrooms.js 與 toilets.js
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

  // 共用材質庫
  function repeatMat(baseTex, rx, ry, roughness = 0.8) {
    const t = baseTex.clone();
    t.needsUpdate = true;
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(rx, ry);
    return new THREE.MeshStandardMaterial({ map: t, roughness });
  }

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
    darkMetal: new THREE.MeshStandardMaterial({ color: 0x3b444d, roughness: 0.45, metalness: 0.55 }),
    woodDesk: new THREE.MeshStandardMaterial({ color: 0xc4955e, roughness: 0.7 }),
    labTable: new THREE.MeshStandardMaterial({ color: 0x2b333a, roughness: 0.5 }),
    stairStep: new THREE.MeshStandardMaterial({ color: 0xd5cec2, roughness: 0.75 }),
    stairAccent: new THREE.MeshStandardMaterial({ color: 0x5d8aa8, roughness: 0.7 }),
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

  // 樓層高程
  const H = 3.6;
  const Y1 = 0.45;
  const Y2 = Y1 + H;       // 4.05
  const Y3 = Y1 + H * 2;   // 7.65
  const YROOF = Y1 + H * 3;// 11.25

  // ---------------------------------------------------------------------------
  // 輔助函式：立體深木色門框 ＋ 向內推開約 35 度微開木門扇（含玻璃觀景小窗與金屬門把）
  // 統一局部座標：X 沿牆面，Y 向上，+Z 朝教室室內，-Z 朝走廊
  // ---------------------------------------------------------------------------
  function buildDoorAssembly(parent, cx, baseY, cz, doorW, doorH, wallT, doorSide, hingeSide, openAngleRad = 0.61) {
    const doorGroup = new THREE.Group();
    // 整組門框與門扇皆標記 noCollide = true，確保進出教室門洞完全可穿透、絕不卡人！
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

    // 深木色立體門框（左右門柱＋上楣）
    addBox(doorGroup, jambW, doorH, frameD, -doorW / 2 + jambW / 2, doorH / 2, 0, mats.doorFrame);
    addBox(doorGroup, jambW, doorH, frameD, doorW / 2 - jambW / 2, doorH / 2, 0, mats.doorFrame);
    addBox(doorGroup, doorW, headerH, frameD, 0, doorH - headerH / 2, 0, mats.doorFrame);

    // 半開立體木門扇（樞軸位於門柱內緣，向室內 +Z 推開約 35 度；標記 noCollide 讓 1.05m 門洞順暢通行）
    const leafW = doorW - jambW * 2 - 0.01;
    const leafH = doorH - headerH - 0.01;
    const leafT = 0.052;
    const pivot = new THREE.Group();
    pivot.userData.noCollide = true;
    const dir = -hingeSide; // hingeSide=-1 -> 門片往 +X；hingeSide=+1 -> 門片往 -X
    pivot.position.set(hingeSide * (doorW / 2 - jambW), 0, 0.03);
    pivot.rotation.y = hingeSide * openAngleRad; // hingeSide=-1 轉 -35° 往 +Z；hingeSide=+1 轉 +35° 往 +Z
    doorGroup.add(pivot);

    // 門扇結構：下段實木板＋左右直框＋上橫框＋中央玻璃觀景小窗＋十字木格
    const lowerH = 1.08;
    const topRailH = 0.22;
    const glassH = leafH - lowerH - topRailH;
    const stileW = 0.16;
    const glassW = Math.max(0.28, leafW - stileW * 2);
    const midX = dir * (leafW / 2);

    // 下段實木門板
    addBox(pivot, leafW, lowerH, leafT, midX, lowerH / 2 + 0.01, 0, mats.doorWood);
    // 左右門扇直框
    addBox(pivot, stileW, glassH, leafT, dir * (stileW / 2), lowerH + glassH / 2 + 0.01, 0, mats.doorWood);
    addBox(pivot, stileW, glassH, leafT, dir * (leafW - stileW / 2), lowerH + glassH / 2 + 0.01, 0, mats.doorWood);
    // 上橫框
    addBox(pivot, leafW, topRailH, leafT, midX, leafH - topRailH / 2, 0, mats.doorWood);
    // 玻璃觀景小窗與木窗格細條
    addBox(pivot, glassW, glassH, 0.02, midX, lowerH + glassH / 2 + 0.01, 0, mats.doorGlass, false, false);
    addBox(pivot, glassW, 0.032, 0.035, midX, lowerH + glassH / 2 + 0.01, 0, mats.doorFrame, false, false);
    addBox(pivot, 0.032, glassH, 0.035, midX, lowerH + glassH / 2 + 0.01, 0, mats.doorFrame, false, false);

    // 金屬門把與鎖座（門扇正反兩面皆有，方便內外視覺辨識）
    const handleX = dir * (leafW - 0.1);
    addBox(pivot, 0.045, 0.16, 0.068, handleX, 0.98, 0, mats.metalHandle, false, false);
    addBox(pivot, 0.11, 0.026, 0.026, handleX - dir * 0.04, 0.98, 0.055, mats.metalHandle, false, false);
    addBox(pivot, 0.11, 0.026, 0.026, handleX - dir * 0.04, 0.98, -0.055, mats.metalHandle, false, false);
    // 上下金屬鉸鏈
    addBox(pivot, 0.03, 0.1, 0.06, dir * 0.015, 0.36, 0, mats.metalHandle, false, false);
    addBox(pivot, 0.03, 0.1, 0.06, dir * 0.015, leafH - 0.34, 0, mats.metalHandle, false, false);
  }

  // ---------------------------------------------------------------------------
  // 輔助函式：分段建構「教室走廊側牆壁」（前後兩處門洞徹底留空，矮牆僅在兩門之間窗下！）
  // ---------------------------------------------------------------------------
  function buildCorridorWallWithDoors(parent, cx, baseY, cz, wallLen, wallT, doorSide) {
    // 加寬門洞至 1.25m（矮牆與實牆柱段依 1.25m 退縮，搭配整組門框／門扇 noCollide 確保進出完全不卡！）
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

    // 1. 兩端實牆柱段（全高）
    placeSeg(endPier, H, wallT, -wallLen / 2 + endPier / 2, H / 2, mats.creamWall);
    placeSeg(endPier, H, wallT, wallLen / 2 - endPier / 2, H / 2, mats.creamWall);

    // 2. 前後門洞上方門楣（0 ~ 2.25m 完全鏤空直通地面！）
    placeSeg(doorW, lintelH, wallT, d1, doorH + lintelH / 2, mats.creamWall);
    placeSeg(doorW, lintelH, wallT, d2, doorH + lintelH / 2, mats.creamWall);

    // 3. 兩門之間：窗下矮牆 (0~0.95m) ＋ 窗台收邊 ＋ 鋁門窗 (0.95~2.80m) ＋ 上方樑牆 (2.80~3.60m)
    if (midW > 0.2) {
      placeSeg(midW, kneeH, wallT, 0, kneeH / 2, mats.creamWall);
      placeSeg(midW + 0.04, 0.05, wallT + 0.04, 0, kneeH + 0.01, mats.windowSill, false, true);
      const winRep = Math.max(1, Math.round(midW / 2.0));
      placeSeg(midW, winH, 0.1, 0, kneeH + winH / 2, mats.window(winRep, 1), false, false);
      placeSeg(midW, topWinH, wallT, 0, kneeH + winH + topWinH / 2, mats.creamWall);
    }

    // 4. 在兩處門洞裝上立體門框與向內微開 35° 木門扇（鉸鏈貼靠兩端牆側，不互相擋路）
    let hinge1 = -1;
    let hinge2 = 1;
    if (doorSide === 'W') {
      // rotY = +PI/2 時局部 +X 朝世界 -Z，因此 -Z 端門洞為局部 +X 側
      hinge1 = 1;
      hinge2 = -1;
    }
    if (isAlongX) {
      buildDoorAssembly(parent, cx + d1, baseY, cz, doorW, doorH, wallT, doorSide, hinge1, 0.61);
      buildDoorAssembly(parent, cx + d2, baseY, cz, doorW, doorH, wallT, doorSide, hinge2, 0.61);
    } else {
      buildDoorAssembly(parent, cx, baseY, cz + d1, doorW, doorH, wallT, doorSide, hinge1, 0.61);
      buildDoorAssembly(parent, cx, baseY, cz + d2, doorW, doorH, wallT, doorSide, hinge2, 0.61);
    }
  }

  // ---------------------------------------------------------------------------
  // 輔助函式：分段建構「深紅二丁掛磁磚外牆＋大窗」（避開重疊閃爍）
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

    // 窗下紅磚矮牆
    placeSeg(wallLen, kneeH, wallT, 0, kneeH / 2, mats.redBrick(brickRepX, 0.5));
    // 左右紅磚窗邊柱
    placeSeg(sidePier, winH, wallT, -wallLen / 2 + sidePier / 2, kneeH + winH / 2, mats.redBrick(0.4, 0.9));
    placeSeg(sidePier, winH, wallT, wallLen / 2 - sidePier / 2, kneeH + winH / 2, mats.redBrick(0.4, 0.9));
    // 中央鋁門窗（每格約 1.9m × 1.85m，完美呈現上下層大片田字鋁窗比例）
    const winRep = Math.max(1, Math.round(winW / 1.95));
    placeSeg(winW, winH, 0.12, 0, kneeH + winH / 2, mats.window(winRep, 1), false, false);
    // 窗上紅磚樑牆
    placeSeg(wallLen, topH, wallT, 0, kneeH + winH + topH / 2, mats.redBrick(brickRepX, 0.45));
  }

  // ---------------------------------------------------------------------------
  // 輔助函式：繪製一間完整教室外殼（含真門洞＋門框門扇），並呼叫 classrooms.js 建構差異化內裝
  // ---------------------------------------------------------------------------
  function buildClassroom(parent, roomSpec) {
    const { cx, baseY, cz, lenX, lenZ, orient } = roomSpec;
    const doorSide = roomSpec.doorSide || (orient === 'EW' ? 'N' : 'W');
    const wallT = 0.22;

    // 教室磨石子地板（與走廊平順銜接，門洞直通室內）
    addBox(parent, lenX, 0.16, lenZ, cx, baseY - 0.08, cz, mats.terrazzo(lenX / 3, lenZ / 3), false, true);

    if (orient === 'EW') {
      // 主教學翼教室（沿 X 方向長 lenX，Z 寬 lenZ=7.5）
      // 東西隔間實牆
      addBox(parent, wallT, H, lenZ, cx - lenX / 2, baseY + H / 2, cz, mats.creamWall);
      addBox(parent, wallT, H, lenZ, cx + lenX / 2, baseY + H / 2, cz, mats.creamWall);
      // 北側操場走廊面（Z = cz - lenZ/2）：真實挖空雙門洞＋半開木門＋窗下矮牆＋鋁窗
      buildCorridorWallWithDoors(parent, cx, baseY, cz - lenZ / 2, lenX, wallT, 'N');
      // 南側紅磚外牆＋大窗（Z = cz + lenZ/2）
      buildBrickWindowWall(parent, cx, baseY, cz + lenZ / 2, lenX, wallT, true);
    } else {
      // 南北向教室（A 棟正面／北翼 doorSide:'W'，或 B 棟西端凸出翼 doorSide:'E'）
      // 南北隔間實牆
      addBox(parent, lenX, H, wallT, cx, baseY + H / 2, cz - lenZ / 2, mats.creamWall);
      addBox(parent, lenX, H, wallT, cx, baseY + H / 2, cz + lenZ / 2, mats.creamWall);

      if (doorSide === 'E') {
        // B 棟西端凸出翼：東側 (cx + lenX/2) 為走廊開門面、西側 (cx - lenX/2) 為深紅二丁掛外牆＋大窗
        buildCorridorWallWithDoors(parent, cx + lenX / 2, baseY, cz, lenZ, wallT, 'E');
        buildBrickWindowWall(parent, cx - lenX / 2, baseY, cz, lenZ, wallT, false);
        // 北端外山牆深紅磚立面貼面（面向操場）
        addBox(parent, lenX + 0.12, H, 0.14, cx, baseY + H / 2, cz - lenZ / 2 - 0.06, mats.redBrick(3.0, 1.5));
      } else {
        // A 棟正面／北翼：西側 (cx - lenX/2) 為操場走廊開門面、東側 (cx + lenX/2) 為深紅二丁掛外牆＋大窗
        buildCorridorWallWithDoors(parent, cx - lenX / 2, baseY, cz, lenZ, wallT, 'W');
        buildBrickWindowWall(parent, cx + lenX / 2, baseY, cz, lenZ, wallT, false);
      }
    }

    // 串接 classrooms.js：建立專屬黑板／白板、走廊懸掛木製班牌與 18 類差異化室內家具
    if (window.CampusApp && typeof window.CampusApp.buildRoomInterior === 'function') {
      window.CampusApp.buildRoomInterior(parent, { ...roomSpec, doorSide }, mats);
    }
  }

  // ---------------------------------------------------------------------------
  // 輔助函式：繪製端點樓梯（含折返平台與扶手）並串接 toilets.js 建立完整廁所（1F~3F 共 6 座）
  // ---------------------------------------------------------------------------
  function buildEndStairAndToilet(parent, cx, baseY, cz, widthX, stairLen, toiletLen, dir, floorNum) {
    if (dir === 'N') {
      // A 棟北端：樓梯間 Z ∈ [cz - stairLen, cz]，廁所 Z ∈ [cz - stairLen - toiletLen, cz - stairLen]
      const sMidZ = cz - stairLen / 2;
      const tMidZ = cz - stairLen - toiletLen / 2;

      // 樓梯間地板與東側紅磚外牆（西側走廊入口保持完全通透！）
      addBox(parent, widthX, 0.16, stairLen, cx, baseY - 0.08, sMidZ, mats.terrazzo(2, 1.5), false, true);
      addBox(parent, 0.22, H, stairLen, cx + widthX / 2, baseY + H / 2, sMidZ, mats.redBrick(1.4, 1.5));
      // 折返平台（半層高度）與上下兩段踏步（標記 noCollide 供玩家順利上下樓）＋扶手
      const stairStepsN = new THREE.Group();
      stairStepsN.userData.noCollide = true;
      parent.add(stairStepsN);
      addBox(stairStepsN, widthX - 0.4, 0.18, 1.05, cx, baseY + H / 2, cz - stairLen + 0.58, mats.stairStep, false, true);
      const steps = 10;
      for (let i = 0; i < steps; i++) {
        addBox(stairStepsN, 1.85, 0.18, 0.24, cx - 1.35, baseY + (i + 0.5) * (H / 2 / steps), cz - 0.28 - i * 0.22, mats.stairStep, false, true);
        addBox(stairStepsN, 1.85, 0.18, 0.24, cx + 1.35, baseY + H / 2 + (i + 0.5) * (H / 2 / steps), cz - stairLen + 1.15 + i * 0.22, mats.stairStep, false, true);
      }
      // 中央樓梯護欄扶手
      addBox(parent, 0.1, 1.0, stairLen - 1.1, cx, baseY + H * 0.45, sMidZ + 0.45, mats.darkMetal, false, false);

      // 呼叫 toilets.js 建立 A 棟北端完整廁所（含真門洞、半開門、洗手台、鏡子、4 隔間與小便斗）
      if (window.CampusApp && typeof window.CampusApp.buildToiletUnit === 'function') {
        window.CampusApp.buildToiletUnit(parent, {
          cx, baseY, cz: tMidZ, widthX, depthZ: toiletLen, dir: 'N', floor: floorNum, height: H
        }, mats);
      }
    } else {
      // B 棟西端凸出段：樓梯間 Z ∈ [cz, cz + stairLen]，廁所 Z ∈ [cz + stairLen, cz + stairLen + toiletLen]
      const sMidZ = cz + stairLen / 2;
      const tMidZ = cz + stairLen + toiletLen / 2;

      // 樓梯間地板與西側紅磚外牆（東側走廊入口保持完全通透！）
      addBox(parent, widthX, 0.16, stairLen, cx, baseY - 0.08, sMidZ, mats.terrazzo(2, 1.5), false, true);
      addBox(parent, 0.22, H, stairLen, cx - widthX / 2, baseY + H / 2, sMidZ, mats.redBrick(1.4, 1.5));
      // 折返平台與上下兩段踏步（標記 noCollide 供玩家順利上下樓）＋扶手
      const stairStepsW = new THREE.Group();
      stairStepsW.userData.noCollide = true;
      parent.add(stairStepsW);
      addBox(stairStepsW, widthX - 0.4, 0.18, 1.05, cx, baseY + H / 2, cz + stairLen - 0.58, mats.stairStep, false, true);
      const steps = 10;
      for (let i = 0; i < steps; i++) {
        addBox(stairStepsW, 1.85, 0.18, 0.24, cx + 1.35, baseY + (i + 0.5) * (H / 2 / steps), cz + 0.28 + i * 0.22, mats.stairStep, false, true);
        addBox(stairStepsW, 1.85, 0.18, 0.24, cx - 1.35, baseY + H / 2 + (i + 0.5) * (H / 2 / steps), cz + stairLen - 1.15 - i * 0.22, mats.stairStep, false, true);
      }
      addBox(parent, 0.1, 1.0, stairLen - 1.1, cx, baseY + H * 0.45, sMidZ - 0.45, mats.darkMetal, false, false);

      // 呼叫 toilets.js 建立 B 棟西端完整廁所（1F/2F/3F 皆歸屬於各層 floorGroups）
      if (window.CampusApp && typeof window.CampusApp.buildToiletUnit === 'function') {
        window.CampusApp.buildToiletUnit(parent, {
          cx, baseY, cz: tMidZ, widthX, depthZ: toiletLen, dir: 'W', floor: floorNum, height: H
        }, mats);
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 1F 主體（依 115.04.20 最新平面圖配置）
  // ---------------------------------------------------------------------------
  const f1 = floorGroups[1];

  // 全棟 1F 基座台階（+0.45m，標記 noCollide 確保玩家由戶外步入 1F 玄關與風雨操場絕不被台階緣卡住）
  const baseSlabGroup = new THREE.Group();
  baseSlabGroup.userData.noCollide = true;
  f1.add(baseSlabGroup);
  addBox(baseSlabGroup, 13.8, Y1, 28.2, -0.2, Y1 / 2, 0, mats.concreteGray, false, true);    // 正面中央翼（含西側走廊基座）
  addBox(baseSlabGroup, 10.6, Y1, 25.6, -1.8, Y1 / 2, -26.4, mats.concreteGray, false, true);// 北翼
  addBox(baseSlabGroup, 43.0, Y1, 13.0, -25.8, Y1 / 2, 0, mats.concreteGray, false, true);   // 主教學翼
  addBox(baseSlabGroup, 10.6, Y1, 17.2, -49.6, Y1 / 2, 4.2, mats.concreteGray, false, true); // 西端凸出翼（含東側連通走廊）

  // 1F 穿堂（中廊）：X ∈ [-4.5, +4.5], Z ∈ [-6.35, +6.35]，通透寬敞！
  addBox(f1, 9.0, 0.14, 12.7, 0, Y1 - 0.07, 0, mats.terrazzo(4, 5), false, true);
  // 穿堂入口結構圓柱
  [[-4.2, -5.8], [-4.2, 5.8], [4.2, -5.8], [4.2, 5.8], [0, -5.8], [0, 5.8]].forEach(([px, pz]) => {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.34, H, 16), mats.columnRed);
    col.position.set(px, Y1 + H / 2, pz);
    col.castShadow = true;
    f1.add(col);
  });

  // 穿堂內「禮義廉恥」匾額與粉紅／淡黃木頭休憩桌
  addBox(f1, 0.18, 0.72, 3.0, -3.4, Y1 + 3.05, 0, mats.mottoPlaque, false, false);
  addBox(f1, 1.5, 0.72, 0.9, 1.8, Y1 + 0.36, -4.4, mats.pinkBench, false, true);
  addBox(f1, 1.5, 0.72, 0.9, 3.6, Y1 + 0.36, -4.4, mats.yellowBench, false, true);

  // ★ 氣派「白色四柱羅馬玄關門廊」（高度跨越 1F～2F）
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

  // ★ 中央迎賓寬大主樓梯（1F → 2F，漸寬梯，X ∈ [-7.25, -4.15]，西端為 2F 留足 1.1m 寬敞出梯平台！）
  const mainStair1Group = new THREE.Group();
  mainStair1Group.userData.noCollide = true;
  f1.add(mainStair1Group);
  const mainSteps = 16;
  for (let i = 0; i < mainSteps; i++) {
    const t = i / mainSteps;
    const stepW = 3.1 + (1 - t) * 1.1;
    const sx = -4.15 - i * 0.2;
    const sy = Y1 + (i + 0.5) * (H / mainSteps);
    addBox(mainStair1Group, 0.24, H / mainSteps + 0.04, stepW, sx, sy, 0, i % 3 === 0 ? mats.stairAccent : mats.stairStep, true, true);
  }
  addBox(f1, 3.2, 1.1, 0.22, -5.7, Y1 + H / 2 + 0.35, -1.9, mats.whitePlaster);
  addBox(f1, 3.2, 1.1, 0.22, -5.7, Y1 + H / 2 + 0.35, 1.9, mats.whitePlaster);

  // 1F A棟南側：體育器材室
  buildClassroom(f1, {
    id: 'pe_room', name: '體育器材室', sub: '1F A棟南側', type: 'pe',
    cx: 0, baseY: Y1, cz: 10.1, lenX: 9.0, lenZ: 7.5, orient: 'NS', floor: 1, doorSide: 'W'
  });
  // 南側外山牆深紅二丁掛立面
  addBox(f1, 9.2, H, 0.24, 0, Y1 + H / 2, 13.9, mats.redBrick(3.5, 1.5));

  // 1F A棟中廊北側：校長室
  buildClassroom(f1, {
    id: 'principal', name: '校長室', sub: '1F A棟北側', type: 'principal',
    cx: 0, baseY: Y1, cz: -10.1, lenX: 9.0, lenZ: 7.5, orient: 'NS', floor: 1, doorSide: 'W'
  });

  // 1F A棟北翼前段與後段：辦公室 ＋ 端點樓梯與 1F 北端廁所
  buildClassroom(f1, {
    id: 'office_front', name: '辦公室', sub: '1F A棟北翼前段', type: 'office',
    cx: -0.75, baseY: Y1, cz: -18.35, lenX: 7.5, lenZ: 9.0, orient: 'NS', floor: 1, doorSide: 'W'
  });
  buildClassroom(f1, {
    id: 'office_rear', name: '辦公室', sub: '1F A棟北翼後段', type: 'office',
    cx: -0.75, baseY: Y1, cz: -27.35, lenX: 7.5, lenZ: 9.0, orient: 'NS', floor: 1, doorSide: 'W'
  });
  buildEndStairAndToilet(f1, -0.75, Y1, -31.85, 7.5, 3.5, 3.5, 'N', 1);

  // 1F A棟西側完整貫通走廊（南側體育器材室 Z=+13.85 一路連通到北端廁所 Z=-38.85）
  addBox(f1, 2.7, 0.16, 32.5, -5.8, Y1 - 0.08, -22.6, mats.terrazzo(1, 10), false, true);
  addBox(f1, 2.7, 0.16, 7.6, -5.8, Y1 - 0.08, 10.15, mats.terrazzo(1, 3), false, true);
  addBox(f1, 4.4, 0.16, 12.8, -6.5, Y1 - 0.08, 0, mats.terrazzo(2, 4), false, true);
  for (let z = -7.0; z >= -38.5; z -= 3.5) {
    addBox(f1, 0.42, H, 0.42, -6.95, Y1 + H / 2, z, mats.columnRed);
  }
  [7.0, 10.5, 13.7].forEach((z) => {
    addBox(f1, 0.42, H, 0.42, -6.95, Y1 + H / 2, z, mats.columnRed);
  });

  // 1F 北翼辦公室操場側美勞展板（嚴格僅貼於兩門之間的窗下矮牆段，絕不封住 1.25m 教室門洞與窗戶！）
  [-18.35, -27.35].forEach((artZ) => {
    const artMesh = new THREE.Mesh(new THREE.PlaneGeometry(5.3, 0.82), mats.studentArt);
    artMesh.rotation.y = -Math.PI / 2;
    artMesh.position.set(-4.63, Y1 + 0.48, artZ);
    f1.add(artMesh);
  });

  // ★ 1F 穿堂轉角彩繪「台灣地圖」壁畫（貼於值夜室東側面向穿堂之實牆北段，絕不遮擋門窗）
  const muralMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 2.65), mats.taiwanMural);
  muralMesh.rotation.y = Math.PI / 2;
  muralMesh.position.set(-8.36, Y1 + 1.65, -2.75);
  f1.add(muralMesh);

  // 1F B棟：值夜室 ＋ 保健室 ＋ ★ 通透大「風雨操場」柱廊
  buildClassroom(f1, {
    id: 'duty_room', name: '值夜室', sub: '1F B棟東側', type: 'duty',
    cx: -10.75, baseY: Y1, cz: 0, lenX: 4.5, lenZ: 7.5, orient: 'EW', floor: 1, doorSide: 'N'
  });
  buildClassroom(f1, {
    id: 'health_room', name: '保健室', sub: '1F B棟東側', type: 'health',
    cx: -15.25, baseY: Y1, cz: 0, lenX: 4.5, lenZ: 7.5, orient: 'EW', floor: 1, doorSide: 'N'
  });

  // 1F 風雨操場開放柱廊：X ∈ [-44.5, -17.5]，完全無隔間！
  addBox(f1, 27.0, 0.16, 12.7, -31.0, Y1 - 0.08, 0, mats.terrazzo(9, 4), false, true);
  for (let x = -17.5; x >= -44.5; x -= 3.0) {
    addBox(f1, 0.45, H, 0.45, x, Y1 + H / 2, -3.75, mats.columnRed);
    addBox(f1, 0.45, H, 0.45, x, Y1 + H / 2, 3.75, mats.columnRed);
    addBox(f1, 0.36, H, 0.36, x, Y1 + H / 2, -6.2, mats.columnRed);
  }
  [-22.0, -31.0, -40.0].forEach((bx) => {
    addBox(f1, 0.12, 0.58, 7.2, bx, Y1 + H - 0.36, 0, mats.sdgsBanner, false, false);
  });

  // B 棟南側「無障礙電梯井」（1F）
  addBox(f1, 2.8, H, 2.8, -11.5, Y1 + H / 2, 8.1, mats.whitePlaster);
  addBox(f1, 1.4, 2.3, 0.14, -11.5, Y1 + 1.15, 6.68, mats.elevatorGlass, false, false);

  // 1F 主教學翼雙側走廊（值夜室／保健室段，精準對齊中央梯廳 X=-8.7 無重疊閃爍）＋補齊結構柱列
  addBox(f1, 8.8, 0.16, 2.6, -13.1, Y1 - 0.08, -5.05, mats.terrazzo(3, 1), false, true);
  addBox(f1, 8.8, 0.16, 2.6, -13.1, Y1 - 0.08, 5.05, mats.terrazzo(3, 1), false, true);
  for (let x = -8.5; x >= -16.5; x -= 4.0) {
    addBox(f1, 0.38, H, 0.38, x, Y1 + H / 2, -6.15, mats.columnRed);
    addBox(f1, 0.38, H, 0.38, x, Y1 + H / 2, 6.15, mats.columnRed);
  }

  // 1F B棟西端連通走廊（X ∈ [-47.2, -44.5]，完整延伸至 Z=+12.35，讓 1F 幼兒園、樓梯、廁所全段直通）
  addBox(f1, 2.7, 0.16, 18.75, -45.85, Y1 - 0.08, 3.0, mats.terrazzo(1, 6), false, true);
  [6.3, 9.3, 12.2].forEach((pz) => {
    addBox(f1, 0.38, H, 0.38, -44.6, Y1 + H / 2, pz, mats.columnRed);
  });

  // 1F B棟西端凸出翼：非營利幼兒園 2 歲專班 (doorSide:'E') ＋ 樓梯 ＋ 1F 西端廁所
  buildClassroom(f1, {
    id: 'kinder1', name: '非營利幼兒園2歲專班', sub: '1F B棟西端', type: 'kinder',
    cx: -50.85, baseY: Y1, cz: 0.75, lenX: 7.5, lenZ: 9.0, orient: 'NS', floor: 1, doorSide: 'E'
  });
  buildEndStairAndToilet(f1, -50.85, Y1, 5.25, 7.5, 3.5, 3.5, 'W', 1);

  // ---------------------------------------------------------------------------
  // 2F 與 3F 通用建立函式（依 115.04.20 最新全校各樓層教室配置）
  // ---------------------------------------------------------------------------
  function buildUpperFloor(floorNum, baseY) {
    const fg = floorGroups[floorNum];

    // 1. 中央穿堂上方區域（確保 A、B 棟 2F / 3F 地板完全實體連通、無簍空縫隙）
    if (floorNum === 2) {
      // 2F 穿堂挑空 OPEN：四周環繞寬敞空中走廊與護欄，西側與 B 棟梯廳無縫銜接
      addBox(fg, 9.2, 0.2, 2.3, 0, baseY - 0.1, -5.2, mats.terrazzo(3, 1), false, true);
      addBox(fg, 9.2, 0.2, 2.3, 0, baseY - 0.1, 5.2, mats.terrazzo(3, 1), false, true);
      addBox(fg, 2.8, 0.2, 12.8, -3.2, baseY - 0.1, 0, mats.terrazzo(1, 4), false, true);
      // 挑空處金屬欄杆
      addBox(fg, 0.12, 1.05, 8.2, -1.85, baseY + 0.52, 0, mats.darkMetal);
      addBox(fg, 6.4, 1.05, 0.12, 1.3, baseY + 0.52, -4.1, mats.darkMetal);
      addBox(fg, 6.4, 1.05, 0.12, 1.3, baseY + 0.52, 4.1, mats.darkMetal);
      // 2F 穿堂正面大拱窗紅磚外牆（面向校門）
      addBox(fg, 0.25, H, 12.7, 4.5, baseY + H / 2, 0, mats.redBrick(4, 1.5));
      addBox(fg, 0.3, 1.8, 10.6, 4.5, baseY + 1.9, 0, mats.window(5, 1), false, false);
      // 2F 中央梯廳連通樓板（X ∈ [-8.8, -4.6]，西側出梯平台加寬至 X ∈ [-8.8, -7.2] 確保順暢走往南北走廊！）
      addBox(fg, 4.2, 0.2, 4.8, -6.7, baseY - 0.1, -4.0, mats.terrazzo(2, 2), false, true);
      addBox(fg, 4.2, 0.2, 4.8, -6.7, baseY - 0.1, 4.0, mats.terrazzo(2, 2), false, true);
      addBox(fg, 1.6, 0.2, 3.2, -8.0, baseY - 0.1, 0, mats.terrazzo(1, 2), false, true);
      // 2F 中央樓梯井南北兩側安全護欄（僅護住樓梯開口段 X ∈ [-7.2, -4.6]，西側出梯口留足 1.19m 寬敞淨空！）
      [-1.62, 1.62].forEach((rz) => {
        addBox(fg, 2.65, 0.08, 0.08, -5.9, baseY + 1.02, rz, mats.darkMetal, false, false);
        addBox(fg, 2.65, 0.05, 0.05, -5.9, baseY + 0.52, rz, mats.darkMetal, false, false);
        [-7.2, -5.9, -4.6].forEach((rx) => {
          addBox(fg, 0.06, 1.05, 0.06, rx, baseY + 0.525, rz, mats.darkMetal, false, false);
        });
      });
    } else {
      // 3F 中央：視聽教室（完整樓板覆蓋，頂部帶紅磚圓拱窗楣！）
      buildClassroom(fg, {
        id: 'av3', name: '視聽教室', sub: '3F A棟中央', type: 'av',
        cx: 0, baseY, cz: 0, lenX: 9.0, lenZ: 12.7, orient: 'NS', floor: 3, doorSide: 'W'
      });
      // 3F 中央梯廳連通樓板（X ∈ [-8.8, -4.5]，完整實體連通 A 棟與 B 棟，零重疊零簍空！）
      addBox(fg, 4.3, 0.2, 12.8, -6.65, baseY - 0.1, 0, mats.terrazzo(2, 4), false, true);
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

    // 3. A棟北翼兩間教室 ＋ 端點樓梯與 2F / 3F 北端廁所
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

    // A棟操場側走廊樓板（含南側延伸至會議室／教具室）＋經典「白磚框深紅花磚」完整閉合女兒牆
    addBox(fg, 2.7, 0.2, 32.5, -5.8, baseY - 0.1, -22.6, mats.terrazzo(1, 10), false, true);
    addBox(fg, 0.22, 1.15, 32.5, -7.08, baseY + 0.58, -22.6, mats.balcony(10));
    addBox(fg, 0.28, 0.07, 32.55, -7.08, baseY + 1.18, -22.6, mats.whitePlaster, false, true);
    // ★ A棟北端廁所旁走廊盡頭封口女兒牆（Z=-38.82，無縫咬合西北角柱與廁所北外牆，杜絕跌落！）
    addBox(fg, 2.56, 1.15, 0.22, -5.72, baseY + 0.58, -38.82, mats.balcony(1));
    addBox(fg, 2.6, 0.07, 0.28, -5.72, baseY + 1.182, -38.82, mats.whitePlaster, false, true);
    addBox(fg, 0.38, H, 0.38, -6.96, baseY + H / 2, -38.76, mats.columnRed);
    // A棟南側走廊樓板與西／南閉合女兒牆
    addBox(fg, 2.7, 0.2, 7.6, -5.8, baseY - 0.1, 10.15, mats.terrazzo(1, 3), false, true);
    addBox(fg, 0.22, 1.15, 7.6, -7.08, baseY + 0.58, 10.15, mats.balcony(3));
    addBox(fg, 0.28, 0.07, 7.65, -7.08, baseY + 1.18, 10.15, mats.whitePlaster, false, true);
    addBox(fg, 2.56, 1.15, 0.22, -5.72, baseY + 0.58, 13.85, mats.balcony(1));
    addBox(fg, 2.6, 0.07, 0.28, -5.72, baseY + 1.182, 13.85, mats.whitePlaster, false, true);
    // 走廊紅磚柱列
    for (let z = -7.0; z >= -35.0; z -= 3.5) {
      addBox(fg, 0.38, H, 0.38, -6.95, baseY + H / 2, z, mats.columnRed);
    }
    [7.0, 10.5, 13.7].forEach((z) => {
      addBox(fg, 0.38, H, 0.38, -6.95, baseY + H / 2, z, mats.columnRed);
    });

    // 4. 中央主樓梯（2F → 3F 延續，X ∈ [-7.35, -4.35]，標記 noCollide 並為 3F 西側出梯留足 1.0m 寬敞淨空！）
    if (floorNum === 2) {
      const mainStair2Group = new THREE.Group();
      mainStair2Group.userData.noCollide = true;
      fg.add(mainStair2Group);
      for (let i = 0; i < 16; i++) {
        const sx = -4.35 - i * 0.2;
        const sy = baseY + (i + 0.5) * (H / 16);
        addBox(mainStair2Group, 0.24, H / 16 + 0.04, 2.95, sx, sy, 0, mats.stairStep, true, true);
      }
    }

    // 5. B棟主教學翼 4 間教室（每間 9m，總長 36m，依 115.04.20 最新班級配置）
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

    // B棟雙側走廊（X ∈ [-44.4, -8.8]，兩端與中央梯廳及西端走廊精準切齊、零重疊零縫隙）
    addBox(fg, 35.6, 0.2, 2.75, -26.6, baseY - 0.1, -5.05, mats.terrazzo(11, 1), false, true);
    addBox(fg, 35.6, 0.2, 2.75, -26.6, baseY - 0.1, 5.05, mats.terrazzo(11, 1), false, true);

    // B棟西端連通通道樓板（X ∈ [-47.2, -44.4], Z ∈ [-6.37, +12.37]：完整連通西端教室＋樓梯＋廁所！）
    addBox(fg, 2.8, 0.2, 18.75, -45.8, baseY - 0.1, 3.0, mats.terrazzo(1, 6), false, true);
    // ★ B棟西端廁所與樓梯間外側完整閉合女兒牆＋壓頂收邊（東側 Z: 6.25~12.25、南盡頭 Z=12.28、西北收口 X=-47.12）
    addBox(fg, 0.22, 1.15, 6.0, -44.48, baseY + 0.58, 9.25, mats.balcony(2));
    addBox(fg, 0.28, 0.07, 6.04, -44.48, baseY + 1.182, 9.25, mats.whitePlaster, false, true);
    addBox(fg, 2.66, 1.15, 0.22, -45.82, baseY + 0.58, 12.28, mats.balcony(1));
    addBox(fg, 2.7, 0.07, 0.28, -45.82, baseY + 1.184, 12.28, mats.whitePlaster, false, true);
    addBox(fg, 0.22, 1.15, 2.52, -47.12, baseY + 0.58, -4.98, mats.balcony(1));
    addBox(fg, 0.28, 0.07, 2.56, -47.12, baseY + 1.182, -4.98, mats.whitePlaster, false, true);
    addBox(fg, 0.38, H, 0.38, -47.02, baseY + H / 2, -6.2, mats.columnRed);
    [9.3, 12.22].forEach((pz) => {
      addBox(fg, 0.38, H, 0.38, -44.54, baseY + H / 2, pz, mats.columnRed);
    });

    // ★ AB 棟 L 型內角實心連通轉角樓板（精準填補內角三角隙縫，零重疊零簍空！）
    addBox(fg, 1.65, 0.2, 1.4, -7.975, baseY - 0.1, -7.1, mats.terrazzo(1, 1), false, true);

    // ★ 操場側與南側標誌性白磚紅花磚女兒牆＋壓頂收邊
    addBox(fg, 40.25, 1.15, 0.22, -27.1, baseY + 0.58, -6.3, mats.balcony(13));
    addBox(fg, 40.3, 0.07, 0.28, -27.1, baseY + 1.18, -6.3, mats.whitePlaster, false, true);
    addBox(fg, 37.55, 1.15, 0.22, -25.75, baseY + 0.58, 6.3, mats.balcony(12));
    addBox(fg, 37.6, 0.07, 0.28, -25.75, baseY + 1.18, 6.3, mats.whitePlaster, false, true);
    // 走廊紅磚柱列
    for (let x = -8.5; x >= -46.5; x -= 4.5) {
      addBox(fg, 0.38, H, 0.38, x, baseY + H / 2, -6.15, mats.columnRed);
      addBox(fg, 0.38, H, 0.38, x, baseY + H / 2, 6.15, mats.columnRed);
    }

    // ★ L 型內角 45 度斜切連通陽台女兒牆
    const cornerBridge = new THREE.Mesh(new THREE.BoxGeometry(3.6, 1.15, 0.24), mats.balcony(1));
    cornerBridge.position.set(-8.1, baseY + 0.58, -7.4);
    cornerBridge.rotation.y = Math.PI / 4;
    fg.add(cornerBridge);

    // 無障礙電梯井（2F / 3F 隨樓層分組，支援切層剖視）
    addBox(fg, 2.8, H, 2.8, -11.5, baseY + H / 2, 8.1, mats.whitePlaster);
    addBox(fg, 1.4, 2.3, 0.14, -11.5, baseY + 1.15, 6.68, mats.elevatorGlass, false, false);

    // 6. B棟西端凸出翼教室 (doorSide:'E') ＋ 樓梯 ＋ 2F/3F 西端廁所（全歸屬 fg）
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

  // 各翼屋頂樓板（涵蓋 A 棟南側走廊與 B 棟西端連通走廊）
  addBox(rf, 9.4, 0.24, 28.0, 0, YROOF, 0, mats.roofWaterproof, false, true);
  addBox(rf, 2.8, 0.24, 7.8, -5.8, YROOF, 10.15, mats.roofWaterproof, false, true);
  addBox(rf, 10.6, 0.24, 25.6, -1.8, YROOF, -26.4, mats.roofWaterproof, false, true);
  addBox(rf, 43.2, 0.24, 13.0, -25.8, YROOF, 0, mats.roofWaterproof, false, true);
  addBox(rf, 10.6, 0.24, 16.6, -49.5, YROOF, 4.2, mats.roofWaterproof, false, true);

  // 頂層屋頂白磚紅花磚女兒牆（操場側＋南北盡頭＋西端走廊＋正面紅磚女兒牆）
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

  // ★ 屋頂太陽能光電棚架（主教學翼＋北翼）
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

  // 屋頂避雷針
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.08, 4.5, 8), mats.darkMetal);
  rod.position.set(-4.0, YROOF + 3.2, -37.5);
  rf.add(rod);

  return { root, floorGroups };
};
