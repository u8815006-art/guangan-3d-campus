/**
 * 廣安國小 3D 虛擬校園 — 1～3 樓全校 6 座廁所生成器（A 棟北端 1F~3F ＋ B 棟西端 1F~3F）
 * 包含：真正挖空的寬敞入口門洞、立體門框、半開入口門、男女與無障礙標示牌、
 *       止滑地磚、洗手台與鏡子、4 間完整廁所隔間（隔板＋門框＋獨立隔間門＋門鎖＋馬桶）與小便斗區
 */
window.CampusApp = window.CampusApp || {};

(function () {
  // 快取共享材質與貼圖（6 座廁所共用，保持流暢幀率）
  let sharedCache = null;

  function makeCanvasTex(w, h, drawFn, repeatX = 1, repeatY = 1) {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    drawFn(ctx, w, h);
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 4;
    return tex;
  }

  // 繪製上方大型「男廁 / 女廁 / 無障礙廁所」標示牌貼圖
  function makeRestroomHeaderMat(floorNum) {
    const tex = makeCanvasTex(768, 192, (ctx, w, h) => {
      // 深海藍外框與清爽白底
      ctx.fillStyle = '#183b5c';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#f6f9fc';
      ctx.fillRect(10, 10, w - 20, h - 20);

      // 左側：藍色男廁區
      ctx.fillStyle = '#1f78c8';
      ctx.fillRect(18, 18, 224, h - 36);
      // 男生圖示
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(72, 60, 17, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(54, 82, 36, 46);
      ctx.fillRect(57, 128, 12, 30);
      ctx.fillRect(75, 128, 12, 30);
      ctx.font = 'bold 42px "Microsoft JhengHei", sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText('男廁', 112, 96);

      // 中央：樓層與無障礙標示
      ctx.fillStyle = '#165fa8';
      ctx.fillRect(256, 18, 256, h - 36);
      ctx.fillStyle = '#ffd97d';
      ctx.font = 'bold 34px "Microsoft JhengHei", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`${floorNum}F 洗手間`, 384, 62);
      // 白色輪椅圖示 + 無障礙文字
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(312, 134, 15, 0.3, Math.PI * 1.85); ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(316, 102, 7, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(313, 111, 6, 18);
      ctx.fillRect(313, 124, 18, 6);
      ctx.fillRect(327, 124, 6, 18);
      ctx.font = 'bold 26px "Microsoft JhengHei", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('無障礙廁所', 346, 128);

      // 右側：粉紅女廁區
      ctx.fillStyle = '#e05780';
      ctx.fillRect(526, 18, 224, h - 36);
      // 女生圖示
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(580, 60, 17, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(580, 80);
      ctx.lineTo(556, 134);
      ctx.lineTo(604, 134);
      ctx.closePath();
      ctx.fill();
      ctx.fillRect(568, 134, 9, 24);
      ctx.fillRect(583, 134, 9, 24);
      ctx.font = 'bold 42px "Microsoft JhengHei", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('女廁', 620, 96);
    }, 1, 1);
    return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.45 });
  }

  // 繪製走廊突出式雙面「洗手間」指引牌貼圖
  function makeBladeSignMat() {
    const tex = makeCanvasTex(320, 160, (ctx, w, h) => {
      ctx.fillStyle = '#1b4770';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 6;
      ctx.strokeRect(8, 8, w - 16, h - 16);

      // 藍粉雙圓標記
      ctx.fillStyle = '#2986d6';
      ctx.beginPath(); ctx.arc(62, 62, 28, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#e8628b';
      ctx.beginPath(); ctx.arc(258, 62, 28, 0, Math.PI * 2); ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 28px "Microsoft JhengHei", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('男', 62, 63);
      ctx.fillText('女', 258, 63);
      ctx.font = 'bold 34px "Microsoft JhengHei", sans-serif';
      ctx.fillText('洗手間', 160, 64);

      ctx.fillStyle = '#ffd97d';
      ctx.font = 'bold 22px Arial, sans-serif';
      ctx.fillText('RESTROOM ♿', 160, 122);
    }, 1, 1);
    return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.4 });
  }

  // 繪製隔間小標示牌（無障礙 / 編號）
  function makeStallPlaqueMat(label, bgColor) {
    const tex = makeCanvasTex(160, 120, (ctx, w, h) => {
      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 6;
      ctx.strokeRect(6, 6, w - 12, h - 12);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 36px "Microsoft JhengHei", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, w / 2, h / 2 + 2);
    }, 1, 1);
    return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.4 });
  }

  function getSharedAssets() {
    if (sharedCache) return sharedCache;

    // 1. 止滑小方格地磚貼圖
    const floorTex = makeCanvasTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#cfd8dc';
      ctx.fillRect(0, 0, w, h);
      const cells = 8;
      const step = w / cells;
      const shades = ['#e3ecef', '#dce6ea', '#e8f0f2', '#d7e2e7'];
      for (let r = 0; r < cells; r++) {
        for (let c = 0; c < cells; c++) {
          ctx.fillStyle = shades[(r * 3 + c * 5) % shades.length];
          ctx.fillRect(c * step + 2, r * step + 2, step - 4, step - 4);
          // 微細止滑點
          ctx.fillStyle = 'rgba(110,130,140,0.18)';
          ctx.fillRect(c * step + 8, r * step + 8, 3, 3);
          ctx.fillRect(c * step + 18, r * step + 18, 3, 3);
        }
      }
    }, 5, 2.5);

    // 2. 室內牆面磁磚腰帶貼圖（清爽淺水藍＋腰線）
    const wallTileTex = makeCanvasTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#eef5f7';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#c4d6de';
      ctx.lineWidth = 2;
      for (let y = 0; y <= h; y += 32) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
      }
      for (let x = 0; x <= w; x += 64) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
      }
      // 頂部淺藍飾條
      ctx.fillStyle = '#7bb4d1';
      ctx.fillRect(0, 0, w, 20);
      ctx.fillStyle = '#b4d8e8';
      ctx.fillRect(0, 20, w, 10);
    }, 4, 1);

    // 3. 霧面通風氣窗貼圖
    const frostedTex = makeCanvasTex(256, 128, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#d8edf8');
      g.addColorStop(1, '#a9cfe3');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#dfe5ea';
      ctx.lineWidth = 8;
      ctx.strokeRect(4, 4, w - 8, h - 8);
      ctx.lineWidth = 3;
      for (let y = 26; y < h - 10; y += 22) {
        ctx.beginPath(); ctx.moveTo(8, y); ctx.lineTo(w - 8, y); ctx.stroke();
      }
    }, 2, 1);

    // 4. 鏡面貼圖（銀藍高反光感＋斜光帶）
    const mirrorTex = makeCanvasTex(256, 128, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, '#cfe5f2');
      g.addColorStop(0.45, '#e8f4fa');
      g.addColorStop(0.55, '#b8d4e6');
      g.addColorStop(1, '#d9ecf6');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.beginPath();
      ctx.moveTo(35, 0); ctx.lineTo(75, 0); ctx.lineTo(25, h); ctx.lineTo(0, h);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(150, 0); ctx.lineTo(174, 0); ctx.lineTo(124, h); ctx.lineTo(100, h);
      ctx.fill();
    }, 1, 1);

    sharedCache = {
      floorMat: new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.72 }),
      wallTileMat: new THREE.MeshStandardMaterial({ map: wallTileTex, roughness: 0.45 }),
      frostedGlass: new THREE.MeshStandardMaterial({ map: frostedTex, roughness: 0.25 }),
      mirrorGlass: new THREE.MeshStandardMaterial({ map: mirrorTex, roughness: 0.12, metalness: 0.65 }),
      ceramicWhite: new THREE.MeshStandardMaterial({ color: 0xf9fbfc, roughness: 0.22, metalness: 0.05 }),
      ceramicInner: new THREE.MeshStandardMaterial({ color: 0xdce4e8, roughness: 0.35 }),
      counterTop: new THREE.MeshStandardMaterial({ color: 0xe6dfd3, roughness: 0.45 }),
      chrome: new THREE.MeshStandardMaterial({ color: 0xd0d7de, roughness: 0.22, metalness: 0.85 }),
      partitionPanel: new THREE.MeshStandardMaterial({ color: 0xdbe9ee, roughness: 0.52 }),
      stallDoorBlue: new THREE.MeshStandardMaterial({ color: 0x9ec6da, roughness: 0.5 }),
      stallDoorWarm: new THREE.MeshStandardMaterial({ color: 0xe8d9be, roughness: 0.55 }),
      doorFrameWood: new THREE.MeshStandardMaterial({ color: 0x5c3c24, roughness: 0.65 }),
      entryDoorWood: new THREE.MeshStandardMaterial({ color: 0x8a5f3b, roughness: 0.62 }),
      doorGlass: new THREE.MeshStandardMaterial({ color: 0xcbe5f2, roughness: 0.2, transparent: true, opacity: 0.78 }),
      soapBlue: new THREE.MeshStandardMaterial({ color: 0x3b96d4, roughness: 0.35 }),
      soapPink: new THREE.MeshStandardMaterial({ color: 0xe87394, roughness: 0.35 }),
      latchGreen: new THREE.MeshStandardMaterial({ color: 0x2ca85c, roughness: 0.4 }),
      latchRed: new THREE.MeshStandardMaterial({ color: 0xd9433b, roughness: 0.4 }),
      ceilingLight: new THREE.MeshBasicMaterial({ color: 0xfffdf2 }),
      bladeSignMat: makeBladeSignMat(),
      headerMats: {
        1: makeRestroomHeaderMat(1),
        2: makeRestroomHeaderMat(2),
        3: makeRestroomHeaderMat(3)
      },
      plaqueAccess: makeStallPlaqueMat('♿ 無障礙', '#1f78c8'),
      plaque1: makeStallPlaqueMat('1 號間', '#3c85ad'),
      plaque2: makeStallPlaqueMat('2 號間', '#d46b8c'),
      plaque3: makeStallPlaqueMat('3 號間', '#d46b8c'),
      plaqueUrinal: makeStallPlaqueMat('男小便斗', '#1f78c8')
    };
    return sharedCache;
  }

  function addBox(parent, w, h, d, x, y, z, mat, cast = true, receive = true) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    m.castShadow = cast;
    m.receiveShadow = receive;
    parent.add(m);
    return m;
  }

  // 建立單一座「白色立體馬桶」＋衛生紙架
  function buildToiletFixture(parent, x, z, assets, isAccessible) {
    const g = new THREE.Group();
    g.position.set(x, 0, z); // z 靠背牆（局部 -Z），馬桶面朝 +Z 走道

    // 底座
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.21, 0.28, 14), assets.ceramicWhite);
    base.position.set(0, 0.14, 0.28);
    g.add(base);

    // 馬桶盆體
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.17, 0.16, 16), assets.ceramicWhite);
    bowl.position.set(0, 0.34, 0.32);
    bowl.scale.set(0.92, 1, 1.18);
    g.add(bowl);

    // 內凹水面陰影
    const inner = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.13, 0.02, 14), assets.ceramicInner);
    inner.position.set(0, 0.425, 0.33);
    inner.scale.set(0.9, 1, 1.15);
    g.add(inner);

    // 白色坐墊圈與微掀馬桶蓋
    const seat = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.032, 8, 16), assets.ceramicWhite);
    seat.rotation.x = Math.PI / 2;
    seat.scale.set(0.95, 1.15, 1);
    seat.position.set(0, 0.435, 0.33);
    g.add(seat);

    // 水箱（靠背牆）
    addBox(g, 0.42, 0.46, 0.2, 0, 0.62, 0.11, assets.ceramicWhite, false, true);
    addBox(g, 0.45, 0.04, 0.22, 0, 0.86, 0.11, assets.ceramicWhite, false, false);
    // 鍍鉻沖水按壓鈕／把手
    addBox(g, 0.09, 0.03, 0.04, 0.14, 0.89, 0.11, assets.chrome, false, false);

    // 捲筒衛生紙架（右側隔板）
    addBox(g, 0.04, 0.14, 0.14, 0.58, 0.72, 0.42, assets.chrome, false, false);
    const paper = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.11, 12), assets.ceramicWhite);
    paper.rotation.z = Math.PI / 2;
    paper.position.set(0.54, 0.72, 0.42);
    g.add(paper);

    // 無障礙廁所：補上不鏽鋼安全扶手
    if (isAccessible) {
      addBox(g, 0.04, 0.04, 0.68, -0.36, 0.74, 0.36, assets.chrome, false, false);
      addBox(g, 0.04, 0.42, 0.04, -0.36, 0.94, 0.04, assets.chrome, false, false);
      addBox(g, 0.04, 0.04, 0.68, 0.38, 0.74, 0.36, assets.chrome, false, false);
    }

    parent.add(g);
  }

  // 建立單一間完整廁所隔間（獨立門框＋微開或關閉的隔間門板＋金屬門鎖把手＋馬桶）
  function buildStallUnit(parent, cx, zBack, stallW, stallD, openAngleRad, plaqueMat, assets, isAccessible) {
    const zFront = zBack + stallD; // 面向走道（+Z）
    const panelH = 1.84;
    const panelBaseY = 0.14;
    const pilasterW = 0.18;
    const doorClearW = stallW - pilasterW * 2; // 約 1.14m，非常寬敞

    // 前側左右獨立門框立柱（附不鏽鋼腳座）
    const leftX = cx - stallW / 2 + pilasterW / 2;
    const rightX = cx + stallW / 2 - pilasterW / 2;
    [leftX, rightX].forEach((px) => {
      addBox(parent, pilasterW, panelH, 0.06, px, panelBaseY + panelH / 2, zFront, assets.partitionPanel, false, true);
      addBox(parent, 0.05, panelBaseY, 0.05, px, panelBaseY / 2, zFront, assets.chrome, false, false);
    });

    // 獨立隔間門板（鉸鏈設在左側門柱內緣，向內微開或關閉；標記 noCollide 讓玩家可自由走入隔間）
    const hingeX = cx - doorClearW / 2;
    const pivot = new THREE.Group();
    pivot.userData.noCollide = true;
    pivot.position.set(hingeX, panelBaseY, zFront);
    // +X 門片繞 Y 軸轉正角度會往 -Z（隔間內側）推開！
    pivot.rotation.y = openAngleRad;

    const leafW = doorClearW - 0.04;
    const leafH = panelH - 0.06;
    const doorMat = isAccessible ? assets.stallDoorBlue : assets.stallDoorWarm;
    addBox(pivot, leafW, leafH, 0.045, leafW / 2 + 0.02, leafH / 2 + 0.02, 0, doorMat, false, true);

    // 上下鍍鉻鉸鏈
    addBox(pivot, 0.04, 0.09, 0.06, 0.02, 0.32, 0, assets.chrome, false, false);
    addBox(pivot, 0.04, 0.09, 0.06, 0.02, leafH - 0.32, 0, assets.chrome, false, false);

    // 金屬門鎖把手＋紅綠使用狀態指示圓片（內外雙面皆有）
    const handleX = leafW - 0.1;
    addBox(pivot, 0.07, 0.14, 0.08, handleX, 0.86, 0, assets.chrome, false, false);
    addBox(pivot, 0.11, 0.03, 0.03, handleX - 0.03, 0.84, 0.055, assets.chrome, false, false);
    addBox(pivot, 0.11, 0.03, 0.03, handleX - 0.03, 0.84, -0.055, assets.chrome, false, false);
    const isClosed = Math.abs(openAngleRad) < 0.12;
    addBox(pivot, 0.045, 0.045, 0.015, handleX, 0.91, 0.045, isClosed ? assets.latchRed : assets.latchGreen, false, false);

    // 隔間門面編號／無障礙小牌
    if (plaqueMat) {
      addBox(pivot, 0.28, 0.2, 0.012, leafW / 2 + 0.02, 1.38, 0.028, plaqueMat, false, false);
    }

    parent.add(pivot);

    // 隔間內的白色馬桶
    buildToiletFixture(parent, cx, zBack + 0.04, assets, isAccessible);
  }

  /**
   * 掛載主函式：建立完整廁所單元
   * @param {THREE.Group} parent - 對應樓層群組 (floorGroups[1|2|3])
   * @param {Object} opts - { cx, baseY, cz, widthX, depthZ, dir ('N'|'W'), floor (1|2|3), height }
   * @param {Object} mats - 來自 building.js 的共用材質表
   */
  window.CampusApp.buildToiletUnit = function (parent, opts, mats) {
    const assets = getSharedAssets();
    const widthX = opts.widthX || 7.5;
    const depthZ = opts.depthZ || 3.5;
    const H = opts.height || 3.6;
    const floorNum = opts.floor || 1;
    const dir = opts.dir || 'N';
    const wallT = 0.22;

    // 統一局部座標系：
    // - Local X ∈ [-widthX/2, +widthX/2]：-widthX/2 為走廊入口側、+widthX/2 為外牆
    // - Local Z ∈ [-depthZ/2, +depthZ/2]：-depthZ/2 為建築端點外牆、+depthZ/2 為樓梯隔牆
    // dir === 'N' (A棟北端) -> rotation.y = 0
    // dir === 'W' (B棟西端) -> rotation.y = Math.PI
    const group = new THREE.Group();
    group.name = `Toilet_${dir}_${floorNum}F`;
    group.position.set(opts.cx, opts.baseY, opts.cz);
    group.rotation.y = dir === 'W' ? Math.PI : 0;
    parent.add(group);

    const halfX = widthX / 2; // 3.75
    const halfZ = depthZ / 2; // 1.75

    // -------------------------------------------------------------------------
    // 1. 結構地板＋防滑止滑小格地磚＋照明燈具
    // -------------------------------------------------------------------------
    addBox(group, widthX, 0.16, depthZ, 0, -0.08, 0, mats.terrazzo(2, 1.5), false, true);
    addBox(group, widthX - 0.18, 0.02, depthZ - 0.18, 0, 0.01, 0, assets.floorMat, false, true);

    // 室內照明 LED 燈條（讓廁所內部明亮清晰）
    addBox(group, 1.6, 0.05, 0.28, -1.3, H - 0.12, 0.15, assets.ceilingLight, false, false);
    addBox(group, 1.6, 0.05, 0.28, 1.6, H - 0.12, 0.15, assets.ceilingLight, false, false);

    // -------------------------------------------------------------------------
    // 2. 外牆與樓梯分隔牆（外側深紅二丁掛磚＋內側磁磚腰帶＋高位通風氣窗）
    // -------------------------------------------------------------------------
    // (a) 遠端外牆（Local X = +halfX）：下段實牆＋上段通風霧面氣窗＋頂段實牆
    addBox(group, wallT, 1.95, depthZ, halfX, 0.975, 0, mats.redBrick(1.4, 0.8));
    addBox(group, 0.12, 0.85, depthZ - 0.9, halfX, 2.38, 0, assets.frostedGlass, false, false);
    addBox(group, wallT, 0.85, 0.45, halfX, 2.38, -halfZ + 0.225, mats.redBrick(0.3, 0.4));
    addBox(group, wallT, 0.85, 0.45, halfX, 2.38, halfZ - 0.225, mats.redBrick(0.3, 0.4));
    addBox(group, wallT, H - 2.8, depthZ, halfX, 2.8 + (H - 2.8) / 2, 0, mats.redBrick(1.4, 0.4));
    // 內側磁磚貼面
    addBox(group, 0.04, 1.75, depthZ - 0.24, halfX - 0.12, 0.875, 0, assets.wallTileMat, false, true);

    // (b) 端點外牆（Local Z = -halfZ）：下段實牆＋高氣窗＋頂段實牆
    addBox(group, widthX, 2.05, wallT, 0, 1.025, -halfZ, mats.redBrick(2.8, 0.85));
    addBox(group, widthX - 1.4, 0.75, 0.12, 0, 2.425, -halfZ, assets.frostedGlass, false, false);
    addBox(group, 0.7, 0.75, wallT, -halfX + 0.35, 2.425, -halfZ, mats.redBrick(0.4, 0.4));
    addBox(group, 0.7, 0.75, wallT, halfX - 0.35, 2.425, -halfZ, mats.redBrick(0.4, 0.4));
    addBox(group, widthX, H - 2.8, wallT, 0, 2.8 + (H - 2.8) / 2, -halfZ, mats.redBrick(2.8, 0.4));
    // 內側磁磚貼面
    addBox(group, widthX - 0.24, 1.85, 0.04, 0, 0.925, -halfZ + 0.12, assets.wallTileMat, false, true);

    // (c) 樓梯分隔實牆（Local Z = +halfZ）
    addBox(group, widthX, H, 0.2, 0, H / 2, halfZ, mats.creamWall);
    addBox(group, widthX - 0.24, 1.85, 0.04, 0, 0.925, halfZ - 0.11, assets.wallTileMat, false, true);

    // -------------------------------------------------------------------------
    // 3. ★ 走廊側入口牆（Local X = -halfX）：真正挖空寬敞門洞＋立體門框＋半開入口門＋男女無障礙標示牌
    // -------------------------------------------------------------------------
    const entryMinZ = -0.95;
    const entryMaxZ = 0.90;
    const entryW = entryMaxZ - entryMinZ; // 1.85m 寬敞出入口
    const entryCenterZ = (entryMinZ + entryMaxZ) / 2; // -0.025
    const entryH = 2.30;

    // 左側實牆段 (Z: -halfZ .. entryMinZ)
    const leftPierW = entryMinZ - (-halfZ); // 0.80m
    addBox(group, wallT, H, leftPierW, -halfX, H / 2, -halfZ + leftPierW / 2, mats.creamWall);
    // 右側實牆段 (Z: entryMaxZ .. +halfZ)
    const rightPierW = halfZ - entryMaxZ; // 0.85m
    addBox(group, wallT, H, rightPierW, -halfX, H / 2, entryMaxZ + rightPierW / 2, mats.creamWall);
    // 入口門洞上方門楣牆 (Y: entryH .. H)
    const headerH = H - entryH;
    addBox(group, wallT, headerH, entryW, -halfX, entryH + headerH / 2, entryCenterZ, mats.creamWall);

    // 立體深木色門框（左右門柱＋上楣，略微突出牆面呈現立體層次）
    addBox(group, wallT + 0.05, entryH, 0.07, -halfX, entryH / 2, entryMinZ + 0.035, assets.doorFrameWood);
    addBox(group, wallT + 0.05, entryH, 0.07, -halfX, entryH / 2, entryMaxZ - 0.035, assets.doorFrameWood);
    addBox(group, wallT + 0.05, 0.08, entryW, -halfX, entryH - 0.04, entryCenterZ, assets.doorFrameWood);

    // 半開入口木門扇（鉸鏈位於靠樓梯側 entryMaxZ - 0.07，向室內 +X 推開約 55 度；標記 noCollide 確保順暢進出）
    const entryPivot = new THREE.Group();
    entryPivot.userData.noCollide = true;
    entryPivot.position.set(-halfX + 0.05, 0, entryMaxZ - 0.07);
    // 門扇沿 -Z 延伸，繞 Y 軸轉負角 (-55°) 會往 +X（室內）推開
    entryPivot.rotation.y = -0.96;
    const eLeafW = 0.92;
    const eLeafH = entryH - 0.09;
    // 門扇實木下段＋兩側邊框＋上楣＋霧面觀景長窗
    addBox(entryPivot, 0.055, 1.05, eLeafW, 0, 0.525, -eLeafW / 2, assets.entryDoorWood);
    addBox(entryPivot, 0.055, eLeafH - 1.05, 0.16, 0, 1.05 + (eLeafH - 1.05) / 2, -0.08, assets.entryDoorWood);
    addBox(entryPivot, 0.055, eLeafH - 1.05, 0.16, 0, 1.05 + (eLeafH - 1.05) / 2, -eLeafW + 0.08, assets.entryDoorWood);
    addBox(entryPivot, 0.055, 0.24, eLeafW - 0.32, 0, eLeafH - 0.12, -eLeafW / 2, assets.entryDoorWood);
    addBox(entryPivot, 0.025, eLeafH - 1.29, eLeafW - 0.32, 0, 1.05 + (eLeafH - 1.29) / 2, -eLeafW / 2, assets.doorGlass, false, false);
    // 不鏽鋼推拉手把
    addBox(entryPivot, 0.11, 0.28, 0.035, 0, 1.05, -eLeafW + 0.11, assets.chrome, false, false);
    group.add(entryPivot);

    // 入口上方「男廁｜樓層無障礙｜女廁」大型藍粉標示牌（面向走廊 -X）
    const headSign = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.52, 2.05), assets.headerMats[floorNum] || assets.headerMats[1]);
    headSign.position.set(-halfX - 0.14, entryH + 0.42, entryCenterZ);
    group.add(headSign);

    // 走廊垂直突出雙面懸掛指引牌（從走廊遠方一眼看見洗手間！）
    addBox(group, 0.14, 0.05, 0.05, -halfX - 0.18, 2.72, entryMaxZ + 0.25, assets.chrome, false, false);
    addBox(group, 0.62, 0.34, 0.045, -halfX - 0.50, 2.66, entryMaxZ + 0.25, assets.bladeSignMat, false, false);

    // -------------------------------------------------------------------------
    // 4. ★ 洗手台檯面＋3 組白色洗手盆＋鍍鉻水龍頭＋牆面大鏡子（靠樓梯側牆 Local Z = +1.36）
    // -------------------------------------------------------------------------
    const sinkWallZ = halfZ - 0.14; // +1.61
    const counterLen = 3.05;
    const counterDepth = 0.52;
    const counterCenterX = -1.35; // X ∈ [-2.875, +0.175]
    const counterZ = sinkWallZ - counterDepth / 2; // +1.35

    // 檯面主體與前裙板、底部不鏽鋼支撐架
    addBox(group, counterLen, 0.07, counterDepth, counterCenterX, 0.78, counterZ, assets.counterTop, false, true);
    addBox(group, counterLen, 0.16, 0.05, counterCenterX, 0.70, counterZ - counterDepth / 2 + 0.025, assets.counterTop, false, true);
    [-2.75, -1.35, 0.05].forEach((bx) => {
      addBox(group, 0.05, 0.74, 0.05, bx, 0.37, counterZ - counterDepth / 2 + 0.06, assets.chrome, false, false);
    });

    // 3 組白色洗手盆＋水龍頭＋洗手乳給皂器
    [-2.35, -1.35, -0.35].forEach((sx, idx) => {
      // 白色檯面陶瓷盆外緣與內盆
      addBox(group, 0.54, 0.06, 0.4, sx, 0.83, counterZ, assets.ceramicWhite, false, true);
      addBox(group, 0.44, 0.025, 0.3, sx, 0.852, counterZ, assets.ceramicInner, false, false);
      // 排水孔與底下 S 彎管
      const drain = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.02, 10), assets.chrome);
      drain.position.set(sx, 0.858, counterZ);
      group.add(drain);
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.55, 8), assets.chrome);
      pipe.position.set(sx, 0.48, counterZ + 0.05);
      group.add(pipe);
      // 鍍鉻水龍頭（立柱＋彎嘴＋撥桿）
      addBox(group, 0.04, 0.16, 0.04, sx, 0.91, counterZ + 0.18, assets.chrome, false, false);
      addBox(group, 0.032, 0.032, 0.13, sx, 0.97, counterZ + 0.12, assets.chrome, false, false);
      addBox(group, 0.07, 0.02, 0.025, sx + 0.03, 0.93, counterZ + 0.18, assets.chrome, false, false);
      // 彩色洗手乳瓶
      addBox(group, 0.06, 0.14, 0.06, sx + 0.24, 0.89, counterZ + 0.16, idx === 1 ? assets.soapPink : assets.soapBlue, false, false);
    });

    // 牆面大型鋁框鏡子
    addBox(group, counterLen + 0.06, 0.96, 0.04, counterCenterX, 1.54, sinkWallZ - 0.02, assets.chrome, false, false);
    addBox(group, counterLen - 0.04, 0.88, 0.02, counterCenterX, 1.54, sinkWallZ - 0.045, assets.mirrorGlass, false, false);

    // -------------------------------------------------------------------------
    // 5. ★ 4 間完整廁所隔間（靠端點外牆 Local Z = -1.61 往走道延伸 1.26m）
    //    每間皆含：側隔板＋獨立門框＋獨立隔間門板＋金屬門鎖把手＋白色馬桶！
    // -------------------------------------------------------------------------
    const stallStartX = -2.75;
    const stallW = 1.50;
    const stallD = 1.26;
    const stallBackZ = -halfZ + 0.14; // -1.61
    const stallFrontZ = stallBackZ + stallD; // -0.35（與洗手台 Z=+1.09 間保留 1.44m 寬敞走道！）

    // 5 片側隔板（隔出 4 間獨立空間）＋上方金屬連通固定橫桿
    for (let i = 0; i <= 4; i++) {
      const divX = stallStartX + i * stallW;
      addBox(group, 0.06, 1.84, stallD, divX, 0.14 + 0.92, stallBackZ + stallD / 2, assets.partitionPanel, false, true);
      addBox(group, 0.05, 0.14, 0.05, divX, 0.07, stallFrontZ - 0.06, assets.chrome, false, false);
    }
    addBox(group, stallW * 4 + 0.06, 0.05, 0.07, stallStartX + stallW * 2, 2.0, stallFrontZ, assets.chrome, false, false);

    // 依序建立 4 間完整隔間（第 1、3 間微開方便漫遊一眼看到馬桶；第 2、4 間關閉呈現真實感）
    const stallConfigs = [
      { openRad: 0.56, plaque: assets.plaqueAccess, accessible: true },
      { openRad: 0.04, plaque: assets.plaque1, accessible: false },
      { openRad: 0.48, plaque: assets.plaque2, accessible: false },
      { openRad: 0.03, plaque: assets.plaque3, accessible: false }
    ];
    stallConfigs.forEach((cfg, idx) => {
      const scx = stallStartX + (idx + 0.5) * stallW;
      buildStallUnit(group, scx, stallBackZ, stallW, stallD, cfg.openRad, cfg.plaque, assets, cfg.accessible);
    });

    // -------------------------------------------------------------------------
    // 6. ★ 男廁小便斗區（靠樓梯牆遠端 Local X ∈ [+0.95, +3.35], Local Z = +1.46）
    // -------------------------------------------------------------------------
    // 與洗手台間的遮蔽隔板
    addBox(group, 0.06, 1.65, 0.68, 0.58, 0.25 + 0.825, sinkWallZ - 0.34, assets.partitionPanel, false, true);
    addBox(group, 0.42, 0.28, 0.02, 2.15, 1.82, sinkWallZ - 0.03, assets.plaqueUrinal, false, false);

    // 3 座壁掛式白色陶瓷小便斗＋隔板＋沖水閥
    [1.22, 2.08, 2.94].forEach((ux, idx) => {
      // 小便斗背板與弧形斗盆
      addBox(group, 0.34, 0.58, 0.12, ux, 0.86, sinkWallZ - 0.08, assets.ceramicWhite, false, true);
      const uBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.11, 0.26, 12), assets.ceramicWhite);
      uBowl.position.set(ux, 0.72, sinkWallZ - 0.18);
      group.add(uBowl);
      const uInner = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.04, 10), assets.ceramicInner);
      uInner.position.set(ux, 0.84, sinkWallZ - 0.17);
      group.add(uInner);
      // 鍍鉻進水管與按壓沖水閥
      addBox(group, 0.03, 0.24, 0.03, ux, 1.24, sinkWallZ - 0.08, assets.chrome, false, false);
      addBox(group, 0.07, 0.07, 0.06, ux, 1.32, sinkWallZ - 0.1, assets.chrome, false, false);

      // 小便斗間的隱私小隔板
      if (idx < 2) {
        addBox(group, 0.045, 0.86, 0.36, ux + 0.43, 0.96, sinkWallZ - 0.19, assets.partitionPanel, false, true);
      }
    });

    return group;
  };
})();
