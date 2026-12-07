// Natal no Clubex — parte 2: direção das cenas (mesmo estilo da parte 1; usa as funções de scenes.js).
// Personagens novos: Enaldinho (rei), Games Edu (rei dos danones), Doutor Destino. Cabeças provisórias até chegarem as fotos.
const OUT2 = {
  enal: { shirt: '#7b2cbf', pants: '#3c096c' }, edu: { shirt: '#ffd60a', pants: '#b5179e' }, destino: { shirt: '#3a4a3f', pants: '#2b2f2d' },
};
async function loadCast2() {
  await loadFace('enaldinho', 'ENALDINHO'); await loadFace('gamesedu', 'GAMES EDU'); await loadFace('destino', 'DOUTOR|DESTINO'); await loadFace('zap', 'ZAP'); await loadFace('lucas', 'LUCAS|NETO');
}
const NUT = '#5a2d12', NUT2 = '#7a4220';
// ponto da tela (no mundo) do alto da cabeça de um boneco em pé, escala sc
const headTop = (x, g, sc, sit = 0) => [x, g - (924 - sit) * sc];
const headMid = (x, g, sc, sit = 0) => [x, g - (720 - sit) * sc];

// ---------- adereços ----------
function crown(x, y, w, col = '#ffd60a', gems = 1) {
  const h = w * .55;
  poly([[x - w / 2, y], [x + w / 2, y], [x + w / 2, y - h], [x + w / 4, y - h * .55], [x, y - h * 1.05], [x - w / 4, y - h * .55], [x - w / 2, y - h]], col, Math.max(3, w * .06));
  if (gems) for (const [dx, c] of [[-w / 3, '#e63946'], [0, '#4cc9f0'], [w / 3, '#2a9d8f']]) { X.fillStyle = c; X.beginPath(); X.arc(x + dx, y - h * .3, w * .07, 0, 7); X.fill(); }
}
function cape(x, g, sc, col, t, sit = 0) {
  const ny = g - (500 - sit) * sc, by = g - (40 + sit * .3) * sc, w = 90 * sc, wv = Math.sin(t * 5) * 18 * sc;
  poly([[x - w * .7, ny], [x + w * .7, ny], [x + w * 1.6 + wv, by], [x - w * 1.6 + wv, by]], col, 7);
}
function hood(x, g, sc, col, sit = 0) {
  const [hx, hy] = headMid(x, g, sc, sit);
  X.save(); X.beginPath(); X.ellipse(hx, hy - 40 * sc, 230 * sc, 300 * sc, 0, 0, 7); X.fillStyle = col; X.fill(); X.lineWidth = 8; X.strokeStyle = INK; X.stroke(); X.restore();
}
function danonePot(x, y, s, rot = 0) { // potinho genérico de iogurte (sem logo)
  X.save(); X.translate(x, y); X.rotate(rot); X.scale(s, s);
  poly([[-60, -80], [60, -80], [45, 70], [-45, 70]], '#ffb3c6', 7); poly([[-70, -95], [70, -95], [70, -78], [-70, -78]], '#e9ecef', 6);
  X.fillStyle = '#e63950'; X.beginPath(); X.ellipse(0, 0, 30, 22, 0, 0, 7); X.fill(); X.restore();
}
function bigPot(x, y, s) { // o "Danonão Grosso"
  X.save(); X.translate(x, y); X.scale(s, s);
  poly([[-200, -230], [200, -230], [160, 230], [-160, 230]], '#ffb3c6', 12); poly([[-225, -270], [225, -270], [225, -225], [-225, -225]], '#e9ecef', 10);
  poly([[-170, -110], [170, -110], [155, 90], [-155, 90]], '#fff', 8);
  X.font = '900 64px Arial Black, Arial'; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillStyle = '#d00059'; X.fillText('DANONÃO', 0, -50); X.fillText('GROSSO', 0, 30);
  X.restore();
}
function energyCan(x, y, s, rot = 0) {
  X.save(); X.translate(x, y); X.rotate(rot); X.scale(s, s);
  poly([[-40, -90], [40, -90], [40, 90], [-40, 90]], '#2b2d42', 6); poly([[-40, -90], [40, -90], [34, -104], [-34, -104]], '#adb5bd', 5);
  X.fillStyle = '#7bff6b'; X.fillRect(-36, -40, 72, 26); X.font = '900 22px Arial Black, Arial'; X.textAlign = 'center'; X.fillStyle = '#7bff6b'; X.fillText('8g', 0, 20); X.font = '900 13px Arial Black, Arial'; X.fillText('PROTEÍNA', 0, 44);
  X.restore();
}
function zapIcon(x, y, r, pct = null) { // balão verde de conversa (genérico, sem logo)
  X.save(); X.translate(x, y);
  X.beginPath(); X.arc(0, 0, r, .35 * Math.PI, 2.25 * Math.PI); X.lineTo(-r * .95, r * 1.05); X.closePath();
  X.fillStyle = '#25d366'; X.fill(); X.lineWidth = Math.max(6, r * .08); X.strokeStyle = INK; X.stroke();
  X.font = `900 ${r * .62}px Arial Black, Arial`; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillStyle = '#fff'; X.fillText('ZAP', 0, 4);
  if (pct !== null) { const w = r * 2.4; poly([[-w / 2, r * 1.35], [w / 2, r * 1.35], [w / 2, r * 1.65], [-w / 2, r * 1.65]], '#1d1a26', 6);
    X.fillStyle = '#7bff6b'; X.fillRect(-w / 2 + 6, r * 1.35 + 6, (w - 12) * pct, r * .3 - 12);
    X.font = `900 ${r * .25}px Arial Black, Arial`; X.fillStyle = '#fff'; X.fillText(`RECRIANDO O ZAP… ${Math.round(pct * 100)}%`, 0, r * 1.95); }
  X.restore();
}
// o Zap sendo recriado: fantasma verde que vai se materializando dos pés para a cabeça
function zapFig(x, g, sc, pct, t, bar = 1) {
  const top = g - 940 * sc, hgt = 960 * sc, fill = g - hgt * pct;
  glow(x, g - 470 * sc, 560 * sc, 'rgba(37,211,102,A)', .35 + .25 * Math.sin(t * 4));
  const o = { scale: sc, outfit: { shirt: '#1d1a26', pants: '#2b2d42' }, tt: t, face: 1, armL: [2.3 + Math.sin(t * 3) * .15, .2], armR: [2.3 - Math.sin(t * 3) * .15, .2], jump: Math.sin(t * 2.5) * 12 };
  X.save(); X.globalAlpha = .28; boneco('zap', x, g, o); X.restore();
  X.save(); X.beginPath(); X.rect(x - 800 * sc, fill, 1600 * sc, g - fill + 40); X.clip(); boneco('zap', x, g, o); X.restore();
  if (pct < 1) { X.save(); X.globalAlpha = .8; X.fillStyle = '#7bff6b'; X.fillRect(x - 420 * sc, fill - 4, 840 * sc, 8); X.restore(); }
  if (bar) { const w = 500, y = g + 40; poly([[x - w / 2, y], [x + w / 2, y], [x + w / 2, y + 44], [x - w / 2, y + 44]], '#1d1a26', 6);
    X.fillStyle = '#7bff6b'; X.fillRect(x - w / 2 + 6, y + 6, (w - 12) * pct, 32);
    X.font = '900 40px Arial Black, Arial'; X.textAlign = 'center'; X.textBaseline = 'middle'; X.lineWidth = 9; X.strokeStyle = INK;
    const tx = `RECRIANDO O ZAP… ${Math.round(pct * 100)}%`; X.strokeText(tx, x, y + 90); X.fillStyle = '#fff'; X.fillText(tx, x, y + 90); }
}
// torre de bolacha recheada (preta com recheio branco, sem logo), deitada como um aríete
function oreoTower(x0, x1, y, h, t) {
  const U = 44, n = Math.max(1, Math.floor((x0 - x1) / U));
  const rr = (x, yy, w, hh, c) => { X.beginPath(); X.roundRect(x, yy, w, hh, w / 2); X.fillStyle = c; X.fill(); X.lineWidth = 4; X.strokeStyle = INK; X.stroke(); };
  for (let i = n - 1; i >= 0; i--) { const x = x0 - i * U, wob = Math.sin(t * 9 + i * .5) * 6, yy = y - h / 2 + wob;
    rr(x - 16, yy, 16, h, '#241a16'); rr(x - 28, yy + 10, 14, h - 20, '#fbf7ee'); rr(x - 44, yy, 16, h, '#241a16');
    X.fillStyle = 'rgba(255,255,255,.18)'; X.fillRect(x - 11, yy + 14, 5, h - 28); X.fillRect(x - 39, yy + 14, 5, h - 28); }
}
function beetle(x, y, s, rot = 0) { // fusquinha preto (forma genérica)
  X.save(); X.translate(x, y); X.rotate(rot); X.scale(s, s);
  X.beginPath(); X.moveTo(-110, 0); X.bezierCurveTo(-110, -70, -60, -110, 0, -110); X.bezierCurveTo(70, -110, 110, -60, 115, 0); X.closePath();
  X.fillStyle = '#16141c'; X.fill(); X.lineWidth = 16; X.strokeStyle = '#fff'; X.stroke(); X.lineWidth = 7; X.strokeStyle = INK; X.stroke(); X.fillStyle = '#16141c'; X.fill();
  poly([[-55, -50], [-5, -50], [-5, -92], [-35, -88]], '#6c8ebf', 4); poly([[8, -50], [60, -50], [45, -86], [8, -92]], '#6c8ebf', 4);
  for (const dx of [-62, 62]) { X.beginPath(); X.arc(dx, 0, 26, 0, 7); X.fillStyle = '#000'; X.fill(); X.lineWidth = 5; X.strokeStyle = '#ccc'; X.stroke(); }
  X.fillStyle = '#fff6b0'; X.beginPath(); X.arc(108, -30, 9, 0, 7); X.fill();
  X.restore();
}
function glow(x, y, r, col, a = 1) {
  X.save(); X.globalCompositeOperation = 'lighter'; const g = X.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, col.replace('A', a)); g.addColorStop(1, col.replace('A', 0)); X.fillStyle = g; X.fillRect(x - r, y - r, 2 * r, 2 * r); X.restore();
}
function auraWisp(x0, y0, x1, y1, t, i, col = 'rgba(190,120,255,A)', w = 26) {
  X.save(); X.globalCompositeOperation = 'lighter'; X.lineCap = 'round';
  for (let k = 0; k < 3; k++) { X.beginPath(); for (let j = 0; j <= 20; j++) { const u = j / 20, x = lerp(x0, x1, u) + Math.sin(u * 9 - t * 6 + i + k) * 30 * (1 - u * .5), y = lerp(y0, y1, u);
      j ? X.lineTo(x, y) : X.moveTo(x, y); } X.lineWidth = w * (1 - k * .3); X.strokeStyle = col.replace('A', .35 - k * .08); X.stroke(); }
  X.restore();
}
function tub(x, g, s, t, front = true) { // banheira de Nutella (parte da frente desenhada por cima do Enaldinho)
  X.save(); X.translate(x, g); X.scale(s, s);
  if (!front) { // fundo e creme
    X.beginPath(); X.ellipse(0, -230, 300, 60, 0, 0, 7); X.fillStyle = '#e9ecef'; X.fill(); X.lineWidth = 10; X.strokeStyle = INK; X.stroke();
    X.beginPath(); X.ellipse(0, -228, 270, 46, 0, 0, 7); X.fillStyle = NUT; X.fill();
    for (let i = 0; i < 5; i++) { const k = (t * .7 + i * .21) % 1; X.beginPath(); X.ellipse(-200 + i * 100, -228, 18 * k, 8 * k, 0, 0, 7); X.lineWidth = 3; X.strokeStyle = `rgba(150,90,50,${1 - k})`; X.stroke(); }
  } else {
    X.beginPath(); X.moveTo(-300, -230); X.bezierCurveTo(-300, -40, -200, 0, 0, 0); X.bezierCurveTo(200, 0, 300, -40, 300, -230); X.ellipse(0, -230, 300, 30, 0, 0, Math.PI);
    X.fillStyle = '#f8f9fa'; X.fill(); X.lineWidth = 10; X.strokeStyle = INK; X.stroke();
    for (const dx of [-200, 200]) poly([[dx - 30, -20], [dx + 30, -20], [dx + 40, 30], [dx - 40, 30]], '#ffd60a', 7);
    for (let i = 0; i < 6; i++) { const dx = -240 + i * 95, len = 40 + 50 * (.5 + .5 * Math.sin(t * 1.3 + i * 2)); X.fillStyle = NUT; X.beginPath(); X.moveTo(dx - 16, -240); X.lineTo(dx + 16, -240); X.lineTo(dx + 12, -240 + len); X.arc(dx, -240 + len, 12, 0, Math.PI); X.fill(); }
    X.font = '900 58px Arial Black, Arial'; X.textAlign = 'center'; X.fillStyle = NUT; X.fillText('NUTELLA', 0, -95);
  }
  X.restore();
}

