// Bonecos de palito com cabeça de foto (queixo de marionete) + figurinos.
// Usa X, INK, jt do index.html. Fotos em faces/<id>.png + faces/<id>.json (gerados por ../palito/cut_head.py).
const IMG = {}, META = {};
// cabeça provisória (até chegar a foto): ovo cinza com o nome
function placeholderHead(id, nome) {
  const w = 340, h = 495, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
  const egg = grow => { g.beginPath(); for (let k = 0; k <= 240; k++) { const a = 2 * Math.PI * k / 240, s = Math.sin(a), cc = Math.cos(a), ry = s < 0 ? 205 : 200, ww = 140 * (1 - .22 * Math.max(0, s) ** 2); const px = 170 + (ww + grow) * cc, py = 265 + (ry + grow) * s; k ? g.lineTo(px, py) : g.moveTo(px, py); } g.closePath(); };
  egg(9); g.fillStyle = '#fff'; g.fill(); egg(0); g.fillStyle = '#d9d6cf'; g.fill();
  g.fillStyle = '#6d6a66'; g.textAlign = 'center'; g.font = '900 34px Arial Black, Arial'; g.font = '900 30px Arial Black, Arial'; const [a1, a2] = nome.includes('|') ? nome.split('|') : ['FOTO DO', nome]; g.fillText(a1, 170, 262); g.fillText(a2, 170, 300);
  g.fillStyle = '#4a4744'; g.beginPath(); g.ellipse(170, 352, 70, 10, 0, 0, 7); g.fill();
  IMG[id] = c; META[id] = { w, h, mouthY: 352, mouthX: 170, mouthW: 77, neckY: 465, rx: 140, top: 60 };
}
async function loadFace(id, fallbackName) {
  try {
    const m = await (await fetch(`faces/${id}.json`)).json(); const im = new Image(); im.src = `faces/${id}.png`; await im.decode();
    IMG[id] = im; META[id] = Object.assign({ rx: (m.w - 60) / 2, top: 30 }, m);
  } catch (e) { placeholderHead(id, fallbackName); }
}
function head(id, x, y, hh, open, tilt) {
  const im = IMG[id], m = META[id], s = hh / m.h;
  const mx = m.mouthX, my = m.mouthY, jw = m.mouthW, drop = open * m.h * 0.085;
  X.save(); X.translate(x, y); X.rotate(tilt); X.scale(s, s); X.translate(-m.mouthX, -m.neckY);
  X.save(); X.globalAlpha = .18; X.filter = 'blur(6px)'; X.drawImage(im, 10, 14); X.restore();
  X.save(); X.beginPath(); X.rect(0, 0, m.w, m.h); X.rect(mx + jw, my, -2 * jw, m.h); X.clip('evenodd'); X.drawImage(im, 0, 0); X.restore();
  if (drop > 0.5) {
    X.fillStyle = '#2b0a12'; X.fillRect(mx - jw, my - 1, 2 * jw, drop + 3);
    X.fillStyle = '#e8506a'; X.beginPath(); X.ellipse(mx, my + drop * .9, jw * .55, drop * .35, 0, Math.PI, 0); X.fill();
  }
  X.save(); X.translate(0, drop); X.beginPath(); X.rect(mx - jw, my, 2 * jw, m.h - my); X.clip(); X.drawImage(im, 0, 0); X.restore();
  X.strokeStyle = 'rgba(20,10,10,.55)'; X.lineWidth = 4;
  for (const sx of [-1, 1]) { X.beginPath(); X.moveTo(mx + sx * jw, my); X.lineTo(mx + sx * jw, my + (m.h - my) * .55 + drop); X.stroke(); }
  if (censorOn(id)) { // borrão de censura (mosaico) na boca durante o "piii"
    const bw = jw * 4.2, bh = m.h * .32, bx = mx - bw / 2, by = my - bh * .45;
    const pc = censorOn.cv || (censorOn.cv = document.createElement('canvas')); pc.width = 5; pc.height = 4; const g = pc.getContext('2d');
    g.clearRect(0, 0, 5, 4); g.drawImage(im, bx, by, bw, bh, 0, 0, 5, 4); X.save(); X.imageSmoothingEnabled = false; X.drawImage(pc, 0, 0, 5, 4, bx, by, bw, bh + drop); X.restore();
  }
  X.restore();
}
function censorOn(id, t = NOW) { for (const c of (TL && TL.censor) || []) if (c.who === id && t > c.t0 - .06 && t < c.t1 + .12) return true; return false; }
function inkLine(pts, w, col) {
  X.save(); X.lineCap = 'round'; X.lineJoin = 'round';
  for (const [lw, c] of [[w + 14, '#fff'], [w, col || INK]]) { path(pts); X.lineWidth = lw; X.strokeStyle = c; X.stroke(); }
  X.restore();
}
function tube(pts, w, fill) { // membro "vestido" (perna/manga de roupa) com contorno
  X.save(); X.lineCap = 'round'; X.lineJoin = 'round';
  path(pts); X.lineWidth = w + 26; X.strokeStyle = '#fff'; X.stroke();
  path(pts); X.lineWidth = w + 12; X.strokeStyle = INK; X.stroke();
  path(pts); X.lineWidth = w; X.strokeStyle = fill; X.stroke(); X.restore();
}
function starAt(x, y, r, col = '#fff') {
  X.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr; i ? X.lineTo(px, py) : X.moveTo(px, py); }
  X.closePath(); X.fillStyle = col; X.fill();
}
// estrelinhas espalhadas ao longo de um caminho (perna/manga)
function starsAlong(pts, n, r, seed) { for (let i = 0; i < n; i++) { const u = (i + .5) / n, k = Math.min(pts.length - 2, Math.floor(u * (pts.length - 1))), f = u * (pts.length - 1) - k; const x = pts[k][0] + (pts[k + 1][0] - pts[k][0]) * f, y = pts[k][1] + (pts[k + 1][1] - pts[k][1]) * f; starAt(x + (rnd(seed + i) - .5) * 18, y, r); } }

