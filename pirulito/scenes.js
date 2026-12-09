const SC = n => TL.scenes.find(s => s.scene === n);
const norm = w => w.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9-]/g, '');
// tempo (absoluto) da palavra dentro da cena
function wt(word, scene, nth = 0) {
  const s = SC(scene), k = norm(word); let n = 0;
  for (const w of WORDS) if (w.t0 >= s.t0 - .01 && w.t0 <= s.t1 && norm(w.w).startsWith(k)) { if (n++ === nth) return w.t0; }
  return s.say0;
}
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const spring = k => k <= 0 ? 0 : k >= 1 ? 1 : 1 - Math.cos(k * 8) * Math.exp(-k * 6);
let NOW = 0;
// boca de marionete pelo volume do áudio real do personagem (falas que o usuário mandou)
function sayAmp(id, t = NOW) {
  for (const m of (TL && TL.mouth) || []) { if (m.who !== id) continue; const i = Math.floor((t - m.t0) * 30); if (i >= 0 && i < m.env.length) return m.env[i]; }
  return 0;
}
function speaking(id, t = NOW) { for (const m of (TL && TL.mouth) || []) if (m.who === id && t >= m.t0 - .1 && t < m.t0 + m.env.length / 30 + .1) return true; return false; }
// 0..1: câmera fechando no personagem enquanto toca a fala real dele
function closeOn(id, t = NOW) { let c = 0; for (const m of (TL && TL.mouth) || []) { if (m.who !== id) continue; const e = m.t0 + m.env.length / 30; c = Math.max(c, Math.min(ease((t - m.t0 + .15) / .35), 1 - ease((t - e - .25) / .4))); } return c; }
function blendCam(a, b, k) { return { ...a, cx: lerp(a.cx, b.cx, k), zoom: lerp(a.zoom, b.zoom, k), sy: lerp(a.sy, b.sy, k) }; }
function talk(t, on = 1) { return on * Math.max(0, Math.sin(t * 13) * .5 + Math.sin(t * 7.3) * .5); }
function withCam(cam, fn) { X.save(); X.translate(540, cam.sy); X.scale(cam.zoom, cam.zoom); X.translate(-cam.cx, -cam.ay); fn(); X.restore(); }
let SHK = 0;

// ---------- cartões na tela ----------
function card(lines, k, y = 300, o = {}) {
  if (k <= 0) return; const sc = spring(k);
  X.save(); X.translate(540, y); X.rotate(o.rot || -.03); X.scale(sc, sc);
  X.font = `900 ${o.size || 78}px Arial Black, Arial`; const w = Math.max(...lines.map(l => X.measureText(l).width)) + 90, h = lines.length * (o.size || 78) * 1.15 + 60;
  poly([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], o.bg || '#fff', 12);
  X.textAlign = 'center'; X.textBaseline = 'middle';
  lines.forEach((l, i) => { const yy = -h / 2 + 30 + (i + .5) * (o.size || 78) * 1.15; X.fillStyle = (o.cols && o.cols[i]) || o.fg || INK; X.fillText(l, jt(i), yy + jt(i + 2)); });
  X.restore();
}
function stamp(text, k, x, y, col = '#d62828', rot = -.15, size = 90) {
  if (k <= 0) return; const sc = k < 1 ? 2.2 - 1.2 * ease(k) : 1;
  X.save(); X.translate(x, y); X.rotate(rot); X.scale(sc, sc); X.globalAlpha = clamp(k * 3);
  X.font = `900 ${size}px Arial Black, Arial`; const w = X.measureText(text).width + 60;
  X.lineWidth = 12; X.strokeStyle = col; X.strokeRect(-w / 2, -size * .75, w, size * 1.5);
  X.fillStyle = col; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText(text, 0, 6); X.restore();
}
function sparkles(x, y, n, k, r = 120, col = '#ffd60a') { if (k <= 0 || k >= 1) return; for (let i = 0; i < n; i++) { const a = i / n * 6.283 + i, d = r * ease(k) * (.6 + rnd(i) * .6); starAt(x + Math.cos(a) * d, y + Math.sin(a) * d, 26 * (1 - k) + 4, col); } }
function bubble(x, y, w, h, tx, ty, k, fn) {
  if (k <= 0) return; const sc = spring(k);
  X.save(); X.translate(x, y); X.scale(sc, sc);
  path([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [tx * .3 + 40, h / 2], [tx, ty], [tx * .3 - 40, h / 2], [-w / 2, h / 2]], true);
  X.fillStyle = '#fff'; X.fill(); X.lineWidth = 12; X.strokeStyle = INK; X.lineJoin = 'round'; X.stroke();
  if (fn) fn(); X.restore();
}

function flash(x, y, k, r = 50) { if (k <= 0 || k >= 1) return; X.save(); X.globalCompositeOperation = 'lighter'; X.fillStyle = `rgba(255,220,90,${1 - k})`; X.beginPath(); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, rr = i % 2 ? r * .4 : r * (1 + k); X.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } X.fill(); X.restore(); }
function puff(x, y, k, r = 60, col = 'rgba(210,210,220,') { if (k <= 0 || k >= 1) return; for (let i = 0; i < 5; i++) { X.fillStyle = col + (.8 * (1 - k)) + ')'; X.beginPath(); X.arc(x + (rnd(i) - .5) * r * 2 * (1 + k), y - k * r - rnd(i + 3) * r, r * (.5 + k), 0, 7); X.fill(); } }


// =================== PIRULITO — parte 1 ===================
// ---------- elenco ----------
const OUTF = {
  ney: { shirt: '#ffd60a', pants: '#1d4fa3' }, amigo: { shirt: '#06a77d', pants: '#2b2d42' }, pai: { shirt: '#5c677d', pants: '#3a3a44' },
  tia: { shirt: '#f4f4f4', pants: '#3a5a8c' }, carteiro: { shirt: '#3a6ea5', pants: '#23395b' }, rei: { shirt: '#b5179e', pants: '#560bad', belt: '#ffd60a' },
  sombra: { shirt: '#07070d', pants: '#07070d' },
};
const FOLK = [['p1', '#f1c27d', '#3b2a20', {}, '#4361ee'], ['p2', '#c68642', '#1b1b1b', { beard: 1 }, '#2a9d8f'], ['p3', '#ffdbac', '#e0a526', { long: 1 }, '#e76f51'],
  ['p4', '#8d5524', '#111', {}, '#9b5de5'], ['p5', '#e0ac69', '#5a3b22', { long: 1 }, '#f15bb5'], ['p6', '#ffe0bd', '#7a4a2a', {}, '#06a77d']];
