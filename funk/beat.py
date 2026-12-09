"""Beat de funk original (estilo funk paulista / mandelão), sintetizado do zero.
Uso: python3 beat.py [BPM] -> beat_funk.wav
Tudo é gerado por código: nenhum sample ou música de terceiros."""
import sys, numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt

SR = 44100
BPM = float(sys.argv[1]) if len(sys.argv) > 1 else 130
STEP = 60 / BPM / 4            # semicolcheia
BAR = STEP * 16
rng = np.random.default_rng(7)

def env(n, a=0.002, d=0.2):
    t = np.arange(n) / SR
    return np.minimum(t / a, 1) * np.exp(-t / d)

def kick(dur=0.35):
    n = int(dur * SR); t = np.arange(n) / SR
    f = 45 + 160 * np.exp(-t * 35)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, .001, .16)
    return np.tanh(s * 2.5) * .9

def clap():
    n = int(.25 * SR); x = rng.standard_normal(n)
    x = sosfilt(butter(2, [900, 4000], 'band', fs=SR, output='sos'), x)
    e = np.zeros(n)
    for o in (0, .011, .022):   # 3 "mãos"
        i = int(o * SR); e[i:] += env(n - i, .001, .012 if o < .02 else .13)
    return x * e * 1.6

def hat(open_=False):
    n = int((.25 if open_ else .05) * SR); x = rng.standard_normal(n)
    x = sosfilt(butter(4, 7000, 'high', fs=SR, output='sos'), x)
    return x * env(n, .001, .08 if open_ else .015) * .35

def tom(freq=150):              # o "tum" do tamborzão
    n = int(.22 * SR); t = np.arange(n) / SR
    f = freq * (1 + .6 * np.exp(-t * 40))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, .001, .09) * .55

def bass808(freq, dur):
    n = int(dur * SR); t = np.arange(n) / SR
    f = freq * (1 + .9 * np.exp(-t * 60))   # pequeno "glide" no ataque
    s = np.sin(2 * np.pi * np.cumsum(f) / SR)
    s = np.tanh(s * 2.2) * env(n, .003, dur * .9)
    return s * .55

def lead(freq, dur):
    n = int(dur * SR); t = np.arange(n) / SR
    s = sum(((2 * ((t * freq * d) % 1) - 1)) for d in (0.995, 1.0, 1.006)) / 3   # serra "gorda"
    s = sosfilt(butter(2, 2600, 'low', fs=SR, output='sos'), s)
    return s * env(n, .005, .18) * .22

def place(buf, snd, t, g=1.0):
    i = int(t * SR); j = min(len(buf), i + len(snd))
    if i < len(buf): buf[i:j] += snd[:j - i] * g

def note(n): return 440 * 2 ** ((n - 69) / 12)

# --- padrões (16 passos por compasso) ---
KICK = [0, 3, 6, 10]                 # pegada "tum . . tum . . tum . . . tum"
CLAP = [4, 12]
TOMS = [(7, 170), (8, 150), (14, 130)]
BASS = [57-24, 53-24, 55-24, 52-24]  # Lá, Fá, Sol, Mi (Lá menor), 1 por compasso
RIFF = [(0, 69), (3, 72), (6, 69), (8, 76), (10, 74), (12, 72), (14, 71)]

# estrutura: (nome, compassos)
FORM = [('intro', 4), ('sobe', 2), ('drop', 8), ('quebra', 4), ('sobe', 2), ('drop', 8), ('fim', 2)]
total = sum(b for _, b in FORM) * BAR + 2
L = np.zeros(int(total * SR)); R = np.zeros_like(L)

bar = 0
for name, nb in FORM:
    for b in range(nb):
        t0 = bar * BAR; root = note(BASS[bar % 4])
        full = name == 'drop'
        last_bar = b == nb - 1
        for s in range(16):
            ts = t0 + s * STEP
            # hats
            if name != 'intro' and s % 2 == 0: place(L, hat(), ts, .8); place(R, hat(), ts, 1)
            if full and s % 4 == 2: place(R, hat(True), ts, .6)
            # bateria
            if full or name in ('quebra', 'fim'):
                if s in KICK: k = kick(); place(L, k, ts); place(R, k, ts)
                if s in CLAP and name != 'quebra': c = clap(); place(L, c, ts, .9); place(R, c, ts * 1.0, .8)
                for st, f in TOMS:
                    if s == st and full: tm = tom(f); place(L, tm, ts, .9); place(R, tm, ts, .6)
            if name == 'sobe':                       # caixa acelerando
                every = 4 if b == 0 else (2 if s < 8 else 1)
                if s % every == 0:
                    c = clap(); g = .3 + .5 * (b * 16 + s) / 32; place(L, c, ts, g); place(R, c, ts, g)
            # baixo 808 junto do bumbo
            if (full or name in ('quebra', 'fim')) and s in KICK:
                d = (KICK[KICK.index(s) + 1] - s if s != KICK[-1] else 16 - s) * STEP
                bs = bass808(root * (2 if s == 10 and full else 1), d)
                place(L, bs, ts); place(R, bs, ts)
            # melodia
            for st, n in RIFF:
                if s == st and name in ('intro', 'drop', 'sobe') and not (name == 'sobe' and last_bar and s > 8):
                    g = .6 if name == 'intro' else 1
                    ld = lead(note(n), STEP * 2)
                    place(L, ld, ts + .012, g); place(R, ld, ts, g)
        bar += 1

mix = np.stack([L, R], 1)
mix = np.tanh(mix * 1.1)                 # cola tudo, sem estourar
mix /= np.abs(mix).max() * 1.05
wavfile.write('beat_funk.wav', SR, (mix * 32767).astype(np.int16))
print(f'beat_funk.wav  {BPM:.0f} BPM  {len(mix)/SR:.1f}s')
