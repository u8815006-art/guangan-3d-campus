/**
 * 廣安國小 3D 虛擬校園 — 程序化材質與貼圖工廠（100% 純程式碼 Canvas 生成，零外部圖片素材）
 */
window.CampusApp = window.CampusApp || {};

window.CampusApp.createTextures = function () {
  const texCache = {};

  function makeCanvasTex(w, h, drawFn, repeatX = 1, repeatY = 1, isSRGB = true) {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    drawFn(ctx, w, h);
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
    if (isSRGB) tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 8;
    return tex;
  }

  // 1. 正面深紅二丁掛磁磚外牆（參照校景正面照）
  texCache.redBrick = makeCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#c8bfb5'; // 淺灰填縫
    ctx.fillRect(0, 0, w, h);
    const rows = 16;
    const cols = 4;
    const rh = h / rows;
    const cw = w / cols;
    const palette = ['#9c2f25', '#a63429', '#8f2920', '#ae3a2e', '#942c22'];
    for (let r = 0; r < rows; r++) {
      const offset = (r % 2) * (cw * 0.5);
      for (let c = -1; c <= cols; c++) {
        ctx.fillStyle = palette[(r * 7 + c * 13 + 20) % palette.length];
        ctx.fillRect(c * cw + offset + 2, r * rh + 1.5, cw - 3.5, rh - 2.8);
      }
    }
  }, 1, 1);

  // 2. 操場側經典「白灰小磚框 + 深紅鏤空花磚」陽台女兒牆
  texCache.balconyParapet = makeCanvasTex(512, 160, (ctx, w, h) => {
    // 淺灰白二丁掛底
    ctx.fillStyle = '#d4d8dc';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(120,126,132,0.35)';
    ctx.lineWidth = 1;
    for (let y = 0; y < h; y += 10) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }
    for (let x = 0; x < w; x += 24) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
    }
    // 上下壓條亮白線
    ctx.fillStyle = '#e7eaee';
    ctx.fillRect(0, 0, w, 18);
    ctx.fillRect(0, h - 18, w, 18);

    // 內嵌紅磚鏤空花磚窗格（3 格一組）
    const panels = 3;
    const padX = 22;
    const gap = 26;
    const pw = (w - padX * 2 - gap * (panels - 1)) / panels;
    const py = 28;
    const ph = h - 56;
    for (let i = 0; i < panels; i++) {
      const px = padX + i * (pw + gap);
      // 陰影凹槽
      ctx.fillStyle = '#531b15';
      ctx.fillRect(px - 3, py - 3, pw + 6, ph + 6);
      // 紅磚底
      ctx.fillStyle = '#8b2f26';
      ctx.fillRect(px, py, pw, ph);
      // 鏤空花磚網格紋路
      ctx.strokeStyle = '#3b120e';
      ctx.lineWidth = 3;
      const step = 14;
      for (let x = px + step / 2; x < px + pw; x += step) {
        for (let y = py + step / 2; y < py + ph; y += step) {
          ctx.beginPath();
          ctx.moveTo(x - 4, y); ctx.lineTo(x, y - 4);
          ctx.lineTo(x + 4, y); ctx.lineTo(x, y + 4);
          ctx.closePath();
          ctx.fillStyle = '#2d0d0a';
          ctx.fill();
        }
      }
      // 花磚淺框
      ctx.strokeStyle = '#b44438';
      ctx.lineWidth = 2;
      ctx.strokeRect(px + 1, py + 1, pw - 2, ph - 2);
    }
  }, 1, 1);

  // 3. 教室鋁門窗貼圖（高解析 512x512 台灣小學經典「上下層大片田字銀白鋁窗」，無細密百葉條紋）
  texCache.classroomWindow = makeCanvasTex(512, 512, (ctx, w, h) => {
    const transH = Math.round(h * 0.30); // 上層氣窗約佔 30%（154px）
    const beamH = 20;                    // 中央粗銀白鋁製橫樑
    const mainTop = transH + beamH;      // 下層主窗起點（174px，佔下方約 66%~70%）
    const mainH = h - mainTop;

    // 1. 通透明亮玻璃底色（自然藍天反光＋微透室內暖白教室與淡米色窗簾感）
    const glassGrad = ctx.createLinearGradient(0, 0, 0, h);
    glassGrad.addColorStop(0, '#9bc7e0');
    glassGrad.addColorStop(0.32, '#b4d8ea');
    glassGrad.addColorStop(0.65, '#89b7d0');
    glassGrad.addColorStop(1, '#75a3be');
    ctx.fillStyle = glassGrad;
    ctx.fillRect(0, 0, w, h);

    // 微透教室室內暖色層次與左右微拉開淡米色窗簾（參照 corridor_5a.jpg）
    ctx.fillStyle = 'rgba(246, 238, 222, 0.22)';
    ctx.fillRect(16, mainTop + 10, w - 32, mainH - 24);
    ctx.fillStyle = 'rgba(232, 226, 212, 0.32)';
    ctx.fillRect(14, mainTop + 8, 52, mainH - 20);
    ctx.fillRect(w - 66, mainTop + 8, 52, mainH - 20);
    // 室內微弱日光燈暖光帶（增加通透立體感）
    ctx.fillStyle = 'rgba(255, 252, 238, 0.24)';
    ctx.fillRect(80, mainTop + 26, w - 160, 14);

    // 自然斜向天光玻璃反光
    ctx.fillStyle = 'rgba(255, 255, 255, 0.26)';
    ctx.beginPath();
    ctx.moveTo(42, 0); ctx.lineTo(155, 0); ctx.lineTo(54, h); ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.beginPath();
    ctx.moveTo(295, 0); ctx.lineTo(368, 0); ctx.lineTo(240, h); ctx.lineTo(182, h);
    ctx.closePath();
    ctx.fill();

    // 輔助函式：繪製具金屬亮暗立體感的銀白鋁框條
    function drawAlumBar(x, y, bw, bh) {
      ctx.fillStyle = '#d8dfe5';
      ctx.fillRect(x, y, bw, bh);
      // 亮面高光與背光陰影邊
      ctx.fillStyle = '#f2f6f9';
      if (bw >= bh) {
        ctx.fillRect(x, y, bw, Math.max(2, bh * 0.22));
        ctx.fillStyle = '#8b97a3';
        ctx.fillRect(x, y + bh - Math.max(2, bh * 0.22), bw, Math.max(2, bh * 0.22));
      } else {
        ctx.fillRect(x, y, Math.max(2, bw * 0.22), bh);
        ctx.fillStyle = '#8b97a3';
        ctx.fillRect(x + bw - Math.max(2, bw * 0.22), y, Math.max(2, bw * 0.22), bh);
      }
    }

    // 2. 上層氣窗（佔上方 30%）：橫向分兩大格，每格內有清晰細十字田字鋁框
    const outerT = 14;
    const midX = w / 2;
    const transMidY = Math.round(outerT + (transH - outerT) / 2);
    // 上層左右各格細十字田字鋁框
    drawAlumBar(outerT, transMidY - 4, w - outerT * 2, 8);
    drawAlumBar(Math.round(w * 0.25) - 4, outerT, 8, transH - outerT);
    drawAlumBar(Math.round(w * 0.75) - 4, outerT, 8, transH - outerT);
    // 上層中央主直分隔框
    drawAlumBar(midX - 7, outerT, 14, transH - outerT);

    // 3. 下層主窗（佔下方約 70%）：大片通透「田字」大格推拉鋁窗
    const mainMidY = Math.round(mainTop + (h - outerT - mainTop) / 2);
    // 下層中央大水平橫框（形成大片田字橫畫）
    drawAlumBar(outerT, mainMidY - 7, w - outerT * 2, 14);
    // 下層中央雙扇推拉交疊直框（形成大片田字直畫＋門鎖把手細節）
    drawAlumBar(midX - 11, mainTop, 22, h - outerT - mainTop);
    ctx.fillStyle = '#7b8792';
    ctx.fillRect(midX - 1, mainTop + 2, 2, h - outerT - mainTop - 4);
    // 推拉窗小扣鎖
    ctx.fillStyle = '#5a6570';
    ctx.fillRect(midX - 5, mainMidY - 36, 10, 22);

    // 4. 中央粗銀白鋁製橫樑（清楚區隔上層氣窗與下層大片田字主窗）
    drawAlumBar(0, transH, w, beamH);

    // 5. 四周外框銀白鋁框＋玻璃內緣細暗膠條（讓每個窗格邊界銳利立體）
    drawAlumBar(0, 0, w, outerT);
    drawAlumBar(0, h - outerT, w, outerT);
    drawAlumBar(0, 0, outerT, h);
    drawAlumBar(w - outerT, 0, outerT, h);

    ctx.strokeStyle = 'rgba(65, 82, 98, 0.45)';
    ctx.lineWidth = 2;
    ctx.strokeRect(outerT + 1, outerT + 1, w - outerT * 2 - 2, transH - outerT - 2);
    ctx.strokeRect(outerT + 1, mainTop + 1, w - outerT * 2 - 2, h - mainTop - outerT - 2);
  }, 1, 1);

  // 4. 教室磨石子地板
  texCache.terrazzo = makeCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#ddd7cc';
    ctx.fillRect(0, 0, w, h);
    // 細碎石點
    const colors = ['#b8b1a4', '#9e978a', '#efeae0', '#8d867a'];
    for (let i = 0; i < 650; i++) {
      ctx.fillStyle = colors[i % colors.length];
      const x = (i * 73) % w;
      const y = (i * 137) % h;
      ctx.fillRect(x, y, 2.2, 2.2);
    }
    // 銅條分隔線
    ctx.strokeStyle = 'rgba(150,130,90,0.45)';
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, w - 2, h - 2);
  }, 1, 1);

  // 5. 紅黃格紋迎賓前廣場地磚（參照 MAK_7114.JPG）
  texCache.plazaTile = makeCanvasTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#c85a48';
    ctx.fillRect(0, 0, w, h);
    // 幾何雙層黃框圖案
    ctx.strokeStyle = '#e7c167';
    ctx.lineWidth = 28;
    ctx.strokeRect(36, 36, w - 72, h - 72);
    ctx.lineWidth = 18;
    ctx.strokeRect(108, 108, w - 216, h - 216);
    // 細地磚格線
    ctx.strokeStyle = 'rgba(90,35,25,0.28)';
    ctx.lineWidth = 2;
    for (let i = 0; i < w; i += 32) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, h); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(w, i); ctx.stroke();
    }
  }, 1, 1);

  // 6. 校門外磚紅碎石紋人行道（參照 494540_0.jpg，柔和石縫避免遠距摩爾閃爍）
  texCache.redSidewalk = makeCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#9a948e';
    ctx.fillRect(0, 0, w, h);
    const polys = [
      [[5,5],[94,10],[82,86],[8,80]],
      [[102,8],[190,12],[176,92],[92,84]],
      [[196,10],[251,14],[248,96],[182,90]],
      [[6,90],[88,94],[102,174],[10,170]],
      [[98,94],[180,100],[166,182],[108,176]],
      [[188,102],[250,106],[250,188],[174,184]],
      [[8,180],[100,184],[90,250],[6,248]],
      [[108,188],[184,190],[176,250],[98,250]],
      [[192,192],[251,194],[251,250],[184,250]]
    ];
    polys.forEach((p, idx) => {
      ctx.beginPath();
      ctx.moveTo(p[0][0], p[0][1]);
      for (let i = 1; i < p.length; i++) ctx.lineTo(p[i][0], p[i][1]);
      ctx.closePath();
      ctx.fillStyle = idx % 2 === 0 ? '#c4422a' : '#b73923';
      ctx.fill();
    });
  }, 1, 1);

  // 7. 校門玄關主招牌：「屏東縣萬丹鄉 廣安國民小學 / Guangan Elementary School」
  texCache.schoolSign = makeCanvasTex(1024, 240, (ctx, w, h) => {
    // 淺灰白花崗岩洗石子門楣底
    ctx.fillStyle = '#dde0e2';
    ctx.fillRect(0, 0, w, h);
    // 齒飾邊框線
    ctx.fillStyle = '#c2c7cc';
    ctx.fillRect(0, 0, w, 16);
    ctx.fillRect(0, 146, w, 10);
    ctx.fillStyle = '#b4bac0';
    for (let x = 8; x < w; x += 28) ctx.fillRect(x, 16, 14, 10);

    // 上排中文校名（右至左傳統書寫風格：右側小字屏東縣萬丹鄉，中間大字廣安國民小學）
    ctx.fillStyle = '#1f2933';
    ctx.font = 'bold 26px "Microsoft JhengHei", "Noto Sans TC", serif';
    ctx.textAlign = 'center';
    ctx.fillText('屏  東  縣', 895, 68);
    ctx.fillText('萬  丹  鄉', 895, 108);

    ctx.font = 'bold 64px "DFKai-SB", "BiauKai", "Microsoft JhengHei", serif';
    ctx.fillText('學   小   民   國   安   廣', 465, 112);

    // 下排英文校名與地址
    ctx.fillStyle = '#5c4b37';
    ctx.font = 'bold 16px Arial, sans-serif';
    ctx.fillText('No.15, 8 Lane, Guang Zhi Street, Guang An Tsun, Wan Tan Hsiung, Pingtung', 512, 184);
    ctx.fillStyle = '#1d2731';
    ctx.font = 'bold 34px Arial, sans-serif';
    ctx.fillText('Guangan Elementary School', 512, 224);
  }, 1, 1);

  // 8. 穿堂「禮義廉恥」匾額
  texCache.mottoPlaque = makeCanvasTex(512, 128, (ctx, w, h) => {
    ctx.fillStyle = '#2d1c14';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#d4aa52';
    ctx.lineWidth = 8;
    ctx.strokeRect(8, 8, w - 16, h - 16);
    ctx.fillStyle = '#f2d388';
    ctx.font = 'bold 64px "DFKai-SB", "Microsoft JhengHei", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('恥  廉  義  禮', w / 2, h / 2 + 4);
  }, 1, 1);

  // 9. 穿堂彩繪「台灣地圖」壁畫（參照 MAK_7179.JPG）
  texCache.taiwanMural = makeCanvasTex(512, 512, (ctx, w, h) => {
    // 海洋藍底
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#7eb7d8');
    grad.addColorStop(1, '#4c8fb8');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // 台灣本島彩繪剪影
    ctx.save();
    ctx.translate(290, 260);
    ctx.rotate(-0.22);
    const regions = [
      { y: -150, h: 70, w: 68, col: '#f2b84b' },
      { y: -80,  h: 75, w: 96, col: '#7ec46b' },
      { y: -5,   h: 85, w: 105, col: '#f28b50' },
      { y: 80,   h: 80, w: 80, col: '#e85d63' },
      { y: 155,  h: 40, w: 40, col: '#8b6cc4' }
    ];
    regions.forEach((rg) => {
      ctx.fillStyle = rg.col;
      ctx.beginPath();
      ctx.ellipse(0, rg.y + rg.h / 2, rg.w / 2, rg.h * 0.62, 0, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();

    // 直式「台灣地圖」四字
    ctx.fillStyle = '#1a365d';
    ctx.font = 'bold 54px "Microsoft JhengHei", sans-serif';
    ctx.textAlign = 'center';
    ['台', '灣', '地', '圖'].forEach((ch, idx) => {
      ctx.fillText(ch, 95, 115 + idx * 78);
    });
  }, 1, 1);

  // 10. 學生美勞作品展示窗（一樓操場側走廊）
  texCache.studentArt = makeCanvasTex(512, 256, (ctx, w, h) => {
    ctx.fillStyle = '#e8e2d5';
    ctx.fillRect(0, 0, w, h);
    const frameColors = ['#f6c844', '#4fa3e0', '#ef6c57', '#67c27c', '#b47ede', '#f39c4b'];
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 6; c++) {
        const x = 14 + c * 82;
        const y = 16 + r * 118;
        ctx.fillStyle = frameColors[(r * 3 + c) % frameColors.length];
        ctx.fillRect(x, y, 70, 98);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(x + 6, y + 6, 58, 86);
        // 簡筆兒童畫色塊
        ctx.fillStyle = '#87ceeb';
        ctx.fillRect(x + 8, y + 8, 54, 42);
        ctx.fillStyle = '#68b96a';
        ctx.fillRect(x + 8, y + 50, 54, 40);
        ctx.fillStyle = '#f4c542';
        ctx.beginPath(); ctx.arc(x + 22, y + 24, 8, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = frameColors[(c + 2) % frameColors.length];
        ctx.fillRect(x + 28, y + 44, 24, 26);
      }
    }
  }, 1, 1);

  // 11. 廣園木匾牌：「廣園 二〇〇五年 廣安團隊」
  texCache.guangYuanSign = makeCanvasTex(512, 192, (ctx, w, h) => {
    ctx.fillStyle = '#5c341d';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#8a522e';
    ctx.lineWidth = 10;
    ctx.strokeRect(8, 8, w - 16, h - 16);
    ctx.fillStyle = '#e7c27d';
    ctx.font = 'bold 72px "DFKai-SB", "Microsoft JhengHei", serif';
    ctx.textAlign = 'center';
    ctx.fillText('園   廣', w / 2, 96);
    ctx.font = 'bold 28px "DFKai-SB", "Microsoft JhengHei", serif';
    ctx.fillText('二〇〇五年  廣安團隊', w / 2, 152);
  }, 1, 1);

  // 12. 司令台彩繪背牆
  texCache.stageMural = makeCanvasTex(512, 256, (ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#9bd6f2');
    grad.addColorStop(0.65, '#d7eef9');
    grad.addColorStop(0.65, '#8ec972');
    grad.addColorStop(1, '#5d9f48');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    // 彩虹拱弧
    const rColors = ['#ef5350', '#ffa726', '#ffee58', '#66bb6a', '#42a5f5'];
    rColors.forEach((col, i) => {
      ctx.strokeStyle = col;
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.arc(w / 2, h * 0.72, 165 - i * 11, Math.PI, 0);
      ctx.stroke();
    });
    // 腳踏車與奔跑剪影點綴
    ctx.fillStyle = '#2d4c2b';
    for (let i = 0; i < 6; i++) {
      const x = 90 + i * 68;
      ctx.beginPath(); ctx.arc(x, 188, 12, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(x + 28, 188, 12, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(x + 8, 155, 14, 24);
    }
  }, 1, 1);

  // 13. 彩繪校園圍牆
  texCache.paintedWall = makeCanvasTex(512, 160, (ctx, w, h) => {
    ctx.fillStyle = '#f2e09d';
    ctx.fillRect(0, 0, w, h);
    // 頂部紅瓦線與綠鏤空帶
    ctx.fillStyle = '#d96b43';
    ctx.fillRect(0, 0, w, 14);
    ctx.fillStyle = '#4f9c6d';
    ctx.fillRect(0, 14, w, 24);
    // 柱子彩條
    ctx.fillStyle = '#e55c4c';
    ctx.fillRect(0, 0, 18, h);
    ctx.fillStyle = '#4794d4';
    ctx.fillRect(250, 0, 18, h);
    // 彩繪童趣壁畫框
    const murals = [
      { x: 34, w: 196, sky: '#a8dcf5', hill: '#74c365', accent: '#f5b841' },
      { x: 284, w: 204, sky: '#fce2a6', hill: '#64b878', accent: '#e86a5a' }
    ];
    murals.forEach((m) => {
      ctx.fillStyle = m.sky;
      ctx.fillRect(m.x, 48, m.w, 96);
      ctx.fillStyle = m.hill;
      ctx.beginPath();
      ctx.arc(m.x + m.w * 0.35, 155, 70, Math.PI, 0);
      ctx.arc(m.x + m.w * 0.78, 155, 55, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = m.accent;
      ctx.beginPath(); ctx.arc(m.x + m.w - 34, 74, 16, 0, Math.PI * 2); ctx.fill();
    });
  }, 1, 1);

  // 14. 紅磚中庭步道
  texCache.redPath = makeCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#d9cbb8';
    ctx.fillRect(0, 0, w, h);
    for (let r = 0; r < 12; r++) {
      const off = (r % 2) * 21;
      for (let c = -1; c < 7; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? '#be6b52' : '#c9785d';
        ctx.fillRect(c * 42 + off + 2, r * 21.3 + 2, 38, 17.5);
      }
    }
  }, 1, 1);

  // 15. 太陽能光電板貼圖
  texCache.solarPanel = makeCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#182b49';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#6c8ab5';
    ctx.lineWidth = 3;
    for (let x = 0; x <= w; x += 64) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
    }
    for (let y = 0; y <= h; y += 32) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }
  }, 1, 1);

  // 16. 教室黑板貼圖
  texCache.blackboard = makeCanvasTex(512, 160, (ctx, w, h) => {
    ctx.fillStyle = '#234736';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#9c6f44';
    ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, w - 10, h - 10);
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.font = 'bold 26px "Microsoft JhengHei", sans-serif';
    ctx.fillText('自然與生活科技 — 單元觀察紀錄', 44, 58);
    ctx.font = '20px "Microsoft JhengHei", sans-serif';
    ctx.fillText('1. 觀察現象   2. 提出假設   3. 設計實驗   4. 歸納結論', 44, 106);
  }, 1, 1);

  // 17. 洗石子門柱紋理
  texCache.pebbleStone = makeCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#95918a';
    ctx.fillRect(0, 0, w, h);
    const cols = ['#7f7b74', '#aba79f', '#6c6862', '#bbb7b0'];
    for (let i = 0; i < 1400; i++) {
      ctx.fillStyle = cols[i % cols.length];
      ctx.fillRect((i * 53) % w, (i * 97) % h, 2.5, 2.5);
    }
    ctx.strokeStyle = 'rgba(60,58,55,0.35)';
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, w - 2, h - 2);
  }, 1, 1);

  // 18. 操場 200 米 7 道紅土 PU 跑道 ＋ 司令台側「100 公尺直線跑道一路連通至幼兒園廚房旁」＋ 中央無球架綜合球場線
  // 對應世界面積 58m × 88m（X ∈ [-70.5, -12.5], Z ∈ [-75.5, +12.5]）
  texCache.trackField = makeCanvasTex(1024, 1480, (ctx, w, h) => {
    // 操場大草地底
    ctx.fillStyle = '#6da34d';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 820; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(130,178,78,0.22)' : 'rgba(158,136,72,0.12)';
      ctx.beginPath();
      ctx.arc((i * 191) % w, (i * 313) % h, 18 + (i % 26), 0, Math.PI * 2);
      ctx.fill();
    }

    // 精準 1:1 比例換算（X: 58m / 1024px = 0.05664 m/px; Z: 88m / 1480px = 0.05946 m/px）
    const cx = 435;             // 世界 X = -45.86
    const cy = 630;             // 世界 Z = -38.04（正對司令台）
    const straightHalf = 195;   // 世界 11.6m
    const outerRX = 325;        // 世界 18.4m（西緣 X=-64.3，東緣 X=-27.4）
    const outerRY = 310;        // 世界 18.4m（北緣 Z=-68.1，南緣 Z=-8.0 緊貼 B 棟操場側）
    const laneW = 15.0;         // 每道約 0.85m
    const lanes = 7;
    const innerRX = outerRX - laneW * lanes; // 世界西內緣 X=-58.3（離 B 棟西端 -54.6 保留 3.7m 通道！）
    const westOuterX = cx - outerRX;
    const westInnerX = cx - innerRX;
    const sprintTopY = 75;      // 世界 Z = -71.0（北側跑道起點）
    const sprintBotY = 1448;    // 世界 Z = +10.6（一路穿過 B 棟西端旁直抵幼兒園廚房前！）

    function stadiumPath(rx, ry) {
      ctx.beginPath();
      ctx.ellipse(cx, cy - straightHalf, rx, ry, 0, Math.PI, 0, false);
      ctx.lineTo(cx + rx, cy + straightHalf);
      ctx.ellipse(cx, cy + straightHalf, rx, ry, 0, 0, Math.PI, false);
      ctx.closePath();
    }

    // ★ 先鋪司令台側「100 公尺直線跑道」（一路連通至幼兒園廚房旁！）
    ctx.fillStyle = '#b93f2b';
    ctx.fillRect(westOuterX, sprintTopY, laneW * lanes, sprintBotY - sprintTopY);

    // 再鋪 200 米環形跑道紅土 PU 外圈
    stadiumPath(outerRX, outerRY);
    ctx.fillStyle = '#b93f2b';
    ctx.fill();

    // 顆粒質感
    for (let i = 0; i < 2400; i++) {
      const gx = (i * 173) % w;
      const gy = (i * 257) % h;
      if (gx >= westOuterX && gx <= cx + outerRX && gy >= sprintTopY && gy <= sprintBotY) {
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255,210,190,0.06)' : 'rgba(70,15,8,0.06)';
        ctx.fillRect(gx, gy, 3, 3);
      }
    }

    // 畫出 100 公尺直線跑道白色 7 分道線（從北端貫穿司令台前直通廚房旁！）
    ctx.strokeStyle = 'rgba(255,255,255,0.92)';
    ctx.lineWidth = 2.2;
    for (let i = 0; i <= lanes; i++) {
      const lx = westOuterX + i * laneW;
      ctx.beginPath();
      ctx.moveTo(lx, sprintTopY);
      ctx.lineTo(lx, sprintBotY);
      ctx.stroke();
    }
    // 畫出 200 米環形跑道白色分道線
    for (let i = 0; i <= lanes; i++) {
      stadiumPath(outerRX - i * laneW, outerRY - i * (laneW * 0.95));
      ctx.stroke();
    }

    // 內圈草坪＋灰色水溝緣石
    const innerRY = outerRY - lanes * (laneW * 0.95);
    stadiumPath(innerRX, innerRY);
    ctx.fillStyle = '#6ba34a';
    ctx.fill();
    ctx.strokeStyle = '#9aa19d';
    ctx.lineWidth = 7;
    ctx.stroke();

    // ★ 100 公尺直線跑道起跑線（廚房旁南端）、終點線（北端）與 1～7 編號
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3.5;
    const sStart = sprintBotY - 38; // 幼兒園廚房旁起跑線
    ctx.beginPath(); ctx.moveTo(westOuterX, sStart); ctx.lineTo(westInnerX, sStart); ctx.stroke();
    const sEnd = sprintTopY + 56;   // 北側終點線
    ctx.beginPath(); ctx.moveTo(westOuterX, sEnd); ctx.lineTo(westInnerX, sEnd); ctx.stroke();
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(westOuterX, cy); ctx.lineTo(westInnerX, cy); ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 14px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let i = 1; i <= lanes; i++) {
      const lx = westInnerX - (i - 0.5) * laneW;
      ctx.fillText(String(i), lx, sStart + 18);
      ctx.fillText(String(i), lx, sEnd - 18);
    }
    // 東側直道（靠校舍）跑道編號
    const eastLineY = cy + straightHalf - 16;
    ctx.beginPath(); ctx.moveTo(cx + innerRX, eastLineY); ctx.lineTo(cx + outerRX, eastLineY); ctx.stroke();
    for (let i = 1; i <= lanes; i++) {
      const lx = cx + innerRX + (i - 0.5) * laneW;
      ctx.fillText(String(i), lx, eastLineY + 15);
    }

    // ★ 中央草坪上的淡黃綠色綜合球場（只有白線，無任何籃球架！）
    const bcW = 195;
    const bcH = 295;
    const bcX = cx - bcW / 2;
    const bcY = cy - bcH / 2;
    ctx.fillStyle = '#d6e38f';
    ctx.fillRect(bcX, bcY, bcW, bcH);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.strokeRect(bcX + 10, bcY + 10, bcW - 20, bcH - 20);
    ctx.beginPath(); ctx.moveTo(bcX + 10, cy); ctx.lineTo(bcX + bcW - 10, cy); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, 28, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeRect(bcX + 34, bcY + 10, bcW - 68, 54);
    ctx.strokeRect(bcX + 34, bcY + bcH - 64, bcW - 68, 54);
  }, 1, 1);

  // 19. 東北角「戶外籃球場」地面貼圖（參照空拍圖與獨輪車舞龍療癒圖）
  texCache.basketballCourt = makeCanvasTex(512, 768, (ctx, w, h) => {
    ctx.fillStyle = '#b9cc78';
    ctx.fillRect(0, 0, w, h);
    // 內場略深黃綠
    ctx.fillStyle = '#c8d984';
    ctx.fillRect(36, 44, w - 72, h - 88);
    // 輕微使用紋理
    for (let i = 0; i < 400; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(60,80,35,0.06)';
      ctx.fillRect((i * 89) % w, (i * 151) % h, 14, 14);
    }
    // 球場標準黃白標線
    ctx.strokeStyle = '#f5f7f0';
    ctx.lineWidth = 5;
    ctx.strokeRect(36, 44, w - 72, h - 88);
    // 中線與中圈
    ctx.beginPath(); ctx.moveTo(36, h / 2); ctx.lineTo(w - 36, h / 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(w / 2, h / 2, 54, 0, Math.PI * 2); ctx.stroke();
    // 兩端禁區與三分線
    ctx.strokeRect(w / 2 - 58, 44, 116, 132);
    ctx.strokeRect(w / 2 - 58, h - 176, 116, 132);
    ctx.beginPath(); ctx.arc(w / 2, 176, 44, 0, Math.PI); ctx.stroke();
    ctx.beginPath(); ctx.arc(w / 2, h - 176, 44, Math.PI, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(w / 2, 82, 152, 0.14 * Math.PI, 0.86 * Math.PI); ctx.stroke();
    ctx.beginPath(); ctx.arc(w / 2, h - 82, 152, 1.14 * Math.PI, 1.86 * Math.PI); ctx.stroke();
  }, 1, 1);

  // 20. 一樓風雨操場橫樑「SDGs 永續發展目標」彩色標語條（參照療癒圖 covered_sdgs.jpg）
  texCache.sdgsBanner = makeCanvasTex(1024, 96, (ctx, w, h) => {
    const items = [
      { bg: '#f39c12', code: 'SDG 11', label: '永續城鄉與社區' },
      { bg: '#2e7d32', code: 'SDG 13', label: '氣候行動' },
      { bg: '#e53935', code: 'SDG 10', label: '減少不平等' },
      { bg: '#1976d2', code: 'SDG 14', label: '保育海洋生態' },
      { bg: '#558b2f', code: 'SDG 15', label: '保育陸域生態' }
    ];
    const segW = w / items.length;
    items.forEach((it, idx) => {
      const x = idx * segW;
      ctx.fillStyle = it.bg;
      ctx.fillRect(x, 0, segW - 6, h);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 26px Arial, sans-serif';
      ctx.fillText(it.code, x + 16, 40);
      ctx.font = 'bold 22px "Microsoft JhengHei", sans-serif';
      ctx.fillText(it.label, x + 16, 76);
    });
  }, 1, 1);

  // 21. 非營利幼兒園廚房戶外小招牌（面向百米直線跑道南端起點）
  texCache.kitchenSign = makeCanvasTex(512, 128, (ctx, w, h) => {
    ctx.fillStyle = '#f8f2e2';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#2e7d52';
    ctx.fillRect(0, 0, w, 14);
    ctx.fillRect(0, h - 12, w, 12);
    ctx.strokeStyle = '#2e7d52';
    ctx.lineWidth = 6;
    ctx.strokeRect(5, 5, w - 10, h - 10);
    // 左側小廚帽／餐碗溫暖色徽
    ctx.fillStyle = '#f39c38';
    ctx.beginPath();
    ctx.arc(54, 64, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(54, 68, 13, 0, Math.PI, false);
    ctx.fill();
    ctx.fillRect(46, 52, 16, 12);
    // 主標與副標
    ctx.fillStyle = '#1f4f36';
    ctx.font = 'bold 42px "Microsoft JhengHei", "Noto Sans TC", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('幼兒園廚房', 284, 52);
    ctx.fillStyle = '#6c5840';
    ctx.font = 'bold 20px "Microsoft JhengHei", "Noto Sans TC", sans-serif';
    ctx.fillText('非營利幼兒園・營養餐點室', 284, 94);
  }, 1, 1);

  // 22. 屏東萬丹「紅豆田」程序化農田貼圖（深土畦溝＋整齊翠綠紅豆植株畦列＋熟紅豆莢點綴）
  function makeRedBeanFieldTex(leafPalette, soilCol, podDensity) {
    return makeCanvasTex(512, 512, (ctx, w, h) => {
      // 濕潤耕作田土底色
      ctx.fillStyle = soilCol;
      ctx.fillRect(0, 0, w, h);
      // 細緻泥土顆粒質感
      for (let i = 0; i < 900; i++) {
        ctx.fillStyle = i % 2 === 0 ? 'rgba(42,28,16,0.22)' : 'rgba(130,104,74,0.16)';
        ctx.fillRect((i * 131) % w, (i * 223) % h, 5, 4);
      }
      // 8 條整齊紅豆田畦（沿水平 X 方向成列，畦間保留清楚暗色灌溉溝）
      const rows = 8;
      const rowH = h / rows;
      for (let r = 0; r < rows; r++) {
        const yMid = (r + 0.5) * rowH;
        // 畦溝陰影線
        ctx.fillStyle = 'rgba(28, 20, 12, 0.42)';
        ctx.fillRect(0, r * rowH, w, 7);
        // 畦台主綠帶
        ctx.fillStyle = leafPalette[0];
        ctx.fillRect(0, r * rowH + 10, w, rowH - 18);
        // 濃密紅豆葉叢圓斑（呈現自然飽滿的豆苗冠層）
        for (let k = 0; k < 46; k++) {
          const cx = ((k * 37 + r * 53) % w);
          const cy = yMid + (((k * 19 + r * 11) % 15) - 7);
          const rad = 11 + ((k * 7 + r * 3) % 8);
          ctx.fillStyle = leafPalette[(k + r) % leafPalette.length];
          ctx.beginPath();
          ctx.arc(cx, cy, rad, 0, Math.PI * 2);
          ctx.fill();
        }
        // 萬丹紅豆特色：偶爾點綴深酒紅成熟豆莢與嫩黃小花點
        for (let p = 0; p < podDensity; p++) {
          const px = ((p * 67 + r * 89) % w);
          const py = yMid + (((p * 23 + r * 17) % 16) - 8);
          ctx.fillStyle = p % 5 === 0 ? '#d8b548' : '#8f2c26';
          ctx.beginPath();
          ctx.ellipse(px, py, 4.2, 2.2, ((p + r) % 4) * 0.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }, 1, 1);
  }

  texCache.redBeanField = makeRedBeanFieldTex(
    ['#3c7631', '#4c8839', '#326728', '#5b9740'],
    '#4f3b28',
    18
  );
  texCache.redBeanFieldAlt = makeRedBeanFieldTex(
    ['#366b2d', '#447b34', '#58893a', '#6d8f3b'],
    '#56412d',
    24
  );

  // 23. 屏東萬丹「檳榔園」底層深土與草叢地坪貼圖
  texCache.betelSoil = makeCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#473c2b';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 320; i++) {
      ctx.fillStyle = i % 3 === 0 ? 'rgba(54,88,38,0.42)' : (i % 3 === 1 ? 'rgba(38,66,28,0.38)' : 'rgba(92,74,50,0.28)');
      ctx.beginPath();
      ctx.arc((i * 83) % w, (i * 149) % h, 8 + (i % 14), 0, Math.PI * 2);
      ctx.fill();
    }
  }, 1, 1);

  // 24. 南側校園「水泥路面」貼圖（淺灰刷毛水泥＋整齊伸縮分割縫，從前廣場直通幼兒園廚房）
  texCache.concreteRoad = makeCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#c9ccd0';
    ctx.fillRect(0, 0, w, h);
    // 細微水泥砂石顆粒質感
    for (let i = 0; i < 900; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.14)' : 'rgba(95,100,108,0.12)';
      ctx.fillRect((i * 67) % w, (i * 113) % h, 2.5, 2.5);
    }
    // 細長伸縮分割縫與兩側淺灰收邊帶
    ctx.strokeStyle = 'rgba(110,115,122,0.45)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 2); ctx.lineTo(w, 2);
    ctx.moveTo(0, h - 2); ctx.lineTo(w, h - 2);
    ctx.moveTo(w / 2, 0); ctx.lineTo(w / 2, h);
    ctx.stroke();
    ctx.fillStyle = 'rgba(235,238,242,0.35)';
    ctx.fillRect(0, 4, w, 10);
    ctx.fillRect(0, h - 14, w, 10);
  }, 1, 1);

  return texCache;
};