function shadowHead(id) { // cabeça do homem misterioso: só a silhueta (o rosto aparece na parte 2)
  const w = 340, h = 495, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
  g.beginPath(); for (let k = 0; k <= 240; k++) { const a = 2 * Math.PI * k / 240, s = Math.sin(a), cc = Math.cos(a), ry = s < 0 ? 205 : 200, ww = 140 * (1 - .22 * Math.max(0, s) ** 2); const px = 170 + ww * cc, py = 265 + ry * s; k ? g.lineTo(px, py) : g.moveTo(px, py); } g.closePath();
  g.fillStyle = '#07070d'; g.fill();
  IMG[id] = c; META[id] = { w, h, mouthY: 352, mouthX: 170, mouthW: 77, neckY: 465, rx: 140, top: 60 };
}
async function loadCast() {
  await loadFace('ney', 'FOTO DO|MENINO NEY'); await loadFace('cocielo', 'FOTO DO|JÚLIO COCIELO');
  await loadFace('amigo', 'FOTO DO|AMIGO'); drawnHead('pai', '#f1c27d', '#5a3b22', { beard: 1, angry: 1 });
  drawnHead('tia', '#c68642', '#2b1b10', { long: 1 }); drawnHead('carteiro', '#ffdbac', '#7a4a2a');
  for (const [id, sk, hr, o] of FOLK) drawnHead(id, sk, hr, o);
  shadowHead('sombra');
}
const S = CHAR_S;
// chapéus
function touca(x, y, fw, tilt) { X.save(); X.translate(x, y); X.rotate(tilt); X.beginPath(); X.ellipse(0, -fw * .08, fw * .6, fw * .3, 0, Math.PI, 0); X.closePath(); X.fillStyle = '#fff'; X.fill(); X.lineWidth = 9; X.strokeStyle = INK; X.stroke();
  for (let i = -3; i <= 3; i++) { X.lineWidth = 3; X.beginPath(); X.moveTo(i * fw * .15, -fw * .1); X.lineTo(i * fw * .12, -fw * .33); X.stroke(); } X.restore(); }
function bone(col) { return (x, y, fw, tilt) => { X.save(); X.translate(x, y + fw * .05); X.rotate(tilt);
  X.beginPath(); X.ellipse(0, 0, fw * .55, fw * .42, 0, Math.PI, 0); X.closePath(); X.fillStyle = col; X.fill(); X.lineWidth = 9; X.strokeStyle = INK; X.stroke();
  X.beginPath(); X.ellipse(fw * .45, 0, fw * .4, fw * .09, 0, 0, 7); X.fillStyle = col; X.fill(); X.stroke(); X.restore(); }; }
function coroa(x, y, fw, tilt) { X.save(); X.translate(x, y); X.rotate(tilt); const w = fw * 1.0, h = fw * .55;
  poly([[-w / 2, 0], [w / 2, 0], [w / 2, -h], [w / 4, -h * .55], [0, -h * 1.1], [-w / 4, -h * .55], [-w / 2, -h]], '#ffd60a', 9);
  for (const [u, c] of [[-.3, '#e63946'], [0, '#4cc9f0'], [.3, '#06d6a0']]) { X.fillStyle = c; X.beginPath(); X.arc(u * w, -h * .28, fw * .06, 0, 7); X.fill(); } X.restore(); }
// pirulito na boca: 'lick' = segura do lado e lambe com a língua; 'suck' = palito saindo da boca (bochecha estufada)
function withLolli(mode, t, o = {}) {
  return h => {
    const m = h.mouth, F = h.F || 1, hand = F > 0 ? h[1] : h[0], r = o.r || 62;
    if (mode === 'lick') {
      const c = [m[0] + F * (r + 30), m[1] - 20];
      stroke([[c[0], c[1] + r * .8], hand], 12, '#fff'); stroke([[c[0], c[1] + r * .8], hand], 0);
      X.lineWidth = 3; X.strokeStyle = INK; X.beginPath(); X.moveTo(c[0] - 6, c[1] + r); X.lineTo(hand[0] - 6, hand[1]); X.moveTo(c[0] + 6, c[1] + r); X.lineTo(hand[0] + 6, hand[1]); X.stroke();
      const lk = Math.max(0, Math.sin(t * 9)), tl = 18 + lk * 34;
      X.save(); X.translate(m[0], m[1] + 6); X.rotate(F > 0 ? -.15 - lk * .35 : Math.PI + .15 + lk * .35);
      X.beginPath(); X.moveTo(0, -14); X.lineTo(tl, -16); X.arc(tl, 0, 16, -Math.PI / 2, Math.PI / 2); X.lineTo(0, 14); X.closePath();
      X.fillStyle = '#ff6b8b'; X.fill(); X.lineWidth = 6; X.strokeStyle = INK; X.stroke(); X.restore();
      lolli(c[0], c[1], r, o.spin || 0, o.c1, o.c2);
    } else if (mode === 'suck') {
      const tip = [m[0] + F * 8, m[1] + 4];
      X.lineWidth = 15; X.strokeStyle = INK; X.lineCap = 'round'; X.beginPath(); X.moveTo(...tip); X.lineTo(...hand); X.stroke();
      X.lineWidth = 9; X.strokeStyle = '#fff'; X.beginPath(); X.moveTo(...tip); X.lineTo(...hand); X.stroke();
      const wob = Math.sin(t * 6) * 4, cx = m[0] + F * h.rx * .5, cy = m[1] - 20;
      X.save(); X.beginPath(); X.arc(cx + F * 6, cy + wob, 40, F > 0 ? -1.2 : Math.PI - 1.4, F > 0 ? 1.4 : Math.PI + 1.2); X.lineWidth = 7; X.strokeStyle = INK; X.stroke(); X.restore();
    }
    if (o.extra) o.extra(h);
  };
}
// poses dos braços
const A_LICK = [.9, 2.7], A_SUCK = [1.6, 2.0], A_REST = [.25, .2];
// braço "da frente" segue o lado para onde o boneco olha
function mir(o) { if ((o.face || 1) < 0) { const a = o.armL, b = o.armR; o.armL = b; o.armR = a; } return o; }
function pessoa(id, x, g, o = {}) { return boneco(id, x, g, mir(Object.assign({ scale: S, outfit: OUTF[id], tt: NOW }, o))); }
function folk(i, x, g, o = {}) { const f = FOLK[i % FOLK.length]; return boneco(f[0], x, g, mir(Object.assign({ scale: S, outfit: { shirt: f[4], pants: '#2b2d42' }, tt: NOW }, o))); }
function chupa(t, o = {}) { return { armR: A_SUCK, after: withLolli('suck', t, o) }; }
function lambe(t, o = {}) { return { armR: A_LICK, after: withLolli('lick', t, o) }; }

