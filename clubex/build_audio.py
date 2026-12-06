"""Narração (prévia: voz Will do ElevenLabs, provisória) + tempos de cada palavra.
Gera audio/mix.wav, audio/words.json e timeline.json. Cache em audio/cache/."""
import json, os, hashlib, base64, urllib.request, subprocess, wave, numpy as np
SR = 44100
PART = os.environ.get('PART', '1'); SFX = '' if PART == '1' else PART  # parte 2 grava em timeline2.json, audio/mix2.wav, audio/words2.json
S = json.load(open(os.environ.get('SCRIPT', f'script{SFX}.json')))
VOICE = 'bIHbv24MWmeRgasZH58o'
HOSTS = os.environ.get('ELEVEN_HOSTS', 'api.us.elevenlabs.io,api.elevenlabs.io').split(',')
SPEED = float(os.environ.get('SPEED', '1.1'))
def tts(text):
    key = hashlib.sha1(json.dumps([text, VOICE]).encode()).hexdigest()[:16]; cj = f'audio/cache/{key}.json'
    if not os.path.exists(cj):
        body = json.dumps({'text': text, 'model_id': 'eleven_multilingual_v2', 'seed': 4242,
                           'voice_settings': {'stability': 0.6, 'similarity_boost': 0.85, 'style': 0.0}}).encode()
        for h in HOSTS:
            try:
                r = urllib.request.Request(f'https://{h}/v1/text-to-speech/{VOICE}/with-timestamps?output_format=mp3_44100_128', data=body,
                                           headers={'xi-api-key': 'proxy-injected', 'Content-Type': 'application/json'})
                open(cj, 'w').write(urllib.request.urlopen(r, timeout=90).read().decode()); break
            except Exception as e: print('falhou', h, e)
    d = json.load(open(cj)); mp3 = cj[:-5] + '.mp3'
    open(mp3, 'wb').write(base64.b64decode(d['audio_base64']))
    raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', mp3, '-af', f'atempo={SPEED}', '-f', 's16le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.int16).astype(np.float32) / 32768
    a = d['alignment']; words = []; cur = ''; st = None
    for ch, t0, t1 in zip(a['characters'], a['character_start_times_seconds'], a['character_end_times_seconds']):
        if ch.isspace():
            if cur: words.append([cur, st / SPEED, t1p / SPEED]); cur = ''
            continue
        if not cur: st = t0
        cur += ch; t1p = t1
    if cur: words.append([cur, st / SPEED, t1p / SPEED])
    return x, words
t = 0; parts = []; W = []; TL = {'scenes': []}
def remap(text, words):
    # legenda usa o texto escrito; quando o falado (say) é diferente, distribui pelas palavras faladas
    tw = text.split()
    if len(tw) == len(words): return [[w, a, b] for w, (_, a, b) in zip(tw, words)]
    n, m = len(tw), len(words); out = []
    for i, w in enumerate(tw):
        j0 = int(i * m / n); j1 = max(j0, int((i + 1) * m / n) - 1)
        out.append([w, words[j0][1], words[j1][2]])
    return out