// ---------- cenário: a alta cúpula (salão com cúpula) ----------
function domeSet(t, cam, actors, o = {}) {
  const shk = o.shake || 0, sx = (rnd(Math.floor(t * 30)) - .5) * 40 * shk, sy2 = (rnd(Math.floor(t * 30) + 7) - .5) * 40 * shk;
  X.save(); X.translate(sx, sy2);
  X.fillStyle = '#140c26'; X.fillRect(-60, -60, W + 120, H + 120);
  withCam(cam, () => {
    // paredes, colunas e cúpula
    X.fillStyle = '#2b1d55'; X.fillRect(-1000, 300, 4000, 1050);
    for (const x of [110, 470, 820, 1110, 1460, 1820]) { poly([[x, 1350], [x + 70, 1350], [x + 70, 560], [x, 560]], '#4a3a8c', 6); poly([[x - 20, 560], [x + 90, 560], [x + 90, 520], [x - 20, 520]], '#5d4aa8', 5); }
    X.beginPath(); X.ellipse(1000, 520, 1300, 520, 0, Math.PI, 2 * Math.PI); X.fillStyle = '#3a2a72'; X.fill(); X.lineWidth = 10; X.strokeStyle = INK; X.stroke();
    for (let i = 1; i < 8; i++) { X.beginPath(); X.ellipse(1000, 520, 1300 * i / 8, 520, 0, Math.PI, 2 * Math.PI); X.lineWidth = 5; X.strokeStyle = 'rgba(20,10,40,.6)'; X.stroke(); }
    // duas janelas com a lua (uma de cada lado, entre as pilastras)
    for (const [wx, mx] of [[680, 30], [1320, -30]]) {
      X.beginPath(); X.moveTo(wx - 100, 1020); X.lineTo(wx - 100, 800); X.arc(wx, 800, 100, Math.PI, 0); X.lineTo(wx + 100, 1020); X.closePath(); X.fillStyle = '#16245a'; X.fill(); X.lineWidth = 9; X.strokeStyle = INK; X.stroke();
      X.save(); X.clip(); X.fillStyle = '#fff6cf'; X.beginPath(); X.arc(wx + mx, 820, 38, 0, 7); X.fill(); X.restore();
      stroke([[wx, 700], [wx, 1020]], 6); stroke([[wx - 100, 860], [wx + 100, 860]], 6);
    }
    // no meio: estandarte do rei atrás do altar
    poly([[890, 560], [1110, 560], [1110, 960], [1000, 910], [890, 960]], '#7b2cbf', 8); crown(1000, 790, 150);
    // estandartes do Mago nas pontas
    for (const x of [315, 1640]) { poly([[x - 70, 640], [x + 70, 640], [x + 70, 940], [x, 900], [x - 70, 940]], '#2f5fd0', 7); starAt(x, 760, 40, '#ffd60a'); }
    // chão xadrez
    X.fillStyle = '#1d1638'; X.fillRect(-1000, 1350, 4000, 1200);
    for (let r = 0; r < 8; r++) for (let c = -10; c < 30; c++) if ((r + c) % 2) { X.fillStyle = '#2e2456'; X.fillRect(c * 120 - (r * 20), 1350 + r * 70, 120, 70); }
    if (o.cracks) for (let i = 0; i < 6; i++) { const x0 = 200 + i * 330; stroke([[x0, 400 + rnd(i) * 200], [x0 + 60, 520 + rnd(i) * 100], [x0 + 20, 640], [x0 + 90, 760]], 6 * o.cracks); }
    if (actors) actors();
  });
  if (o.dust) for (let i = 0; i < 40; i++) { const k = (t * (0.6 + rnd(i) * .8) + rnd(i + 3)) % 1; X.fillStyle = `rgba(200,190,230,${.7 * o.dust})`; X.fillRect(rnd(i + 1) * W, k * H, 8 + rnd(i) * 8, 8 + rnd(i) * 8); }
  X.restore();
  const v = X.createRadialGradient(540, 900, 300, 540, 900, 1250); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.55)'); X.fillStyle = v; X.fillRect(0, 0, W, H);
}
// bonecos do salão
const BIG = 1.2; // personagens principais da parte 2 um pouco maiores
function enal(x, g, t, o = {}) {
  const sc = o.scale || S * BIG, sit = o.sit ? 210 : 0;
  if (o.cape !== false) cape(x, g, sc, '#c1121f', t, sit);
  const h = boneco('enaldinho', x, g, Object.assign({ scale: sc, outfit: OUT2.enal, tt: t, face: o.face || 1, armL: [.3, .3], armR: [.3, .3] }, o, { sit: o.sit ? 'ground' : undefined }));
  const [cx, cy] = headTop(x, g, sc, sit); crown(cx, cy + 40 * sc, 230 * sc);
  return h;
}
function edu(x, g, t, o = {}) {
  const sc = o.scale || S * BIG;
  cape(x, g, sc, '#ffd60a', t);
  const h = boneco('gamesedu', x, g, Object.assign({ scale: sc, outfit: OUT2.edu, tt: t, face: o.face || 1, armL: [.3, .3], armR: [.3, .3] }, o));
  const [cx, cy] = headTop(x, g, sc); for (let i = -2; i <= 2; i++) danonePot(cx + i * 50 * sc, cy + 10 * sc - (2 - Math.abs(i)) * 14 * sc, .5 * sc, i * .15);
  return h;
}
function destino(x, g, t, o = {}) {
  const sc = o.scale || S * BIG;
  cape(x, g, sc, '#1b5e20', t); hood(x, g, sc, '#1b5e20');
  return boneco('destino', x, g, Object.assign({ scale: sc, outfit: OUT2.destino, tt: t, face: o.face || 1, armL: [.3, .3], armR: [.3, .3] }, o));
}
function servo2(i, x, g, t, o = {}) { return boneco(i % 2 ? 'davy3' : 'davy2', x, g, Object.assign({ scale: S, outfit: OUT.servo, hat: 'servo', tt: t, face: -1, armL: [.3, .3], armR: [.3, .3] }, o)); }
function qmarks(x, y, t, k) { if (k <= 0) return; for (let i = 0; i < 3; i++) { X.save(); X.translate(x + (i - 1) * 70, y - Math.abs(Math.sin(t * 5 + i)) * 20); X.rotate(Math.sin(t * 4 + i) * .3); X.scale(spring(k), spring(k));
  X.font = '900 90px Arial Black, Arial'; X.textAlign = 'center'; X.lineWidth = 12; X.strokeStyle = INK; X.strokeText('?', 0, 0); X.fillStyle = '#ffd60a'; X.fillText('?', 0, 0); X.restore(); } }
