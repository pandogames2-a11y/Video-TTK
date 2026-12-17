"""Kit de percussão de funk ORIGINAL (sintetizado do zero), afinado em Dó, para arrastar no FL Studio.
Uso: python3 kit.py [BPM]  ->  pasta kit_funk_do/ com one-shots (WAV) + loops de 130 BPM + prévia.
Nenhum sample de terceiros: tudo é gerado por código."""
import os, sys, numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt

SR = 44100
BPM = float(sys.argv[1]) if len(sys.argv) > 1 else 130
STEP = 60 / BPM / 4
BAR = STEP * 16
OUT = 'kit_funk_do'
rng = np.random.default_rng(11)

def bp(x, lo, hi, o=2): return sosfilt(butter(o, [lo, hi], 'band', fs=SR, output='sos'), x)
def hp(x, f, o=2): return sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x)
def lp(x, f, o=2): return sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x)
def env(n, a=.002, d=.2):
    t = np.arange(n) / SR
    return np.minimum(t / a, 1) * np.exp(-t / d)
def hz(nome):
    notas = {'C': 0, 'C#': 1, 'D': 2, 'D#': 3, 'E': 4, 'F': 5, 'F#': 6, 'G': 7, 'G#': 8, 'A': 9, 'A#': 10, 'B': 11}
    n, o = nome[:-1], int(nome[-1])
    return 440 * 2 ** ((notas[n] + 12 * (o + 1) - 69) / 12)
def osc(f, n):
    return np.sin(2 * np.pi * np.cumsum(np.broadcast_to(f, (n,))) / SR)
def norm(x, peak=.89):
    x = x - np.mean(x[:64]) * 0
    m = np.abs(x).max()
    return x / m * peak if m > 0 else x
def fade(x, ms=6):
    k = int(ms / 1000 * SR); x = x.copy(); x[-k:] *= np.linspace(1, 0, k); return x

# ---------------- sons ----------------
def shaker(kind='frente'):            # chocalho / ganzá: chiado com "arrasto" no começo
    n = int(.13 * SR); t = np.arange(n) / SR
    x = hp(bp(rng.standard_normal(n), 4500, 12000, 3), 3500)
    a = .018 if kind == 'frente' else .035           # "trás" = mais arrastado
    e = np.minimum(t / a, 1) ** 2 * np.exp(-np.maximum(t - a, 0) / (.03 if kind == 'frente' else .045))
    return fade(x * e)

def tamborzao(nota='C3', seco=False):    # tambor grave do tamborzão (couro + "tapa")
    n = int(.35 * SR); t = np.arange(n) / SR; f0 = hz(nota)
    f = f0 * (1 + .45 * np.exp(-t * 45))
    corpo = osc(f, n) * env(n, .001, .07 if seco else .13)
    harm = osc(f * 1.58, n) * env(n, .001, .04) * .35
    tapa = bp(rng.standard_normal(n), 900, 3500) * env(n, .0005, .008) * .5
    return fade(np.tanh((corpo + harm + tapa) * 1.6))

def berimbau(nota='C3', abre=True):   # corda de metal + cabaça abrindo ("tóim")
    n = int(.7 * SR); t = np.arange(n) / SR; f0 = hz(nota)
    f = f0 * (1 + .06 * np.exp(-t * 30))              # "entorta" um pouco no ataque
    corda = sum(osc(f * k, n) / k ** 1.1 * env(n, .001, .5 / k ** .6) for k in range(1, 9))
    if abre:   # filtro que abre e fecha, como a cabaça encostando e saindo da barriga
        lfo = .5 - .5 * np.cos(2 * np.pi * 2.2 * np.minimum(t, .45))
        y = np.zeros(n); blk = 512
        for i in range(0, n, blk):
            fc = 500 + 2600 * lfo[i]
            y[i:i + blk] = bp(corda[max(0, i - 2048):i + blk], fc * .5, min(fc * 1.6, 18000))[-len(corda[i:i + blk]):]
        corda = y * 1.6 + corda * .25
    pancada = bp(rng.standard_normal(n), 2000, 6000) * env(n, .0005, .006) * .4   # baqueta no arame
    return fade(norm(np.tanh(corda * 1.4) + pancada))

def palma():
    n = int(.3 * SR); x = bp(rng.standard_normal(n), 900, 4200)
    e = np.zeros(n)
    for o in (0, .009, .019):
        i = int(o * SR); e[i:] += env(n - i, .001, .011 if o < .019 else .14)
    return fade(x * e)

def estalo():                          # snap de dedo
    n = int(.12 * SR); x = bp(rng.standard_normal(n), 1800, 7000)
    return fade(x * env(n, .0005, .02) + osc(hz('C6'), n) * env(n, .0005, .01) * .3)

def chimbal(aberto=False):
    n = int((.3 if aberto else .06) * SR)
    x = hp(sum(np.sign(osc(f, n)) for f in (317, 449, 540, 612, 797, 912)) / 6 + rng.standard_normal(n) * .4, 7000, 4)
    return fade(x * env(n, .0005, .09 if aberto else .016))

def bumbo():
    n = int(.4 * SR); t = np.arange(n) / SR
    f = 50 + 170 * np.exp(-t * 38)
    click = hp(rng.standard_normal(n), 3000) * env(n, .0003, .003) * .3
    return fade(np.tanh((osc(f, n) * env(n, .001, .17) + click) * 2.4))

