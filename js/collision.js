/**
 * 廣安國小 3D 虛擬校園 — 實體碰撞防穿牆系統（自動掃描場景 Box3 ＋ 分高度判斷 ＋ 分軸滑牆）
 * 支援：
 *  - 自動跳過 userData.noCollide 標記之微開木門扇、廁所門扇與樓梯踏步
 *  - 依玩家當前樓層腳底高度 footY 動態比對 [footY + 0.35, footY + 1.75] 障礙物
 *  - 玩家半徑 0.26m（確保 1.05m 教室門洞與 1.85m 廁所門洞順暢通行不卡住）
 *  - 子步長分軸滑牆（Axis-separated sliding），貼牆與擦過 2F/3F 女兒牆時滑順不掉樓
 */
window.CampusApp = window.CampusApp || {};

window.CampusApp.createCollisionSystem = function (buildingRoot, groundsRoot) {
  // 玩家半徑 0.20m（直徑 0.40m）：穩穩擋住實牆與 2F/3F 女兒牆，過 1.25m 教室門洞與廁所門更寬鬆滑順
  const PLAYER_RADIUS = 0.20;
  const BODY_BOTTOM_OFFSET = 0.35;
  const BODY_TOP_OFFSET = 1.75;
  const MAX_SUBSTEP = 0.12;

  // 校園外圍安全邊界（對齊彩繪圍牆、南側圍牆 Z=+22.5 與廣志街馬路）
  const WORLD_BOUNDS = {
    minX: -71.5,
    maxX: 35.5,
    minZ: -74.5,
    maxZ: 21.8
  };

  // 各樓層與半層樓梯平台基準高程（用於精準辨識樓板與樓梯出入口平台，絕不卡腳卡頭）
  const FLOOR_LEVELS = [0.0, 0.45, 2.25, 4.05, 5.85, 7.65, 11.25];

  function isNearFloorLevel(y) {
    for (let i = 0; i < FLOOR_LEVELS.length; i++) {
      if (Math.abs(y - FLOOR_LEVELS[i]) <= 0.14) return true;
    }
    return false;
  }

  function hasNoCollideFlag(obj) {
    let cur = obj;
    while (cur) {
      if (cur.userData && cur.userData.noCollide === true) return true;
      if (cur.name === 'NationalFlag' || cur.name === 'HealingPhotoPins') return true;
      cur = cur.parent;
    }
    return false;
  }

  const colliders = [];

  function collectFromRoot(root) {
    if (!root) return;
    root.updateMatrixWorld(true);
    const tmpBox = new THREE.Box3();

    root.traverse((obj) => {
      if (!obj.isMesh || obj.isSprite || !obj.visible) return;
      if (hasNoCollideFlag(obj)) return;

      tmpBox.setFromObject(obj);
      if (tmpBox.isEmpty()) return;

      const minX = tmpBox.min.x;
      const maxX = tmpBox.max.x;
      const minY = tmpBox.min.y;
      const maxY = tmpBox.max.y;
      const minZ = tmpBox.min.z;
      const maxZ = tmpBox.max.z;

      const sizeX = maxX - minX;
      const sizeY = maxY - minY;
      const sizeZ = maxZ - minZ;

      // 1. 跳過無效極薄幾何或遠高於三樓行走空間的屋頂／太陽能板／高樹冠
      if (sizeY < 0.015 || (sizeX < 0.015 && sizeZ < 0.015)) return;
      if (minY > 10.2) return;

      // 2. 跳過寬大薄水平面（大地、馬路、人行道、廣場、操場、球場、1F 基座、屋頂、紅豆田、軟墊）
      if (sizeY <= 0.50 && sizeX >= 2.2 && sizeZ >= 2.2) return;

      // 3. 跳過地面低矮台階、門檻、沙坑護緣、田埂、紅豆畦列、水溝邊緣
      if (sizeY < 0.35 && maxY <= 0.48) return;

      // 4. 跳過緊貼各樓層地坪的窄幅樓板／樓梯口踏板平台（避免爬樓梯頂端被樓板側面擋住）
      if (sizeY <= 0.26 && Math.min(sizeX, sizeZ) >= 0.50 && isNearFloorLevel(maxY)) return;

      // 5. 戶外群組（groundsRoot）內高度位於二樓以上之高處裝飾（如樹葉球冠、旗桿頂等）不阻擋 2F/3F 走廊
      if (root === groundsRoot && minY >= 2.3) return;

      colliders.push({ minX, maxX, minY, maxY, minZ, maxZ });
    });
  }

  collectFromRoot(buildingRoot);
  collectFromRoot(groundsRoot);

  function clampWorld(x, z) {
    return {
      x: Math.max(WORLD_BOUNDS.minX, Math.min(WORLD_BOUNDS.maxX, x)),
      z: Math.max(WORLD_BOUNDS.minZ, Math.min(WORLD_BOUNDS.maxZ, z))
    };
  }

  /**
   * 檢測玩家圓柱體（半徑 radius、高度區間 [footY + 0.35, footY + 1.75]）是否碰撞任何障礙物
   */
  function isBlocked(x, z, footY, radius = PLAYER_RADIUS) {
    if (
      x < WORLD_BOUNDS.minX ||
      x > WORLD_BOUNDS.maxX ||
      z < WORLD_BOUNDS.minZ ||
      z > WORLD_BOUNDS.maxZ
    ) {
      return true;
    }

    const bodyMinY = footY + BODY_BOTTOM_OFFSET;
    const bodyMaxY = footY + BODY_TOP_OFFSET;
    const rSq = radius * radius;

    for (let i = 0; i < colliders.length; i++) {
      const b = colliders[i];
      if (b.maxY <= bodyMinY || b.minY >= bodyMaxY) continue;
      // 快速 XZ 包圍盒剔除
      if (
        x + radius <= b.minX ||
        x - radius >= b.maxX ||
        z + radius <= b.minZ ||
        z - radius >= b.maxZ
      ) {
        continue;
      }
      // 精準圓形對 AABB 距離判定（門洞轉角與圓柱滑行更順暢）
      const nearX = Math.max(b.minX, Math.min(x, b.maxX));
      const nearZ = Math.max(b.minZ, Math.min(z, b.maxZ));
      const dx = x - nearX;
      const dz = z - nearZ;
      if (dx * dx + dz * dz < rSq) {
        return true;
      }
    }
    return false;
  }

  /**
   * 子步長分軸滑牆移動解算：先試 X 再試 Z，避免衝刺穿牆且貼牆滑行自然
   */
  function resolveMove(curX, curZ, nextX, nextZ, footY) {
    const clampedTarget = clampWorld(nextX, nextZ);
    const totalDX = clampedTarget.x - curX;
    const totalDZ = clampedTarget.z - curZ;
    const dist = Math.hypot(totalDX, totalDZ);
    if (dist < 1e-6) return { x: curX, z: curZ, collided: false };

    const steps = Math.max(1, Math.ceil(dist / MAX_SUBSTEP));
    const stepDX = totalDX / steps;
    const stepDZ = totalDZ / steps;

    let x = curX;
    let z = curZ;
    let collided = false;

    for (let s = 0; s < steps; s++) {
      // 先嘗試 X 軸移動
      const candX = Math.max(WORLD_BOUNDS.minX, Math.min(WORLD_BOUNDS.maxX, x + stepDX));
      if (!isBlocked(candX, z, footY)) {
        x = candX;
      } else {
        collided = true;
      }

      // 再嘗試 Z 軸移動
      const candZ = Math.max(WORLD_BOUNDS.minZ, Math.min(WORLD_BOUNDS.maxZ, z + stepDZ));
      if (!isBlocked(x, candZ, footY)) {
        z = candZ;
      } else {
        collided = true;
      }
    }

    return { x, z, collided };
  }

  /**
   * 安全落點微調：若傳送點或重新開啟防穿牆時位於障礙物內，自動搜尋最近無碰撞空位
   */
  function findSafePosition(x, z, footY) {
    const base = clampWorld(x, z);
    if (!isBlocked(base.x, base.z, footY)) return base;

    const radii = [0.25, 0.5, 0.75, 1.05, 1.4, 1.8, 2.3];
    const dirs = 16;
    for (let rIdx = 0; rIdx < radii.length; rIdx++) {
      const r = radii[rIdx];
      for (let d = 0; d < dirs; d++) {
        const ang = (d / dirs) * Math.PI * 2;
        const tx = base.x + Math.cos(ang) * r;
        const tz = base.z + Math.sin(ang) * r;
        if (!isBlocked(tx, tz, footY)) {
          return { x: tx, z: tz };
        }
      }
    }
    return base;
  }

  return {
    resolveMove,
    isBlocked,
    findSafePosition,
    clampWorld,
    getColliderCount: () => colliders.length,
    rebuild() {
      colliders.length = 0;
      collectFromRoot(buildingRoot);
      collectFromRoot(groundsRoot);
      return colliders.length;
    }
  };
};
