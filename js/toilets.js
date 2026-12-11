/**
 * 廣安國小 3D 虛擬校園 — 1～3 樓全校 6 座廁所生成器（A 棟北端 1F~3F ＋ B 棟西端 1F~3F）
 * 嚴格對照現場實景照片（修正用媒材\20261211_104915.jpg、20261211_104933.jpg）重構：
 * - 走廊外立面：米黃二丁掛上磚＋灰白洗石子水平腰帶＋淺粉白下磚＋紅磚防撞角柱
 * - 走廊入口右側外牆：經典淺粉白直條磁磚長方形洗手槽（附黃色防撞護條、雙水龍頭、洗手圖示與大鏡子）
 * - 入口無阻擋開門洞＋灰白洗石子門檻＋暖陶粉方形防滑地磚中央走道＋輕鋼架白色天花板
 * - 室內左側（靠建築外牆與高窗）：入口米黃色工具間門＋墊高地台＋4 座白色小便斗與米黃色弧形隔板
 * - 室內右側（靠樓梯隔牆）：4 間完整米黃色塑鋼廁所隔間（黑色頂部固定橫桿＋獨立門板＋門鎖＋白色馬桶）
 * - 盡頭端：無障礙友善空間（白色壁掛洗手盆＋鏡子＋大片透光鋁框高窗＋不鏽鋼安全扶手與無障礙馬桶）
 * - 所有門框、門扇、標示牌與墊高地台均標記 userData.noCollide = true，確保進出順暢絕不卡門！
 */
window.CampusApp = window.CampusApp || {};