// chapéu de bruxo azul com estrelinhas, apoiado na testa (coordenadas da cabeça)
function wizardHat(cx, brimY, faceW, tilt, t) {
  const bw = faceW * 1.35, hgt = faceW * 1.55, blue = '#2f5fd0';
  X.save(); X.translate(cx, brimY); X.rotate(tilt);
  // cone (ponta caindo para o lado)
  const sway = Math.sin(t * 2) * .04;
  X.beginPath(); X.moveTo(-bw * .36, 0); X.quadraticCurveTo(-bw * .2, -hgt * .55, bw * (.12 + sway), -hgt);
  X.quadraticCurveTo(bw * (.34 + sway), -hgt * .9, bw * .4, -hgt * .78); X.quadraticCurveTo(bw * .2, -hgt * .45, bw * .36, 0); X.closePath();
  X.lineJoin = 'round'; X.lineWidth = 22; X.strokeStyle = '#fff'; X.stroke(); X.lineWidth = 9; X.strokeStyle = INK; X.stroke(); X.fillStyle = blue; X.fill();
  X.save(); X.clip(); for (const [u, v, r] of [[-.12, -.18, 14], [.12, -.33, 11], [-.02, -.52, 13], [.2, -.7, 9], [.18, -.12, 10], [-.2, -.38, 8], [.06, -.86, 7]]) starAt(u * bw, v * hgt, r); X.restore();
  // aba
  X.beginPath(); X.ellipse(0, 0, bw / 2, bw * .11, 0, 0, 7); X.lineWidth = 22; X.strokeStyle = '#fff'; X.stroke(); X.lineWidth = 9; X.strokeStyle = INK; X.stroke(); X.fillStyle = '#2a54bb'; X.fill();
  for (let i = 0; i < 6; i++) starAt(-bw * .38 + i * bw * .152, Math.sin(i * 1.3) * bw * .03, 8);
  X.restore();
}