// ---------- bichos ----------
function dog(x, g, s, t, mode) {
  X.save(); X.translate(x, g); X.scale(s, s);
  const wag = Math.sin(t * 14) * .5;
  X.save(); X.translate(-150, -190); X.rotate(-.8 + wag); stroke([[0, 0], [-10, -90]], 22, '#c98b4f'); X.restore();
  poly([[-160, -230], [90, -230], [100, -130], [-150, -130]], '#c98b4f', 9);
  for (const dx of [-140, -80, 30, 80]) poly([[dx, -140], [dx + 34, -140], [dx + 34, 0], [dx, 0]], '#c98b4f', 8);
  X.beginPath(); X.ellipse(150, -270, 105, 90, 0, 0, 7); X.fillStyle = '#d9a066'; X.fill(); X.lineWidth = 9; X.strokeStyle = INK; X.stroke();
  poly([[90, -340], [60, -230], [125, -300]], '#8a5a2b', 8);
  X.beginPath(); X.ellipse(240, -250, 45, 32, 0, 0, 7); X.fillStyle = '#e8c08f'; X.fill(); X.stroke();
  X.fillStyle = INK; X.beginPath(); X.arc(275, -265, 13, 0, 7); X.fill(); X.beginPath(); X.arc(160, -295, 12, 0, 7); X.fill();
  if (mode === 'suck') { stroke([[255, -225], [380, -175]], 14, '#fff'); X.lineWidth = 3; X.strokeStyle = INK; X.beginPath(); X.moveTo(255, -232); X.lineTo(380, -182); X.moveTo(255, -218); X.lineTo(380, -168); X.stroke();
    X.beginPath(); X.arc(205, -235, 34, -.4, 2.2); X.lineWidth = 6; X.stroke(); }
  X.restore();
}
function cat(x, g, s, t, mode) {
  X.save(); X.translate(x, g); X.scale(s, s);
  X.save(); X.translate(-120, -120); X.rotate(Math.sin(t * 3) * .2); path([[0, 0], [-60, -80], [-20, -190]]); X.lineWidth = 34; X.strokeStyle = INK; X.lineCap = 'round'; X.stroke(); X.lineWidth = 20; X.strokeStyle = '#f4a261'; X.stroke(); X.restore();
  X.beginPath(); X.ellipse(-20, -110, 130, 95, 0, 0, 7); X.fillStyle = '#f4a261'; X.fill(); X.lineWidth = 9; X.strokeStyle = INK; X.stroke();
  for (const dx of [-90, 40]) poly([[dx, -40], [dx + 40, -40], [dx + 40, 0], [dx, 0]], '#f4a261', 7);
  X.beginPath(); X.arc(120, -230, 95, 0, 7); X.fillStyle = '#f4a261'; X.fill(); X.stroke();
  poly([[50, -300], [60, -380], [110, -315]], '#f4a261', 8); poly([[140, -315], [190, -375], [195, -290]], '#f4a261', 8);
  for (const ex of [90, 160]) { X.fillStyle = '#9be564'; X.beginPath(); X.ellipse(ex, -245, 18, 24, 0, 0, 7); X.fill(); X.lineWidth = 5; X.stroke(); X.fillStyle = INK; X.fillRect(ex - 3, -262, 6, 34); }
  X.fillStyle = '#ff8fab'; X.beginPath(); X.arc(125, -215, 10, 0, 7); X.fill();
  for (const sg of [-1, 1]) for (const dy of [-8, 8]) stroke([[125 + sg * 40, -205 + dy], [125 + sg * 110, -210 + dy * 2]], 3);
  if (mode === 'lick') { const lk = Math.max(0, Math.sin(t * 9)); lolli(290, -230, 60, t);
    X.save(); X.translate(150, -190); X.rotate(-.3 - lk * .3); X.beginPath(); X.moveTo(0, -10); X.lineTo(40 + lk * 45, -12); X.arc(40 + lk * 45, 0, 12, -Math.PI / 2, Math.PI / 2); X.lineTo(0, 10); X.closePath(); X.fillStyle = '#ff6b8b'; X.fill(); X.lineWidth = 5; X.strokeStyle = INK; X.stroke(); X.restore();
    stroke([[290, -170], [300, -40]], 12, '#fff'); }
  X.restore();
}