from scipy.io import wavfile
MOUTH = []; CENSOR = []
def clip(p):
    # trecho do áudio real que o usuário mandou (falas/src → falas/wav), com os tempos das palavras do falas/stt
    sr, y = wavfile.read(f"falas/wav/{p['clip']}.wav"); y = y.astype(np.float32) / 32768
    if y.ndim > 1: y = y.mean(1)
    stt = [w for w in json.load(open(f"falas/stt/{p['clip']}.json"))['words'] if w['type'] == 'word']
    segs = []; words = []; off = 0; cens = []
    for a, bb in p['cut']:
        seg = y[int(a * sr):int(bb * sr)]
        if segs: seg = np.concatenate([np.zeros(int(.12 * sr), np.float32), seg]); off += .12
        words += [[w['text'], w['start'] - a + off, w['end'] - a + off] for w in stt if a <= w['start'] < bb]
        cens += [[bs - a + off, be - a + off] for bs, be in p.get('beep', []) if a <= bs < bb]
        segs.append(seg); off += bb - a
    x = np.concatenate(segs); f = np.minimum(1, np.arange(len(x)) / (.02 * sr)); x *= f * f[::-1]
    if sr != SR: x = np.interp(np.arange(int(len(x) * SR / sr)) * sr / SR, np.arange(len(x)), x).astype(np.float32)
    # palavrão: troca pelo "piii" (e o vídeo põe um borrão na boca de quem fala)
    for bs, be in cens:
        i0, i1 = int(bs * SR), min(len(x), int(be * SR)); rms = float(np.sqrt((x[i0:i1] ** 2).mean()) or .05)
        tt = np.arange(i1 - i0) / SR; env = np.minimum(1, np.minimum(tt, tt[::-1]) / .008)
        x[i0:i1] = (np.sin(2 * np.pi * 1000 * tt) * min(.5, rms * 1.6) * env).astype(np.float32)
    p['_cens'] = cens
    if p.get('fx') == 'megafone':
        # alto-falante de poste: só os médios, saturado, com eco dos outros postes da cidade
        from scipy.signal import butter, sosfilt
        x = sosfilt(butter(4, [450, 3200], 'bandpass', fs=SR, output='sos'), x).astype(np.float32)
        x = np.tanh(x / (np.abs(x).max() + 1e-9) * 3.2) * .5
        y2 = np.zeros(len(x) + int(.6 * SR), np.float32); y2[:len(x)] += x
        for d, g in ((.17, .45), (.36, .28), (.55, .15)): y2[int(d * SR):int(d * SR) + len(x)] += x * g
        x = y2
    return x, words
for s in S:
    t0 = t + s.get('lead', 0.3)
    parts_s = s.get('parts') or ([{'text': s['text'], **({'say': s['say']} if 'say' in s else {})}] if s.get('text') and s.get('voice') != 'none' else [])
    if not parts_s:
        t = t0 + s.get('tail', 1); TL['scenes'].append({'scene': s['scene'], 't0': t0 - s.get('lead', 0), 'say0': t0, 'say1': t0, 't1': t}); continue
    tc = t0; say1 = t0
    last = t0
    for k, p in enumerate(parts_s):
        if p.get('over'):
            # outra voz por cima (ex.: capangas falando juntos): não empurra o tempo e não vira legenda
            x, _ = clip(p); ts = last + p.get('delay', .3); hop = SR // 30
            MOUTH.append({'who': p['who'], 't0': ts, 'env': [float(np.sqrt((x[j:j + hop] ** 2).mean())) for j in range(0, len(x), hop)]})
            parts.append((x * p.get('gain', 1), ts, 'clip')); continue
        if k: tc += p.get('gap', .25)
        last = tc
        if 'clip' in p:
            x, words = clip(p); words = remap(p['text'], words); kind = 'clip'
            hop = SR // 30
            if p.get('who'): CENSOR.extend({'who': p['who'], 't0': round(tc + a, 3), 't1': round(tc + bb, 3)} for a, bb in p['_cens'])
            if p.get('who'): MOUTH.append({'who': p['who'], 't0': tc, 'env': [float(np.sqrt((x[j:j + hop] ** 2).mean())) for j in range(0, len(x), hop)]})
        else:
            x, words = tts(p.get('say', p['text'])); kind = 'narr'
            if 'say' in p: words = remap(p['text'], words)
        parts.append((x, tc, kind)); W += [{'w': w, 't0': a + tc, 't1': bb + tc, **({'who': p['who']} if kind == 'clip' and p.get('who') else {})} for w, a, bb in words]
        tc += len(x) / SR; say1 = tc
    t = say1 + s.get('tail', 0.3)
    TL['scenes'].append({'scene': s['scene'], 't0': t0 - s.get('lead', 0.3), 'say0': t0, 'say1': say1, 't1': t})
