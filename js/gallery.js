/**
 * 廣安國小 3D 虛擬校園 — 療癒系校景明信片藝廊 ＋ 3D 空間發光打卡浮標模組
 * 結合 12 張精選療癒插畫，讓使用者在 3D 校園漫遊時能隨時點開對照每一處溫暖風景！
 */
window.CampusApp = window.CampusApp || {};

window.CampusApp.HEALING_SPOTS = [
  {
    id: 'gate',
    title: '廣安正門與廣園牌樓廣場',
    subtitle: '1F 正門迎賓廣場',
    img: './assets/healing/gate_plaza.jpg',
    story: '陽光穿過大樹灑在紅黃格紋迎賓廣場上，白色四柱羅馬玄關與右側的紅瓦廣園牌樓，迎接每一位走進校園的師生。',
    pin: { x: 16.5, y: 2.8, z: -4.5 },
    view: { x: 22.0, z: 2.0, floor: 1, yaw: Math.PI * 0.42 }
  },
  {
    id: 'portico',
    title: '玄關穿堂・獨輪車的午後陽光',
    subtitle: '1F 門廊玄關',
    img: './assets/healing/portico_unicycle.jpg',
    story: '孩子們騎著獨輪車在白色高大圓柱之間穿梭練習，樹影倒映在明亮的穿堂地磚上，充滿廣安國小的青春活力。',
    pin: { x: 6.2, y: 2.6, z: -2.2 },
    view: { x: 5.5, z: 3.5, floor: 1, yaw: -0.35 }
  },
  {
    id: 'lobby',
    title: '一樓中廊・迎賓主樓梯與禮義廉恥',
    subtitle: '1F 中央穿堂',
    img: './assets/healing/lobby_stairs.jpg',
    story: '挑高二層的中廊穿堂懸掛著「禮義廉恥」匾額，圓柱刻著「愛清潔守秩序有禮貌／勤學習常反省長智慧」，後方迎賓大階梯通往二三樓教室。',
    pin: { x: 0.5, y: 2.6, z: 0 },
    view: { x: 4.5, z: 0, floor: 1, yaw: Math.PI / 2 }
  },
  {
    id: 'covered_sdgs',
    title: '風雨操場・SDGs 永續彩繪廊道',
    subtitle: '1F B棟風雨操場',
    img: './assets/healing/covered_sdgs.jpg',
    story: 'B 棟一樓整排通透的紅磚柱廊，橫樑掛著色彩繽紛的 SDGs 永續目標標語，無論晴雨都是師生最愛聚集活動的廣場。',
    pin: { x: -29.0, y: 2.6, z: 0 },
    view: { x: -22.5, z: 1.5, floor: 1, yaw: Math.PI * 0.55 }
  },
  {
    id: 'covered_trees',
    title: '綠蔭草坪望向風雨操場',
    subtitle: '1F B棟南側樹蔭',
    img: './assets/healing/covered_trees.jpg',
    story: '從 B 棟南側濃密的大樹草坪望過去，陽光穿過樹葉灑落斑駁光影，透過整排紅磚柱廊可以一眼望見後方的操場。',
    pin: { x: -29.0, y: 2.3, z: 9.8 },
    view: { x: -29.0, z: 12.0, floor: 1, yaw: 0 }
  },
  {
    id: 'courtyard',
    title: '中庭花園・大樹下的朝會時光',
    subtitle: '1F L型校舍內角中庭',
    img: './assets/healing/courtyard_assembly.jpg',
    story: '全校小朋友坐在中庭紅磚步道與樹蔭下聆聽朝會分享，抬頭就是 L 型三層樓白磚框深紅花磚校舍與屏東晴朗藍天。',
    pin: { x: -11.5, y: 2.5, z: -12.5 },
    view: { x: -12.5, z: -15.5, floor: 1, yaw: -Math.PI * 0.78 }
  },
  {
    id: 'garden',
    title: '廣園生態池・彩虹小橋與紅瓦涼亭',
    subtitle: '1F A棟東側廣園',
    img: './assets/healing/garden_bridge.jpg',
    story: '沿著石板小徑走過垂柳與七彩彩虹拱橋，旁邊就是古樸的紅瓦木造涼亭，是自然課觀察水生植物與生態的最佳教室。',
    pin: { x: 12.0, y: 2.5, z: -20.5 },
    view: { x: 14.5, z: -13.0, floor: 1, yaw: 0.25 },
    matchZones: [{ x1: 6.0, x2: 21.0, z1: -30.0, z2: -10.5 }]
  },
  {
    id: 'playground',
    title: '跳遠助跑道與兒童遊戲場',
    subtitle: '1F A棟北側遊戲區與跳遠場',
    img: './assets/healing/playground_longjump.jpg',
    story: '沿著紅土跳遠助跑道望向 A 棟紅磚北側山牆，左邊是綠龜屋頂藍黃溜滑梯與涼亭，右邊則是高大林蔭下的造型石椅。',
    pin: { x: 7.5, y: 2.5, z: -37.5 },
    view: { x: -1.5, z: -50.0, floor: 1, yaw: Math.PI },
    matchZones: [
      { x1: 5.5, x2: 21.0, z1: -40.2, z2: -30.0 },
      { x1: -5.5, x2: -0.6, z1: -62.0, z2: -41.5 }
    ]
  },
  {
    id: 'basketball',
    title: '戶外籃球場・廣安特色獨輪車舞龍',
    subtitle: '1F 東北角戶外籃球場',
    img: './assets/healing/basketball_dragon.jpg',
    story: '位在校園東北角近側門的戶外籃球場，廣安小朋友踩著獨輪車高舉金色祥龍穿梭全場，靠圍牆側就是獨輪車練習牆與藍色護網！',
    pin: { x: 11.2, y: 2.9, z: -55.5 },
    view: { x: 1.4, z: -41.6, floor: 1, yaw: -0.66 },
    matchZones: [{ x1: -0.2, x2: 21.5, z1: -68.0, z2: -40.5 }]
  },
  {
    id: 'track',
    title: '七道紅土 PU 操場與百米直道全景',
    subtitle: '1F 200 米運動場與綜合球場',
    img: './assets/healing/track_panorama.jpg',
    story: '俯瞰整片翠綠操場：中央是乾淨的綜合球場白線（無球架），外側 7 道鮮紅跑道在司令台側延伸出 100 公尺筆直衝刺跑道。',
    pin: { x: -38.0, y: 2.8, z: -37.5 },
    view: { x: -24.0, z: -5.2, floor: 3, yaw: 0.35 },
    matchFloors: [1],
    matchZones: [
      { x1: -65.5, x2: -24.0, z1: -72.0, z2: -8.5 },
      { x1: -66.0, x2: -56.0, z1: -72.0, z2: 14.0 }
    ]
  },
  {
    id: 'stage',
    title: '操場司令台與屏東萬丹檳榔樹天際線',
    subtitle: '1F 西側司令台與百米直道',
    img: './assets/healing/stage_palms.jpg',
    story: '紅白條紋遮雨棚司令台旁迎風飄揚著國旗，彩繪圍牆外一整排高聳筆直的檳榔樹林，構成屏東萬丹最具代表性的校園風景。',
    pin: { x: -63.0, y: 3.4, z: -37.5 },
    view: { x: -34.0, z: -36.0, floor: 1, yaw: Math.PI / 2 },
    matchZones: [{ x1: -72.0, x2: -57.0, z1: -46.0, z2: -29.0 }]
  },
  {
    id: 'corridor_5a',
    title: '三樓花磚走廊與「五年甲班」木製班牌',
    subtitle: '3F B棟景觀走廊',
    img: './assets/healing/corridor_5a.jpg',
    story: '白灰小磁磚框著深紅鏤空花磚女兒牆、淡藍色走廊天花板與手刻木頭班牌，陽光穿過樹梢在地面織出溫暖的光點。',
    pin: { x: -22.0, y: 9.8, z: -5.2 },
    view: { x: -25.0, z: -5.2, floor: 3, yaw: -Math.PI / 2 + 0.12 }
  }
];

