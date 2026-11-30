// EP13 animation: 3D sets (world3d.js) + 2D characters (human.js) on top. window.renderFrame(t) draws the frame at time t.
const TL = await (await fetch('timeline.json')).json();
const WORDS = await (await fetch('audio/words.json')).json();
const SEG = n => TL.segs.find(s => s.scene === n);
const T0 = n => SEG(n).start, TE = n => SEG(n).start + SEG(n).dur;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ss = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const lerp = (a, b, k) => a + (b - a) * k;
const ease = k => k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
const W0 = (pre, seg) => { const w = WORDS.find(w => w.seg === seg && w.text.toLowerCase().startsWith(pre)); if (!w) console.log('palavra não achada', pre, seg); return w ? w.t0 : 0; };
const SCR = { x: SW / 2, y: SH / 2, z: 1 };
const GL = document.getElementById('gl');
const hash = (n) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
function textOut(str, x, y, size, fill, opt = {}) { main.save(); main.setTransform(1, 0, 0, 1, 0, 0); main.translate(x, y); if (opt.rot) main.rotate(opt.rot); if (opt.s) main.scale(opt.s, opt.s); main.globalAlpha = opt.a ?? 1; main.textAlign = opt.align || 'center'; main.textBaseline = 'middle'; main.font = `900 ${size}px "Inter Display", Inter`; main.lineJoin = 'round'; main.lineWidth = size * 0.2; main.strokeStyle = '#08061a'; main.strokeText(str, 0, 0); main.fillStyle = fill; main.fillText(str, 0, 0); main.restore(); }
const popS = (k, d = 0.25) => { const x = clamp(k / d); return x < 1 ? Math.max(0.01, x + Math.sin(x * Math.PI) * 0.25) : 1; };
function fade(a, col = '0,0,0') { if (a <= 0) return; main.save(); main.setTransform(1, 0, 0, 1, 0, 0); main.fillStyle = `rgba(${col},${a})`; main.fillRect(0, 0, SW, SH); main.restore(); }
const FILA_IMG = new Image(); FILA_IMG.src = 'tenis_nike.png'; await FILA_IMG.decode();
const PRODUCT = { code: '2JUBS1-C8CW' };   // Mercado Livre affiliate code (Nike Revolution 8); the link (meli.la/2QSsVuL) goes in the post description