# boca: normaliza o volume de cada personagem (0..1)
for m in MOUTH:
    e = np.array(m['env']); p = np.percentile(e, 90) or 1; m['env'] = [round(float(v), 3) for v in np.clip((e / p - .12) / .88, 0, 1)]
TL['mouth'] = MOUTH; TL['censor'] = CENSOR
TL['total'] = t
mix = np.zeros(int(t * SR) + SR, np.float32)
nar = np.concatenate([x for x, _, k in parts if k == 'narr']); nrms = np.sqrt((nar[np.abs(nar) > .02] ** 2).mean())
for x, t0, k in parts:
    if k == 'clip':
        v = x[np.abs(x) > np.abs(x).max() * .1]; x = x * min(nrms / (np.sqrt((v ** 2).mean()) + 1e-6), .95 / (np.abs(x).max() + 1e-6))
    i = int(t0 * SR); mix[i:i + len(x)] += x
# sino de Natal bem suave na abertura
tt = np.arange(int(2.5 * SR)) / SR
for k, f in enumerate([1318.5, 1568, 2093]):
    i = int((0.15 + k * 0.18) * SR); e = np.exp(-tt * 3) * 0.12
    seg = e * np.sin(2 * np.pi * f * tt) + e * 0.3 * np.sin(2 * np.pi * f * 2.76 * tt)
    mix[i:i + len(seg)] += seg[:len(mix) - i]

VP = np.abs(mix).max()
# ---------- efeitos sonoros ----------
import unicodedata
def nrm(w): return ''.join(c for c in unicodedata.normalize('NFD', w.lower()) if unicodedata.category(c) != 'Mn' and (c.isalnum() or c == '-'))
SCN = {s['scene']: s for s in TL['scenes']}
def wt(word, scene, nth=0):
    s = SCN[scene]; n = 0
    for w in W:
        if s['t0'] - .01 <= w['t0'] <= s['t1'] and nrm(w['w']).startswith(nrm(word)):
            if n == nth: return w['t0']
            n += 1
    return s['say0']
rng = np.random.default_rng(7)
def add(sig, t0, g=1.0):
    i = int(t0 * SR)
    if i < 0: sig = sig[-i:]; i = 0
    n = min(len(sig), len(mix) - i)
    if n > 0: mix[i:i + n] += sig[:n] * g
def T(d): return np.arange(int(d * SR)) / SR
def env(d, a=.005, r=None):
    t = T(d); e = np.minimum(1, t / a); return e * (np.exp(-t * (r or 6)))
def tone(f, d, r=6, h=()):
    t = T(d); x = np.sin(2 * np.pi * f * t) + sum(k * np.sin(2 * np.pi * f * m * t) for m, k in h); return x * env(d, r=r)
def noise(d): return rng.standard_normal(int(d * SR))
def lp(x, a):  # filtro passa-baixa simples
    y = np.zeros_like(x); acc = 0.0
    for i in range(0, len(x)): acc += a * (x[i] - acc); y[i] = acc
    return y
def lpf(x, a):
    from scipy.signal import lfilter
    return lfilter([a], [1, a - 1], x)
try: import scipy; LP = lpf
except Exception: LP = lp
def chime(t0):
    for k, f in enumerate([1568, 1976, 2349, 2637, 3136]): add(tone(f, .9, 5, ((2.76, .3),)), t0 + k * .05, .07)
def thud(t0, g=.5):
    t = T(.35); add(np.sin(2 * np.pi * (90 - 50 * t) * t) * np.exp(-t * 14) + LP(noise(.35), .05) * np.exp(-t * 20) * .6, t0, g)
def whoosh(t0, d=.6, g=.25):
    t = T(d); x = LP(noise(d), .08) * np.sin(np.pi * t / d) ** 2; add(x, t0, g * 3)
