(() => {
  'use strict';

  // =========================================================================
  // Config — grid adapts to screen so the bouquet fills mobile portrait screens
  // =========================================================================
  const CHAR_ASPECT = 0.56;
  const RAMP = ' .:-=+*#%@';
  const RAMP_LEN = RAMP.length;
  const RIBBON_TEXT = 'มาง้ออะหายงอลได้ไหม';
  const WAIST_Y = -0.62;

  let COLS = 62, ROWS = 46, TOTAL = COLS * ROWS;

  function mulberry32(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
  const smoothstep = (a, b, x) => {
    const t = clamp((x - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  };
  const easeOut = (x) => 1 - Math.pow(1 - clamp(x, 0, 1), 3);
  function norm(x, y, z) {
    const l = Math.hypot(x, y, z) || 1;
    return [x / l, y / l, z / l];
  }
  function basisFromUp(dx, dy, dz) {
    const u = norm(dx, dy, dz);
    const ref = Math.abs(u[1]) < 0.95 ? [0, 1, 0] : [1, 0, 0];
    const r = norm(ref[1] * u[2] - ref[2] * u[1], ref[2] * u[0] - ref[0] * u[2], ref[0] * u[1] - ref[1] * u[0]);
    const f = [u[1] * r[2] - u[2] * r[1], u[2] * r[0] - u[0] * r[2], u[0] * r[1] - u[1] * r[0]];
    return { r, u, f };
  }

  // =========================================================================
  // Geometry
  // =========================================================================
  function buildWrap() {
    const pts = [];
    const nu = 48, nv = 72;
    for (let iu = 0; iu < nu; iu++) {
      const u = iu / (nu - 1);
      for (let iv = 0; iv < nv; iv++) {
        const th = (iv / nv) * Math.PI * 2;
        const c = Math.cos(th), s = Math.sin(th);
        const back = clamp((-s + 0.25) / 1.25, 0, 1);
        const botY = -1.3;
        const topY = 0.0 + 0.85 * Math.pow(back, 1.3);
        const y = botY + u * (topY - botY);
        const waistU = 0.3;
        let rad;
        if (u < waistU) rad = 0.13 + 0.08 * Math.pow((waistU - u) / waistU, 1.3);
        else rad = 0.13 + (0.7 + 0.25 * back) * Math.pow((u - waistU) / (1 - waistU), 0.9);
        const pleat = Math.sin(th * 6) * 0.03 * (u > waistU ? (u - waistU) : 0.2);
        const R = rad + pleat;
        const [nx, ny, nz] = norm(c, u < waistU ? 0.2 : -0.2, s + 0.3);
        let col = [140, 145, 158];
        if (s < -0.1 && u > 0.45) col = [200, 205, 218];
        if (u > 0.93) col = [235, 238, 248];
        if (s > 0.25 && u > waistU && u < 0.9) col = [110, 114, 126];
        pts.push({ x: R * c * 1.05, y, z: R * s * 0.85, nx, ny, nz, r: col[0], g: col[1], b: col[2], u });
      }
    }
    return pts;
  }

  function buildBow() {
    const pts = [];
    const bowY = WAIST_Y + 0.13;
    for (const side of [-1, 1]) {
      for (let i = 0; i < 30; i++) {
        const s = (i / 29) * Math.PI * 2;
        const lx = side * (0.03 + 0.26 * Math.pow(Math.sin(s * 0.5), 0.9));
        const ly = 0.13 * Math.sin(s) * Math.sin(s * 0.5);
        for (let w = 0; w < 5; w++) {
          const ww = (w / 4 - 0.5) * 0.06;
          const [nx, ny, nz] = norm(side * 0.3, Math.cos(s) * 0.6, 0.9);
          pts.push({ x: lx, y: bowY + ly + ww, z: 0.24, nx, ny, nz, r: 255, g: 50, b: 72, t: 0.3 + 0.4 * (i / 29) });
        }
      }
    }
    for (let a = 0; a < 10; a++) {
      for (let b = 0; b < 12; b++) {
        const ph = (a / 9) * Math.PI, th = (b / 12) * Math.PI * 2;
        const kx = 0.06 * Math.sin(ph) * Math.cos(th);
        const ky = 0.055 * Math.cos(ph);
        const kz = 0.05 * Math.sin(ph) * Math.sin(th);
        const [nx, ny, nz] = norm(kx, ky, kz + 0.04);
        pts.push({ x: kx, y: bowY + ky, z: 0.26 + kz, nx, ny, nz, r: 255, g: 70, b: 90, t: 0.2 });
      }
    }
    for (const side of [-1, 1]) {
      for (let i = 0; i < 30; i++) {
        const t = i / 29;
        const cx = side * (0.05 + 0.15 * t);
        const cy = WAIST_Y - 0.12 - 0.5 * t;
        for (let w = 0; w < 4; w++) {
          const ww = (w / 3 - 0.5) * 0.055;
          const [nx, ny, nz] = norm(side * 0.2, 0.2, 0.96);
          pts.push({ x: cx + ww, y: cy, z: 0.22 + 0.05 * t, nx, ny, nz, r: 240, g: 40, b: 62, t: 0.6 + 0.4 * t });
        }
      }
    }
    return pts;
  }

  // Roses: drawn as camera-facing ASCII spiral roses with a dark outline gap,
  // so each rose is clearly separated from its neighbours.
  const ROSES = [
    { cx: 0.0, cy: 0.70, cz: 0.05, radius: 0.25, start: 2.0, spin: 0.0 },
    { cx: -0.40, cy: 0.50, cz: 0.18, radius: 0.24, start: 2.7, spin: 1.3 },
    { cx: 0.41, cy: 0.51, cz: 0.17, radius: 0.24, start: 3.4, spin: 2.6 },
    { cx: 0.0, cy: 0.26, cz: 0.42, radius: 0.26, start: 4.1, spin: 0.7 },
    { cx: -0.62, cy: 0.18, cz: 0.12, radius: 0.21, start: 4.8, spin: 3.9 },
    { cx: 0.63, cy: 0.19, cz: 0.12, radius: 0.21, start: 5.4, spin: 5.1 },
    { cx: 0.0, cy: 0.98, cz: -0.22, radius: 0.2, start: 6.0, spin: 4.4 },
  ];

  function buildLeaves(rng) {
    const pts = [];
    const N = 12;
    for (let i = 0; i < N; i++) {
      const a = Math.PI * (0.88 + 1.24 * (i / (N - 1)));
      const bx = Math.cos(a) * 0.62, bz = Math.sin(a) * 0.4, by = 0.2 + rng() * 0.3;
      const basis = basisFromUp(Math.cos(a), 0.45 + rng() * 0.3, Math.sin(a) * 0.6 + 0.2);
      const len = 0.38 + rng() * 0.1, maxW = len * 0.38;
      const start = 1.6 + (i / N) * 2.2;
      for (let iu = 0; iu < 14; iu++) {
        const u = iu / 13;
        const hw = maxW * Math.sin(Math.pow(u, 0.7) * Math.PI);
        for (let iw = 0; iw < 5; iw++) {
          const wf = iw / 4 - 0.5;
          const lx = wf * 2 * hw, ly = u * len, lz = -0.08 * u * u;
          const x = bx + basis.r[0] * lx + basis.u[0] * ly + basis.f[0] * lz;
          const y = by + basis.r[1] * lx + basis.u[1] * ly + basis.f[1] * lz;
          const z = bz + basis.r[2] * lx + basis.u[2] * ly + basis.f[2] * lz;
          const vein = Math.abs(wf) < 0.15;
          pts.push({ x, y, z, nx: basis.f[0], ny: basis.f[1] + 0.5, nz: basis.f[2] + 0.4,
            r: vein ? 70 : 30, g: vein ? 205 : 160, b: vein ? 90 : 55, u, start });
        }
      }
    }
    return pts;
  }

  function buildFillers(rng) {
    const pts = [];
    const centers = [[-0.21, 0.44, 0.4], [0.21, 0.44, 0.4], [-0.22, 0.86, -0.05], [0.22, 0.86, -0.05],
      [-0.33, 0.14, 0.4], [0.33, 0.14, 0.4], [-0.6, 0.42, 0.1], [0.6, 0.42, 0.1]];
    centers.forEach(([cx, cy, cz], ci) => {
      for (let d = 0; d < 6; d++) {
        pts.push({ x: cx + (rng() - 0.5) * 0.1, y: cy + (rng() - 0.5) * 0.1, z: cz + 0.35,
          ch: d % 3 ? '*' : 'o', start: 6.2 + ci * 0.18 + rng() * 0.3 });
      }
    });
    return pts;
  }

  // =========================================================================
  // Renderer
  // =========================================================================
  const canvas = document.getElementById('ascii');
  const ctx = canvas.getContext('2d', { alpha: false });
  const hudFps = document.getElementById('hud-fps');
  const hudTime = document.getElementById('hud-time');
  const hudStatus = document.getElementById('hud-status');
  const hudSub = document.getElementById('hud-sub');
  const btnReplay = document.getElementById('btn-replay');

  let zBuf, chBuf, rBuf, gBuf, bBuf;
  function allocBuffers() {
    TOTAL = COLS * ROWS;
    zBuf = new Float32Array(TOTAL);
    chBuf = new Array(TOTAL);
    rBuf = new Uint8Array(TOTAL); gBuf = new Uint8Array(TOTAL); bBuf = new Uint8Array(TOTAL);
  }

  const rng = mulberry32(20261206);
  const wrapPts = buildWrap();
  const bowPts = buildBow();
  const leafPts = buildLeaves(rng);
  const fillerPts = buildFillers(rng);

  const snow = [];
  for (let i = 0; i < 80; i++) {
    snow.push({ x: (rng() - 0.5) * 4.2, y: (rng() - 0.5) * 4.4, z: -1 + rng() * 1.6,
      sp: 0.15 + rng() * 0.22, ph: rng() * 6.28, ch: ['.', '*', '+', "'"][i % 4], br: 0.4 + rng() * 0.55 });
  }

  const WORDS = (window.FALLING_WORDS && window.FALLING_WORDS.length)
    ? window.FALLING_WORDS
    : [{ text: RIBBON_TEXT, type: 'msg' }, { text: 'Last Christmas', type: 'lyric' }];
  const falling = [];
  let wordIdx = 0;
  let nextWordAt = 0;

  const LIGHT = norm(-0.35, 0.65, 0.7);
  const CAM = 3.6, FOV = 52;
  let CX = 31, CY = 20;

  let cssW = 0, cssH = 0, cellW = 8, cellH = 14, fontSize = 13;
  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    const vw = window.innerWidth, vh = window.innerHeight;
    // Make sure a 50 x 46 area (the bouquet + margin) always fits, then fill the screen
    cellH = Math.min((vh - 10) / 46, (vw - 8) / (50 * CHAR_ASPECT));
    cellW = cellH * CHAR_ASPECT;
    COLS = Math.max(50, Math.floor((vw - 8) / cellW));
    ROWS = Math.max(46, Math.floor((vh - 10) / cellH));
    fontSize = Math.max(7, cellH * 0.98);
    cssW = Math.ceil(cellW * COLS);
    cssH = Math.ceil(cellH * ROWS);
    CX = COLS * 0.5;
    CY = Math.max(ROWS * 0.44, ROWS - 25);
    canvas.style.width = cssW + 'px';
    canvas.style.height = cssH + 'px';
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    allocBuffers();
  }
  window.addEventListener('resize', resize);
  resize();

  let dragging = false, lpx = 0, lpy = 0, uYaw = 0, uPitch = 0;
  canvas.addEventListener('pointerdown', (e) => { dragging = true; lpx = e.clientX; lpy = e.clientY; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    uYaw = clamp(uYaw + (e.clientX - lpx) * 0.008, -1.1, 1.1);
    uPitch = clamp(uPitch + (e.clientY - lpy) * 0.006, -0.45, 0.55);
    lpx = e.clientX; lpy = e.clientY;
  });
  const endDrag = () => { dragging = false; };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  let cY = 1, sY = 0, cP = 1, sP = 0;

  // Returns [col, row, depthZ, scale] or null
  function project(wx, wy, wz) {
    const x1 = wx * cY + wz * sY;
    const z1 = -wx * sY + wz * cY;
    const y2 = wy * cP - z1 * sP;
    const z2 = wy * sP + z1 * cP;
    const d = CAM - z2;
    if (d <= 0.3) return null;
    const k = FOV / d;
    return [CX + (x1 * k) / CHAR_ASPECT, CY - y2 * k, z2, k];
  }

  function put(idx, z, ch, r, g, b) {
    if (z <= zBuf[idx]) return;
    zBuf[idx] = z;
    chBuf[idx] = ch; rBuf[idx] = r; gBuf[idx] = g; bBuf[idx] = b;
  }

  function plot(wx, wy, wz, nx, ny, nz, r, g, b, forced) {
    const p = project(wx, wy, wz);
    if (!p) return;
    const sx = p[0] | 0, sy = p[1] | 0;
    if (sx < 0 || sx >= COLS || sy < 0 || sy >= ROWS) return;
    const idx = sy * COLS + sx;
    if (p[2] <= zBuf[idx]) return;
    if (forced) { put(idx, p[2], forced, r, g, b); return; }
    const nx1 = nx * cY + nz * sY;
    const nz1 = -nx * sY + nz * cY;
    const ny2 = ny * cP - nz1 * sP;
    const nz2 = ny * sP + nz1 * cP;
    const [ux, uy, uz] = norm(nx1, ny2, nz2);
    const dl = ux * LIGHT[0] + uy * LIGHT[1] + uz * LIGHT[2];
    const lum = clamp(0.28 + (dl > 0 ? dl : -dl * 0.25) * 0.75, 0.12, 1);
    const sh = 0.55 + 0.55 * lum;
    put(idx, p[2], RAMP[clamp(Math.floor(lum * (RAMP_LEN - 1)), 1, RAMP_LEN - 1)],
      clamp(r * sh, 0, 255), clamp(g * sh, 0, 255), clamp(b * sh, 0, 255));
  }

  // Classic ASCII spiral rose, always facing the viewer
  function drawRose(R, bloom, t) {
    const p = project(R.cx, R.cy, R.cz);
    if (!p) return;
    const rad = R.radius * p[3] * (0.3 + 0.7 * bloom); // radius in rows
    const outline = rad * 1.18;
    const r0 = Math.floor(p[1] - outline), r1 = Math.ceil(p[1] + outline);
    const c0 = Math.floor(p[0] - outline / CHAR_ASPECT), c1 = Math.ceil(p[0] + outline / CHAR_ASPECT);
    const twist = R.spin + (1 - bloom) * 2.5 + Math.sin(t * 0.8 + R.spin) * 0.08;
    for (let row = Math.max(0, r0); row <= Math.min(ROWS - 1, r1); row++) {
      for (let col = Math.max(0, c0); col <= Math.min(COLS - 1, c1); col++) {
        const dx = (col + 0.5 - p[0]) * CHAR_ASPECT;
        const dy = row + 0.5 - p[1];
        const dist = Math.hypot(dx, dy);
        const d = dist / rad;
        const ang = Math.atan2(dy, dx);
        const edge = 1 + 0.07 * Math.cos(ang * 5 + twist); // scalloped petals
        const idx = row * COLS + col;
        const z = p[2] + 0.35 + (1 - Math.min(d, 1)) * 0.15;
        if (d > edge) {
          // Dark gap ring separates neighbouring roses
          if (dist < outline) put(idx, z - 0.05, ' ', 0, 0, 0);
          continue;
        }
        let ch, cr, cg, cb;
        if (d < 0.2) {
          ch = '@'; cr = 150; cg = 12; cb = 30;
        } else {
          const spiral = Math.sin(ang + d * 11 - twist);
          if (spiral > 0.25) {
            // petal face: brighter towards the rim, lit from upper-left
            const lit = 0.75 + 0.25 * Math.cos(ang + 2.4);
            ch = d > 0.78 ? '%' : '#';
            cr = (205 + 50 * d) * lit; cg = (28 + 60 * d) * lit; cb = (48 + 60 * d) * lit;
          } else {
            // groove between petals
            ch = d > 0.78 ? ')' : '(';
            if (Math.cos(ang) < 0) ch = d > 0.78 ? '(' : ')';
            cr = 115; cg = 10; cb = 26;
          }
          if (d > edge - 0.12) { ch = 'o'; cr = 255; cg = 125; cb = 145; } // bright rim
        }
        put(idx, z, ch, clamp(cr, 0, 255), clamp(cg, 0, 255), clamp(cb, 0, 255));
      }
    }
  }

  // =========================================================================
  // Overlays drawn with real fonts (Thai text needs proper shaping)
  // =========================================================================
  const THAI_FONT = '"Noto Sans Thai", "Leelawadee UI", Tahoma, sans-serif';

  function drawRibbonBanner(alpha) {
    if (alpha <= 0) return;
    const p = project(0, WAIST_Y, 0.22);
    if (!p) return;
    const x = p[0] * cellW, y = p[1] * cellH;
    const fs = Math.max(12, cellH * 1.2);
    ctx.font = `600 ${fs}px ${THAI_FONT}`;
    const tw = ctx.measureText(RIBBON_TEXT).width;
    const w = (tw + fs * 1.6) * (0.2 + 0.8 * alpha);
    const h = fs * 1.75;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    ctx.fillStyle = '#7a0c1f';
    for (const side of [-1, 1]) {
      const ex = side * (w / 2);
      ctx.beginPath();
      ctx.moveTo(ex - side * fs * 0.3, -h / 2 + h * 0.18);
      ctx.lineTo(ex + side * fs * 1.1, -h / 2 + h * 0.18);
      ctx.lineTo(ex + side * fs * 0.6, h * 0.18 + h * 0.15);
      ctx.lineTo(ex + side * fs * 1.1, h / 2 + h * 0.18);
      ctx.lineTo(ex - side * fs * 0.3, h / 2 + h * 0.18);
      ctx.closePath();
      ctx.fill();
    }
    const grad = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
    grad.addColorStop(0, '#e2304e');
    grad.addColorStop(0.55, '#b5182f');
    grad.addColorStop(1, '#8c1024');
    ctx.fillStyle = grad;
    ctx.shadowColor = 'rgba(230, 40, 70, 0.45)';
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.moveTo(-w / 2, -h / 2);
    ctx.quadraticCurveTo(0, -h / 2 + h * 0.18, w / 2, -h / 2);
    ctx.lineTo(w / 2, h / 2);
    ctx.quadraticCurveTo(0, h / 2 + h * 0.18, -w / 2, h / 2);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;
    if (alpha > 0.6) {
      ctx.globalAlpha = (alpha - 0.6) / 0.4;
      ctx.fillStyle = '#fff4f6';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = 'rgba(60, 0, 12, 0.7)';
      ctx.shadowBlur = 3;
      ctx.fillText(RIBBON_TEXT, 0, h * 0.08);
    }
    ctx.restore();
  }

  // Falling words stay OFF the bouquet: they use side margins when the screen is wide,
  // otherwise they fall in the open sky above the bouquet and fade out before touching it.
  function bouquetBounds() {
    const k = FOV / CAM;
    const halfW = (1.22 * k / CHAR_ASPECT) * cellW;
    const top = (CY - 1.32 * k) * cellH;
    return { left: CX * cellW - halfW, right: CX * cellW + halfW, top };
  }

  function updateFallingWords(t, dt) {
    const B = bouquetBounds();
    if (t > 7.5 && t >= nextWordAt) {
      const w = WORDS[wordIdx % WORDS.length];
      wordIdx++;
      const fs = Math.max(13, cellH * (w.type === 'msg' ? 1.2 : 1.05));
      ctx.font = `500 ${fs}px ${THAI_FONT}`;
      const tw = ctx.measureText(w.text).width;
      const pad = 10;
      const zones = [];
      if (B.left - pad * 2 > tw) zones.push([pad + tw / 2, B.left - pad - tw / 2]);
      if (cssW - B.right - pad * 2 > tw) zones.push([B.right + pad + tw / 2, cssW - pad - tw / 2]);
      let x, limit;
      if (zones.length) {
        const zn = zones[Math.floor(Math.random() * zones.length)];
        x = zn[0] + Math.random() * Math.max(0, zn[1] - zn[0]);
        limit = cssH + fs;
      } else {
        x = pad + tw / 2 + Math.random() * Math.max(1, cssW - tw - pad * 2);
        limit = B.top;
      }
      falling.push({ text: w.text, type: w.type, x, y: -fs, fs, limit,
        sp: Math.max(24, (limit + fs) / 9), ph: Math.random() * 6.28 });
      nextWordAt = t + 1.8 + Math.random() * 0.8;
    }
    for (let i = falling.length - 1; i >= 0; i--) {
      const f = falling[i];
      f.y += f.sp * dt;
      if (f.y > f.limit) falling.splice(i, 1);
    }
  }

  function drawFallingWords(t) {
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const f of falling) {
      const span = f.limit + f.fs;
      const fadeIn = clamp((f.y + f.fs) / (span * 0.15), 0, 1);
      const fadeOut = clamp((f.limit - f.y) / (span * 0.25), 0, 1);
      ctx.globalAlpha = fadeIn * fadeOut * 0.9;
      ctx.font = `500 ${f.fs}px ${THAI_FONT}`;
      ctx.fillStyle = f.type === 'msg' ? '#ff8da1' : '#dfe8ff';
      ctx.fillText(f.text, f.x + Math.sin(t * 0.9 + f.ph) * cellW, f.y);
    }
    ctx.globalAlpha = 1;
  }

  // =========================================================================
  // Loop
  // =========================================================================
  const GROW = 7.2;
  let t0 = performance.now(), last = t0, fps = 60, tick = 0;

  function replay() {
    t0 = performance.now();
    falling.length = 0;
    nextWordAt = 0;
  }
  window.__bouquet = { replay };
  if (btnReplay) btnReplay.addEventListener('click', replay);

  function frame(now) {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    if (dt > 0) fps = fps * 0.92 + (1 / dt) * 0.08;
    const t = (now - t0) / 1000;

    if (!dragging) { uYaw *= Math.pow(0.22, dt); uPitch *= Math.pow(0.22, dt); }
    const yaw = Math.sin(t * 0.6) * 0.15 + uYaw;
    const pitch = 0.14 + Math.sin(t * 0.4) * 0.04 + uPitch;
    cY = Math.cos(yaw); sY = Math.sin(yaw); cP = Math.cos(pitch); sP = Math.sin(pitch);

    zBuf.fill(-1e9);
    chBuf.fill('');

    for (const f of snow) {
      f.y -= f.sp * dt;
      if (f.y < -2.2) { f.y = 2.2; f.x = (rng() - 0.5) * 4.2; }
      const v = clamp(210 * f.br * (0.75 + 0.25 * Math.sin(t * 2 + f.ph)), 50, 235);
      plot(f.x + Math.sin(t * 0.5 + f.ph) * 0.1, f.y, f.z, 0, 0, 1, v * 0.92, v * 0.96, v, f.ch);
    }

    const wp = easeOut(t / 2.3);
    for (const p of wrapPts) if (p.u <= wp) plot(p.x, p.y, p.z, p.nx, p.ny, p.nz, p.r, p.g, p.b, null);

    const bp = smoothstep(1.3, 2.5, t);
    for (const p of bowPts) if (p.t <= bp) plot(p.x, p.y, p.z, p.nx, p.ny, p.nz, p.r, p.g, p.b, null);

    for (const p of leafPts) {
      const lp = smoothstep(p.start, p.start + 0.9, t);
      if (lp > 0 && p.u <= lp) plot(p.x, p.y, p.z, p.nx, p.ny, p.nz, p.r, p.g, p.b, null);
    }

    let bloomed = 0;
    for (const R of ROSES) {
      const age = t - R.start;
      if (age <= 0) continue;
      const bloom = easeOut(age / 1.1);
      if (bloom > 0.85) bloomed++;
      drawRose(R, bloom, t);
    }

    for (let i = 0; i < fillerPts.length; i++) {
      const p = fillerPts[i];
      if (t < p.start) continue;
      const m = smoothstep(p.start, p.start + 0.4, t) * (0.85 + 0.15 * Math.sin(t * 2.6 + i));
      plot(p.x, p.y, p.z, 0, 0, 1, 250 * m, 250 * m, 255 * m, p.ch);
    }

    updateFallingWords(t, dt);

    ctx.fillStyle = '#050507';
    ctx.fillRect(0, 0, cssW, cssH);

    drawFallingWords(t);

    ctx.font = `600 ${fontSize.toFixed(2)}px ui-monospace, "Cascadia Code", Consolas, monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    let lastStyle = '';
    for (let row = 0; row < ROWS; row++) {
      const yy = (row + 0.5) * cellH;
      const off = row * COLS;
      for (let col = 0; col < COLS; col++) {
        const idx = off + col;
        const ch = chBuf[idx];
        if (!ch || ch === ' ') continue;
        const st = `rgb(${rBuf[idx]},${gBuf[idx]},${bBuf[idx]})`;
        if (st !== lastStyle) { ctx.fillStyle = st; lastStyle = st; }
        ctx.fillText(ch, (col + 0.5) * cellW, yy);
      }
    }

    drawRibbonBanner(smoothstep(2.3, 3.4, t));

    if (++tick % 5 === 0) {
      hudFps.textContent = `${fps.toFixed(1)} fps`;
      hudTime.textContent = `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
      if (t < GROW) {
        hudStatus.textContent = `growing ${Math.min(99.9, (t / GROW) * 100).toFixed(1)}%`;
        hudSub.textContent = `roses ${bloomed}/${ROSES.length}`;
      } else {
        hudStatus.textContent = `roses ${ROSES.length}/${ROSES.length}`;
        hudSub.textContent = 'lyrics falling ❄';
      }
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
