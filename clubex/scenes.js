// Natal no Clubex — parte 1: direção de todas as cenas (2D chapado, personagens na escala do cenário).
// Usa X, W, H, INK, jt, rnd, ease, lerp, poly, stroke, path (index.html), rua2d/nightSky/LIGHTS (rua2d.js), boneco/head (bonecos.js).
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

// ---------- elenco ----------
const OUT = {
  ciclope: { shirt: '#e85d3a', pants: '#2b3a67' }, paulo: { shirt: '#2a9d8f', pants: '#3a3a44' }, omar: { shirt: '#f4a261', pants: '#2b3a67' },
  servo: { shirt: '#1e2a5c', pants: '#1e2a5c', belt: '#ffd60a' }, davy2: { shirt: '#3b3b3b', pants: '#222' }, davy3: { shirt: '#c1121f', pants: '#222' },
};
const FOLK = [['p1', '#f1c27d', '#3b2a20', {}, '#4361ee'], ['p2', '#c68642', '#1b1b1b', { beard: 1 }, '#2a9d8f'], ['p3', '#ffdbac', '#e0a526', { long: 1 }, '#e76f51'],
  ['p4', '#8d5524', '#111', {}, '#9b5de5'], ['p5', '#e0ac69', '#5a3b22', { long: 1 }, '#f15bb5'], ['p6', '#ffe0bd', '#7a4a2a', {}, '#06a77d']];
async function loadCast() {
  await loadFace('davy', 'DAVY JONES'); await loadFace('ciclope', 'CICLOPE'); await loadFace('paulo', 'PAULINHO|LOUCO');
  await loadFace('omar', 'OMARZINHO'); await loadFace('davy2', 'OUTRO|DAVY JONES'); await loadFace('davy3', 'OUTRO|DAVY JONES');
  for (const [id, sk, hr, o] of FOLK) drawnHead(id, sk, hr, o);
  drawnHead('s1', '#e9c9a8', '#222', { angry: 1 }); drawnHead('s2', '#b07a4f', '#222', { angry: 1, beard: 1 });
}
const S = CHAR_S;
function folk(i, x, g, o = {}) { const f = FOLK[i % FOLK.length]; return boneco(f[0], x, g, Object.assign({ scale: S, outfit: { shirt: f[4], pants: '#2b2d42' }, hat: 'santa' }, o)); }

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

// ---------- prédio do Clubex ----------
function clubexBld(x0, t, party = 1) {
  const g = 1350, w = 820, h = 470;
  poly([[x0, g], [x0 + w, g], [x0 + w, g - h], [x0, g - h]], '#6a3fa0', 8);
  poly([[x0 - 20, g - h], [x0 + w + 20, g - h], [x0 + w + 20, g - h - 30], [x0 - 20, g - h - 30]], '#40246a', 7);
  // letreiro neon
  const sx = x0 + w / 2, sy = g - h - 120, pulse = .7 + .3 * Math.sin(t * 8);
  poly([[sx - 270, sy - 70], [sx + 270, sy - 70], [sx + 270, sy + 70], [sx - 270, sy + 70]], '#1b1035', 8);
  stroke([[sx - 200, sy + 70], [sx - 200, g - h - 30]], 10); stroke([[sx + 200, sy + 70], [sx + 200, g - h - 30]], 10);
  X.save(); X.font = '900 110px Arial Black, Arial'; X.textAlign = 'center'; X.textBaseline = 'middle';
  X.shadowColor = `rgba(255,70,200,${pulse})`; X.shadowBlur = 40 * party; X.fillStyle = '#ff7ad9'; X.fillText('CLUBEX', sx + jt(1), sy + 6 + jt(2));
  X.shadowBlur = 0; X.lineWidth = 4; X.strokeStyle = '#fff'; X.strokeText('CLUBEX', sx + jt(1), sy + 6 + jt(2)); X.restore();
  // janelões com a festa
  for (const wx of [x0 + 50, x0 + w - 300]) {
    const col = ['#ff4fd8', '#4cc9f0', '#ffd60a', '#7bff6b'][Math.floor(t * 4 + wx) % 4];
    poly([[wx, g - 130], [wx + 250, g - 130], [wx + 250, g - 340], [wx, g - 340]], party ? col : '#2a2440', 7);
    if (party) for (let i = 0; i < 5; i++) { const px = wx + 30 + i * 48, py = g - 150 - Math.abs(Math.sin(t * 7 + i * 1.7)) * 26;
      X.fillStyle = 'rgba(30,15,50,.85)'; X.beginPath(); X.arc(px, py - 95, 20, 0, 7); X.fill(); X.fillRect(px - 12, py - 78, 24, 60);
      X.lineWidth = 9; X.strokeStyle = 'rgba(30,15,50,.85)'; X.lineCap = 'round'; const a = Math.sin(t * 9 + i) * .6;
      X.beginPath(); X.moveTo(px - 10, py - 70); X.lineTo(px - 34, py - 110 + a * 20); X.moveTo(px + 10, py - 70); X.lineTo(px + 34, py - 110 - a * 20); X.stroke(); }
    stroke([[wx + 125, g - 130], [wx + 125, g - 340]], 5);
  }
  // portas (maiores que as pessoas)
  poly([[sx - 100, g], [sx + 100, g], [sx + 100, g - 210], [sx - 100, g - 210]], '#2b1a45', 7);
  stroke([[sx, g], [sx, g - 210]], 5);
  if (party) { X.save(); X.globalCompositeOperation = 'lighter'; X.fillStyle = 'rgba(255,120,220,.25)'; X.fillRect(sx - 96, g - 206, 192, 206); X.restore(); }
  // pisca-pisca
  for (let i = 0; i <= 26; i++) { const px = x0 + i * w / 26, py = g - h + 18 + Math.sin(i / 26 * Math.PI * 6) ** 2 * 16;
    X.fillStyle = ['#ff3b3b', '#ffd60a', '#3bd16f', '#4cc9f0'][(i + Math.floor(t * 4)) % 4]; X.beginPath(); X.arc(px, py, 9, 0, 7); X.fill(); }
}
function xmasTree(x, g, s, t) {
  for (let i = 0; i < 3; i++) { const y0 = g - 60 * s - i * 110 * s, wv = (260 - i * 70) * s; poly([[x - wv / 2, y0], [x + wv / 2, y0], [x, y0 - 170 * s]], '#1f9e4a', 7); }
  poly([[x - 18 * s, g], [x + 18 * s, g], [x + 18 * s, g - 60 * s], [x - 18 * s, g - 60 * s]], '#8a5a2b', 6);
  starAt(x, g - 60 * s - 2 * 110 * s - 170 * s, 30 * s, '#ffd60a');
  for (let i = 0; i < 10; i++) { X.fillStyle = ['#ff3b3b', '#ffd60a', '#4cc9f0'][(i + Math.floor(t * 3)) % 3]; X.beginPath(); X.arc(x + (rnd(i) - .5) * (200 - i * 15) * s, g - 80 * s - i * 32 * s, 8 * s + 2, 0, 7); X.fill(); }
}
function clubexSet(t, cam, people) {
  nightSky(t, cam.cx * .3);
  withCam(cam, () => {
    // casario escuro atrás
    for (let i = 0; i < 14; i++) { const x = -600 + i * 190, h = 180 + rnd(i) * 160; poly([[x, 1350], [x + 170, 1350], [x + 170, 1350 - h], [x, 1350 - h]], '#232b5c', 5);
      for (let j = 0; j < 3; j++) if (rnd(i * 3 + j) > .4) { X.fillStyle = '#ffd98a'; X.fillRect(x + 30 + j * 45, 1350 - h + 40, 26, 30); } }
    X.fillStyle = '#2f5a3a'; X.fillRect(-2000, 1290, 5000, 60);
    clubexBld(180, t); xmasTree(1150, 1350, 1.1, t);
    X.fillStyle = '#9a93a8'; X.fillRect(-2000, 1350, 5000, 40); X.fillStyle = '#3f4257'; X.fillRect(-2000, 1390, 5000, 1400);
    if (people) people();
  });
  // notinhas de música
  for (let i = 0; i < 6; i++) { const k = (t * .5 + i / 6) % 1; X.save(); X.globalAlpha = Math.sin(k * Math.PI); X.translate(300 + i * 110 + Math.sin(t * 2 + i) * 30, 1050 - k * 500); X.font = '900 70px Arial'; X.fillStyle = ['#ff7ad9', '#4cc9f0', '#ffd60a'][i % 3]; X.fillText(i % 2 ? '♪' : '♫', 0, 0); X.restore(); }
}