def bell(t0, g=.5):
    add(tone(196, 4, 1.2, ((2.0, .6), (2.76, .35), (5.4, .15))), t0, g)
def tick(t0): add(LP(noise(.03), .5) * np.exp(-T(.03) * 120), t0, .25)
def siren(t0, d, g=.12):
    t = T(d); f = 650 + 280 * np.sin(2 * np.pi * .45 * t); ph = 2 * np.pi * np.cumsum(f) / SR
    x = (np.sin(ph) + .3 * np.sin(2 * ph)) * np.minimum(1, t / .4) * np.minimum(1, (d - t) / .8); add(x, t0, g)
def crickets(t0, d, g=.04):
    t = T(d); x = np.sin(2 * np.pi * 4300 * t) * (np.sin(2 * np.pi * 28 * t) > .3) * (np.sin(2 * np.pi * 1.1 * t) > 0) * np.minimum(1, t / .5) * np.minimum(1, (d - t) / .5); add(x, t0, g)
def engine(t0, d, f=55, g=.12, fade=.4):
    t = T(d); ff = f * (1 + .05 * np.sin(2 * np.pi * .7 * t)); ph = 2 * np.pi * np.cumsum(ff) / SR
    x = np.sign(np.sin(ph)) * .5 + np.sin(2 * ph) * .5; x = LP(x, .05) * np.minimum(1, t / fade) * np.minimum(1, (d - t) / fade); add(x, t0, g * 3)
def screech(t0, d=.8, g=.08):
    t = T(d); x = np.sin(2 * np.pi * (2400 + 300 * np.sin(2 * np.pi * 9 * t)) * t) * np.sin(np.pi * t / d); add(x, t0, g)
def shot(t0, g=.25):
    t = T(.25); add(noise(.25) * np.exp(-t * 30) + np.sin(2 * np.pi * 120 * t) * np.exp(-t * 25), t0, g)
def boom(t0, g=.5):
    t = T(1.2); add(LP(noise(1.2), .03) * np.exp(-t * 4) * 4 + np.sin(2 * np.pi * (70 - 30 * t) * t) * np.exp(-t * 5), t0, g)
def ring(t0, n=2):
    for k in range(n): t = T(.8); add((np.sin(2 * np.pi * 1300 * t) + np.sin(2 * np.pi * 1600 * t)) * (np.sin(2 * np.pi * 20 * t) > 0) * .5 * np.minimum(1, (.8 - t) / .05), t0 + k * 1.1, .05)
def party(t0, d, g=.1):
    t = T(d); beat = (t * 2.2) % 1; x = np.sin(2 * np.pi * 55 * t) * np.exp(-beat * 12) * 1.5
    notes = [261.6, 329.6, 392, 523.3]; mel = np.sin(2 * np.pi * np.array(notes)[((t * 4.4).astype(int)) % 4] * t) * .3
    x = LP(x + mel, .1) * np.minimum(1, t / .2) * np.minimum(1, (d - t) / .2); add(x, t0, g * 2)
def drone(t0, d, g=.06):
    t = T(d); x = (np.sin(2 * np.pi * 73.4 * t) + .6 * np.sin(2 * np.pi * 110 * t + np.sin(t))) * np.minimum(1, t / 1.5) * np.minimum(1, (d - t) / 1.5); add(x, t0, g)