// ---------- cenários ----------
function throneSet(t, cam, actors) {
  X.fillStyle = '#3b1f5e'; X.fillRect(0, 0, W, H);
  withCam(cam, () => {
    poly([[-800, 1350], [2000, 1350], [2000, 500], [-800, 500]], '#5a2d82', 8);
    for (let i = -4; i < 9; i++) { const x = i * 260; poly([[x, 1350], [x + 60, 1350], [x + 60, 500], [x, 500]], '#4a2470', 6); }
    for (const bx of [250, 830]) { poly([[bx - 80, 560], [bx + 80, 560], [bx + 80, 900], [bx, 840], [bx - 80, 900]], '#d62828', 7); lolli(bx, 690, 52, 0, '#ffd60a', '#fff'); }
    poly([[400, 1350], [680, 1350], [680, 820], [620, 760], [460, 760], [400, 820]], '#e9b949', 8);
    poly([[430, 1350], [650, 1350], [650, 850], [430, 850]], '#c1121f', 6);
    X.fillStyle = '#8a1c2b'; X.fillRect(-800, 1350, 2800, 1400); poly([[340, 1350], [740, 1350], [800, 1500], [280, 1500]], '#c1121f', 0);
    if (actors) actors();
  });
}
function homeSet(t, cam, actors, night = 0) {
  X.fillStyle = '#20162a'; X.fillRect(0, 0, W, H);
  withCam(cam, () => {
    poly([[-800, 1350], [2000, 1350], [2000, 600], [-800, 600]], night ? '#3d4a7a' : '#f2d7a6', 8);
    for (let i = -6; i < 12; i++) { X.fillStyle = night ? 'rgba(0,0,0,.08)' : 'rgba(200,140,80,.18)'; X.fillRect(i * 120, 600, 40, 750); }
    // quadro com pirulito
    poly([[860, 1080], [960, 1080], [960, 1160], [860, 1160]], '#8a5a2b', 6); poly([[870, 1090], [950, 1090], [950, 1150], [870, 1150]], '#bde0fe', 4); lolli(910, 1115, 20, .5);
    // sofá
    poly([[1080, 1350], [1380, 1350], [1380, 1250], [1080, 1250]], '#4f6d7a', 8); poly([[1070, 1270], [1390, 1270], [1390, 1190], [1070, 1190]], '#3f5966', 8);
    X.fillStyle = '#7a4f2e'; X.fillRect(-800, 1350, 2800, 1400); for (let i = -10; i < 30; i++) { stroke([[i * 140, 1350], [i * 140 - 80, 2000]], 4, 'rgba(0,0,0,.2)'); }
    if (actors) actors();
  });
}
function bedroomSet(t, cam, actors, glow = 0) {
  X.fillStyle = '#0d1024'; X.fillRect(0, 0, W, H);
  withCam(cam, () => {
    poly([[-800, 1350], [2000, 1350], [2000, 560], [-800, 560]], '#2e3a6e', 8);
    // janela com lua
    poly([[700, 1000], [960, 1000], [960, 1150], [700, 1150]], '#0b1030', 9); X.save(); X.shadowColor = 'rgba(255,250,210,.9)'; X.shadowBlur = 40; X.fillStyle = '#fff6cf'; X.beginPath(); X.arc(900, 1040, 22, 0, 7); X.fill(); X.restore();
    for (let i = 0; i < 8; i++) { X.fillStyle = '#fff'; X.fillRect(715 + rnd(i) * 230, 1010 + rnd(i + 4) * 130, 3, 3); }
    stroke([[830, 1000], [830, 1150]], 6); stroke([[700, 1075], [960, 1075]], 6);
    poly([[685, 995], [700, 995], [700, 1175], [675, 1175]], '#c77dff', 5); poly([[960, 995], [975, 995], [985, 1175], [960, 1175]], '#c77dff', 5);
    // pôster
    poly([[520, 1020], [630, 1020], [630, 1160], [520, 1160]], '#ffd60a', 6); X.save(); X.font = '900 26px Arial Black, Arial'; X.textAlign = 'center'; X.fillStyle = INK; X.fillText('GOL!', 575, 1055); X.restore();
    X.beginPath(); X.arc(575, 1110, 28, 0, 7); X.fillStyle = '#fff'; X.fill(); X.lineWidth = 4; X.strokeStyle = INK; X.stroke();
    // cama
    poly([[400, 1350], [740, 1350], [740, 1260], [400, 1260]], '#6c4a3a', 7); poly([[390, 1270], [750, 1270], [750, 1225], [390, 1225]], '#4cc9f0', 6);
    poly([[400, 1350], [420, 1350], [420, 1170], [400, 1170]], '#6c4a3a', 6); poly([[420, 1235], [500, 1235], [500, 1205], [420, 1205]], '#fff', 5);
    // mesinha com relógio 22:30
    poly([[940, 1350], [1100, 1350], [1100, 1240], [940, 1240]], '#8a5a2b', 7);
    poly([[960, 1240], [1080, 1240], [1080, 1180], [960, 1180]], '#1b1b1b', 6);
    X.save(); X.font = '900 38px Arial Black, Arial'; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillStyle = '#ff3b3b'; X.shadowColor = '#ff3b3b'; X.shadowBlur = 12; X.fillText(Math.floor(t * 2) % 2 ? '22:30' : '22 30', 1020, 1211); X.restore();
    X.fillStyle = '#3b2a4a'; X.fillRect(-800, 1350, 2800, 1400);
    if (actors) actors();
  });
  X.save(); X.globalCompositeOperation = 'multiply'; X.fillStyle = 'rgba(120,130,220,.45)'; X.fillRect(0, 0, W, H); X.restore();
  if (glow > 0) { X.save(); X.globalCompositeOperation = 'lighter'; const g = X.createRadialGradient(540, 1000, 50, 540, 1000, 900); g.addColorStop(0, `rgba(255,120,30,${.55 * glow})`); g.addColorStop(1, 'rgba(255,120,30,0)'); X.fillStyle = g; X.fillRect(0, 0, W, H); X.restore(); }
}
// campo de futebol à noite com arquibancada
const ARQ = { x0: 900, x1: 1900, top: 1350 - 6 * 55 };
function fieldSet(t, cam, actors, dark = 0) {
  nightSky(t, cam.cx * .2);
  withCam(cam, () => {
    // refletores
    for (const lx of [300, 2100]) { stroke([[lx, 1300], [lx, 700]], 18, '#7d8597'); poly([[lx - 70, 640], [lx + 70, 640], [lx + 70, 720], [lx - 70, 720]], '#4a4e69', 7);
      for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { X.fillStyle = '#fffbe0'; X.beginPath(); X.arc(lx - 45 + i * 45, 662 + j * 36, 13, 0, 7); X.fill(); }
      X.save(); X.globalCompositeOperation = 'lighter'; const g = X.createRadialGradient(lx, 680, 10, lx, 680, 500); g.addColorStop(0, 'rgba(255,250,210,.5)'); g.addColorStop(1, 'rgba(255,250,210,0)'); X.fillStyle = g; X.fillRect(lx - 500, 180, 1000, 1000); X.restore(); }
    // arquibancada (degraus)
    for (let i = 0; i < 6; i++) poly([[ARQ.x0 + i * 30, 1350 - i * 55], [ARQ.x1, 1350 - i * 55], [ARQ.x1, 1350 - (i + 1) * 55], [ARQ.x0 + i * 30, 1350 - (i + 1) * 55]], i % 2 ? '#9aa1b5' : '#b6bccd', 6);
    stroke([[ARQ.x0 + 180, ARQ.top], [ARQ.x0 + 180, ARQ.top - 110], [ARQ.x1, ARQ.top - 110]], 8, '#cfd3e0');
    // gramado com listras
    for (let i = -10; i < 30; i++) { X.fillStyle = i % 2 ? '#2f7d3a' : '#37904a'; X.fillRect(i * 160, 1350, 160, 1400); }
    X.fillStyle = '#f4f1ea'; X.fillRect(-1600, 1350, 5000, 10); X.fillRect(560, 1350, 10, 1400);
    // trave
    stroke([[40, 1352], [40, 1130], [400, 1130], [400, 1352]], 12, '#fff');
    X.save(); X.globalAlpha = .35; for (let i = 0; i < 9; i++) stroke([[40 + i * 45, 1130], [70 + i * 45, 1352]], 2, '#fff'); X.restore();
    if (actors) actors();
  });
  X.save(); X.globalCompositeOperation = 'multiply'; X.fillStyle = 'rgba(110,125,210,.5)'; X.fillRect(0, 0, W, H); X.restore();
  if (dark > 0) { const v = X.createRadialGradient(540, 960, 200, 540, 960, 1100); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, `rgba(0,0,0,${.85 * dark})`); X.fillStyle = v; X.fillRect(0, 0, W, H); }
}
function schoolBld(x) { const y = R2.ground; poly([[x, y], [x + 520, y], [x + 520, y - 360], [x, y - 360]], '#e9c46a', 8); poly([[x - 20, y - 360], [x + 540, y - 360], [x + 540, y - 400], [x - 20, y - 400]], '#bc4b2a', 7);
  poly([[x + 120, y - 330], [x + 400, y - 330], [x + 400, y - 270], [x + 120, y - 270]], '#fff', 5); X.save(); X.font = '900 44px Arial Black, Arial'; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillStyle = '#1d4fa3'; X.fillText('ESCOLA', x + 260, y - 298); X.restore();
  poly([[x + 220, y], [x + 300, y], [x + 300, y - 160], [x + 220, y - 160]], '#6b4b3a', 6);
  for (const wx of [40, 390]) poly([[x + wx, y - 220], [x + wx + 90, y - 220], [x + wx + 90, y - 140], [x + wx, y - 140]], '#d8ecf2', 6); }
