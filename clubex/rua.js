// Rua da cidade no pôr do sol (redesenho da foto ref/rua_referencia.jpg no estilo palito).
// Usa proj()/poly()/stroke()/wbox()/path() do index.html.
const RQ = (x, y, z) => { const p = proj(x, y, z); return [p[0], p[1]]; };
// parede paralela à rua (fachada de casa vista de lado), no plano x, de z0 a z1, alturas y0..y1
function side(x, z0, z1, y0, y1, fill, lw) { poly([RQ(x, y0, z0), RQ(x, y0, z1), RQ(x, y1, z1), RQ(x, y1, z0)], fill, lw); }
const LW = z => Math.max(2, Math.min(6, 150 / Math.max(1, z - CAM.z)));
function blobCloud(pts, fill, glow) {
  X.beginPath(); for (const [x, y, r] of pts) { X.moveTo(x + r, y); X.arc(x, y, r, 0, 7); }
  X.fillStyle = fill; X.lineWidth = 5; X.strokeStyle = INK; X.stroke(); X.fill();
  if (glow) { X.save(); X.beginPath(); for (const [x, y, r] of pts) { X.moveTo(x + r, y); X.arc(x, y, r, 0, 7); } X.clip();
    let y0 = 1e9, y1 = -1e9; for (const [x, y, r] of pts) { y0 = Math.min(y0, y - r); y1 = Math.max(y1, y + r); }
    const g = X.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, 'rgba(255,180,110,0)'); g.addColorStop(.55, 'rgba(255,180,110,0)'); g.addColorStop(1, glow);
    X.fillStyle = g; X.fillRect(-200, y0, W + 400, y1 - y0); X.restore(); }
}
function sunsetSky(t) {
  const g = X.createLinearGradient(0, 0, 0, CAM.hor);
  g.addColorStop(0, '#3a78c2'); g.addColorStop(0.28, '#86a9d4'); g.addColorStop(0.5, '#f3b27a'); g.addColorStop(0.78, '#ffc24d'); g.addColorStop(1, '#ffe38a');
  X.fillStyle = g; X.fillRect(0, 0, W, H);
  const sx = 600, sy = CAM.hor - 60;
  const r = X.createRadialGradient(sx, sy, 10, sx, sy, 560); r.addColorStop(0, 'rgba(255,250,215,.95)'); r.addColorStop(.3, 'rgba(255,215,110,.55)'); r.addColorStop(1, 'rgba(255,190,90,0)');
  X.fillStyle = r; X.fillRect(0, 0, W, H);
  const d = t * 8;
  // nuvem escura grande descendo na diagonal (como na foto, à direita)
  const big = []; for (let i = 0; i < 11; i++) big.push([1180 - i * 62 + d, 210 + i * 34 + Math.sin(i * 1.7) * 14, 56 + Math.sin(i * 2.3) * 16 + (i < 5 ? 20 : 0)]);
  blobCloud(big, '#46679c', 'rgba(255,175,110,.6)');
  // nuvens cinza-azuladas no alto à esquerda
  const top = []; for (let i = 0; i < 8; i++) top.push([-80 + i * 62 + d * .6, 140 + Math.sin(i * 1.3) * 24, 62 + Math.sin(i * 2.1) * 18]);
  blobCloud(top, '#7f93b8', 'rgba(255,200,140,.45)');
  // fiapos alaranjados perto do horizonte
}
function ruaHills() {
  const z = 380, pts = [];
  for (let x = -240; x <= 240; x += 8) {
    const hgt = 30 + 44 * Math.exp(-(((x - 40) / 30) ** 2)) + 26 * Math.exp(-(((x + 70) / 45) ** 2)) + 12 * Math.exp(-(((x - 120) / 40) ** 2));
    pts.push(RQ(x, hgt, z));
  }
  pts.push(RQ(240, 0, z)); pts.push(RQ(-240, 0, z));
  poly(pts, '#8d8fb4', 5);
  const p2 = []; for (let x = -240; x <= 240; x += 10) p2.push(RQ(x, 10 + 8 * Math.sin(x * .05 + 1), 300)); p2.push(RQ(240, 0, 300)); p2.push(RQ(-240, 0, 300));
  poly(p2, '#a79fb2', 4);
}
function igreja() {
  const z = 190, x0 = -3.2, x1 = -1;
  wbox(-7, 1.5, z, 7, '#f1dfb0', 3);
  wbox(x0, x1, z, 17, '#f3d58d', 4);
  const L = RQ(x0 - .2, 17, z), R = RQ(x1 + .2, 17, z), T = RQ((x0 + x1) / 2, 24, z);
  poly([L, R, T], '#e3b866', 4);
  const c = RQ((x0 + x1) / 2, 24, z), k = proj(0, 0, z)[2];
  stroke([[c[0], c[1]], [c[0], c[1] - 2.2 * k]], 3); stroke([[c[0] - .8 * k, c[1] - 1.5 * k], [c[0] + .8 * k, c[1] - 1.5 * k]], 3);
  wbox(3.2, 3.8, z, 22, '#c9c4bb', 3); // antena
}
// casario subindo o morro lá no fundo (como na foto)
function morroCasas() {
  const C2 = ['#f4efe4', '#e9d7b5', '#f3dc8e', '#dbe8ee', '#efd0bb', '#ffffff', '#e8c9a0'];
  for (let i = 0; i < 60; i++) {
    const z = 230 - (i % 12) * 7, x = (rnd(i * 3.1) - .5) * 70, base = Math.max(0, 14 - Math.abs(x) * .25) * (z - 140) / 90;
    if (Math.abs(x) < 4.5 && z < 200) continue;
    const w = 3 + rnd(i) * 4, h = 3 + rnd(i + 2) * 3;
    const a = RQ(x, base, z), b = RQ(x + w, base + h, z);
    poly([[a[0], a[1]], [b[0], a[1]], [b[0], b[1]], [a[0], b[1]]], C2[i % C2.length], 2);
    if (i % 3 == 0) { const L = RQ(x - .3, base + h, z), R = RQ(x + w + .3, base + h, z), T = RQ(x + w / 2, base + h + 1.6, z); poly([L, R, T], '#b5653a', 2); }
  }
}
const COR = ['#cfeaf2', '#f3c3c3', '#f5f1e6', '#f2d48f', '#d9e7c8', '#ffffff', '#f6d1b0', '#bfe0ea'];
// fileira de casas de um lado da rua (sd = -1 esquerda, 1 direita)
function fileira(sd, x, zs, seed) {
  const rows = []; let z = zs[0], i = 0;
  while (z < zs[1]) { const len = 5 + rnd(seed + i) * 6, h = 3.4 + rnd(seed + i * 3) * 3.2; rows.push({ z0: z, z1: z + len, h, c: COR[(seed + i) % COR.length], roof: rnd(seed + i * 5) > .45 }); z += len; i++; }
  rows.reverse();
  for (const r of rows) {
    if (r.z1 < CAM.z + 1) continue;
    const z0 = Math.max(r.z0, CAM.z + 1), lw = LW(r.z0);
    // parede da ponta (aparece porque as casas têm alturas diferentes)
    side(x, z0, r.z1, 0, r.h, r.c, lw);
    if (r.roof) poly([RQ(x, r.h, z0), RQ(x, r.h, r.z1), RQ(x - sd * .9, r.h - .5, r.z1), RQ(x - sd * .9, r.h - .5, z0)], '#a65a34', lw);
    // porta e janelas
    const zm = (r.z0 + r.z1) / 2; if (zm - CAM.z < 2) continue;
    side(x - sd * .02, zm - 1.6, zm - .6, 0, 2.1, '#6b4b3a', lw);
    side(x - sd * .02, zm + .3, zm + 1.6, 1, 2.1, '#d8ecf2', lw);
    if (r.h > 5.4) side(x - sd * .02, zm - 1, zm + .8, 3.4, 4.6, '#d8ecf2', lw);
  }
}
function poste(x, z, h = 9) {
  const b = RQ(x, 0, z), tp = RQ(x, h, z), k = proj(x, 0, z)[2], w = Math.max(2, .13 * k);
  poly([[b[0] - w, b[1]], [b[0] + w, b[1]], [tp[0] + w * .7, tp[1]], [tp[0] - w * .7, tp[1]]], '#d6d0c4', Math.max(2, Math.min(5, k * .05)));
  stroke([[tp[0] - .9 * k, tp[1] + .35 * k], [tp[0] + .9 * k, tp[1] + .35 * k]], Math.max(2, .12 * k), '#5a5a5a');
  return [tp[0], tp[1] + .35 * k, k];
}
function luminaria(x, z, sd) {
  const b = RQ(x, 0, z), tp = RQ(x, 8, z), arm = RQ(x + sd * 1.8, 8.3, z), k = proj(x, 0, z)[2];
  stroke([[b[0], b[1]], [tp[0], tp[1]], [arm[0], arm[1]]], Math.max(3, .16 * k), '#a3a9ae');
  X.fillStyle = '#e9edf0'; X.beginPath(); X.ellipse(arm[0], arm[1] + .1 * k, .6 * k, .15 * k, 0, 0, 7); X.fill(); X.lineWidth = 3; X.strokeStyle = INK; X.stroke();
}
function copa(x, z, r, cor) {
  const b = RQ(x, 0, z), k = proj(x, 0, z)[2];
  stroke([[b[0], b[1]], [b[0], b[1] - 2.4 * k]], Math.max(4, .45 * k), '#5b3a22');
  X.beginPath();
  for (const [dx, dy, rr] of [[-.8, 3.2, .75], [.8, 3.3, .8], [0, 4.2, .9], [-1.4, 3.9, .55], [1.4, 4, .6], [0, 3, .7]]) { const p = RQ(x + dx * r, dy * r * .75, z); X.moveTo(p[0] + rr * r * k, p[1]); X.arc(p[0] + jt(dx * 9), p[1], rr * r * k, 0, 7); }
  X.fillStyle = cor; X.lineWidth = Math.max(3, Math.min(7, k * .1)); X.strokeStyle = INK; X.stroke(); X.fill();
}
function moto(x, z, cor = '#c0392b') {
  const b = RQ(x, 0, z), k = proj(x, 0, z)[2];
  for (const dx of [-.55, .55]) { X.beginPath(); X.arc(b[0] + dx * k, b[1] - .3 * k, .3 * k, 0, 7); X.fillStyle = '#222'; X.fill(); }
  poly([[b[0] - .6 * k, b[1] - .38 * k], [b[0] + .6 * k, b[1] - .38 * k], [b[0] + .3 * k, b[1] - .8 * k], [b[0] - .4 * k, b[1] - .72 * k]], cor, 3);
}
function rua(t) {
  CAM.x = .3; CAM.h = 1.7;
  sunsetSky(t); ruaHills(); morroCasas(); igreja();
  const g0 = proj(0, 0, 300)[1];
  X.fillStyle = '#a9b86e'; X.fillRect(0, g0, W, H - g0);
  const zn = CAM.z + .6, zf = 200;
  poly([RQ(4.2, 0, zn), RQ(5, 0, zn), RQ(5, 0, zf), RQ(4.2, 0, zf)], '#cdbda3', 0);           // calçada direita
  poly([RQ(-12, 0, zn), RQ(-4.2, 0, zn), RQ(-4.2, 0, zf), RQ(-12, 0, zf)], '#9cc25e', 0);      // gramado esquerdo
  poly([RQ(-3.6, 0, zn), RQ(3.6, 0, zn), RQ(3.6, 0, zf), RQ(-3.6, 0, zf)], '#5d6170', 6);       // asfalto
  for (const x of [-3.3, 3.3]) poly([RQ(x - .07, 0, zn), RQ(x + .07, 0, zn), RQ(x + .07, 0, zf), RQ(x - .07, 0, zf)], '#f4f1ea', 0);
  for (const x of [-.12, .12]) poly([RQ(x - .06, 0, zn), RQ(x + .06, 0, zn), RQ(x + .06, 0, zf), RQ(x - .06, 0, zf)], '#ffc61a', 0);
  for (let z = Math.floor(zn / 1.4) * 1.4; z < 120; z += 1.4) {
    const b = Math.round(z / 1.4) % 2, z0 = Math.max(z, zn);
    poly([RQ(3.6, 0, z0), RQ(4.2, 0, z0), RQ(4.2, 0, z + 1.4), RQ(3.6, 0, z + 1.4)], b ? '#4f8fd6' : '#f7f7f7', LW(z) * .5);
    poly([RQ(-4.2, 0, z0), RQ(-3.6, 0, z0), RQ(-3.6, 0, z + 1.4), RQ(-4.2, 0, z + 1.4)], '#f7f7f7', LW(z) * .5);
  }
  // casario: direita colado na calçada; esquerda mais recuada, atrás do gramado
  fileira(-1, -5.2, [62, 190], 11);
  fileira(1, 5, [15, 190], 3);
  // loja amarela à esquerda (de frente pra rua, recuada)
  side(-11, 34, 46, 0, 5.2, '#f2c14e', LW(34));
  poly([RQ(-11, 5.2, 34), RQ(-11, 5.2, 46), RQ(-9.6, 4.4, 46), RQ(-9.6, 4.4, 34)], '#8a4b2a', LW(34));
  side(-10.98, 37, 43, 3.6, 4.6, '#fff3c4', LW(34));
  { const p = RQ(-10.97, 4.1, 40), k = proj(-11, 0, 40)[2]; X.save(); X.font = `900 ${.55 * k}px Arial Black, Arial`; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillStyle = '#8a3b10'; X.fillText('MERCADINHO', p[0], p[1]); X.restore(); }
  side(-10.98, 36, 38, 0, 2.3, '#6b4b3a', LW(34)); side(-10.98, 41, 44, 0, 2.3, '#6b4b3a', LW(34));
  // árvores
  copa(-8.5, 56, 2, '#4f9a45'); copa(-7, 30, 2.4, '#3f8a3a'); copa(-10, 24, 2.6, '#357a33');
  copa(8.5, 46, 2.6, '#3a8a3e'); copa(6.8, 70, 2, '#4f9a45');
  // postes e fios
  const pr = [80, 52, 30, 12].map(z => poste(4.4, z, 9.5)), pl = [96, 62, 38].map(z => poste(-4.5, z, 9));
  luminaria(-4.3, 24, 1);
  X.lineWidth = 2.5; X.strokeStyle = 'rgba(25,20,30,.85)';
  for (const P of [pr, pl]) for (const off of [-.7, 0, .7]) {
    X.beginPath(); P.forEach(([x, y, k], i) => { const xx = x + off * k; if (!i) { X.moveTo(xx, y); return; } const [px, py, pk] = P[i - 1]; const ppx = px + off * pk; X.quadraticCurveTo((ppx + xx) / 2, (py + y) / 2 + 26, xx, y); });
    X.stroke();
  }
  // motos estacionadas e motoqueiros na rua
  moto(4.7, 22, '#2d4f7c'); moto(4.8, 25.5); moto(1.6, 64, '#333'); moto(-1.4, 96, '#8a2c2c'); moto(1.2, 120, '#333');
  // luz quente do fim de tarde
  X.save(); X.globalCompositeOperation = 'soft-light'; X.fillStyle = 'rgba(255,165,70,.5)'; X.fillRect(0, 0, W, H); X.restore();
}
