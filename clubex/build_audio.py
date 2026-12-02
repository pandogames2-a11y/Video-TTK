"""Narração (prévia: voz Will do ElevenLabs, provisória) + tempos de cada palavra.
Gera audio/mix.wav, audio/words.json e timeline.json. Cache em audio/cache/."""
import json, os, hashlib, base64, urllib.request, subprocess, wave, numpy as np
SR = 44100
S = json.load(open(os.environ.get('SCRIPT', 'script.json')))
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
for s in S:
    x, words = tts(s['text']); t0 = t + s.get('lead', 0.3)
    parts.append((x, t0)); W += [{'w': w, 't0': a + t0, 't1': b + t0} for w, a, b in words]
    t = t0 + len(x) / SR + s.get('tail', 0.3)
    TL['scenes'].append({'scene': s['scene'], 't0': t0 - s.get('lead', 0.3), 'say0': t0, 'say1': t0 + len(x) / SR, 't1': t})
TL['total'] = t
mix = np.zeros(int(t * SR) + SR, np.float32)
for x, t0 in parts: i = int(t0 * SR); mix[i:i + len(x)] += x
# sino de Natal bem suave na abertura
tt = np.arange(int(2.5 * SR)) / SR
for k, f in enumerate([1318.5, 1568, 2093]):
    i = int((0.15 + k * 0.18) * SR); e = np.exp(-tt * 3) * 0.12
    seg = e * np.sin(2 * np.pi * f * tt) + e * 0.3 * np.sin(2 * np.pi * f * 2.76 * tt)
    mix[i:i + len(seg)] += seg[:len(mix) - i]
mix = mix / max(1e-6, np.abs(mix).max()) * 0.9
w = wave.open('audio/mix.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes()); w.close()
json.dump(W, open('audio/words.json', 'w'), ensure_ascii=False); json.dump(TL, open('timeline.json', 'w'))
print('total', round(t, 2), [x['w'] for x in W])
