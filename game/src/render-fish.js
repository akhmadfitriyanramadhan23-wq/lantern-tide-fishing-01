// Procedural fish painter: every species is drawn from its own silhouette,
// colours and pattern — body curve, forked tail, dorsal and pectoral fins,
// gill plate, eye and markings — so a koi never looks like a pike.

export function drawFish(ctx, x, y, length, angle, species, opts = {}) {
  const [lenK, depthK] = species.shape;
  const L = length * lenK;
  const D = length * depthK;
  const flip = opts.flip ? -1 : 1;
  const wiggle = opts.wiggle || 0;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(flip, 1);
  if (species.pattern === 'glow' || opts.glow) {
    ctx.shadowColor = species.fin;
    ctx.shadowBlur = 26;
  }
  const tailSwing = Math.sin(wiggle) * D * 0.22;

  // Forked tail fin.
  ctx.fillStyle = species.fin;
  ctx.beginPath();
  ctx.moveTo(-L * 0.40, 0);
  ctx.quadraticCurveTo(-L * 0.60, -D * 0.52 + tailSwing, -L * 0.64, -D * 0.66 + tailSwing);
  ctx.quadraticCurveTo(-L * 0.52, tailSwing * 0.6, -L * 0.64, D * 0.66 + tailSwing);
  ctx.quadraticCurveTo(-L * 0.60, D * 0.52 + tailSwing, -L * 0.40, 0);
  ctx.fill();

  // Dorsal fin.
  ctx.beginPath();
  ctx.moveTo(-L * 0.26, -D * 0.40);
  ctx.quadraticCurveTo(-L * 0.02, -D * 0.74, L * 0.20, -D * 0.44);
  ctx.quadraticCurveTo(-L * 0.02, -D * 0.30, -L * 0.26, -D * 0.40);
  ctx.fill();

  // Body: pointed snout, deep shoulder, tapered peduncle.
  const bodyPath = () => {
    ctx.beginPath();
    ctx.moveTo(L * 0.52, 0);
    ctx.quadraticCurveTo(L * 0.34, -D * 0.52, L * 0.02, -D * 0.50);
    ctx.quadraticCurveTo(-L * 0.34, -D * 0.44, -L * 0.46, -D * 0.10);
    ctx.quadraticCurveTo(-L * 0.48, 0, -L * 0.46, D * 0.10);
    ctx.quadraticCurveTo(-L * 0.34, D * 0.44, L * 0.02, D * 0.50);
    ctx.quadraticCurveTo(L * 0.34, D * 0.52, L * 0.52, 0);
    ctx.closePath();
  };
  const grad = ctx.createLinearGradient(0, -D * 0.55, 0, D * 0.55);
  grad.addColorStop(0, species.body);
  grad.addColorStop(0.55, species.body);
  grad.addColorStop(1, species.belly);
  bodyPath();
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.shadowBlur = 0;

  // Markings, clipped to the body.
  ctx.save();
  bodyPath();
  ctx.clip();
  if (species.pattern === 'stripes' || species.pattern === 'bands') {
    ctx.fillStyle = species.fin;
    ctx.globalAlpha = species.pattern === 'bands' ? 0.75 : 0.5;
    const n = species.pattern === 'bands' ? 4 : 6;
    for (let i = 0; i < n; i++) {
      const bx = L * (0.30 - i * 0.15);
      ctx.beginPath();
      ctx.moveTo(bx, -D * 0.6);
      ctx.quadraticCurveTo(bx - L * 0.05, 0, bx, D * 0.6);
      ctx.lineTo(bx - L * 0.055, D * 0.6);
      ctx.quadraticCurveTo(bx - L * 0.10, 0, bx - L * 0.055, -D * 0.6);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  } else if (species.pattern === 'spots' || species.pattern === 'glow') {
    ctx.fillStyle = species.pattern === 'glow' ? '#fff3b0' : species.fin;
    // Deterministic speckle from the species id so a species always wears
    // the same coat.
    let seed = 0;
    for (const ch of species.id) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0;
    for (let i = 0; i < 26; i++) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      const sx = -L * 0.42 + (seed % 1000) / 1000 * L * 0.82;
      seed = (seed * 1664525 + 1013904223) >>> 0;
      const sy = ((seed % 1000) / 1000 - 0.5) * D * 0.78;
      const sr = D * (0.045 + ((seed >> 8) % 40) / 1000);
      ctx.globalAlpha = species.pattern === 'glow' ? 0.95 : 0.55;
      ctx.beginPath(); ctx.arc(sx, sy, sr, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  // Scale sheen along the flank.
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.beginPath();
  ctx.ellipse(L * 0.05, -D * 0.18, L * 0.34, D * 0.16, -0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Gill plate and pectoral fin.
  ctx.strokeStyle = 'rgba(20,30,40,0.35)';
  ctx.lineWidth = Math.max(1.4, D * 0.035);
  ctx.beginPath();
  ctx.arc(L * 0.20, 0, D * 0.40, -1.15, 1.15);
  ctx.stroke();
  ctx.fillStyle = species.fin;
  ctx.globalAlpha = 0.92;
  ctx.beginPath();
  ctx.moveTo(L * 0.16, D * 0.16);
  ctx.quadraticCurveTo(L * 0.02, D * 0.62, -L * 0.10, D * 0.58);
  ctx.quadraticCurveTo(L * 0.02, D * 0.28, L * 0.16, D * 0.16);
  ctx.fill();
  ctx.globalAlpha = 1;

  // Mouth, whiskers for the catfish, lure-light for the abyss angler.
  ctx.strokeStyle = 'rgba(20,30,40,0.55)';
  ctx.lineWidth = Math.max(1.2, D * 0.03);
  ctx.beginPath();
  ctx.moveTo(L * 0.52, D * 0.02);
  ctx.quadraticCurveTo(L * 0.44, D * 0.10, L * 0.38, D * 0.08);
  ctx.stroke();
  if (species.id === 'mudcat') {
    ctx.strokeStyle = species.belly;
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(L * 0.48, D * 0.06 * s);
      ctx.quadraticCurveTo(L * 0.66, D * 0.22 * s, L * 0.72, D * 0.38 * s);
      ctx.stroke();
    }
  }
  if (species.id === 'abyss' || species.id === 'ghost') {
    ctx.strokeStyle = species.fin;
    ctx.beginPath();
    ctx.moveTo(L * 0.30, -D * 0.46);
    ctx.quadraticCurveTo(L * 0.52, -D * 0.86, L * 0.62, -D * 0.70);
    ctx.stroke();
    const glow = ctx.createRadialGradient(L * 0.62, -D * 0.70, 0, L * 0.62, -D * 0.70, D * 0.34);
    glow.addColorStop(0, 'rgba(255,243,176,0.95)');
    glow.addColorStop(1, 'rgba(255,243,176,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(L * 0.62, -D * 0.70, D * 0.34, 0, Math.PI * 2); ctx.fill();
  }

  // Eye with a catchlight.
  ctx.fillStyle = '#10161f';
  ctx.beginPath(); ctx.arc(L * 0.36, -D * 0.14, Math.max(2, D * 0.075), 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(L * 0.375, -D * 0.17, Math.max(0.8, D * 0.028), 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

/** A dark fish shadow cruising under the surface. */
export function drawFishShadow(ctx, x, y, length, angle, alpha = 0.30) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = '#0a1a2c';
  ctx.beginPath();
  ctx.moveTo(length * 0.52, 0);
  ctx.quadraticCurveTo(length * 0.1, -length * 0.20, -length * 0.42, -length * 0.06);
  ctx.lineTo(-length * 0.64, -length * 0.24);
  ctx.lineTo(-length * 0.56, 0);
  ctx.lineTo(-length * 0.64, length * 0.24);
  ctx.lineTo(-length * 0.42, length * 0.06);
  ctx.quadraticCurveTo(length * 0.1, length * 0.20, length * 0.52, 0);
  ctx.fill();
  ctx.restore();
}