// ---------- 3D helpers ----------
function setCam(pos, look, fov = 42) { cam3.fov = fov; cam3.updateProjectionMatrix(); cam3.position.set(...pos); cam3.lookAt(...look); cam3.updateMatrixWorld(); }
let RENDERED = false;
function draw3D() { RENDERED = false; main.setTransform(1, 0, 0, 1, 0, 0); main.clearRect(0, 0, SW, SH); }
function render3D() { renderer.render(scene, cam3); RENDERED = true; }
function vanOver() {}
// 3D actors: same list format as before. item: {x, z, who: 'ped'|'back'|'girl'|'girlBack'|'extra'|'extraBack', k, o (2D-style options), lie, ry}
const STYLE = new URLSearchParams(location.search).get('style') || '3d';   // '3d' (all 3D) | '2d' (2D people, 3D set/objects) | 'flat' (2D people + 2D objects: van, bunks, doll)
const PALS = [{ SKIN: '#e2b08a', SKIN_D: '#c08c68', HAIR: '#6a3a1a' }, { SKIN: '#8a5a3a', SKIN_D: '#6a4228', HAIR: '#120c0a' }, { SKIN: '#f0c8a8', SKIN_D: '#d0a688', HAIR: '#c8a060' }, { SKIN: '#b07850', SKIN_D: '#8e5c3a', HAIR: '#2a1a12' }, { SKIN: '#d8a07a', SKIN_D: '#b68058', HAIR: '#3a2418' }];
const GIRL_PAL = { ...UNIFORM, SKIN: '#e6b48e', SKIN_D: '#c49270', HAIR: '#4a2414' };
const RED_PAL = { HOOD: '#c8203a', HOOD_D: '#a01a2e', JEANS: '#c8203a', JEANS_D: '#a01a2e', SKIN: '#d8a07a', HAIR: '#121216' };
function people2D(list) {   // the 2D drawings (human.js), on one layer with a light rim, far ones first; facing away from the camera → back view
  const items = list.map(p => { const [px, py, d] = proj(p.x, p.y || 0, p.z); let back = p.who === 'back' || p.who.endsWith('Back');
    if (p.ry !== undefined && !p.lie) { const vx = cam3.position.x - p.x, vz = cam3.position.z - p.z; back = Math.sin(p.ry) * vx + Math.cos(p.ry) * vz < 0; }
    return { ...p, px, py, d, back }; }).filter(p => p.d > 0.3 && p.d < 140).sort((a, b) => b.d - a.d);
  characters(SCR, () => { for (const p of items) {
    const s = 1.7 * ppm(p.d) / 900, o = { s, ...(p.o || {}) };
    if (o.armRk === 'thumb') o.armR = [180, -540, 170, -660]; if (o.phone) { o.phone = 'R'; o.armR = [150, -480, 160, -560]; }
    if (p.lie) o.tilt = p.lie;
    const yy = p.py - (p.lie ? 120 * s : 0), base = p.who.replace('Back', '');
    const draw = () => p.back ? pedroBack(p.px, yy, o) : pedro(p.px, yy, o);
    if (base === 'ped' || base === 'back') draw();
    else if (base === 'girl') withPal(GIRL_PAL, () => p.back ? pedroBack(p.px, yy, o) : pedro(p.px, yy, { hair: 'long', shoes: 'thin', ...o }));
    else if (base === 'guard') { withPal(RED_PAL, () => pedro(p.px, yy, { ...o, armL: [-120, -470, -40, -440], armR: [120, -470, 60, -420] })); ell(p.px, yy - 760 * s, 100 * s, 118 * s, '#121216', 0, 6 * s);
      g.save(); g.translate(p.px, yy - 430 * s); g.rotate(-0.5); rect(-150 * s, -14 * s, 300 * s, 28 * s, '#1a1a1e', 6 * s, 4 * s); rect(-40 * s, 0, 30 * s, 60 * s, '#1a1a1e', 4 * s, 4 * s); g.restore(); }
    else if (base === 'driver') { withPal(RED_PAL, draw); ell(p.px, yy + (o.sit ? -670 : -760) * s, 100 * s, 118 * s, '#121216', 0, 6 * s); }
    else withPal({ ...UNIFORM, ...PALS[p.k % PALS.length] }, () => p.back ? pedroBack(p.px, yy, o) : pedro(p.px, yy, { hair: p.k % 3 === 1 ? 'long' : undefined, ...o }));
  } }, 'rgba(255,255,255,0.9)', 0);
}
function people(list) {
  if (STYLE === '3d') list = list.filter(p => p.who !== 'guard');
  if (STYLE === 'flat' && cam3.position.x < -200) bunks2D();
  if (STYLE !== '3d') return people2D(list);
  for (const p of list) {
    const H = p.who === 'ped' || p.who === 'back' ? PED3 : p.who.startsWith('girl') ? GIRL3 : EX3[p.k % EX3.length];
    const o = p.o || {}, back = p.who === 'back' || p.who.endsWith('Back');
    let ry = p.ry; if (ry === undefined) { ry = Math.atan2(cam3.position.x - p.x, cam3.position.z - p.z); if (back) ry += Math.PI; }
    const armR = o.phone ? 'phone' : o.armR && o.armR[3] < -600 ? 'up' : o.armRk, look = o.look || [0, 0];
    H.pose({ x: p.x, z: p.z, y: p.y, nod: o.nod, ry, run: Math.min(1, o.walk || 0), phase: o.phase || 0, sit: !!o.sit, seat: o.seat, lie: p.lie, shoes: o.shoes, armR, armL: o.armLk, phone: !!o.phone, look: o.headYaw || 0,
      face: { mouth: o.mouth, brows: o.brows, blink: o.blink, sweat: o.sweat, look, mask: o.mask } });
  }
}
// ---------- the doll: when she faces the field, when she sings ----------
function dollTurn(t) {
  if (t < TL.away1) return 1;
  if (t < TL.away1 + 0.6) return 1 - ease((t - TL.away1) / 0.6);
  if (t < TL.turn - 0.1) return 0;
  if (t < TL.turn + 0.4) return ease((t - TL.turn + 0.1) / 0.5);
  if (t < TL.away2) return 1;
  if (t < TL.away2 + 0.6) return 1 - ease((t - TL.away2) / 0.6);
  return 0;
}
const singing = t => (t > TL.sing1[0] && t < TL.sing1[1]) || (t > TL.sing2[0] && t < TL.sing2[1]);
function drawDoll(t, o = {}) {
  if (STYLE === 'flat') { DOLL.root.visible = false; const [px, py, d] = proj(0, 0, DOLLZ); const tr = dollTurn(t), sway = singing(t) ? Math.sin(t * 2.4) * 0.06 : 0;
    characters(SCR, () => bigDoll(px, py, { s: 18 * ppm(d) / 2000, turn: tr, eyes: tr > 0.9 ? (o.red ? 'red' : 'scan') : null, sway }), 'rgba(255,255,255,0.8)', 0);
    if (singing(t)) { const H = 18 * ppm(d); for (let i = 0; i < 3; i++) { const k = ((t * 0.7 + i / 3) % 1); textOut(i % 2 ? '♪' : '♫', px + (i - 1) * H * 0.18, py - H * (1.0 + k * 0.3), 70, '#ffffff', { a: Math.sin(k * Math.PI) }); } }
    return; }
  const tr = dollTurn(t), sway = singing(t) ? Math.sin(t * 2.4) * 0.08 : 0; poseDoll(tr, o.red ? 'red' : 'scan', sway);
  if (singing(t)) { const [px, py, d] = proj(0, 18.5, DOLLZ), H = 18 * ppm(d); for (let i = 0; i < 3; i++) { const k = ((t * 0.7 + i / 3) % 1); textOut(i % 2 ? '♪' : '♫', px + (i - 1) * H * 0.12 + Math.sin(i * 2 + t * 2) * H * 0.02, py - H * k * 0.2, 70, '#ffffff', { a: Math.sin(k * Math.PI) }); } }
}
// ---------- positions on the field (z along the track: start 0 → finish -30) ----------
const V1 = 1.0;   // running speed while she counts (cartoon pace)
const RUN1_END = TL.turn + 0.05;
function zRun(t, sp = 1) {   // everyone's z: run while she counts (both songs), frozen while she looks
  let z = -sp * V1 * clamp(t - TL.run1, 0, RUN1_END - TL.run1);
  return z;
}
const ZT = zRun(RUN1_END);   // Pedrinho's spot when she turned
const V2 = (ZT + 31.5) / Math.max(0.6, TL.cross + 0.4 - TL.sing2[0]);   // the last run: he reaches the line at "cruzou"
function pedZ(t) { let z = zRun(t); if (t > TL.sing2[0]) z = ZT - V2 * Math.min(t - TL.sing2[0], TL.cross + 0.4 - TL.sing2[0]) - Math.max(0, Math.min(1.0, (t - TL.cross - 0.4) * 2)); return z; }
const running = t => (t > TL.run1 && t < RUN1_END) || (t > TL.sing2[0] && t < TL.cross + 1.0);
const GX = -1.7, PX = 0.9;
const GUARDS = [[-13.1, -3], [-13.1, -11], [-13.1, -19], [-13.1, -27], [13.1, -6], [13.1, -14], [13.1, -22], [13.1, -30]];   // guards in red with plain black masks, against the walls
const GSLIDE = (t) => clamp((t - TL.slip) / 0.7);
function girlZ(t) { return t < TL.slip ? zRun(t) : zRun(TL.slip) - 1.6 * ease(GSLIDE(t)); }
const EXTRAS = [[-6.2, 0.86], [-4.4, 0.78], [-2.9, 1.04], [2.4, 0.92], [3.9, 0.82], [5.5, 0.97], [7.2, 0.74], [-8.2, 0.9], [-5.3, 0.7], [-3.6, 0.95], [3.1, 0.76], [4.7, 1.02], [6.4, 0.84], [8.4, 0.8], [-7.1, 0.93], [9.3, 0.88]].map(([x, sp], k) => ({ x, sp, k }));
const Z0 = k => 0.4 + ((k * 7919) % 13) / 13 * 3.2;   // players don't start in one straight row: 0.4–3.6 m behind the line
const VICT = { 3: 0, 10: 1 };   // extras eliminated after the doll turns (they kept moving): k → index in TL.shots
function extraZ(e, t) { let z = Z0(e.k) - e.sp * V1 * clamp(t - TL.run1, 0, RUN1_END - TL.run1); if (e.k in VICT) return z; if (t > TL.sing2[0]) z = zRun(RUN1_END, e.sp) - V2 * e.sp * 0.8 * clamp(t - TL.sing2[0], 0, 4); return Math.max(z, -34); }
function fieldCrowd(t, opt = {}) {   // the extras + the girl + Pedrinho, front-facing, running/frozen
  const run = running(t), ph = t * 11;
  const L = EXTRAS.map(e => { const v = e.k in VICT ? TL.shots[VICT[e.k]] : null, mov = run || (v && t > TL.run1 && t < v - 0.25);
    if (v && t > v) { const k = clamp((t - v) / 0.35); return { x: e.x, z: extraZ(e, t), ry: Math.PI, who: 'extra', k: e.k, lie: -Math.PI / 2 * ease(k), o: { mouth: 'o', blink: 1, brows: -1 } }; }
    return { x: e.x, z: extraZ(e, t), ry: Math.PI, who: 'extra', k: e.k, o: { walk: mov ? 0.9 : 0, phase: ph + e.k, mouth: mov ? 'o' : 'flat', sweat: !!v && t > TL.turn, armL: mov ? [-170, -470 + Math.sin(ph + e.k) * 40, -150, -380] : undefined } }; });
  L.push(...GUARDS.map(([x, z]) => ({ x, z, who: 'guard', ry: x > 0 ? -Math.PI / 2 : Math.PI / 2 })));
  if (!opt.noGirl) L.push(girlActor(t));
  if (!opt.noPed) L.push({ x: PX, z: pedZ(t), ry: Math.PI, who: 'ped', o: pedPose(t) });
  return L;
}
function girlActor(t) {
  const k = GSLIDE(t);
  if (t < TL.slip) return { x: GX, z: girlZ(t), ry: Math.PI, who: 'girl', o: { walk: running(t) ? 0.9 : 0, phase: t * 11 + 1.3, mouth: 'o' } };
  const lie = lerp(0, -Math.PI / 2, ease(clamp(k * 1.4))) ;
  return { x: GX, z: girlZ(t), ry: Math.PI, who: 'girl', lie, o: { walk: k < 0.5 ? 1.2 : 0, phase: 2.2, mouth: k < 0.6 ? 'scream' : (t > TL.turn ? 'flat' : 'o'), brows: -1, blink: t > TL.turn + 0.3 && t < TE('rug') ? 1 : 0, sweat: t > TL.turn } };
}
function pedPose(t) {
  const run = running(t);
  if (run) return { shoes: 'fila', walk: 1.0, phase: t * 11, mouth: 'smile', look: [0, -0.1], armL: [-180, -470 + Math.sin(t * 11) * 50, -150, -370], armR: [180, -470 - Math.sin(t * 11) * 50, 150, -370] };
  if (t > TL.turn && t < TL.sing2[0]) return { shoes: 'fila', walk: 0.9, phase: TL.turn * 11, mouth: 'flat', brows: -0.5, sweat: true, look: [0, -0.2] };   // frozen mid-stride
  return { shoes: 'fila', mouth: 'smile' };
}