// ---------- carros ----------
// x = centro, g = chão, F = 1 virado p/ direita. riders: [{id, at:'front'|'back', talk, outfit, duck}]
function car2d(x, g, col, o = {}) {
  const F = o.face || 1, bump = o.bump || 0, y = g - bump;
  X.save(); X.translate(x, y); if (o.rot) X.rotate(o.rot); X.translate(-x, -y);
  const P = (dx, dy) => [x + dx * F, y + dy];
  for (const r of o.riders || []) { const dx = r.at === 'back' ? -95 : 35; boneco(r.id, x + dx * F, y - 48 + (r.duck || 0), { scale: S, sit: 'chair', outfit: r.outfit, talk: r.talk || 0, tt: o.tt || 0, face: F, tilt: r.tilt || 0, armL: [.3, .3], armR: r.arm || [.3, .3] }); }
  if (o.light) { X.save(); X.globalCompositeOperation = 'lighter'; const lx = x + 236 * F, g2 = X.createLinearGradient(lx, 0, lx + 700 * F, 0); g2.addColorStop(0, 'rgba(255,240,170,.55)'); g2.addColorStop(1, 'rgba(255,240,170,0)');
    X.fillStyle = g2; X.beginPath(); X.moveTo(lx, y - 85); X.lineTo(lx + 700 * F, y - 170); X.lineTo(lx + 700 * F, y + 20); X.closePath(); X.fill(); X.restore(); }
  const body = [P(-238, -30), P(238, -30), P(242, -92), P(150, -112), P(95, -116), P(48, -205), P(-160, -205), P(-210, -118), P(-240, -108)];
  const w1 = [P(-150, -122), P(-40, -122), P(-40, -194), P(-142, -194)], w2 = [P(-25, -122), P(82, -122), P(40, -194), P(-25, -194)];
  X.save(); X.lineJoin = 'round';
  path(body, true); X.lineWidth = 26; X.strokeStyle = '#fff'; X.stroke();
  X.beginPath(); for (const pp of [body, w1, w2]) { pp.forEach(([a, b], i) => i ? X.lineTo(a, b) : X.moveTo(a, b)); X.closePath(); }
  X.fillStyle = col; X.fill('evenodd'); X.lineWidth = 9; X.strokeStyle = INK; X.stroke();
  for (const ww of [w1, w2]) { path(ww, true); X.fillStyle = 'rgba(170,220,255,.18)'; X.fill(); }
  X.restore();
  stroke([P(-30, -110), P(-30, -40)], 5); // porta
  poly([P(226, -86), P(242, -86), P(242, -66), P(222, -66)], '#fff6b0', 4); poly([P(-238, -96), P(-226, -96), P(-226, -76), P(-238, -76)], '#e63946', 4);
  for (const dx of [-150, 150]) { const [cx, cy] = P(dx, -34); X.beginPath(); X.arc(cx, cy, 46, 0, 7); X.fillStyle = '#1d1a26'; X.fill(); X.lineWidth = 7; X.strokeStyle = '#fff'; X.stroke();
    X.fillStyle = '#bfc4cc'; X.beginPath(); X.arc(cx, cy, 20, 0, 7); X.fill(); const a = o.wheel || 0; stroke([[cx + Math.cos(a) * 18, cy + Math.sin(a) * 18], [cx - Math.cos(a) * 18, cy - Math.sin(a) * 18]], 5); }
  X.restore();
}
function truck2d(x, g, o = {}) {
  const F = o.face || -1, y = g;
  const P = (dx, dy) => [x + dx * F, y + dy];
  boneco('omar', x + 205 * F, y - 60, { scale: S, sit: 'chair', outfit: OUT.omar, talk: o.talk || 0, tt: o.tt || 0, face: F, armR: o.arm || [.3, .3] });
  const cab = [P(130, -30), P(300, -30), P(300, -120), P(270, -240), P(130, -240)], win = [P(150, -140), P(265, -140), P(250, -225), P(150, -225)];
  X.save(); path(cab, true); X.lineWidth = 26; X.strokeStyle = '#fff'; X.stroke();
  X.beginPath(); for (const pp of [cab, win]) { pp.forEach(([a, b], i) => i ? X.lineTo(a, b) : X.moveTo(a, b)); X.closePath(); } X.fillStyle = '#e9c46a'; X.fill('evenodd'); X.lineWidth = 9; X.strokeStyle = INK; X.stroke(); X.restore();
  poly([P(-330, -30), P(125, -30), P(125, -300), P(-330, -300)], '#f4f1de', 9);
  X.save(); X.font = '900 56px Arial Black, Arial'; X.textAlign = 'center'; X.fillStyle = '#e76f51'; X.fillText('MUDANÇAS', x - 100 * F, y - 160); X.font = '900 34px Arial Black, Arial'; X.fillStyle = INK; X.fillText('DO OMARZINHO', x - 100 * F, y - 110); X.restore();
  for (const dx of [-230, -110, 220]) { const [cx, cy] = P(dx, -36); X.beginPath(); X.arc(cx, cy, 48, 0, 7); X.fillStyle = '#1d1a26'; X.fill(); X.lineWidth = 7; X.strokeStyle = '#fff'; X.stroke(); X.fillStyle = '#bfc4cc'; X.beginPath(); X.arc(cx, cy, 20, 0, 7); X.fill(); }
}
// estrada à noite (vista de lado), D = quanto a câmera já andou
function roadSet(t, cam, D, actors) {
  nightSky(t, D * .1);
  X.save(); X.translate(-((D * .15) % 380), 0);
  for (let i = -1; i < 6; i++) { const x = i * 380, h = 260 + rnd(i + Math.floor(D * .15 / 380)) * 300;
    poly([[x, 1150], [x + 300, 1150], [x + 300, 1150 - h], [x, 1150 - h]], '#262f66', 5);
    for (let j = 0; j < 8; j++) if (rnd(j + i * 9 + Math.floor(D * .15 / 380) * 31) > .45) { X.fillStyle = '#ffd98a'; X.fillRect(x + 40 + (j % 3) * 80, 1150 - h + 40 + Math.floor(j / 3) * 70, 34, 40); } }
  X.restore();
  withCam(cam, () => {
    const L = cam.cx - 540 / cam.zoom - 200, R = cam.cx + 540 / cam.zoom + 200;
    X.fillStyle = '#28432f'; X.fillRect(L, 1150, R - L, 200);
    for (let k = Math.floor(L / 520); k * 520 < R; k++) { const x = k * 520 + 100; stroke([[x, 1330], [x, 900]], 14, '#8c8fa0'); stroke([[x, 905], [x + 70, 905]], 10, '#8c8fa0');
      X.save(); X.globalCompositeOperation = 'lighter'; const gl = X.createRadialGradient(x + 70, 915, 5, x + 70, 915, 160); gl.addColorStop(0, 'rgba(255,220,140,.6)'); gl.addColorStop(1, 'rgba(255,220,140,0)'); X.fillStyle = gl; X.fillRect(x - 100, 750, 340, 340); X.restore(); }
    for (let k = Math.floor(L / 260); k * 260 < R; k++) { const x = k * 260 + 40; X.fillStyle = '#1c3324'; X.beginPath(); X.arc(x, 1290, 70 + rnd(k) * 30, Math.PI, 0); X.fill(); }
    X.fillStyle = '#9a93a8'; X.fillRect(L, 1330, R - L, 30); X.fillStyle = '#3f4257'; X.fillRect(L, 1360, R - L, 1500);
    for (let k = Math.floor(L / 200); k * 200 < R; k++) { X.fillStyle = '#f4f1ea'; X.fillRect(k * 200, 1640, 110, 14); }
    if (actors) actors();
  });
}
function tracer(x0, y0, x1, y1, k) { if (k <= 0 || k >= 1) return; const a = lerp(x0, x1, k), b = lerp(y0, y1, k), c = lerp(x0, x1, Math.max(0, k - .25)), d = lerp(y0, y1, Math.max(0, k - .25));
  X.save(); X.globalCompositeOperation = 'lighter'; X.lineCap = 'round'; X.lineWidth = 9; X.strokeStyle = 'rgba(255,230,120,.95)'; X.beginPath(); X.moveTo(c, d); X.lineTo(a, b); X.stroke(); X.restore(); }
