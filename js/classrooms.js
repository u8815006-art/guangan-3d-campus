/**
 * 廣安國小 3D 虛擬校園 — 各教室差異化內裝、專屬黑板看板與走廊木製班牌模組
 *
 * 整合介面：
 *   window.CampusApp.buildRoomInterior(parent, roomSpec, mats)
 *
 * 支援 18 種教室類型：
 *   pe(體育器材室), principal(校長室), office(辦公室), duty(值夜室),
 *   health(保健室), kinder(非營利幼兒園), meeting(會議室), library(圖書室),
 *   science(自然教室), class(一般班級一甲~六甲), aids(教具室), av(視聽教室),
 *   afterschool(課照教室), computer(電腦教室), archive(檔案室),
 *   english(英語教室), music(音樂教室), art(美勞教室)
 */
window.CampusApp = window.CampusApp || {};

(function () {
  'use strict';

  // 快取共用材質與動態貼圖，降低 GPU 記憶體負擔
  let sharedMats = null;
  const boardMatCache = {};
  const plaqueMatCache = {};
  const artCanvasCache = [];

  // ---------------------------------------------------------------------------
  // 輔助工具：建立 CanvasTexture（相容不同版本 Three.js 的 sRGB 編碼設定）
  // ---------------------------------------------------------------------------
  function createCanvasTexture(w, h, drawFn) {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    drawFn(ctx, w, h);
    const tex = new THREE.CanvasTexture(canvas);
    if (typeof THREE.sRGBEncoding !== 'undefined') {
      tex.encoding = THREE.sRGBEncoding;
    } else if (typeof THREE.SRGBColorSpace !== 'undefined') {
      tex.colorSpace = THREE.SRGBColorSpace;
    }
    tex.anisotropy = 8;
    tex.needsUpdate = true;
    return tex;
  }

  // ---------------------------------------------------------------------------
  // 室內家具共用材質庫（惰性初始化）
  // ---------------------------------------------------------------------------
  function getSharedMats(extMats) {
    if (sharedMats) return sharedMats;
    const m = extMats || {};
    sharedMats = {
      woodLight: new THREE.MeshStandardMaterial({ color: 0xd4aa72, roughness: 0.68 }),
      woodWarm: m.woodDesk || new THREE.MeshStandardMaterial({ color: 0xc4955e, roughness: 0.7 }),
      woodDark: new THREE.MeshStandardMaterial({ color: 0x5c3b24, roughness: 0.6 }),
      woodWalnut: new THREE.MeshStandardMaterial({ color: 0x4a2c1a, roughness: 0.52 }),
      woodFrame: new THREE.MeshStandardMaterial({ color: 0x8b5d34, roughness: 0.65 }),
      plaqueWood: new THREE.MeshStandardMaterial({ color: 0x7b4c28, roughness: 0.62 }),
      labTop: m.labTable || new THREE.MeshStandardMaterial({ color: 0x262f36, roughness: 0.48 }),
      metalDark: m.darkMetal || new THREE.MeshStandardMaterial({ color: 0x3b444d, roughness: 0.42, metalness: 0.58 }),
      metalLight: new THREE.MeshStandardMaterial({ color: 0xbac4ce, roughness: 0.32, metalness: 0.65 }),
      metalChrome: new THREE.MeshStandardMaterial({ color: 0xdde5ec, roughness: 0.2, metalness: 0.85 }),
      steelCabinet: new THREE.MeshStandardMaterial({ color: 0x9aa4ad, roughness: 0.52, metalness: 0.35 }),
      steelCabinetDark: new THREE.MeshStandardMaterial({ color: 0x6f7a84, roughness: 0.55, metalness: 0.38 }),
      whiteMatte: new THREE.MeshStandardMaterial({ color: 0xf4f5f7, roughness: 0.75 }),
      creamPaper: new THREE.MeshStandardMaterial({ color: 0xfaf6ea, roughness: 0.85 }),
      screenBezel: new THREE.MeshStandardMaterial({ color: 0x1d2329, roughness: 0.45 }),
      screenGlow: new THREE.MeshStandardMaterial({
        color: 0x2a6f97,
        emissive: 0x184e77,
        emissiveIntensity: 0.55,
        roughness: 0.25
      }),
      screenCctv: new THREE.MeshStandardMaterial({
        color: 0x203a43,
        emissive: 0x1e4d40,
        emissiveIntensity: 0.45,
        roughness: 0.3
      }),
      pianoBlack: new THREE.MeshStandardMaterial({ color: 0x121519, roughness: 0.16, metalness: 0.28 }),
      pianoWhite: new THREE.MeshStandardMaterial({ color: 0xfafafa, roughness: 0.3 }),
      chairBlue: new THREE.MeshStandardMaterial({ color: 0x3d74a8, roughness: 0.72 }),
      chairRed: new THREE.MeshStandardMaterial({ color: 0x9e2a2b, roughness: 0.78 }),
      chairGreen: new THREE.MeshStandardMaterial({ color: 0x4f8a5b, roughness: 0.72 }),
      chairOrange: new THREE.MeshStandardMaterial({ color: 0xd97d3a, roughness: 0.72 }),
      chairLeather: new THREE.MeshStandardMaterial({ color: 0x2c2420, roughness: 0.48 }),
      sofaFabric: new THREE.MeshStandardMaterial({ color: 0x364f6b, roughness: 0.82 }),
      curtainBlue: new THREE.MeshStandardMaterial({ color: 0xaed9e0, roughness: 0.85 }),
      bedSheetBlue: new THREE.MeshStandardMaterial({ color: 0xcfe8f7, roughness: 0.85 }),
      bedBlanketPink: new THREE.MeshStandardMaterial({ color: 0xf2b5c4, roughness: 0.88 }),
      bedBlanketNavy: new THREE.MeshStandardMaterial({ color: 0x355070, roughness: 0.88 }),
      redCross: new THREE.MeshStandardMaterial({ color: 0xd62828, roughness: 0.5 }),
      glassShelf: new THREE.MeshStandardMaterial({
        color: 0xcbe8f6,
        roughness: 0.18,
        metalness: 0.1,
        transparent: true,
        opacity: 0.42
      }),
      potGreen: new THREE.MeshStandardMaterial({ color: 0x3f8f4e, roughness: 0.75 }),
      terracotta: new THREE.MeshStandardMaterial({ color: 0xb55d3c, roughness: 0.78 }),
      goldTrophy: new THREE.MeshStandardMaterial({ color: 0xe6b84c, roughness: 0.3, metalness: 0.75 }),
      stageCurtain: new THREE.MeshStandardMaterial({ color: 0x7a1f24, roughness: 0.85 }),
      carpetWarm: new THREE.MeshStandardMaterial({ color: 0x9c4a3b, roughness: 0.92 }),
      matBlue: new THREE.MeshStandardMaterial({ color: 0x3a86ff, roughness: 0.82 }),
      ballBasket: new THREE.MeshStandardMaterial({ color: 0xe06d20, roughness: 0.65 }),
      ballSoccer: new THREE.MeshStandardMaterial({ color: 0xf0f2f5, roughness: 0.55 }),
      ballVolley: new THREE.MeshStandardMaterial({ color: 0xf4d35e, roughness: 0.6 }),
      coneOrange: new THREE.MeshStandardMaterial({ color: 0xf77f00, roughness: 0.55 }),
      books: [
        new THREE.MeshStandardMaterial({ color: 0xd94f4f, roughness: 0.75 }),
        new THREE.MeshStandardMaterial({ color: 0x3b82c4, roughness: 0.75 }),
        new THREE.MeshStandardMaterial({ color: 0xe9b44c, roughness: 0.75 }),
        new THREE.MeshStandardMaterial({ color: 0x52a367, roughness: 0.75 }),
        new THREE.MeshStandardMaterial({ color: 0x9b6bcc, roughness: 0.75 }),
        new THREE.MeshStandardMaterial({ color: 0xe67e3e, roughness: 0.75 }),
        new THREE.MeshStandardMaterial({ color: 0x38a3a5, roughness: 0.75 })
      ],
      kinderColors: [
        new THREE.MeshStandardMaterial({ color: 0xffca3a, roughness: 0.72 }),
        new THREE.MeshStandardMaterial({ color: 0x8ac926, roughness: 0.72 }),
        new THREE.MeshStandardMaterial({ color: 0x4ea8de, roughness: 0.72 }),
        new THREE.MeshStandardMaterial({ color: 0xff7b89, roughness: 0.72 }),
        new THREE.MeshStandardMaterial({ color: 0xffa45b, roughness: 0.72 }),
        new THREE.MeshStandardMaterial({ color: 0xb185db, roughness: 0.72 })
      ]
    };
    return sharedMats;
  }

  // ---------------------------------------------------------------------------
  // 幾何建構小工具
  // ---------------------------------------------------------------------------
  function addBox(parent, w, h, d, x, y, z, mat, cast, receive) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = !!cast;
    mesh.receiveShadow = receive !== false;
    parent.add(mesh);
    return mesh;
  }

  function addCyl(parent, rt, rb, h, segs, x, y, z, mat, cast) {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, segs), mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = !!cast;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  function addSphere(parent, r, x, y, z, mat) {
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = false;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  function markNoCollide(obj) {
    if (obj) {
      obj.userData = obj.userData || {};
      obj.userData.noCollide = true;
    }
    return obj;
  }

  // ---------------------------------------------------------------------------
  // 1. 走廊木製班牌／室名牌（格式化名稱 + 雙面懸掛木牌 + 門楣平貼牌）
  // ---------------------------------------------------------------------------
  function formatPlaqueTitle(roomSpec) {
    const raw = (roomSpec.name || '教室').trim();
    const shortMap = {
      '一甲': '一年甲班',
      '二甲': '二年甲班',
      '三甲': '三年甲班',
      '四甲': '四年甲班',
      '五甲': '五年甲班',
      '六甲': '六年甲班'
    };
    if (shortMap[raw]) return shortMap[raw];
    return raw;
  }

  function getPlaqueMaterial(title, floorNum) {
    const key = title + '|' + (floorNum || '');
    if (plaqueMatCache[key]) return plaqueMatCache[key];

    const tex = createCanvasTexture(512, 224, (ctx, w, h) => {
      // 暖色原木檜木底色與漸層
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, '#deb47a');
      grad.addColorStop(0.5, '#d2a162');
      grad.addColorStop(1, '#c48f4f');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // 細緻木紋線條
      ctx.strokeStyle = 'rgba(115, 68, 28, 0.14)';
      ctx.lineWidth = 2;
      for (let y = 10; y < h; y += 11) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.bezierCurveTo(w * 0.3, y + (y % 22 === 0 ? 4 : -4), w * 0.7, y - 3, w, y + 2);
        ctx.stroke();
      }

      // 外框深胡桃木雕邊與內嵌細金線
      ctx.strokeStyle = '#5a3216';
      ctx.lineWidth = 14;
      ctx.strokeRect(7, 7, w - 14, h - 14);
      ctx.strokeStyle = '#8d5628';
      ctx.lineWidth = 3;
      ctx.strokeRect(20, 20, w - 40, h - 40);

      // 四角小飾釘
      ctx.fillStyle = '#5a3216';
      [[30, 30], [w - 30, 30], [30, h - 30], [w - 30, h - 30]].forEach(([cx, cy]) => {
        ctx.beginPath();
        ctx.arc(cx, cy, 5, 0, Math.PI * 2);
        ctx.fill();
      });

      // 上方小標：廣安國小（附樓層）
      ctx.fillStyle = '#6c3b16';
      ctx.font = 'bold 24px "Microsoft JhengHei", "Noto Sans TC", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const subText = floorNum ? `廣 安 國 小  •  ${floorNum}F` : '廣 安 國 民 小 學';
      ctx.fillText(subText, w / 2, 54);

      // 中央分隔細線
      ctx.strokeStyle = 'rgba(90, 50, 22, 0.45)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(72, 76);
      ctx.lineTo(w - 72, 76);
      ctx.stroke();

      // 主標題：高對比深墨褐雕刻字體（依字數自動微調大小與雙行）
      ctx.fillStyle = '#241207';
      ctx.shadowColor = 'rgba(255, 240, 210, 0.55)';
      ctx.shadowOffsetX = 1;
      ctx.shadowOffsetY = 2;
      ctx.shadowBlur = 1;

      if (title.length <= 4) {
        ctx.font = 'bold 74px "DFKai-SB", "BiauKai", "Microsoft JhengHei", serif';
        ctx.fillText(title, w / 2, 146);
      } else if (title.length <= 6) {
        ctx.font = 'bold 58px "DFKai-SB", "BiauKai", "Microsoft JhengHei", serif';
        ctx.fillText(title, w / 2, 146);
      } else if (title.length <= 8) {
        ctx.font = 'bold 46px "Microsoft JhengHei", "Noto Sans TC", sans-serif';
        ctx.fillText(title, w / 2, 146);
      } else {
        // 如「非營利幼兒園2歲專班」拆成雙行，清晰不擁擠
        const splitIdx = title.indexOf('園') > 0 ? title.indexOf('園') + 1 : Math.ceil(title.length / 2);
        const line1 = title.slice(0, splitIdx);
        const line2 = title.slice(splitIdx);
        ctx.font = 'bold 36px "Microsoft JhengHei", "Noto Sans TC", sans-serif';
        ctx.fillText(line1, w / 2, 122);
        ctx.fillText(line2, w / 2, 168);
      }
      ctx.shadowColor = 'transparent';
    });

    const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.58 });
    plaqueMatCache[key] = mat;
    return mat;
  }

  /**
   * 在教室走廊外牆上方懸掛「雙面垂直木製班牌」＋「門楣平貼室名牌」
   * 使用標準化教室區域座標：走廊牆面位於 lx = doorSign * (W / 2)
   */
  function buildCorridorPlaques(group, roomSpec, W, D, doorSign, S) {
    const title = formatPlaqueTitle(roomSpec);
    const plaqueMat = getPlaqueMaterial(title, roomSpec.floor);

    // 整個班牌群組標記 noCollide，絕不干擾走廊與門洞通行
    const plaqueGroup = markNoCollide(new THREE.Group());
    plaqueGroup.name = 'CorridorPlaques';
    group.add(plaqueGroup);

    const wallOuterX = doorSign * (W / 2 + 0.11);
    const hangZ = D >= 6.5 ? -D * 0.16 : -0.95;

    // 1. 垂直伸出走廊的「雙面懸掛木牌」（走廊兩端走來皆一眼清晰！）
    const barLen = 0.90;
    const barCenterX = wallOuterX + doorSign * (barLen / 2);
    // 牆面固定鐵座與橫向吊桿
    addBox(plaqueGroup, 0.06, 0.24, 0.12, wallOuterX + doorSign * 0.02, 2.94, hangZ, S.metalDark, false, false);
    addBox(plaqueGroup, barLen, 0.045, 0.045, barCenterX, 2.96, hangZ, S.metalDark, false, false);
    // 兩條短吊鏈
    const pCenterX = wallOuterX + doorSign * 0.48;
    addBox(plaqueGroup, 0.022, 0.14, 0.022, pCenterX - 0.24, 2.88, hangZ, S.metalDark, false, false);
    addBox(plaqueGroup, 0.022, 0.14, 0.022, pCenterX + 0.24, 2.88, hangZ, S.metalDark, false, false);

    // 木牌本體（寬 0.78m、高 0.34m、厚 0.052m）
    const pw = 0.78;
    const ph = 0.34;
    const pt = 0.052;
    const py = 2.66;
    addBox(plaqueGroup, pw, ph, pt, pCenterX, py, hangZ, S.plaqueWood, true, false);

    // 正反雙面清晰貼圖面（分別朝 +lz 與 -lz，絕不鏡像）
    const frontFace = new THREE.Mesh(new THREE.PlaneGeometry(pw - 0.02, ph - 0.02), plaqueMat);
    frontFace.position.set(pCenterX, py, hangZ + pt / 2 + 0.003);
    plaqueGroup.add(frontFace);

    const backFace = new THREE.Mesh(new THREE.PlaneGeometry(pw - 0.02, ph - 0.02), plaqueMat);
    backFace.position.set(pCenterX, py, hangZ - pt / 2 - 0.003);
    backFace.rotation.y = Math.PI;
    plaqueGroup.add(backFace);

    // 2. 前門上方牆楣「平貼式木製室名牌」（對齊 1.25m 加寬前門中心，站在門口一目了然）
    const flatZ = D >= 11.5 ? -D / 2 + 1.32 : (D >= 6.5 ? -D / 2 + 1.08 : 0.45);
    const flatW = 0.86;
    const flatH = 0.30;
    const flatT = 0.036;
    const flatX = wallOuterX + doorSign * (flatT / 2 + 0.005);
    const flatY = 3.04;
    addBox(plaqueGroup, flatT, flatH, flatW, flatX, flatY, flatZ, S.plaqueWood, false, false);

    const flatFace = new THREE.Mesh(new THREE.PlaneGeometry(flatW - 0.02, flatH - 0.02), plaqueMat);
    flatFace.position.set(flatX + doorSign * (flatT / 2 + 0.003), flatY, flatZ);
    flatFace.rotation.y = doorSign < 0 ? -Math.PI / 2 : Math.PI / 2;
    plaqueGroup.add(flatFace);
  }

  // ---------------------------------------------------------------------------
  // 2. 各教室專屬黑板／白板／投影布幕動態 Canvas 貼圖產生器
  // ---------------------------------------------------------------------------
  function getClassBoardSpec(name) {
    const n = (name || '').trim();
    if (n.includes('一')) {
      return {
        title: '一年甲班  班級園地',
        subject: '國語課：ㄅㄆㄇ快樂學與朗讀練習',
        lines: ['1. 認識聲母與韻母拼讀', '2. 每日故事繪本分享 15 分鐘', '3. 課間喝水洗手不奔跑'],
        duty: '值日生：01號・02號',
        schedule: ['國語', '數學', '生活', '閱讀']
      };
    }
    if (n.includes('二')) {
      return {
        title: '二年甲班  班級園地',
        subject: '數學課：九九乘法與生活應用',
        lines: ['1. 熟練 2~9 乘法心算口訣', '2. 認識時鐘與經過的時間', '3. 完成聯絡簿與閱讀存摺'],
        duty: '值日生：03號・04號',
        schedule: ['數學', '國語', '美勞', '體育']
      };
    }
    if (n.includes('三')) {
      return {
        title: '三年甲班  班級園地',
        subject: '社會課：認識萬丹家鄉與廣安社區',
        lines: ['1. 探索萬丹紅豆與在地農業', '2. 繪製校園周邊生活地圖', '3. 攜帶直笛參加音樂合奏'],
        duty: '值日生：05號・06號',
        schedule: ['社會', '國語', '自然', '綜合']
      };
    }
    if (n.includes('四')) {
      return {
        title: '四年甲班  班級園地',
        subject: '國語課：閱讀理解與心得寫作',
        lines: ['1. 找出文章主旨與關鍵段落', '2. 分組討論並口頭發表想法', '3. 整理班級圖書角借閱紀錄'],
        duty: '值日生：07號・08號',
        schedule: ['國語', '數學', '英語', '自然']
      };
    }
    if (n.includes('五')) {
      return {
        title: '五年甲班  班級園地',
        subject: '數學課：分數四則運算與面積計算',
        lines: ['1. 通分與約分的解題步驟', '2. 計算平行四邊形與梯形面積', '3. 午休後獨輪車與舞龍練習'],
        duty: '值日生：09號・10號',
        schedule: ['數學', '國語', '資訊', '體育']
      };
    }
    if (n.includes('六')) {
      return {
        title: '六年甲班  班級園地',
        subject: '綜合活動：畢業專題「廣安我的家」',
        lines: ['1. 整理六年校園回憶與照片', '2. 小組簡報排練與回饋交流', '3. 珍惜同窗情誼・立定新目標'],
        duty: '值日生：11號・12號',
        schedule: ['國語', '數學', '社會', '專題']
      };
    }
    return {
      title: `${formatPlaqueTitle({ name: n })}  班級園地`,
      subject: '本日學習重點與班級公告',
      lines: ['1. 專心聽講、踴躍舉手發問', '2. 合作討論、互相尊重傾聽', '3. 整齊收好課本與文具用品'],
      duty: '值日生：本日輪值同學',
      schedule: ['國語', '數學', '綜合', '體育']
    };
  }

  function getRoomBoardMaterial(roomSpec) {
    const type = roomSpec.type || 'class';
    const name = roomSpec.name || '教室';
    const cacheKey = `${type}|${name}`;
    if (boardMatCache[cacheKey]) return boardMatCache[cacheKey];

    const tex = createCanvasTexture(768, 256, (ctx, w, h) => {
      // 依教室類型繪製專屬黑板／白板／銀幕／看板
      if (type === 'science') {
        // 自然教室：深綠黑板＋科學實驗流程＋燒杯簡圖
        drawChalkboardBase(ctx, w, h, '#1d4232', '#8f6239');
        ctx.fillStyle = '#ffe599';
        ctx.font = 'bold 30px "Microsoft JhengHei", sans-serif';
        ctx.fillText('自然科學探究教室 — 實驗觀察紀錄', 34, 54);
        ctx.strokeStyle = 'rgba(255,255,255,0.35)';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(32, 68); ctx.lineTo(w - 32, 68); ctx.stroke();

        ctx.fillStyle = 'rgba(255,255,255,0.92)';
        ctx.font = 'bold 22px "Microsoft JhengHei", sans-serif';
        ctx.fillText('科學探究四步驟：', 36, 106);
        ctx.font = '20px "Microsoft JhengHei", sans-serif';
        ctx.fillText('① 觀察現象提出問題    ② 設計變因與假設', 36, 142);
        ctx.fillText('③ 動手操作量測紀錄    ④ 分析數據歸納結論', 36, 176);
        ctx.fillStyle = '#9fe8c4';
        ctx.font = '18px "Microsoft JhengHei", sans-serif';
        ctx.fillText('★ 實驗守則：操作玻璃器材與水槽時請保持桌面整潔！', 36, 218);

        // 右側粉筆燒杯與量筒示意圖
        ctx.strokeStyle = '#a8e6ff';
        ctx.lineWidth = 3;
        ctx.strokeRect(585, 105, 56, 86);
        ctx.fillStyle = 'rgba(120, 210, 255, 0.35)';
        ctx.fillRect(588, 145, 50, 44);
        ctx.beginPath();
        ctx.moveTo(676, 100); ctx.lineTo(676, 130); ctx.lineTo(656, 190);
        ctx.lineTo(718, 190); ctx.lineTo(698, 130); ctx.lineTo(698, 100);
        ctx.stroke();
        ctx.fillStyle = 'rgba(255, 200, 110, 0.45)';
        ctx.beginPath();
        ctx.moveTo(664, 168); ctx.lineTo(710, 168); ctx.lineTo(716, 188); ctx.lineTo(658, 188);
        ctx.closePath(); ctx.fill();
      } else if (type === 'english') {
        // 英語教室：深綠黑板＋活潑 English Corner
        drawChalkboardBase(ctx, w, h, '#1e463a', '#9b6b3e');
        ctx.fillStyle = '#ffd166';
        ctx.font = 'bold 34px Arial, "Microsoft JhengHei", sans-serif';
        ctx.fillText('English Corner  —  Welcome to Guangan!', 36, 54);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 23px Arial, sans-serif';
        ctx.fillText('Today\'s Sentence:  "How are you today?"', 36, 102);
        ctx.fillStyle = '#a8e6cf';
        ctx.font = '21px Arial, sans-serif';
        ctx.fillText('"I am happy and ready to learn!"', 240, 134);
        ctx.fillStyle = '#ffadad';
        ctx.font = 'bold 20px Arial, "Microsoft JhengHei", sans-serif';
        ctx.fillText('Vocabulary:  Apple • Rainbow • Music • Science • Friend', 36, 178);
        ctx.fillStyle = '#bde0fe';
        ctx.font = '19px Arial, sans-serif';
        ctx.fillText('A B C D E F G H I J K L M N O P Q R S T U V W X Y Z', 36, 218);
      } else if (type === 'music') {
        // 音樂教室：專業五線譜黑板
        drawChalkboardBase(ctx, w, h, '#1c3e30', '#8d5d32');
        ctx.fillStyle = '#ffe599';
        ctx.font = 'bold 26px "Microsoft JhengHei", sans-serif';
        ctx.fillText('音樂教室 — 視唱練耳與直笛合奏', 34, 46);
        ctx.fillStyle = '#d7f3e3';
        ctx.font = '20px "Microsoft JhengHei", sans-serif';
        ctx.fillText('4/4 拍  中板 Moderato', 530, 46);

        // 兩組清晰五線譜
        [78, 162].forEach((topY, idx) => {
          ctx.strokeStyle = 'rgba(255,255,255,0.75)';
          ctx.lineWidth = 2;
          for (let i = 0; i < 5; i++) {
            const y = topY + i * 13;
            ctx.beginPath(); ctx.moveTo(42, y); ctx.lineTo(w - 42, y); ctx.stroke();
          }
          // 小節線
          [42, 230, 415, 595, w - 42].forEach((bx) => {
            ctx.beginPath(); ctx.moveTo(bx, topY); ctx.lineTo(bx, topY + 52); ctx.stroke();
          });
          // 高音譜號與音符
          ctx.fillStyle = '#ffe599';
          ctx.font = 'bold 54px Georgia, serif';
          ctx.fillText('𝄞', 50, topY + 46);
          const noteXs = [120, 165, 200, 270, 320, 365, 455, 505, 550, 640, 685];
          const noteOffsets = idx === 0 ? [39, 32, 26, 20, 26, 32, 39, 26, 20, 13, 26] : [26, 20, 13, 20, 26, 32, 26, 39, 32, 26, 39];
          noteXs.forEach((nx, ni) => {
            const ny = topY + noteOffsets[ni];
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.ellipse(nx, ny, 7, 5, -0.3, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            ctx.moveTo(nx + 6, ny);
            ctx.lineTo(nx + 6, ny - 30);
            ctx.stroke();
          });
        });
      } else if (type === 'art') {
        // 美勞教室：色彩美學看板＋色相環
        drawWhiteboardBase(ctx, w, h, '#fdfaf3', '#c97b3e');
        ctx.fillStyle = '#8f3a1e';
        ctx.font = 'bold 30px "Microsoft JhengHei", sans-serif';
        ctx.fillText('美勞創作教室 — 色彩魔法與生活美學', 36, 52);
        ctx.fillStyle = '#364958';
        ctx.font = 'bold 21px "Microsoft JhengHei", sans-serif';
        ctx.fillText('本單元主題：彩繪廣安校園風景', 36, 102);
        ctx.font = '19px "Microsoft JhengHei", sans-serif';
        ctx.fillText('• 三原色混色練習：紅 ＋ 黃 ＝ 橙 / 藍 ＋ 黃 ＝ 綠', 36, 140);
        ctx.fillText('• 構圖重點：近景清楚、遠景柔和，留出天空層次', 36, 174);
        ctx.fillStyle = '#2a7b6f';
        ctx.fillText('★ 作品完成請放至後方晾乾架，畫筆清洗歸位！', 36, 214);

        // 右側色相環
        const wheelColors = ['#e63946', '#f77f00', '#fcbf49', '#6ab04c', '#00a8e8', '#3f37c9', '#9b5de5', '#f15bb5'];
        const cx = 645, cy = 140, rad = 64;
        wheelColors.forEach((col, i) => {
          const a0 = (i / wheelColors.length) * Math.PI * 2;
          const a1 = ((i + 1) / wheelColors.length) * Math.PI * 2;
          ctx.fillStyle = col;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.arc(cx, cy, rad, a0, a1);
          ctx.closePath();
          ctx.fill();
        });
        ctx.fillStyle = '#fdfaf3';
        ctx.beginPath(); ctx.arc(cx, cy, 22, 0, Math.PI * 2); ctx.fill();
      } else if (type === 'computer') {
        // 電腦教室：科技感白板＋Scratch 積木示意
        drawWhiteboardBase(ctx, w, h, '#f4f8fc', '#2b5d8f');
        ctx.fillStyle = '#15436e';
        ctx.font = 'bold 30px "Microsoft JhengHei", sans-serif';
        ctx.fillText('資訊科技電腦教室 — 程式邏輯與數位素養', 34, 52);
        ctx.fillStyle = '#2d3a45';
        ctx.font = '20px "Microsoft JhengHei", sans-serif';
        ctx.fillText('1. 正確坐姿與中英文盲打鍵盤指法練習', 34, 100);
        ctx.fillText('2. Scratch 互動遊戲設計：事件 → 迴圈 → 條件判斷', 34, 136);
        ctx.fillText('3. 網路安全守則：不點不明連結、保護個人密碼', 34, 172);
        ctx.fillStyle = '#c0392b';
        ctx.font = 'bold 19px "Microsoft JhengHei", sans-serif';
        ctx.fillText('★ 提醒：請勿攜帶飲料入內，下課確實關機並排好座椅', 34, 214);

        // 右側彩色程式積木示意
        const blocks = [
          { y: 84, col: '#f5b700', txt: '當 ⚑ 被點擊' },
          { y: 122, col: '#4c97ff', txt: '重複 10 次' },
          { y: 160, col: '#59c059', txt: '移動 15 點' },
          { y: 198, col: '#9966ff', txt: '說出 你好廣安！' }
        ];
        blocks.forEach((b) => {
          ctx.fillStyle = b.col;
          ctx.fillRect(548, b.y, 186, 30);
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 16px "Microsoft JhengHei", sans-serif';
          ctx.fillText(b.txt, 560, b.y + 21);
        });
      } else if (type === 'av') {
        // 視聽教室：劇院級寬幅白色投影布幕
        ctx.fillStyle = '#1f252b';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#f8fbff';
        ctx.fillRect(14, 14, w - 28, h - 28);
        const bgGrad = ctx.createLinearGradient(14, 14, w - 14, h - 14);
        bgGrad.addColorStop(0, '#eaf4ff');
        bgGrad.addColorStop(1, '#d8e8fa');
        ctx.fillStyle = bgGrad;
        ctx.fillRect(18, 18, w - 36, h - 36);

        ctx.fillStyle = '#10375c';
        ctx.font = 'bold 38px "Microsoft JhengHei", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('屏東縣萬丹鄉 廣安國民小學 視聽教室', w / 2, 86);
        ctx.fillStyle = '#2d6a9f';
        ctx.font = 'bold 24px "Microsoft JhengHei", sans-serif';
        ctx.fillText('多元展演 • 專題講座 • 影音教學中心', w / 2, 134);
        ctx.strokeStyle = '#f39c12';
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(190, 158); ctx.lineTo(w - 190, 158); ctx.stroke();
        ctx.fillStyle = '#4a6075';
        ctx.font = '20px "Microsoft JhengHei", sans-serif';
        ctx.fillText('歡迎各位師長與貴賓蒞臨指導', w / 2, 200);
        ctx.textAlign = 'left';
      } else if (type === 'meeting') {
        // 會議室：電動簡報投影幕
        drawWhiteboardBase(ctx, w, h, '#f6f9fd', '#34495e');
        ctx.fillStyle = '#1b3a5c';
        ctx.font = 'bold 30px "Microsoft JhengHei", sans-serif';
        ctx.fillText('廣安國小 校務會議簡報', 40, 56);
        ctx.fillStyle = '#3b5166';
        ctx.font = '21px "Microsoft JhengHei", sans-serif';
        ctx.fillText('• 議程一：115 學年度特色課程與閱讀推廣計畫', 40, 106);
        ctx.fillText('• 議程二：獨輪車・舞龍社團成果發表規劃', 40, 144);
        ctx.fillText('• 議程三：校園綠美化與安全環境檢視', 40, 182);
        // 簡易長條圖
        const bars = [
          { x: 560, h: 65, c: '#3b82c4' },
          { x: 602, h: 95, c: '#52a367' },
          { x: 644, h: 118, c: '#f39c12' },
          { x: 686, h: 82, c: '#e05a47' }
        ];
        bars.forEach((b) => {
          ctx.fillStyle = b.c;
          ctx.fillRect(b.x, 210 - b.h, 28, b.h);
        });
        ctx.strokeStyle = '#7f8c8d';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(548, 210); ctx.lineTo(728, 210); ctx.stroke();
      } else if (type === 'library') {
        // 圖書室：閱讀推廣木框看板
        drawWhiteboardBase(ctx, w, h, '#fdf7eb', '#8c5a2b');
        ctx.fillStyle = '#6e3f19';
        ctx.font = 'bold 32px "Microsoft JhengHei", sans-serif';
        ctx.fillText('廣安書香園 — 圖書室閱讀推薦', 38, 54);
        ctx.fillStyle = '#3a4a3d';
        ctx.font = 'bold 21px "Microsoft JhengHei", sans-serif';
        ctx.fillText('本月主題書展：探索自然與家鄉故事', 38, 102);
        ctx.font = '20px "Microsoft JhengHei", sans-serif';
        ctx.fillText('• 輕聲細語，享受專注閱讀時光', 38, 142);
        ctx.fillText('• 愛護每一本書，閱畢請依分類歸回書架', 38, 178);
        ctx.fillStyle = '#2d7a4f';
        ctx.fillText('★ 開放借閱時間：每日下課與午休時段', 38, 216);
        // 彩繪書本堆疊圖示
        const bookCols = ['#d94f4f', '#3b82c4', '#e9b44c', '#52a367'];
        bookCols.forEach((c, idx) => {
          ctx.fillStyle = c;
          ctx.fillRect(575 + idx * 10, 176 - idx * 24, 125, 22);
        });
      } else if (type === 'health') {
        // 保健室：衛教資訊＋標準視力檢查表
        drawWhiteboardBase(ctx, w, h, '#f5fbf8', '#2a9d8f');
        ctx.fillStyle = '#d62828';
        ctx.fillRect(36, 30, 34, 12);
        ctx.fillRect(47, 19, 12, 34);
        ctx.fillStyle = '#1d5c55';
        ctx.font = 'bold 30px "Microsoft JhengHei", sans-serif';
        ctx.fillText('健康中心・保健室', 84, 48);
        ctx.fillStyle = '#2b3a42';
        ctx.font = '20px "Microsoft JhengHei", sans-serif';
        ctx.fillText('• 視力保健：用眼 30 分鐘休息 10 分鐘', 36, 98);
        ctx.fillText('• 口腔衛生：餐後潔牙、定期檢查', 36, 134);
        ctx.fillText('• 傷口處理：沖洗、消毒、包紮休息', 36, 170);
        ctx.fillStyle = '#2a9d8f';
        ctx.fillText('★ 身體不適請先告知老師並至保健室量測體溫', 36, 210);

        // 右側視力檢查表白板
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(546, 24, 192, 208);
        ctx.strokeStyle = '#90b4ae';
        ctx.lineWidth = 3;
        ctx.strokeRect(546, 24, 192, 208);
        ctx.fillStyle = '#111111';
        ctx.textAlign = 'center';
        ctx.font = 'bold 14px "Microsoft JhengHei", sans-serif';
        ctx.fillText('視力檢查表', 642, 44);
        const eRows = [
          { y: 80, sz: 38, txt: 'E' },
          { y: 112, sz: 28, txt: '山  ヨ' },
          { y: 140, sz: 22, txt: 'E  m  ヨ' },
          { y: 164, sz: 17, txt: 'ヨ  E  山  m' },
          { y: 186, sz: 14, txt: 'E  ヨ  m  E  山' },
          { y: 206, sz: 11, txt: '山  E  ヨ  m  E  ヨ' }
        ];
        eRows.forEach((row) => {
          ctx.font = `bold ${row.sz}px Arial, sans-serif`;
          ctx.fillText(row.txt, 642, row.y);
        });
        ctx.textAlign = 'left';
      } else if (type === 'kinder') {
        // 幼兒園：彩虹童趣歡迎板
        drawWhiteboardBase(ctx, w, h, '#fffbf0', '#f4a261');
        // 頂部彩虹弧線
        const rb = ['#ff595e', '#ffca3a', '#8ac926', '#1982c4', '#6a4c93'];
        rb.forEach((c, i) => {
          ctx.strokeStyle = c;
          ctx.lineWidth = 7;
          ctx.beginPath();
          ctx.arc(635, 220, 110 - i * 11, Math.PI, Math.PI * 1.92);
          ctx.stroke();
        });
        ctx.fillStyle = '#e76f51';
        ctx.font = 'bold 30px "Microsoft JhengHei", sans-serif';
        ctx.fillText(`${name} — 快樂成長小天地`, 36, 56);
        ctx.fillStyle = '#2a9d8f';
        ctx.font = 'bold 22px "Microsoft JhengHei", sans-serif';
        ctx.fillText('☀ 今日小寶貝活動：繪本唱跳・彩色積木・戶外散步', 36, 108);
        ctx.fillStyle = '#5c4d3c';
        ctx.font = '20px "Microsoft JhengHei", sans-serif';
        ctx.fillText('• 進教室先洗手、打招呼說早安！', 36, 152);
        ctx.fillText('• 玩具一起分享，玩完排隊收進彩色櫃子喔！', 36, 190);
      } else if (type === 'principal') {
        // 校長室：書法掛匾「春風化雨・有教無類」
        ctx.fillStyle = '#3b2114';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = '#d4af37';
        ctx.lineWidth = 8;
        ctx.strokeRect(12, 12, w - 24, h - 24);
        ctx.fillStyle = '#f8f2e2';
        ctx.fillRect(26, 26, w - 52, h - 52);
        ctx.fillStyle = '#1f1916';
        ctx.font = 'bold 64px "DFKai-SB", "BiauKai", "Microsoft JhengHei", serif';
        ctx.textAlign = 'center';
        ctx.fillText('春 風 化 雨   有 教 無 類', w / 2, 128);
        ctx.fillStyle = '#8b261d';
        ctx.font = 'bold 24px "DFKai-SB", "Microsoft JhengHei", serif';
        ctx.fillText('屏東縣萬丹鄉廣安國民小學  校長室', w / 2, 192);
        // 紅印章
        ctx.fillStyle = '#b91c1c';
        ctx.fillRect(666, 162, 34, 34);
        ctx.fillStyle = '#f8f2e2';
        ctx.font = 'bold 16px serif';
        ctx.fillText('廣安', 683, 185);
        ctx.textAlign = 'left';
      } else if (type === 'office') {
        // 辦公室：校務行政行事曆白板
        drawWhiteboardBase(ctx, w, h, '#f8fafc', '#5b6c7d');
        ctx.fillStyle = '#1d3557';
        ctx.font = 'bold 28px "Microsoft JhengHei", sans-serif';
        ctx.fillText('廣安國小聯合辦公室 — 本週校務行事曆', 34, 48);
        // 週一到週五欄位格線
        const days = ['週一', '週二', '週三', '週四', '週五'];
        const notes = ['升旗典禮\n導護交接', '教師晨會\n閱讀推動', '社團活動\n進修研習', '雙語教學\n設備檢修', '環境整潔\n週報彙整'];
        const colW = (w - 68) / 5;
        days.forEach((d, i) => {
          const x = 34 + i * colW;
          ctx.fillStyle = '#e2edf8';
          ctx.fillRect(x + 2, 66, colW - 6, 34);
          ctx.strokeStyle = '#9bb2c9';
          ctx.lineWidth = 2;
          ctx.strokeRect(x + 2, 66, colW - 6, 158);
          ctx.fillStyle = '#1d3557';
          ctx.font = 'bold 19px "Microsoft JhengHei", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(d, x + colW / 2 - 1, 90);
          ctx.fillStyle = '#334155';
          ctx.font = '17px "Microsoft JhengHei", sans-serif';
          const parts = notes[i].split('\n');
          ctx.fillText(parts[0], x + colW / 2 - 1, 138);
          ctx.fillText(parts[1], x + colW / 2 - 1, 174);
        });
        ctx.textAlign = 'left';
      } else if (type === 'duty') {
        // 值夜室：校園安全巡檢看板
        drawWhiteboardBase(ctx, w, h, '#f3f6fa', '#2c3e50');
        ctx.fillStyle = '#1c3554';
        ctx.font = 'bold 30px "Microsoft JhengHei", sans-serif';
        ctx.fillText('廣安國小 值夜室 — 校園安全巡檢表', 34, 54);
        ctx.fillStyle = '#2d3748';
        ctx.font = '21px "Microsoft JhengHei", sans-serif';
        ctx.fillText('• 18:00  全校門窗上鎖與水電電源檢視', 36, 106);
        ctx.fillText('• 21:00  A/B 棟走廊、操場與圍牆巡邏', 36, 146);
        ctx.fillText('• 06:30  開啟校門與晨間交接紀錄', 36, 186);
        ctx.fillStyle = '#c53030';
        ctx.font = 'bold 19px "Microsoft JhengHei", sans-serif';
        ctx.fillText('緊急通報專線：110 / 119 / 校安中心', 36, 222);
      } else if (type === 'pe') {
        // 體育器材室：球類與器材管理看板
        drawWhiteboardBase(ctx, w, h, '#fffaf2', '#e06d20');
        ctx.fillStyle = '#c44900';
        ctx.font = 'bold 30px "Microsoft JhengHei", sans-serif';
        ctx.fillText('體育器材室 — 借用與歸還規範', 36, 54);
        ctx.fillStyle = '#333333';
        ctx.font = '21px "Microsoft JhengHei", sans-serif';
        ctx.fillText('1. 籃球・足球・排球請依球車分類歸位', 36, 106);
        ctx.fillText('2. 跳繩、三角錐、羽球拍借用請先登記班級', 36, 146);
        ctx.fillText('3. 下課前 5 分鐘清點器材數量並關閉電燈', 36, 186);
        // 簡易籃球圖示
        ctx.fillStyle = '#e06d20';
        ctx.beginPath(); ctx.arc(655, 134, 54, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#3b1d0a';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(601, 134); ctx.lineTo(709, 134);
        ctx.moveTo(655, 80); ctx.lineTo(655, 188);
        ctx.stroke();
      } else if (type === 'aids') {
        // 教具室：教具索引白板
        drawWhiteboardBase(ctx, w, h, '#f7fafc', '#3d74a8');
        ctx.fillStyle = '#1e4e79';
        ctx.font = 'bold 30px "Microsoft JhengHei", sans-serif';
        ctx.fillText('教學設備與教具室 — 分類索引表', 36, 54);
        ctx.fillStyle = '#2d3748';
        ctx.font = '21px "Microsoft JhengHei", sans-serif';
        ctx.fillText('A 區：數學幾何立體模型・積木與量具', 36, 106);
        ctx.fillText('B 區：自然科學實驗箱・放大鏡與地球儀', 36, 146);
        ctx.fillText('C 區：社會科台灣地圖・歷史掛圖捲軸', 36, 186);
      } else if (type === 'archive') {
        // 檔案室：公文校史目錄白板
        drawWhiteboardBase(ctx, w, h, '#f4f6f8', '#5c6b78');
        ctx.fillStyle = '#2b3a4a';
        ctx.font = 'bold 30px "Microsoft JhengHei", sans-serif';
        ctx.fillText('廣安國小 檔案室 — 公文與校史典藏目錄', 36, 54);
        ctx.fillStyle = '#37474f';
        ctx.font = '21px "Microsoft JhengHei", sans-serif';
        ctx.fillText('• 第一排：教務學籍名冊與歷屆畢業紀念資料', 36, 106);
        ctx.fillText('• 第二排：總務工程藍晒圖（民國 78 / 85 / 115 年）', 36, 146);
        ctx.fillText('• 第三排：學務校務會議與榮譽紀錄歸檔', 36, 186);
      } else if (type === 'afterschool') {
        // 課照教室：溫馨課後照顧黑板
        drawChalkboardBase(ctx, w, h, '#224938', '#9c6e44');
        ctx.fillStyle = '#ffe599';
        ctx.font = 'bold 30px "Microsoft JhengHei", sans-serif';
        ctx.fillText('課後照顧教室 — 安心學習小天地', 36, 54);
        ctx.fillStyle = '#ffffff';
        ctx.font = '21px "Microsoft JhengHei", sans-serif';
        ctx.fillText('① 拿出聯絡簿，專心完成今日回家作業', 36, 106);
        ctx.fillText('② 給老師檢查訂正，獲得榮譽小貼紙 ★', 36, 146);
        ctx.fillText('③ 自由閱讀故事書或益智桌遊，等家長接回', 36, 186);
      } else {
        // 一般班級教室（一甲~六甲）：各自專屬班級黑板！
        const spec = getClassBoardSpec(name);
        drawChalkboardBase(ctx, w, h, '#204534', '#9c6f44');
        // 左側班級主題區
        ctx.fillStyle = '#ffe599';
        ctx.font = 'bold 30px "Microsoft JhengHei", sans-serif';
        ctx.fillText(spec.title, 34, 52);
        ctx.fillStyle = '#a9e6c7';
        ctx.font = 'bold 21px "Microsoft JhengHei", sans-serif';
        ctx.fillText(spec.subject, 34, 92);
        ctx.fillStyle = 'rgba(255,255,255,0.92)';
        ctx.font = '19px "Microsoft JhengHei", sans-serif';
        spec.lines.forEach((line, idx) => {
          ctx.fillText(line, 34, 130 + idx * 32);
        });

        // 右側隔線＋本日課表與值日生欄
        ctx.strokeStyle = 'rgba(255,255,255,0.4)';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(525, 28); ctx.lineTo(525, h - 28); ctx.stroke();

        ctx.fillStyle = '#ffd166';
        ctx.font = 'bold 20px "Microsoft JhengHei", sans-serif';
        ctx.fillText('今日課表', 548, 52);
        ctx.fillStyle = '#ffffff';
        ctx.font = '18px "Microsoft JhengHei", sans-serif';
        spec.schedule.forEach((subj, i) => {
          ctx.fillText(`第 ${i + 1} 節  ${subj}`, 548, 86 + i * 28);
        });
        ctx.fillStyle = '#ffb4a2';
        ctx.font = 'bold 18px "Microsoft JhengHei", sans-serif';
        ctx.fillText(spec.duty, 548, 212);
      }
    });

    const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.78 });
    boardMatCache[cacheKey] = mat;
    return mat;
  }

  function drawChalkboardBase(ctx, w, h, bg, frame) {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    // 微微粉筆擦拭痕跡質感
    ctx.fillStyle = 'rgba(255,255,255,0.035)';
    ctx.fillRect(24, 24, w - 48, h - 48);
    ctx.strokeStyle = frame;
    ctx.lineWidth = 14;
    ctx.strokeRect(7, 7, w - 14, h - 14);
  }

  function drawWhiteboardBase(ctx, w, h, bg, frame) {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = frame;
    ctx.lineWidth = 12;
    ctx.strokeRect(6, 6, w - 12, h - 12);
  }

  /**
   * 在前牆（lz = -D/2 + 0.16）掛上教室專屬黑板／白板／布幕
   */
  function buildFrontBoard(group, roomSpec, W, D, centerX, S, opts) {
    const o = opts || {};
    const boardW = o.width || Math.min(3.8, W - 2.8);
    const boardH = o.height || 1.28;
    const boardY = o.y || 1.62;
    const boardZ = -D / 2 + 0.16;
    const frameMat = o.frameMat || S.woodFrame;
    const mat = getRoomBoardMaterial(roomSpec);

    // 黑板／白板／銀幕等牆面懸掛件標記 noCollide，避免貼牆移動時被板槽勾住
    const boardGroup = markNoCollide(new THREE.Group());
    boardGroup.name = 'FrontBoard';
    group.add(boardGroup);

    // 立體背框
    addBox(boardGroup, boardW + 0.08, boardH + 0.08, 0.06, centerX, boardY, boardZ, frameMat, false, false);
    // 前方清晰畫面（朝 +lz 面向室內，絕不鏡像）
    const face = new THREE.Mesh(new THREE.PlaneGeometry(boardW, boardH), mat);
    face.position.set(centerX, boardY, boardZ + 0.034);
    boardGroup.add(face);

    // 粉筆槽／白板筆槽（非銀幕時加上）
    if (!o.noTray) {
      addBox(boardGroup, boardW * 0.92, 0.045, 0.10, centerX, boardY - boardH / 2 - 0.03, boardZ + 0.06, frameMat, false, false);
      // 板擦與彩色粉筆小點綴
      addBox(boardGroup, 0.14, 0.04, 0.055, centerX - 0.6, boardY - boardH / 2 + 0.01, boardZ + 0.07, S.metalDark, false, false);
      addBox(boardGroup, 0.09, 0.02, 0.02, centerX - 0.35, boardY - boardH / 2, boardZ + 0.07, S.whiteMatte, false, false);
    }
  }

  // ---------------------------------------------------------------------------
  // 3. 通用家具組件（講台、講桌、標準學生課桌椅、辦公桌、書架、電腦位等）
  // ---------------------------------------------------------------------------
  function buildPodiumAndLectern(group, D, centerX, W, S, doorSign) {
    const podW = Math.min(3.6, W - 3.2);
    const podZ = -D / 2 + 0.72;
    // 木質講台（低矮台階標記 noCollide，讓玩家可直接走上講台）
    markNoCollide(addBox(group, podW, 0.18, 1.05, centerX, 0.09, podZ, S.woodWarm, false, true));
    // 講桌（靠非門側微偏，不影響前門進出）
    const lectX = centerX - doorSign * Math.min(0.95, podW * 0.28);
    addBox(group, 0.78, 0.92, 0.56, lectX, 0.18 + 0.46, podZ + 0.08, S.woodDark, true, true);
    addBox(group, 0.86, 0.05, 0.64, lectX, 0.18 + 0.94, podZ + 0.08, S.woodLight, true, true);
  }

  function buildStudentDeskChair(group, x, z, S, chairMat) {
    const cMat = chairMat || S.woodWarm;
    // 課桌：桌面＋書箱＋四支金屬腳
    addBox(group, 0.68, 0.04, 0.48, x, 0.68, z, S.woodLight, true, true);
    addBox(group, 0.58, 0.12, 0.38, x, 0.59, z, S.woodWarm, false, true);
    [[-0.29, -0.19], [0.29, -0.19], [-0.29, 0.19], [0.29, 0.19]].forEach(([ox, oz]) => {
      addBox(group, 0.035, 0.66, 0.035, x + ox, 0.33, z + oz, S.metalDark, false, false);
    });
    // 學生椅（位於桌子後方 +z，面向 -z 黑板）
    const cz = z + 0.42;
    addBox(group, 0.40, 0.035, 0.38, x, 0.40, cz, cMat, false, true);
    addBox(group, 0.40, 0.30, 0.035, x, 0.64, cz + 0.17, cMat, false, true);
    [[-0.17, -0.16], [0.17, -0.16], [-0.17, 0.16], [0.17, 0.16]].forEach(([ox, oz]) => {
      addBox(group, 0.03, 0.39, 0.03, x + ox, 0.195, cz + oz, S.metalDark, false, false);
    });
  }

  function buildOfficeWorkstation(group, x, z, facingSign, S, chairMat) {
    // facingSign: -1 朝 -z，+1 朝 +z
    addBox(group, 1.38, 0.05, 0.72, x, 0.73, z, S.woodLight, true, true);
    addBox(group, 0.05, 0.71, 0.68, x - 0.65, 0.355, z, S.metalDark, false, true);
    addBox(group, 0.40, 0.68, 0.64, x + 0.46, 0.34, z, S.woodWarm, true, true);
    // 桌面立式液晶螢幕＋鍵盤
    const monZ = z + facingSign * 0.16;
    addBox(group, 0.48, 0.30, 0.03, x - 0.12, 0.98, monZ, S.screenBezel, false, false);
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.43, 0.25), S.screenGlow);
    scr.position.set(x - 0.12, 0.98, monZ - facingSign * 0.017);
    if (facingSign > 0) scr.rotation.y = Math.PI;
    group.add(scr);
    addBox(group, 0.06, 0.12, 0.05, x - 0.12, 0.80, monZ, S.metalDark, false, false);
    addBox(group, 0.18, 0.02, 0.14, x - 0.12, 0.76, monZ, S.metalDark, false, false);
    addBox(group, 0.38, 0.02, 0.14, x - 0.12, 0.76, z - facingSign * 0.14, S.screenBezel, false, false);
    // 辦公椅
    const cz = z - facingSign * 0.52;
    addBox(group, 0.46, 0.06, 0.46, x - 0.10, 0.44, cz, chairMat || S.chairBlue, false, true);
    addBox(group, 0.44, 0.46, 0.06, x - 0.10, 0.69, cz - facingSign * 0.20, chairMat || S.chairBlue, false, true);
    addCyl(group, 0.035, 0.035, 0.40, 8, x - 0.10, 0.22, cz, S.metalDark, false);
    addCyl(group, 0.24, 0.24, 0.04, 10, x - 0.10, 0.04, cz, S.metalDark, false);
  }

  function buildBookshelf(group, x, z, width, height, depth, S, doubleSided, seed) {
    // 側板、頂底板
    addBox(group, 0.05, height, depth, x - width / 2 + 0.025, height / 2, z, S.woodWarm, true, true);
    addBox(group, 0.05, height, depth, x + width / 2 - 0.025, height / 2, z, S.woodWarm, true, true);
    addBox(group, width, 0.05, depth, x, height - 0.025, z, S.woodWarm, true, true);
    addBox(group, width, 0.08, depth, x, 0.04, z, S.woodDark, false, true);
    if (!doubleSided) {
      addBox(group, width, height, 0.03, x, height / 2, z + depth / 2 - 0.015, S.woodDark, false, true);
    } else {
      addBox(group, width - 0.08, height - 0.08, 0.025, x, height / 2, z, S.woodDark, false, false);
    }

    const levels = Math.max(3, Math.floor((height - 0.2) / 0.38));
    for (let lv = 0; lv < levels; lv++) {
      const sy = 0.14 + lv * ((height - 0.22) / levels);
      if (lv > 0) addBox(group, width - 0.08, 0.03, depth - 0.04, x, sy, z, S.woodLight, false, true);

      // 彩色書本群組（節省 mesh 數量但色彩繽紛）
      const segs = Math.max(4, Math.floor((width - 0.16) / 0.26));
      const segW = (width - 0.16) / segs;
      for (let i = 0; i < segs; i++) {
        const bx = x - width / 2 + 0.08 + (i + 0.5) * segW;
        const bh = 0.20 + ((seed * 7 + lv * 5 + i * 3) % 4) * 0.028;
        const bMat = S.books[(seed + lv * 3 + i * 2) % S.books.length];
        if (doubleSided) {
          addBox(group, segW - 0.025, bh, depth * 0.42, bx, sy + 0.015 + bh / 2, z - depth * 0.24, bMat, false, false);
          const bMat2 = S.books[(seed + lv * 2 + i * 5 + 3) % S.books.length];
          addBox(group, segW - 0.025, bh * 0.94, depth * 0.42, bx, sy + 0.015 + bh * 0.47, z + depth * 0.24, bMat2, false, false);
        } else {
          addBox(group, segW - 0.025, bh, depth * 0.72, bx, sy + 0.015 + bh / 2, z - 0.02, bMat, false, false);
        }
      }
    }
  }

  function getArtPaintingMat(idx) {
    if (artCanvasCache[idx]) return artCanvasCache[idx];
    const themes = [
      (ctx, w, h) => {
        // 風景夕陽山海畫
        const g = ctx.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, '#ff9f68'); g.addColorStop(0.55, '#ffd97d'); g.addColorStop(1, '#3a86ff');
        ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#ff595e'; ctx.beginPath(); ctx.arc(w * 0.7, h * 0.35, 28, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#2b9348';
        ctx.beginPath(); ctx.moveTo(0, h); ctx.lineTo(w * 0.35, h * 0.52); ctx.lineTo(w * 0.75, h); ctx.fill();
      },
      (ctx, w, h) => {
        // 彩色花瓶靜物畫
        ctx.fillStyle = '#e9f5db'; ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#b5838d'; ctx.fillRect(0, h * 0.72, w, h * 0.28);
        ctx.fillStyle = '#457b9d'; ctx.fillRect(w * 0.36, h * 0.48, w * 0.28, h * 0.32);
        const fCols = ['#e63946', '#ffb703', '#fb8500', '#9b5de5', '#ff5d8f'];
        fCols.forEach((c, i) => {
          ctx.fillStyle = c;
          ctx.beginPath(); ctx.arc(w * (0.3 + i * 0.1), h * (0.28 + (i % 2) * 0.1), 16, 0, Math.PI * 2); ctx.fill();
        });
      },
      (ctx, w, h) => {
        // 藍天彩虹校園畫
        ctx.fillStyle = '#8ecae6'; ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#70e000'; ctx.fillRect(0, h * 0.68, w, h * 0.32);
        ['#e63946', '#f77f00', '#fcbf49', '#2a9d8f'].forEach((c, i) => {
          ctx.strokeStyle = c; ctx.lineWidth = 8;
          ctx.beginPath(); ctx.arc(w * 0.5, h * 0.72, 75 - i * 9, Math.PI, 0); ctx.stroke();
        });
        ctx.fillStyle = '#bc4749'; ctx.fillRect(w * 0.25, h * 0.45, w * 0.5, h * 0.26);
      },
      (ctx, w, h) => {
        // 抽象幾何色塊畫
        ctx.fillStyle = '#fdf0d5'; ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#003049'; ctx.fillRect(16, 20, 74, 90);
        ctx.fillStyle = '#d62828'; ctx.beginPath(); ctx.arc(135, 78, 42, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#f77f00'; ctx.fillRect(28, 128, 140, 48);
        ctx.fillStyle = '#fcbf49'; ctx.fillRect(102, 16, 70, 52);
      }
    ];
    const tex = createCanvasTexture(192, 192, themes[idx % themes.length]);
    const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.72 });
    artCanvasCache[idx] = mat;
    return mat;
  }

  // ---------------------------------------------------------------------------
  // 4. 18 種教室差異化室內家具配置實作
  // ---------------------------------------------------------------------------

  // (A) 自然教室 science：4張深色實驗桌＋迷你水槽龍頭＋標本展示櫃
  function buildScienceRoom(group, roomSpec, W, D, uxMin, uxMax, uCenterX, doorSign, S) {
    buildFrontBoard(group, roomSpec, W, D, uCenterX, S);
    // 前排教師示範實驗台
    const demoZ = -D / 2 + 1.05;
    addBox(group, 2.3, 0.84, 0.85, uCenterX, 0.42, demoZ, S.labTop, true, true);
    addBox(group, 2.15, 0.78, 0.72, uCenterX, 0.39, demoZ, S.woodWarm, false, true);
    // 示範台上的燒杯與顯微鏡小模型
    addCyl(group, 0.06, 0.06, 0.16, 10, uCenterX - 0.65, 0.92, demoZ, S.glassShelf, false);
    addCyl(group, 0.05, 0.05, 0.11, 10, uCenterX - 0.65, 0.895, demoZ, S.matBlue, false);
    addBox(group, 0.16, 0.26, 0.12, uCenterX + 0.55, 0.97, demoZ, S.metalDark, false, false);

    // 4 張深色科學實驗桌（2排 × 2列）
    const uW = uxMax - uxMin;
    const colSpan = Math.min(2.65, uW * 0.48);
    const tableW = Math.min(1.95, uW * 0.40);
    const zStart = -D / 2 + 2.75;
    const zGap = Math.min(2.45, (D - 4.4) * 0.68);

    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 2; c++) {
        const tx = uCenterX + (c === 0 ? -colSpan / 2 : colSpan / 2);
        const tz = zStart + r * zGap;
        // 深色耐酸鹼桌面＋桌體
        addBox(group, tableW, 0.07, 1.08, tx, 0.78, tz, S.labTop, true, true);
        addBox(group, tableW - 0.14, 0.72, 0.92, tx, 0.36, tz, S.metalDark, true, true);
        // 中央迷你水槽與鵝頸水龍頭
        addBox(group, 0.34, 0.04, 0.32, tx, 0.805, tz, S.metalLight, false, false);
        addBox(group, 0.26, 0.03, 0.24, tx, 0.818, tz, S.screenBezel, false, false);
        addCyl(group, 0.018, 0.022, 0.24, 8, tx, 0.93, tz - 0.14, S.metalChrome, false);
        addBox(group, 0.03, 0.03, 0.14, tx, 1.04, tz - 0.08, S.metalChrome, false, false);
        // 桌上小型燒杯
        addCyl(group, 0.045, 0.045, 0.13, 8, tx - 0.52, 0.88, tz + 0.12, S.books[(r * 2 + c) % S.books.length], false);
        // 每張實驗桌配 4 張圓凳（前後各 2 張）
        [-0.45, 0.45].forEach((ox) => {
          [-0.72, 0.72].forEach((oz) => {
            addCyl(group, 0.17, 0.17, 0.04, 10, tx + ox, 0.48, tz + oz, S.woodLight, false);
            addCyl(group, 0.03, 0.04, 0.46, 8, tx + ox, 0.23, tz + oz, S.metalDark, false);
          });
        });
      }
    }

    // 後牆大型標本與儀器展示櫃
    const cabW = Math.min(4.2, uW - 0.4);
    const cabZ = D / 2 - 0.44;
    addBox(group, cabW, 0.78, 0.52, uCenterX, 0.39, cabZ, S.woodWarm, true, true);
    addBox(group, cabW, 1.18, 0.44, uCenterX, 1.37, cabZ + 0.02, S.woodDark, true, true);
    // 玻璃門板與內部標本（地球儀、礦石罐）
    addBox(group, cabW - 0.14, 1.04, 0.03, uCenterX, 1.37, cabZ - 0.19, S.glassShelf, false, false);
    for (let k = 0; k < 5; k++) {
      const sx = uCenterX - cabW * 0.38 + k * (cabW * 0.19);
      addCyl(group, 0.08, 0.08, 0.22, 8, sx, 1.08, cabZ - 0.02, S.books[k % S.books.length], false);
      addSphere(group, 0.11, sx, 1.56, cabZ - 0.02, k === 2 ? S.matBlue : S.kinderColors[k % S.kinderColors.length]);
    }
  }

  // (B) 圖書室 library：多排雙面木書架（彩色書本）＋中央閱覽長桌
  function buildLibraryRoom(group, roomSpec, W, D, uxMin, uxMax, uCenterX, doorSign, S) {
    buildFrontBoard(group, roomSpec, W, D, uCenterX, S, { width: Math.min(3.4, W - 2.8) });
    const uW = uxMax - uxMin;

    // 後半區擺放雙面木書架（依教室深度動態配置 1~2 排，確保寬敞走道）＋靠後牆高書架
    const shelfW = Math.min(2.15, (uW - 0.9) / 2);
    const shelfRowZ = D >= 8.2 ? [0.80, 2.45] : [1.45];
    shelfRowZ.forEach((sz, rIdx) => {
      if (sz + 0.45 > D / 2 - 0.25) return;
      const sx1 = uCenterX - shelfW / 2 - 0.35;
      const sx2 = uCenterX + shelfW / 2 + 0.35;
      buildBookshelf(group, sx1, sz, shelfW, 1.72, 0.56, S, true, rIdx * 4 + 1);
      buildBookshelf(group, sx2, sz, shelfW, 1.72, 0.56, S, true, rIdx * 4 + 2);
    });
    // 後牆靠背高書架
    buildBookshelf(group, uCenterX, D / 2 - 0.36, Math.min(4.6, uW - 0.5), 1.95, 0.36, S, false, 9);

    // 前半區：中央大型原木閱覽長桌＋兩側閱覽椅＋桌上翻開書本
    const tableW = Math.min(3.5, uW - 0.8);
    const tableZ = -D / 2 + 2.25;
    addBox(group, tableW, 0.06, 1.15, uCenterX, 0.72, tableZ, S.woodLight, true, true);
    [[-tableW / 2 + 0.14, -0.45], [tableW / 2 - 0.14, -0.45], [-tableW / 2 + 0.14, 0.45], [tableW / 2 - 0.14, 0.45]].forEach(([ox, oz]) => {
      addBox(group, 0.08, 0.70, 0.08, uCenterX + ox, 0.35, tableZ + oz, S.woodDark, false, true);
    });
    // 桌上書本點綴
    addBox(group, 0.32, 0.03, 0.24, uCenterX - 0.6, 0.765, tableZ - 0.1, S.creamPaper, false, false);
    addBox(group, 0.28, 0.04, 0.22, uCenterX + 0.5, 0.77, tableZ + 0.15, S.books[1], false, false);

    // 閱覽桌兩側木椅
    const chairsPerSide = Math.max(3, Math.floor(tableW / 0.85));
    for (let i = 0; i < chairsPerSide; i++) {
      const cx = uCenterX - tableW / 2 + 0.45 + i * ((tableW - 0.9) / Math.max(1, chairsPerSide - 1));
      [-0.78, 0.78].forEach((oz) => {
        const dir = oz > 0 ? 1 : -1;
        addBox(group, 0.42, 0.04, 0.40, cx, 0.42, tableZ + oz, S.woodWarm, false, true);
        addBox(group, 0.42, 0.36, 0.04, cx, 0.62, tableZ + oz + dir * 0.18, S.woodWarm, false, true);
      });
    }
  }

  // (C) 電腦教室 computer：整排電腦桌＋立式螢幕＋主機＋電腦椅
  function buildComputerRoom(group, roomSpec, W, D, uxMin, uxMax, uCenterX, doorSign, S) {
    buildFrontBoard(group, roomSpec, W, D, uCenterX, S);
    const uW = uxMax - uxMin;

    // 前排教師主控台（含螢幕）
    buildOfficeWorkstation(group, uCenterX, -D / 2 + 1.15, 1, S, S.chairLeather);

    // 3 排學生電腦長桌，每排 4 台電腦工作站
    const rows = D >= 8.0 ? 3 : 2;
    const cols = uW >= 5.0 ? 4 : 3;
    const deskW = Math.min(uW - 0.4, cols * 1.24);
    const zStart = -D / 2 + 2.65;
    const zStep = Math.min(1.85, (D - 3.8) / Math.max(1, rows - 0.5));

    for (let r = 0; r < rows; r++) {
      const rz = zStart + r * zStep;
      // 連續電腦長桌
      addBox(group, deskW, 0.05, 0.66, uCenterX, 0.72, rz, S.woodLight, true, true);
      addBox(group, deskW - 0.1, 0.38, 0.04, uCenterX, 0.50, rz - 0.28, S.steelCabinet, false, true);
      [-deskW / 2 + 0.08, 0, deskW / 2 - 0.08].forEach((ox) => {
        addBox(group, 0.06, 0.70, 0.60, uCenterX + ox, 0.35, rz, S.metalDark, false, true);
      });

      const slotW = deskW / cols;
      for (let c = 0; c < cols; c++) {
        const px = uCenterX - deskW / 2 + (c + 0.5) * slotW;
        // 立式液晶螢幕（面向後方學生 +z）
        addBox(group, 0.46, 0.30, 0.032, px - 0.08, 0.98, rz - 0.14, S.screenBezel, false, false);
        const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.25), S.screenGlow);
        scr.position.set(px - 0.08, 0.98, rz - 0.122);
        group.add(scr);
        addBox(group, 0.055, 0.11, 0.045, px - 0.08, 0.80, rz - 0.15, S.metalDark, false, false);
        addBox(group, 0.18, 0.02, 0.13, px - 0.08, 0.755, rz - 0.14, S.metalDark, false, false);
        // 黑色直立式主機箱（桌旁）
        addBox(group, 0.18, 0.36, 0.36, px + 0.28, 0.925, rz - 0.08, S.screenBezel, false, false);
        // 鍵盤
        addBox(group, 0.36, 0.02, 0.13, px - 0.08, 0.755, rz + 0.14, S.screenBezel, false, false);
        // 藍色電腦椅
        const cz = rz + 0.52;
        addBox(group, 0.42, 0.05, 0.42, px - 0.06, 0.43, cz, S.chairBlue, false, true);
        addBox(group, 0.40, 0.38, 0.05, px - 0.06, 0.66, cz + 0.19, S.chairBlue, false, true);
        addCyl(group, 0.03, 0.03, 0.38, 8, px - 0.06, 0.21, cz, S.metalDark, false);
      }
    }
  }

  // (D) 音樂教室 music：黑色平台三角鋼琴＋階梯合唱座位
  function buildMusicRoom(group, roomSpec, W, D, uxMin, uxMax, uCenterX, doorSign, S) {
    buildFrontBoard(group, roomSpec, W, D, uCenterX, S);
    const uW = uxMax - uxMin;

    // 精緻黑色平台三角鋼琴（位於前區靠非門側）
    const pX = uCenterX - doorSign * Math.min(1.15, uW * 0.24);
    const pZ = -D / 2 + 1.65;
    const piano = new THREE.Group();
    piano.position.set(pX, 0, pZ);
    piano.rotation.y = doorSign < 0 ? -0.35 : 0.35;
    // 階梯狀三角琴身（前寬後窄）
    addBox(piano, 1.48, 0.28, 0.92, 0, 0.84, 0.25, S.pianoBlack, true, true);
    addBox(piano, 1.16, 0.28, 0.68, -0.14, 0.84, -0.45, S.pianoBlack, true, true);
    addBox(piano, 0.80, 0.28, 0.45, -0.28, 0.84, -0.92, S.pianoBlack, true, true);
    // 掀開傾斜的亮黑琴蓋＋金色支撐桿
    const lid = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.04, 1.55), S.pianoBlack);
    lid.position.set(-0.08, 1.24, -0.16);
    lid.rotation.z = -0.38;
    lid.castShadow = true;
    piano.add(lid);
    addCyl(piano, 0.016, 0.016, 0.56, 8, 0.46, 1.18, -0.25, S.goldTrophy, false);
    // 琴鍵盤（白色琴鍵條＋黑色半音鍵點綴）
    addBox(piano, 1.32, 0.06, 0.26, 0, 0.74, 0.76, S.pianoBlack, false, false);
    addBox(piano, 1.24, 0.035, 0.20, 0, 0.785, 0.77, S.pianoWhite, false, false);
    for (let k = -5; k <= 5; k++) {
      if (k === -2 || k === 2) continue;
      addBox(piano, 0.04, 0.025, 0.11, k * 0.10, 0.805, 0.73, S.pianoBlack, false, false);
    }
    // 三支琴腳與踏板架
    [[-0.62, 0.60], [0.62, 0.60], [-0.30, -0.98]].forEach(([lx, lz]) => {
      addCyl(piano, 0.055, 0.038, 0.70, 10, lx, 0.35, lz, S.pianoBlack, true);
    });
    addBox(piano, 0.28, 0.55, 0.06, 0, 0.32, 0.32, S.pianoBlack, false, false);
    addBox(piano, 0.16, 0.04, 0.12, 0, 0.08, 0.35, S.goldTrophy, false, false);
    // 黑色鋼琴長凳
    addBox(piano, 0.82, 0.08, 0.36, 0, 0.48, 1.22, S.pianoBlack, true, true);
    [[-0.36, 1.08], [0.36, 1.08], [-0.36, 1.36], [0.36, 1.36]].forEach(([lx, lz]) => {
      addBox(piano, 0.04, 0.44, 0.04, lx, 0.22, lz, S.pianoBlack, false, false);
    });
    group.add(piano);

    // 教師指揮譜架
    const stX = uCenterX + doorSign * 0.85;
    addCyl(group, 0.02, 0.025, 1.05, 8, stX, 0.52, -D / 2 + 1.85, S.metalDark, false);
    const deskPlate = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.32, 0.02), S.metalDark);
    deskPlate.position.set(stX, 1.08, -D / 2 + 1.85);
    deskPlate.rotation.x = -0.45;
    group.add(deskPlate);

    // 4 層木質階梯合唱座位（後半部）
    const riserW = Math.min(4.8, uW - 0.5);
    const rows = 4;
    const zStart = 0.05;
    const rowD = Math.min(1.02, (D / 2 - 0.45 - zStart) / rows);
    for (let r = 0; r < rows; r++) {
      const rh = 0.16 * (r + 1);
      const rz = zStart + (r + 0.5) * rowD;
      addBox(group, riserW, rh, rowD - 0.04, uCenterX, rh / 2, rz, r % 2 === 0 ? S.woodWarm : S.woodLight, true, true);
      // 每階擺放 5 張合唱座椅
      const seats = 5;
      for (let s = 0; s < seats; s++) {
        const sx = uCenterX - riserW * 0.42 + s * ((riserW * 0.84) / (seats - 1));
        addBox(group, 0.40, 0.04, 0.36, sx, rh + 0.38, rz + 0.06, S.chairBlue, false, true);
        addBox(group, 0.40, 0.32, 0.04, sx, rh + 0.56, rz + 0.22, S.chairBlue, false, true);
      }
    }
  }

  // (E) 美勞教室 art：大型寬闊美術工作桌＋三腳畫架與彩繪畫布
  function buildArtRoom(group, roomSpec, W, D, uxMin, uxMax, uCenterX, doorSign, S) {
    buildFrontBoard(group, roomSpec, W, D, uCenterX, S);
    const uW = uxMax - uxMin;

    // 2 張寬闊原木美術工作長桌（略偏門側走道內緣，與靠窗畫架區保留寬敞動線）
    const tW = Math.min(2.55, uW * 0.48);
    const tX = uCenterX + doorSign * (uW * 0.12);
    [-D / 2 + 2.65, -D / 2 + 5.15].forEach((tz, idx) => {
      if (tz + 0.8 > D / 2 - 0.8) return;
      addBox(group, tW, 0.07, 1.25, tX, 0.76, tz, S.woodLight, true, true);
      [[-tW / 2 + 0.12, -0.50], [tW / 2 - 0.12, -0.50], [-tW / 2 + 0.12, 0.50], [tW / 2 - 0.12, 0.50]].forEach(([ox, oz]) => {
        addBox(group, 0.09, 0.74, 0.09, tX + ox, 0.37, tz + oz, S.woodDark, false, true);
      });
      // 桌上畫紙與彩色顏料盤
      addBox(group, 0.48, 0.015, 0.34, tX - 0.55, 0.802, tz - 0.12, S.creamPaper, false, false);
      addBox(group, 0.48, 0.015, 0.34, tX + 0.45, 0.802, tz + 0.15, S.creamPaper, false, false);
      addCyl(group, 0.12, 0.12, 0.02, 10, tX, 0.805, tz, S.kinderColors[idx % S.kinderColors.length], false);
      // 環繞木頭方凳
      [-0.7, 0, 0.7].forEach((ox) => {
        [-0.84, 0.84].forEach((oz) => {
          addBox(group, 0.34, 0.04, 0.34, tX + ox, 0.46, tz + oz, S.woodWarm, false, true);
          addBox(group, 0.05, 0.44, 0.05, tX + ox, 0.22, tz + oz, S.woodDark, false, false);
        });
      });
    });

    // 4 座三腳畫架＋彩繪畫布（沿窗側與前側展示）
    const easelX = doorSign < 0 ? uxMax - 0.55 : uxMin + 0.55;
    const easelZs = [-D / 2 + 1.8, -D / 2 + 3.5, -D / 2 + 5.2, -D / 2 + 6.9];
    easelZs.forEach((ez, idx) => {
      if (ez > D / 2 - 1.0) return;
      const easel = new THREE.Group();
      easel.position.set(easelX, 0, ez);
      easel.rotation.y = doorSign < 0 ? -Math.PI / 2 + 0.25 : Math.PI / 2 - 0.25;
      // 前二後一木製三腳架
      const legL = new THREE.Mesh(new THREE.BoxGeometry(0.045, 1.68, 0.045), S.woodWarm);
      legL.position.set(-0.24, 0.80, 0.08); legL.rotation.z = -0.14; legL.rotation.x = 0.08;
      easel.add(legL);
      const legR = new THREE.Mesh(new THREE.BoxGeometry(0.045, 1.68, 0.045), S.woodWarm);
      legR.position.set(0.24, 0.80, 0.08); legR.rotation.z = 0.14; legR.rotation.x = 0.08;
      easel.add(legR);
      const legB = new THREE.Mesh(new THREE.BoxGeometry(0.045, 1.65, 0.045), S.woodDark);
      legB.position.set(0, 0.78, -0.32); legB.rotation.x = -0.36;
      easel.add(legB);
      // 畫布托架與彩繪畫布
      addBox(easel, 0.66, 0.04, 0.09, 0, 0.88, 0.14, S.woodWarm, false, false);
      const canvasBoard = new THREE.Mesh(new THREE.BoxGeometry(0.60, 0.66, 0.03), S.whiteMatte);
      canvasBoard.position.set(0, 1.24, 0.08);
      canvasBoard.rotation.x = -0.10;
      canvasBoard.castShadow = true;
      easel.add(canvasBoard);
      const artFace = new THREE.Mesh(new THREE.PlaneGeometry(0.54, 0.60), getArtPaintingMat(idx));
      artFace.position.set(0, 1.24, 0.098);
      artFace.rotation.x = -0.10;
      easel.add(artFace);
      group.add(easel);
    });

    // 後牆作品收納櫃與洗筆水槽
    addBox(group, Math.min(3.4, uW - 0.6), 0.92, 0.54, uCenterX, 0.46, D / 2 - 0.42, S.woodWarm, true, true);
    addBox(group, 0.55, 0.04, 0.36, uCenterX + 0.9, 0.94, D / 2 - 0.42, S.metalLight, false, false);
  }

  // (F) 保健室 health：白色護理病床（枕頭棉被）＋紅十字醫藥櫃＋視力檢查表
  function buildHealthRoom(group, roomSpec, W, D, uxMin, uxMax, uCenterX, doorSign, S) {
    buildFrontBoard(group, roomSpec, W, D, uCenterX, S, {
      width: Math.min(3.2, W - 2.6),
      height: 1.24,
      frameMat: S.metalLight,
      noTray: true
    });

    // 2 張白色護理病床（頭靠後牆，安全適配 D=4.5 或更大尺寸）
    const bedLen = 1.92;
    const bedZ = D / 2 - 0.25 - bedLen / 2;
    const bedXs = [uxMax - 0.72, uxMax - 2.22];
    bedXs.forEach((bx, idx) => {
      if (bx - 0.52 < uxMin) return;
      // 白色金屬床架＋床頭尾欄杆
      addBox(group, 0.96, 0.08, bedLen, bx, 0.42, bedZ, S.whiteMatte, true, true);
      addBox(group, 0.96, 0.55, 0.05, bx, 0.64, bedZ + bedLen / 2 - 0.03, S.whiteMatte, false, true);
      addBox(group, 0.96, 0.36, 0.05, bx, 0.54, bedZ - bedLen / 2 + 0.03, S.whiteMatte, false, true);
      [[-0.44, -bedLen / 2 + 0.05], [0.44, -bedLen / 2 + 0.05], [-0.44, bedLen / 2 - 0.05], [0.44, bedLen / 2 - 0.05]].forEach(([ox, oz]) => {
        addCyl(group, 0.025, 0.025, 0.42, 8, bx + ox, 0.21, bedZ + oz, S.metalLight, false);
      });
      // 床墊＋枕頭＋折疊棉被
      addBox(group, 0.90, 0.14, bedLen - 0.10, bx, 0.53, bedZ, S.bedSheetBlue, false, true);
      addBox(group, 0.52, 0.11, 0.30, bx, 0.64, bedZ + bedLen / 2 - 0.28, S.whiteMatte, false, true);
      addBox(group, 0.91, 0.08, 1.05, bx, 0.62, bedZ - 0.22, idx === 0 ? S.bedBlanketPink : S.bedSheetBlue, false, true);
    });

    // 病床間淺藍隔簾立架（軟質布簾標記 noCollide 不擋通行）
    const curtX = (bedXs[0] + bedXs[1]) / 2;
    markNoCollide(addCyl(group, 0.022, 0.022, 1.85, 8, curtX, 0.925, bedZ - 0.78, S.metalChrome, false));
    markNoCollide(addCyl(group, 0.022, 0.022, 1.85, 8, curtX, 0.925, bedZ + 0.78, S.metalChrome, false));
    markNoCollide(addBox(group, 0.03, 1.42, 1.54, curtX, 1.12, bedZ, S.curtainBlue, false, false));

    // 紅十字白色醫藥櫃（貼前牆窗側）
    const cabX = uxMax - 0.52;
    const cabZ = -D / 2 + 0.55;
    addBox(group, 0.88, 1.72, 0.44, cabX, 0.86, cabZ, S.whiteMatte, true, true);
    // 正面大紅十字標誌
    addBox(group, 0.34, 0.10, 0.025, cabX, 1.32, cabZ + 0.23, S.redCross, false, false);
    addBox(group, 0.10, 0.34, 0.025, cabX, 1.32, cabZ + 0.23, S.redCross, false, false);

    // 護理師辦公桌（靠前左但嚴格遵守 uxMin 淨空）
    const deskX = uxMin + 0.78;
    const deskZ = -D / 2 + 1.35;
    buildOfficeWorkstation(group, deskX, deskZ, 1, S, S.whiteMatte);

    // 身高體重計立柱
    const scX = uCenterX - 0.25;
    const scZ = -D / 2 + 0.55;
    addBox(group, 0.42, 0.07, 0.46, scX, 0.035, scZ, S.metalLight, false, true);
    addBox(group, 0.05, 1.82, 0.05, scX, 0.91, scZ - 0.16, S.metalChrome, false, false);
    addBox(group, 0.22, 0.04, 0.22, scX, 1.76, scZ - 0.06, S.redCross, false, false);
  }

  // (G) 幼兒園 kinder：彩色兒童圓桌＋彩色地板軟墊＋積木收納櫃
  function buildKinderRoom(group, roomSpec, W, D, uxMin, uxMax, uCenterX, doorSign, S) {
    buildFrontBoard(group, roomSpec, W, D, uCenterX, S, { frameMat: S.kinderColors[4] });
    const uW = uxMax - uxMin;

    // 彩色拼圖地板軟墊（4×5 方格，貼地高 0.03m 且標記 noCollide）
    const matCols = 4;
    const matRows = 5;
    const tileW = Math.min(1.05, (uW - 0.4) / matCols);
    const tileD = Math.min(1.05, (D - 2.4) / matRows);
    const matStartZ = -D / 2 + 1.45;
    for (let r = 0; r < matRows; r++) {
      for (let c = 0; c < matCols; c++) {
        const mx = uCenterX + (c - (matCols - 1) / 2) * tileW;
        const mz = matStartZ + (r + 0.5) * tileD;
        const colMat = S.kinderColors[(r * 2 + c) % S.kinderColors.length];
        markNoCollide(addBox(group, tileW - 0.03, 0.03, tileD - 0.03, mx, 0.015, mz, colMat, false, true));
      }
    }

    // 3 張色彩繽紛的兒童圓桌＋環繞小巧兒童椅
    const tablePositions = [
      [uCenterX - uW * 0.22, -D / 2 + 2.85, S.kinderColors[0]],
      [uCenterX + uW * 0.22, -D / 2 + 3.25, S.kinderColors[2]],
      [uCenterX - uW * 0.06, -D / 2 + 5.65, S.kinderColors[3]]
    ];
    tablePositions.forEach(([tx, tz, topMat], tIdx) => {
      if (tz + 0.95 > D / 2 - 0.65) return;
      addCyl(group, 0.64, 0.64, 0.05, 18, tx, 0.50, tz, topMat, true);
      addCyl(group, 0.09, 0.14, 0.48, 10, tx, 0.24, tz, S.whiteMatte, false);
      // 4 張環繞彩色小椅子（面朝圓桌中心）
      for (let k = 0; k < 4; k++) {
        const ang = (k / 4) * Math.PI * 2 + tIdx * 0.4;
        const cx = tx + Math.cos(ang) * 0.78;
        const cz = tz + Math.sin(ang) * 0.78;
        const cMat = S.kinderColors[(tIdx + k + 1) % S.kinderColors.length];
        const kChair = new THREE.Group();
        kChair.position.set(cx, 0, cz);
        kChair.rotation.y = Math.atan2(tx - cx, tz - cz);
        addBox(kChair, 0.30, 0.04, 0.30, 0, 0.28, 0, cMat, false, true);
        addBox(kChair, 0.28, 0.24, 0.04, 0, 0.42, -0.13, cMat, false, true);
        [[-0.12, -0.12], [0.12, -0.12], [-0.12, 0.12], [0.12, 0.12]].forEach(([ox, oz]) => {
          addBox(kChair, 0.03, 0.26, 0.03, ox, 0.13, oz, S.whiteMatte, false, false);
        });
        group.add(kChair);
      }
    });

    // 後牆低矮彩色積木與繪本收納櫃
    const cabW = Math.min(4.2, uW - 0.5);
    const cabZ = D / 2 - 0.42;
    addBox(group, cabW, 0.92, 0.46, uCenterX, 0.46, cabZ, S.woodLight, true, true);
    const bins = 6;
    const binW = (cabW - 0.3) / bins;
    for (let i = 0; i < bins; i++) {
      const bx = uCenterX - cabW / 2 + 0.15 + (i + 0.5) * binW;
      addBox(group, binW - 0.08, 0.28, 0.38, bx, 0.28, cabZ - 0.04, S.kinderColors[i % S.kinderColors.length], false, false);
      addBox(group, binW - 0.08, 0.28, 0.38, bx, 0.64, cabZ - 0.04, S.kinderColors[(i + 2) % S.kinderColors.length], false, false);
      // 櫃頂彩色積木小塔
      addBox(group, 0.14, 0.14, 0.14, bx, 0.99, cabZ, S.kinderColors[(i + 3) % S.kinderColors.length], false, false);
    }
  }

  // (H) 校長室 principal：氣派主管辦公大桌＋書櫃＋接待沙發與茶几
  function buildPrincipalRoom(group, roomSpec, W, D, uxMin, uxMax, uCenterX, doorSign, S) {
    buildFrontBoard(group, roomSpec, W, D, uCenterX, S, {
      width: Math.min(3.6, W - 3.0),
      height: 1.15,
      y: 1.75,
      frameMat: S.woodWalnut,
      noTray: true
    });
    const uW = uxMax - uxMin;

    // 靠後牆氣派實木大書櫃＋獎盃陳列
    const shelfW = Math.min(4.6, uW - 0.6);
    buildBookshelf(group, uCenterX, D / 2 - 0.36, shelfW, 2.05, 0.42, S, false, 15);
    // 獎盃裝飾
    [-1.2, 0, 1.2].forEach((ox) => {
      addCyl(group, 0.09, 0.06, 0.22, 10, uCenterX + ox, 2.16, D / 2 - 0.36, S.goldTrophy, false);
    });

    // 主管胡桃木辦公大桌（面向前方或門側）
    const dX = uCenterX + (doorSign < 0 ? 1.15 : -1.15);
    const dZ = -D / 2 + 1.85;
    addBox(group, 2.05, 0.07, 0.92, dX, 0.75, dZ, S.woodWalnut, true, true);
    addBox(group, 1.92, 0.71, 0.80, dX, 0.355, dZ, S.woodDark, true, true);
    // 螢幕＋皮革高背主管椅
    addBox(group, 0.54, 0.34, 0.035, dX + 0.35, 1.02, dZ - 0.12, S.screenBezel, false, false);
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.49, 0.29), S.screenGlow);
    scr.position.set(dX + 0.35, 1.02, dZ - 0.14);
    scr.rotation.y = Math.PI;
    group.add(scr);
    // 皮革主管椅
    addBox(group, 0.56, 0.08, 0.54, dX, 0.46, dZ - 0.72, S.chairLeather, true, true);
    addBox(group, 0.54, 0.64, 0.08, dX, 0.80, dZ - 0.96, S.chairLeather, true, true);

    // 接待訪客沙發區＋茶几＋地毯（位於室內中後段）
    const loungeX = uCenterX - (doorSign < 0 ? 0.55 : -0.55);
    const loungeZ = 1.05;
    markNoCollide(addBox(group, 3.2, 0.02, 2.2, loungeX, 0.01, loungeZ, S.carpetWarm, false, true));
    // 三人座沙發
    addBox(group, 2.05, 0.38, 0.76, loungeX, 0.22, loungeZ + 0.72, S.sofaFabric, true, true);
    addBox(group, 2.05, 0.48, 0.18, loungeX, 0.60, loungeZ + 1.02, S.sofaFabric, true, true);
    addBox(group, 0.18, 0.56, 0.76, loungeX - 0.95, 0.34, loungeZ + 0.72, S.sofaFabric, false, true);
    addBox(group, 0.18, 0.56, 0.76, loungeX + 0.95, 0.34, loungeZ + 0.72, S.sofaFabric, false, true);
    // 兩張單人沙發
    [-1.18, 1.18].forEach((ox) => {
      addBox(group, 0.74, 0.38, 0.74, loungeX + ox, 0.22, loungeZ - 0.25, S.sofaFabric, true, true);
      addBox(group, 0.16, 0.46, 0.74, loungeX + ox + (ox > 0 ? 0.29 : -0.29), 0.58, loungeZ - 0.25, S.sofaFabric, false, true);
    });
    // 中央胡桃木茶几與茶壺
    addBox(group, 1.18, 0.42, 0.66, loungeX, 0.21, loungeZ - 0.16, S.woodWalnut, true, true);
    addCyl(group, 0.09, 0.11, 0.12, 10, loungeX, 0.48, loungeZ - 0.16, S.whiteMatte, false);

    // 角落綠植盆栽
    const pX = uxMax - 0.45;
    const pZ = -D / 2 + 0.65;
    addCyl(group, 0.20, 0.15, 0.38, 10, pX, 0.19, pZ, S.terracotta, false);
    addSphere(group, 0.32, pX, 0.62, pZ, S.potGreen);
    addSphere(group, 0.24, pX + 0.12, 0.86, pZ - 0.08, S.potGreen);
  }

  // (I) 辦公室 office：多組辦公桌組＋電腦螢幕＋公文鐵櫃＋事務機
  function buildOfficeRoom(group, roomSpec, W, D, uxMin, uxMax, uCenterX, doorSign, S) {
    buildFrontBoard(group, roomSpec, W, D, uCenterX, S, { frameMat: S.metalLight });
    const uW = uxMax - uxMin;

    // 2 列對坐式辦公桌島（共 4~6 位教師辦公位）
    const colOffsets = uW >= 4.8 ? [-1.35, 1.35] : [-1.05, 1.05];
    const rowZs = D >= 8.2 ? [-D / 2 + 2.15, -D / 2 + 4.85] : [-D / 2 + 2.05, -D / 2 + 4.35];

    rowZs.forEach((rz, rIdx) => {
      if (rz + 1.0 > D / 2 - 0.75) return;
      colOffsets.forEach((ox) => {
        buildOfficeWorkstation(group, uCenterX + ox, rz, rIdx % 2 === 0 ? 1 : -1, S, S.chairBlue);
      });
    });

    // 後牆一排深淺灰公文鐵櫃＋影印事務機
    const cabZ = D / 2 - 0.42;
    const cabCount = Math.max(3, Math.floor((uW - 1.4) / 0.95));
    for (let i = 0; i < cabCount; i++) {
      const cx = uxMin + 0.55 + i * 0.94;
      if (cx + 0.45 > uxMax - 1.0) break;
      addBox(group, 0.88, 1.82, 0.46, cx, 0.91, cabZ, i % 2 === 0 ? S.steelCabinet : S.steelCabinetDark, true, true);
      // 抽屜把手細線
      [0.45, 0.90, 1.35].forEach((hy) => {
        addBox(group, 0.24, 0.03, 0.03, cx, hy, cabZ - 0.24, S.metalDark, false, false);
      });
    }
    // 事務機／影印機
    const prX = uxMax - 0.55;
    addBox(group, 0.74, 0.96, 0.64, prX, 0.48, cabZ, S.whiteMatte, true, true);
    addBox(group, 0.72, 0.08, 0.60, prX, 0.98, cabZ, S.metalDark, false, false);
  }

  // (J) 值夜室 duty：值班單人床＋監視器雙螢幕辦公桌＋置物衣櫃（適配 D=4.5）
  function buildDutyRoom(group, roomSpec, W, D, uxMin, uxMax, uCenterX, doorSign, S) {
    buildFrontBoard(group, roomSpec, W, D, uCenterX, S, {
      width: Math.min(2.6, W - 2.8),
      height: 1.15,
      frameMat: S.metalDark
    });

    // 單人值班木床（靠窗後角）
    const bedLen = 1.92;
    const bedX = uxMax - 0.62;
    const bedZ = D / 2 - 0.25 - bedLen / 2;
    addBox(group, 1.02, 0.40, bedLen, bedX, 0.20, bedZ, S.woodDark, true, true);
    addBox(group, 0.96, 0.14, bedLen - 0.08, bedX, 0.47, bedZ, S.creamPaper, false, true);
    addBox(group, 0.52, 0.11, 0.30, bedX, 0.58, bedZ + bedLen / 2 - 0.26, S.whiteMatte, false, true);
    addBox(group, 0.97, 0.08, 1.15, bedX, 0.56, bedZ - 0.22, S.bedBlanketNavy, false, true);

    // 監視器值班桌（雙螢幕）
    const dX = uxMin + 0.95;
    const dZ = -D / 2 + 1.35;
    addBox(group, 1.45, 0.05, 0.72, dX, 0.73, dZ, S.woodWarm, true, true);
    addBox(group, 0.06, 0.71, 0.68, dX - 0.66, 0.355, dZ, S.woodDark, false, true);
    addBox(group, 0.42, 0.71, 0.64, dX + 0.48, 0.355, dZ, S.woodDark, true, true);
    [-0.28, 0.22].forEach((ox) => {
      addBox(group, 0.44, 0.28, 0.03, dX + ox, 0.98, dZ - 0.16, S.screenBezel, false, false);
      const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.40, 0.24), S.screenCctv);
      scr.position.set(dX + ox, 0.98, dZ - 0.142);
      group.add(scr);
    });
    // 椅子
    addBox(group, 0.44, 0.05, 0.44, dX, 0.44, dZ + 0.55, S.chairLeather, false, true);
    addBox(group, 0.44, 0.42, 0.05, dX, 0.66, dZ + 0.75, S.chairLeather, false, true);

    // 置物衣櫃（貼後牆）
    addBox(group, 1.05, 1.85, 0.52, uCenterX - 0.25, 0.925, D / 2 - 0.40, S.woodWarm, true, true);
    // 茶水飲水機小櫃（前右角）
    addBox(group, 0.48, 1.12, 0.46, uxMax - 0.48, 0.56, -D / 2 + 0.55, S.whiteMatte, false, true);
  }

  // (K) 會議室 meeting：大型長條會議桌＋圍繞座椅＋投影布幕
  function buildMeetingRoom(group, roomSpec, W, D, uxMin, uxMax, uCenterX, doorSign, S) {
    buildFrontBoard(group, roomSpec, W, D, uCenterX, S, {
      width: Math.min(4.2, W - 2.6),
      height: 1.55,
      y: 1.72,
      frameMat: S.metalDark,
      noTray: true
    });
    const uW = uxMax - uxMin;

    // 氣派大型長條會議桌
    const tW = Math.min(2.15, uW - 2.2);
    const tD = Math.min(4.4, D - 2.6);
    const tZ = 0.25;
    addBox(group, tW, 0.08, tD, uCenterX, 0.74, tZ, S.woodWalnut, true, true);
    addBox(group, tW * 0.55, 0.70, tD * 0.72, uCenterX, 0.35, tZ, S.woodDark, true, true);

    // 會議桌上麥克風與簡報資料本
    const mics = 4;
    for (let i = 0; i < mics; i++) {
      const mz = tZ - tD * 0.35 + i * ((tD * 0.70) / (mics - 1));
      addBox(group, 0.24, 0.02, 0.30, uCenterX - tW * 0.28, 0.79, mz, S.creamPaper, false, false);
      addBox(group, 0.24, 0.02, 0.30, uCenterX + tW * 0.28, 0.79, mz, S.creamPaper, false, false);
    }

    // 兩側環繞會議椅（左右各 4~5 張）＋ 主席主位椅
    const sideSeats = Math.max(4, Math.floor(tD / 0.92));
    for (let i = 0; i < sideSeats; i++) {
      const cz = tZ - tD * 0.40 + i * ((tD * 0.80) / Math.max(1, sideSeats - 1));
      [-1, 1].forEach((side) => {
        const cx = uCenterX + side * (tW / 2 + 0.44);
        addBox(group, 0.46, 0.06, 0.46, cx, 0.44, cz, S.chairLeather, false, true);
        addBox(group, 0.06, 0.46, 0.44, cx + side * 0.21, 0.69, cz, S.chairLeather, false, true);
        addCyl(group, 0.03, 0.03, 0.40, 8, cx, 0.22, cz, S.metalDark, false);
      });
    }
    // 後端主席椅
    addBox(group, 0.50, 0.06, 0.48, uCenterX, 0.45, tZ + tD / 2 + 0.46, S.chairLeather, false, true);
    addBox(group, 0.48, 0.50, 0.06, uCenterX, 0.72, tZ + tD / 2 + 0.68, S.chairLeather, false, true);

    // 後牆茶水邊櫃
    addBox(group, Math.min(3.2, uW - 1.0), 0.82, 0.46, uCenterX, 0.41, D / 2 - 0.38, S.woodWarm, true, true);
  }

  // (L) 視聽教室 av：階梯式觀眾席＋超大型白色投影銀幕＋舞台講台
  function buildAvRoom(group, roomSpec, W, D, uxMin, uxMax, uCenterX, doorSign, S) {
    const uW = uxMax - uxMin;
    const screenW = Math.min(5.0, uW - 0.8);
    buildFrontBoard(group, roomSpec, W, D, uCenterX, S, {
      width: screenW,
      height: 1.92,
      y: 1.98,
      frameMat: S.screenBezel,
      noTray: true
    });

    // 銀幕兩側酒紅舞台布幕飾條（標記 noCollide）與大型落地音響
    [-1, 1].forEach((side) => {
      const sx = uCenterX + side * (screenW / 2 + 0.36);
      markNoCollide(addBox(group, 0.48, 2.75, 0.14, sx, 1.55, -D / 2 + 0.24, S.stageCurtain, false, false));
      addBox(group, 0.38, 1.05, 0.36, sx, 0.525, -D / 2 + 0.72, S.screenBezel, true, true);
    });

    // 寬敞講台＋演講台
    addBox(group, Math.min(5.6, uW - 0.4), 0.28, 1.45, uCenterX, 0.14, -D / 2 + 1.05, S.woodDark, true, true);
    addBox(group, 0.82, 1.02, 0.58, uCenterX - doorSign * 1.4, 0.28 + 0.51, -D / 2 + 1.25, S.woodWalnut, true, true);

    // 階梯式劇院觀眾席（依深度動態產生 4~6 排酒紅絨布椅）
    const rows = Math.min(6, Math.max(3, Math.floor((D - 3.6) / 1.32)));
    const riserW = Math.min(5.6, uW - 0.5);
    const zStart = -D / 2 + 2.85;
    const rowStep = (D / 2 - 0.55 - zStart) / rows;
    const seatsPerRow = Math.max(5, Math.floor(riserW / 0.80));

    for (let r = 0; r < rows; r++) {
      const rh = 0.16 * (r + 1);
      const rz = zStart + (r + 0.5) * rowStep;
      addBox(group, riserW, rh, rowStep - 0.04, uCenterX, rh / 2, rz, S.woodWarm, true, true);
      for (let s = 0; s < seatsPerRow; s++) {
        const sx = uCenterX - riserW * 0.44 + s * ((riserW * 0.88) / Math.max(1, seatsPerRow - 1));
        addBox(group, 0.46, 0.10, 0.42, sx, rh + 0.38, rz + 0.04, S.chairRed, false, true);
        addBox(group, 0.46, 0.52, 0.10, sx, rh + 0.66, rz + 0.22, S.chairRed, false, true);
        addBox(group, 0.05, 0.36, 0.36, sx - 0.23, rh + 0.18, rz + 0.06, S.metalDark, false, false);
      }
    }
  }

  // (M) 檔案室 archive：多排高大鐵製檔案櫃＋密集整理工作桌
  function buildArchiveRoom(group, roomSpec, W, D, uxMin, uxMax, uCenterX, doorSign, S) {
    buildFrontBoard(group, roomSpec, W, D, uCenterX, S, { frameMat: S.steelCabinetDark });
    const uW = uxMax - uxMin;

    // 檔案整理工作桌（前側）
    addBox(group, Math.min(2.4, uW - 1.2), 0.06, 0.85, uCenterX, 0.74, -D / 2 + 1.55, S.woodLight, true, true);
    addBox(group, 0.36, 0.26, 0.28, uCenterX - 0.4, 0.90, -D / 2 + 1.55, S.books[1], false, false);
    addBox(group, 0.36, 0.26, 0.28, uCenterX + 0.2, 0.90, -D / 2 + 1.55, S.books[2], false, false);

    // 3 排高大雙面鐵製檔案櫃（留出檢索走道）
    const rows = D >= 8.0 ? 3 : 2;
    const rowW = Math.min(4.4, uW - 0.6);
    const zStart = -D / 2 + 3.25;
    const zStep = (D / 2 - 0.75 - zStart) / Math.max(1, rows - 1);

    for (let r = 0; r < rows; r++) {
      const rz = rows === 1 ? 0.5 : zStart + r * zStep;
      addBox(group, rowW, 2.05, 0.58, uCenterX, 1.025, rz, r % 2 === 0 ? S.steelCabinet : S.steelCabinetDark, true, true);
      // 彩色公文夾與標籤條
      const segs = 6;
      for (let i = 0; i < segs; i++) {
        const bx = uCenterX - rowW * 0.42 + i * ((rowW * 0.84) / (segs - 1));
        [0.48, 0.98, 1.48].forEach((by, lv) => {
          addBox(group, rowW / segs - 0.14, 0.28, 0.62, bx, by, rz, S.books[(r + i + lv) % S.books.length], false, false);
        });
      }
    }
  }

  // (N) 教具室 aids：多排教具層架＋彩色收納箱＋幾何模型與地球儀
  function buildAidsRoom(group, roomSpec, W, D, uxMin, uxMax, uCenterX, doorSign, S) {
    buildFrontBoard(group, roomSpec, W, D, uCenterX, S, { frameMat: S.chairBlue });
    const uW = uxMax - uxMin;

    // 3 排開放式金屬教具層架
    const rackW = Math.min(4.2, uW - 0.8);
    const zPositions = D >= 8.0 ? [-D / 2 + 2.4, 0.2, D / 2 - 1.1] : [-D / 2 + 2.3, D / 2 - 1.1];
    zPositions.forEach((rz, rIdx) => {
      // 四根鋼架立柱＋四層層板
      [[-rackW / 2 + 0.04, -0.26], [rackW / 2 - 0.04, -0.26], [-rackW / 2 + 0.04, 0.26], [rackW / 2 - 0.04, 0.26]].forEach(([ox, oz]) => {
        addBox(group, 0.05, 1.95, 0.05, uCenterX + ox, 0.975, rz + oz, S.metalDark, false, true);
      });
      [0.20, 0.72, 1.24, 1.76].forEach((sy, lv) => {
        addBox(group, rackW, 0.04, 0.56, uCenterX, sy, rz, S.woodLight, false, true);
        // 層架上彩色教具箱與立體幾何模型
        for (let k = 0; k < 5; k++) {
          const kx = uCenterX - rackW * 0.38 + k * ((rackW * 0.76) / 4);
          if ((rIdx + lv + k) % 3 === 0) {
            addSphere(group, 0.15, kx, sy + 0.18, rz, S.kinderColors[(rIdx + k) % S.kinderColors.length]);
          } else {
            addBox(group, 0.42, 0.28, 0.42, kx, sy + 0.16, rz, S.kinderColors[(rIdx + lv + k) % S.kinderColors.length], false, false);
          }
        }
      });
    });
  }

  // (O) 體育器材室 pe：滾輪球車（籃球／足球／排球）＋器材架＋三角錐＋呼拉圈＋體操墊
  function buildPeRoom(group, roomSpec, W, D, uxMin, uxMax, uCenterX, doorSign, S) {
    buildFrontBoard(group, roomSpec, W, D, uCenterX, S, { frameMat: S.coneOrange });
    const uW = uxMax - uxMin;

    // 2 座金屬網格球車（裝滿籃球、足球、排球）
    const cartZs = [-D / 2 + 2.35, -D / 2 + 4.35];
    const cartX = uCenterX - (doorSign < 0 ? 0.85 : -0.85);
    cartZs.forEach((cz, idx) => {
      if (cz > D / 2 - 1.2) return;
      // 球車外框
      addBox(group, 1.15, 0.05, 0.82, cartX, 0.18, cz, S.metalDark, false, true);
      [[-0.55, -0.39], [0.55, -0.39], [-0.55, 0.39], [0.55, 0.39]].forEach(([ox, oz]) => {
        addBox(group, 0.045, 0.88, 0.045, cartX + ox, 0.56, cz + oz, S.metalDark, false, false);
      });
      addBox(group, 1.15, 0.04, 0.04, cartX, 0.98, cz - 0.39, S.metalDark, false, false);
      addBox(group, 1.15, 0.04, 0.04, cartX, 0.98, cz + 0.39, S.metalDark, false, false);
      addBox(group, 0.04, 0.04, 0.82, cartX - 0.55, 0.98, cz, S.metalDark, false, false);
      addBox(group, 0.04, 0.04, 0.82, cartX + 0.55, 0.98, cz, S.metalDark, false, false);

      // 球車內滿滿兩層球類
      const ballMats = idx === 0 ? [S.ballBasket, S.ballBasket, S.ballVolley] : [S.ballSoccer, S.ballVolley, S.ballBasket];
      for (let bx = -1; bx <= 1; bx++) {
        for (let bz = -1; bz <= 1; bz++) {
          const m1 = ballMats[(bx + bz + 4) % ballMats.length];
          addSphere(group, 0.14, cartX + bx * 0.30, 0.34, cz + bz * 0.22, m1);
          if ((bx + bz) % 2 === 0) {
            addSphere(group, 0.14, cartX + bx * 0.26, 0.62, cz + bz * 0.18, ballMats[(bx + 2) % ballMats.length]);
          }
        }
      }
    });

    // 靠窗側多層體育器材層架（三角錐＋呼拉圈）
    const rackX = doorSign < 0 ? uxMax - 0.48 : uxMin + 0.48;
    const rackD = Math.min(4.2, D - 2.4);
    addBox(group, 0.56, 0.04, rackD, rackX, 0.65, 0.1, S.steelCabinet, false, true);
    addBox(group, 0.56, 0.04, rackD, rackX, 1.35, 0.1, S.steelCabinet, false, true);
    [-rackD / 2 + 0.08, rackD / 2 - 0.08].forEach((oz) => {
      addBox(group, 0.06, 1.85, 0.06, rackX, 0.925, 0.1 + oz, S.metalDark, false, false);
    });
    // 橘色三角錐列
    for (let i = 0; i < 6; i++) {
      const cz = -rackD * 0.38 + i * ((rackD * 0.76) / 5);
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.34, 10), S.coneOrange);
      cone.position.set(rackX, 0.84, 0.1 + cz);
      group.add(cone);
    }
    // 彩色呼拉圈（TorusGeometry）
    for (let i = 0; i < 4; i++) {
      const hoop = new THREE.Mesh(
        new THREE.TorusGeometry(0.32, 0.025, 8, 20),
        S.kinderColors[i % S.kinderColors.length]
      );
      hoop.position.set(rackX, 1.66, -0.6 + i * 0.42);
      hoop.rotation.y = Math.PI / 2;
      group.add(hoop);
    }

    // 後牆藍色摺疊體操軟墊堆疊
    for (let m = 0; m < 3; m++) {
      addBox(group, 2.2, 0.16, 1.05, uCenterX, 0.08 + m * 0.17, D / 2 - 0.72, S.matBlue, true, true);
    }
  }

  // (P) 一般班級 class / 英語教室 english / 課照教室 afterschool
  function buildStandardClassroom(group, roomSpec, W, D, uxMin, uxMax, uCenterX, doorSign, S) {
    const type = roomSpec.type || 'class';
    buildFrontBoard(group, roomSpec, W, D, uCenterX, S);
    buildPodiumAndLectern(group, D, uCenterX, W, S, doorSign);

    const uW = uxMax - uxMin;
    const chairMat = type === 'english' ? S.chairBlue : type === 'afterschool' ? S.chairGreen : S.woodWarm;

    // 依可用寬深自動計算整齊課桌椅行列（預留足夠走道與門洞淨空）
    const cols = uW >= 5.2 ? 4 : 3;
    const rows = D >= 8.2 ? 4 : 3;
    const xSpread = Math.min(uW - 1.0, (cols - 1) * 1.28);
    const zStart = -D / 2 + 2.25;
    const zEnd = D / 2 - 1.35;
    const zStep = rows > 1 ? Math.min(1.48, (zEnd - zStart) / (rows - 1)) : 0;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const dx = cols > 1 ? uCenterX - xSpread / 2 + (c / (cols - 1)) * xSpread : uCenterX;
        const dz = zStart + r * zStep;
        buildStudentDeskChair(group, dx, dz, S, chairMat);
        // 偶爾在桌上放課本增添真實教室感
        if ((r + c) % 3 === 0) {
          addBox(group, 0.24, 0.025, 0.18, dx + 0.08, 0.715, dz - 0.04, S.books[(r * 3 + c) % S.books.length], false, false);
        }
      }
    }

    // 後牆班級低矮書櫃／置物櫃與佈告欄
    const cabW = Math.min(3.8, uW - 0.8);
    const cabZ = D / 2 - 0.36;
    buildBookshelf(group, uCenterX, cabZ, cabW, 1.02, 0.36, S, false, type.length + (roomSpec.name || '').length);

    // 後牆上方彩色佈告欄（懸掛牆飾標記 noCollide，不影響通行）
    const bulletinGroup = markNoCollide(new THREE.Group());
    addBox(bulletinGroup, cabW, 0.96, 0.05, uCenterX, 1.88, D / 2 - 0.15, S.woodFrame, false, false);
    addBox(bulletinGroup, cabW - 0.12, 0.84, 0.06, uCenterX, 1.88, D / 2 - 0.16, type === 'english' ? S.bedSheetBlue : S.creamPaper, false, false);
    // 佈告欄上貼著幾張彩色作品紙
    for (let i = 0; i < 4; i++) {
      const px = uCenterX - cabW * 0.34 + i * (cabW * 0.22);
      addBox(bulletinGroup, 0.42, 0.52, 0.02, px, 1.88, D / 2 - 0.19, S.kinderColors[i % S.kinderColors.length], false, false);
    }
    group.add(bulletinGroup);
  }

  // ---------------------------------------------------------------------------
  // 主進入點：window.CampusApp.buildRoomInterior(parent, roomSpec, mats)
  // ---------------------------------------------------------------------------
  window.CampusApp.buildRoomInterior = function (parent, roomSpec, mats) {
    if (!parent || !roomSpec) return null;

    const S = getSharedMats(mats);
    const orient = roomSpec.orient || 'EW';
    const lenX = roomSpec.lenX || 9.0;
    const lenZ = roomSpec.lenZ || 7.5;
    const cx = roomSpec.cx || 0;
    const baseY = roomSpec.baseY || 0;
    const cz = roomSpec.cz || 0;
    const type = roomSpec.type || 'class';

    // 建立標準化局部群組：
    // 局部 -lz 永遠為前牆（黑板／銀幕面向 +lz），+lz 永遠為後牆
    // 局部 lx = doorSign * (W / 2) 永遠為走廊開門面
    const roomGroup = new THREE.Group();
    roomGroup.name = `RoomInterior_${roomSpec.id || type}`;
    roomGroup.position.set(cx, baseY, cz);

    let W, D, doorSign;
    if (orient === 'EW') {
      // B 棟東西向：前牆在東 (+X)，走廊在北 (-Z)
      roomGroup.rotation.y = -Math.PI / 2;
      D = lenX;
      W = lenZ;
      doorSign = -1;
    } else {
      // A 棟南北向或 B 棟西端：前牆在北 (-Z)，走廊依 doorSide 決定（'W' 或 'E'）
      roomGroup.rotation.y = 0;
      D = lenZ;
      W = lenX;
      doorSign = roomSpec.doorSide === 'E' ? 1 : -1;
    }

    // 1. 走廊外牆懸掛式雙面木製班牌＋門楣平貼室名牌
    buildCorridorPlaques(roomGroup, roomSpec, W, D, doorSign, S);

    // 2. 計算室內安全可用範圍（從走廊牆中線內縮 1.75m，確保門洞內牆面淨空 >= 1.64m，進出絕不卡家具！）
    const doorClearance = 1.75;
    const windowMargin = 0.35;
    const uxMin = doorSign < 0 ? -W / 2 + doorClearance : -W / 2 + windowMargin;
    const uxMax = doorSign < 0 ? W / 2 - windowMargin : W / 2 - doorClearance;
    const uCenterX = (uxMin + uxMax) / 2;

    // 3. 依 18 種 type 建構專屬黑板與差異化室內家具
    switch (type) {
      case 'science':
        buildScienceRoom(roomGroup, roomSpec, W, D, uxMin, uxMax, uCenterX, doorSign, S);
        break;
      case 'library':
        buildLibraryRoom(roomGroup, roomSpec, W, D, uxMin, uxMax, uCenterX, doorSign, S);
        break;
      case 'computer':
        buildComputerRoom(roomGroup, roomSpec, W, D, uxMin, uxMax, uCenterX, doorSign, S);
        break;
      case 'music':
        buildMusicRoom(roomGroup, roomSpec, W, D, uxMin, uxMax, uCenterX, doorSign, S);
        break;
      case 'art':
        buildArtRoom(roomGroup, roomSpec, W, D, uxMin, uxMax, uCenterX, doorSign, S);
        break;
      case 'health':
        buildHealthRoom(roomGroup, roomSpec, W, D, uxMin, uxMax, uCenterX, doorSign, S);
        break;
      case 'kinder':
        buildKinderRoom(roomGroup, roomSpec, W, D, uxMin, uxMax, uCenterX, doorSign, S);
        break;
      case 'principal':
        buildPrincipalRoom(roomGroup, roomSpec, W, D, uxMin, uxMax, uCenterX, doorSign, S);
        break;
      case 'office':
        buildOfficeRoom(roomGroup, roomSpec, W, D, uxMin, uxMax, uCenterX, doorSign, S);
        break;
      case 'duty':
        buildDutyRoom(roomGroup, roomSpec, W, D, uxMin, uxMax, uCenterX, doorSign, S);
        break;
      case 'meeting':
        buildMeetingRoom(roomGroup, roomSpec, W, D, uxMin, uxMax, uCenterX, doorSign, S);
        break;
      case 'av':
        buildAvRoom(roomGroup, roomSpec, W, D, uxMin, uxMax, uCenterX, doorSign, S);
        break;
      case 'archive':
        buildArchiveRoom(roomGroup, roomSpec, W, D, uxMin, uxMax, uCenterX, doorSign, S);
        break;
      case 'aids':
        buildAidsRoom(roomGroup, roomSpec, W, D, uxMin, uxMax, uCenterX, doorSign, S);
        break;
      case 'pe':
        buildPeRoom(roomGroup, roomSpec, W, D, uxMin, uxMax, uCenterX, doorSign, S);
        break;
      case 'english':
      case 'afterschool':
      case 'class':
      default:
        buildStandardClassroom(roomGroup, roomSpec, W, D, uxMin, uxMax, uCenterX, doorSign, S);
        break;
    }

    parent.add(roomGroup);
    return roomGroup;
  };
})();