// ---------- 2D bits ----------
function codeCard(cy, a = 1, s = 1) {   // Mercado Livre code card (+ #publi)
  if (a <= 0) return; main.save(); main.setTransform(1, 0, 0, 1, 0, 0); main.globalAlpha = a; main.translate(540, cy); main.scale(s, s);
  main.fillStyle = '#ffe600'; main.strokeStyle = '#08061a'; main.lineWidth = 8; main.beginPath(); main.roundRect(-430, -120, 860, 240, 34); main.fill(); main.stroke();
  main.fillStyle = '#2d3277'; main.font = '900 40px "Inter Display", Inter'; main.textAlign = 'center'; main.textBaseline = 'middle'; main.fillText('COLE NO BUSCADOR DO MERCADO LIVRE:', 0, -62);
  main.fillStyle = '#ffffff'; main.beginPath(); main.roundRect(-330, -26, 660, 100, 22); main.fill(); main.lineWidth = 5; main.stroke();
  main.fillStyle = '#1b1430'; main.font = '900 76px "Inter Display", Inter'; main.fillText(PRODUCT.code, 0, 26);
  main.fillStyle = '#2d3277'; main.font = '800 28px "Inter Display", Inter'; main.fillText('#publi · link de afiliado na descrição', 0, 98); main.restore();
}
function shoeShowcase(t, a, cx = 540, cy = 640, w = 860) {   // the real product photo, floating with a glow
  if (a <= 0) return; main.save(); main.setTransform(1, 0, 0, 1, 0, 0); main.globalAlpha = a;
  const gr = main.createRadialGradient(cx, cy, 40, cx, cy, w * 0.7); gr.addColorStop(0, 'rgba(160,190,255,0.55)'); gr.addColorStop(1, 'rgba(160,190,255,0)'); main.fillStyle = gr; main.fillRect(0, 0, SW, SH);
  const h = w * FILA_IMG.height / FILA_IMG.width, bob = Math.sin(t * 2) * 10; main.translate(cx, cy + bob); main.rotate(-0.06 + Math.sin(t * 1.3) * 0.02); main.scale(popS(a, 1), popS(a, 1));
  main.shadowColor = 'rgba(0,0,0,0.6)'; main.shadowBlur = 40; main.shadowOffsetY = 30; main.drawImage(FILA_IMG, -w / 2, -h / 2, w, h); main.shadowBlur = 0; main.shadowOffsetY = 0;
  const sh = ((t * 0.5) % 1.4) - 0.2;   // light sweep
  main.globalCompositeOperation = 'source-atop'; main.restore();
}
function tag(txt, x, y, k, col = '#7b3fe4') { if (k <= 0) return; const s = popS(k, 0.25); main.save(); main.setTransform(1, 0, 0, 1, 0, 0); main.translate(x, y); main.scale(s, s); main.rotate(-0.04);
  main.font = `900 ${txt.length > 15 ? 36 : 44}px "Inter Display", Inter`; const w = main.measureText(txt).width + 56; main.fillStyle = col; main.strokeStyle = '#08061a'; main.lineWidth = 6; main.beginPath(); main.roundRect(-w / 2, -38, w, 76, 38); main.fill(); main.stroke();
  main.fillStyle = '#fff'; main.textAlign = 'center'; main.textBaseline = 'middle'; main.fillText(txt, 0, 3); main.restore(); }
function eyelids(k) { if (k >= 1) return; main.save(); main.setTransform(1, 0, 0, 1, 0, 0); main.fillStyle = '#000'; const e = SH / 2 * (1 - clamp(k)), ry = SH * 0.55; main.beginPath(); main.ellipse(540, e - ry, 1100, ry, 0, 0, Math.PI * 2); main.fill(); main.beginPath(); main.ellipse(540, SH - e + ry, 1100, ry, 0, 0, Math.PI * 2); main.fill(); main.restore(); }
function blurAll(px) { if (px <= 0.3) return; if (!RENDERED) render3D(); const c = SHK.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, SW, SH); c.drawImage(GL, 0, 0); c.drawImage(main.canvas, 0, 0); main.setTransform(1, 0, 0, 1, 0, 0); main.filter = `blur(${px}px)`; main.drawImage(SHK, 0, 0); main.filter = 'none'; }
function scanSweep(t, a) {   // the doll's yellow scanner light sweeping across the picture
  if (a <= 0) return; main.save(); main.setTransform(1, 0, 0, 1, 0, 0); main.globalCompositeOperation = 'screen'; const x = 540 + Math.sin(t * 1.6) * 520;
  const gr = main.createLinearGradient(x - 220, 0, x + 220, 0); gr.addColorStop(0, 'rgba(255,220,120,0)'); gr.addColorStop(0.5, `rgba(255,220,120,${0.32 * a})`); gr.addColorStop(1, 'rgba(255,220,120,0)'); main.fillStyle = gr; main.fillRect(0, 0, SW, SH); main.restore(); }
