"""Junta as falas (audio/l*.mp3) numa trilha e calcula a abertura da boca de cada personagem
(volume da voz a cada 1/30 s). Gera audio/mix.wav e timeline.json.
Para o vídeo de verdade, as falas serão a voz do próprio usuário."""
import json, subprocess, numpy as np
SR, FPS = 44100, 30
LINES = [  # (quem fala, arquivo, início em s)
    ('a', 'audio/l0.mp3', 0.8),
    ('b', 'audio/l1.mp3', None),
]
def load(f):
    raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', f, '-f', 's16le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.int16).astype(np.float32) / 32768
t = 0; clips = []
for who, f, st in LINES:
    x = load(f); st = st if st is not None else t + 0.35
    clips.append((who, x, st)); t = st + len(x) / SR
total = t + 1.2
mix = np.zeros(int(total * SR) + SR, np.float32)
mouth = {k: [0.0] * int(total * FPS + 2) for k in 'ab'}
for who, x, st in clips:
    i = int(st * SR); mix[i:i + len(x)] += x
    hop = SR // FPS
    for k in range(len(x) // hop):
        rms = float(np.sqrt(np.mean(x[k * hop:(k + 1) * hop] ** 2)))
        mouth[who][int(st * FPS) + k] = min(1.0, max(0.0, (rms - 0.015) * 9))
mix = (mix / max(1e-6, np.abs(mix).max()) * 0.9 * 32767).astype(np.int16)
import wave
w = wave.open('audio/mix.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(mix.tobytes()); w.close()
json.dump({'total': total, 'fps': FPS, 'mouth': mouth, 'lines': [{'who': w_, 't0': st, 't1': st + len(x) / SR} for w_, x, st in clips]}, open('timeline.json', 'w'))
print('total', round(total, 2))