function sweat(x, y, t, k = 1) { for (let i = 0; i < 2; i++) { const p = (t * 1.6 + i * .5) % 1; X.save(); X.globalAlpha = k * (1 - p); X.translate(x + i * 26, y + p * 60); X.beginPath(); X.moveTo(0, -18); X.quadraticCurveTo(13, 4, 0, 10); X.quadraticCurveTo(-13, 4, 0, -18); X.fillStyle = '#9ad7ff'; X.fill(); X.lineWidth = 4; X.strokeStyle = INK; X.stroke(); X.restore(); } }
function fireIn(x, y, r, t, k) { if (k <= 0) return; X.save(); X.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283, rr = r * k * (.6 + .4 * Math.sin(t * 9 + i * 2)); X.fillStyle = i % 2 ? 'rgba(255,140,30,.55)' : 'rgba(255,214,10,.6)';
    X.beginPath(); X.moveTo(x + Math.cos(a) * rr * .4, y + Math.sin(a) * rr * .3); X.quadraticCurveTo(x + Math.cos(a) * rr * .9, y - rr * .5, x + Math.sin(t * 7 + i) * rr * .2, y - rr * (1.2 + .3 * Math.sin(t * 11 + i))); X.quadraticCurveTo(x - Math.cos(a) * rr * .2, y - rr * .2, x + Math.cos(a) * rr * .4, y + Math.sin(a) * rr * .3); X.fill(); }
  const g = X.createRadialGradient(x, y, 5, x, y, r * 1.5 * k); g.addColorStop(0, 'rgba(255,200,80,.7)'); g.addColorStop(1, 'rgba(255,120,30,0)'); X.fillStyle = g; X.fillRect(x - r * 2, y - r * 2, r * 4, r * 4); X.restore(); }
function waves(x, y, t, k, col = 'rgba(200,170,255,') { if (k <= 0) return; X.save(); X.lineCap = 'round'; for (let i = 0; i < 3; i++) { const p = (t * 1.3 + i / 3) % 1; X.lineWidth = 9 * (1 - p); X.strokeStyle = col + (k * (1 - p)) + ')'; X.beginPath(); X.arc(x, y, 30 + p * 140, -.7, .7); X.stroke(); } X.restore(); }
function bigX(x, y, s, k) { if (k <= 0) return; const e = spring(k); X.save(); X.translate(x, y); X.scale(e, e); for (const r of [1, -1]) { X.save(); X.rotate(r * .78); poly([[-s, -s * .14], [s, -s * .14], [s, s * .14], [-s, s * .14]], '#e63946', 9); X.restore(); } X.restore(); }