window.CampusApp.initHealingGallery = function (scene, camera, rendererDom, onTeleport) {
  const spots = window.CampusApp.HEALING_SPOTS;
  const pinGroup = new THREE.Group();
  pinGroup.name = 'HealingPhotoPins';
  scene.add(pinGroup);

  // 繪製 3D 空間「發光療癒相框浮標」Canvas 貼圖
  const badgeCanvas = document.createElement('canvas');
  badgeCanvas.width = 128;
  badgeCanvas.height = 128;
  const ctx = badgeCanvas.getContext('2d');
  // 琥珀金發光圓徽章
  const grad = ctx.createRadialGradient(64, 64, 16, 64, 64, 60);
  grad.addColorStop(0, '#fff4cc');
  grad.addColorStop(0.55, '#f6b93b');
  grad.addColorStop(1, 'rgba(246,185,59,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  ctx.beginPath();
  ctx.arc(64, 64, 36, 0, Math.PI * 2);
  ctx.fillStyle = '#0f3057';
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#ffd97d';
  ctx.stroke();
  // 畫相機／風景圖示
  ctx.fillStyle = '#ffd97d';
  ctx.fillRect(44, 52, 40, 28);
  ctx.fillRect(54, 44, 20, 10);
  ctx.fillStyle = '#0f3057';
  ctx.beginPath();
  ctx.arc(64, 66, 9, 0, Math.PI * 2);
  ctx.fill();

  const badgeTex = new THREE.CanvasTexture(badgeCanvas);
  badgeTex.encoding = THREE.sRGBEncoding;

  const pinSprites = [];
  spots.forEach((spot, idx) => {
    const mat = new THREE.SpriteMaterial({ map: badgeTex, transparent: true, depthTest: true });
    const sp = new THREE.Sprite(mat);
    sp.position.set(spot.pin.x, spot.pin.y, spot.pin.z);
    sp.scale.set(2.2, 2.2, 1);
    sp.userData = { spotIndex: idx, baseY: spot.pin.y };
    pinGroup.add(sp);
    pinSprites.push(sp);
  });

  // 監聽點擊 3D 浮標開啟對應療癒明信片（區分短按點擊與拖曳旋轉）
  const raycaster = new THREE.Raycaster();
  const mouse = new THREE.Vector2();
  let downX = 0, downY = 0;

  rendererDom.addEventListener('pointerdown', (e) => {
    downX = e.clientX;
    downY = e.clientY;
  });

  rendererDom.addEventListener('pointerup', (e) => {
    if (!pinGroup.visible) return;
    if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return;
    const rect = rendererDom.getBoundingClientRect();
    mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(mouse, camera);
    const hits = raycaster.intersectObjects(pinSprites, false);
    if (hits.length > 0) {
      const idx = hits[0].object.userData.spotIndex;
      openModal(idx);
    }
  });

  // Lightbox 明信片藝廊 DOM 控制
  const modal = document.getElementById('healingModal');
  const modalImg = document.getElementById('hmImg');
  const modalTitle = document.getElementById('hmTitle');
  const modalSub = document.getElementById('hmSub');
  const modalStory = document.getElementById('hmStory');
  const modalCount = document.getElementById('hmCount');
  const modalThumbs = document.getElementById('hmThumbs');

  let currentIdx = 0;

  // 建立底部縮圖列表
  spots.forEach((s, idx) => {
    const btn = document.createElement('button');
    btn.className = 'hm-thumb';
    btn.innerHTML = `<img src="${s.img}" alt="${s.title}" /><span>${s.title.split('・')[0]}</span>`;
    btn.addEventListener('click', () => renderModal(idx));
    modalThumbs.appendChild(btn);
  });

  function renderModal(idx) {
    currentIdx = (idx + spots.length) % spots.length;
    const s = spots[currentIdx];
    modalImg.src = s.img;
    modalTitle.textContent = s.title;
    modalSub.textContent = s.subtitle;
    modalStory.textContent = s.story;
    modalCount.textContent = `${currentIdx + 1} / ${spots.length}`;
    modalThumbs.querySelectorAll('.hm-thumb').forEach((el, i) => {
      el.classList.toggle('active', i === currentIdx);
    });
  }

  function openModal(idx = currentIdx) {
    renderModal(idx);
    modal.classList.add('open');
  }

  function closeModal() {
    modal.classList.remove('open');
  }

  document.getElementById('btnOpenGallery').addEventListener('click', () => openModal(currentIdx));
  document.getElementById('hmClose').addEventListener('click', closeModal);
  document.getElementById('hmPrev').addEventListener('click', () => renderModal(currentIdx - 1));
  document.getElementById('hmNext').addEventListener('click', () => renderModal(currentIdx + 1));
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  // 「傳送到 3D 現場對照」按鈕
  document.getElementById('hmTeleport').addEventListener('click', () => {
    const s = spots[currentIdx];
    closeModal();
    if (onTeleport && s.view) {
      onTeleport({
        x: s.view.x,
        z: s.view.z,
        floor: s.view.floor,
        yaw: s.view.yaw,
        label: s.title
      });
    }
  });

  // 切換 3D 打卡浮標顯示／隱藏
  const btnPins = document.getElementById('btnTogglePins');
  btnPins.addEventListener('click', () => {
    pinGroup.visible = !pinGroup.visible;
    btnPins.classList.toggle('active', pinGroup.visible);
  });

  // 左上角即時「此處療癒校景」預覽卡片綁定
  const miniCard = document.getElementById('miniHealingCard');
  const miniImg = document.getElementById('miniHealingImg');
  const miniLabel = document.getElementById('miniHealingLabel');
  let nearestIdx = 0;

  miniCard.addEventListener('click', () => openModal(nearestIdx));

  return {
    openModal,
    closeModal,
    update(elapsed, playerPos, playerFloor) {
      // 讓 3D 打卡浮標輕盈上下漂浮
      pinSprites.forEach((sp, i) => {
        sp.position.y = sp.userData.baseY + Math.sin(elapsed * 2.4 + i * 0.7) * 0.18;
      });
      // 自動偵測距離玩家最近的療癒系校景圖並更新左上角明信片縮圖
      // 支援景點專屬區域 matchZones 與樓層權重 matchFloors，確保百米跑道與籃球場視角準確配對
      let best = 0;
      let bestScore = Infinity;
      spots.forEach((s, i) => {
        const matchFloors = s.matchFloors || [s.view.floor];
        const floorPenalty = matchFloors.includes(playerFloor) ? 0 : 18;
        const pinDist = Math.hypot(playerPos.x - s.pin.x, playerPos.z - s.pin.z);
        let dist = pinDist;
        if (s.matchZones && s.matchZones.length > 0) {
          let minZoneDist = Infinity;
          for (const z of s.matchZones) {
            const dx = Math.max(z.x1 - playerPos.x, 0, playerPos.x - z.x2);
            const dz = Math.max(z.z1 - playerPos.z, 0, playerPos.z - z.z2);
            const zd = Math.hypot(dx, dz);
            if (zd < minZoneDist) minZoneDist = zd;
          }
          if (minZoneDist === 0) {
            // 位於景點專屬範圍內：給予最高優先，並以微量 pinDist 打破重疊區平手（如司令台 vs 操場）
            dist = pinDist * 0.05;
          } else {
            dist = Math.min(pinDist, minZoneDist + 4);
          }
        }
        const score = dist + floorPenalty;
        if (score < bestScore) {
          bestScore = score;
          best = i;
        }
      });
      if (best !== nearestIdx || !miniImg.getAttribute('src')) {
        nearestIdx = best;
        const sp = spots[best];
        miniImg.src = sp.img;
        miniLabel.textContent = `🎨 ${sp.title}`;
      }
    }
  };
};