def g808(nota='C1', dur=1.4, glide=None):  # 808 afinado (glide = nota de onde escorrega)
    n = int(dur * SR); t = np.arange(n) / SR; f0 = hz(nota)
    if glide: f = hz(glide) + (f0 - hz(glide)) * (1 - np.exp(-t * 18))
    else: f = f0 * (1 + .8 * np.exp(-t * 55))
    s = osc(f, n); s = np.tanh(s * 2.0) * .8 + osc(f * 2, n) * .1
    e = np.minimum(t / .004, 1) * np.exp(-t / (dur * .55))
    return fade(s * e, 30)

def tamborim():
    n = int(.12 * SR); t = np.arange(n) / SR
    s = osc(hz('C5') * (1 + .2 * np.exp(-t * 80)), n) * env(n, .0005, .025)
    return fade(np.tanh((s + bp(rng.standard_normal(n), 2000, 6000) * env(n, .0005, .01)) * 2))

def agogo(nota='C5'):
    n = int(.4 * SR); f0 = hz(nota)
    s = sum(osc(f0 * k, n) * a * env(n, .0008, d) for k, a, d in ((1, 1, .18), (2.76, .4, .07), (5.4, .2, .03)))
    return fade(s)

# ---------------- grava os one-shots ----------------
os.makedirs(OUT + '/one_shots', exist_ok=True); os.makedirs(OUT + '/loops_%dbpm' % BPM, exist_ok=True)
def save(path, x):
    x = norm(x); st = np.stack([x, x], 1)
    wavfile.write(path, SR, (st * 32767).astype(np.int16))

KIT = {
    'chocalho_frente': shaker('frente'), 'chocalho_tras': shaker('tras'),
    'tamborzao_C': tamborzao('C3'), 'tamborzao_G': tamborzao('G2'), 'tamborzao_seco_C': tamborzao('C3', True),
    'tamborzao_agudo_E': tamborzao('E3', True),
    'palma': palma(), 'estalo': estalo(), 'chimbal_fechado': chimbal(), 'chimbal_aberto': chimbal(True),
    'bumbo': bumbo(), 'tamborim': tamborim(), 'agogo_C': agogo('C5'), 'agogo_G': agogo('G4'),
    '808_C1': g808('C1'), '808_C2': g808('C2', 1.0), '808_G1': g808('G1'), '808_F1': g808('F1'), '808_A1': g808('A1'),
    '808_C1_escorrega_de_G1': g808('C1', 1.4, 'G1'),
}
for nota in ('C3', 'D3', 'E3', 'G3', 'A3', 'C4'):    # escala de Dó maior pentatônica
    KIT['berimbau_' + nota] = berimbau(nota)
KIT['berimbau_C3_fechado'] = berimbau('C3', False)
for k, x in KIT.items(): save(f'{OUT}/one_shots/{k}.wav', x)

# ---------------- loops de 1 compasso (16 passos) ----------------
def loop(parts, bars=1):
    buf = np.zeros(int(bars * BAR * SR) + SR)
    for b in range(bars):
        for snd, steps, g in parts:
            for s in steps:
                i = int((b * BAR + s * STEP) * SR); j = min(len(buf), i + len(snd)); buf[i:j] += snd[:j - i] * g
    tail = buf[int(bars * BAR * SR):]; buf = buf[:int(bars * BAR * SR)]
    buf[:len(tail)] += tail                                   # o rabo volta pro começo: loop sem emenda
    return buf

SH = [(KIT['chocalho_frente'], range(0, 16, 2), .8), (KIT['chocalho_tras'], range(1, 16, 2), .45)]
TZ = [(KIT['tamborzao_C'], [3, 6, 11, 14], .9), (KIT['tamborzao_seco_C'], [10], .6), (KIT['tamborzao_agudo_E'], [7, 15], .5)]
BB = [(KIT['bumbo'], [0, 8], 1.0)]
PA = [(KIT['palma'], [4, 12], .7), (KIT['estalo'], [12], .3)]
HH = [(KIT['chimbal_fechado'], range(0, 16, 2), .35)]
BR = [(KIT['berimbau_C3'], [0], .7), (KIT['berimbau_G3'], [6], .5), (KIT['berimbau_C4'], [10], .45)]
L = OUT + '/loops_%dbpm/' % BPM
save(L + 'loop_chocalho.wav', loop(SH))
save(L + 'loop_tamborzao.wav', loop(TZ + BB))
save(L + 'loop_palma_estalo.wav', loop(PA))
save(L + 'loop_berimbau_C.wav', loop(BR))

# ---------------- prévia: 8 compassos montando aos poucos ----------------
bars = []
camadas = [SH, SH, SH + TZ + BB, SH + TZ + BB, SH + TZ + BB + PA + HH, SH + TZ + BB + PA + HH + BR,
           SH + TZ + BB + PA + HH + BR, SH + TZ + BB + PA + HH + BR]
raiz = ['808_C1', '808_C1', '808_A1', '808_A1', '808_F1', '808_F1', '808_G1', '808_C1_escorrega_de_G1']
for i, c in enumerate(camadas):
    x = loop(c)
    if i >= 2:
        g = KIT[raiz[i]][:int(BAR * .5 * SR)]; x[:len(g)] += fade(g, 40) * .8
        g2 = KIT[raiz[i]][:int(BAR * .45 * SR)]; k = int(8 * STEP * SR); x[k:k + len(g2)] += fade(g2, 40) * .7
    bars.append(x)
prev = np.concatenate(bars); prev = np.tanh(prev * 1.2)
save(OUT + '/previa_kit_%dbpm.wav' % BPM, prev)
print(len(KIT), 'one-shots +', 4, 'loops + prévia em', OUT)
