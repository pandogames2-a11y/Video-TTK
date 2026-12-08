# Efeitos sonoros do "Pirulito" (rodado dentro do build_audio.py: usa add, tone, noise, LP, whoosh, thud, chime, tick, crickets, drone, wt, SCN…)
def pop(t0, g=.25, f=520):
    t = T(.12); add(np.sin(2 * np.pi * (f + 900 * np.exp(-t * 40)) * t) * np.exp(-t * 30), t0, g)
def slurp(t0, n=3, g=.12):  # lambida molhada
    for k in range(n):
        t = T(.18); x = LP(noise(.18), .25) * np.sin(np.pi * t / .18) * (1 + .6 * np.sin(2 * np.pi * (8 + k) * t)); add(x, t0 + k * .22, g)
def suck(t0, g=.25):  # "chup!"
    t = T(.16); add(LP(noise(.16), .3) * np.exp(-t * 25) * .6 + np.sin(2 * np.pi * (700 - 2500 * t) * t) * np.exp(-t * 22), t0, g)
def step(t0, g=.12, heavy=False):
    t = T(.12); add(LP(noise(.12), .06 if heavy else .15) * np.exp(-t * (25 if heavy else 40)) * (3 if heavy else 1.5) + (np.sin(2 * np.pi * 60 * t) * np.exp(-t * 20) if heavy else 0), t0, g)
def steps(t0, t1, dt=.32, g=.1, heavy=False):
    k = t0
    while k < t1: step(k, g, heavy); k += dt
def heart(t0, t1, g=.35):
    k = t0
    while k < t1:
        for d, a in ((0, 1), (.18, .7)): t = T(.15); add(np.sin(2 * np.pi * 55 * t) * np.exp(-t * 22) * a, k + d, g)
        k += .75
def whisper(t0, d, g=.06):
    t = T(d); from scipy.signal import butter, sosfilt
    x = sosfilt(butter(2, [1500, 5000], 'bandpass', fs=SR, output='sos'), noise(d)) * (.5 + .5 * np.sin(2 * np.pi * 3.1 * t) ** 2) * np.minimum(1, t / .4) * np.minimum(1, (d - t) / .4)
    add(x * 3, t0, g)
def crackle(t0, d, g=.08):
    for k in range(int(d * 18)): t = T(.02); add(noise(.02) * np.exp(-t * 200), t0 + rng.random() * d, g * (.5 + rng.random()))
    t = T(d); add(LP(noise(d), .02) * np.minimum(1, t / .3) * np.minimum(1, (d - t) / .5) * 3, t0, g)
def fanfare(t0, g=.08):
    for k, (f, d) in enumerate([(392, .16), (523.3, .16), (659.3, .16), (784, .6)]):
        tt = T(d); x = sum(np.sign(np.sin(2 * np.pi * f * m * tt)) / m for m in (1, 2, 3)) * np.minimum(1, tt / .02) * np.minimum(1, (d - tt) / .05)
        add(LP(x, .2), t0 + k * .17, g)
def sting(t0, g=.3):
    t = T(2.5); x = sum(np.sin(2 * np.pi * f * t) for f in (110, 116.5, 233, 349)) * np.exp(-t * 1.2); add(x, t0, g * .5); boom = LP(noise(1.0), .03) * np.exp(-T(1.0) * 4) * 4; add(boom, t0, g)

whoosh(0, .45, .35); thud(.05, .35)
# abertura: cartões + gente de pirulito
for w in ('chupar', 'ou', 'lamber'): pop(wt(w, 'open') - .1)
slurp(.8, 3, .06); suck(2.0, .12)
# exemplos
for w, kind in (('tia', 'c'), ('carteiro', 'l'), ('cachorro', 'c'), ('gato', 'l')):
    t0 = wt(w, 'examples'); whoosh(t0 - .2, .3, .15); pop(t0 + .05, .2)
    if kind == 'c': suck(t0 + .35); suck(t0 + .75, .18)
    else: slurp(t0 + .3, 3, .12)
# decreto do rei
pop(SCN['decree']['t0'] + .1, .2); whoosh(wt('decreto', 'decree') - .2, .5, .15); fanfare(wt('rei', 'decree') - .1)
whoosh(wt('hoje', 'decree') - .6, .5, .25)
# menino ney
pop(SCN['ney']['t0'] + .6, .2); slurp(SCN['ney']['t0'] + 1.2, 3, .08); slurp(SCN['ney']['t0'] + 3.0, 3, .06)
pop(wt('infância', 'ney') - .2, .2); pop(wt('queria', 'ney') - .2, .2); chime(wt('chupar', 'ney'))
# pai: crime gravíssimo
thud(wt('crime', 'dad') - .1, .7)
# volta da escola
steps(SCN['school']['t0'], SCN['school']['t1'], .3, .07)
pop(wt('noite', 'school') - .2, .25); pop(wt('chupar', 'school') - .1, .25)
# amigo
thud(wt('consequência', 'friend') - .1, .6); drone(wt('consequência', 'friend'), 2.5, .04)
# decidido + vira noite
thud(SCN['decided']['t0'] + .4, .6); chime(SCN['decided']['say0'] + .1)
crickets(wt('assim', 'decided'), SCN['field']['t0'] - wt('assim', 'decided'), .03)
# quarto
for k in range(int((SCN['room']['t1'] - SCN['room']['t0']) / .5)): tick(SCN['room']['t0'] + k * .5)
pop(wt('pegou', 'room'), .15); suck(wt('enfiou', 'room') + .1, .3); chime(wt('chupar', 'room'))
# chama + voz
whoosh(wt('chama', 'flame') - .1, .8, .3); crackle(wt('chama', 'flame'), SCN['voice']['t1'] - wt('chama', 'flame'), .05)
whisper(wt('voz', 'flame') - .2, SCN['voice']['t1'] - wt('voz', 'flame') + .2, .05)
pop(wt('campo', 'voice') - .2, .2)
# sai pela janela
chime(wt('sapato', 'window')); whoosh(wt('janela', 'window') - .3, .6, .25); thud(wt('janela', 'window') + .6, .4)
steps(wt('janela', 'window') + .9, SCN['window']['t1'], .18, .09)
# campo
drone(SCN['field']['t0'], SCN['face']['t1'] - SCN['field']['t0'], .07); crickets(SCN['field']['t0'], SCN['face']['t1'] - SCN['field']['t0'], .025)
steps(SCN['field']['t0'], SCN['field']['t0'] + 1.6, .3, .08)
pop(wt('homem', 'field'), .15); thud(wt('pirulito', 'field'), .4)
steps(SCN['walk']['t0'] + .1, SCN['walk']['t1'], .5, .25, heavy=True)
heart(SCN['walk']['t0'], SCN['face']['t1'] - .5, .3)
sting(wt('viu', 'face'), .25); sting(wt('quem', 'face'), .3)
p2 = SCN['part2']['t0']; whoosh(p2, .5); thud(p2 + .4, .6)