function flash(x, y, k, r = 50) { if (k <= 0 || k >= 1) return; X.save(); X.globalCompositeOperation = 'lighter'; X.fillStyle = `rgba(255,220,90,${1 - k})`; X.beginPath(); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, rr = i % 2 ? r * .4 : r * (1 + k); X.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } X.fill(); X.restore(); }
function puff(x, y, k, r = 60, col = 'rgba(210,210,220,') { if (k <= 0 || k >= 1) return; for (let i = 0; i < 5; i++) { X.fillStyle = col + (.8 * (1 - k)) + ')'; X.beginPath(); X.arc(x + (rnd(i) - .5) * r * 2 * (1 + k), y - k * r - rnd(i + 3) * r, r * (.5 + k), 0, 7); X.fill(); } }

// ---------- lago atrás da casa ----------
function lakeSet(t, cam, actors) {
  nightSky(t, cam.cx * .2);
  withCam(cam, () => {
    poly([[-800, 1180], [-300, 1080], [200, 1130], [800, 1050], [1500, 1120], [2400, 1060], [2400, 1240], [-800, 1240]], '#1f3a52', 6);
    X.fillStyle = '#2f5d3c'; X.fillRect(-1200, 1230, 4000, 1600);
    // lago (à direita)
    poly([[640, 1350], [2600, 1350], [2600, 1240], [700, 1240]], '#25457a', 6);
    for (let i = 0; i < 9; i++) { const y = 1255 + i * 11, w = 60 + i * 14; X.fillStyle = `rgba(255,246,200,${.7 - i * .06})`; X.fillRect(1250 - w / 2 + Math.sin(t * 2 + i) * 10, y, w, 4); }
    poly([[640, 1350], [2600, 1350], [2600, 1700], [520, 1700]], '#1c3866', 0);
    X.fillStyle = '#3a6b45'; X.fillRect(-1200, 1350, 1760, 600);
    // fundos da casa
    poly([[-700, 1350], [380, 1350], [380, 950], [-700, 950]], '#f5f1e6', 8);
    poly([[-730, 950], [410, 950], [410, 915], [-730, 915]], '#c0703f', 7);
    poly([[60, 1350], [150, 1350], [150, 1170], [60, 1170]], '#6b4b3a', 6);
    poly([[200, 1110], [320, 1110], [320, 1020], [200, 1020]], '#2b3550', 6);
    // capim
    for (let i = 0; i < 40; i++) { const x = -600 + i * 60 + rnd(i) * 30; stroke([[x, 1352], [x + 8 + Math.sin(t * 2 + i) * 4, 1325]], 5, '#244a30'); }
    if (actors) actors();
  });
  for (let i = 0; i < 14; i++) { const x = (rnd(i) * 1200 + t * 25 * (rnd(i + 2) - .5) * 4) % 1100, y = 900 + rnd(i + 7) * 500 + Math.sin(t * 2 + i) * 30, a = .5 + .5 * Math.sin(t * 4 + i * 2);
    X.save(); X.globalCompositeOperation = 'lighter'; X.fillStyle = `rgba(220,255,120,${a})`; X.beginPath(); X.arc(x, y, 7, 0, 7); X.fill(); X.restore(); }
}
// ---------- esconderijo (garagem) ----------
function garageSet(t, cam, actors) {
  X.fillStyle = '#1a1420'; X.fillRect(0, 0, W, H);
  withCam(cam, () => {
    poly([[-900, 1350], [1900, 1350], [1900, 650], [-900, 650]], '#7a3b2e', 8);
    for (let r = 0; r < 18; r++) for (let c = -12; c < 30; c++) { const x = c * 90 + (r % 2) * 45, y = 650 + r * 39; X.lineWidth = 3; X.strokeStyle = 'rgba(30,10,10,.5)'; X.strokeRect(x, y, 90, 39); }
    poly([[-300, 1350], [100, 1350], [100, 1000], [-300, 1000]], '#565a6e', 7); for (let i = 1; i < 6; i++) stroke([[-300, 1000 + i * 58], [100, 1000 + i * 58]], 4);
    poly([[1100, 1100], [1450, 1100], [1450, 1080], [1100, 1080]], '#8a5a2b', 5);
    for (const x of [1160, 1260, 1360]) { X.beginPath(); X.arc(x, 1040, 38, 0, 7); X.fillStyle = '#1d1a26'; X.fill(); X.lineWidth = 6; X.strokeStyle = '#555'; X.stroke(); }
    X.fillStyle = '#4b4d5c'; X.fillRect(-900, 1350, 2800, 1400);
    if (actors) actors();
    const sw = Math.sin(t * 1.6) * .08, lx = 720 + Math.sin(sw) * 300, ly = 600 + Math.cos(sw) * 300;
    stroke([[720, 300], [lx, ly]], 5);
    X.save(); X.globalCompositeOperation = 'lighter'; X.fillStyle = 'rgba(255,215,130,.22)'; X.beginPath(); X.moveTo(lx - 30, ly); X.lineTo(lx - 480, 1400); X.lineTo(lx + 480, 1400); X.lineTo(lx + 30, ly); X.fill(); X.restore();
    poly([[lx - 50, ly + 30], [lx + 50, ly + 30], [lx + 25, ly - 10], [lx - 25, ly - 10]], '#2d2d2d', 5);
    X.fillStyle = '#fff2b0'; X.beginPath(); X.arc(lx, ly + 34, 16, 0, 7); X.fill();
  });
  const v = X.createRadialGradient(540, 900, 300, 540, 900, 1200); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.6)'); X.fillStyle = v; X.fillRect(0, 0, W, H);
}
// relógio da meia-noite
function clockShot(t, k, bong) {
  nightSky(t);
  for (let i = 0; i < 10; i++) { const x = i * 120 - 20, h = 200 + rnd(i) * 250; poly([[x, 1920], [x + 110, 1920], [x + 110, 1920 - h], [x, 1920 - h]], '#1c2350', 4); }
  const cx = 540, cy = 860, r = 380, sh = bong > 0 && bong < .6 ? Math.sin(bong * 60) * 12 * (1 - bong / .6) : 0;
  X.save(); X.translate(cx + sh, cy);
  X.beginPath(); X.arc(0, 0, r + 40, 0, 7); X.fillStyle = '#8a5a2b'; X.fill(); X.lineWidth = 12; X.strokeStyle = INK; X.stroke();
  X.beginPath(); X.arc(0, 0, r, 0, 7); X.fillStyle = '#fff8e1'; X.fill(); X.lineWidth = 10; X.stroke();
  X.font = '900 64px Arial Black, Arial'; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillStyle = INK;
  for (let i = 1; i <= 12; i++) { const a = i * Math.PI / 6 - Math.PI / 2; X.fillText(i, Math.cos(a) * (r - 70), Math.sin(a) * (r - 70)); }
  const min = lerp(59.2, 60, k), hr = 11 + min / 60;
  const hand = (ang, len, wdt, col) => { X.save(); X.rotate(ang); stroke([[0, 20], [0, -len]], wdt, col); X.restore(); };
  hand(hr / 12 * 6.283, r * .5, 22); hand(min / 60 * 6.283, r * .78, 14);
  const sec = k < 1 ? Math.floor(lerp(48, 60, k)) : 60; hand(sec / 60 * 6.283, r * .85, 5, '#d62828');
  X.beginPath(); X.arc(0, 0, 20, 0, 7); X.fillStyle = INK; X.fill();
  X.restore();
  const d = bong > 0 ? '25' : '24';
  X.save(); X.translate(540, 1370); X.rotate(.03); poly([[-170, -80], [170, -80], [170, 80], [-170, 80]], '#fff', 10);
  X.fillStyle = '#d62828'; X.fillRect(-165, -75, 330, 50); X.font = '900 36px Arial Black, Arial'; X.fillStyle = '#fff'; X.textAlign = 'center'; X.fillText('DEZEMBRO', 0, -38);
  X.font = '900 90px Arial Black, Arial'; X.fillStyle = INK; X.fillText(d, 0, 50); X.restore();
  if (bong > 0 && bong < .5) { X.fillStyle = `rgba(255,255,255,${.6 * (1 - bong / .5)})`; X.fillRect(0, 0, W, H); }
  if (bong > 0) for (let i = 0; i < 3; i++) { const k2 = (bong * 1.2 - i * .25); if (k2 > 0 && k2 < 1) { X.beginPath(); X.arc(540, 860, 420 + k2 * 400, 0, 7); X.lineWidth = 14 * (1 - k2); X.strokeStyle = `rgba(255,214,10,${1 - k2})`; X.stroke(); } }
}
// tabuleiro de xadrez (peão = Mago Jones, rei = ?)
function chess(k1, k2, t) {
  bubble(540, 470, 900, 560, -120, 380, k1, () => {
    for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) { X.fillStyle = (i + j) % 2 ? '#d9c3a0' : '#8a5a2b'; X.fillRect(-390 + i * 130, 120 + j * 70, 130, 70); }
    // peão com a cabeça do Mago
    X.save(); X.translate(-210, 140); poly([[-70, 0], [70, 0], [50, -40], [25, -60], [-25, -60], [-50, -40]], '#f5f1e6', 8); poly([[-25, -60], [25, -60], [12, -130], [-12, -130]], '#f5f1e6', 7);
    head('davy', 0, -120, 190, 0, 0); wizardHat(0, -120 - 190 * .62, 100, -.08, t); X.restore();
    X.save(); X.font = '900 44px Arial Black, Arial'; X.textAlign = 'center'; X.fillStyle = INK; X.fillText('PEÃO', -210, 230); X.restore();
    if (k2 > 0) { const s = spring(k2); X.save(); X.translate(190, 140); X.scale(s, s);
      poly([[-95, 0], [95, 0], [70, -50], [55, -230], [80, -300], [-80, -300], [-55, -230], [-70, -50]], '#1d1a26', 8);
      poly([[-80, -300], [-80, -360], [-40, -330], [0, -380], [40, -330], [80, -360], [80, -300]], '#ffd60a', 7);
      X.font = '900 130px Arial Black, Arial'; X.textAlign = 'center'; X.fillStyle = '#ffd60a'; X.fillText('?', 0, -110); X.restore();
      X.save(); X.globalAlpha = clamp(k2 * 3); X.font = '900 44px Arial Black, Arial'; X.textAlign = 'center'; X.fillStyle = INK; X.fillText('O VERDADEIRO REI', 190, 230); X.restore(); }
  });
}

