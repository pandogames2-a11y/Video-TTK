function blobCloud(pts, fill, glow) {
  X.beginPath(); for (const [x, y, r] of pts) { X.moveTo(x + r, y); X.arc(x, y, r, 0, 7); }
  X.fillStyle = fill; X.lineWidth = 5; X.strokeStyle = INK; X.stroke(); X.fill();
  if (glow) { X.save(); X.beginPath(); for (const [x, y, r] of pts) { X.moveTo(x + r, y); X.arc(x, y, r, 0, 7); } X.clip();
    let y0 = 1e9, y1 = -1e9; for (const [x, y, r] of pts) { y0 = Math.min(y0, y - r); y1 = Math.max(y1, y + r); }
    const g = X.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, 'rgba(255,180,110,0)'); g.addColorStop(.55, 'rgba(255,180,110,0)'); g.addColorStop(1, glow);
    X.fillStyle = g; X.fillRect(-200, y0, W + 400, y1 - y0); X.restore(); }
}
// Rua no pôr do sol em 2D chapado (vista de lado, como desenho animado), com camadas em paralaxe.
// A câmera desliza para a direita e para na placa RESENHALÂNDIA. Usa poly/stroke/path/jt/INK/W/H do index.html.
let LIGHTS = [];
// céu de noite (tela), com lua e estrelas
function nightSky(t, px = 0) {
  const g = X.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0b1030'); g.addColorStop(.55, '#1b2a63'); g.addColorStop(1, '#30408a');
  X.fillStyle = g; X.fillRect(-400, -400, W + 800, H + 800);
  for (let i = 0; i < 90; i++) { const x = (rnd(i) * 1500 - px * .05) % 1300 - 100, y = rnd(i + 50) * 1100, a = .5 + .5 * Math.sin(t * 3 + i); X.fillStyle = `rgba(255,255,235,${.35 + .6 * a})`; X.fillRect(x, y, 4, 4); }
  const mx = 800 - px * .04; X.save(); X.shadowColor = 'rgba(255,250,210,.9)'; X.shadowBlur = 80; X.fillStyle = '#fff6cf'; X.beginPath(); X.arc(mx, 300, 75, 0, 7); X.fill(); X.restore();
  X.lineWidth = 6; X.strokeStyle = INK; X.beginPath(); X.arc(mx, 300, 75, 0, 7); X.stroke();
  X.fillStyle = 'rgba(200,190,150,.5)'; for (const [dx, dy, r] of [[-20, -15, 14], [22, 18, 10], [10, -30, 7]]) { X.beginPath(); X.arc(mx + dx, 300 + dy, r, 0, 7); X.fill(); }
}
// luzes (janelas acesas) e escurecer à noite: chame dentro da transformação do mundo
function nightize(k, extra) {
  X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.globalCompositeOperation = 'multiply'; X.globalAlpha = k; X.fillStyle = '#3c4a96'; X.fillRect(0, 0, W, H); X.restore();
  X.save(); X.globalAlpha = k;
  for (const [x, y, w, h] of LIGHTS) { X.fillStyle = '#ffd98a'; X.fillRect(x + 4, y + 4, w - 8, h - 8); X.globalCompositeOperation = 'lighter'; const g = X.createRadialGradient(x + w / 2, y + h / 2, 10, x + w / 2, y + h / 2, w * 1.3); g.addColorStop(0, 'rgba(255,190,90,.35)'); g.addColorStop(1, 'rgba(255,190,90,0)'); X.fillStyle = g; X.fillRect(x - w, y - h, w * 3, h * 3); X.globalCompositeOperation = 'source-over'; }
  if (extra) extra();
  X.restore();
}
const R2 = { ground: 1330, curb: 1360, road: 1400 };
function r2Sky(t, px) {
  const g = X.createLinearGradient(0, 0, 0, 1250);
  g.addColorStop(0, '#3a78c2'); g.addColorStop(0.35, '#8fb0d6'); g.addColorStop(0.62, '#f3b27a'); g.addColorStop(0.86, '#ffc24d'); g.addColorStop(1, '#ffe38a');
  X.fillStyle = g; X.fillRect(-300, -300, W + 600, H + 600);
  const sx = 420 - px * .08, r = X.createRadialGradient(sx, 1000, 20, sx, 1000, 600);
  r.addColorStop(0, 'rgba(255,250,215,.95)'); r.addColorStop(.35, 'rgba(255,215,110,.5)'); r.addColorStop(1, 'rgba(255,190,90,0)');
  X.fillStyle = r; X.fillRect(0, 0, W, H);
  X.fillStyle = '#ffe9a6'; X.beginPath(); X.arc(sx, 1010, 85, 0, 7); X.fill(); X.lineWidth = 6; X.strokeStyle = INK; X.stroke();
  // nuvens compridas (bem longe: quase paradas)
  const cl = (x0, y0, n, c) => { const p = []; for (let i = 0; i < n; i++) p.push([x0 + i * 66 - px * .1 + t * 6, y0 + Math.sin(i * 1.6 + x0) * 20, 56 + Math.sin(i * 2.2 + x0) * 16]); blobCloud(p, c, 'rgba(255,180,110,.6)'); };
  cl(-120, 170, 9, '#7f93b8'); cl(620, 330, 8, '#46679c'); cl(1300, 220, 9, '#5d76a6'); cl(240, 560, 5, '#6a7fae'); cl(1700, 480, 6, '#46679c');
}
function r2Hills(px) {
  X.save(); X.translate(-px * .2, 0);
  const pts = [[-200, 1150]];
  for (let x = -200; x <= 2200; x += 30) pts.push([x, 1060 - 120 * Math.exp(-(((x - 700) / 220) ** 2)) - 90 * Math.exp(-(((x - 150) / 260) ** 2)) - 110 * Math.exp(-(((x - 1500) / 300) ** 2)) - 20 * Math.sin(x * .01)]);
  pts.push([2200, 1150]); poly(pts, '#8d8fb4', 6);
  // casario lá no fundo e a torre da igreja
  const C2 = ['#f4efe4', '#e9d7b5', '#f3dc8e', '#dbe8ee', '#efd0bb', '#ffffff'];
  for (let i = 0; i < 40; i++) { const x = -100 + i * 55 + rnd(i) * 20, h = 26 + rnd(i + 3) * 26; poly([[x, 1150], [x + 48, 1150], [x + 48, 1150 - h], [x, 1150 - h]], C2[i % C2.length], 3); }
  poly([[640, 1150], [700, 1150], [700, 930], [640, 930]], '#f3d58d', 4); poly([[630, 930], [710, 930], [670, 850]], '#e3b866', 4);
  stroke([[670, 850], [670, 815]], 4); stroke([[658, 828], [682, 828]], 4);
  X.restore();
}
// casa de frente: x (esquerda), largura, altura, cor
function r2Casa(x, w, h, c, o = {}) {
  const y = R2.ground;
  poly([[x, y], [x + w, y], [x + w, y - h], [x, y - h]], c, 7);
  if (o.roof === 'tri') poly([[x - 20, y - h], [x + w + 20, y - h], [x + w / 2, y - h - w * .35]], o.rc || '#a65a34', 7);
  else poly([[x - 14, y - h], [x + w + 14, y - h], [x + w + 14, y - h - 26], [x - 14, y - h - 26]], o.rc || '#a65a34', 6);
  const dx = x + w * (o.door ?? .2);
  poly([[dx, y], [dx + 70, y], [dx + 70, y - 150], [dx, y - 150]], o.dc || '#6b4b3a', 6);
  X.fillStyle = INK; X.beginPath(); X.arc(dx + 56, y - 75, 6, 0, 7); X.fill();
  for (const wx of o.win || [.62]) { const xx = x + w * wx; LIGHTS.push([xx, y - 160, 90, 80]); poly([[xx, y - 80], [xx + 90, y - 80], [xx + 90, y - 160], [xx, y - 160]], '#d8ecf2', 6); stroke([[xx + 45, y - 80], [xx + 45, y - 160]], 4); }
  if (o.up) for (const wx of o.win || [.62]) { const xx = x + w * wx; LIGHTS.push([xx, y - 330, 90, 80]); poly([[xx, y - 250], [xx + 90, y - 250], [xx + 90, y - 330], [xx, y - 330]], '#d8ecf2', 6); for (let i = 1; i < 5; i++) stroke([[xx + i * 18, y - 250], [xx + i * 18, y - 330]], 3, '#5c6b73'); }
  if (o.sign) { poly([[x + 30, y - h + 20], [x + w - 30, y - h + 20], [x + w - 30, y - h + 80], [x + 30, y - h + 80]], '#fff3c4', 5);
    X.save(); X.font = '900 42px Arial Black, Arial'; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillStyle = '#8a3b10'; X.fillText(o.sign, x + w / 2 + jt(1), y - h + 52 + jt(2)); X.restore(); }
}
function r2Arvore(x, s, c) {
  const y = R2.ground;
  stroke([[x, y], [x, y - 150 * s]], 26 * s, '#5b3a22'); stroke([[x, y], [x, y - 150 * s]], 0);
  X.beginPath(); for (const [dx, dy, r] of [[-60, -190, 70], [55, -195, 75], [0, -260, 85], [-105, -235, 50], [100, -240, 55]]) { X.moveTo(x + dx * s + r * s, y + dy * s); X.arc(x + dx * s + jt(dx), y + dy * s, r * s, 0, 7); }
  X.fillStyle = c; X.lineWidth = 7; X.strokeStyle = INK; X.stroke(); X.fill();
}
function r2Poste(x) {
  const y = R2.ground + 20;
  poly([[x - 11, y], [x + 11, y], [x + 8, y - 620], [x - 8, y - 620]], '#d6d0c4', 6);
  stroke([[x - 70, y - 590], [x + 70, y - 590]], 10, '#5a5a5a');
  return [x, y - 590];
}
function r2Moto(x, c) {
  const y = R2.curb + 8;
  for (const dx of [-38, 38]) { X.beginPath(); X.arc(x + dx, y - 22, 22, 0, 7); X.fillStyle = '#222'; X.fill(); X.fillStyle = '#999'; X.beginPath(); X.arc(x + dx, y - 22, 7, 0, 7); X.fill(); }
  poly([[x - 42, y - 30], [x + 40, y - 30], [x + 22, y - 62], [x - 30, y - 58]], c, 5);
  stroke([[x + 26, y - 60], [x + 36, y - 82]], 6); stroke([[x + 26, y - 82], [x + 48, y - 82]], 6);
}
function r2Placa(x, t) {
  const y = R2.ground, bw = 640, bh = 290, top = y - 520;
  for (const px of [x + 90, x + bw - 90]) poly([[px - 14, y], [px + 14, y], [px + 14, top + bh], [px - 14, top + bh]], '#8a5a2b', 6);
  poly([[x, top], [x + bw, top], [x + bw, top + bh], [x, top + bh]], '#1d8a4e', 9);
  X.lineWidth = 5; X.strokeStyle = '#fff'; X.strokeRect(x + 18, top + 18, bw - 36, bh - 36);
  X.save(); X.textAlign = 'center'; X.textBaseline = 'middle';
  X.fillStyle = '#fff'; X.font = '900 40px Arial Black, Arial'; X.fillText('BEM-VINDO A', x + bw / 2 + jt(1), top + 86 + jt(2));
  X.font = '900 70px Arial Black, Arial'; X.lineJoin = 'round'; X.lineWidth = 15; X.strokeStyle = INK;
  X.strokeText('RESENHALÂNDIA', x + bw / 2 + jt(3), top + 180 + jt(4)); X.fillStyle = '#ffd60a'; X.fillText('RESENHALÂNDIA', x + bw / 2 + jt(3), top + 180 + jt(4));
  X.restore();
  for (let i = 0; i <= 16; i++) { const px = x + i * bw / 16, py = top + Math.sin(i / 16 * Math.PI * 4) ** 2 * 14;
    X.fillStyle = '#2d6a4f'; X.beginPath(); X.arc(px, py, 15, 0, 7); X.fill();
    if (i % 2 == 0) { X.fillStyle = ['#ff3b3b', '#ffd60a', '#4cc9f0'][(i / 2 + Math.floor(t * 3)) % 3]; X.beginPath(); X.arc(px, py + 14, 9, 0, 7); X.fill(); } }
}
// outdoor da cidade: pirulito gigante + CHUPAR ou LAMBER
function r2Outdoor(x, t) {
  const y = R2.ground, bw = 640, bh = 290, top = y - 520;
  for (const px of [x + 90, x + bw - 90]) poly([[px - 14, y], [px + 14, y], [px + 14, top + bh], [px - 14, top + bh]], '#8a5a2b', 6);
  poly([[x, top], [x + bw, top], [x + bw, top + bh], [x, top + bh]], '#ff7ab8', 9);
  X.lineWidth = 5; X.strokeStyle = '#fff'; X.strokeRect(x + 18, top + 18, bw - 36, bh - 36);
  lolli(x + 130, top + 130, 70, t * .5); stroke([[x + 130, top + 200], [x + 130, top + 270]], 10, '#fff');
  X.save(); X.textAlign = 'center'; X.textBaseline = 'middle'; X.lineJoin = 'round';
  for (const [txt, yy, sz, c] of [['CHUPAR', top + 85, 66, '#ffd60a'], ['OU', top + 148, 40, '#fff'], ['LAMBER', top + 210, 66, '#7df9ff']]) {
    X.font = `900 ${sz}px Arial Black, Arial`; X.lineWidth = 13; X.strokeStyle = INK; X.strokeText(txt, x + 400 + jt(yy), yy); X.fillStyle = c; X.fillText(txt, x + 400 + jt(yy), yy); }
  X.restore();
}
// pirulito (disco espiral), centro x,y, raio r, giro a
function lolli(x, y, r, a = 0, c1 = '#ff3d7f', c2 = '#fff') {
  X.save(); X.translate(x, y); X.rotate(a);
  X.beginPath(); X.arc(0, 0, r, 0, 7); X.fillStyle = c2; X.fill();
  X.beginPath(); for (let k = 0; k <= 120; k++) { const u = k / 120, ang = u * 6.283 * 2.6, rr = r * u; X.lineTo(Math.cos(ang) * rr, Math.sin(ang) * rr); }
  X.lineWidth = r * .28; X.strokeStyle = c1; X.lineCap = 'round'; X.stroke();
  X.beginPath(); X.arc(0, 0, r, 0, 7); X.lineWidth = Math.max(4, r * .1); X.strokeStyle = INK; X.stroke();
  X.fillStyle = 'rgba(255,255,255,.7)'; X.beginPath(); X.ellipse(-r * .4, -r * .45, r * .22, r * .12, -.7, 0, 7); X.fill();
  X.restore();
}
// escala dos personagens no mundo da rua: boneco inteiro (~940 de altura no desenho) ≈ 85% da altura da porta (150)
const CHAR_S = 0.18;
// cam = { cx: x do mundo no centro da tela, zoom, ay: y do mundo ancorado, sy: y da tela onde ele fica }
function rua2d(t, cam, actors) {
  if (!cam) { const px = ease((t - 0.8) / 3.6) * 2060; cam = { cx: 540 + px, zoom: 1.28, ay: 1330, sy: 1330 }; }
  const px = cam.cx - 540, Z = cam.zoom, zb = 1 + (Z - 1.28) * .25 + .28;
  // céu e morros (camadas de fundo, com menos zoom e paralaxe)
  LIGHTS = []; const nk = cam.night || 0;
  X.save(); X.translate(540, cam.sy); X.scale(zb, zb); X.translate(-540, -1330);
  if (nk >= 1) nightSky(t, px); else { r2Sky(t, px); if (nk > 0) { X.save(); X.globalAlpha = nk; nightSky(t, px); X.restore(); } }
  r2Hills(px);
  X.restore();
  // mundo da rua
  X.save(); X.translate(540, cam.sy); X.scale(Z, Z); X.translate(-cam.cx, -cam.ay);
  const L = cam.cx - 540 / Z - 50, Rr = cam.cx + 540 / Z + 50;
  X.fillStyle = '#9cc25e'; X.fillRect(L, 1150, Rr - L, R2.ground - 1150);
  r2Arvore(80, 1.1, '#3f8a3a');
  r2Casa(180, 380, 300, '#f2c14e', { rc: '#8a4b2a', door: .1, win: [.55], sign: 'DOCERIA' });
  r2Casa(600, 300, 380, '#cfeaf2', { roof: 'tri', door: .55, win: [.12], up: true });
  r2Casa(940, 330, 270, '#f3c3c3', { door: .62, win: [.12], dc: '#4a6b8a' });
  r2Arvore(1330, 1.2, '#357a33');
  r2Casa(1420, 340, 330, '#f5f1e6', { roof: 'tri', rc: '#c0703f', door: .15, win: [.6] });
  r2Casa(1800, 320, 290, '#d9e7c8', { door: .6, win: [.1] });
  r2Arvore(2200, .9, '#4f9a45');
  r2Outdoor(2280, t);
  r2Arvore(3010, 1.1, '#3f8a3a');
  r2Casa(3100, 360, 310, '#f6d1b0', { roof: 'tri', door: .2, win: [.6] });
  const P = [578, 1290, 2140, 2990].map(r2Poste);
  X.lineWidth = 3; X.strokeStyle = 'rgba(25,20,30,.9)';
  for (const off of [-50, 0, 50]) { X.beginPath(); P.forEach(([x, y], i) => i ? X.quadraticCurveTo((P[i - 1][0] + x) / 2 + off, y + 60, x + off, y) : X.moveTo(x + off, y)); X.stroke(); }
  // calçada, meio-fio branco e azul, rua com faixas amarelas (no mundo)
  X.fillStyle = '#cdbda3'; X.fillRect(L, R2.ground, Rr - L, R2.curb - R2.ground);
  for (let i = Math.floor(L / 60); i * 60 < Rr; i++) poly([[i * 60, R2.curb], [i * 60 + 60, R2.curb], [i * 60 + 60, R2.road], [i * 60, R2.road]], i % 2 ? '#4f8fd6' : '#f7f7f7', 4);
  poly([[L, R2.road], [Rr, R2.road], [Rr, 2600], [L, 2600]], '#5d6170', 7);
  X.fillStyle = '#ffc61a'; X.fillRect(L, 1640, Rr - L, 14); X.fillRect(L, 1666, Rr - L, 14);
  X.fillStyle = '#f4f1ea'; X.fillRect(L, 1880, Rr - L, 12);
  if (!actors) { r2Moto(1040, '#2d4f7c'); r2Moto(1160, '#c0392b'); }
  if (cam.world) cam.world();
  if (nk > 0) nightize(nk, cam.lights);
  if (actors) actors();                               // personagens, na mesma escala do cenário
  X.restore();
  if (nk > 0) { X.save(); X.globalCompositeOperation = 'multiply'; X.fillStyle = `rgba(150,165,235,${.45 * nk})`; X.fillRect(0, 0, W, H); X.restore(); }
  if (nk < 1) { X.save(); X.globalCompositeOperation = 'soft-light'; X.fillStyle = `rgba(255,165,70,${.45 * (1 - nk)})`; X.fillRect(0, 0, W, H); X.restore(); }
}