(function () {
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

  // 1. 實景走廊三段外牆貼圖（米黃二丁掛上段＋灰白洗石子腰帶＋淺粉白二丁掛下段）
  function makeExteriorWallMat(repeatX) {
    const tex = makeCanvasTex(256, 512, (ctx, w, h) => {
      // 上段（0 ~ 58%）：暖米黃二丁掛磁磚
      const yellowEnd = Math.floor(h * 0.58);
      ctx.fillStyle = '#7a6c56';
      ctx.fillRect(0, 0, w, yellowEnd);
      const yRows = 22;
      const yCols = 4;
      const yRh = yellowEnd / yRows;
      const yCw = w / yCols;
      const yPalette = ['#d8c088', '#cfb57c', '#dec792', '#c9ae74'];
      for (let r = 0; r < yRows; r++) {
        const off = (r % 2) * (yCw * 0.5);
        for (let c = -1; c <= yCols; c++) {
          ctx.fillStyle = yPalette[(r * 5 + c * 7 + 16) % yPalette.length];
          ctx.fillRect(c * yCw + off + 2, r * yRh + 1.5, yCw - 3.5, yRh - 2.6);
        }
      }

      // 中段腰帶（58% ~ 66%）：灰白洗石子橫帶
      const beltEnd = Math.floor(h * 0.66);
      ctx.fillStyle = '#9aa0a2';
      ctx.fillRect(0, yellowEnd, w, beltEnd - yellowEnd);
      const pebbles = ['#787d7f', '#b8bec0', '#696e70', '#cfd4d6'];
      for (let i = 0; i < 600; i++) {
        ctx.fillStyle = pebbles[i % pebbles.length];
        ctx.fillRect((i * 37) % w, yellowEnd + ((i * 53) % (beltEnd - yellowEnd)), 2.5, 2.5);
      }

      // 下段（66% ~ 100%）：淺粉白二丁掛磁磚
      ctx.fillStyle = '#9e8e8e';
      ctx.fillRect(0, beltEnd, w, h - beltEnd);
      const pRows = 13;
      const pCols = 4;
      const pRh = (h - beltEnd) / pRows;
      const pCw = w / pCols;
      const pPalette = ['#e5d3d3', '#dec8c8', '#ebdada', '#d8c2c2'];
      for (let r = 0; r < pRows; r++) {
        const off = (r % 2) * (pCw * 0.5);
        for (let c = -1; c <= pCols; c++) {
          ctx.fillStyle = pPalette[(r * 3 + c * 11 + 12) % pPalette.length];
          ctx.fillRect(c * pCw + off + 2, beltEnd + r * pRh + 1.5, pCw - 3.5, pRh - 2.6);
        }
      }
    }, repeatX, 1);
    return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.72 });
  }

  // 2. 走廊入口上方大型「男廁｜樓層洗手間｜女廁」標示牌
  function makeRestroomHeaderMat(floorNum) {
    const tex = makeCanvasTex(768, 176, (ctx, w, h) => {
      ctx.fillStyle = '#4a3520';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#f9f5ec';
      ctx.fillRect(8, 8, w - 16, h - 16);

      // 左側藍色男廁
      ctx.fillStyle = '#1f78c8';
      ctx.fillRect(16, 16, 220, h - 32);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(68, 56, 16, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(51, 76, 34, 42);
      ctx.fillRect(54, 118, 11, 28);
      ctx.fillRect(71, 118, 11, 28);
      ctx.font = 'bold 40px "Microsoft JhengHei", sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText('男廁', 108, 90);

      // 中央暖金底＋樓層與無障礙
      ctx.fillStyle = '#d4aa4c';
      ctx.fillRect(248, 16, 272, h - 32);
      ctx.fillStyle = '#24180c';
      ctx.font = 'bold 34px "Microsoft JhengHei", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`${floorNum}F 洗手間`, 384, 62);
      ctx.fillStyle = '#165fa8';
      ctx.fillRect(272, 96, 224, 46);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 24px "Microsoft JhengHei", sans-serif';
      ctx.fillText('♿ 無障礙廁所', 384, 120);

      // 右側粉紅女廁
      ctx.fillStyle = '#dc577f';
      ctx.fillRect(532, 16, 220, h - 32);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(584, 56, 16, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(584, 74); ctx.lineTo(562, 124); ctx.lineTo(606, 124);
      ctx.closePath(); ctx.fill();
      ctx.fillRect(573, 124, 9, 22);
      ctx.fillRect(587, 124, 9, 22);
      ctx.font = 'bold 40px "Microsoft JhengHei", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('女廁', 622, 90);
    }, 1, 1);
    return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.45 });
  }

  // 3. 實景走廊突出懸掛小木牌（對照 20261211_104915.jpg 暖黃棕框「男女 洗手間 Restroom」）
  function makeBladeSignMat() {
    const tex = makeCanvasTex(320, 144, (ctx, w, h) => {
      ctx.fillStyle = '#4e3b28';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#d7b25a';
      ctx.fillRect(10, 10, w - 20, h - 20);
      ctx.strokeStyle = '#6c5132';
      ctx.lineWidth = 4;
      ctx.strokeRect(14, 14, w - 28, h - 28);

      // 左側男女簡影
      ctx.fillStyle = '#23180c';
      ctx.beginPath(); ctx.arc(52, 46, 11, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(42, 60, 20, 32);
      ctx.fillRect(44, 92, 6, 20);
      ctx.fillRect(54, 92, 6, 20);
      ctx.beginPath(); ctx.arc(92, 46, 11, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(92, 58); ctx.lineTo(78, 96); ctx.lineTo(106, 96);
      ctx.closePath(); ctx.fill();
      ctx.fillRect(86, 96, 5, 16);
      ctx.fillRect(94, 96, 5, 16);

      ctx.fillStyle = '#1e140a';
      ctx.font = 'bold 46px "Microsoft JhengHei", sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText('洗手間', 124, 62);
      ctx.font = 'bold 22px Arial, sans-serif';
      ctx.fillText('Restroom', 142, 106);
    }, 1, 1);
    return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.45 });
  }

  function makeSmallBadgeMat(title, sub, bgColor) {
    const tex = makeCanvasTex(160, 160, (ctx, w, h) => {
      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 6;
      ctx.strokeRect(8, 8, w - 16, h - 16);
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = 'bold 54px "Microsoft JhengHei", sans-serif';
      ctx.fillText(title, w / 2, 64);
      ctx.font = 'bold 24px "Microsoft JhengHei", sans-serif';
      ctx.fillText(sub, w / 2, 122);
    }, 1, 1);
    return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.4 });
  }

  function getSharedAssets() {
    if (sharedCache) return sharedCache;

    // 1. 實景暖陶粉方形防滑地磚（對照 20261211_104933.jpg）
    const floorTex = makeCanvasTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#9e847e';
      ctx.fillRect(0, 0, w, h);
      const cells = 6;
      const step = w / cells;
      const shades = ['#d2a79e', '#cca097', '#d7ada4', '#c79b92'];
      for (let r = 0; r < cells; r++) {
        for (let c = 0; c < cells; c++) {
          ctx.fillStyle = shades[(r * 3 + c * 5) % shades.length];
          ctx.fillRect(c * step + 2, r * step + 2, step - 4, step - 4);
        }
      }
    }, 6, 3);

    // 2. 入口洗石子門檻貼圖
    const pebbleTex = makeCanvasTex(128, 128, (ctx, w, h) => {
      ctx.fillStyle = '#9a9d9e';
      ctx.fillRect(0, 0, w, h);
      const cols = ['#75797a', '#b6baba', '#636768', '#cfd2d2'];
      for (let i = 0; i < 500; i++) {
        ctx.fillStyle = cols[i % cols.length];
        ctx.fillRect((i * 29) % w, (i * 59) % h, 2.5, 2.5);
      }
    }, 2, 1);

    // 3. 室內淡米白方形壁磚貼圖（對照 20261211_104933.jpg 室內白米色亮面磁磚牆）
    const innerTileTex = makeCanvasTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#e8e2d8';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#c9c0b3';
      ctx.lineWidth = 2;
      for (let y = 0; y <= h; y += 32) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
      }
      for (let x = 0; x <= w; x += 64) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
      }
      // 柔和腰線磚
      ctx.fillStyle = '#d3c4b4';
      ctx.fillRect(0, 120, w, 16);
    }, 4, 2);

    // 4. 走廊洗手槽淺粉白直條磁磚貼圖（對照 20261211_104915.jpg）
    const troughTex = makeCanvasTex(256, 128, (ctx, w, h) => {
      ctx.fillStyle = '#998989';
      ctx.fillRect(0, 0, w, h);
      const cols = 14;
      const cw = w / cols;
      for (let c = 0; c < cols; c++) {
        ctx.fillStyle = c % 2 === 0 ? '#e6d7d7' : '#dfd0d0';
        ctx.fillRect(c * cw + 2, 4, cw - 3.5, h - 8);
      }
    }, 1, 1);

    // 5. 輕鋼架白色天花板方格貼圖
    const ceilingTex = makeCanvasTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#f2f0ea';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#cfd3d6';
      ctx.lineWidth = 3;
      for (let i = 0; i <= w; i += 64) {
        ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, h); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(w, i); ctx.stroke();
      }
    }, 5, 2.5);

    // 6. 大片銀白鋁框高窗（對照 20261211_104933.jpg 盡頭與側邊大片透光鋁窗）
    const highWinTex = makeCanvasTex(256, 128, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#dff1fb');
      g.addColorStop(0.65, '#c6e4f4');
      g.addColorStop(1, '#a8cee3');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#d9dfe4';
      ctx.lineWidth = 10;
      ctx.strokeRect(5, 5, w - 10, h - 10);
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(w / 2, 5); ctx.lineTo(w / 2, h - 5);
      ctx.moveTo(5, h / 2); ctx.lineTo(w - 5, h / 2);
      ctx.stroke();
    }, 2, 1);

    // 7. 實景走廊與室內鏡面貼圖（清新反光帶）
    const mirrorTex = makeCanvasTex(256, 160, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#c8e4f5');
      g.addColorStop(0.58, '#e3f1f8');
      g.addColorStop(0.76, '#b8d3b2');
      g.addColorStop(1, '#c98878');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = 'rgba(255,255,255,0.42)';
      ctx.beginPath();
      ctx.moveTo(30, 0); ctx.lineTo(78, 0); ctx.lineTo(24, h); ctx.lineTo(0, h);
      ctx.fill();
    }, 1, 1);

    // 8. 藍色洗手宣導小海報
    const handwashTex = makeCanvasTex(160, 80, (ctx, w, h) => {
      ctx.fillStyle = '#2b95d6';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 18px "Microsoft JhengHei", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('濕搓沖捧擦', w / 2, 26);
      for (let i = 0; i < 5; i++) {
        ctx.fillStyle = '#eaf6ff';
        ctx.fillRect(10 + i * 29, 38, 24, 30);
      }
    }, 1, 1);

    sharedCache = {
      extWallWide: makeExteriorWallMat(1.2),
      extWallNarrow: makeExteriorWallMat(0.75),
      floorMat: new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.78 }),
      pebbleMat: new THREE.MeshStandardMaterial({ map: pebbleTex, roughness: 0.85 }),
      innerTileMat: new THREE.MeshStandardMaterial({ map: innerTileTex, roughness: 0.45 }),
      troughMat: new THREE.MeshStandardMaterial({ map: troughTex, roughness: 0.65 }),
      ceilingMat: new THREE.MeshStandardMaterial({ map: ceilingTex, roughness: 0.88 }),
      highWinMat: new THREE.MeshStandardMaterial({ map: highWinTex, roughness: 0.22 }),
      mirrorGlass: new THREE.MeshStandardMaterial({ map: mirrorTex, roughness: 0.12, metalness: 0.6 }),
      handwashSign: new THREE.MeshStandardMaterial({ map: handwashTex, roughness: 0.4 }),
      // 實景標誌配色：米黃／鵝黃色塑鋼隔間門板＋黑色頂桿
      stallYellow: new THREE.MeshStandardMaterial({ color: 0xe3cf8d, roughness: 0.5 }),
      stallYellowDoor: new THREE.MeshStandardMaterial({ color: 0xdcc57e, roughness: 0.48 }),
      urinalDividerYellow: new THREE.MeshStandardMaterial({ color: 0xd8be72, roughness: 0.5 }),
      blackRail: new THREE.MeshStandardMaterial({ color: 0x1c2024, roughness: 0.38, metalness: 0.55 }),
      cornerGuardYellow: new THREE.MeshStandardMaterial({ color: 0xdab23a, roughness: 0.5 }),
      ceramicWhite: new THREE.MeshStandardMaterial({ color: 0xfafbfc, roughness: 0.2, metalness: 0.05 }),
      ceramicInner: new THREE.MeshStandardMaterial({ color: 0xd6dfe4, roughness: 0.35 }),
      chrome: new THREE.MeshStandardMaterial({ color: 0xd3dae0, roughness: 0.2, metalness: 0.86 }),
      blueBucket: new THREE.MeshStandardMaterial({ color: 0x2675c4, roughness: 0.5 }),
      soapGreen: new THREE.MeshStandardMaterial({ color: 0x6ab344, roughness: 0.4 }),
      latchGreen: new THREE.MeshStandardMaterial({ color: 0x2ca85c, roughness: 0.4 }),
      latchRed: new THREE.MeshStandardMaterial({ color: 0xd9433b, roughness: 0.4 }),
      redNotice: new THREE.MeshStandardMaterial({ color: 0xc22b2b, roughness: 0.5 }),
      ceilingLight: new THREE.MeshBasicMaterial({ color: 0xfffdf2 }),
      bladeSignMat: makeBladeSignMat(),
      headerMats: {
        1: makeRestroomHeaderMat(1),
        2: makeRestroomHeaderMat(2),
        3: makeRestroomHeaderMat(3)
      },
      badgeAccess: makeSmallBadgeMat('♿', '無障礙廁所', '#1b5fa8'),
      badge1: makeSmallBadgeMat('1', '隔間', '#9c7d34'),
      badge2: makeSmallBadgeMat('2', '隔間', '#9c7d34'),
      badge3: makeSmallBadgeMat('3', '隔間', '#9c7d34'),
      badge4: makeSmallBadgeMat('4', '隔間', '#9c7d34')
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

  // 建立白色陶瓷馬桶（faceDirZ: -1 表示靠 +Z 牆面朝 -Z 走道；+1 表示靠 -Z 牆面朝 +Z）
  function buildToiletFixture(parent, x, baseY, zWall, faceDirZ, assets, isAccessible) {
    const g = new THREE.Group();
    g.position.set(x, baseY, zWall);
    if (faceDirZ < 0) g.rotation.y = Math.PI; // 讓局部 +Z 朝向走道

    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.2, 0.27, 14), assets.ceramicWhite);
    base.position.set(0, 0.135, 0.26);
    g.add(base);

    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.16, 0.15, 16), assets.ceramicWhite);
    bowl.position.set(0, 0.33, 0.3);
    bowl.scale.set(0.92, 1, 1.16);
    g.add(bowl);

    const inner = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.12, 0.02, 12), assets.ceramicInner);
    inner.position.set(0, 0.41, 0.31);
    inner.scale.set(0.9, 1, 1.14);
    g.add(inner);

    const seat = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.03, 8, 14), assets.ceramicWhite);
    seat.rotation.x = Math.PI / 2;
    seat.scale.set(0.95, 1.15, 1);
    seat.position.set(0, 0.42, 0.31);
    g.add(seat);

    // 水箱與沖水鈕
    addBox(g, 0.4, 0.44, 0.18, 0, 0.6, 0.1, assets.ceramicWhite, false, true);
    addBox(g, 0.43, 0.04, 0.2, 0, 0.83, 0.1, assets.ceramicWhite, false, false);
    addBox(g, 0.08, 0.03, 0.04, 0.13, 0.86, 0.1, assets.chrome, false, false);

    // 捲筒衛生紙架
    addBox(g, 0.035, 0.13, 0.13, 0.48, 0.7, 0.38, assets.chrome, false, false);
    const paper = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.1, 10), assets.ceramicWhite);
    paper.rotation.z = Math.PI / 2;
    paper.position.set(0.44, 0.7, 0.38);
    g.add(paper);

    if (isAccessible) {
      addBox(g, 0.04, 0.04, 0.68, -0.36, 0.72, 0.35, assets.chrome, false, false);
      addBox(g, 0.04, 0.42, 0.04, -0.36, 0.92, 0.04, assets.chrome, false, false);
      addBox(g, 0.04, 0.04, 0.68, 0.36, 0.72, 0.35, assets.chrome, false, false);
    }

    parent.add(g);
  }

  // 建立右側單一米黃色廁所隔間（靠 +Z 樓梯牆，隔間門朝 -Z 走道；門板標記 noCollide 可自由走入）
  function buildRightStall(parent, cx, curbY, zBack, stallW, stallD, openRad, badgeMat, assets) {
    const zFront = zBack - stallD; // 面向中央走道（-Z）
    const panelH = 1.82;
    const legH = 0.14;
    const pilasterW = 0.15;
    const doorClearW = stallW - pilasterW * 2; // 約 1.00m

    // 前側左右門柱與黑色支撐腳座（門柱也標記 noCollide，避免進出隔間卡角）
    const frameGroup = new THREE.Group();
    frameGroup.userData.noCollide = true;
    parent.add(frameGroup);
    [cx - stallW / 2 + pilasterW / 2, cx + stallW / 2 - pilasterW / 2].forEach((px) => {
      addBox(frameGroup, pilasterW, panelH, 0.05, px, curbY + legH + panelH / 2, zFront, assets.stallYellow, false, true);
      addBox(frameGroup, 0.045, legH, 0.045, px, curbY + legH / 2, zFront, assets.blackRail, false, false);
    });

    // 獨立米黃色隔間門板（鉸鏈在 -X 側，向隔間內部 +Z 微開或關閉；標記 noCollide）
    const pivot = new THREE.Group();
    pivot.userData.noCollide = true;
    pivot.position.set(cx - doorClearW / 2, curbY + legH, zFront);
    // +X 門片繞 Y 軸轉負角度往 +Z（隔間內側）推開
    pivot.rotation.y = -openRad;

    const leafW = doorClearW - 0.03;
    const leafH = panelH - 0.05;
    addBox(pivot, leafW, leafH, 0.042, leafW / 2 + 0.015, leafH / 2 + 0.02, 0, assets.stallYellowDoor, false, true);
    // 上中下 3 顆實景風格銀黑鉸鏈
    [0.24, leafH * 0.5, leafH - 0.24].forEach((hy) => {
      addBox(pivot, 0.045, 0.08, 0.055, 0.02, hy, 0, assets.blackRail, false, false);
    });
    // 金屬門鎖把手與紅綠指示鎖
    const hx = leafW - 0.09;
    addBox(pivot, 0.065, 0.13, 0.075, hx, 0.85, 0, assets.chrome, false, false);
    addBox(pivot, 0.1, 0.026, 0.026, hx - 0.03, 0.83, -0.05, assets.chrome, false, false);
    addBox(pivot, 0.1, 0.026, 0.026, hx - 0.03, 0.83, 0.05, assets.chrome, false, false);
    const isClosed = Math.abs(openRad) < 0.1;
    addBox(pivot, 0.04, 0.04, 0.015, hx, 0.9, -0.042, isClosed ? assets.latchRed : assets.latchGreen, false, false);
    if (badgeMat) {
      addBox(pivot, 0.2, 0.2, 0.01, leafW / 2 + 0.015, 1.38, -0.026, badgeMat, false, false);
    }
    parent.add(pivot);

    // 隔間內的白色陶瓷馬桶（靠 +Z 牆面朝 -Z）
    buildToiletFixture(parent, cx, curbY, zBack - 0.04, -1, assets, false);
  }

  /**
   * 掛載主函式：建立實景風格廁所單元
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

    // 統一局部座標系（完全對齊 20261211_104915.jpg & 20261211_104933.jpg）：
    // - Local X = -3.75 走廊入口（往 +X 走入廁所）
    // - Local Z = -1.75 左側（外牆＋高窗＋工具間＋男廁小便斗區）
    // - Local Z = +1.75 右側（靠樓梯牆＋走廊外牆洗手槽＋室內整排 4 間米黃色廁所隔間）
    // - Local X = +3.75 盡頭（無障礙友善區＋壁掛洗手盆＋鏡子＋大片透光高窗）
    const group = new THREE.Group();
    group.name = `Toilet_${dir}_${floorNum}F`;
    group.position.set(opts.cx, opts.baseY, opts.cz);
    group.rotation.y = dir === 'W' ? Math.PI : 0;
    parent.add(group);

    const halfX = widthX / 2; // 3.75
    const halfZ = depthZ / 2; // 1.75
    const curbH = 0.07;

    // -------------------------------------------------------------------------
    // 1. 結構地板＋暖陶粉防滑地磚＋入口洗石子門檻＋兩側微墊高地台＋輕鋼架白色天花板
    // -------------------------------------------------------------------------
    const floorGroup = new THREE.Group();
    floorGroup.userData.noCollide = true;
    group.add(floorGroup);

    addBox(floorGroup, widthX, 0.16, depthZ, 0, -0.08, 0, mats.terrazzo(2, 1.5), false, true);
    // 室內暖陶粉方形防滑地磚
    addBox(floorGroup, widthX - 0.2, 0.02, depthZ - 0.18, 0.05, 0.01, 0, assets.floorMat, false, true);
    // 入口處灰白洗石子門檻地帶（對照實景入口）
    addBox(floorGroup, 0.42, 0.024, 1.48, -halfX - 0.05, 0.012, -0.25, assets.pebbleMat, false, true);
    // 左側小便斗區與右側隔間區微墊高磁磚地台（noCollide）
    addBox(floorGroup, 3.65, curbH, 0.96, -0.15, curbH / 2 + 0.01, -halfZ + 0.62, assets.floorMat, false, true);
    addBox(floorGroup, 5.25, curbH, 1.15, -0.15, curbH / 2 + 0.01, halfZ - 0.68, assets.floorMat, false, true);

    // 輕鋼架白色天花板＋3 盞中央圓形吸頂燈
    addBox(floorGroup, widthX - 0.1, 0.06, depthZ - 0.1, 0, H - 0.12, 0, assets.ceilingMat, false, false);
    [-2.0, 0.2, 2.3].forEach((lx) => {
      const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 0.05, 14), assets.ceilingLight);
      lamp.position.set(lx, H - 0.17, -0.05);
      floorGroup.add(lamp);
    });

    // -------------------------------------------------------------------------
    // 2. 外牆與樓梯隔牆（外側紅磚＋內側米白亮面磁磚＋大片鋁框高窗）
    // -------------------------------------------------------------------------
    // (a) 盡頭外牆（Local X = +halfX）：下段磚牆＋大片透光銀白鋁框高窗（對照 104933.jpg 盡頭窗）
    addBox(group, wallT, 1.95, depthZ, halfX, 0.975, 0, mats.redBrick(1.4, 0.8));
    addBox(group, 0.12, 1.0, depthZ - 0.7, halfX, 2.45, 0, assets.highWinMat, false, false);
    addBox(group, wallT, 1.0, 0.35, halfX, 2.45, -halfZ + 0.175, mats.redBrick(0.25, 0.45));
    addBox(group, wallT, 1.0, 0.35, halfX, 2.45, halfZ - 0.175, mats.redBrick(0.25, 0.45));
    addBox(group, wallT, H - 2.95, depthZ, halfX, 2.95 + (H - 2.95) / 2, 0, mats.redBrick(1.4, 0.3));
    addBox(group, 0.04, 1.92, depthZ - 0.22, halfX - 0.12, 0.96, 0, assets.innerTileMat, false, true);

    // (b) 左側外牆（Local Z = -halfZ）：下段磚牆＋連續長條鋁框高窗（對照 104933.jpg 左上整排亮窗）
    addBox(group, widthX, 2.0, wallT, 0, 1.0, -halfZ, mats.redBrick(2.8, 0.82));
    addBox(group, widthX - 1.0, 0.95, 0.12, 0, 2.475, -halfZ, assets.highWinMat, false, false);
    addBox(group, 0.5, 0.95, wallT, -halfX + 0.25, 2.475, -halfZ, mats.redBrick(0.3, 0.45));
    addBox(group, 0.5, 0.95, wallT, halfX - 0.25, 2.475, -halfZ, mats.redBrick(0.3, 0.45));
    addBox(group, widthX, H - 2.95, wallT, 0, 2.95 + (H - 2.95) / 2, -halfZ, mats.redBrick(2.8, 0.3));
    addBox(group, widthX - 0.22, 1.96, 0.04, 0, 0.98, -halfZ + 0.12, assets.innerTileMat, false, true);

    // (c) 右側樓梯分隔實牆（Local Z = +halfZ）
    addBox(group, widthX, H, 0.2, 0, H / 2, halfZ, mats.creamWall);
    addBox(group, widthX - 0.22, 2.1, 0.04, 0, 1.05, halfZ - 0.11, assets.innerTileMat, false, true);

    // -------------------------------------------------------------------------
    // 3. ★ 走廊立面入口牆（Local X = -halfX）：完全對照 20261211_104915.jpg！
    //    三段磁磚牆（米黃上磚＋洗石子腰帶＋粉白下磚）＋寬敞開放門洞（無阻擋門扇）
    //    ＋右側外牆「粉白磁磚長方形洗手槽＋雙水龍頭＋大鏡子」＋紅磚防撞柱與懸掛洗手間牌！
    // -------------------------------------------------------------------------
    const entryMinZ = -0.98;
    const entryMaxZ = 0.46; // 1.44m 寬敞直通開門洞，正對中央粉紅地磚走道！
    const entryW = entryMaxZ - entryMinZ;
    const entryCenterZ = (entryMinZ + entryMaxZ) / 2; // -0.26
    const entryH = 2.68;

    // 左側窄牆柱（Z: -1.75 .. -0.98）
    const leftPierW = entryMinZ - (-halfZ); // 0.77m
    addBox(group, wallT, H, leftPierW, -halfX, H / 2, -halfZ + leftPierW / 2, assets.extWallNarrow);
    // 右側洗手槽牆面（Z: +0.46 .. +1.75）
    const rightPierW = halfZ - entryMaxZ; // 1.29m
    const rightPierCenterZ = entryMaxZ + rightPierW / 2; // +1.105
    addBox(group, wallT, H, rightPierW, -halfX, H / 2, rightPierCenterZ, assets.extWallWide);
    // 入口門洞上方門楣牆（Y: 2.68 .. 3.60）
    const headerH = H - entryH;
    addBox(group, wallT, headerH, entryW, -halfX, entryH + headerH / 2, entryCenterZ, mats.creamWall);

    // 入口兩側紅磚結構柱＋黃色安全防撞護角條（對照 20261211_104915.jpg）
    addBox(group, 0.32, H, 0.34, -halfX - 0.04, H / 2, halfZ - 0.12, mats.columnRed);
    addBox(group, 0.06, 1.25, 0.06, -halfX - 0.21, 0.95, halfZ - 0.28, assets.cornerGuardYellow, false, false);

    // ★ 走廊外牆「淺粉白直條磁磚長方形洗手槽＋雙水龍頭＋洗手圖示＋大鏡子」（對照 104915/104933）
    const extSinkZ = 1.02;
    const extSinkX = -halfX - 0.30;
    // 磁磚洗手槽主體與凹槽內壁＋兩端黃色防撞護條
    addBox(group, 0.42, 0.30, 1.02, extSinkX, 0.64, extSinkZ, assets.troughMat, false, true);
    addBox(group, 0.28, 0.06, 0.86, extSinkX, 0.77, extSinkZ, assets.ceramicInner, false, false);
    addBox(group, 0.06, 0.32, 0.06, extSinkX - 0.19, 0.64, extSinkZ - 0.49, assets.cornerGuardYellow, false, false);
    addBox(group, 0.06, 0.32, 0.06, extSinkX - 0.19, 0.64, extSinkZ + 0.49, assets.cornerGuardYellow, false, false);
    // 下方排水管與實景藍色水桶點綴
    const extPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.48, 8), assets.chrome);
    extPipe.position.set(extSinkX + 0.08, 0.28, extSinkZ + 0.32);
    group.add(extPipe);
    const bucket = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.30, 12), assets.blueBucket);
    bucket.position.set(extSinkX - 0.02, 0.15, extSinkZ - 0.05);
    bucket.userData.noCollide = true;
    group.add(bucket);
    // 兩支壁掛鍍鉻水龍頭＋洗手乳瓶＋藍色「濕搓沖捧擦」海報
    [extSinkZ - 0.26, extSinkZ + 0.24].forEach((fz) => {
      addBox(group, 0.14, 0.035, 0.035, -halfX - 0.16, 0.98, fz, assets.chrome, false, false);
      addBox(group, 0.03, 0.05, 0.03, -halfX - 0.22, 0.95, fz, assets.chrome, false, false);
    });
    addBox(group, 0.07, 0.14, 0.07, extSinkX + 0.04, 0.86, extSinkZ + 0.38, assets.soapGreen, false, false);
    addBox(group, 0.015, 0.16, 0.32, -halfX - 0.12, 1.12, extSinkZ - 0.14, assets.handwashSign, false, false);
    // 外牆大矩形鏡子（位於灰白洗石子腰帶上方）
    addBox(group, 0.03, 0.78, 0.98, -halfX - 0.125, 1.72, extSinkZ, assets.mirrorGlass, false, false);

    // 標示牌群組（全數標記 noCollide）
    const signGroup = new THREE.Group();
    signGroup.userData.noCollide = true;
    group.add(signGroup);
    // 入口上方大型「男廁｜樓層洗手間 ♿｜女廁」看板
    addBox(signGroup, 0.05, 0.44, 1.78, -halfX - 0.14, entryH + 0.32, entryCenterZ, assets.headerMats[floorNum] || assets.headerMats[1], false, false);
    // 紅磚柱上實景風格「暖黃棕框雙面洗手間懸掛牌」＋藍色無障礙標誌
    addBox(signGroup, 0.56, 0.26, 0.045, -halfX - 0.42, 2.52, halfZ - 0.18, assets.bladeSignMat, false, false);
    addBox(signGroup, 0.02, 0.26, 0.22, -halfX - 0.21, 2.04, halfZ - 0.12, assets.badgeAccess, false, false);

    // -------------------------------------------------------------------------
    // 4. ★ 室內左側（Local Z = -1.75 靠外牆側）：實景工具間＋4 座白色小便斗與米黃色弧形隔板！
    // -------------------------------------------------------------------------
    // (a) 入口最左手邊：米黃色清潔工具間門（對照 20261211_104915/104933 左側門板＋黑色頂桿）
    const utilGroup = new THREE.Group();
    utilGroup.userData.noCollide = true;
    group.add(utilGroup);
    addBox(utilGroup, 1.18, 1.82, 0.05, -2.92, 0.14 + 0.91, -0.78, assets.stallYellowDoor, false, true);
    addBox(utilGroup, 1.24, 0.045, 0.05, -2.92, 1.98, -0.78, assets.blackRail, false, false);
    [-3.46, -2.38].forEach((ux) => {
      addBox(utilGroup, 0.045, 0.14, 0.045, ux, 0.07, -0.78, assets.blackRail, false, false);
    });
    // 入口左內側米白磁磚短牆柱＋紅色標語牌（與實景一致）
    addBox(group, 0.34, H, 0.18, -2.18, H / 2, -0.88, assets.innerTileMat, false, true);
    addBox(utilGroup, 0.02, 0.28, 0.2, -2.36, 1.38, -0.88, assets.redNotice, false, false);

    // (b) 4 座白色陶瓷壁掛小便斗＋米黃色弧形隔板（Local X ∈ [-1.85, +1.55]）
    const leftWallZ = -halfZ + 0.14; // -1.61
    [-1.42, -0.52, 0.38, 1.26].forEach((ux, idx) => {
      // 白色壁掛小便斗背板與弧形斗盆
      addBox(group, 0.32, 0.56, 0.11, ux, curbH + 0.82, leftWallZ + 0.07, assets.ceramicWhite, false, true);
      const uBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.105, 0.25, 12), assets.ceramicWhite);
      uBowl.position.set(ux, curbH + 0.68, leftWallZ + 0.17);
      group.add(uBowl);
      const uInner = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.085, 0.04, 10), assets.ceramicInner);
      uInner.position.set(ux, curbH + 0.80, leftWallZ + 0.16);
      group.add(uInner);
      // 鍍鉻進水管與按壓沖水閥
      addBox(group, 0.028, 0.24, 0.028, ux, curbH + 1.2, leftWallZ + 0.08, assets.chrome, false, false);
      addBox(group, 0.065, 0.065, 0.055, ux, curbH + 1.28, leftWallZ + 0.1, assets.chrome, false, false);

      // 小便斗間實景風格「米黃色加高隔板」（帶圓弧感斜收造型）
      if (idx < 3) {
        const divX = ux + 0.45;
        addBox(group, 0.042, 0.95, 0.42, divX, curbH + 0.96, leftWallZ + 0.22, assets.urinalDividerYellow, false, true);
      }
    });

    // 小便斗區末端米黃色高隔板（將小便斗區與盡頭無障礙洗手區分隔，對照 104933.jpg 左遠端黃板）
    addBox(group, 0.055, 1.82, 1.12, 1.72, curbH + 0.12 + 0.91, -halfZ + 0.68, assets.stallYellow, false, true);

    // -------------------------------------------------------------------------
    // 5. ★ 室內右側（Local Z = +1.75 靠樓梯隔牆）：實景整排 4 間米黃色塑鋼廁所隔間！
    //    每間皆配：米黃側隔板＋黑色頂部固定橫桿＋獨立米黃門板（noCollide）＋白色馬桶
    // -------------------------------------------------------------------------
    const stallStartX = -2.75;
    const stallW = 1.30;
    const stallD = 1.12;
    const stallBackZ = halfZ - 0.12; // +1.63
    const stallFrontZ = stallBackZ - stallD; // +0.51（與左側小便斗 Z=-0.65 間留足 1.16m 寬闊走道！）

    // 5 片米黃色側隔板＋黑色底部支撐腳座＋頂部連續黑色固定圓管橫桿
    for (let i = 0; i <= 4; i++) {
      const divX = stallStartX + i * stallW;
      addBox(group, 0.055, 1.82, stallD, divX, curbH + 0.14 + 0.91, stallBackZ - stallD / 2, assets.stallYellow, false, true);
      addBox(group, 0.045, 0.14, 0.045, divX, curbH + 0.07, stallFrontZ + 0.05, assets.blackRail, false, false);
    }
    const railGroup = new THREE.Group();
    railGroup.userData.noCollide = true;
    group.add(railGroup);
    addBox(railGroup, stallW * 4 + 0.08, 0.045, 0.05, stallStartX + stallW * 2, curbH + 1.98, stallFrontZ, assets.blackRail, false, false);
    // 橫跨盡頭走道上方的黑色頂部連接橫桿（對照 20261211_104933.jpg 盡頭門框橫桿）
    addBox(railGroup, 0.05, 0.05, depthZ - 0.3, 1.72, curbH + 1.98, 0, assets.blackRail, false, false);

    // 建立 4 間完整廁所隔間（第 1、3 間微開約 30° 方便檢視白色馬桶；第 2、4 間關閉呈現真實感）
    const rightStalls = [
      { openRad: 0.54, badge: assets.badge1 },
      { openRad: 0.03, badge: assets.badge2 },
      { openRad: 0.46, badge: assets.badge3 },
      { openRad: 0.02, badge: assets.badge4 }
    ];
    rightStalls.forEach((cfg, idx) => {
      const scx = stallStartX + (idx + 0.5) * stallW;
      buildRightStall(group, scx, curbH, stallBackZ, stallW, stallD, cfg.openRad, cfg.badge, assets);
    });

    // -------------------------------------------------------------------------
    // 6. ★ 盡頭無障礙友善空間（Local X ∈ [+1.80, +3.62]）：完全還原 20261211_104933.jpg 盡頭視景！
    //    正中央白色壁掛洗手盆＋鏡子＋上方透光大窗＋不鏽鋼扶手＋左側無障礙馬桶！
    // -------------------------------------------------------------------------
    const farWallX = halfX - 0.14; // +3.61
    // 中央壁掛式白色陶瓷小洗手盆（對照 104933.jpg 盡頭正中央）
    const farBasin = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.14, 0.22, 16), assets.ceramicWhite);
    farBasin.position.set(farWallX - 0.22, 0.76, -0.05);
    farBasin.scale.set(0.95, 1, 1.2);
    group.add(farBasin);
    const farBasinInner = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.13, 0.03, 14), assets.ceramicInner);
    farBasinInner.position.set(farWallX - 0.22, 0.87, -0.05);
    farBasinInner.scale.set(0.95, 1, 1.2);
    group.add(farBasinInner);
    // 排水柱與鍍鉻水龍頭
    const farPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.62, 10), assets.chrome);
    farPipe.position.set(farWallX - 0.18, 0.36, -0.05);
    group.add(farPipe);
    addBox(group, 0.13, 0.035, 0.035, farWallX - 0.1, 0.96, -0.05, assets.chrome, false, false);
    // 盡頭壁掛鏡子（位於高窗下方）
    addBox(group, 0.03, 0.62, 0.72, farWallX - 0.03, 1.46, -0.05, assets.chrome, false, false);
    addBox(group, 0.02, 0.56, 0.66, farWallX - 0.048, 1.46, -0.05, assets.mirrorGlass, false, false);
    // 盡頭左側不鏽鋼安全扶手與無障礙坐式馬桶
    addBox(group, 0.04, 0.04, 0.56, farWallX - 0.08, 0.86, -0.78, assets.chrome, false, false);
    addBox(group, 0.04, 0.04, 0.56, farWallX - 0.08, 0.86, 0.68, assets.chrome, false, false);
    buildToiletFixture(group, 2.75, 0.02, -halfZ + 0.16, 1, assets, true);

    return group;
  };
})();
