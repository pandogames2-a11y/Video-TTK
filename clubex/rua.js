// Rua da cidade no pôr do sol (redesenho da foto ref/rua_referencia.jpg no estilo palito).
// Usa proj()/poly()/stroke()/wbox()/path() do index.html.
const RQ = (x, y, z) => { const p = proj(x, y, z); return [p[0], p[1]]; };
// parede paralela à rua (fachada de casa vista de lado), no plano x, de z0 a z1, alturas y0..y1
function side(x, z0, z1, y0, y1, fill, lw) { wpoly([[x, y0, z0], [x, y0, z1], [x, y1, z1], [x, y1, z0]], fill, lw); }
const G = (x, z) => [x, 0, z];
let Q = [];
const q = (x, z, f) => Q.push({ d: Math.hypot(x - CAM.x, z - CAM.z), f });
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
  const PX = -Math.tan(CAM.yaw * .9) * 900; // céu desliza quando a câmera gira
  const sx = 600 + PX, sy = CAM.hor - 60;
  const r = X.createRadialGradient(sx, sy, 10, sx, sy, 560); r.addColorStop(0, 'rgba(255,250,215,.95)'); r.addColorStop(.3, 'rgba(255,215,110,.55)'); r.addColorStop(1, 'rgba(255,190,90,0)');
  X.fillStyle = r; X.fillRect(0, 0, W, H);
  const d = t * 8 + PX;
  // nuvem escura grande descendo na diagonal (como na foto, à direita)
  const big = []; for (let i = 0; i < 11; i++) big.push([1180 - i * 62 + d, 210 + i * 34 + Math.sin(i * 1.7) * 14, 56 + Math.sin(i * 2.3) * 16 + (i < 5 ? 20 : 0)]);
  blobCloud(big, '#46679c', 'rgba(255,175,110,.6)');
  // nuvens cinza-azuladas no alto à esquerda
  const top = []; for (let i = 0; i < 8; i++) top.push([-80 + i * 62 + d * .6, 140 + Math.sin(i * 1.3) * 24, 62 + Math.sin(i * 2.1) * 18]);
  blobCloud(top, '#7f93b8', 'rgba(255,200,140,.45)');
  for (const [x0, y0, n] of [[1500, 260, 9], [2300, 160, 8], [1900, 520, 6], [2700, 420, 7]]) { const p = []; for (let i = 0; i < n; i++) p.push([x0 + i * 64 + d, y0 + Math.sin(i * 1.5 + x0) * 22, 54 + Math.sin(i * 2.2 + x0) * 16]); blobCloud(p, '#5d76a6', 'rgba(255,185,120,.5)'); }
  // fiapos alaranjados perto do horizonte
}
function ruaHills() {
  const z = 380, pts = [];
  for (let x = -240; x <= 900; x += 8) {
    const hgt = 30 + 44 * Math.exp(-(((x - 40) / 30) ** 2)) + 26 * Math.exp(-(((x + 70) / 45) ** 2)) + 12 * Math.exp(-(((x - 120) / 40) ** 2)) + 30 * Math.exp(-(((x - 520) / 120) ** 2)) + 8 * Math.sin(x * .02);
    pts.push(RQ(x, hgt, z));
  }
  pts.push(RQ(900, 0, z)); pts.push(RQ(-240, 0, z));
  poly(pts, '#8d8fb4', 5);
  const p2 = []; for (let x = -240; x <= 700; x += 10) p2.push(RQ(x, 10 + 8 * Math.sin(x * .05 + 1), 300)); p2.push(RQ(700, 0, 300)); p2.push(RQ(-240, 0, 300));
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
  for (const r of rows) q(x + sd * 3.5, (r.z0 + r.z1) / 2, () => {
    const z0 = r.z0, lw = LW(r.z0);
    // parede da ponta (aparece porque as casas têm alturas diferentes)
    side(x, z0, r.z1, 0, r.h, r.c, lw);
    wpoly([[x, 0, z0], [x + sd * 7, 0, z0], [x + sd * 7, r.h, z0], [x, r.h, z0]], r.c, lw); // ponta da casa
    if (r.z0 < 20) { wpoly([[x + sd * 1.5, 1.1, z0 - .02], [x + sd * 3, 1.1, z0 - .02], [x + sd * 3, 2.2, z0 - .02], [x + sd * 1.5, 2.2, z0 - .02]], '#d8ecf2', lw);
      wpoly([[x + sd * 4.2, 0, z0 - .02], [x + sd * 5.3, 0, z0 - .02], [x + sd * 5.3, 2.1, z0 - .02], [x + sd * 4.2, 2.1, z0 - .02]], '#4a6b8a', lw);
      wpoly([[x - sd * .3, r.h, z0 - .05], [x + sd * 7.3, r.h, z0 - .05], [x + sd * 7.3, r.h + .35, z0 - .05], [x - sd * .3, r.h + .35, z0 - .05]], '#a65a34', lw); }
    if (r.roof) wpoly([[x, r.h, z0], [x, r.h, r.z1], [x - sd * .9, r.h - .5, r.z1], [x - sd * .9, r.h - .5, z0]], '#a65a34', lw);
    // porta e janelas
    const zm = (r.z0 + r.z1) / 2; if (zm - CAM.z < 2) return;
    side(x - sd * .02, zm - 1.6, zm - .6, 0, 2.1, '#6b4b3a', lw);
    side(x - sd * .02, zm + .3, zm + 1.6, 1, 2.1, '#d8ecf2', lw);
    if (r.h > 5.4) side(x - sd * .02, zm - 1, zm + .8, 3.4, 4.6, '#d8ecf2', lw);
  });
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
  const zn = CAM.z - 6, zf = 152;
  wpoly([G(4.2, zn), G(5, zn), G(5, zf), G(4.2, zf)], '#cdbda3', 0);           // calçada direita
  wpoly([G(-12, zn), G(-4.2, zn), G(-4.2, zf), G(-12, zf)], '#9cc25e', 0);      // gramado esquerdo
  wpoly([G(-3.6, zn), G(3.6, zn), G(3.6, zf), G(-3.6, zf)], '#5d6170', 6);       // asfalto
  for (const x of [-3.3, 3.3]) wpoly([G(x - .07, zn), G(x + .07, zn), G(x + .07, zf), G(x - .07, zf)], '#f4f1ea', 0);
  for (const x of [-.12, .12]) wpoly([G(x - .06, zn), G(x + .06, zn), G(x + .06, zf), G(x - .06, zf)], '#ffc61a', 0);
  for (let z = Math.floor(Math.max(0, zn) / 1.4) * 1.4; z < 120; z += 1.4) {
    const b = Math.round(z / 1.4) % 2, z0 = Math.max(z, zn);
    wpoly([G(3.6, z0), G(4.2, z0), G(4.2, z + 1.4), G(3.6, z + 1.4)], b ? '#4f8fd6' : '#f7f7f7', LW(z) * .5);
    wpoly([G(-4.2, z0), G(-3.6, z0), G(-3.6, z + 1.4), G(-4.2, z + 1.4)], '#f7f7f7', LW(z) * .5);
  }
  // casario: direita colado na calçada; esquerda mais recuada, atrás do gramado
  Q = [];
  fileira(-1, -5.2, [62, 146], 11);
  fileira(1, 5, [15, 146], 3);
  // fim da rua: casas atravessadas fechando a rua (a rua termina numa esquina)
  for (let i = 0, x = -34; x < 34; i++) { const w = 6 + rnd(i + 120) * 4, h = 4 + rnd(i + 130) * 3.5; const x0 = x; q(x0 + w / 2, 156, () => casaFrente(x0, x0 + w, 154, h, COR[(i + 2) % COR.length], i)); x += w + .3; }
  // loja amarela à esquerda (de frente pra rua, recuada)
  q(-11, 40, () => {
  side(-11, 34, 46, 0, 5.2, '#f2c14e', LW(34));
  wpoly([[-11, 5.2, 34], [-11, 5.2, 46], [-9.6, 4.4, 46], [-9.6, 4.4, 34]], '#8a4b2a', LW(34));
  side(-10.98, 37, 43, 3.6, 4.6, '#fff3c4', LW(34));
  { const p = RQ(-10.97, 4.1, 40), k = proj(-11, 0, 40)[2]; X.save(); X.font = `900 ${.55 * k}px Arial Black, Arial`; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillStyle = '#8a3b10'; X.fillText('MERCADINHO', p[0], p[1]); X.restore(); }
  side(-10.98, 36, 38, 0, 2.3, '#6b4b3a', LW(34)); side(-10.98, 41, 44, 0, 2.3, '#6b4b3a', LW(34));
  });
  // árvores
  for (const [x, z, s, c] of [[-8.5, 56, 2, '#4f9a45'], [-7, 30, 2.4, '#3f8a3a'], [-10, 24, 2.6, '#357a33'], [8.5, 46, 2.6, '#3a8a3e'], [6.8, 70, 2, '#4f9a45'], [16, 22, 2.2, '#3f8a3a'], [30, 24, 2.6, '#4a9a44'], [21, 12, 2, '#357a33'], [22, 22, 1.8, '#4f9a45']]) q(x, z, () => copa(x, z, s, c));
  // postes e fios
  const pr = [], pl = [];
  [80, 52, 30, 17].forEach((z, i) => q(4.4, z, () => { pr[i] = poste(4.4, z, 9.5); })); [96, 62, 38].forEach((z, i) => q(-4.5, z, () => { pl[i] = poste(-4.5, z, 9); }));
  q(-4.3, 24, () => luminaria(-4.3, 24, 1));
  // lado direito (visto quando a câmera gira): rua transversal com casas de frente
  const CF = ['#f3c3c3', '#cfeaf2', '#f2d48f', '#ffffff', '#d9e7c8', '#f6d1b0', '#bfe0ea'];
  for (let i = 0, x = 12; x < 70; i++) { const w = 6 + rnd(i + 40) * 4, h = 3.6 + rnd(i + 50) * 2.8, z = 30 + rnd(i + 60) * 3, x0 = x; q(x0 + w / 2, z + 3, () => casaFrente(x0, x0 + w, z, h, CF[i % CF.length], i)); x += w + .4; }
  for (let i = 0, z = 2; z < 26; i++) { const w = 6 + rnd(i + 70) * 3, h = 3.6 + rnd(i + 80) * 2.4, xx = 26 + rnd(i + 90) * 2, z0 = z; q(xx + 3, z0 + w / 2, () => casaLado(xx, z0, z0 + w, h, CF[(i + 3) % CF.length], i)); z += w + .4; }
  // motos estacionadas e motoqueiros na rua
  for (const [x, z, c] of [[4.7, 22, '#2d4f7c'], [4.8, 25.5, '#c0392b'], [1.6, 64, '#333'], [-1.4, 96, '#8a2c2c'], [1.2, 120, '#333']]) q(x, z, () => moto(x, z, c));
  q(PR.x, PR.z, () => placaRua(t));
  Q.sort((a, b) => b.d - a.d); for (const o of Q) o.f();
  drawWires(pr, pl);
  // luz quente do fim de tarde
  X.save(); X.globalCompositeOperation = 'soft-light'; X.fillStyle = 'rgba(255,165,70,.5)'; X.fillRect(0, 0, W, H); X.restore();
}