// cabeça desenhada (figurantes): mesmo formato de ovo e de boca da foto, para o queixo de marionete funcionar
function drawnHead(id, skin, hair, o = {}) {
  const w = 340, h = 495, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
  const egg = grow => { g.beginPath(); for (let k = 0; k <= 240; k++) { const a = 2 * Math.PI * k / 240, s = Math.sin(a), cc = Math.cos(a), ry = s < 0 ? 205 : 200, ww = 140 * (1 - .22 * Math.max(0, s) ** 2); const px = 170 + (ww + grow) * cc, py = 265 + (ry + grow) * s; k ? g.lineTo(px, py) : g.moveTo(px, py); } g.closePath(); };
  egg(9); g.fillStyle = '#fff'; g.fill(); egg(0); g.fillStyle = skin; g.fill(); g.lineWidth = 6; g.strokeStyle = '#17131f'; g.stroke();
  g.save(); egg(0); g.clip();
  g.fillStyle = 'rgba(255,120,110,.25)'; for (const x of [95, 245]) { g.beginPath(); g.ellipse(x, 320, 30, 18, 0, 0, 7); g.fill(); }
  g.fillStyle = hair;
  if (hair) { if (o.long) { g.fillRect(0, 0, w, 150); g.fillRect(0, 0, 55, h); g.fillRect(w - 55, 0, 55, h); }
    else { g.beginPath(); g.moveTo(0, 175); g.quadraticCurveTo(110, 95, 340, 165); g.lineTo(340, 0); g.lineTo(0, 0); g.fill(); } }
  if (o.beard) { g.fillStyle = hair; g.beginPath(); g.moveTo(40, 330); g.quadraticCurveTo(170, 520, 300, 330); g.lineTo(300, 480); g.lineTo(40, 480); g.fill(); }
  g.restore();
  for (const x of [118, 222]) { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x, 245, 30, 34, 0, 0, 7); g.fill(); g.lineWidth = 5; g.strokeStyle = '#17131f'; g.stroke();
    g.fillStyle = '#17131f'; g.beginPath(); g.arc(x + 4, 250, 14, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x + 9, 244, 5, 0, 7); g.fill();
    g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - 30, 196 + (o.angry ? (x < 170 ? -6 : 10) : 0)); g.lineTo(x + 28, 192 + (o.angry ? (x < 170 ? 10 : -6) : 0)); g.stroke(); }
  g.lineWidth = 6; g.beginPath(); g.moveTo(170, 268); g.quadraticCurveTo(150, 312, 172, 312); g.stroke();
  g.lineWidth = 7; g.beginPath(); g.moveTo(110, 350); g.quadraticCurveTo(170, o.angry ? 342 : 372, 230, 350); g.stroke();
  IMG[id] = c; META[id] = { w, h, mouthY: 352, mouthX: 170, mouthW: 77, neckY: 465, rx: 140, top: 60 };
}
// gorro de Papai Noel
function santaHat(cx, brimY, faceW, tilt, t) {
  const bw = faceW * 1.2, hgt = faceW * .95;
  X.save(); X.translate(cx, brimY); X.rotate(tilt);
  X.beginPath(); X.moveTo(-bw * .45, 0); X.quadraticCurveTo(-bw * .2, -hgt, bw * .55, -hgt * .7 + Math.sin(t * 3) * 6); X.quadraticCurveTo(bw * .2, -hgt * .55, bw * .45, 0); X.closePath();
  X.lineJoin = 'round'; X.lineWidth = 22; X.strokeStyle = '#fff'; X.stroke(); X.lineWidth = 9; X.strokeStyle = INK; X.stroke(); X.fillStyle = '#d62828'; X.fill();
  X.beginPath(); X.arc(bw * .55, -hgt * .7 + Math.sin(t * 3) * 6, bw * .12, 0, 7); X.fillStyle = '#fff'; X.fill(); X.lineWidth = 7; X.strokeStyle = INK; X.stroke();
  X.beginPath(); X.ellipse(0, 0, bw * .52, bw * .13, 0, 0, 7); X.fillStyle = '#fff'; X.fill(); X.lineWidth = 8; X.strokeStyle = INK; X.stroke();
  X.restore();
}
// boneco: x = pés (centro). o = {talk, walk, phase, armL, armR, lean, face, tilt, tt, outfit, hh, sit, hat, wand}
// outfit: 'mago' ou {shirt, pants, stars}. hat: 'mago' | 'servo' | 'santa'. Devolve as posições das mãos.
function boneco(id, x, ground, o) {
  const sc = o.scale || 1; X.save(); X.translate(x, ground); X.scale(sc, sc); X.translate(-x, -ground);
  const r = _boneco(id, x, ground, o); X.restore(); return r;
}
function _boneco(id, x, ground, o) {
  const leg = 250, torso = 260, hh = o.hh || 430, F = o.face || 1;
  const ph = o.phase || 0, wk = o.walk || 0, bob = Math.abs(Math.sin(ph)) * 10 * wk + (o.jump || 0);
  const sitH = o.sit === 'ground' ? leg - 40 : o.sit === 'chair' ? 120 : 0;
  const hip = [x + (o.lean || 0) * 30, ground - leg + bob + sitH];
  const neck = [hip[0] + (o.lean || 0) * 60, hip[1] - torso];
  const cl = o.outfit === 'mago' ? { shirt: '#2f5fd0', pants: '#2f5fd0', stars: true } : (o.outfit || null);
  let legs;
  if (o.sit) { // sentado: coxas para a frente, canelas para baixo
    legs = [-1, 1].map(sg => { const knee = [hip[0] + F * 150 + sg * 10, o.sit === 'ground' ? hip[1] - 70 : hip[1]];
      return [[hip[0] + sg * 14, hip[1]], knee, [knee[0] + F * (o.sit === 'ground' ? 60 : 0), o.sit === 'ground' ? hip[1] + 30 : ground]]; });
  } else legs = [-1, 1].map(sg => {
    const a = Math.sin(ph) * 0.45 * wk * sg;
    const knee = [hip[0] + sg * 14 + Math.sin(a + sg * .08) * leg * .5, hip[1] + Math.cos(a) * leg * .5];
    const foot = [knee[0] + Math.sin(a * 1.4 + sg * .1) * leg * .5, ground - (a * sg > 0 ? 14 * wk : 0) + (o.jump || 0)];
    return [[hip[0] + sg * 14, hip[1]], knee, foot];
  });
  const sh = [neck[0], neck[1] + 16];
  if (cl) {
    for (const [i, L] of legs.entries()) { const Lc = [L[0], L[1], [L[2][0], L[2][1] - 34]]; tube(Lc, 58, cl.pants); if (cl.stars) starsAlong(Lc, 3, 10, i * 7); }
    for (const L of legs) { const f = L[2]; poly([[f[0] - 30 * F, f[1]], [f[0] + 58 * F, f[1]], [f[0] + 50 * F, f[1] - 26], [f[0] - 26 * F, f[1] - 30]], '#1d1a26', 6); }
    const body = [[sh[0] - 70, sh[1]], [sh[0] + 70, sh[1]], [hip[0] + 66, hip[1] + 20], [hip[0] - 66, hip[1] + 20]];
    X.save(); X.lineJoin = 'round'; path(body, true); X.lineWidth = 26; X.strokeStyle = '#fff'; X.stroke(); X.lineWidth = 12; X.strokeStyle = INK; X.stroke(); X.fillStyle = cl.shirt; X.fill();
    if (cl.stars) { X.clip(); for (const [u, v, r] of [[-.45, .15, 12], [.35, .25, 10], [-.1, .5, 13], [.5, .62, 9], [-.5, .78, 10], [.15, .85, 11], [0, .22, 7]]) starAt(neck[0] + u * 120, sh[1] + v * (hip[1] - sh[1] + 20), r); }
    X.restore();
    if (cl.stars) for (let k = 0; k < 3; k++) { X.fillStyle = '#ffd60a'; X.beginPath(); X.arc(neck[0], sh[1] + 50 + k * 60, 8, 0, 7); X.fill(); X.lineWidth = 3; X.strokeStyle = INK; X.stroke(); }
    if (cl.belt) { X.fillStyle = cl.belt; X.fillRect(hip[0] - 66, hip[1] - 10, 132, 26); X.lineWidth = 5; X.strokeStyle = INK; X.strokeRect(hip[0] - 66, hip[1] - 10, 132, 26); }
  } else {
    for (const L of legs) inkLine([...L, [L[2][0] + 34 * F, L[2][1]]], 16);
    inkLine([hip, neck], 16);
  }
  // braços
  const shA = [neck[0], neck[1] + 34], hands = [];
  for (const [side, arm] of [[-1, o.armL || [0.25, 0.2]], [1, o.armR || [0.25, 0.2]]]) {
    const a1 = arm[0], a2 = arm[0] + arm[1];
    const s0 = [shA[0] + side * (cl ? 56 : 0), shA[1]];
    const el = [s0[0] + side * Math.sin(a1) * 120, s0[1] + Math.cos(a1) * 120];
    const hd = [el[0] + side * Math.sin(a2) * 115, el[1] + Math.cos(a2) * 115];
    if (cl) { const cuff = [el[0] + (hd[0] - el[0]) * .55, el[1] + (hd[1] - el[1]) * .55]; inkLine([cuff, hd], 16); tube([s0, el, cuff], 46, cl.shirt); if (cl.stars) starsAlong([s0, el, cuff], 2, 8, side * 3); }
    else inkLine([shA, el, hd], 16);
    if (o.wand && side === 1) { const ang = Math.atan2(hd[1] - el[1], hd[0] - el[0]); const tip = [hd[0] + Math.cos(ang) * 150, hd[1] + Math.sin(ang) * 150];
      inkLine([hd, tip], 12, '#5b3a22'); starAt(tip[0], tip[1], 34 + Math.sin((o.tt || 0) * 10) * 6, '#ffd60a'); hands.wand = tip; }
    X.fillStyle = '#fff'; X.beginPath(); X.arc(hd[0], hd[1], 19, 0, 7); X.fill();
    X.fillStyle = INK; X.beginPath(); X.arc(hd[0], hd[1], 13, 0, 7); X.fill();
    hands.push(hd);
  }
  inkLine([neck, [neck[0], neck[1] - 26]], 16);
  const tilt = (o.tilt || 0) + (o.talk || 0) * 0.05 * Math.sin((o.tt || 0) * 9);
  const hy = neck[1] - 10;
  head(id, neck[0], hy, hh, Math.max(o.talk || 0, typeof sayAmp === 'function' ? sayAmp(id) : 0), tilt);
  const hat = o.hat || (o.outfit === 'mago' ? 'mago' : null);
  if (hat) {
    const m = META[id], s = hh / m.h, faceTop = (m.top - m.neckY) * s, faceW = 2 * m.rx * s;
    const dy = faceTop + hh * .2, hx = neck[0] - Math.sin(tilt) * dy, hY = hy + Math.cos(tilt) * dy;
    if (hat === 'mago') wizardHat(hx, hY, faceW, tilt - .08, o.tt || 0);
    else if (hat === 'servo') { X.save(); X.translate(hx, hY); X.scale(.8, .8); wizardHat(0, 0, faceW, tilt, o.tt || 0); X.restore(); }
    else if (hat === 'santa') santaHat(hx, hY, faceW, tilt - .05, o.tt || 0);
    else if (typeof hat === 'function') hat(hx, hY, faceW, tilt);
  }
  hands.head = [neck[0], hy - hh * .5];
  { const m = META[id], s = hh / m.h, d = (m.mouthY - m.neckY) * s; hands.mouth = [neck[0] - d * Math.sin(tilt), hy + d * Math.cos(tilt)]; hands.rx = m.rx * s; hands.F = F; }
  if (o.after) o.after(hands);
  return hands;
}
