# efeitos sonoros da parte 2 (executado dentro do build_audio.py com PART=2)
whoosh(0, .45, .35); thud(.05, .35)
drone(0, SCN['king']['t0'], .05)
chime(wt('enaldinho', 'king') - .1); thud(wt('enaldinho', 'king'), .5)
whoosh(SCN['past']['t0'], 1.0, .2)
party(SCN['aura']['t0'], SCN['zap']['t1'] - SCN['aura']['t0'], .09)
for k in range(5): chime(wt('aura', 'aura') + k * .5)
r0 = wt('quebraram', 'roof'); boom(r0, .7); thud(r0 + .05, .7)
for k in range(3): add(tone(400 + k * 90, .25, 8), wt('energético', 'roof') + k * .18, .05)
whoosh(SCN['taken']['t0'], 1.2, .2); drone(SCN['taken']['t0'], SCN['shake']['t0'] - SCN['taken']['t0'], .07)
# risada do Enaldinho: só um "ha ha ha" sintético grave
tl = SCN['laugh']['say0']
for k in range(6): t_ = T(.16); add(np.sin(2 * np.pi * (180 - k * 6) * t_) * np.sin(np.pi * t_ / .16) * (1 + .5 * np.sin(2 * np.pi * 30 * t_)), tl + k * .2, .08)
chime(wt('danonão', 'danone'))
s0 = wt('tremer', 'shake') - .6
for k in range(10): boom(s0 + k * .22, .18)
e0 = SCN['edu']['t0']; add(tone(880, 3.0, 1.0, ((1.5, .5), (2, .4))), e0 + .3, .08); bell(wt('lendário', 'edu'), .4)
c0 = wt('rajada', 'clash')
for k in range(9): engine(c0 + k * .18, .5, 70, .05, .1)
lz = wt('torre', 'clash')  # torre de bolacha: pancadas pesadas + estalos crocantes
for k in range(10): thud(lz + .1 + k * .13, .22); add(LP(noise(.12), .35) * np.exp(-T(.12) * 25), lz + .1 + k * .13, .12)
boom(lz + 1.5, .5)
boom(SCN['rip']['t0'] + .2, .8); whoosh(wt('desintegrou', 'rip'), 1.0, .3)
d0 = wt('destino', 'doom'); bell(d0 - .2, .45); boom(wt('derrotando', 'doom'), .6)
tw = SCN['twist']['t0']; drone(tw, SCN['part3']['t0'] - tw + .5, .09)
p3 = SCN['part3']['t0']
ct = SCN.get('cta') or SCN.get('cta_ig'); chime(ct['t0'] + .15)
