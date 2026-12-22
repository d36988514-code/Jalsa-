/**
 * Procedural Dirty Glass Texture & Real-Time Squeegee Reveal Mask Engine.
 * Zero external assets. Paints realistic dust haze, water stains, fingerprints,
 * dirt streaks, and soap scum marks onto an offscreen/display canvas, then
 * erases them cleanly behind the 3D squeegee blade to reveal the live webpage.
 */

export interface WaterDroplet {
  x: number;
  y: number;
  r: number;
  vy: number;
  maxY: number;
  tint: 'yellow' | 'clear';
  alpha: number;
  trailLength: number;
}

function rand(seed: number): number {
  const x = Math.sin(seed * 91.73 + 47.21) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * Paint a realistic dirty window/glass film across the entire viewport canvas.
 */
export function paintDirtyGlassLayer(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
): void {
  ctx.save();
  ctx.globalCompositeOperation = 'source-over';
  ctx.clearRect(0, 0, width, height);

  // 1. Base translucent dusty haze so the CleanCountry hero peeks faintly underneath
  const baseGrad = ctx.createLinearGradient(0, 0, width, height);
  baseGrad.addColorStop(0, 'rgba(196, 204, 212, 0.84)');
  baseGrad.addColorStop(0.45, 'rgba(182, 191, 200, 0.78)');
  baseGrad.addColorStop(1, 'rgba(166, 178, 190, 0.86)');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, width, height);

  // 2. Soft organic mottled grime / dust clouds
  const cloudCount = Math.min(75, Math.max(40, Math.floor((width * height) / 22000)));
  for (let i = 0; i < cloudCount; i++) {
    const cx = rand(i * 3.1) * width;
    const cy = rand(i * 7.4) * height;
    const r = (0.09 + rand(i * 11.2) * 0.18) * Math.max(width, height) * 0.55;
    const g = ctx.createRadialGradient(cx, cy, r * 0.05, cx, cy, r);
    const warm = i % 3 === 0;
    if (warm) {
      g.addColorStop(0, 'rgba(148, 138, 122, 0.24)');
      g.addColorStop(0.6, 'rgba(155, 149, 139, 0.10)');
      g.addColorStop(1, 'rgba(155, 149, 139, 0)');
    } else {
      g.addColorStop(0, 'rgba(92, 106, 122, 0.20)');
      g.addColorStop(0.6, 'rgba(116, 130, 145, 0.08)');
      g.addColorStop(1, 'rgba(116, 130, 145, 0)');
    }
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // 3. Chalky dried soap-scum wipe marks (big hazy diagonal arcs)
  ctx.lineCap = 'round';
  for (let i = 0; i < 16; i++) {
    const sx = rand(i * 14.3) * width;
    const sy = rand(i * 19.7) * height;
    const len = 140 + rand(i * 6.5) * 320;
    const ang = (rand(i * 9.8) - 0.5) * 0.9 - 0.2;
    const ex = sx + Math.cos(ang) * len;
    const ey = sy + Math.sin(ang) * len;

    ctx.strokeStyle =
      i % 2 === 0 ? 'rgba(236, 241, 246, 0.28)' : 'rgba(215, 224, 232, 0.20)';
    ctx.lineWidth = 22 + rand(i * 15.1) * 44;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo(
      (sx + ex) / 2 + (rand(i * 2.2) - 0.5) * 90,
      (sy + ey) / 2 + (rand(i * 5.6) - 0.5) * 90,
      ex,
      ey,
    );
    ctx.stroke();
  }

  // 4. Vertical dirt & rainwater drip streaks with dark mineral edges
  const streakCount = Math.min(60, Math.max(26, Math.floor(width / 28)));
  for (let i = 0; i < streakCount; i++) {
    const x = rand(i * 21.4) * width;
    const y0 = rand(i * 8.8) * height * 0.65;
    const len = 90 + rand(i * 13.5) * height * 0.52;
    const w = 1.5 + rand(i * 4.9) * 5.5;

    const grad = ctx.createLinearGradient(x, y0, x, y0 + len);
    grad.addColorStop(0, 'rgba(90, 96, 102, 0.04)');
    grad.addColorStop(0.18, 'rgba(84, 90, 98, 0.22)');
    grad.addColorStop(0.82, 'rgba(72, 78, 86, 0.28)');
    grad.addColorStop(1, 'rgba(66, 72, 80, 0.36)');

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.roundRect(x, y0, w, len, w / 2);
    ctx.fill();

    // Dried bead ring at bottom of streak
    ctx.fillStyle = 'rgba(70, 76, 84, 0.26)';
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y0 + len, w * 0.9, w * 1.15, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // 5. Realistic hard-water circular stain rings with mineral rims
  const stainCount = Math.min(48, Math.max(22, Math.floor((width * height) / 36000)));
  for (let i = 0; i < stainCount; i++) {
    const cx = rand(i * 33.1) * width;
    const cy = rand(i * 27.6) * height;
    const rx = 10 + rand(i * 16.3) * 38;
    const ry = rx * (0.8 + rand(i * 12.9) * 0.35);

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rand(i * 5.1) * Math.PI);

    // Cloudy interior deposit
    ctx.fillStyle = 'rgba(220, 226, 232, 0.16)';
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();

    // Crisp outer mineral edge ring
    ctx.strokeStyle = 'rgba(104, 114, 124, 0.26)';
    ctx.lineWidth = 1.4 + rand(i * 3.7) * 1.8;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore();
  }

  // 6. Authentic fingerprint oil smudges (elliptical ridge whorls)
  const printCount = 14;
  for (let i = 0; i < printCount; i++) {
    const px = (0.08 + rand(i * 41.2) * 0.84) * width;
    const py = (0.1 + rand(i * 17.8) * 0.8) * height;
    const ang = (rand(i * 23.1) - 0.5) * 1.4;
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(ang);

    // Soft oil pad
    const oil = ctx.createRadialGradient(0, 0, 2, 0, 0, 32);
    oil.addColorStop(0, 'rgba(110, 118, 128, 0.22)');
    oil.addColorStop(1, 'rgba(110, 118, 128, 0)');
    ctx.fillStyle = oil;
    ctx.beginPath();
    ctx.ellipse(0, 0, 24, 34, 0, 0, Math.PI * 2);
    ctx.fill();

    // Concentric fingerprint ridges
    ctx.strokeStyle = 'rgba(82, 92, 104, 0.2)';
    ctx.lineWidth = 1.1;
    for (let r = 5; r <= 23; r += 3.5) {
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 0.72, r * 1.08, 0, 0.2, Math.PI * 1.85);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 7. Fine airborne dust specks & dried splash dots
  const speckCount = Math.min(900, Math.max(380, Math.floor((width * height) / 1900)));
  for (let i = 0; i < speckCount; i++) {
    const sx = rand(i * 53.7) * width;
    const sy = rand(i * 29.3) * height;
    const sr = 0.5 + rand(i * 61.1) * 1.9;
    ctx.fillStyle =
      i % 4 === 0
        ? 'rgba(244, 246, 249, 0.42)'
        : i % 3 === 0
          ? 'rgba(92, 86, 78, 0.30)'
          : 'rgba(110, 120, 130, 0.26)';
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }

  // 8. Corner grime vignette for realistic framed glass pane depth
  const vig = ctx.createRadialGradient(
    width / 2,
    height / 2,
    Math.min(width, height) * 0.25,
    width / 2,
    height / 2,
    Math.max(width, height) * 0.75,
  );
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(26, 36, 48, 0.34)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, width, height);

  ctx.restore();
}

/**
 * Erase a crisp physical squeegee wipe stroke across the dirty glass mask canvas,
 * leaving crystal-clear CleanCountry pixels underneath.
 */
export function eraseSqueegeeStroke(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  bladeLengthPx: number,
  angleRad: number,
): void {
  ctx.save();
  ctx.globalCompositeOperation = 'destination-out';
  ctx.fillStyle = '#000';

  const dist = Math.hypot(x1 - x0, y1 - y0);
  const steps = Math.max(1, Math.ceil(dist / 8));
  const halfLen = bladeLengthPx * 0.5;
  const thick = 34;

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = x0 + (x1 - x0) * t;
    const y = y0 + (y1 - y0) * t;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angleRad);
    ctx.beginPath();
    ctx.roundRect(-halfLen, -thick * 0.5, bladeLengthPx, thick, 10);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

/**
 * Draw a shimmering wet droplet with upper specular glint and soft caustic rim.
 */
export function drawWaterDroplet(
  ctx: CanvasRenderingContext2D,
  d: WaterDroplet,
): void {
  ctx.save();

  // Subtle trailing run streak behind gravity-moving droplets
  if (d.trailLength > 3) {
    const tg = ctx.createLinearGradient(d.x, d.y - d.trailLength, d.x, d.y);
    tg.addColorStop(0, 'rgba(255,255,255,0)');
    tg.addColorStop(
      1,
      d.tint === 'yellow'
        ? `rgba(250, 224, 92, ${0.26 * d.alpha})`
        : `rgba(224, 242, 254, ${0.28 * d.alpha})`,
    );
    ctx.strokeStyle = tg;
    ctx.lineWidth = Math.max(1.2, d.r * 0.65);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(d.x, d.y - d.trailLength);
    ctx.lineTo(d.x, d.y);
    ctx.stroke();
  }

  // Soft drop shadow underneath
  ctx.fillStyle = `rgba(7, 20, 38, ${0.22 * d.alpha})`;
  ctx.beginPath();
  ctx.ellipse(d.x + 1, d.y + 2, d.r * 1.05, d.r * 1.18, 0, 0, Math.PI * 2);
  ctx.fill();

  // Translucent droplet body (yellow-tinted citrus cleaning spray or crystal water)
  const bg = ctx.createRadialGradient(
    d.x - d.r * 0.3,
    d.y - d.r * 0.3,
    d.r * 0.1,
    d.x,
    d.y,
    d.r * 1.15,
  );
  if (d.tint === 'yellow') {
    bg.addColorStop(0, `rgba(255, 253, 220, ${0.9 * d.alpha})`);
    bg.addColorStop(0.55, `rgba(250, 204, 21, ${0.52 * d.alpha})`);
    bg.addColorStop(1, `rgba(202, 138, 4, ${0.24 * d.alpha})`);
  } else {
    bg.addColorStop(0, `rgba(255, 255, 255, ${0.92 * d.alpha})`);
    bg.addColorStop(0.55, `rgba(186, 230, 253, ${0.42 * d.alpha})`);
    bg.addColorStop(1, `rgba(56, 189, 248, ${0.2 * d.alpha})`);
  }
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.ellipse(d.x, d.y, d.r, d.r * 1.14, 0, 0, Math.PI * 2);
  ctx.fill();

  // Crisp bright upper specular glint
  ctx.fillStyle = `rgba(255, 255, 255, ${0.92 * d.alpha})`;
  ctx.beginPath();
  ctx.ellipse(
    d.x - d.r * 0.28,
    d.y - d.r * 0.34,
    Math.max(0.8, d.r * 0.28),
    Math.max(0.6, d.r * 0.18),
    -0.55,
    0,
    Math.PI * 2,
  );
  ctx.fill();

  ctx.restore();
}