function confetti(t, t0) { const k = t - t0; if (k < 0 || k > 3) return; main.save(); main.setTransform(1, 0, 0, 1, 0, 0);
  for (let i = 0; i < 90; i++) { const x = hash(i) * SW, vy = 300 + hash(i + 9) * 500, y = -40 + vy * k - 0 + (hash(i + 3) - 0.5) * 300 * 0, r = k * (3 + hash(i + 5) * 6); main.fillStyle = ['#ffd23f', '#ff4a6a', '#3fd0ff', '#7bff6a', '#ffffff'][i % 5]; main.globalAlpha = 1 - ss(2.2, 3, k);
    main.save(); main.translate(x + Math.sin(k * 3 + i) * 40, y); main.rotate(r); main.fillRect(-10, -5, 20, 10); main.restore(); } main.restore(); }
function screenDraw(mode, t) {   // the dorm's big screen
  const c = SCREEN_CV.getContext('2d'), W = 1024, H = 576; c.fillStyle = '#060a18'; c.fillRect(0, 0, W, H);
  if (mode === 'off') { SCREEN_TEX.needsUpdate = true; return; }
  c.fillStyle = '#0d1a3a'; c.fillRect(0, 0, W, H); c.strokeStyle = '#2a4a8a'; c.lineWidth = 2; for (let y = 0; y < H; y += 6) { c.globalAlpha = 0.25; c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); } c.globalAlpha = 1;
  c.save(); c.translate(W / 2, 170); for (const bx of [-1, 1]) { c.fillStyle = '#d8262c'; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(bx * 70, -70, bx * 130, -30); c.quadraticCurveTo(bx * 140, 30, bx * 110, 50); c.quadraticCurveTo(bx * 60, 30, 0, 0); c.fill(); } c.fillStyle = '#b01e24'; c.beginPath(); c.arc(0, 0, 28, 0, 7); c.fill(); c.restore();   // the red bow logo
  c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.font = '900 64px "Inter Display", Inter';
  if (mode === 'welcome') { c.fillText('BEM-VINDOS AOS JOGOS', W / 2, 330); c.font = '700 40px "Inter Display", Inter'; c.fillStyle = '#9fc4ff'; c.fillText('aguardem instruções', W / 2, 410); }
  else { c.fillStyle = '#ff5a5a'; c.fillText('SOBREVIVAM AOS JOGOS', W / 2, 330); c.fillStyle = '#ffffff'; c.font = '800 46px "Inter Display", Inter'; c.fillText('PARA PODER SAIR DAQUI', W / 2, 410); }
  SCREEN_TEX.needsUpdate = true;
}