// placa RESENHALÂNDIA num terreno à direita da rua (a câmera gira e para nela)
const PR = { x: 9.4, z: 7.9, w: 6.4, h: 2.8, y: 1.3, ang: 1.0 };
function placaRua(t) {
  const P = PR, ux = Math.cos(P.ang), uz = -Math.sin(P.ang); // direção ao longo da placa (de frente para a câmera girada)
  const at = (u, y) => [P.x + ux * u, y, P.z + uz * u];
  // postes
  for (const u of [-P.w * .34, P.w * .34]) wpoly([at(u - .14, 0), at(u + .14, 0), at(u + .14, P.y + .2), at(u - .14, P.y + .2)], '#8a5a2b', 5);
  const c = [at(-P.w / 2, P.y + P.h), at(P.w / 2, P.y + P.h), at(-P.w / 2, P.y)].map(p => proj(...p));
  if (c.some(p => p[3] < .5)) return;
  wpoly([at(-P.w / 2, P.y), at(P.w / 2, P.y), at(P.w / 2, P.y + P.h), at(-P.w / 2, P.y + P.h)], '#1d8a4e', 7);
  // texto: mapeia o quadro (u de 0..1, v de 0..1) para a tela com os 3 cantos
  const [TL, TR, BL] = c;
  X.save(); X.setTransform((TR[0] - TL[0]) / 1000, (TR[1] - TL[1]) / 1000, (BL[0] - TL[0]) / 440, (BL[1] - TL[1]) / 440, TL[0], TL[1]);
  X.lineJoin = 'round'; X.strokeStyle = '#fff'; X.lineWidth = 6; X.strokeRect(22, 22, 956, 396);
  X.textAlign = 'center'; X.textBaseline = 'middle';
  X.fillStyle = '#fff'; X.font = '900 58px Arial Black, Arial'; X.fillText('BEM-VINDO A', 500, 120);
  X.font = '900 112px Arial Black, Arial'; X.lineWidth = 22; X.strokeStyle = INK; X.strokeText('RESENHALÂNDIA', 500, 270); X.fillStyle = '#ffd60a'; X.fillText('RESENHALÂNDIA', 500, 270);
  for (let i = 0; i <= 18; i++) { const px = i * 1000 / 18, py = 6 + Math.sin(i / 18 * Math.PI * 4) ** 2 * 18;
    X.fillStyle = '#2d6a4f'; X.beginPath(); X.arc(px, py, 22, 0, 7); X.fill();
    if (i % 2 == 0) { X.fillStyle = ['#ff3b3b', '#ffd60a', '#4cc9f0'][(i / 2 + Math.floor(t * 3)) % 3]; X.beginPath(); X.arc(px, py + 20, 12, 0, 7); X.fill(); } }
  X.restore();
}

