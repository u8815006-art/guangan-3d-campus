/**
 * 廣安國小 3D 虛擬校園 — 主引擎（漫遊模式 / 1:100 模型俯瞰 / 藍晒傳送 / 日照系統）
 */
(function () {
  const container = document.getElementById('canvas-container');

  // 1. 渲染器與場景初始化
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x8bc6f2);
  scene.fog = new THREE.FogExp2(0xaed4f2, 0.0042);

  const camera = new THREE.PerspectiveCamera(58, window.innerWidth / window.innerHeight, 0.15, 420);

  // 2. 光照與屏東晴空系統（支援 早晨 / 正午晴空 / 放學黃昏 三段切換）
  const hemiLight = new THREE.HemisphereLight(0xcbe8ff, 0x6f7f56, 0.72);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xfff6e5, 1.35);
  sunLight.position.set(55, 78, 38);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.width = 2048;
  sunLight.shadow.mapSize.height = 2048;
  sunLight.shadow.camera.near = 10;
  sunLight.shadow.camera.far = 220;
  const d = 88;
  sunLight.shadow.camera.left = -d;
  sunLight.shadow.camera.right = d;
  sunLight.shadow.camera.top = d;
  sunLight.shadow.camera.bottom = -d;
  sunLight.shadow.bias = -0.0006;
  scene.add(sunLight);

  const fillLight = new THREE.DirectionalLight(0xaad0ff, 0.35);
  fillLight.position.set(-45, 32, -40);
  scene.add(fillLight);

  // 程序化蓬鬆白雲群（純幾何點綴屏東藍天）
  const cloudGroup = new THREE.Group();
  const cloudMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.78 });
  [
    [-85, 58, -95, 1.4], [-25, 64, -110, 1.8], [45, 55, -80, 1.3],
    [-110, 52, 15, 1.5], [75, 62, 40, 1.6], [-40, 68, 70, 1.4]
  ].forEach(([cx, cy, cz, sc]) => {
    const cg = new THREE.Group();
    cg.position.set(cx, cy, cz);
    [[0, 0, 0, 8], [7, -1, 1, 6], [-7, -1, -1, 6.2], [2, 2.5, -1, 5.5]].forEach(([bx, by, bz, r]) => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(r * sc, 10, 8), cloudMat);
      m.scale.set(1.4, 0.55, 0.9);
      m.position.set(bx * sc, by * sc, bz * sc);
      cg.add(m);
    });
    cloudGroup.add(cg);
  });
  scene.add(cloudGroup);

  // 3. 建立程序化材質、廣安國小 3 層樓校舍、校園戶外景觀與實體碰撞防穿牆系統
  const textures = window.CampusApp.createTextures();
  const building = window.CampusApp.buildSchoolBuilding(scene, textures);
  const grounds = window.CampusApp.buildCampusGrounds(scene, textures);
  const collisionSystem = typeof window.CampusApp.createCollisionSystem === 'function'
    ? window.CampusApp.createCollisionSystem(building.root, grounds.root)
    : null;

  // 4. 狀態管理：漫遊模式 vs 1:100 模型俯瞰模式
  const EYE_H = 1.68;
  const FLOOR_Y = { 1: 0.45, 2: 4.05, 3: 7.65 };

  const state = {
    mode: 'walk', // 'walk' | 'model'
    floor: 1,
    stairFlight: null, // null | '1to2' | '2to3'
    collisionEnabled: true, // 預設開啟實體碰撞防穿牆
    cutaway: 'all', // 'all' | '3' | '2' | '1'
    timeOfDay: 'noon',
    pos: new THREE.Vector3(33.2, EYE_H + 0.1, 0),
    yaw: Math.PI / 2,  // +PI/2 看向 -X（正對校門雙柱與白色羅馬圓柱玄關！）
    pitch: 0.05,
    keys: {},
    joyX: 0,
    joyY: 0,
    dragging: false,
    lastMouseX: 0,
    lastMouseY: 0,
    tween: null
  };

  // OrbitControls（僅在 1:100 模型模式啟用）
  const orbit = new THREE.OrbitControls(camera, renderer.domElement);
  orbit.enableDamping = true;
  orbit.dampingFactor = 0.07;
  orbit.maxPolarAngle = Math.PI * 0.47;
  orbit.minDistance = 18;
  orbit.maxDistance = 165;
  orbit.target.set(-22, 4, -22);
  orbit.enabled = false;

  // 5. 經典地標與語境導覽卡片資料（依空拍圖與 115.04.20 最新平面圖更新）
  const LANDMARKS = [
    { id: 'gate', name: '廣安國小正門', desc: '洗石子大門柱（左花瓣校徽、右圓鐘雕塑）與紅黃格紋迎賓廣場，正前方是經典白色四柱羅馬玄關門廊。', x: 33.2, z: 0, floor: 1, yaw: Math.PI / 2, r: 9 },
    { id: 'lobby', name: '一樓中廊穿堂', desc: '挑高二層的寬敞穿堂，懸掛「禮義廉恥」匾額與木製休憩桌，正後方是迎賓寬大主樓梯。', x: 2.5, z: 0, floor: 1, yaw: Math.PI / 2, r: 7 },
    { id: 'covered', name: '一樓風雨操場', desc: 'B 棟一樓整排通透柱廊，橫樑高掛彩色 SDGs 永續發展標語，晴雨皆宜的校園活動廣場。', x: -30.5, z: 0, floor: 1, yaw: -Math.PI / 2, r: 12 },
    { id: 'garden', name: '廣園生態池與彩虹橋', desc: '2005 年廣安團隊打造的校園秘密花園：紅瓦牌樓、牛車輪石臼水景、蓮花池彩虹小橋與紅瓦涼亭。', x: 15.5, z: -11.5, floor: 1, yaw: 0.2, r: 10 },
    { id: 'playground', name: '遊戲器材區與跳遠場', desc: 'A 棟北側擁有綠龜屋頂溜滑梯、雙座鞦韆、以及緊鄰操場的紅土跳遠助跑道與沙坑。', x: -1.8, z: -44.5, floor: 1, yaw: 0, r: 9 },
    { id: 'basketball', name: '東北角戶外籃球場', desc: '位於遊戲器材區北側近側門，配備兩座標準籃球架，靠廣志街圍牆側設有獨輪車練習牆與藍色護網，也是獨輪車舞龍表演主場！', x: 1.4, z: -41.6, areaCenter: { x: 11.2, z: -55.5 }, floor: 1, yaw: -0.66, r: 14 },
    { id: 'sprint100', name: '百米直線跑道(通廚房)', desc: '司令台前的 7 道 100 公尺直線跑道一路向南貫穿 B 棟西端旁，直接連通到非營利幼兒園廚房前面！中央綜合球場僅有地面白線。', x: -61.2, z: 8.5, floor: 1, yaw: 0, r: 16 },
    { id: 'stage', name: '操場司令台與國旗桿', desc: '位於百米直道外側的紅白棚司令台，後方彩繪圍牆外是一整排屏東萬丹高聳檳榔樹林。', x: -62.0, z: -37.5, floor: 1, yaw: -Math.PI / 2, r: 9 },
    { id: 'lab2', name: '二樓自然教室 (A棟)', desc: '依據 115 年最新平面圖位於 A 棟二樓北端（鄰近圖書室），配備深色科學實驗桌、黑板與標本櫃。', x: -0.7, z: -25.0, floor: 2, yaw: 0, r: 7 },
    { id: 'corridor3', name: '三樓五甲花磚走廊', desc: 'B 棟三樓白磚框深紅鏤空花磚景觀走廊，緊鄰五甲、六甲、音樂教室，俯瞰操場與百米直道一覽無遺。', x: -24.0, z: -5.2, floor: 3, yaw: 0.25, r: 12 }
  ];

  // 判斷目前是否在建築 1F 抬高基座內（含 A 棟正面翼西側走廊與 B 棟西端連通走廊至樓梯與廁所）
  function isInsideBuildingFootprint(x, z) {
    const inFrontWing = x >= -7.3 && x <= 8.5 && z >= -14.0 && z <= 14.0;
    const inNorthWing = x >= -7.3 && x <= 3.3 && z >= -39.0 && z <= -13.5;
    const inMainWing = x >= -45.0 && x <= -4.5 && z >= -6.5 && z <= 6.5;
    const inWestWing = x >= -55.0 && x <= -44.2 && z >= -6.5 && z <= 12.6;
    return inFrontWing || inNorthWing || inMainWing || inWestWing;
  }

  // 計算漫遊模式的目標地面高度（支援中央主樓梯 1F ↔ 2F ↔ 3F 連續順暢上下樓！）
  function computeGroundY(x, z, curFloor) {
    // 中央主樓梯區間（對齊 building.js：1F→2F X∈[-7.25,-4.15]、2F→3F X∈[-7.35,-4.35]、Z∈[-1.5,+1.5]）
    if (x >= -7.45 && x <= -4.10 && z >= -1.55 && z <= 1.55) {
      if (!state.stairFlight) {
        if (curFloor === 1) {
          state.stairFlight = '1to2';
        } else if (curFloor === 3) {
          state.stairFlight = '2to3';
        } else if (curFloor === 2) {
          // 2F 由西側梯口進梯往下走回 1F；由東側走廊進梯往上走到 3F
          state.stairFlight = x < -5.8 ? '1to2' : '2to3';
        }
      }
      if (state.stairFlight === '1to2') {
        const t = Math.max(0, Math.min(1, (-4.15 - x) / 3.10));
        if (t > 0.92 && state.floor !== 2) {
          state.floor = 2;
          updateFloorButtonsUI();
          blueprintApi.setFloor(2);
        } else if (t < 0.08 && state.floor !== 1) {
          state.floor = 1;
          updateFloorButtonsUI();
          blueprintApi.setFloor(1);
        }
        return FLOOR_Y[1] + t * 3.6;
      }
      if (state.stairFlight === '2to3') {
        const t = Math.max(0, Math.min(1, (-4.35 - x) / 3.00));
        if (t > 0.92 && state.floor !== 3) {
          state.floor = 3;
          updateFloorButtonsUI();
          blueprintApi.setFloor(3);
        } else if (t < 0.08 && state.floor !== 2) {
          state.floor = 2;
          updateFloorButtonsUI();
          blueprintApi.setFloor(2);
        }
        return FLOOR_Y[2] + t * 3.6;
      }
    } else {
      state.stairFlight = null;
    }

    if (curFloor === 1) {
      return isInsideBuildingFootprint(x, z) ? FLOOR_Y[1] : 0;
    }
    // 2F 或 3F：維持該樓層高程（防穿牆模式下女兒牆與護欄會安全阻擋防止掉樓）
    return FLOOR_Y[curFloor] || 0;
  }

  // 6. 平滑傳送函式（點擊藍晒平面圖或快捷地標時觸發）
  function teleportTo({ x, z, floor, yaw, label }) {
    const targetFloor = floor || 1;
    // 若點選戶外區域（操場、廣園、校門），自動切換到 1F 地面
    const isOutdoor = !isInsideBuildingFootprint(x, z);
    const finalFloor = isOutdoor ? 1 : targetFloor;

    if (state.mode !== 'walk') {
      setMode('walk', false);
    }
    state.floor = finalFloor;
    state.stairFlight = null;
    if (typeof clearTapWalk === 'function') clearTapWalk();
    if (typeof isCompactScreen === 'function' && isCompactScreen() && typeof closeCompactOverlays === 'function') {
      closeCompactOverlays();
    }
    updateFloorButtonsUI();
    blueprintApi.setFloor(finalFloor);

    const groundY = isOutdoor ? 0 : FLOOR_Y[finalFloor];
    let finalX = x;
    let finalZ = z;
    if (collisionSystem && state.collisionEnabled) {
      const safe = collisionSystem.findSafePosition(x, z, groundY);
      finalX = safe.x;
      finalZ = safe.z;
    }
    const targetPos = new THREE.Vector3(finalX, groundY + EYE_H, finalZ);
    const targetYaw = yaw !== null && yaw !== undefined ? yaw : state.yaw;

    state.tween = {
      startPos: state.pos.clone(),
      endPos: targetPos,
      startYaw: state.yaw,
      endYaw: targetYaw,
      startPitch: state.pitch,
      endPitch: 0.02,
      t: 0,
      dur: 0.55
    };

    showToast(`已傳送至：${label}`);
  }

  // 7. 切換模式：walk（校園漫遊） ↔ model（1:100 建築模型俯瞰）
  function setMode(newMode, animate = true) {
    state.mode = newMode;
    document.getElementById('btnModeWalk').classList.toggle('active', newMode === 'walk');
    document.getElementById('btnModeModel').classList.toggle('active', newMode === 'model');
    document.getElementById('cutawayPanel').style.display = newMode === 'model' ? 'flex' : 'none';
    document.getElementById('walkHint').style.display = newMode === 'walk' ? 'block' : 'none';
    document.getElementById('modelHint').style.display = newMode === 'model' ? 'block' : 'none';
    const joyEl = document.getElementById('mobileJoystick');
    const tipEl = document.getElementById('touchTip');
    if (joyEl) joyEl.style.visibility = newMode === 'walk' ? 'visible' : 'hidden';
    if (tipEl) tipEl.style.visibility = newMode === 'walk' ? 'visible' : 'hidden';
    if (typeof clearTapWalk === 'function') clearTapWalk();

    if (newMode === 'model') {
      if (typeof isCompactScreen === 'function' && isCompactScreen() && typeof closeCompactOverlays === 'function') {
        closeCompactOverlays();
      }
      orbit.enabled = true;
      state.tween = null;
      if (animate) {
        camera.position.set(44, 52, 34);
        orbit.target.set(-20, 4, -18);
        orbit.update();
      }
      showToast('已切換至 1:100 建築比例模型模式（可旋轉、縮放、切層剖視）');
    } else {
      orbit.enabled = false;
      setCutaway('all');
      showToast('已切換至第一人稱校園漫遊模式');
    }
  }

  // 8. 1:100 模型「切層剖視」（掀開屋頂看教室內部格局！）
  function setCutaway(level) {
    state.cutaway = level;
    building.floorGroups[1].visible = true;
    building.floorGroups[2].visible = level === 'all' || level === '3' || level === '2';
    building.floorGroups[3].visible = level === 'all' || level === '3';
    building.floorGroups.roof.visible = level === 'all';

    document.querySelectorAll('[data-cut]').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-cut') === level);
    });
  }

  // 9. 日照時段切換（早晨 / 屏東晴空正午 / 放學黃金夕陽）
  function setTimeOfDay(preset) {
    state.timeOfDay = preset;
    document.querySelectorAll('[data-time]').forEach((b) => {
      b.classList.toggle('active', b.getAttribute('data-time') === preset);
    });
    if (preset === 'morning') {
      scene.background.setHex(0xa8d5f5);
      scene.fog.color.setHex(0xcbe5f7);
      sunLight.color.setHex(0xfff0d4);
      sunLight.intensity = 1.18;
      sunLight.position.set(78, 36, 18);
      hemiLight.intensity = 0.78;
    } else if (preset === 'sunset') {
      scene.background.setHex(0xe89c72);
      scene.fog.color.setHex(0xedb48e);
      sunLight.color.setHex(0xffa96b);
      sunLight.intensity = 1.25;
      sunLight.position.set(-78, 22, -26);
      hemiLight.intensity = 0.62;
    } else {
      scene.background.setHex(0x82c2f2);
      scene.fog.color.setHex(0xaed4f2);
      sunLight.color.setHex(0xfff7ea);
      sunLight.intensity = 1.38;
      sunLight.position.set(55, 78, 38);
      hemiLight.intensity = 0.74;
    }
  }

  // 10. 初始化互動藍晒圖 ＋ 療癒系校景明信片藝廊與 3D 打卡浮標
  const blueprintApi = window.CampusApp.initBlueprintMap(
    document.getElementById('blueprintBody'),
    teleportTo
  );
  const galleryApi = window.CampusApp.initHealingGallery(
    scene,
    camera,
    renderer.domElement,
    teleportTo
  );

  // 11. 綁定 UI 控制項
  function updateFloorButtonsUI() {
    document.querySelectorAll('[data-floor]').forEach((b) => {
      b.classList.toggle('active', Number(b.getAttribute('data-floor')) === state.floor);
    });
  }

  document.getElementById('btnModeWalk').addEventListener('click', () => setMode('walk'));
  document.getElementById('btnModeModel').addEventListener('click', () => setMode('model'));

  function selectFloor(f) {
    state.floor = f;
    state.stairFlight = null;
    updateFloorButtonsUI();
    blueprintApi.setFloor(f);
    // 切換平面圖 SVG 後立即同步玩家指標，避免 1:100 模型模式下指標回到左上角原點
    blueprintApi.updatePlayer(state.pos.x, state.pos.z, state.yaw);
    if (state.mode === 'walk') {
      // 若目前在戶外卻切 2F/3F，自動帶到該層中廊走廊
      if (f > 1 && !isInsideBuildingFootprint(state.pos.x, state.pos.z)) {
        teleportTo({ x: -3.0, z: -5.2, floor: f, yaw: Math.PI / 2, label: `${f} 樓走廊` });
      } else {
        const nextFootY = isInsideBuildingFootprint(state.pos.x, state.pos.z) ? FLOOR_Y[f] : 0;
        if (collisionSystem && state.collisionEnabled) {
          const safe = collisionSystem.findSafePosition(state.pos.x, state.pos.z, nextFootY);
          state.pos.x = safe.x;
          state.pos.z = safe.z;
        }
        state.pos.y = nextFootY + EYE_H;
        showToast(`已切換至 ${f} 樓`);
      }
    } else {
      // 1:100 模型模式：不強制切換相機與模式，立即更新右下角平面圖並給予清楚提示
      showToast(`已切換至 ${f} 樓平面圖（1:100 模型模式，點圖上教室即可切回漫遊傳送）`);
    }
  }

  // 實體碰撞防穿牆開關（預設開啟；按頂部按鈕或 C 鍵可自由切換）
  function setCollision(enabled, silent = false) {
    state.collisionEnabled = Boolean(enabled);
    const btn = document.getElementById('btnToggleCollision');
    if (btn) {
      btn.classList.toggle('active', state.collisionEnabled);
      btn.textContent = state.collisionEnabled ? '🧱 防穿牆' : '👻 穿牆中';
    }
    if (state.collisionEnabled && collisionSystem && state.mode === 'walk') {
      const footY = state.pos.y - EYE_H;
      const safe = collisionSystem.findSafePosition(state.pos.x, state.pos.z, footY);
      state.pos.x = safe.x;
      state.pos.z = safe.z;
    }
    if (!silent) {
      showToast(
        state.collisionEnabled
          ? '已開啟實體碰撞防穿牆（按 C 鍵可切換自由穿牆）'
          : '已切換至自由穿牆模式（可穿透牆壁自由探索，按 C 鍵恢復防穿牆）'
      );
    }
  }

  const btnCollision = document.getElementById('btnToggleCollision');
  if (btnCollision) {
    btnCollision.addEventListener('click', () => setCollision(!state.collisionEnabled));
  }

  document.querySelectorAll('[data-floor]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const f = Number(btn.getAttribute('data-floor'));
      selectFloor(f);
    });
  });

  document.querySelectorAll('[data-cut]').forEach((btn) => {
    btn.addEventListener('click', () => setCutaway(btn.getAttribute('data-cut')));
  });

  document.querySelectorAll('[data-time]').forEach((btn) => {
    btn.addEventListener('click', () => setTimeOfDay(btn.getAttribute('data-time')));
  });

  // 藍晒圖展開／收合與全介面縮放控制（手機／橫屏預設收合全部視窗，視野 90% 乾淨清爽！）
  const isCompactScreen = () => window.innerWidth <= 960 || window.innerHeight <= 580;

  const headerCard = document.getElementById('headerCard');
  const btnToggleHeader = document.getElementById('btnToggleHeader');
  const headerToggleRow = document.getElementById('headerToggleRow');
  const spotsPanel = document.getElementById('spotsPanel');
  const btnToggleSpots = document.getElementById('btnToggleSpots');
  const bpPanel = document.getElementById('blueprintPanel');
  const btnBpCollapse = document.getElementById('btnBpCollapse');
  const topBar = document.getElementById('topBar');
  const btnCompactMenu = document.getElementById('btnCompactMenu');
  const btnCompactMap = document.getElementById('btnCompactMap');
  const btnCompactGallery = document.getElementById('btnCompactGallery');
  const btnCompactHide = document.getElementById('btnCompactHide');
  const btnHideHud = document.getElementById('btnHideHud');
  const restoreHudBtn = document.getElementById('restoreHudBtn');
  const btnMobileSpots = document.getElementById('btnMobileSpots');

  function setHeaderCollapsed(collapsed) {
    headerCard.classList.toggle('collapsed', collapsed);
    btnToggleHeader.textContent = collapsed ? '▾' : '▴';
  }
  headerToggleRow.addEventListener('click', (e) => {
    e.stopPropagation();
    setHeaderCollapsed(!headerCard.classList.contains('collapsed'));
  });

  btnToggleSpots.addEventListener('click', () => {
    const collapsed = spotsPanel.classList.toggle('collapsed');
    btnToggleSpots.textContent = collapsed ? '▾' : '▴';
  });

  document.getElementById('btnBpToggleSize').addEventListener('click', () => {
    bpPanel.classList.toggle('expanded');
  });

  function closeCompactOverlays() {
    topBar.classList.remove('drawer-open');
    bpPanel.classList.remove('mobile-show');
    spotsPanel.classList.remove('mobile-show');
    btnCompactMenu.classList.remove('active');
    btnCompactMap.classList.remove('active');
  }

  btnBpCollapse.addEventListener('click', () => {
    if (isCompactScreen()) {
      bpPanel.classList.remove('mobile-show');
      btnCompactMap.classList.remove('active');
    } else {
      const collapsed = bpPanel.classList.toggle('collapsed');
      btnBpCollapse.textContent = collapsed ? '展開' : '－';
    }
  });

  btnCompactMenu.addEventListener('click', () => {
    const willOpen = !topBar.classList.contains('drawer-open');
    closeCompactOverlays();
    if (willOpen) {
      topBar.classList.add('drawer-open');
      btnCompactMenu.classList.add('active');
    }
  });

  btnCompactMap.addEventListener('click', () => {
    const willOpen = !bpPanel.classList.contains('mobile-show');
    closeCompactOverlays();
    if (willOpen) {
      bpPanel.classList.remove('collapsed');
      bpPanel.classList.add('mobile-show');
      btnCompactMap.classList.add('active');
    }
  });

  btnCompactGallery.addEventListener('click', () => {
    closeCompactOverlays();
    galleryApi.openModal();
  });

  if (btnMobileSpots) {
    btnMobileSpots.addEventListener('click', () => {
      const willOpen = !spotsPanel.classList.contains('mobile-show');
      closeCompactOverlays();
      if (willOpen) {
        spotsPanel.classList.remove('collapsed');
        spotsPanel.classList.add('mobile-show');
      }
    });
  }

  function setHudHidden(hidden) {
    document.body.classList.toggle('hud-hidden', hidden);
    if (hidden) closeCompactOverlays();
  }
  btnHideHud.addEventListener('click', () => setHudHidden(true));
  btnCompactHide.addEventListener('click', () => setHudHidden(true));
  restoreHudBtn.addEventListener('click', () => setHudHidden(false));

  // 手機／橫屏初始化：自動將左上角資訊卡縮成迷你膠囊，畫面 90% 無遮擋！
  if (isCompactScreen()) {
    setHeaderCollapsed(true);
  }

  // 快捷景點傳送清單
  const quickList = document.getElementById('quickSpots');
  LANDMARKS.forEach((lm) => {
    const btn = document.createElement('button');
    btn.className = 'spot-chip';
    btn.textContent = lm.name;
    btn.addEventListener('click', () => {
      if (isCompactScreen()) closeCompactOverlays();
      teleportTo({ x: lm.x, z: lm.z, floor: lm.floor, yaw: lm.yaw, label: lm.name });
    });
    quickList.appendChild(btn);
  });

  // Toast 通知
  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
  }

  // 12. 鍵盤、真雙指獨立觸控（左手搖桿＋右手轉視角互不搶焦點）與「輕點地板自動行走（Tap-to-Walk）」
  window.addEventListener('keydown', (e) => {
    state.keys[e.code] = true;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === '1' || e.key === '2' || e.key === '3') {
      const f = Number(e.key);
      document.querySelector(`[data-floor="${f}"]`)?.click();
    } else if (e.key.toLowerCase() === 'm') {
      setMode(state.mode === 'walk' ? 'model' : 'walk');
    } else if (e.key.toLowerCase() === 'c') {
      setCollision(!state.collisionEnabled);
    }
  });
  window.addEventListener('keyup', (e) => {
    state.keys[e.code] = false;
  });

  // 輕點地板自動行走目標光環（琥珀金呼吸圈）
  const tapMarkerGroup = new THREE.Group();
  const tapRingMat = new THREE.MeshBasicMaterial({ color: 0xffd97d, side: THREE.DoubleSide, transparent: true, opacity: 0.88 });
  const tapRing = new THREE.Mesh(new THREE.RingGeometry(0.32, 0.52, 28), tapRingMat);
  tapRing.rotation.x = -Math.PI / 2;
  tapMarkerGroup.add(tapRing);
  const tapDot = new THREE.Mesh(new THREE.CircleGeometry(0.16, 18), tapRingMat);
  tapDot.rotation.x = -Math.PI / 2;
  tapMarkerGroup.add(tapDot);
  tapMarkerGroup.visible = false;
  scene.add(tapMarkerGroup);

  const walkRaycaster = new THREE.Raycaster();
  const walkPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const walkHit = new THREE.Vector3();
  state.tapTarget = null;

  function clearTapWalk() {
    state.tapTarget = null;
    tapMarkerGroup.visible = false;
  }

  // 右手／滑鼠視角拖曳（獨立追蹤 lookPointerId，絕不和左手搖桿衝突！）
  const canvasEl = renderer.domElement;
  let lookPointerId = null;
  let lookStartX = 0, lookStartY = 0, lookDownTime = 0, lookMoved = 0;

  canvasEl.addEventListener('pointerdown', (e) => {
    if (state.mode !== 'walk') return;
    if (lookPointerId !== null) return;
    lookPointerId = e.pointerId;
    state.dragging = true;
    state.lastMouseX = e.clientX;
    state.lastMouseY = e.clientY;
    lookStartX = e.clientX;
    lookStartY = e.clientY;
    lookDownTime = performance.now();
    lookMoved = 0;
    try { canvasEl.setPointerCapture(e.pointerId); } catch (_) {}
  });
  canvasEl.addEventListener('pointermove', (e) => {
    if (e.pointerId !== lookPointerId || !state.dragging || state.mode !== 'walk') return;
    const dx = e.clientX - state.lastMouseX;
    const dy = e.clientY - state.lastMouseY;
    state.lastMouseX = e.clientX;
    state.lastMouseY = e.clientY;
    lookMoved += Math.hypot(dx, dy);
    const sensX = e.pointerType === 'touch' ? 0.0052 : 0.0042;
    const sensY = e.pointerType === 'touch' ? 0.0042 : 0.0035;
    // 觸控自然直覺：手指往左滑＝畫面往左捲（向右看）
    const sign = e.pointerType === 'touch' ? 1 : -1;
    state.yaw += sign * dx * sensX;
    state.pitch = Math.max(-0.85, Math.min(0.85, state.pitch + sign * dy * sensY));
  });
  function endLookPointer(e) {
    if (e.pointerId !== lookPointerId) return;
    const elapsedTap = performance.now() - lookDownTime;
    const wasQuickTap = lookMoved < 10 && elapsedTap < 320;
    lookPointerId = null;
    state.dragging = false;

    // 輕點 3D 地板 -> 自動走過去（Tap-to-Walk）！
    if (wasQuickTap && state.mode === 'walk' && !state.tween) {
      if (isCompactScreen()) closeCompactOverlays();
      const rect = canvasEl.getBoundingClientRect();
      const ndc = new THREE.Vector2(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1
      );
      walkRaycaster.setFromCamera(ndc, camera);
      const curFloorY = state.pos.y - EYE_H;
      walkPlane.constant = -curFloorY;
      if (walkRaycaster.ray.intersectPlane(walkPlane, walkHit)) {
        const dist = Math.hypot(walkHit.x - state.pos.x, walkHit.z - state.pos.z);
        if (dist > 0.9 && dist < 42) {
          const tx = Math.max(-71, Math.min(35, walkHit.x));
          const tz = Math.max(-74, Math.min(21.5, walkHit.z));
          state.tapTarget = { x: tx, z: tz };
          tapMarkerGroup.position.set(tx, curFloorY + 0.08, tz);
          tapMarkerGroup.visible = true;
        }
      }
    }
  }
  canvasEl.addEventListener('pointerup', endLookPointer);
  canvasEl.addEventListener('pointercancel', endLookPointer);

  // 手機／平板左手虛擬搖桿（獨立追蹤 joyPointerId，可邊走邊用右手轉視角！）
  const joyZone = document.getElementById('mobileJoystick');
  const joyKnob = document.getElementById('joyKnob');
  let joyPointerId = null;
  let joyOrigin = { x: 0, y: 0 };

  function updateJoyFromPointer(clientX, clientY) {
    const maxR = 32;
    let dx = clientX - joyOrigin.x;
    let dy = clientY - joyOrigin.y;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }
    joyKnob.style.transform = `translate(${dx}px, ${dy}px)`;
    const normX = dx / maxR;
    const normY = dy / maxR;
    state.joyX = Math.abs(normX) < 0.08 ? 0 : normX;
    state.joyY = Math.abs(normY) < 0.08 ? 0 : normY;
  }

  joyZone.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    if (joyPointerId !== null) return;
    clearTapWalk();
    joyPointerId = e.pointerId;
    const r = joyZone.getBoundingClientRect();
    joyOrigin = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    try { joyZone.setPointerCapture(e.pointerId); } catch (_) {}
    updateJoyFromPointer(e.clientX, e.clientY);
  });
  joyZone.addEventListener('pointermove', (e) => {
    if (e.pointerId !== joyPointerId) return;
    e.stopPropagation();
    updateJoyFromPointer(e.clientX, e.clientY);
  });
  function resetJoy(e) {
    if (e && e.pointerId !== joyPointerId) return;
    joyPointerId = null;
    state.joyX = 0;
    state.joyY = 0;
    joyKnob.style.transform = 'translate(0px, 0px)';
  }
  joyZone.addEventListener('pointerup', resetJoy);
  joyZone.addEventListener('pointercancel', resetJoy);

  // 視窗縮放自適應
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  // 13. 更新目前地標導覽卡片
  let lastLandmarkId = '';
  function updateLandmarkCard() {
    let closest = null;
    let bestD = Infinity;
    const playerInside = isInsideBuildingFootprint(state.pos.x, state.pos.z);
    for (const lm of LANDMARKS) {
      if (lm.floor !== state.floor) continue;
      // 玩家位於校舍建築內時，不誤配戶外地標（如 A 棟北端廁所／走廊不再誤判成戶外籃球場）
      if (playerInside && !isInsideBuildingFootprint(lm.x, lm.z)) continue;
      let d = Math.hypot(state.pos.x - lm.x, state.pos.z - lm.z);
      if (lm.areaCenter) {
        d = Math.min(d, Math.hypot(state.pos.x - lm.areaCenter.x, state.pos.z - lm.areaCenter.z));
      }
      if (d < lm.r && d < bestD) {
        bestD = d;
        closest = lm;
      }
    }
    const id = closest ? closest.id : `floor_${state.floor}`;
    if (id !== lastLandmarkId) {
      lastLandmarkId = id;
      const titleEl = document.getElementById('locTitle');
      const descEl = document.getElementById('locDesc');
      const miniTitleEl = document.getElementById('headerMiniTitle');
      if (closest) {
        const labelText = `${closest.name}（${state.floor}F）`;
        titleEl.textContent = labelText;
        if (miniTitleEl) miniTitleEl.textContent = `📍 ${labelText}`;
        descEl.textContent = closest.desc;
      } else {
        const labelText = `廣安國小校園漫步（${state.floor}F）`;
        titleEl.textContent = labelText;
        if (miniTitleEl) miniTitleEl.textContent = `📍 ${labelText}`;
        descEl.textContent = '拖曳畫面環顧四周，輕點地板自動走路或點 115 年平面圖傳送至各棟教室與操場。';
      }
    }
  }

  // 14. 主動畫迴圈
  const clock = new THREE.Clock();
  const euler = new THREE.Euler(0, 0, 0, 'YXZ');

  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(0.05, clock.getDelta());
    const elapsed = clock.elapsedTime;

    // 細微動態：白雲緩慢飄過、司令台國旗迎風飄揚
    cloudGroup.position.x = Math.sin(elapsed * 0.025) * 14;
    if (grounds.flag) {
      grounds.flag.rotation.y = Math.sin(elapsed * 3.2) * 0.16;
    }
    galleryApi.update(elapsed, state.pos, state.floor);

    if (state.mode === 'walk') {
      if (state.tween) {
        state.tween.t += dt / state.tween.dur;
        const k = Math.min(1, state.tween.t);
        const ease = 1 - Math.pow(1 - k, 3);
        state.pos.lerpVectors(state.tween.startPos, state.tween.endPos, ease);
        state.yaw = state.tween.startYaw + (state.tween.endYaw - state.tween.startYaw) * ease;
        state.pitch = state.tween.startPitch + (state.tween.endPitch - state.tween.startPitch) * ease;
        if (k >= 1) state.tween = null;
      } else {
        // 鍵盤與虛擬搖桿移動（類比力道控制速度）
        let moveF = 0, moveR = 0;
        if (state.keys['KeyW'] || state.keys['ArrowUp']) moveF += 1;
        if (state.keys['KeyS'] || state.keys['ArrowDown']) moveF -= 1;
        if (state.keys['KeyD'] || state.keys['ArrowRight']) moveR += 1;
        if (state.keys['KeyA'] || state.keys['ArrowLeft']) moveR -= 1;
        moveF -= state.joyY;
        moveR += state.joyX;

        const baseSpeed = (state.keys['ShiftLeft'] || state.keys['ShiftRight']) ? 13.5 : 7.2;
        const inputMag = Math.min(1, Math.hypot(moveF, moveR));
        if (inputMag > 0.02) {
          clearTapWalk();
          const fwdX = -Math.sin(state.yaw);
          const fwdZ = -Math.cos(state.yaw);
          const rightX = Math.cos(state.yaw);
          const rightZ = -Math.sin(state.yaw);
          const vx = fwdX * moveF + rightX * moveR;
          const vz = fwdZ * moveF + rightZ * moveR;
          const len = Math.hypot(vx, vz) || 1;
          const stepSpeed = baseSpeed * inputMag;
          const rawNextX = state.pos.x + (vx / len) * stepSpeed * dt;
          const rawNextZ = state.pos.z + (vz / len) * stepSpeed * dt;
          if (state.collisionEnabled && collisionSystem) {
            const footY = state.pos.y - EYE_H;
            const resolved = collisionSystem.resolveMove(state.pos.x, state.pos.z, rawNextX, rawNextZ, footY);
            state.pos.x = resolved.x;
            state.pos.z = resolved.z;
          } else {
            state.pos.x = Math.max(-71.5, Math.min(35.5, rawNextX));
            state.pos.z = Math.max(-74.5, Math.min(21.8, rawNextZ));
          }
        } else if (state.tapTarget) {
          // 輕點地板自動行走（Tap-to-Walk）
          const dx = state.tapTarget.x - state.pos.x;
          const dz = state.tapTarget.z - state.pos.z;
          const dist = Math.hypot(dx, dz);
          if (dist < 0.45) {
            clearTapWalk();
          } else {
            const step = Math.min(dist, 6.8 * dt);
            const rawNextX = state.pos.x + (dx / dist) * step;
            const rawNextZ = state.pos.z + (dz / dist) * step;
            const prevX = state.pos.x, prevZ = state.pos.z;
            if (state.collisionEnabled && collisionSystem) {
              const footY = state.pos.y - EYE_H;
              const resolved = collisionSystem.resolveMove(state.pos.x, state.pos.z, rawNextX, rawNextZ, footY);
              state.pos.x = resolved.x;
              state.pos.z = resolved.z;
              // 若被牆完全擋住無法前進則停止自動行走
              if (Math.hypot(state.pos.x - prevX, state.pos.z - prevZ) < step * 0.15) {
                clearTapWalk();
              }
            } else {
              state.pos.x = Math.max(-71.5, Math.min(35.5, rawNextX));
              state.pos.z = Math.max(-74.5, Math.min(21.8, rawNextZ));
            }
            const pulse = 1 + Math.sin(elapsed * 7) * 0.16;
            tapRing.scale.set(pulse, pulse, 1);
          }
        }

        const targetY = computeGroundY(state.pos.x, state.pos.z, state.floor) + EYE_H;
        state.pos.y += (targetY - state.pos.y) * Math.min(1, dt * 10);
      }

      camera.position.copy(state.pos);
      euler.set(state.pitch, state.yaw, 0, 'YXZ');
      camera.quaternion.setFromEuler(euler);

      blueprintApi.updatePlayer(state.pos.x, state.pos.z, state.yaw);
      updateLandmarkCard();
    } else {
      orbit.update();
    }

    renderer.render(scene, camera);
  }

  // 暴露測試與偵錯接口（供自動化驗證與未來擴充）
  window.CampusApp.api = {
    setMode,
    setFloor: selectFloor,
    setCollision,
    setCutaway,
    setTimeOfDay,
    teleportTo,
    openGallery: (i) => galleryApi.openModal(i),
    closeGallery: () => galleryApi.closeModal(),
    getState: () => ({
      mode: state.mode,
      floor: state.floor,
      collisionEnabled: state.collisionEnabled,
      colliderCount: collisionSystem ? collisionSystem.getColliderCount() : 0,
      cutaway: state.cutaway,
      x: Number(state.pos.x.toFixed(2)),
      y: Number(state.pos.y.toFixed(2)),
      z: Number(state.pos.z.toFixed(2))
    })
  };

  setCollision(true, true);
  setTimeOfDay('noon');
  updateLandmarkCard();
  animate();
})();