// ---------- direção ----------
function direct(t) {
  const sc = TL.scenes.find(s => t >= s.t0 && t < s.t1) || TL.scenes[TL.scenes.length - 1], n = sc.scene, u = t - sc.t0;
  SHK = 0;
  if (n === 'open') { rua2d(t); return; }

  if (n === 'rule') {
    const tm = wt('mago', 'rule'), tp = wt('punição', 'rule'), k = ease(u / 4);
    const cd = closeOn('davy'), cam = blendCam({ cx: lerp(730, 715, k), zoom: lerp(2.6, 2.85, k), ay: 1350, sy: 1330 }, { cx: 705, zoom: 3.7, sy: 1500 }, cd);
    rua2d(0, cam, () => {
      if (t >= tm - .1) boneco('davy', 700, 1350, { scale: S * 1.25, outfit: 'mago', tt: t, face: 1, tilt: .03, wand: 1, armL: [.35, .3], armR: [2.0 + Math.sin(t * 4) * .2, .5], jump: -Math.max(0, 1 - (t - tm + .1) / .3) * 80 });
      // moradores ao lado: o Mago é maior que todo mundo (autoridade)
      folk(0, 545, 1350, { face: 1, tt: t, armL: [.2, .2], armR: [.2, .2], tilt: .05 }); folk(2, 880, 1350, { face: -1, tt: t, armL: [.2, .2], armR: [.2, .2], tilt: -.05 });
      sparkles(700, 1220, 14, (t - tm + .1) / .7, 160, '#fff');
      puff(700, 1330, (t - tm + .1) / .6, 60, 'rgba(160,190,255,');
    });
    if (cd < .3) card(['REGRA DE NATAL:', 'TODOS NO CLUBEX!'], (u - .2) / .5, 230, { cols: [INK, '#7b2cbf'] });
    if (cd < .3) stamp('PUNIÇÃO SECRETA', (t - tp) / .35, 540, 420, '#d62828', -.08, 70);
    return;
  }

  if (n === 'never') {
    const cam = { cx: lerp(920, 1180, ease(u / 2.6)), zoom: 2.4, ay: 1350, sy: 1330 };
    rua2d(0, cam, () => { for (let i = 0; i < 5; i++) { const x = 700 + i * 150 + u * 140; folk(i, x, 1350, { walk: 1, phase: t * 9 + i * 1.3, tt: t, armL: [.3 + Math.sin(t * 9 + i) * .2, .2], armR: [.3 - Math.sin(t * 9 + i) * .2, .2] }); } });
    return;
  }

  if (n === 'parents') {
    const cam = { cx: 1120, zoom: lerp(3.3, 3.8, ease(u / 6)), ay: 1350, sy: 1330 };
    rua2d(0, cam, () => {
      folk(1, 1060, 1350, { hat: null, talk: talk(t), tt: t, armR: [2.7, .1], armL: [.3, .2] });
      boneco('p5', 1190, 1350, { scale: S * .72, outfit: { shirt: '#ffb703', pants: '#219ebc' }, tt: t, tilt: Math.sin(t * 6) * .06, face: -1, armL: [.2, .2], armR: [.2, .2] });
    });
    bubble(540, 440, 640, 480, -60, 330, (u - .6) / .5, () => { X.save(); X.scale(.6, .6); X.translate(-410, -1150); clubexBld(0, t); xmasTree(1000, 1350, .7, t); X.restore(); });
    return;
  }

  if (n === 'years') {
    const k = clamp(u / (sc.t1 - sc.t0 - .3)), yr = Math.max(1, Math.round(ease(k) * 67));
    const nk = .5 - .5 * Math.cos(u * 14);
    rua2d(0, { cx: 950, zoom: 1.9, ay: 1350, sy: 1330, night: nk }, () => { for (let i = 0; i < 3; i++) folk(i + 2, 700 + ((u * 600 + i * 300) % 900), 1350, { walk: 1, phase: t * 14, tt: t, hat: null }); });
    card([`${yr} ${yr > 1 ? 'ANOS' : 'ANO'}`], 1, 330, { size: 110 });
    return;
  }

  if (n === 'ciclope') {
    const tf = wt('fim', 'ciclope'), arrive = ease((u - 1.2) / 1.4);
    // enquanto ele fala (áudio real), a câmera fecha no rosto dele
    const M = (TL.mouth || []).filter(m => m.who === 'ciclope' && m.t0 < sc.t1 && m.t0 >= sc.t0);
    let close = 0; for (const m of M) { const e = m.t0 + m.env.length / 30; close = Math.max(close, Math.min(ease((t - m.t0 + .15) / .35), 1 - ease((t - e - .25) / .4))); }
    const cam = { cx: lerp(1560, 1545, close), zoom: lerp(3.0, 3.5, ease(u / 5)) + close * 1.3, ay: 1350, sy: lerp(1330, 1420, close) };
    rua2d(0, cam, () => {
      // cartaz do Natal no Clubex na parede da casa dele
      const px = 1670, py = 1150; poly([[px - 55, py - 70], [px + 55, py - 70], [px + 55, py + 70], [px - 55, py + 70]], '#ffe8f6', 5);
      X.save(); X.font = '900 22px Arial Black, Arial'; X.textAlign = 'center'; X.fillStyle = '#7b2cbf'; X.fillText('NATAL', px, py - 30); X.fillText('NO', px, py); X.fillText('CLUBEX', px, py + 30); X.restore();
      if (t > tf) { const k = clamp((t - tf) / .25); X.lineCap = 'round'; X.lineWidth = 14; X.strokeStyle = '#d62828'; X.beginPath(); X.moveTo(px - 60, py - 75); X.lineTo(px - 60 + 120 * k, py - 75 + 150 * k); X.moveTo(px + 60, py - 75); X.lineTo(px + 60 - 120 * k, py - 75 + 150 * k); X.stroke(); }
      const walking = arrive < 1, x = lerp(1250, 1540, arrive);
      const fist = t > tf - .1, sp = speaking('ciclope'), g = sp ? Math.sin(t * 5) * .25 : 0;
      boneco('ciclope', x, 1350, { scale: S, outfit: OUT.ciclope, walk: walking ? 1 : 0, phase: t * 9, tt: t, face: 1, armL: fist ? [.4, 2.3] : [.3, .2], armR: fist ? [2.9 + Math.sin(t * 20) * .05, .1] : sp ? [1.7 + g, -.4] : walking ? [.3, .2] : [.5, 2.2], jump: fist ? -Math.max(0, Math.sin(clamp((t - tf) / .4) * Math.PI)) * 30 : 0 });
    });
    card(['67 ANOS DEPOIS…'], u < 2.2 ? (u - .1) / .4 : 1 - (u - 2.2) / .25, 300, { size: 80 });
    return;
  }

  if (n === 'says') {
    const cam = { cx: 1540, zoom: lerp(3.1, 3.4, ease(u / 5)), ay: 1350, sy: 1330 };
    const shrug = Math.sin(clamp((u - 1.4) / 1.4) * Math.PI);
    rua2d(0, cam, () => {
      boneco('ciclope', 1450, 1350, { scale: S, outfit: OUT.ciclope, talk: talk(t), tt: t, face: 1, armL: [1.2 + shrug * .6, -1.2 * shrug + .3], armR: [1.2 + shrug * .6, -1.2 * shrug + .3] });
      const gasp = clamp((u - .8) / .3);
      folk(2, 1625, 1350, { talk: gasp * .9, tt: 0, face: -1, armL: [2.4 * gasp + .3, .6 * gasp], armR: [2.4 * gasp + .3, .6 * gasp], tilt: -.05 });
      folk(3, 1745, 1350, { talk: gasp, tt: 0, face: -1, armL: [.3, .2], armR: [2.6 * gasp + .2, .4], tilt: .06 });
    });
    return;
  }

  if (n === 'midnight') {
    const tb = wt('bateu', 'midnight'), te = wt('estavam', 'midnight'), tme = wt('menos', 'midnight');
    if (t < te) { clockShot(t, clamp((t - sc.t0) / (tb - sc.t0)), t >= tb ? t - tb : 0); return; }
    if (t < tme) { clubexSet(t, { cx: 600, zoom: lerp(1.05, 1.2, ease((t - te) / 2)), ay: 1350, sy: 1330 }, () => { for (let i = 0; i < 3; i++) folk(i + 1, 260 + i * 70 + (t - te) * 60, 1350, { walk: 1, phase: t * 8 + i, tt: t, scale: S * 1.4 * .75 }); }); return; }
    const k = ease((t - tme) / 2);
    rua2d(0, { ...blendCam({ cx: 1540, zoom: lerp(2.6, 3.1, k), ay: 1350, sy: 1330 }, { cx: 1530, zoom: 4.2, sy: 1440 }, closeOn('ciclope')), night: 1 }, () => {
      boneco('ciclope', 1530, 1350, { scale: S, outfit: OUT.ciclope, tt: t, face: 1, armL: [.5, 2.2], armR: [.5, 2.2], tilt: -.04 });
    });
    return;
  }

  if (n === 'sirens') {
    const ts = wt('servos', 'sirens'), sx0 = (i) => 500 + (t - ts + .3) * 420 - i * 170, kz = ease((t - ts) / .8);
    const cx = lerp(lerp(1050, 1350, ease(u / 6.5)), sx0(1) + 40, kz);
    const red = .5 + .5 * Math.sin(t * 9);
    // Mago Jones falando pelo alto-falante: a câmera fecha na sirene do poste do meio
    const mk = closeOn('davy_sirene');
    const scam = blendCam({ cx, zoom: lerp(1.7, 2.7, kz), ay: 1350, sy: 1330 }, { cx: 1262, zoom: 2.2, sy: 2276 }, mk);
    rua2d(t, { ...scam, night: 1, world: () => {
      for (const px of [578, 1290, 2140]) { poly([[px - 70, 760], [px + 10, 740], [px + 10, 800], [px - 70, 790]], '#9aa0ad', 5); poly([[px + 10, 740], [px + 60, 715], [px + 60, 825], [px + 10, 800]], '#c5cad6', 5); }
    }, lights: () => { for (const px of [578, 1290, 2140]) { X.globalCompositeOperation = 'lighter'; const g = X.createRadialGradient(px + 60, 770, 10, px + 60, 770, 260); g.addColorStop(0, `rgba(255,40,40,${.9 * red})`); g.addColorStop(1, 'rgba(255,40,40,0)'); X.fillStyle = g; X.fillRect(px - 260, 500, 640, 540); X.globalCompositeOperation = 'source-over'; } } }, () => {
      if (t > ts - .3) {
        // primeiro as luzes das lanternas, depois os capangas (a luz não cobre o rosto de quem vem na frente)
        for (let i = 0; i < 4; i++) { const hx = sx0(i) + 52, hy = 1350 - 78; X.save(); X.globalCompositeOperation = 'lighter'; X.fillStyle = 'rgba(255,250,200,.22)'; X.beginPath(); X.moveTo(hx, hy); X.lineTo(hx + 420, hy - 70); X.lineTo(hx + 420, hy + 110); X.closePath(); X.fill(); X.restore(); }
        for (let i = 3; i >= 0; i--) boneco(i % 2 ? 'davy3' : 'davy2', sx0(i), 1350, { scale: S, outfit: OUT.servo, hat: 'servo', walk: 1.5, phase: t * 13 + i, tt: t, face: 1, armR: [1.6, -.2], armL: [.5 + Math.sin(t * 13 + i) * .4, .3] });
      }
    });
    X.save(); X.globalCompositeOperation = 'lighter'; X.fillStyle = `rgba(255,0,0,${.18 * red})`; X.fillRect(0, 0, W, H); X.restore();
    // ondas do som das sirenes
    for (let i = 0; i < 3; i++) { const k = (t * 1.5 + i / 3) % 1; X.beginPath(); X.arc(540, 400, 60 + k * 500, Math.PI * 1.15, Math.PI * 1.85); X.lineWidth = 10; X.strokeStyle = `rgba(255,80,80,${.5 * (1 - k)})`; X.stroke(); }
    if (mk > .02) {
      // rosto do Mago num balão ligado à sirene (é ele que está falando pelo alto-falante)
      const sp = [(1335 - scam.cx) * scam.zoom + 540, (770 - 1350) * scam.zoom + scam.sy], k = spring(mk), fx = 290, fy = 560;
      X.save(); X.globalAlpha = Math.min(1, mk * 1.5);
      for (let i = 0; i < 3; i++) { const q = (t * 2.2 + i / 3) % 1; X.beginPath(); X.arc(sp[0], sp[1], 40 + q * 220, -Math.PI * .95, -Math.PI * .55); X.lineWidth = 12; X.strokeStyle = `rgba(255,214,10,${.8 * (1 - q)})`; X.stroke(); }
      const ax = fx + 150 * k, ay2 = fy + 150 * k, bx = sp[0] - 70, by = sp[1] - 50;
      inkLine([[ax, ay2], [bx, by]], 16, '#ffd60a');
      X.save(); X.translate(bx, by); X.rotate(Math.atan2(by - ay2, bx - ax)); poly([[22, 0], [-40, -32], [-40, 32]], '#ffd60a', 7); X.restore();
      X.translate(fx, fy); X.scale(k, k);
      X.beginPath(); X.arc(0, 0, 210, 0, Math.PI * 2); X.fillStyle = '#fff'; X.fill(); X.lineWidth = 12; X.strokeStyle = INK; X.stroke();
      X.beginPath(); X.arc(0, 0, 190, 0, Math.PI * 2); X.fillStyle = '#2a3f9e'; X.fill();
      X.save(); X.beginPath(); X.arc(0, 0, 190, 0, Math.PI * 2); X.clip();
      head('davy', 0, 230, 420, sayAmp('davy_sirene'), Math.sin(t * 3) * .04); X.restore();
      X.restore();
    }
    return;
  }

  if (n === 'lake' || n === 'car' || n === 'inside') {
    const tc = n === 'lake' ? 1e9 : wt('homem', 'car'), ten = wt('chamou', 'car'), tin = SC('inside').t0, tPaulo = wt('Paulo', 'inside');
    const carIn = ease((t - tc) / 1.6), carOut = ease((t - (SC('inside').t1 - .9)) / .9);
    const carX = t < tc ? -900 : lerp(-700, 150, carIn) + carOut * 1600;
    const startle = t > tc + .4;
    // Ciclope: sentado olhando o lago → levanta assustado → corre para o carro
    const toCar = ease((t - tin - .1) / .9);
    const camK = n === 'lake' ? ease(u / 5) : 1;
    let cam = { cx: lerp(560, 450, camK) + (n === 'inside' ? carOut * 500 : 0), zoom: lerp(1.6, 1.8, camK), ay: 1350, sy: 1330 };
    if (n === 'lake') cam = blendCam(cam, { cx: 600, zoom: 3.6, sy: 1430 }, closeOn('ciclope'));
    if (n === 'inside' || n === 'car') cam = blendCam(cam, { cx: carX + 110, zoom: 3.6, sy: 1520 }, closeOn('paulo'));
    lakeSet(t, cam, () => {
      const calling = t > ten && t < SC('car').say1, riders = [{ id: 'paulo', at: 'front', outfit: OUT.paulo, arm: calling ? [1.9 + Math.sin(t * 9) * .35, .3] : [.3, .3] }];
      if (t > tin + 1) riders.push({ id: 'ciclope', at: 'back', outfit: OUT.ciclope });
      car2d(carX, 1350, '#2b6cb0', { riders, wheel: carX / 46, light: 1, tt: t, bump: Math.abs(Math.sin(t * 20)) * 3 * (carIn < 1 || carOut > 0 ? 1 : 0) });
      if (t < tin + 1) {
        const x = lerp(560, 300, toCar);
        if (!startle) boneco('ciclope', 560, 1350, { scale: S, outfit: OUT.ciclope, sit: 'ground', tt: t, face: 1, armL: [.6, .5], armR: [.6, .5], tilt: Math.sin(t) * .03 });
        else boneco('ciclope', x, 1350, { scale: S, outfit: OUT.ciclope, tt: t, face: -1, walk: toCar > 0 && toCar < 1 ? 1.3 : 0, phase: t * 12, jump: -Math.max(0, Math.sin(clamp((t - tc - .4) / .35) * Math.PI)) * 40, armL: [2.4, .3], armR: [2.4, .3] });
      }
      if (t > tPaulo - .1 && n === 'inside') { const k = spring((t - tPaulo + .1) / .4); X.save(); X.translate(carX + 35, 1100); X.scale(k, k); poly([[-80, -30], [80, -30], [80, 30], [-80, 30]], '#ffd60a', 6); X.font = '900 38px Arial Black, Arial'; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillStyle = INK; X.fillText('PAULO', 0, 3); X.restore(); }
      if (startle && t < tin) { X.save(); X.font = '900 70px Arial Black, Arial'; X.fillStyle = '#ffd60a'; X.lineWidth = 10; X.strokeStyle = INK; const a = clamp((t - tc - .4) / .2); X.globalAlpha = a; X.strokeText('!', 600, 1160); X.fillText('!', 600, 1160); X.restore(); }
    });
    if (n === 'lake') { const k = ease((u - 2.8) / 1.5); if (k > 0) { X.save(); X.globalAlpha = k * .8; X.globalCompositeOperation = 'lighter'; for (let i = 0; i < 8; i++) starAt(150 + i * 120, 980 + Math.sin(t * 2 + i) * 40, 14, '#fff6cf'); X.restore(); } }
    return;
  }

  if (n === 'explain') {
    const D = t * 900, carX = D + 300, tpe = wt('peão', 'explain'), tr = wt('rei', 'explain');
    roadSet(t, { cx: carX - 20, zoom: 2.0, ay: 1350, sy: 1330 }, D, () => {
      car2d(carX, 1350, '#2b6cb0', { riders: [{ id: 'paulo', at: 'front', outfit: OUT.paulo, talk: talk(t), arm: [1.4 + Math.sin(t * 3) * .3, .5] }, { id: 'ciclope', at: 'back', outfit: OUT.ciclope, tilt: .05 }], wheel: carX / 46, light: 1, tt: t, bump: Math.abs(Math.sin(t * 17)) * 3 });
    });
    chess((t - tpe + .3) / .5, (t - tr + .1) / .5, t);
    return;
  }

  if (n === 'chase') {
    const D = t * 1000, carX = D + 300, tdis = wt('disparar', 'chase');
    const c1 = D - lerp(1400, 700, ease((t - SC('chase').t0) / 1.8)), c2 = D - lerp(2000, 1250, ease((t - SC('chase').t0 - .3) / 1.8));
    const shoot = (cx, seed) => { const p = ((t - tdis) * 2.2 + seed) % 1; return t > tdis ? p : -1; };
    if (t < tdis + 1.0) {
      roadSet(t, { cx: D + lerp(300, -350, ease((t - SC('chase').t0) / 1.8)), zoom: lerp(1.2, .62, ease((t - SC('chase').t0) / 1.8)), ay: 1350, sy: 1300 }, D, () => {
        car2d(c2, 1350, '#c1121f', { riders: [{ id: 'davy3', at: 'front', outfit: OUT.davy3 }], wheel: c2 / 46, light: 1, tt: t, bump: Math.abs(Math.sin(t * 19)) * 4 });
        car2d(c1, 1350, '#3b3b3b', { riders: [{ id: 'davy2', at: 'front', outfit: OUT.davy2 }], wheel: c1 / 46, light: 1, tt: t, bump: Math.abs(Math.sin(t * 21)) * 4 });
        car2d(carX, 1350, '#2b6cb0', { riders: [{ id: 'paulo', at: 'front', outfit: OUT.paulo, tilt: -.1 }, { id: 'ciclope', at: 'back', outfit: OUT.ciclope, duck: t > tdis ? 40 : 0 }], wheel: carX / 46, light: 1, tt: t, bump: Math.abs(Math.sin(t * 17)) * 4 });
        for (const [cx, sd] of [[c1, 0], [c2, .5]]) { const p = shoot(cx, sd); if (p >= 0) { flash(cx + 120, 1200, p * 2.5, 40); tracer(cx + 140, 1200, carX - 220, 1250 + sd * 40, p * 1.6); if (p > .6 && p < .85) flash(carX - 230, 1250 + sd * 40, (p - .6) * 4, 24); } }
      });
      return;
    }
    // close no carro de trás atirando (outra foto do Davy Jones)
    const cx = c1;
    roadSet(t, blendCam({ cx: cx + 40, zoom: 2.2, ay: 1350, sy: 1330 }, { cx: cx + 40, zoom: 3.6, sy: 1480 }, closeOn('davy2')), D, () => {
      car2d(cx, 1350, '#3b3b3b', { riders: [{ id: 'davy2', at: 'front', outfit: OUT.davy2, arm: [1.7, .2] }], wheel: cx / 46, light: 1, tt: t, bump: Math.abs(Math.sin(t * 19)) * 3 });
      const p = (t * 2.5) % 1; flash(cx + 140, 1205, p * 2.5, 40);
    });
    return;
  }

  if (n === 'maneuver' || (n === 'safe' && t < wt('lugar', 'safe') - .2)) {
    // câmera parada num trecho da estrada; o carro do Paulo passa dando um giro no ar
    const t0 = SC('maneuver').t0, v = t - t0, ta = wt('acionou', 'maneuver') - t0;
    const pX = 100 + v * 720, spin = clamp((v - .5) / 1.0), air = Math.sin(spin * Math.PI) * 260;
    const truckK = ease((v - ta - .4) / 1.0), crash = v - (ta + 2.26);
    const cX = (i) => Math.min(-900 + (v - (ta + .9) - i * .25) * 1400, 1000 - i * 480);
    roadSet(t, blendCam({ cx: lerp(1000, 1200, ease((v - ta) / 1.5)), zoom: 1.0, ay: 1350, sy: 1280 }, { cx: 1345, zoom: 2.8, sy: 1500 }, n === 'maneuver' ? closeOn('omar') : 0), 0, () => {
      if (truckK > 0) X.save(), X.translate(0, lerp(-110, 0, truckK)), X.scale(1, 1), truck2d(lerp(2300, 1550, truckK), 1350, { tt: t, talk: 0, arm: crash > 0 ? [2.6 + Math.sin(t * 12) * .2, .3] : [.3, .3] }), X.restore();
      for (let i = 0; i < 2; i++) { const x = cX(i), hit = crash > i * .2; car2d(x, 1350, i ? '#c1121f' : '#3b3b3b', { riders: [{ id: i ? 'davy3' : 'davy2', at: 'front', outfit: i ? OUT.davy3 : OUT.davy2 }], wheel: x / 46, light: !hit, tt: t, rot: hit ? -.08 * Math.max(0, 1 - (crash - i * .2) * 2) : 0 });
        if (hit) { puff(x + 230, 1240, (crash - i * .2) / 1.2, 70); for (let s = 0; s < 4; s++) starAt(x + 30 + Math.cos(t * 6 + s * 1.6) * 90, 1110 + Math.sin(t * 6 + s * 1.6) * 25, 18, '#ffd60a'); } }
      if (pX < 3200) {
        car2d(pX, 1350 - air, '#2b6cb0', { riders: [{ id: 'paulo', at: 'front', outfit: OUT.paulo }, { id: 'ciclope', at: 'back', outfit: OUT.ciclope, duck: 30 }], wheel: pX / 46, light: 1, tt: t, rot: -spin * 6.283 });
        if (spin > 0 && spin < 1) for (let i = 0; i < 4; i++) puff(pX - 200 - i * 120, 1330, ((v - .5) * 1.5 - i * .15) % 1, 50);
      }
    });
    if (n === 'maneuver') { const k = (v - ta + .1) / .4; if (k > 0) { const kk = v > ta + 1.4 ? 1 - (v - ta - 1.4) / .3 : k; X.save(); X.translate(540, 360); X.scale(spring(clamp(kk)), spring(clamp(kk)));
      poly([[-200, -230], [200, -230], [200, 230], [-200, 230]], '#1d1a26', 12); poly([[-170, -190], [170, -190], [170, 190], [-170, 190]], '#2a9d8f', 0);
      head('omar', 0, 70, 220, sayAmp('omar'), 0);
      X.font = '900 34px Arial Black, Arial'; X.textAlign = 'center'; X.fillStyle = '#fff'; X.fillText('LIGANDO…', 0, -140); X.fillText('PRIMO OMARZINHO', 0, 150);
      X.restore(); } }
    return;
  }

  if (n === 'safe') {
    const tl = wt('lugar', 'safe') - .2, v = t - tl, tc = wt('contar', 'safe');
    garageSet(t, blendCam({ cx: 640, zoom: lerp(3.0, 3.4, ease(v / 4)), ay: 1350, sy: 1330 }, { cx: 650, zoom: 4.0, sy: 1450 }, closeOn('paulo')), () => {
      car2d(220, 1350, '#2b6cb0', { tt: t });
      boneco('paulo', 590, 1350, { scale: S, outfit: OUT.paulo, talk: t > tc && !speaking('paulo') ? talk(t) : 0, tt: t, face: 1, armR: speaking('paulo') ? [2.3 + Math.sin(t * 8) * .3, .2] : t > tc ? [2.5, .2] : [.3, .2], armL: [.3, .2] });
      boneco('ciclope', 740, 1350, { scale: S, outfit: OUT.ciclope, tt: t, face: -1, armL: [.3, .2], armR: [.3, .2], tilt: -.05 });
    });
    if (v < .35) { X.fillStyle = `rgba(0,0,0,${1 - v / .35})`; X.fillRect(0, 0, W, H); }
    return;
  }

  if (n === 'part2') {
    X.fillStyle = '#100c1e'; X.fillRect(0, 0, W, H);
    for (let i = 0; i < 40; i++) starAt(rnd(i) * W, rnd(i + 9) * H, 6 + rnd(i + 3) * 8, `rgba(255,214,10,${.3 + .5 * rnd(i + 5)})`);
    card(['CONTINUA…'], u / .4, 760, { size: 90 });
    card(['PARTE 2'], (u - .4) / .4, 960, { size: 150, bg: '#ffd60a', rot: .03 });
    return;
  }
}