function casaFrente(x0, x1, z, h, cor, i) {
  const lw = LW(z);
  wpoly([[x0, 0, z], [x1, 0, z], [x1, h, z], [x0, h, z]], cor, lw);
  wpoly([[x0 - .3, h, z], [x1 + .3, h, z], [(x0 + x1) / 2, h + 1.6, z]], i % 2 ? '#a65a34' : '#c0703f', lw);
  const m = (x0 + x1) / 2;
  wpoly([[m - 2.2, 0, z - .02], [m - 1.2, 0, z - .02], [m - 1.2, 2.1, z - .02], [m - 2.2, 2.1, z - .02]], '#6b4b3a', lw);
  wpoly([[m, 1, z - .02], [m + 1.5, 1, z - .02], [m + 1.5, 2.1, z - .02], [m, 2.1, z - .02]], '#d8ecf2', lw);
}

// casa com a fachada virada para a esquerda (para a rua), mais pro fundo do terreno da direita
function casaLado(x, z0, z1, h, cor, i) {
  const lw = LW(z0 + 10);
  wpoly([[x, 0, z0], [x, 0, z1], [x, h, z1], [x, h, z0]], cor, lw);
  wpoly([[x, h, z0 - .3], [x, h, z1 + .3], [x, h + 1.5, (z0 + z1) / 2]], i % 2 ? '#a65a34' : '#c0703f', lw);
  const m = (z0 + z1) / 2;
  wpoly([[x - .02, 0, m - 2], [x - .02, 0, m - 1], [x - .02, 2.1, m - 1], [x - .02, 2.1, m - 2]], '#6b4b3a', lw);
  wpoly([[x - .02, 1, m + .2], [x - .02, 1, m + 1.6], [x - .02, 2.1, m + 1.6], [x - .02, 2.1, m + .2]], '#d8ecf2', lw);
}

function drawWires(pr, pl) {
  X.lineWidth = 2.5; X.strokeStyle = 'rgba(25,20,30,.85)';
  for (const P of [pr.filter(Boolean), pl.filter(Boolean)]) for (const off of [-.7, 0, .7]) {
    X.beginPath(); P.forEach(([x, y, k], i) => { const xx = x + off * k; if (!i) { X.moveTo(xx, y); return; } const [px, py, pk] = P[i - 1]; const ppx = px + off * pk; X.quadraticCurveTo((ppx + xx) / 2, (py + y) / 2 + 26, xx, y); });
    X.stroke();
  }
}