// ---------- flat style: 2D van and 2D bunk beds ----------
function van2D(t, vz, door) {
  if (vz > 35) return; const front = !(t < TL.van_stop - 0.1 || t > TL.door_c - 0.15);
  const c3 = new THREE.Vector3(SX + 2.3, 0, vz + 0.6); const [px, py, d] = proj(c3.x, 0, c3.z); if (d < 0.5) return; const s = ppm(d) / 100;   // 1 unit = 1 cm
  const pg = g; g = main; main.save(); main.setTransform(1, 0, 0, 1, 0, 0); main.translate(px, py); main.scale(s, s);
  for (const sx of [-1, 1]) { ell(sx * 75, -40, 38, 40, '#0c0c10', 0, 6); ell(sx * 75, -40, 16, 16, '#5a5e68', 0, 4); }
  rect(-105, -235, 210, 190, '#1c1e26', 18, 7);
  if (front) { rect(-95, -225, 190, 80, '#9fc4e0', 10, 6);
    g.save(); g.beginPath(); g.roundRect(-95, -225, 190, 80, 10); g.clip();   // the driver sits behind the windshield: only head and shoulders show
    withPal(RED_PAL, () => pedro(-45, -92, { s: 0.13, armL: [-120, -470, -60, -470], armR: [120, -470, 60, -470] })); ell(-45, -92 - 760 * 0.13, 14, 16, '#121216', 0, 2);
    g.lineWidth = 6; g.strokeStyle = '#1a1a1e'; g.beginPath(); g.ellipse(-45, -150, 26, 10, 0, Math.PI, 0); g.stroke(); g.restore();   // steering wheel
    shape('rgba(255,255,255,0.25)', () => { g.moveTo(-90, -220); g.lineTo(-40, -220); g.lineTo(-90, -160); g.closePath(); }, 0);
    for (const sx of [-1, 1]) ell(sx * 70, -95, 18, 14, '#fff4c8', 0, 4); rect(-60, -105, 120, 26, '#2a2c32', 4, 4); rect(-28, -70, 56, 16, '#e8e8e0', 3, 3); }
  else { rect(-90, -220, 180, 70, '#1e2838', 8, 6); line([0, -220, 0, -60], 5, '#0a0a0e'); for (const sx of [-1, 1]) rect(sx * 88 - 9, -130, 18, 32, '#d02020', 3, 4); rect(-28, -80, 56, 16, '#e8e8e0', 3, 3);
    if (door > 0.05) rect(104, -200, 10, 130, '#000', 2, 3); }
  main.restore(); g = pg;
}
function bunks2D() {   // the bunk beds as flat drawings, far rows first
  const L = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 8; c++) { const x = DX - 8.75 + c * 2.5, z = 4 - r * 7.5 + 1.0; const v = new THREE.Vector3(x, 0, z).project(cam3); if (v.z > 1 || v.z < -1) continue; const [px, py, d] = proj(x, 0, z); if (d > 0.4) L.push([px, py, d]); }
  L.sort((a, b) => b[2] - a[2]); const pg = g; g = main; main.save(); main.setTransform(1, 0, 0, 1, 0, 0);
  for (const [px, py, d] of L) { const s = ppm(d) / 100; main.save(); main.translate(px, py); main.scale(s, s);
    for (const sx of [-1, 1]) rect(sx * 95 - 5, -340, 10, 340, '#8a96a2', 2, 3);
    for (const y of [25, 200]) { rect(-100, -y - 12, 200, 12, '#7a8894', 2, 3); rect(-95, -y - 38, 190, 26, '#d8d4c8', 6, 3); rect(-30, -y - 44, 125, 14, '#5a7ab8', 4, 3); rect(-90, -y - 52, 50, 18, '#f0ece0', 8, 3); }
    main.restore(); }
  main.restore(); g = pg;
}
// ---------- scenes ----------
function sTitle(t) {   // Pedrinho, seen from low behind his shoulder, staring up at the giant doll
  setCam([PX + 0.7, 0.7, 3.8], [PX - 0.9, 9.0, -40], 46); scan(0); draw3D();
  drawDoll(t, { eyes: 'scan' });
  people([{ x: PX, z: 0.4, ry: Math.PI + 0.15, who: 'ped', o: { shoes: 'fila', nod: -0.45, mouth: 'o', brows: -0.8, sweat: true, look: [0, -1] } },
    ...[[-2.6, 0.6], [-4.4, 0.2], [-6.3, 0.5]].map(([x, z], i) => ({ x, z, ry: Math.PI, who: 'extra', k: i }))]);
  vignette(main, 0.25);
}
function titleZoom(t) {
  if (!RENDERED) render3D();
  const k = ease(clamp((t - T0('title')) / 2.8)), s = 1 + 0.1 * k, cx = 560, cy = 820;
  const cc = SHK.getContext('2d'); cc.setTransform(1, 0, 0, 1, 0, 0); cc.clearRect(0, 0, SW, SH); cc.drawImage(GL, 0, 0); cc.drawImage(main.canvas, 0, 0);
  main.setTransform(1, 0, 0, 1, 0, 0); main.fillStyle = '#05040c'; main.fillRect(0, 0, SW, SH); main.translate(cx, cy); main.scale(s, s); main.translate(-cx, -cy); main.drawImage(SHK, 0, 0); main.setTransform(1, 0, 0, 1, 0, 0);
}
function sStreet(t) {   // walking home with the phone... a black van stops next to him, the door slides, the van leaves: only his phone is left on the sidewalk
  scan(0);
  const PZS = -10.5, pz = t < TL.van_stop ? lerp(-14, PZS, clamp((t - T0('street')) / (TL.van_stop - T0('street')))) : PZS;
  let vz = t < TL.van_in ? 40 : t < TL.van_out ? PZS : PZS - 30 * Math.pow(t - TL.van_out, 2);
  if (t >= TL.van_in && t < TL.van_stop) { const k = clamp((t - TL.van_in) / (TL.van_stop - TL.van_in)); vz = lerp(30, PZS, 1 - Math.pow(1 - k, 2.2)); }
  const door = t < TL.door_o ? 0 : t < TL.door_o + 0.25 ? (t - TL.door_o) / 0.25 : t < TL.door_c - 0.2 ? 1 : t < TL.door_c ? (TL.door_c - t) / 0.2 : 0;
  vanAt(SX + 2.3, vz + 0.6, door, 1);
  sunAt(SX, -10);
  if (t > TL.van_stop - 0.1 && t < TL.door_c - 0.15) { const vf = vz + 0.6 - 3.6; setCam([SX + 1.5, 2.0, vf - 4.6], [SX + 1.9, 1.7, vf + 1.5], 34); }   // through the windshield: the masked driver in red
  else setCam([SX - 2.2, 1.7, -3.5], [SX + 4.3, 1.1, -12]);
  draw3D();
  if (STYLE === '3d') DRV.pose({ x: -0.48, z: 1.55, ry: 0, sit: true, seat: 1.02, armL: 'phone', armR: 'phone', face: { mask: true } });
  VAN.visible = STYLE !== 'flat';
  if (t < TL.door_c - 0.1) people([{ x: SX + 5.2, z: pz, ry: 0, who: 'ped', o: { walk: t < TL.van_stop ? 0.5 : 0, phase: t * 7, phone: 'R', armR: [150, -480, 160, -560], mouth: t > TL.van_stop - 0.4 ? 'o' : 'smile', look: t > TL.van_stop - 0.4 ? [-1, 0] : [0.3, -0.3], brows: t > TL.van_stop - 0.4 ? -1 : 0 } }]);
  else { const [px, py, d] = proj(SX + 5.0, 0.02, PZS); const s = ppm(d) / 200; main.save(); main.setTransform(1, 0, 0, 1, 0, 0); main.translate(px, py); main.rotate(0.4); main.fillStyle = '#1c1c22'; main.strokeStyle = '#08061a'; main.lineWidth = 3; main.beginPath(); main.roundRect(-14 * s, -8 * s, 28 * s, 16 * s, 3 * s); main.fill(); main.stroke(); main.fillStyle = `rgba(150,200,255,${0.6 + 0.4 * Math.sin(t * 6)})`; main.fillRect(-11 * s, -6 * s, 22 * s, 12 * s); main.restore(); }
  if (STYLE === '2d' && t > TL.van_stop - 0.1 && t < TL.door_c - 0.15) { VAN.updateMatrixWorld(true); const p = new THREE.Vector3(-0.48, 0, 1.55).applyMatrix4(VAN.matrixWorld);
    const q = [[-0.95, 1.45], [0.95, 1.45], [0.95, 2.22], [-0.95, 2.22]].map(([x, y]) => { const w2 = new THREE.Vector3(x, y, 2.5).applyMatrix4(VAN.matrixWorld); return proj(w2.x, w2.y, w2.z); });
    main.save(); main.beginPath(); q.forEach(([x, y], i) => i ? main.lineTo(x, y) : main.moveTo(x, y)); main.closePath(); main.clip(); people2D([{ x: p.x, z: p.z, y: 0.42, who: 'driver', o: { sit: true, armL: [-120, -470, -60, -470], armR: [120, -470, 60, -470] } }]); main.restore(); }
  if (STYLE === 'flat') van2D(t, vz, door);
  vignette(main, 0.25);
}
const PB = { x: DX - 1.25, z: -3.5 + 0.9 };   // Pedrinho's bunk (row 1, middle), he sits on the edge
const BX = c => -8.75 + c * 2.5;
const DORM_PEOPLE = [[BX(0), 4.9, 1], [BX(2), 4.9, 1], [BX(5), 4.9, 1], [BX(7), 4.9, 1], [BX(1), -2.6, 1], [BX(5), -2.6, 1], [BX(6), -2.6, 1], [BX(0), -10.1, 1], [BX(3), -10.1, 1], [BX(6), -10.1, 1], [-3.7, 0.6, 0], [3.6, 0.2, 0], [-6.2, -7.1, 0], [1.3, -7.3, 0], [6.1, -6.9, 0], [8.8, 0.4, 0]];
function sDorm(t) {
  moon.intensity = 0; HEMI.intensity = 0.7;
  scan(0); screenDraw('off', t); scrL.intensity = 0;
  const vi = W0('viu', 'dorm'), un = W0('uniformes', 'dorm');
  if (t < vi) {   // his eyes opening: lying on the lower bunk, looking along the hall (blurry, then sharp)
    const k = clamp((t - T0('dorm') - 0.2) / (vi - T0('dorm') - 0.3));
    setCam([PB.x - 0.4, 0.95, PB.z - 1.0], [PB.x - 2, 1.4, -16], 55); draw3D();
    people(DORM_PEOPLE.map(([x, z, sit], k2) => ({ x: DX + x, z, who: 'extra', k: k2, o: { sit: !!sit, seat: 0.58, look: [0.4, 0] } })));
    blurAll(26 * (1 - ease(k))); fade(0.5 * (1 - k), '0,0,0');
    vignette(main, 0.25); return;
  }
  if (t < un - 0.3) {   // sitting up on the edge of his bunk, confused
    setCam([PB.x + 0.6, 1.25, PB.z + 3.4], [PB.x - 0.2, 1.0, PB.z]); draw3D();
    people([{ x: PB.x, z: PB.z, who: 'ped', o: { sit: true, seat: 0.58, look: [Math.sin(t * 1.5), -0.1], mouth: 'o', brows: -0.6 } }, ...DORM_PEOPLE.map(([x, z, sit], k2) => ({ x: DX + x, z, who: 'extra', k: k2, o: { sit: !!sit, seat: 0.58 } }))]);
    vignette(main, 0.25); return;
  }
  // wide: the whole hall, beds and people in blue uniforms
  const k = ease(clamp((t - un + 0.3) / 2.5));
  setCam([DX + lerp(9, 7, k), lerp(6.5, 5.5, k), 8.5], [DX - 1, 1.2, -10]); draw3D();
  people([{ x: PB.x, z: PB.z, who: 'ped', o: { sit: true, seat: 0.58, look: [-0.6, 0], mouth: 'o', brows: -0.6 } }, ...DORM_PEOPLE.map(([x, z, sit], k2) => ({ x: DX + x, z, who: 'extra', k: k2, o: { sit: !!sit, seat: 0.58, look: [0.5, 0] } }))]);
  vignette(main, 0.25);
}
function sTold(t) {   // the big screen turns on and tells them: survive the games
  moon.intensity = 0; HEMI.intensity = 0.7;
  const k0 = t - T0('told'), sob = W0('vencer', 'told');
  screenDraw(t < sob - 0.2 ? 'welcome' : 'survive', t); scrL.intensity = 30 * clamp(k0 / 0.3);
  if (t < W0('jogos', 'told') + 0.2) {
    setCam([DX + 1.0, 2.0, -14.0], [DX - 0.2, 3.2, -29.5]); draw3D();
    people([{ x: DX - 3.2, z: -21, who: 'extraBack', k: 0 }, { x: DX + 2.6, z: -22, who: 'extraBack', k: 2 }, { x: DX - 1.0, z: -23.5, who: 'extraBack', k: 3 }, { x: DX - 4.6, z: -19.5, who: 'extraBack', k: 1 }, { x: DX + 0.7, z: -18.4, who: 'back' }]);
  } else {   // close on Pedrinho: gulp
    setCam([DX + 0.5, 1.45, -21.6], [DX + 0.7, 1.4, -18.4]); draw3D();
    people([{ x: DX + 0.7, z: -18.4, who: 'ped', o: { mouth: 'flat', brows: -1, sweat: true, look: [0, -0.4] } }], 'rgba(170,210,255,0.95)');
  }
  vignette(main, 0.25);
}
function lineUp(t) { return [...GUARDS.map(([x, z]) => ({ x, z, who: 'guard' })), ...EXTRAS.map(e => ({ x: e.x, z: Z0(e.k), who: 'extraBack', k: e.k })), { x: GX, z: 0.35, who: 'girlBack' }, { x: PX, z: 0.4, who: 'back', o: { shoes: 'fila' } }]; }
function sGame1(t) {   // first game: card; the doll faces them, then turns to the tree on "batatinha"
  scan(dollTurn(t) > 0.9 ? 0.5 : 0, Math.sin(t * 1.4) * 5, -2);
  const k = ease(clamp((t - T0('game1')) / (TE('game1') - T0('game1'))));
  setCam([lerp(2.5, 1.2, k), lerp(3.6, 2.2, k), lerp(8.8, 6.2, k)], [0, lerp(5, 8, k), -34]); draw3D();
  drawDoll(t); people(lineUp(t)); vignette(main, 0.25);
  const c0 = T0('game1'), kc = t - c0 - 0.1, out = W0('batatinha', 'game1') - 0.3;
  if (t < out + 0.3) { const a = 1 - ss(out, out + 0.3, t); textOut('1º JOGO', 540, 300, 120, '#ffffff', { s: popS(kc, 0.3), a }); }
  if (t > out - 0.1) textOut('BATATINHA FRITA 1, 2, 3', 540, 300, 74, '#ffd23f', { s: popS(t - out + 0.1, 0.3), a: 1 - ss(TE('game1') - 0.3, TE('game1'), t) });
}
function sRule(t) {   // one continuous side shot: the camera travels along the side of the field, from the start line (runners leaving) to the finish line and the doll
  scan(0); const r0 = T0('rule'), r1 = TE('rule'), k = ease(clamp((t - r0 - 0.2) / (r1 - r0 - 0.6)));
  setCam([12.4, 5.2, lerp(7, -17, k)], [0, lerp(0.8, 8.5, k), lerp(-7, DOLLZ, k)], lerp(46, 62, ease(clamp((k - 0.6) / 0.4)))); draw3D();   // from the side of the field: pans from the start line to the finish line and the doll
  people(fieldCrowd(t)); drawDoll(t);
  const co = W0('contando', 'rule'); if (t > co - 0.1) tag('BONECA CONTANDO = CORRE!', 540, 330, (t - co + 0.1) / 0.3, '#1fae5a');
  const ch = W0('chegar', 'rule');
  if (t > ch - 0.2) { const [lx, ly2] = proj(7, 0, FINISH); main.save(); main.setTransform(1, 0, 0, 1, 0, 0); main.globalCompositeOperation = 'screen'; const gr = main.createRadialGradient(lx, ly2, 10, lx, ly2, 420); gr.addColorStop(0, `rgba(255,80,80,${0.45 + 0.25 * Math.sin(t * 8)})`); gr.addColorStop(1, 'rgba(255,80,80,0)'); main.fillStyle = gr; main.fillRect(0, 0, SW, SH); main.restore();
    tag('LINHA DE CHEGADA', Math.max(260, Math.min(820, lx)), Math.min(1320, ly2 - 90), (t - ch + 0.2) / 0.3, '#d8262c'); }
  vignette(main, 0.25);
}
function sGirl(t) {   // side by side; she slips (thin sole) and falls flat
  scan(0); const pz = pedZ(t), sf = W0('sola', 'girl');
  setCam([-0.4, 1.5, pz - 8.2], [-0.4, 1.0, pz + 1]); draw3D();
  people(fieldCrowd(t));
  if (t > sf - 0.15 && t < TE('girl') - 0.1) {   // close-up insert: her shoe, the paper-thin sole
    const k = clamp((t - sf + 0.15) / 0.25); main.save(); main.setTransform(1, 0, 0, 1, 0, 0); main.globalAlpha = k;
    main.fillStyle = 'rgba(6,8,20,0.75)'; main.beginPath(); main.arc(540, 700, 250 * popS(k, 1), 0, 7); main.fill(); main.lineWidth = 10; main.strokeStyle = '#ffffff'; main.stroke(); main.restore();
    const pg = g; g = main; main.save(); main.setTransform(1, 0, 0, 1, 0, 0); main.translate(520, 740); main.scale(3.4 * popS(k, 1), 3.4 * popS(k, 1)); main.rotate(-0.15); sneaker(0, 0, 1, 'thin'); main.restore(); g = pg;
    tag('SOLA FINA DEMAIS', 540, 1010, (t - sf - 0.1) / 0.3, '#d8262c');
  }
  vignette(main, 0.25);
}
function sFila(t) {   // his feet: the Fila; then the product (real photo), its features, the code
  scan(0); const em = W0('sola', 'fila') - 0.25;
  const pz = pedZ(t);
  if (t < em) {   // tracking shot of him running + a close-up insert of his Fila (thick rubber sole)
    setCam([PX - 0.2, 1.5, pz - 6.5], [PX - 0.2, 1.0, pz + 1]); draw3D(); people(fieldCrowd(t, { noGirl: true }));
    const fi = W0('nike', 'fila') - 0.2, k = clamp((t - fi) / 0.25);
    if (k > 0) { main.save(); main.setTransform(1, 0, 0, 1, 0, 0); main.globalAlpha = k; main.fillStyle = 'rgba(6,8,20,0.8)'; main.beginPath(); main.arc(540, 640, 260 * popS(k, 1), 0, 7); main.fill(); main.lineWidth = 10; main.strokeStyle = '#ffd23f'; main.stroke(); main.restore();
      const pg = g; g = main; main.save(); main.setTransform(1, 0, 0, 1, 0, 0); main.translate(520, 720); main.scale(2.8 * popS(k, 1), 2.8 * popS(k, 1)); main.rotate(-0.12 + Math.sin(t * 3) * 0.03); sneaker(0, 0, 1, 'fila'); main.restore(); g = pg;
      for (let i = 0; i < 4; i++) { const a2 = t * 2 + i * 1.6; textOut('✦', 540 + Math.cos(a2) * 200, 640 + Math.sin(a2) * 170, 40, '#fff6c0', { a: 0.5 + 0.5 * Math.sin(t * 6 + i) }); }
      tag('NIKE REVOLUTION 8', 540, 930, (t - fi - 0.1) / 0.25, '#1c1c22'); }
    vignette(main, 0.25); return;
  }
  // product showcase over the blurred field
  setCam([0.3, 1.8, pz - 7.5], [0, 1.0, pz + 1]); draw3D(); people(fieldCrowd(t)); blurAll(16); fade(0.45, '6,8,24');
  const a = clamp((t - em) / 0.3); shoeShowcase(t, a, 540, 560, 880);
  const T = [['borracha', 'SOLA DE BORRACHA', 290, 880], ['firme', 'FIRME NO CHÃO', 790, 880], ['espuma', 'ESPUMA MACIA', 290, 985], ['amortece', 'AMORTECE O PASSO', 790, 985]];
  for (const [w, txt, x, y] of T) { const tw = W0(w, 'fila'); tag(txt, x, y, (t - tw + 0.1) / 0.25, '#7b3fe4'); }
  const gro = 1e9; if (t > gro) {   // a little "3 cm" bracket on the sole of the photo
    const k = clamp((t - gro) / 0.3); main.save(); main.setTransform(1, 0, 0, 1, 0, 0); main.globalAlpha = k; main.strokeStyle = '#ffd23f'; main.lineWidth = 8; main.lineCap = 'round';
    const x = 980, y0 = 600, y1 = 735; main.beginPath(); main.moveTo(x - 20, y0); main.lineTo(x, y0); main.lineTo(x, y1); main.lineTo(x - 20, y1); main.stroke(); main.restore(); textOut('3 CM+', 960, 520, 50, '#ffd23f', { a: k }); }
  codeCard(1230, clamp((t - em - 0.3) / 0.3), popS(t - em - 0.3, 0.3));
}
function sTurn(t) {   // she turns (eyes glowing), he freezes mid-stride, firm
  const pa = W0('parou', 'turn');
  if (t < pa - 0.05) { setCam([0.6, 1.4, DOLLZ + 34], [0, 10, DOLLZ]); scan(dollTurn(t) > 0.9 ? 1 : 0, 0, -18); draw3D(); drawDoll(t); vignette(main, 0.25); return; }
  const pz = pedZ(t); scan(1, PX + Math.sin(t * 1.6) * 3, pz);
  setCam([PX - 0.2, 1.6, pz - 5.2], [PX + 0.6, 1.1, pz + 1]); draw3D();
  people(fieldCrowd(t)); shotsFX(t); scanSweep(t, 1); vignette(main, 0.25);
}
function sRug(t) {   // the girl, flat on the ground, totally still: it counts
  const gz = girlZ(t); scan(1, GX + Math.sin(t * 1.3) * 2.5, gz);
  setCam([GX + 1.0, 2.4, gz - 4.4], [GX + 0.8, 0.3, gz]); draw3D();
  people(fieldCrowd(t)); shotsFX(t); scanSweep(t + 1, 0.8); vignette(main, 0.25);
}
function sFinish(t) {   // the doll turns away, the last count: he runs and crosses the finish line
  scan(0);
  if (t < TL.away2 + 0.7) { setCam([0.6, 1.4, DOLLZ + 34], [0, 10, DOLLZ]); draw3D(); drawDoll(t); vignette(main, 0.25); return; }
  setCam([1.2, 1.4, FINISH - 8.5], [0, 1.0, FINISH + 4]); draw3D();
  people(fieldCrowd(t)); confetti(t, TL.cross + 0.1); vignette(main, 0.25);
}
function sLesson(t) {   // past the line: thumbs up; the two "rules"
  scan(0); const pz = pedZ(t); setCam([PX + 0.3, 1.5, pz - 3.6], [PX, 1.2, pz]); draw3D();
  people([{ x: PX, z: pz, ry: Math.PI, who: 'ped', o: { shoes: 'fila', mouth: 'grin', armRk: 'thumb', look: [0, -0.1] } }]);
  const m = W0('mexer', 'lesson'), te = W0('tênis', 'lesson');
  tag('1. NÃO SE MEXA', 540, 330, (t - m + 0.1) / 0.3, '#d8262c'); tag('2. TÊNIS QUE NÃO ESCORREGA', 540, 440, (t - te + 0.1) / 0.3, '#1fae5a');
  vignette(main, 0.25);
}
const CTA = new URLSearchParams(location.search).get('cta') || 'yt';
function euQuero(t, t0, cy = 1040) {   // big "COMENTA EU QUERO" speech-bubble card with a pulsing comment icon
  const k = popS(t - t0, 0.3), pulse = 1 + 0.04 * Math.sin(t * 7); main.save(); main.setTransform(1, 0, 0, 1, 0, 0); main.translate(540, cy); main.scale(k * pulse, k * pulse); main.rotate(-0.03);
  main.fillStyle = '#ffffff'; main.strokeStyle = '#08061a'; main.lineWidth = 9; main.beginPath(); main.roundRect(-420, -120, 840, 240, 50); main.fill(); main.stroke();
  main.beginPath(); main.moveTo(-250, 118); main.lineTo(-300, 190); main.lineTo(-170, 118); main.closePath(); main.fill(); main.stroke(); main.fillStyle = '#ffffff'; main.fillRect(-262, 108, 96, 16);
  main.textAlign = 'center'; main.textBaseline = 'middle'; main.fillStyle = '#1b1430'; main.font = '900 58px "Inter Display", Inter'; main.fillText('COMENTA', 0, -50);
  main.fillStyle = '#e0245e'; main.font = '900 96px "Inter Display", Inter'; main.fillText('"EU QUERO"', 0, 30);
  main.fillStyle = '#5a5070'; main.font = '800 30px "Inter Display", Inter'; main.fillText('que eu te mando o link no direct', 0, 96); main.restore();
}
function sCta(t) {
  scan(0); setCam([0.6, 4, 8], [0, 2, -30]); draw3D(); drawDoll(t); fade(0.55, '6,8,24');
  const c0 = T0('cta'), Q = W0('qual', 'cta') - 0.6;
  shoeShowcase(t, clamp((t - c0) / 0.3) * (1 - ss(Q - 0.2, Q + 0.1, t)), 540, 560, 820);
  if (CTA === 'ig') {   // Instagram/Facebook: "comenta EU QUERO" → the automation sends the link in a DM
    const tc = W0('comenta', 'cta'); if (t > tc - 0.2 && t < Q) euQuero(t, tc - 0.2);
    const td = W0('descrição', 'cta'); if (t > td - 0.3 && t < Q) tag('OU O LINK TÁ NA DESCRIÇÃO ↓', 540, 1260, (t - td + 0.3) / 0.3, '#2d3277');
    if (t < tc - 0.2) codeCard(1000, 1, popS(t - c0, 0.3));
    if (t > Q) { euQuero(t, Q, 1150); textOut('QUAL É O PRÓXIMO JOGO?', 540, 520, 80, '#ffd23f', { s: popS(t - Q, 0.3) }); }
    return; }
  codeCard(t < Q ? 1000 : 1240, 1, popS(t - c0, 0.3));
  if (t > Q) { textOut('QUAL É O PRÓXIMO JOGO?', 540, 520, 80, '#ffd23f', { s: popS(t - Q, 0.3) });
    const tc = W0('comenta', 'cta'); if (t > tc - 0.2) textOut('COMENTA AÍ! ↓', 540, 760, 84, '#ffffff', { a: ss(tc - 0.2, tc, t), s: popS(t - tc + 0.2, 0.3) }); }
}
// ---------- shots: a red laser from the nearest guard, then a flash (cartoon, no blood) ----------
function shotTargets(t) { return [[EXTRAS.find(e => e.k === 3), 0], [EXTRAS.find(e => e.k === 10), 1], ['girl', 2]].map(([e, i]) => { const ts = TL.shots[i]; return e === 'girl' ? { ts, x: GX + 1.0, z: girlZ(t), y: 0.25 } : { ts, x: e.x, z: extraZ(e, t), y: 1.1 }; }); }
function shotsFX(t) {
  for (const s of shotTargets(t)) {
    if (t < s.ts - 0.6 || t > s.ts + 0.25) continue;
    const gd = GUARDS.reduce((b, g2) => Math.hypot(g2[0] - s.x, g2[1] - s.z) < Math.hypot(b[0] - s.x, b[1] - s.z) ? g2 : b);
    const [ax, ay] = proj(gd[0], 1.35, gd[1]), [bx, by, d] = proj(s.x, s.y, s.z); if (d < 0.3) continue;
    main.save(); main.setTransform(1, 0, 0, 1, 0, 0);
    if (t < s.ts) { main.strokeStyle = 'rgba(255,40,40,0.75)'; main.lineWidth = 3; main.beginPath(); main.moveTo(ax, ay); main.lineTo(bx, by); main.stroke(); main.fillStyle = '#ff2020'; main.beginPath(); main.arc(bx, by, 9, 0, 7); main.fill(); }
    else { const k = (t - s.ts) / 0.25; main.globalAlpha = 1 - k; main.fillStyle = '#fff6c0'; main.beginPath(); main.arc(ax, ay, 40 * (1 - k) + 10, 0, 7); main.fill(); main.fillStyle = '#ffffff'; main.beginPath(); main.arc(bx, by, 60 * (1 - k) + 8, 0, 7); main.fill(); }
    main.restore(); if (t >= s.ts && t < s.ts + 0.08) fade(0.25, '255,255,255');
  }
}
// ---------- the ACERTOU! stamps ----------
const STAMPS = [[TL.ok[0], 'ACERTO Nº 1'], [TL.ok[1], 'ACERTO Nº 2']];
function stamps(t) {
  for (const [t0, sub] of STAMPS) {
    const k = t - t0; if (k < 0 || k > 1.2) continue; const col = '#1fb84f', txt = 'ACERTOU!';
    const s = k < 0.12 ? lerp(1.6, 1, ease(k / 0.12)) : 1, a = (k < 0.12 ? k / 0.12 : 1) * (1 - ss(0.9, 1.2, k));
    main.save(); main.setTransform(1, 0, 0, 1, 0, 0); main.globalAlpha = a; main.translate(540, 620); main.rotate(-0.12); main.scale(s, s);
    main.font = '900 140px "Inter Display", Inter'; const w = main.measureText(txt).width + 110;
    main.fillStyle = 'rgba(255,255,255,0.85)'; main.beginPath(); main.roundRect(-w / 2, -125, w, 250, 30); main.fill();
    main.lineWidth = 16; main.strokeStyle = col; main.beginPath(); main.roundRect(-w / 2, -125, w, 250, 30); main.stroke(); main.lineWidth = 6; main.beginPath(); main.roundRect(-w / 2 + 22, -103, w - 44, 206, 18); main.stroke();
    main.textAlign = 'center'; main.textBaseline = 'middle'; main.fillStyle = col; main.fillText(txt, 0, -28); main.font = '900 56px "Inter Display", Inter'; main.fillText(sub, 0, 88);
    main.restore(); if (k < 0.18) fade(0.25 * (1 - k / 0.18), '60,255,120');
  }
}
function hook(t) {
  const tw = WORDS.filter(w => w.seg === 'title'); if (!tw.length) return;
  titleFX(t, tw[0].t0 - 0.3, tw[tw.length - 1].t1 - 0.05, [{ txt: 'COMO SOBREVIVER', size: 96, colors: ['#ffffff', '#d9e4ff'] }, { txt: 'À BATATINHA FRITA', size: 104, colors: ['#ffe27a', '#f0a020'] }, { txt: '1, 2, 3', size: 130, colors: ['#ff8a8a', '#d01e2a'] }], 290);
}
const SCENES = { title: sTitle, street: sStreet, dorm: sDorm, told: sTold, game1: sGame1, rule: sRule, girl: sGirl, fila: sFila, turn: sTurn, rug: sRug, finish: sFinish, lesson: sLesson, cta: sCta };
const SHK = mk();
function frame(t) {
  BEDS.visible = STYLE !== 'flat'; DOLL.root.visible = STYLE !== 'flat';
  hideAll(); HEMI.intensity = 1.6; moon.intensity = 2.6; sunAt(0, -15);
  main.setTransform(1, 0, 0, 1, 0, 0); main.globalAlpha = 1; main.globalCompositeOperation = 'source-over'; main.filter = 'none';
  const sg = [...TL.segs].reverse().find(s => t >= s.start) || TL.segs[0];
  SCENES[sg.scene](t); if (sg.scene === 'title') titleZoom(t); if (!RENDERED) render3D();
  stamps(t);
  for (const n of ['street', 'dorm', 'game1']) { const c = T0(n); fade(1 - ss(0, 0.25, Math.abs(t - c))); }
  hook(t);
}
window.renderFrame = t => { frame(t); return true; };
window.TOTAL = TL.total; window.FPS = TL.fps;
await document.fonts.load('900 40px "Inter Display"');
window.READY = true;