function sepia(a) { X.save(); X.globalCompositeOperation = 'color'; X.globalAlpha = a; X.fillStyle = '#8a5a2b'; X.fillRect(0, 0, W, H); X.restore();
  X.save(); X.globalCompositeOperation = 'multiply'; X.globalAlpha = a * .5; X.fillStyle = '#e8d3a8'; X.fillRect(0, 0, W, H); X.restore(); }

// posições no salão
// salão da cúpula: altar no meio (Enaldinho na banheira lá em cima, Mago do lado), Games Edu desce à esquerda no chão vazio
const TS = .38, ALT = { x: 1000, top: 1090 }, TUBX = 965, MAGX = 1118, TGP = ALT.top - 230 * TS + 28;
const DM = { s1: 1250, paulo: 1318, cic: 1386, s2: 1454, mago: MAGX, tub: TUBX };
const EDUX = 715, DOMECAM = { cx: 1060, zoom: 1.25, ay: 1350, sy: 1330 };
const EDU_HAND = [760, 1240], ENAL_HAND = [925, 1035];
function altar() { // pedestal de pedra em degraus
  poly([[790, 1350], [1210, 1350], [1210, 1300], [790, 1300]], '#5b4a9a', 7);
  poly([[815, 1300], [1185, 1300], [1185, 1240], [815, 1240]], '#6a58ad', 7);
  poly([[845, 1240], [1155, 1240], [1155, ALT.top + 22], [845, ALT.top + 22]], '#7a67bf', 8);
  poly([[825, ALT.top + 22], [1175, ALT.top + 22], [1175, ALT.top], [825, ALT.top]], '#ffd60a', 7);
  crown(1000, 1205, 80);
}
function floorGroup(t, n, shake, fl = 0) {
  servo2(0, DM.s1, 1350 + fl, t, { face: -1, armL: [1.7, -.3] });
  boneco('paulo', DM.paulo, 1350 - fl, { scale: S, outfit: OUT.paulo, tt: t, face: -1, armL: [.3, .2], armR: [.3, .2], jump: shake ? -Math.abs(Math.sin(t * 22)) * 20 * shake : 0 });
  boneco('ciclope', DM.cic, 1350 + fl, { scale: S, outfit: OUT.ciclope, tt: t, face: -1, talk: sayAmp('ciclope'), tilt: n === 'deny' && sayAmp('ciclope') > .05 ? Math.sin(t * 14) * .12 : n === 'resenha' ? -.08 : 0, armL: n === 'danone' ? [2.2, .5] : n === 'deny' && t > wt('provar', 'deny') - .2 ? [2.0, .4] : [.3, .2], armR: [.3, .2], jump: shake ? -Math.abs(Math.sin(t * 21)) * 20 * shake : 0 });
  servo2(1, DM.s2, 1350 - fl, t, { face: -1, armL: [1.7, -.3] });
}

