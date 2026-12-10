/**
 * 廣安國小 3D 虛擬校園 — 互動式「115 年最新各樓層藍晒平面圖」SVG 傳送面板
 * 依據空拍圖 + 1140901 校園平面圖 + 1150420 最新各樓層平面圖繪製
 * 包含司令台側 100 公尺直線跑道、東北角戶外籃球場、跳遠場與 A/B 棟最新教室配置
 */
window.CampusApp = window.CampusApp || {};

window.CampusApp.initBlueprintMap = function (containerEl, onTeleport) {
  const WX_MIN = -73, WX_MAX = 28;
  const WZ_MIN = -76, WZ_MAX = 20;
  const SW = 430, SH = 355;
  const PAD = 16;

  function worldToSvg(wx, wz) {
    const sx = PAD + ((wx - WX_MIN) / (WX_MAX - WX_MIN)) * (SW - PAD * 2);
    const sy = PAD + ((wz - WZ_MIN) / (WZ_MAX - WZ_MIN)) * (SH - PAD * 2);
    return { x: sx, y: sy };
  }

  function svgToWorld(sx, sy) {
    const wx = WX_MIN + ((sx - PAD) / (SW - PAD * 2)) * (WX_MAX - WX_MIN);
    const wz = WZ_MIN + ((sy - PAD) / (SH - PAD * 2)) * (WZ_MAX - WZ_MIN);
    return { x: wx, z: wz };
  }

  // 依據 1150420 最新各樓層平面圖定義 A/B 棟各房間與戶外設施
  const floorRooms = {
    1: [
      { id: 'gate', name: '廣安大門', x1: 16, z1: -7, x2: 24, z2: 7, tx: 33.2, tz: 0, yaw: Math.PI / 2 },
      { id: 'pe_room', name: '體育器材室', x1: -4.5, z1: 6.35, x2: 4.5, z2: 13.85, tx: 0, tz: 10.1, yaw: Math.PI / 2 },
      { id: 'lobby', name: '★中廊穿堂', x1: -4.5, z1: -6.35, x2: 4.5, z2: 6.35, tx: 2.5, tz: 0, yaw: Math.PI / 2 },
      { id: 'principal', name: '校長室', x1: -4.5, z1: -13.85, x2: 4.5, z2: -6.35, tx: 0, tz: -10.1, yaw: Math.PI / 2 },
      { id: 'office', name: '辦公室 (A棟)', x1: -4.5, z1: -31.85, x2: 3.0, z2: -13.85, tx: -5.8, tz: -22.5, yaw: Math.PI / 2 },
      { id: 'health', name: '值夜/保健室', x1: -17.5, z1: -3.75, x2: -8.5, z2: 3.75, tx: -12.5, tz: -5.2, yaw: Math.PI },
      { id: 'covered', name: '★風雨操場', x1: -44.5, z1: -3.75, x2: -17.5, z2: 3.75, tx: -31.0, tz: 0, yaw: -Math.PI / 2 },
      { id: 'kinder1', name: '幼兒園2歲班', x1: -54.6, z1: -3.75, x2: -47.1, z2: 5.25, tx: -46.0, tz: 0, yaw: Math.PI / 2 },
      { id: 'garden', name: '★廣園生態池', x1: 5.5, z1: -30, x2: 21, z2: -14.5, tx: 15.5, tz: -11.5, yaw: 0.2 },
      { id: 'playground', name: '遊戲器材區', x1: 5.5, z1: -41, x2: 21, z2: -30.5, tx: 14.5, tz: -32.0, yaw: 0.6 },
      { id: 'longjump', name: '跳遠場', x1: -4.5, z1: -61, x2: 1.5, z2: -41.5, tx: -1.8, tz: -44.5, yaw: 0 },
      { id: 'basketball', name: '★戶外籃球場', x1: 3.2, z1: -67, x2: 19.5, z2: -44, tx: 2.2, tz: -55.5, yaw: -Math.PI / 2 },
      { id: 'farm', name: '農作物區', x1: -17, z1: -68, x2: -8, z2: -60, tx: -12.5, tz: -58.0, yaw: 0 },
      { id: 'sprint100', name: '100m直道(通廚房)', x1: -64.5, z1: -71, x2: -58.0, z2: 11, tx: -61.2, tz: 9.0, yaw: 0 },
      { id: 'kitchen', name: '幼兒園廚房', x1: -66.5, z1: 11.8, x2: -57.5, z2: 18.5, tx: -61.2, tz: 9.0, yaw: Math.PI },
      { id: 'infield', name: '綜合球場(無球架)', x1: -51, z1: -50, x2: -39, z2: -25, tx: -46.0, tz: -55.0, yaw: -Math.PI * 0.72 },
      { id: 'stage', name: '★司令台', x1: -71.5, z1: -44, x2: -65.0, z2: -31, tx: -62.5, tz: -37.5, yaw: -Math.PI / 2 }
    ],
    2: [
      { id: 'meeting2', name: '2F 會議室', x1: -4.5, z1: 6.35, x2: 4.5, z2: 13.85, tx: -3.0, tz: 10.1, yaw: -Math.PI / 2 },
      { id: 'skywalk2', name: '空中走廊(挑空)', x1: -4.5, z1: -6.35, x2: 4.5, z2: 6.35, tx: -3.2, tz: 0, yaw: -Math.PI / 2 },
      { id: 'library2', name: '2F 圖書室', x1: -4.5, z1: -22.85, x2: 3.0, z2: -6.35, tx: -5.8, tz: -16.0, yaw: Math.PI / 2 },
      { id: 'lab2', name: '★2F 自然教室', x1: -4.5, z1: -31.85, x2: 3.0, z2: -22.85, tx: -0.7, tz: -26.5, yaw: 0 },
      { id: 'c3a', name: '三甲', x1: -17.5, z1: -3.75, x2: -8.5, z2: 3.75, tx: -13.0, tz: -5.2, yaw: 0 },
      { id: 'c4a', name: '四甲', x1: -26.5, z1: -3.75, x2: -17.5, z2: 3.75, tx: -22.0, tz: -5.2, yaw: 0 },
      { id: 'c1a', name: '一甲', x1: -35.5, z1: -3.75, x2: -26.5, z2: 3.75, tx: -31.0, tz: -5.2, yaw: 0 },
      { id: 'c2a', name: '二甲', x1: -44.5, z1: -3.75, x2: -35.5, z2: 3.75, tx: -40.0, tz: -5.2, yaw: 0 },
      { id: 'kinder2', name: '幼兒園混齡', x1: -54.6, z1: -3.75, x2: -47.1, z2: 5.25, tx: -46.0, tz: 0, yaw: Math.PI / 2 }
    ],
    3: [
      { id: 'aid3', name: '3F 教具室', x1: -4.5, z1: 6.35, x2: 4.5, z2: 13.85, tx: -3.0, tz: 10.1, yaw: -Math.PI / 2 },
      { id: 'av3', name: '★3F 視聽教室', x1: -4.5, z1: -6.35, x2: 4.5, z2: 6.35, tx: 0, tz: 2.8, yaw: 0 },
      { id: 'after3', name: '課照教室', x1: -4.5, z1: -13.85, x2: 4.5, z2: -6.35, tx: -5.8, tz: -10.1, yaw: Math.PI / 2 },
      { id: 'pc3', name: '電腦教室', x1: -4.5, z1: -22.85, x2: 3.0, z2: -13.85, tx: -5.8, tz: -18.3, yaw: Math.PI / 2 },
      { id: 'arch3', name: '檔案室', x1: -4.5, z1: -31.85, x2: 3.0, z2: -22.85, tx: -5.8, tz: -27.3, yaw: Math.PI / 2 },
      { id: 'eng3', name: '英語教室', x1: -17.5, z1: -3.75, x2: -8.5, z2: 3.75, tx: -13.0, tz: -5.2, yaw: 0 },
      { id: 'c5a', name: '★五甲走廊', x1: -26.5, z1: -3.75, x2: -17.5, z2: 3.75, tx: -22.0, tz: -5.2, yaw: -Math.PI * 0.42 },
      { id: 'c6a', name: '六甲', x1: -35.5, z1: -3.75, x2: -26.5, z2: 3.75, tx: -31.0, tz: -5.2, yaw: 0 },
      { id: 'music3', name: '音樂教室', x1: -44.5, z1: -3.75, x2: -35.5, z2: 3.75, tx: -40.0, tz: -5.2, yaw: 0 },
      { id: 'art3', name: '美勞教室', x1: -54.6, z1: -3.75, x2: -47.1, z2: 5.25, tx: -46.0, tz: -5.0, yaw: -Math.PI * 0.25 }
    ]
  };

  let activeFloor = 1;
  let playerDot = null;

  function renderBlueprint(floorNum) {
    activeFloor = floorNum;
    const rooms = floorRooms[floorNum] || floorRooms[1];

    let html = `
      <svg id="blueprintSvg" viewBox="0 0 ${SW} ${SH}" class="bp-svg">
        <defs>
          <pattern id="bpGrid" width="16" height="16" patternUnits="userSpaceOnUse">
            <path d="M 16 0 L 0 0 0 16" fill="none" stroke="rgba(166,216,255,0.16)" stroke-width="0.6"/>
          </pattern>
        </defs>
        <rect x="0" y="0" width="${SW}" height="${SH}" fill="#0d355e"/>
        <rect x="0" y="0" width="${SW}" height="${SH}" fill="url(#bpGrid)"/>
        <rect x="8" y="8" width="${SW - 16}" height="${SH - 16}" fill="none" stroke="#9fd4ff" stroke-width="1.3"/>
        <rect x="11" y="11" width="${SW - 22}" height="${SH - 22}" fill="none" stroke="rgba(159,212,255,0.45)" stroke-width="0.6"/>
    `;

    // 圖籤（115年最新各樓層配置）
    html += `
      <g opacity="0.9">
        <rect x="336" y="280" width="80" height="62" fill="rgba(7,35,66,0.88)" stroke="#9fd4ff" stroke-width="0.9"/>
        <text x="376" y="295" fill="#e2f2ff" font-size="7.5" text-anchor="middle" font-weight="bold">萬丹鄉廣安國小</text>
        <text x="376" y="307" fill="#9fd4ff" font-size="6.8" text-anchor="middle">115年最新平面圖</text>
        <text x="376" y="321" fill="#ffd97d" font-size="8.2" text-anchor="middle" font-weight="bold">${floorNum} 樓配置</text>
        <text x="376" y="334" fill="#9fd4ff" font-size="6.5" text-anchor="middle">藍晒比例 1 / 100</text>
      </g>
    `;

    // 畫出 200m 環形跑道 ＋ 司令台側 100m 直線跑道（一路連通到幼兒園廚房旁！）
    const trC = worldToSvg(-45.8, -38.0);
    const sp1 = worldToSvg(-64.5, -71);
    const sp2 = worldToSvg(-58.0, 11);
    html += `
      <rect x="${sp1.x.toFixed(1)}" y="${sp1.y.toFixed(1)}" width="${(sp2.x - sp1.x).toFixed(1)}" height="${(sp2.y - sp1.y).toFixed(1)}"
        fill="rgba(220,90,70,0.24)" stroke="rgba(255,190,170,0.65)" stroke-width="1"/>
      <ellipse cx="${trC.x.toFixed(1)}" cy="${trC.y.toFixed(1)}" rx="72" ry="86"
        fill="rgba(220,90,70,0.16)" stroke="rgba(255,190,170,0.6)" stroke-width="1.1" stroke-dasharray="4 2"/>
      <ellipse cx="${trC.x.toFixed(1)}" cy="${trC.y.toFixed(1)}" rx="46" ry="60"
        fill="rgba(110,190,100,0.14)" stroke="rgba(180,235,170,0.5)" stroke-width="0.9"/>
    `;

    // 畫出各空間區塊（可點擊傳送！）
    rooms.forEach((r) => {
      const p1 = worldToSvg(r.x1, r.z1);
      const p2 = worldToSvg(r.x2, r.z2);
      const x = Math.min(p1.x, p2.x);
      const y = Math.min(p1.y, p2.y);
      const w = Math.abs(p2.x - p1.x);
      const h = Math.abs(p2.y - p1.y);
      const isHighlight = r.name.includes('★') || r.id === 'basketball' || r.id === 'sprint100';
      const fillCol = isHighlight ? 'rgba(255, 217, 125, 0.22)' : 'rgba(130, 198, 255, 0.14)';
      const strokeCol = isHighlight ? '#ffd97d' : '#a8daff';

      html += `
        <g class="bp-room" data-room="${r.id}" style="cursor:pointer;">
          <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}"
            fill="${fillCol}" stroke="${strokeCol}" stroke-width="1.15" rx="1.5"/>
          <text x="${(x + w / 2).toFixed(1)}" y="${(y + h / 2 + 2.8).toFixed(1)}"
            fill="#eef8ff" font-size="7" text-anchor="middle" font-weight="${isHighlight ? 'bold' : 'normal'}"
            style="pointer-events:none; text-shadow: 0 1px 2px #051c36;">${r.name}</text>
        </g>
      `;
    });

    // 玩家目前位置標記與視角扇形
    html += `
      <g id="bpPlayerMarker">
        <polygon points="0,0 -11,-24 11,-24" fill="rgba(255,222,89,0.42)"/>
        <circle cx="0" cy="0" r="4.8" fill="#ffde59" stroke="#ffffff" stroke-width="1.6"/>
      </g>
      </svg>
    `;

    containerEl.innerHTML = html;

    const svg = containerEl.querySelector('#blueprintSvg');
    playerDot = containerEl.querySelector('#bpPlayerMarker');

    svg.querySelectorAll('.bp-room').forEach((el) => {
      el.addEventListener('click', (ev) => {
        ev.stopPropagation();
        const id = el.getAttribute('data-room');
        const room = rooms.find((item) => item.id === id);
        if (room && onTeleport) {
          onTeleport({
            x: room.tx,
            z: room.tz,
            floor: activeFloor,
            yaw: room.yaw,
            label: room.name.replace('★', '')
          });
        }
      });
    });

    svg.addEventListener('click', (ev) => {
      const rect = svg.getBoundingClientRect();
      const sx = ((ev.clientX - rect.left) / rect.width) * SW;
      const sy = ((ev.clientY - rect.top) / rect.height) * SH;
      const wpos = svgToWorld(sx, sy);
      if (onTeleport) {
        onTeleport({
          x: Math.max(-71, Math.min(27, wpos.x)),
          z: Math.max(-74, Math.min(18, wpos.z)),
          floor: activeFloor,
          yaw: null,
          label: `平面圖自選位置 (${activeFloor}F)`
        });
      }
    });
  }

  renderBlueprint(1);

  return {
    setFloor(f) {
      if (f !== activeFloor) renderBlueprint(f);
    },
    updatePlayer(wx, wz, yawRad) {
      if (!playerDot) return;
      const p = worldToSvg(wx, wz);
      const deg = (-yawRad * 180) / Math.PI;
      playerDot.setAttribute('transform', `translate(${p.x.toFixed(1)}, ${p.y.toFixed(1)}) rotate(${deg.toFixed(1)})`);
    }
  };
};