if PART == '1':
    whoosh(0, .45, .35); thud(.05, .35)
    chime(wt('mago', 'rule') - .1); whoosh(SCN['rule']['t0'] + .2); thud(wt('punição', 'rule'), .6)
    whoosh(SCN['years']['t0'], 2.2, .15)
    for k in range(12): tick(SCN['years']['t0'] + k * .2)
    whoosh(SCN['ciclope']['t0'] + .1, .5); thud(wt('fim', 'ciclope'), .5)
    tb = wt('bateu', 'midnight'); te = wt('estavam', 'midnight'); tme = wt('menos', 'midnight')
    for k in range(int((tb - SCN['midnight']['t0']) / .5) + 1): tick(SCN['midnight']['t0'] + k * .5)
    bell(tb, .55); party(te, tme - te, .12); crickets(tme, SCN['midnight']['t1'] - tme)
    siren(SCN['sirens']['t0'] + .1, SCN['lake']['t0'] - SCN['sirens']['t0'] + 1.5, .1)
    drone(SCN['sirens']['t0'], SCN['car']['t0'] - SCN['sirens']['t0'] + 1, .05)
    crickets(SCN['lake']['t0'], SCN['inside']['t1'] - SCN['lake']['t0'], .035)
    tc = wt('homem', 'car'); engine(tc - .3, 2.2, 50, .1); screech(tc + 1.2, .5, .05)
    tin = SCN['inside']['t0']; thud(tin + 1.0, .35); engine(SCN['inside']['t1'] - 1.0, 1.2, 60, .1)
    engine(SCN['explain']['t0'], SCN['maneuver']['t1'] - SCN['explain']['t0'], 58, .07, .8)
    tdis = wt('disparar', 'chase')
    for seed in (0, .5):
        k = 1
        while True:
            tt = tdis + (k - seed) / 2.2
            if tt > wt('disparar', 'chase') + 1.0: break
            shot(tt, .18); k += 1
    k = int((tdis + 1.0) * 2.5) + 1
    while k / 2.5 < SCN['chase']['t1']: shot(k / 2.5, .14); k += 1
    m0 = SCN['maneuver']['t0']; ta = wt('acionou', 'maneuver')
    screech(m0 + .5, 1.0, .09); thud(m0 + 1.5, .5); ring(ta)
    engine(ta + .4, 1.4, 40, .12)
    boom(ta + 2.26, .5); boom(ta + 2.46, .4)
    drone(wt('lugar', 'safe') - .2, SCN['part2']['t1'] - wt('lugar', 'safe') + .2, .07)
    p2 = SCN['part2']['t0']; whoosh(p2, .5); thud(p2 + .4, .6)
    # música de fundo (5ª música do áudio que o usuário pôs no Drive), bem baixinha; dentro do carro soa como rádio abafado
    import subprocess
    from scipy.signal import butter, sosfilt
    mus = np.frombuffer(subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', 'musica/musica5.m4a', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32).copy()
    xf = int(2 * SR); ramp = np.linspace(0, 1, xf, dtype=np.float32); bg = mus.copy()
    while len(bg) < len(mix):
        bg = np.concatenate([bg[:-xf], bg[-xf:] * ramp[::-1] + mus[:xf] * ramp, mus[xf:]])
    bg = bg[:len(mix)]; bg /= np.sqrt((bg ** 2).mean()) + 1e-9
    radio = sosfilt(butter(3, [280, 2300], 'bandpass', fs=SR, output='sos'), bg).astype(np.float32); radio /= np.sqrt((radio ** 2).mean()) + 1e-9
    tt = np.arange(len(mix)) / SR; r0, r1 = SCN['inside']['t0'], SCN['safe']['t0']
    k = np.clip(np.minimum((tt - r0) / .8, (r1 - tt) / 1.0), 0, 1).astype(np.float32)
    end = SCN['part2']['t1']; fade = np.clip((end - tt) / 2.5, 0, 1).astype(np.float32)
    mix += radio * k * 1.3 * .022 * VP  # só dentro do carro, como rádio (pedido do usuário)
else:
    exec(open(f'sfx{PART}.py').read())
mix = np.tanh(mix / VP * 0.85 * 1.2) / 1.2
w = wave.open(f'audio/mix{SFX}.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes()); w.close()
json.dump(W, open(f'audio/words{SFX}.json', 'w'), ensure_ascii=False); json.dump(TL, open(f'timeline{SFX}.json', 'w'))
print('total', round(t, 2), [x['w'] for x in W])