// ---------- direção ----------
function direct2(t) {
  const sc = TL.scenes.find(s => t >= s.t0 && t < s.t1) || TL.scenes[TL.scenes.length - 1], n = sc.scene, u = t - sc.t0;

  if (n === 'reveal') {
    garageSet(t, { cx: 660, zoom: lerp(3.0, 3.5, ease(u / 2.5)), ay: 1350, sy: 1330 }, () => {
      car2d(220, 1350, '#2b6cb0', { tt: t });
      boneco('paulo', 590, 1350, { scale: S, outfit: OUT.paulo, talk: talk(t), tt: t, face: 1, armR: [2.4 + Math.sin(t * 7) * .3, .2], armL: [.6 + Math.sin(t * 5) * .2, .8] });
      boneco('ciclope', 740, 1350, { scale: S, outfit: OUT.ciclope, tt: t, face: -1, armL: [.3, .2], armR: [.3, .2], tilt: -.05 - ease((u - 1.2) / .5) * .08 });
    });
    return;
  }

  if (n === 'king') {
    const te = wt('enaldinho', 'king');
    X.fillStyle = '#1b1430'; X.fillRect(0, 0, W, H);
    for (let i = 0; i < 30; i++) starAt(rnd(i) * W, rnd(i + 9) * 1200, 5 + rnd(i + 3) * 6, `rgba(255,214,10,${.2 + .3 * rnd(i + 5)})`);
    // tabuleiro grande
    X.save(); X.translate(540, 1150);
    for (let i = 0; i < 8; i++) for (let j = 0; j < 3; j++) { X.fillStyle = (i + j) % 2 ? '#d9c3a0' : '#8a5a2b'; X.fillRect(-520 + i * 130, j * 90, 130, 90); }
    X.lineWidth = 10; X.strokeStyle = INK; X.strokeRect(-520, 0, 1040, 270);
    // peão do Mago (pequeno)
    X.save(); X.translate(-300, 60); X.scale(.9, .9); poly([[-70, 0], [70, 0], [50, -40], [25, -60], [-25, -60], [-50, -40]], '#f5f1e6', 8); poly([[-25, -60], [25, -60], [12, -130], [-12, -130]], '#f5f1e6', 7);
    head('davy', 0, -120, 190, 0, 0); wizardHat(0, -120 - 190 * .62, 100, -.08, t); X.restore();
    // rei: "?" vira o Enaldinho
    const k = spring((t - te + .15) / .45), shake = t > te - .15 && t < te + .3 ? Math.sin(t * 80) * 8 : 0;
    X.save(); X.translate(220 + shake, 80);
    poly([[-120, 0], [120, 0], [90, -60], [70, -280], [100, -360], [-100, -360], [-70, -280], [-90, -60]], '#1d1a26', 9);
    if (k <= 0) { poly([[-100, -360], [-100, -430], [-50, -395], [0, -455], [50, -395], [100, -430], [100, -360]], '#ffd60a', 8); X.font = '900 150px Arial Black, Arial'; X.textAlign = 'center'; X.fillStyle = '#ffd60a'; X.fillText('?', 0, -130); }
    else { X.save(); X.scale(k, k); head('enaldinho', 0, -330, 330, sayAmp('enaldinho'), Math.sin(t * 3) * .05); crown(0, -330 - 330 * .88, 190); X.restore(); }
    X.restore();
    X.restore();
    if (k > 0) { sparkles(760, 640, 16, (t - te) / .8, 330); glow(760, 850, 500, 'rgba(255,214,10,A)', .35 * clamp(k)); }
    card(['O VERDADEIRO REI'], u / .4, 250, { size: 70 });
    if (k > 0) card(['ENALDINHO'], (t - te) / .4, 420, { size: 110, bg: '#ffd60a', rot: .03 });
    return;
  }

  if (n === 'past') {
    const cam = { cx: lerp(560, 640, ease(u / 5)), zoom: 1.55, ay: 1350, sy: 1300 };
    clubexSet(t, cam, () => {
      for (let i = 0; i < 4; i++) folk(i, 250 + i * 150 + (i > 1 ? 420 : 0), 1350, { tt: t, face: i < 2 ? 1 : -1, hat: null, armL: [.2, .2], armR: [.2, .2] });
      enal(590, 1350, t, { armR: [2.6, .1], armL: [.3, .3], talk: talk(t, .6), face: 1 });
    });
    sepia(.85);
    card(['67 ANOS ATRÁS'], u / .4, 260, { size: 90, bg: '#f4e3c1' });
    stamp('REGRA DO REI', (t - wt('resenhar', 'past')) / .35, 540, 430, '#8a2a0c', -.08, 70);
    for (let i = 0; i < 6; i++) { X.fillStyle = 'rgba(60,40,20,.25)'; X.fillRect(rnd(i + Math.floor(t * 12)) * W, 0, 3, H); }
    return;
  }

  if (n === 'aura' || n === 'zap') {
    if (n === 'aura') {
      const ta = wt('aura', 'aura'), ka = clamp((t - ta + .3) / 1.0);
      const cam = { cx: 600, zoom: lerp(1.55, 1.7, ease(u / 5)), ay: 1350, sy: 1340 };
      clubexSet(t, cam, () => {
        for (let i = 0; i < 6; i++) { const x = 240 + i * 140; folk(i, x, 1350, { tt: t, jump: -Math.abs(Math.sin(t * 7 + i)) * 26, armL: [2.6 + Math.sin(t * 7 + i) * .3, .2], armR: [2.6 - Math.sin(t * 7 + i) * .3, .2], face: i % 2 ? 1 : -1 });
          if (ka > 0) auraWisp(x, 1180, 600 + Math.sin(i) * 60, 300, t, i, 'rgba(190,120,255,A)', 22 * ka); }
      });
      if (ka > 0) for (let i = 0; i < 6; i++) { const k = (t * .6 + i / 6) % 1; X.save(); X.globalAlpha = Math.sin(k * Math.PI) * ka; X.translate(120 + i * 170, 1250 - k * 900); X.rotate(-.1 + i * .04);
        X.font = '900 54px Arial Black, Arial'; X.textAlign = 'center'; X.lineWidth = 10; X.strokeStyle = INK; X.strokeText('+1000 AURA', 0, 0); X.fillStyle = '#d0a8ff'; X.fillText('+1000 AURA', 0, 0); X.restore(); }
      return;
    }
    // zap: o Enaldinho suga a aura e monta o "zap"
    const tz = wt('zap', 'zap'), pct = clamp((t - SC('zap').t0) / (tz - SC('zap').t0 + .4)) * .67;
    X.fillStyle = '#120a22'; X.fillRect(0, 0, W, H);
    for (let i = 0; i < 6; i++) auraWisp(rnd(i) * W, 1950, 540, 640, t, i, 'rgba(190,120,255,A)', 30);
    withCam({ cx: 540, zoom: 2.4, ay: 1350, sy: 1520 }, () => {
      poly([[380, 1350], [700, 1350], [700, 1100], [660, 1060], [420, 1060], [380, 1100]], '#3c096c', 8); // trono
      enal(540, 1350, t, { sit: 1, armL: [2.5 + Math.sin(t * 6) * .2, .1], armR: [2.5 - Math.sin(t * 6) * .2, .1], talk: sayAmp('enaldinho') });
    });
    zapFig(540, 900, .6, pct, t);
    return;
  }

  if (n === 'roof') {
    const tq = wt('quebraram', 'roof'), te = wt('energético', 'roof'), br = t - tq;
    const cam = blendCam({ cx: 650, zoom: 2.4, ay: 1350, sy: 1330 }, { cx: 650, zoom: 1.35, sy: 1380 }, ease((t - tq + .6) / .6))
    const kd = closeOn('davy3'), cam2 = blendCam(cam, { cx: 680, zoom: 3.2, sy: 1650 }, kd);
    if (br > 0 && br < .5) SHK = 1;
    X.save(); if (br > 0 && br < .6) X.translate((rnd(Math.floor(t * 30)) - .5) * 50, (rnd(Math.floor(t * 30) + 3) - .5) * 50);
    garageSet(t, cam2, () => {
      // teto
      X.fillStyle = '#3a2a22'; if (br <= 0) X.fillRect(-900, 560, 2800, 90); else { X.fillRect(-900, 560, 1400, 90); X.fillRect(820, 560, 1100, 90); }
      for (let i = -8; i < 20; i++) stroke([[i * 120, 560], [i * 120, 650]], 4, 'rgba(0,0,0,.5)');
      car2d(220, 1350, '#2b6cb0', { tt: t });
      const fear = br > 0;
      boneco('paulo', 590, 1350, { scale: S, outfit: OUT.paulo, talk: br < 0 ? talk(t) : 0, tt: t, face: 1, armR: fear ? [2.8, .3] : [2.4, .2], armL: fear ? [2.8, .3] : [.4, .3], jump: fear && br < .4 ? -40 : 0 });
      boneco('ciclope', 740, 1350, { scale: S, outfit: OUT.ciclope, tt: t, face: -1, armL: fear ? [2.8, .3] : [.3, .2], armR: fear ? [2.8, .3] : [.3, .2], jump: fear && br < .4 ? -40 : 0 });
      if (br > 0) {
        for (let i = 0; i < 10; i++) { const k = br * 1.3 - rnd(i) * .2; if (k > 0) { const y = Math.min(1350, 600 + k * k * 1600), x = 520 + rnd(i + 4) * 300 + (rnd(i) - .5) * k * 200;
          X.save(); X.translate(x, y - 20); X.rotate(k * 6 * (rnd(i) - .5)); poly([[-30, -20], [30, -14], [26, 18], [-24, 22]], '#4a362c', 5); X.restore(); } }
        for (let i = 0; i < 3; i++) { const k = clamp((br - .1 - i * .15) / .5), y = lerp(500, 1350, k * k), x = 560 + i * 120;
          servo2(i, x, y, t, { face: i % 2 ? 1 : -1, armL: [2.9, .2], armR: [2.9, .2], });
          if (k >= 1) { X.save(); X.globalCompositeOperation = 'lighter'; for (let j = 0; j < 3; j++) { const a = t * 20 + j * 2 + i; stroke([[x + Math.cos(a) * 60, 1250 + Math.sin(a) * 80], [x + Math.cos(a + .5) * 90, 1200 + Math.sin(a + 1) * 90]], 5, 'rgba(120,255,120,.8)'); } X.restore(); } }
        puff(650, 640, br / 1.4, 140);
      }
    });
    X.restore();
    if (t > te - .2 && kd < .3) { const k = (t - te + .2) / .4; bubble(540, 400, 720, 420, -100, 280, k, () => {
      for (let i = 0; i < 3; i++) energyCan(-220 + i * 220, 20 + Math.sin(t * 8 + i) * 8, 1.5, Math.sin(t * 6 + i) * .2);
      X.font = '900 50px Arial Black, Arial'; X.textAlign = 'center'; X.fillStyle = INK; X.fillText('8g DE PROTEÍNA', 0, 180); }); }
    return;
  }

  if (n === 'taken') {
    X.fillStyle = '#0f1433'; X.fillRect(0, 0, W, H);
    nightSky(t, 0);
    const walk = u * 120;
    withCam({ cx: 700 + walk * .6, zoom: 1.5, ay: 1350, sy: 1380 }, () => {
      // morro com a alta cúpula
      poly([[300, 1350], [700, 900], [1500, 860], [2100, 1350]], '#1c2a4a', 8);
      poly([[880, 900], [1380, 900], [1380, 700], [880, 700]], '#4a3a8c', 8);
      X.beginPath(); X.ellipse(1130, 700, 260, 230, 0, Math.PI, 2 * Math.PI); X.fillStyle = '#5d4aa8'; X.fill(); X.lineWidth = 9; X.strokeStyle = INK; X.stroke();
      starAt(1130, 560, 50, '#ffd60a'); stroke([[1130, 470], [1130, 400]], 8); for (let i = 0; i < 4; i++) { X.fillStyle = '#ffd98a'; X.fillRect(920 + i * 115, 770, 50, 70); }
      glow(1130, 600, 400, 'rgba(160,120,255,A)', .3);
      X.fillStyle = '#26324f'; X.fillRect(-1000, 1350, 4000, 800);
      const x0 = 380 + walk;
      servo2(0, x0 - 170, 1350, t, { face: 1, walk: 1, phase: t * 9, armR: [1.6, -.2] });
      boneco('paulo', x0, 1350, { scale: S, outfit: OUT.paulo, tt: t, face: 1, walk: 1, phase: t * 9 + 1, armL: [2.9, .1], armR: [2.9, .1] });
      boneco('ciclope', x0 + 150, 1350, { scale: S, outfit: OUT.ciclope, tt: t, face: 1, walk: 1, phase: t * 9 + 2, armL: [2.9, .1], armR: [2.9, .1] });
      servo2(1, x0 + 310, 1350, t, { face: 1, walk: 1, phase: t * 9 + 3, armL: [1.6, -.2] });
    });
    card(['A ALTA CÚPULA'], (t - wt('alta', 'taken')) / .4, 280, { size: 80, bg: '#d0a8ff' });
    return;
  }

  // ---- salão da cúpula ----
  if (['dome', 'laugh', 'resenha', 'danone', 'deny', 'shake', 'edu', 'twist'].includes(n)) {
    const tEnal = n === 'dome' ? wt('enaldinho', 'dome') : -1;
    const laugh = n === 'laugh' ? 1 : 0;
    let cam = { ...DOMECAM };
    if (n === 'dome') cam = blendCam({ cx: 1040, zoom: 2.6, ay: 1350, sy: 1250 + 260 * 2.6 }, DOMECAM, ease((t - tEnal + .3) / .9));
    if (n === 'laugh') { const z = lerp(3.0, 3.6, ease(u / 3)); cam = { cx: 990, zoom: z, ay: 1350, sy: 950 + 370 * z }; }
    if (n === 'resenha') { const tf = wt('faltava', 'resenha'); cam = blendCam(DOMECAM, { cx: 1390, zoom: 3.2, sy: 1450 }, ease((t - tf + .2) / .6)); }
    
    if (n === 'deny') { // o Ciclope nega (close nele), depois a câmera sobe até o Enaldinho
      const te = wt('enaldinho', 'deny'), ke = ease((t - te + .3) / .6), zl = 3.0;
      cam = blendCam(blendCam(DOMECAM, { cx: DM.cic, zoom: 3.2, sy: 1450 }, ease(clamp((t - SC('deny').t0) / .5)) * (1 - ke)), { cx: 990, zoom: zl, sy: 950 + 370 * zl }, ke); }
    if (n === 'twist') { const z = lerp(2.6, 4.6, ease(u / 3.2)); cam = { cx: TUBX, zoom: z, ay: 1350, sy: 1050 + 300 * z }; }
    const shake = n === 'shake' ? clamp((t - wt('tremer', 'shake') + .8) / .8) : n === 'edu' ? clamp(1 - u / 1.2) : 0;
    const tL = n === 'edu' ? wt('luz', 'edu') : 1e9, tEdu = n === 'edu' ? wt('lendário', 'edu') : 1e9;
    domeSet(t, cam, () => {
      altar();
      boneco('davy', MAGX, ALT.top, { scale: S * 1.25, outfit: 'mago', tt: t, face: 1, wand: 1, armL: [.3, .3], armR: [2.0 + Math.sin(t * 3) * .15, .5], jump: shake ? -Math.abs(Math.sin(t * 20)) * 20 * shake : 0 });
      if (n !== 'twist') {
        tub(TUBX, ALT.top, TS, t, false);
        enal(TUBX, TGP, t, { sit: 1, cape: false, talk: laugh ? .5 + .5 * Math.abs(Math.sin(t * 16)) : n === 'resenha' || n === 'danone' ? talk(t) : sayAmp('enaldinho'),
          tilt: laugh ? Math.sin(t * 16) * .12 - .1 : 0, armL: laugh ? [2.4, .6] : [1.3, .9], armR: n === 'resenha' && t > wt('ciclope', 'resenha') - .2 ? [1.75, -.1] : laugh ? [2.4, .6] : [1.3, .9] });
        tub(TUBX, ALT.top, TS, t, true);
      } else {
        tub(TUBX, ALT.top, TS, t, false);
        // ...ou era o que eles pensavam: o rosto sobe devagar da Nutella, só os olhos aparecem
        const k = ease((u - 1.2) / 1.4), hy = lerp(ALT.top - 230 * TS + .96 * 430 * S * BIG, ALT.top - 230 * TS + .44 * 430 * S * BIG, k);
        if (k > 0) { X.save(); X.beginPath(); X.rect(TUBX - 200, 0, 400, ALT.top - 230 * TS); X.clip(); head('lucas', TUBX, hy, 430 * S * BIG, sayAmp('lucas'), 0); X.restore(); }
        tub(TUBX, ALT.top, TS, t, true);
      }
      floorGroup(t, n, shake);
      if (n === 'laugh') { qmarks(MAGX, ALT.top - 330, t, (u - .8) / .4); qmarks(DM.cic - 50, 1110, t, (u - 1.1) / .4); }
      if (n === 'resenha' && t > wt('faltava', 'resenha')) { X.save(); X.globalCompositeOperation = 'lighter'; X.fillStyle = 'rgba(255,240,180,.25)'; X.beginPath(); X.moveTo(DM.cic - 30, 300); X.lineTo(DM.cic - 140, 1360); X.lineTo(DM.cic + 140, 1360); X.lineTo(DM.cic + 30, 300); X.fill(); X.restore(); }
      if (n === 'edu' && t > tL - .2) { // feixe de luz e o Games Edu descendo
        const k = clamp((t - tL + .2) / .5), d = ease((t - tEdu + .3) / 1.2);
        X.save(); X.globalCompositeOperation = 'lighter'; X.fillStyle = `rgba(255,250,210,${.55 * k})`; X.beginPath(); X.moveTo(680, 0); X.lineTo(615, 1380); X.lineTo(815, 1380); X.lineTo(750, 0); X.fill(); X.restore();
        if (d > 0) { const y = lerp(700, 1350, d); edu(EDUX, y, t, { armL: [2.4, .3], armR: [2.4, .3], face: 1, talk: sayAmp('gamesedu') }); sparkles(EDUX, y - 100, 12, ((t - tEdu) % 1.2) / 1.2, 240); }
      }
    }, { shake, dust: shake, cracks: n === 'shake' ? shake : n === 'edu' ? 1 : 0 });
    if (n === 'dome' && t > tEnal - .2) { card(['A BANHEIRA DE NUTELLA'], (t - wt('banheira', 'dome')) / .4, 300, { size: 64 }); }
    if (n === 'resenha') { const ts = wt('super', 'resenha'); if (t < wt('faltava', 'resenha')) card(['SUPER RESENHA'], (t - ts) / .4, 320, { size: 96, bg: '#ff7ad9', rot: .03 });
      else card(['SÓ FALTAVA:', 'O CICLOPE'], (t - wt('faltava', 'resenha')) / .4, 330, { size: 80, cols: [INK, '#e85d3a'] }); }
    if (n === 'danone') { // raio-X do Ciclope → Danonão Grosso → zap
      const ti = wt('ingredientes', 'danone'), td = wt('danonão', 'danone'), tz = wt('zap', 'danone');
      bubble(540, 470, 960, 680, 260, 420, (u - .2) / .4, () => {
        X.fillStyle = '#0c1f33'; X.fillRect(-460, -320, 920, 640);
        X.save(); X.translate(-280, 260); X.scale(1.3, 1.3); X.globalAlpha = .9; boneco('ciclope', 0, 0, { scale: S * 1.4, outfit: { shirt: '#2a6f97', pants: '#2a6f97' }, tt: t, face: 1 }); X.restore();
        const items = ['🥛', '🍓', '🧂', '💪'];
        X.font = '60px serif'; X.textAlign = 'center'; X.textBaseline = 'middle';
        items.forEach((e, i) => { const k = clamp((t - ti - i * .25) / .3); if (k > 0) { X.save(); X.globalAlpha = k; X.fillText(e, -280 + (i % 2 ? 40 : -40), -110 + i * 60); X.restore(); } });
        const kd = clamp((t - td + .2) / .5);
        if (kd > 0) { for (let i = 0; i < 4; i++) { const k = ((t * 1.2 + i * .25) % 1); X.save(); X.globalAlpha = 1 - k; X.font = '50px serif'; X.fillText(items[i], lerp(-240, 120, k), lerp(-60 + i * 30, -20, k)); X.restore(); }
          X.save(); X.translate(160, 0); X.scale(spring(kd), spring(kd)); bigPot(0, 0, .8); X.restore(); }
        const kz = clamp((t - tz + .2) / .4); if (kz > 0) { X.save(); X.translate(340, -120); X.scale(spring(kz), spring(kz)); zapFig(0, 0, .2, .67, t, 0); X.restore(); }
      });
    }
    if (n === 'edu' && t > tEdu) card(['GAMES EDU', 'REI DOS DANONES'], (t - tEdu) / .4, 330, { size: 80, bg: '#ffd60a', cols: [INK, '#d00059'] });
    if (n === 'edu' && t > tL - .2 && t < tL + .3) { X.fillStyle = `rgba(255,252,230,${1 - (t - tL + .2) / .5})`; X.fillRect(0, 0, W, H); }
    if (n === 'twist') { X.fillStyle = `rgba(0,0,0,${.35 * ease(u / 2)})`; X.fillRect(0, 0, W, H); }
    return;
  }

  if (n === 'clash' || n === 'rip' || n === 'doom') {
    const tR = wt('rajada', 'clash'), tLz = wt('torre', 'clash'), tc = SC('rip').t0;
    const tDest = n === 'doom' ? wt('destino', 'doom') : 1e9, tDer = n === 'doom' ? wt('derrotando', 'doom') : 1e9;
    const void_ = n === 'rip' ? ease((t - wt('matéria', 'rip')) / 1.2) : n === 'doom' ? 1 : 0;
    const shake = n === 'rip' ? clamp(1 - (t - tc) / 1.5) : 0;
    let cam = { ...DOMECAM, zoom: n === 'clash' ? lerp(1.25, 1.32, ease(u / 6)) : 1.25 };
    if (n === 'clash') { cam = blendCam(cam, { cx: EDUX + 160, zoom: 2.0, sy: 1560 }, closeOn('gamesedu')); cam = blendCam(cam, { cx: TUBX, zoom: 2.6, sy: 900 + 370 * 2.6 }, closeOn('enaldinho')); cam = blendCam(cam, { cx: MAGX - 40, zoom: 2.8, sy: 900 + 370 * 2.8 }, closeOn('davy')); }
    const kR = clamp((t - tR) / .8), kL = clamp((t - tLz) / .5);
    // rajada de fuscão preto (do Games Edu, embaixo) x torre de bolacha (do Enaldinho, lá em cima no altar)
    const [ax, ay] = EDU_HAND, [bx, by] = ENAL_HAND, meet = .55 + Math.sin(t * 9) * .03;
    const front = t < tLz ? kR * .95 : lerp(.95, meet, kL);
    const blast = () => {
      if (t > tR) for (let i = 0; i < 12; i++) { const f = ((t - tR) * 1.6 + i / 12) % 1 * front; if (f < .04) continue;
        beetle(lerp(ax, bx, f) + Math.sin(i * 2.3 + t * 8) * 18, lerp(ay, by, f) + Math.cos(i * 1.7 + t * 7) * 18, .26 + rnd(i) * .12, -.78 + Math.sin(t * 10 + i) * .2); }
      if (kL > 0) { const len = Math.hypot(ax - bx, ay - by) * (1 - meet) * kL; X.save(); X.translate(bx, by); X.rotate(Math.atan2(-(ay - by), -(ax - bx))); X.scale(.5, .5); oreoTower(0, -len / .5, 0, 190, t); X.restore(); }
      if (t > tLz + .4) { const mx = lerp(ax, bx, meet), my = lerp(ay, by, meet); glow(mx, my, 130, 'rgba(255,220,120,A)', .8);
        for (let i = 0; i < 10; i++) { const a2 = rnd(i + Math.floor(t * 15)) * 6.28, r = 25 + rnd(i) * 70; stroke([[mx, my], [mx + Math.cos(a2) * r, my + Math.sin(a2) * r]], 3, 'rgba(255,240,150,.9)'); } }
    };
    const enalArm = { face: -1, sit: 1, cape: false, armL: [1.25, -.5], armR: [1.3, .9], talk: sayAmp('enaldinho') };
    if (void_ < 1) domeSet(t, cam, () => {
      altar();
      boneco('davy', MAGX, ALT.top, { scale: S * 1.25, outfit: 'mago', tt: t, face: -1, wand: 1, armL: [2.8, .3], armR: [2.8, .3] });
      tub(TUBX, ALT.top, TS, t, false); enal(TUBX, TGP, t, enalArm); tub(TUBX, ALT.top, TS, t, true);
      floorGroup(t, n, shake);
      edu(EDUX, 1350, t, { face: 1, armR: [2.2, -.2], armL: [.5, .4], talk: sayAmp('gamesedu') });
      if (n === 'clash') blast();
    }, { shake, dust: shake });
    else { X.fillStyle = '#0a0418'; X.fillRect(0, 0, W, H); }
    if (void_ > 0) { // espaço-tempo desintegrado: vazio roxo com estrelas girando e pedaços da cúpula flutuando
      X.save(); X.globalAlpha = void_; X.fillStyle = '#12052e'; X.fillRect(0, 0, W, H);
      for (let i = 0; i < 70; i++) { const a = rnd(i) * 6.28 + t * (.2 + rnd(i + 1) * .3), r = 100 + rnd(i + 2) * 900; starAt(540 + Math.cos(a) * r, 860 + Math.sin(a) * r * .9, 4 + rnd(i + 3) * 8, i % 3 ? '#fff' : '#d0a8ff'); }
      for (let i = 0; i < 6; i++) { X.save(); X.translate(150 + i * 160, 300 + Math.sin(t + i) * 60 + (i % 2) * 900); X.rotate(t * .3 + i); poly([[-60, -30], [50, -40], [70, 30], [-40, 45]], '#3a2a72', 6); X.restore(); }
      X.restore();
      withCam(DOMECAM, () => {
        const fl = Math.sin(t * 2) * 20;
        X.save(); X.translate(0, -fl * .6); X.rotate(Math.sin(t * .7) * .02); altar(); X.restore();
        boneco('davy', MAGX, ALT.top - fl * .6, { scale: S * 1.25, outfit: 'mago', tt: t, face: -1, armL: [2.8, .3], armR: [2.8, .3], tilt: Math.sin(t) * .2 });
        tub(TUBX, ALT.top - fl * .6, TS, t, false);
        if (t < tDer + .2) enal(TUBX, TGP - fl * .6, t, { ...enalArm, tilt: Math.sin(t * 1.3) * .2 });
        tub(TUBX, ALT.top - fl * .6, TS, t, true);
        if (t >= tDer + .2) { const k = ease((t - tDer - .2) / .7); enal(lerp(TUBX, 1180, k), lerp(TGP, 900, k) - Math.sin(k * Math.PI) * 160, t, { face: -1, tilt: k * 2.4, armL: [2.8, .3], armR: [2.8, .3] }); }
        floorGroup(t, n, 0, fl);
        edu(EDUX, 1350 - fl, t, { face: 1, armR: [2.2, -.2], armL: [.5, .4], tilt: -Math.sin(t) * .15 });
        if (n === 'doom' && t > tDest - .4) {
          const kp = ease((t - tDest + .4) / .6), px = 745, py = 900;
          X.save(); X.globalCompositeOperation = 'lighter'; for (let i = 0; i < 4; i++) { X.beginPath(); X.ellipse(px, py, (150 - i * 22) * kp, (230 - i * 30) * kp, 0, 0, 7); X.lineWidth = 12; X.strokeStyle = `rgba(80,255,140,${.6 - i * .12})`; X.stroke(); } X.restore();
          const ke = ease((t - tDest) / .8); if (ke > 0) destino(px, lerp(1000, 1100, ke), t, { face: 1, armR: t > tDer - .5 ? [2.2, -.2] : [.5, .4], armL: [.5, .4] });
          if (t > tDer - .5 && t < tDer + .6) { const kb = clamp((t - tDer + .5) / .5), sx = px + 45, sy2 = 995; X.save(); X.globalCompositeOperation = 'lighter'; X.lineCap = 'round';
            for (let i = 0; i < 3; i++) { X.beginPath(); X.moveTo(sx, sy2); for (let j = 1; j <= 8; j++) X.lineTo(lerp(sx, ENAL_HAND[0] + 20, j / 8 * kb) + (rnd(j + i * 5 + Math.floor(t * 20)) - .5) * 30, lerp(sy2, ENAL_HAND[1] - 30, j / 8 * kb) + (rnd(j + i * 9 + Math.floor(t * 20)) - .5) * 30); X.lineWidth = 9 - i * 2; X.strokeStyle = 'rgba(120,255,160,.9)'; X.stroke(); } X.restore(); }
        }
      });
    }
    if (n === 'clash') {
      if (t < tLz) card(['RAJADA DE FUSCÃO PRETO'], (t - tR) / .4, 260, { size: 56 });
      if (t > tLz) card(['TORRE DE OREO', '100 CAMADAS'], (t - tLz) / .4, 280, { size: 64, bg: '#f5f1e6', rot: .03 });
      if (t > wt('toneladas', 'clash') - .3) card(['16 TONELADAS!'], (t - wt('toneladas', 'clash') + .3) / .4, 500, { size: 76, bg: '#ff4d6d', rot: -.04 });
    }
    if (n === 'rip') { const tcol = SC('rip').say0, kf = (t - tcol) / .5;
      if (kf > 0 && kf < 1) { X.fillStyle = `rgba(255,255,255,${1 - kf})`; X.fillRect(0, 0, W, H); }
      const kc = clamp((t - tcol) / .6); if (kc > 0) { X.save(); X.lineCap = 'round'; for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28 + .3; let x = 540, y = 860; X.beginPath(); X.moveTo(x, y);
          for (let j = 0; j < 6; j++) { x += Math.cos(a + (rnd(i * 7 + j) - .5)) * 160 * kc; y += Math.sin(a + (rnd(i * 7 + j) - .5)) * 160 * kc; X.lineTo(x, y); }
          X.lineWidth = 10; X.strokeStyle = '#fff'; X.stroke(); X.lineWidth = 4; X.strokeStyle = INK; X.stroke(); } X.restore(); }
      if (void_ > 0 && void_ < 1) { const d = 18 * (1 - void_); X.save(); X.globalCompositeOperation = 'lighter'; X.globalAlpha = .35; X.drawImage(C, d, 0); X.drawImage(C, -d, 0); X.restore(); }
    }
    if (n === 'doom') { if (t > tDest) card(['DOUTOR DESTINO'], (t - tDest) / .4, 280, { size: 90, bg: '#7bd389' });
      if (t > tDer + .3) stamp('DERROTADO!', (t - tDer - .3) / .35, 540, 450, '#d62828', -.1, 90); }
    return;
  }

  if (n === 'cta' || n === 'cta_ig') { // chamada para a comunidade de ofertas
    X.fillStyle = '#0d1b2a'; X.fillRect(0, 0, W, H);
    for (let i = 0; i < 40; i++) starAt(rnd(i) * W, rnd(i + 9) * H, 6 + rnd(i + 3) * 8, `rgba(255,255,255,${.15 + .3 * rnd(i + 5)})`);
    for (let i = 0; i < 14; i++) { const y = ((t * 60 + rnd(i) * H) % (H + 100)) - 50; starAt(rnd(i + 20) * W, y, 8, 'rgba(255,214,10,.5)'); }
    const ki = spring(u / .45), bob = Math.sin(t * 3) * 14;
    if (ki > 0) { X.save(); X.translate(330, 430 + bob); X.scale(ki * .8, ki * .8); // Telegram
      X.beginPath(); X.arc(0, 0, 170, 0, 7); X.fillStyle = '#2aabee'; X.fill(); X.lineWidth = 14; X.strokeStyle = INK; X.stroke();
      X.rotate(-.18); poly([[-95, 5], [100, -75], [55, 95], [15, 40]], '#fff', 9); poly([[15, 40], [100, -75], [-5, 85]], '#cfe9f7', 7); X.restore(); }
    const kw = spring((t - wt('whatsapp', n) + .3) / .45);
    if (kw > 0) { X.save(); X.translate(750, 430 - bob); X.scale(kw * .8, kw * .8); // WhatsApp
      X.beginPath(); X.arc(0, 0, 170, 0, 7); X.fillStyle = '#25d366'; X.fill(); X.lineWidth = 14; X.strokeStyle = INK; X.stroke();
      X.beginPath(); X.arc(0, -8, 95, 0, 7); X.moveTo(-60, 60); X.lineTo(-95, 100); X.lineTo(-20, 80); X.fillStyle = '#fff'; X.fill(); X.lineWidth = 9; X.stroke();
      X.save(); X.translate(0, -8); X.rotate(.6); X.fillStyle = '#25d366'; X.beginPath(); X.roundRect(-22, -48, 44, 96, 16); X.fill(); X.restore(); X.restore(); }
    card(['COMUNIDADE DE OFERTAS', 'NO TELEGRAM', 'E NO WHATSAPP'], (t - wt('comunidade', n) + .2) / .4, 780, { size: 62, cols: [INK, '#1b8ad3', '#128c4a'] });
    card(['LINK NA DESCRIÇÃO'], (t - wt('link', n) + .2) / .4, 1040, { size: 80, bg: '#ffd60a', rot: .03 });
    if (n === 'cta_ig') card(['COMENTA "EU QUERO"'], (t - wt('comentar', n) + .2) / .4, 1250, { size: 74, bg: '#ff4d8d', fg: '#fff', rot: -.04 });
    return;
  }

  if (n === 'part3') {
    X.fillStyle = '#100c1e'; X.fillRect(0, 0, W, H);
    for (let i = 0; i < 40; i++) starAt(rnd(i) * W, rnd(i + 9) * H, 6 + rnd(i + 3) * 8, `rgba(255,214,10,${.3 + .5 * rnd(i + 5)})`);
    card(['CONTINUA…'], u / .4, 760, { size: 90 });
    card(['PARTE 3'], (u - .4) / .4, 960, { size: 150, bg: '#ffd60a', rot: .03 });
    return;
  }
}