// ---------- direção ----------
const RUA = (cx, zoom, sy = 1340, extra = {}) => Object.assign({ cx, zoom, ay: 1330, sy }, extra);
function direct(t) {
  const sc = TL.scenes.find(s => t >= s.t0 && t < s.t1) || TL.scenes[TL.scenes.length - 1], n = sc.scene, u = t - sc.t0;
  const G = R2.ground;

  if (n === 'open') { // a rua da cidade, todo mundo de pirulito
    const k = ease(u / 4.2), cam = RUA(lerp(760, 1300, k), lerp(2.0, 2.6, k), 1400);
    rua2d(t, cam, () => {
      folk(0, 720, G, { face: 1, ...chupa(t), tilt: .03 });
      folk(2, 860, G, { face: -1, ...lambe(t + .5) });
      folk(1, 1080, G, { face: 1, walk: 1, phase: t * 6, ...lambe(t + 1) });
      folk(4, 1210, G, { face: -1, ...chupa(t + .3) });
      folk(3, 1440, G, { face: 1, ...lambe(t + .8) });
      folk(5, 1580, G, { face: -1, walk: 1, phase: t * 6 + 1, ...chupa(t + .9) });
    });
    const tc = wt('chupar', 'open'), tl = wt('lamber', 'open');
    if (t > tc - .15) { card(['CHUPAR'], (t - tc + .15) / .35, 330, { size: 96, bg: '#ffd60a', rot: -.06 }); }
    if (t > wt('ou', 'open') - .1) card(['OU'], (t - wt('ou', 'open') + .1) / .3, 470, { size: 60, rot: .04 });
    if (t > tl - .15) card(['LAMBER'], (t - tl + .15) / .35, 610, { size: 96, bg: '#7df9ff', rot: .05 });
    return;
  }

  if (n === 'examples') {
    const ts = ['tia', 'carteiro', 'cachorro', 'gato'].map(w => wt(w, 'examples')), i = t < ts[1] - .15 ? 0 : t < ts[2] - .15 ? 1 : t < ts[3] - .15 ? 2 : 3, k = t - (ts[i] - .15);
    const zz = 3.6 + ease(k / 1.2) * .3;
    if (i === 0) rua2d(t, RUA(320, zz), () => { pessoa('tia', 300, G, { face: 1, hat: touca, ...chupa(t) }); });
    if (i === 1) rua2d(t, RUA(1050, zz), () => { pessoa('carteiro', 1040, G, { face: 1, hat: bone('#23395b'), ...lambe(t),
      after: (h => { withLolli('lick', t)(h); poly([[h.head[0] - 160, G - 520], [h.head[0] - 40, G - 520], [h.head[0] - 40, G - 400], [h.head[0] - 160, G - 400]], '#c8a165', 7); }) }); });
    if (i === 2) rua2d(t, RUA(1540, zz), () => { dog(1430, G, .55, t, 'suck'); });
    if (i === 3) rua2d(t, RUA(1900, zz), () => { cat(1880, G, .5, t, 'lick'); });
    const lab = [['A TIA DA MERENDA', 'CHUPA'], ['O CARTEIRO', 'LAMBE'], ['O CACHORRO', 'CHUPA'], ['O GATO', 'LAMBE']][i];
    card([lab[0]], k / .3, 280, { size: 64 });
    card([lab[1] + '!'], (k - .45) / .3, 430, { size: 110, bg: lab[1] === 'CHUPA' ? '#ffd60a' : '#7df9ff', rot: i % 2 ? .08 : -.08 });
    return;
  }

  if (n === 'decree') {
    const td = wt('decreto', 'decree'), tr = wt('rei', 'decree'), th = wt('hoje', 'decree') - .5, k = ease(u / 3), cam = { cx: lerp(560, 600, k), zoom: lerp(1.5, 1.75, k), ay: 1350, sy: 1500 };
    if (t < th) {
      throneSet(t, cam, () => {
        boneco('cocielo', 540, 1350, { scale: S * 3.4, outfit: OUTF.rei, hat: coroa, tt: t, face: 1, armR: [2.3 + Math.sin(t * 2) * .1, .4], armL: [.4, .3],
          after: h => { const p = h[1]; X.save(); X.translate(p[0] + 40, p[1] - 60); X.rotate(.15); const op = ease((t - td + .2) / .5);
            poly([[-20, -110], [20 + 240 * op, -110], [20 + 240 * op, 110], [-20, 110]], '#f6e7c1', 7);
            if (op > .5) { X.globalAlpha = (op - .5) * 2; X.font = '900 34px Arial Black, Arial'; X.fillStyle = '#8a1c2b'; X.textAlign = 'center'; X.fillText('DECRETO', 130, -60); lolli(80, 20, 34, t); lolli(190, 20, 34, -t); X.font = '900 22px Arial Black, Arial'; X.fillStyle = INK; X.fillText('CHUPAR', 80, 85); X.fillText('LAMBER', 190, 85); }
            X.restore(); } });
      });
      X.save(); X.globalCompositeOperation = 'color'; X.globalAlpha = .55; X.fillStyle = '#8a5a2b'; X.fillRect(0, 0, W, H); X.restore();
      card(['ANTIGAMENTE…'], u / .4, 250, { size: 60, bg: '#f6e7c1' });
      if (t > tr - .1) card(['REI JÚLIO COCIELO I'], (t - tr + .1) / .4, 1180, { size: 62, bg: '#ffd60a', rot: .03 });
    } else {
      const k2 = ease((t - th) / 1.4);
      rua2d(t, RUA(lerp(900, 1250, k2), lerp(2.2, 2.6, k2), 1400), () => { folk(1, 1100, G, { face: 1, ...lambe(t) }); folk(2, 1250, G, { face: -1, ...chupa(t) }); folk(5, 1380, G, { face: -1, ...lambe(t + .4) }); });
      card(['ATÉ OS DIAS DE HOJE'], (t - th) / .4, 300, { size: 62 });
      if (t - th < .4) { X.fillStyle = `rgba(255,255,255,${1 - (t - th) / .4})`; X.fillRect(0, 0, W, H); }
    }
    return;
  }

  if (n === 'ney') {
    const ti = wt('infância', 'ney'), tq = wt('queria', 'ney'), k = ease(u / 5), cam = RUA(lerp(1040, 1020, k), lerp(4.6, 5.2, k), 1300);
    rua2d(t, cam, () => { pessoa('ney', 1000, G, { face: 1, tilt: -.05 + Math.sin(t * 1.5) * .02, ...lambe(t * .6) }); });
    card(['MENINO NEY'], (u - .6) / .4, 270, { size: 80, bg: '#ffd60a' });
    if (t > wt('cansado', 'ney') - .2 && t < ti - .2) { X.save(); X.font = '900 90px Arial Black, Arial'; X.fillStyle = '#5c677d'; X.textAlign = 'center'; for (let i = 0; i < 3; i++) { const p = (t * .8 + i / 3) % 1; X.globalAlpha = 1 - p; X.fillText('z', 800 + i * 50, 700 - p * 220); } X.restore(); }
    if (t > ti - .2 && t < tq - .2) bubble(370, 560, 520, 470, 220, 360, (t - ti + .2) / .35, () => {
      X.fillStyle = '#ffe5ec'; X.fillRect(-250, -225, 500, 450); X.save(); X.beginPath(); X.rect(-250, -225, 500, 450); X.clip();
      boneco('ney', -40, 230, { scale: .4, outfit: OUTF.ney, tt: t, face: 1, ...lambe(t) }); X.restore();
      X.font = '900 38px Arial Black, Arial'; X.textAlign = 'center'; X.fillStyle = INK; X.fillText('BEBÊ NEY', 0, -180);
    });
    if (t > tq - .2) bubble(400, 560, 540, 470, 200, 360, (t - tq + .2) / .35, () => {
      X.fillStyle = '#fff3b0'; X.fillRect(-260, -225, 520, 450); X.save(); X.beginPath(); X.rect(-260, -225, 520, 450); X.clip();
      boneco('ney', -60, 230, { scale: .4, outfit: OUTF.ney, tt: t, face: 1, ...chupa(t) }); X.restore();
      for (let i = 0; i < 4; i++) { const a = t * 2 + i * 1.6; X.save(); X.translate(110 + Math.cos(a) * 90, -40 + Math.sin(a) * 90); X.font = '70px Arial'; X.fillStyle = '#ff3d7f'; X.fillText('♥', -25, 25); X.restore(); }
    });
    return;
  }

  if (n === 'dad') {
    const tc = wt('crime', 'dad'), cam = { cx: 900, zoom: 3.0 + ease(u / 4) * .3, ay: 1350, sy: 1350 };
    homeSet(t, cam, () => {
      pessoa('pai', 820, 1350, { face: 1, scale: S * 1.15, tt: t, talk: t > SC('dad').say0 && t < SC('dad').say1 ? talk(t) * .6 : 0, armR: [2.6, .3 + Math.sin(t * 10) * .35], armL: [.35, -.6] });
      pessoa('ney', 1000, 1350, { face: -1, tilt: .12, armL: [.2, .1], armR: [.2, .1] });
    });
    if (t > tc - .2) stamp('CRIME GRAVÍSSIMO!', (t - tc + .2) / .3, 540, 360, '#d62828', -.1, 70);
    if (t > tc - .2 && t < tc + .4) { const s = Math.sin(t * 80) * 14 * (1 - (t - tc + .2) / .6); X.drawImage(C, s, 0); }
    return;
  }

  if (n === 'school') {
    const k = ease(u / 6.5), px = lerp(1200, 1900, u / 7), cam = RUA(px + 30, lerp(2.6, 3.1, k));
    const tn = wt('noite', 'school'), tch = wt('chupar', 'school');
    rua2d(t, cam, () => {
      schoolBld(800);
      const jump = t > tch ? Math.max(0, Math.sin((t - tch) * 9)) * 40 * Math.exp(-(t - tch) * 3) : 0;
      pessoa('amigo', px + 70, G, { face: 1, walk: 1, phase: t * 7 + 1, jump: -jump * 3, armL: [.4, .3], armR: [.25 + jump * .02, .2] });
      pessoa('ney', px - 60, G, { face: 1, walk: 1, phase: t * 7, talk: t > wt('disse', 'school') && t < wt('chupar', 'school') + .5 ? talk(t) * .5 : 0, armR: [.4, .3] });
    });
    if (t > tn - .2) card(['22:30'], (t - tn + .2) / .35, 330, { size: 120, bg: '#1b2a63', fg: '#ffd60a', rot: -.04 });
    if (t > tch - .1) card(['VOU CHUPAR!'], (t - tch + .1) / .3, 520, { size: 72, bg: '#ff7ab8', fg: '#fff', rot: .05 });
    return;
  }

  if (n === 'friend') {
    const sa = wt('você', 'friend'), tt2 = wt('consequência', 'friend'), cam = RUA(1735, 3.9 + ease(u / 6) * .4, 1360);
    rua2d(t, cam, () => {
      pessoa('ney', 1660, G, { face: 1, armR: [.3, .2] });
      pessoa('amigo', 1800, G, { face: -1, talk: t > sa && t < wt('terrível', 'friend') + .6 ? talk(t) * .7 : 0, armL: [1.4 + Math.sin(t * 6) * .3, .8], armR: [.5, .3], tilt: -.04, after: h => { if (t > sa) sweat(h.head[0] + 80, h.head[1] - 60, t); } });
    });
    if (t > tt2 - .2) stamp('CONSEQUÊNCIA TERRÍVEL', (t - tt2 + .2) / .3, 540, 380, '#7b2cbf', .08, 58);
    return;
  }

  if (n === 'decided') {
    const tf = wt('assim', 'decided'), nk = ease((t - tf) / 1.2), cam = RUA(1700, 4.2 - ease(u / 3) * .2, 1360, { night: nk });
    rua2d(t, cam, () => {
      pessoa('ney', 1700, G, { face: 1, armR: [2.9, .1], armL: [.3, .3], jump: -Math.abs(Math.sin(t * 4)) * 8, after: h => sparkles(h[1][0], h[1][1], 8, (t - SC('decided').say0) / .8, 90) });
    });
    stamp('DECIDIDO!', (u - .4) / .3, 540, 380, '#2b9348', -.1, 110);
    return;
  }

  if (n === 'room') {
    const tp = wt('pegou', 'room'), te = wt('enfiou', 'room'), tc = wt('chupar', 'room');
    const k = ease((t - te + .3) / 1.0), cam = { cx: lerp(740, 810, k), zoom: lerp(2.6, 4.4, k), ay: 1350, sy: lerp(1330, 1400, k) };
    bedroomSet(t, cam, () => {
      const hold = t > tp, inM = t > te;
      pessoa('ney', 810, 1350, { face: 1, armR: inM ? A_SUCK : hold ? [1.2, 1.0] : [.3, .2],
        after: h => { if (inM) withLolli('suck', t)(h); else if (hold) lolli(h[1][0] + 10, h[1][1] - 70, 58, t * .5); else { lolli(1000, 1150, 22, 0); stroke([[1000, 1172], [1000, 1180]], 4, '#fff'); } if (hold && !inM) stroke([[h[1][0] + 10, h[1][1] - 12], h[1]], 10, '#fff'); } });
    });
    if (t > tc - .1) sparkles(620, 620, 10, (t - tc + .1) / .9, 200, '#ff7ab8');
    return;
  }

  if (n === 'flame') {
    const tch = wt('chama', 'flame'), tv = wt('voz', 'flame'), cam = { cx: 830, zoom: 4.4 + ease(u / 6) * .3, ay: 1350, sy: 1400 };
    let chest = null, ear = null;
    bedroomSet(t, cam, () => { pessoa('ney', 830, 1350, { face: 1, armR: A_SUCK, armL: [.6, .6], after: h => { withLolli('suck', t)(h); chest = [h.head[0], h.head[1] + 320]; ear = [h.head[0] - h.rx, h.head[1] + 30]; } }); }, ease((t - tch) / .6));
    // a chama e as ondas são desenhadas na tela (fora da câmera) usando as posições guardadas
    const toS = p => [540 + (p[0] - cam.cx) * cam.zoom, cam.sy + (p[1] - cam.ay) * cam.zoom];
    if (chest) { const c = toS([830 + (chest[0] - 830) * S, 1350 + (chest[1] - 1350) * S]); fireIn(c[0], c[1], 150, t, ease((t - tch) / .5)); }
    if (ear && t > tv - .2) { const e = toS([830 + (ear[0] - 830) * S, 1350 + (ear[1] - 1350) * S]); X.save(); X.translate(e[0], e[1]); X.scale(-1, 1); waves(0, 0, t, ease((t - tv + .2) / .4)); X.restore(); }
    return;
  }

  if (n === 'voice') {
    const tc = wt('campo', 'voice'), cam = { cx: 830, zoom: 4.0, ay: 1350, sy: 1420 };
    bedroomSet(t, cam, () => { pessoa('ney', 830, 1350, { face: 1, tilt: Math.sin(t * 2) * .06, armR: A_SUCK, armL: [.6, .6], after: withLolli('suck', t) }); }, .6);
    // névoa roxa em volta
    X.save(); X.globalCompositeOperation = 'lighter'; for (let i = 0; i < 6; i++) { const a = t * .8 + i; X.fillStyle = 'rgba(150,90,255,.10)'; X.beginPath(); X.arc(540 + Math.cos(a) * 320, 760 + Math.sin(a * 1.3) * 200, 220, 0, 7); X.fill(); } X.restore();
    waves(230, 760, t, 1); X.save(); X.translate(850, 760); X.scale(-1, 1); waves(0, 0, t + .3, 1); X.restore();
    if (t > tc - .2) bubble(540, 470, 620, 420, -60, 300, (t - tc + .2) / .35, () => {
      X.fillStyle = '#0b1030'; X.fillRect(-300, -200, 600, 400);
      for (let i = 0; i < 6; i++) { X.fillStyle = i % 2 ? '#2f7d3a' : '#37904a'; X.fillRect(-300 + i * 100, 40, 100, 160); }
      X.fillStyle = '#fff'; X.fillRect(-300, 40, 600, 6); stroke([[-240, 40], [-240, -60], [-60, -60], [-60, 40]], 9, '#fff');
      for (let i = 0; i < 4; i++) poly([[60 + i * 20, 40 - i * 34], [290, 40 - i * 34], [290, 6 - i * 34], [60 + i * 20, 6 - i * 34]], '#9aa1b5', 4);
      X.font = '900 120px Arial Black, Arial'; X.textAlign = 'center'; X.fillStyle = '#ffd60a'; X.fillText('?', 200, -80);
    });
    return;
  }

  if (n === 'window') {
    const ts = wt('sapato', 'window'), tj = wt('janela', 'window'), tc = wt('campo', 'window');
    if (t < tj - .3) { // calça o tênis no quarto
      bedroomSet(t, { cx: 800, zoom: 2.6, ay: 1350, sy: 1330 }, () => { pessoa('ney', 830, 1350, { face: 1, lean: t > ts - .3 && t < ts + .6 ? .5 : 0, armR: [.9, .3], armL: [.9, .3] }); });
      if (t > ts - .1) sparkles(540, 1400, 8, (t - ts + .1) / .7, 140, '#fff');
    } else { // pula a janela de casa e corre para o campo
      const k = clamp((t - tj + .3) / .9), fx = lerp(681, 760, k), fy = 1060 + (1330 - 1060) * k * k - Math.sin(k * Math.PI) * 40, run = t > tj + .6 ? (t - tj - .6) : 0;
      const x = fx + run * 260, cam = RUA(lerp(700, Math.max(700, x), clamp(run)), 2.6, 1380, { night: 1 });
      rua2d(t, cam, () => { pessoa('ney', x, Math.min(1330, fy), { face: 1, walk: run > 0 ? 1.6 : 0, phase: t * 12, armL: k < 1 ? [2.6, .3] : [.9, .4], armR: k < 1 ? [2.6, .3] : [.9, .4] }); });
      if (t > tc - .2) card(['RUMO AO CAMPO'], (t - tc + .2) / .35, 330, { size: 64, bg: '#2f7d3a', fg: '#fff' });
    }
    return;
  }

  if (n === 'field') {
    const th = wt('homem', 'field'), tb = wt('boca', 'field'), tp = wt('pirulito', 'field');
    const k1 = ease((t - th + .3) / 1.4), k2 = ease((t - tb + .2) / .9);
    const cam = { cx: lerp(500, 1380, k1), zoom: lerp(1.6, 1.6, k1) + k2 * 3.2, ay: lerp(1350, ARQ.top - 90, k2), sy: lerp(1450, 1100, k2) };
    fieldSet(t, cam, () => {
      pessoa('ney', 420 + Math.min(u, 1.6) * 60, 1350, { face: 1, walk: u < 1.6 ? 1 : 0, phase: t * 8 });
      pessoa('sombra', 1380, ARQ.top, { face: -1, armL: [.2, .1], armR: [.2, .1], after: h => { poly([[h.mouth[0] - 18, h.mouth[1] - 4], [h.mouth[0] - 70, h.mouth[1] + 4], [h.mouth[0] - 70, h.mouth[1] + 22], [h.mouth[0] - 18, h.mouth[1] + 16]], '#07070d', 0);
        for (const ex of [-40, 40]) { X.fillStyle = 'rgba(255,255,255,.85)'; X.beginPath(); X.ellipse(h.head[0] + ex, h.head[1] - 10, 16, 8, 0, 0, 7); X.fill(); } } });
    }, k2 * .6);
    if (t > th - .1 && k2 < .3) card(['?'], (t - th + .1) / .3, 330, { size: 120, bg: '#1b2a63', fg: '#ffd60a' });
    if (t > tp - .2) { X.save(); X.translate(540, 420); lolli(0, 0, 110, t); stroke([[0, 110], [0, 260]], 18, '#fff'); X.restore(); bigX(540, 470, 190, (t - tp) / .4); }
    return;
  }

  if (n === 'walk') {
    const k = ease(u / 2.6), mx = lerp(1380, 900, k), my = lerp(ARQ.top, 1350, clamp(k * 1.4)), cz = closeOn('ney'), cam = { cx: lerp(lerp(1100, 800, k), 700, cz), zoom: lerp(1.9, 2.5, cz), ay: 1350, sy: 1480 };
    fieldSet(t, cam, () => {
      pessoa('ney', 516, 1350, { face: 1, armL: [.6, .3], armR: [.6, .3], after: h => sweat(h.head[0] + 70, h.head[1] - 60, t) });
      pessoa('sombra', mx, my, { face: -1, walk: 1, phase: t * 5, scale: S * 1.15, after: h => { for (const ex of [-40, 40]) { X.fillStyle = 'rgba(255,255,255,.85)'; X.beginPath(); X.ellipse(h.head[0] + ex, h.head[1] - 10, 16, 8, 0, 0, 7); X.fill(); } } });
    }, .5);
    return;
  }

  if (n === 'face') {
    const tv = wt('viu', 'face'), tq = wt('quem', 'face'), k = ease(u / 2.5), kz = ease((t - tq) / 1.6);
    const cam = { cx: lerp(640, 610, k), zoom: lerp(2.4, 3.4, k) + kz * 2, ay: 1350, sy: 1420 + kz * 300 };
    fieldSet(t, cam, () => {
      pessoa('ney', 560, 1350, { face: 1, tilt: t > tv ? Math.sin(t * 40) * .02 : 0, jump: t > tv && t < tv + .4 ? -20 : 0, armL: t > tv ? [2.5, .6] : [.6, .3], armR: t > tv ? [2.5, .6] : [.6, .3],
        after: h => { if (t > tv) { sweat(h.head[0] + 80, h.head[1] - 70, t); X.save(); X.font = '900 150px Arial Black, Arial'; X.textAlign = 'center'; X.fillStyle = '#ffd60a'; X.lineWidth = 14; X.strokeStyle = INK; const s = spring((t - tv) / .4); X.translate(h.head[0] + 130, h.head[1] - 260); X.scale(s, s); X.strokeText('!', 0, 0); X.fillText('!', 0, 0); X.restore(); } } });
      // o homem, de costas para nós, na frente (silhueta)
      pessoa('sombra', 700, 1380, { face: -1, scale: S * 1.45, armL: [.2, .1], armR: [.2, .1] });
    }, .7 + kz * .3);
    if (kz > 0) { X.fillStyle = `rgba(0,0,0,${kz})`; X.fillRect(0, 0, W, H); }
    return;
  }

  if (n === 'part2') {
    X.fillStyle = '#100c1e'; X.fillRect(0, 0, W, H);
    for (let i = 0; i < 40; i++) starAt(rnd(i) * W, rnd(i + 9) * H, 6 + rnd(i + 3) * 8, `rgba(255,214,10,${.3 + .5 * rnd(i + 5)})`);
    card(['CONTINUA…'], u / .4, 760, { size: 90 });
    card(['PARTE 2'], (u - .4) / .4, 960, { size: 150, bg: '#ff7ab8', rot: .03 });
    return;
  }

  if (n === 'cta' || n === 'cta_ig') { // chamada para a comunidade de promos
    X.fillStyle = '#0d1b2a'; X.fillRect(0, 0, W, H);
    for (let i = 0; i < 40; i++) starAt(rnd(i) * W, rnd(i + 9) * H, 6 + rnd(i + 3) * 8, `rgba(255,255,255,${.15 + .3 * rnd(i + 5)})`);
    for (let i = 0; i < 14; i++) { const y = ((t * 60 + rnd(i) * H) % (H + 100)) - 50; starAt(rnd(i + 20) * W, y, 8, 'rgba(255,214,10,.5)'); }
    const ki = spring(u / .45), bob = Math.sin(t * 3) * 14;
    if (ki > 0) { X.save(); X.translate(330, 430 + bob); X.scale(ki * .8, ki * .8); // Telegram
      X.beginPath(); X.arc(0, 0, 170, 0, 7); X.fillStyle = '#2aabee'; X.fill(); X.lineWidth = 14; X.strokeStyle = INK; X.stroke();
      X.rotate(-.18); poly([[-95, 5], [100, -75], [55, 95], [15, 40]], '#fff', 9); poly([[15, 40], [100, -75], [-5, 85]], '#cfe9f7', 7); X.restore(); }
    const kw = spring((u - .15) / .45);
    if (kw > 0) { X.save(); X.translate(750, 430 - bob); X.scale(kw * .8, kw * .8); // WhatsApp
      X.beginPath(); X.arc(0, 0, 170, 0, 7); X.fillStyle = '#25d366'; X.fill(); X.lineWidth = 14; X.strokeStyle = INK; X.stroke();
      X.beginPath(); X.arc(0, -8, 95, 0, 7); X.moveTo(-60, 60); X.lineTo(-95, 100); X.lineTo(-20, 80); X.fillStyle = '#fff'; X.fill(); X.lineWidth = 9; X.stroke();
      X.save(); X.translate(0, -8); X.rotate(.6); X.fillStyle = '#25d366'; X.beginPath(); X.roundRect(-22, -48, 44, 96, 16); X.fill(); X.restore(); X.restore(); }
    card(['PROMOS RESENHUDAS', 'DE NATAL'], (u - .3) / .4, 760, { size: 66, cols: ['#d62828', '#2b9348'] });
    card(['COMUNIDADE NO TELEGRAM', 'E NO WHATSAPP'], (u - .45) / .4, 960, { size: 56, cols: ['#1b8ad3', '#128c4a'] });
    if (n === 'cta') card(['LINK NA BIO DO PERFIL'], (t - wt('link', n) + .2) / .4, 1160, { size: 74, bg: '#ffd60a', rot: .03 });
    else { card(['COMENTA "EU QUERO"'], (t - wt('comenta', n) + .2) / .4, 1140, { size: 74, bg: '#ff4d8d', fg: '#fff', rot: -.04 });
      card(['TE ENVIO O LINK NA DM'], (t - wt('link', n) + .2) / .4, 1300, { size: 64, bg: '#ffd60a', rot: .03 }); }
    return;
  }
}
