# Monta a prévia do vídeo "5 presentes de Natal" a partir do roteiro.json:
# voz provisória (Piper), cenas reais do Mixkit, legenda amarela letra por letra,
# título no centro, e o cantinho do produto (miniatura + nome + código do Mercado Livre).
import json, math, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFilter
R = json.load(open("roteiro.json"))
T = "tmp_build"; os.makedirs(T, exist_ok=True); os.makedirs("audio", exist_ok=True)
FONT = "/usr/share/fonts/opentype/inter/InterDisplay-Bold.otf"
PIPER = "../tts/vits-piper-pt_BR-faber-medium/pt_BR-faber-medium"
GAP = 0.3
OUT = sys.argv[1] if len(sys.argv) > 1 else "previa.mp4"
VERSAO = os.environ.get("VERSAO", "tiktok")
R["falas"] = [f for f in R["falas"] if f.get("versao", VERSAO) == VERSAO]

def dur(f): return float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",f]))
def ts(x): return f"{int(x//3600)}:{int(x%3600//60):02d}:{x%60:05.2f}"

# 1) voz de cada fala: TTS=eleven usa o ElevenLabs (voz Will, com o tempo exato de cada letra); senão Piper (provisória)
ELEVEN = os.environ.get("TTS") == "eleven"
SPEED = float(os.environ.get("SPEED", "1.1"))
NARR = {"voice_id": "bIHbv24MWmeRgasZH58o", "model_id": "eleven_multilingual_v2", "stability": 0.72, "similarity_boost": 0.85, "style": 0.0, "seed": 4242}
HOSTS = os.environ.get("ELEVEN_HOSTS", "api.us.elevenlabs.io,api.elevenlabs.io").split(",")
def eleven(text, out, prev, nxt):
    import hashlib, urllib.request, urllib.error, base64
    os.makedirs("audio/cache", exist_ok=True)
    k = hashlib.sha1(json.dumps([text, NARR, prev, nxt], sort_keys=True).encode()).hexdigest()[:16]
    cj = f"audio/cache/{k}.json"
    if not os.path.exists(cj):
        body = json.dumps({"text": text, "model_id": NARR["model_id"], "seed": NARR["seed"], "previous_text": prev, "next_text": nxt,
                           "voice_settings": {"stability": NARR["stability"], "similarity_boost": NARR["similarity_boost"], "style": NARR["style"], "use_speaker_boost": True}}).encode()
        err = None
        for host in HOSTS:
            rq = urllib.request.Request(f"https://{host}/v1/text-to-speech/{NARR['voice_id']}/with-timestamps?output_format=mp3_44100_128",
                                        data=body, headers={"xi-api-key": "proxy-injected", "Content-Type": "application/json"})
            try: d = json.load(urllib.request.urlopen(rq, timeout=120)); json.dump(d, open(cj, "w")); err = None; break
            except urllib.error.HTTPError as e: err = f"{host}: {e.code} {e.read()[:200]}"
        if err: raise SystemExit("ElevenLabs: " + err)
    d = json.load(open(cj)); mp3 = out + ".mp3"; open(mp3, "wb").write(base64.b64decode(d["audio_base64"]))
    subprocess.run(["ffmpeg","-y","-v","error","-i",mp3,"-af",f"atempo={SPEED}","-ar","44100","-ac","1",out], check=True); os.remove(mp3)
    al = d.get("alignment") or d.get("normalized_alignment")
    return [(c, x / SPEED) for c, x in zip(al["characters"], al["character_start_times_seconds"])]
t, plan = GAP, []
for i, f in enumerate(R["falas"]):
    if ELEVEN:
        wav = f"audio/el_{f['id']}.wav"
        prev = R["falas"][i-1]["say"] if i else ""; nxt = R["falas"][i+1]["say"] if i+1 < len(R["falas"]) and "versao" not in R["falas"][i+1] else ""
        if f.get("cortada"): continue   # fala tirada do vídeo (só fica como contexto da voz, mantém o cache)
        chars = eleven(f["say"], wav, prev, nxt)
    else:
        if f.get("cortada"): continue
        wav = f"audio/{f['id']}.wav"; key = f"audio/{f['id']}.txt"; chars = None
        if not (os.path.exists(wav) and os.path.exists(key) and open(key).read() == f["say"]):
            subprocess.run(["python3","-m","piper","-m",PIPER+".onnx","-c",PIPER+".onnx.json","-f",wav,"--length-scale","0.88"],
                           input=f["say"].encode(), check=True, capture_output=True)
            open(key,"w").write(f["say"])
    f["_wav"] = wav; d = dur(wav); plan.append((f, t, d, chars)); t += d + GAP
END = t + 0.5

import re, unicodedata
def norm(w): return re.sub(r"[^a-z0-9]", "", unicodedata.normalize("NFD", w.lower()).encode("ascii","ignore").decode())
def bounds(f, d, chars):
    """início (s) de cada parte dentro da fala: pelo tempo da 1ª palavra da parte (ElevenLabs) ou pelo tamanho do texto."""
    P = f["partes"]
    if chars:
        say = "".join(c for c, _ in chars); out, pos = [0.0], 0
        for cap, _ in P[1:]:
            w = norm(cap.split()[0]) if cap.split() else ""
            m = None
            for mm in re.finditer(r"\S+", say):
                if mm.start() > pos and norm(mm.group()) == w: m = mm; break
            if m: pos = m.start(); out.append(chars[m.start()][1])
            else: out.append(None)
        tot = sum(max(len(p[0]),20) for p in P); acc = 0
        for j in range(1, len(P)):   # o que não achou fica proporcional
            acc += max(len(P[j-1][0]),20)
            if out[j] is None: out[j] = d * acc / tot
        return out
    tot = sum(max(len(p[0]),20) for p in P); out, acc = [], 0
    for cap, _ in P: out.append(d * acc / tot); acc += max(len(cap),20)
    return out

# 2) pedaços: cada parte da fala com o seu tempo
caps, scenes, prods = [], [], []
for i,(f, st, d, chars) in enumerate(plan):
    nxt = plan[i+1][1] if i+1 < len(plan) else END
    B = bounds(f, d, chars) + [d]
    for j,(cap, cenas) in enumerate(f["partes"]):
        s = st + B[j]; e = st + B[j+1] if j < len(f["partes"]) - 1 else nxt
        if cap: caps.append((s, st + B[j+1], cap))
        n = len(cenas)
        for k,c in enumerate(cenas):
            a = 0 if (i == 0 and j == 0 and k == 0) else s + (e - s) * k / n
            scenes.append((c, a, s + (e - s) * (k + 1) / n, f.get("produto")))
    if f.get("titulo"): title_at = st
    if f.get("produto"): prods.append((f["produto"], st, nxt))
scenes.sort(key=lambda x: x[1])
for k in range(len(scenes)-1):   # sem buracos
    c,a,b,p = scenes[k]; scenes[k] = (c,a,scenes[k+1][1],p)
c,a,b,p = scenes[-1]; scenes[-1] = (c,a,END,p)
merged = []   # foto do mesmo produto em seguida = uma tomada só (zoom contínuo, sem piscar)
for sc in scenes:
    if merged and sc[0][0] in ("PROD","FINAL") and merged[-1][0][0] == sc[0][0] and merged[-1][3] == sc[3]:
        merged[-1] = (merged[-1][0], merged[-1][1], sc[2], sc[3])
    else: merged.append(sc)
scenes = merged

# 3) imagem do produto em destaque (fundo escuro + foto grande)
def prod_card(pid):
    out = f"{T}/card_{pid}.png"
    W,H = 1080,1920; bg = Image.new("RGB",(W,H),(18,22,34)); d = ImageDraw.Draw(bg)
    for r in range(900,0,-6):
        c = int(18 + 40*(1-r/900)); d.ellipse([W/2-r, 860-r*0.9, W/2+r, 860+r*0.9], fill=(c, c+6, c+22))
    ph = Image.open(R["produtos"][pid]["foto"]).convert("RGBA"); k = min(900/ph.width, 900/ph.height)
    ph = ph.resize((int(ph.width*k), int(ph.height*k)), Image.LANCZOS)
    sh = Image.new("RGBA", bg.size, (0,0,0,0)); m = ph.split()[3]
    sh.paste((0,0,0,170), ((W-ph.width)//2+10, 860-ph.height//2+24), m); sh = sh.filter(ImageFilter.GaussianBlur(22))
    bg = bg.convert("RGBA"); bg.alpha_composite(sh); bg.alpha_composite(ph, ((W-ph.width)//2, 860-ph.height//2))
    bg.convert("RGB").save(out); return out

def final_card():
    out = f"{T}/final_{VERSAO}.png"
    W,H = 1080,1920; bg = Image.new("RGB",(W,H),(16,20,32)); d = ImageDraw.Draw(bg)
    for r in range(1000,0,-8):
        c = int(16 + 34*(1-r/1000)); d.ellipse([W/2-r, 820-r, W/2+r, 820+r], fill=(c, c+8, c+20))
    from PIL import ImageFont
    F = lambda n: ImageFont.truetype(FONT, n)
    def ctext(y, txt, size, fill, stroke=6):
        f = F(size); w = d.textlength(txt, font=f)
        d.text(((W-w)/2, y), txt, font=f, fill=fill, stroke_width=stroke, stroke_fill=(0,0,0))
    ctext(200, "OS 5 PRESENTES", 92, (255,212,0))
    pos = [(200,470),(540,470),(880,470),(370,820),(710,820)]
    for (cx,cy),pid in zip(pos, ["p1","p2","p3","p4","p5"]):
        ph = Image.open(R["produtos"][pid]["foto"]).convert("RGBA"); k = min(270/ph.width, 270/ph.height)
        ph = ph.resize((int(ph.width*k), int(ph.height*k)), Image.LANCZOS)
        d.rounded_rectangle([cx-155, cy-150, cx+155, cy+200], radius=28, fill=(255,255,255))
        bg.paste(ph, (cx-ph.width//2, cy-ph.height//2-10), ph)
        f = F(34); code = R["produtos"][pid]["codigo"]; w = d.textlength(code, font=f)
        d.text((cx-w/2, cy+148), code, font=f, fill=(20,20,20))
    if VERSAO == "ig":
        d.rounded_rectangle([110,1110,970,1290], radius=40, fill=(255,212,0))
        ctext(1135, "COMENTA", 56, (20,20,20), 0); ctext(1195, "\"EU QUERO\"", 72, (20,20,20), 0)
    else:
        d.rounded_rectangle([110,1110,970,1290], radius=40, fill=(255,212,0))
        ctext(1135, "LINKS NO GRUPO DA BIO", 58, (20,20,20), 0); ctext(1205, "TELEGRAM  •  WHATSAPP", 52, (20,20,20), 0)
    bg.save(out); return out

# 4) cada cena vira um pedaço de vídeo vertical
parts = []
for k,((cid, ss, cx, *rest), a, b, pid) in enumerate(scenes):
    out = f"{T}/s{k:03d}.mp4"; L = max(b - a, 0.1)
    if cid in ("PROD", "FINAL"):
        img = prod_card(pid) if cid == "PROD" else final_card(); fr = int(L*30)+2
        cmd = ["ffmpeg","-y","-v","error","-loop","1","-i",img,"-t",f"{L:.3f}","-vf",
               f"zoompan=z='1+0.06*on/{fr}':x='iw/2-iw/zoom/2':y='ih/2-ih/zoom/2':d=1:s=1080x1920:fps=30,fade=t=in:st=0:d=0.2"]
    else:
        cmd = ["ffmpeg","-y","-v","error","-ss",str(ss),"-i",f"clips/{cid}.mp4","-t",f"{L:.3f}","-an","-vf",
               f"scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920:(iw-ow)*{cx}:0,setsar=1,fps=30"]
    subprocess.run(cmd + ["-c:v","libx264","-preset","veryfast","-crf","20","-pix_fmt","yuv420p","-r","30",out], check=True)
    parts.append(out)
open(f"{T}/list.txt","w").write("".join(f"file '{os.path.basename(p)}'\n" for p in parts))
subprocess.run(["ffmpeg","-y","-v","error","-f","concat","-safe","0","-i",f"{T}/list.txt","-c","copy",f"{T}/bg.mp4"], check=True)

# 5) legendas, título e cantinho do produto (ASS)
ev = []
def W(d): return "{\\alpha&HFF&\\fscx60\\fscy60\\t(%d,%d,\\alpha&H00&\\fscx108\\fscy108)\\t(%d,%d,\\fscx100\\fscy100)}" % (d, d+180, d+180, d+300)
ta = title_at
ev.append(f"Dialogue: 0,{ts(ta)},{ts(scenes[[s[1] for s in scenes].index(next(s[1] for s in scenes if s[1] > ta + 2.5)) ][1]) if False else ts(plan[[p[0].get('titulo',False) for p in plan].index(True)+1][1] if any(p[0].get('titulo') for p in plan[:-1]) else END)},Dim,,0,0,0,,{{\\fad(250,0)\\p1}}m 0 0 l 1080 0 1080 1920 0 1920{{\\p0}}")
tend = ev[-1].split(",")[2]
ev.append(f"Dialogue: 2,{ts(ta)},{tend},Num,,0,0,0,,{{\\pos(540,760)}}" + W(0) + "5")
ev.append(f"Dialogue: 2,{ts(ta)},{tend},Tit,,0,0,0,,{{\\pos(540,960)}}" + W(250) + "PRESENTES " + W(480) + "DE NATAL")
ev.append(f"Dialogue: 2,{ts(ta)},{tend},Sub,,0,0,0,,{{\\pos(540,1090)}}" + W(800) + "QUE SUA FAMÍLIA " + W(1150) + "VAI ADORAR")
# legenda: UMA PALAVRA DE CADA VEZ (pedido 09/12), no tempo exato da fala (ElevenLabs) ou proporcional (Piper)
for f, st, d, chars in plan:
    if f.get("titulo"): continue
    cw = " ".join(c for c, _ in f["partes"]).split()
    if not cw: continue
    if chars:
        say = "".join(c for c, _ in chars)
        sw = [(norm(m.group()), chars[m.start()][1]) for m in re.finditer(r"\S+", say)]
    else:
        sw = [(norm(m.group()), d * m.start() / max(1, len(f["say"]))) for m in re.finditer(r"\S+", f["say"])]
    tw, j = [], 0
    for w in cw:
        k = next((k for k in range(j, min(j + 5, len(sw))) if sw[k][0] == norm(w)), None)
        if k is None: tw.append(None)
        else: tw.append(sw[k][1]); j = k + 1
    if tw[0] is None: tw[0] = 0.0
    for i in range(len(tw)):   # palavra que não bateu (ex.: "122" falado por extenso): fica entre as vizinhas
        if tw[i] is None:
            nx = next((x for x in tw[i+1:] if x is not None), d - 0.3); pv = tw[i-1]
            gap = [x for x in tw[i:]].index(next((x for x in tw[i:] if x is not None), None)) if any(x is not None for x in tw[i:]) else len(tw) - i
            tw[i] = pv + (nx - pv) / (gap + 1)
    for i, w in enumerate(cw):
        a0 = st + tw[i]; a1 = st + (tw[i+1] if i + 1 < len(cw) else d + 0.15)
        a1 = min(a1, a0 + 1.1)
        ev.append(f"Dialogue: 3,{ts(a0)},{ts(max(a1, a0 + 0.12))},Word,,0,0,0,,"
                  "{\\fad(50,40)\\blur4\\fscx82\\fscy82\\t(0,110,\\blur0\\fscx100\\fscy100)}" + w.upper())
# cantinho: um bloco por produto, do 1º ao último trecho dele
blocks = {}
for pid, a, b in prods: blocks[pid] = (min(a, blocks.get(pid,(a,b))[0]), max(b, blocks.get(pid,(a,b))[1]))
thumbs = []
for pid,(a,b) in blocks.items():
    P = R["produtos"][pid]
    ev.append(f"Dialogue: 4,{ts(a)},{ts(b)},Nome,,0,0,0,,{{\\pos(204,84)\\fad(200,200)}}{P['nome']}")
    ev.append(f"Dialogue: 4,{ts(a)},{ts(b)},Mini,,0,0,0,,{{\\pos(204,134)\\fad(200,200)}}CÓDIGO NO MERCADO LIVRE:")
    ev.append(f"Dialogue: 4,{ts(a)},{ts(b)},Cod,,0,0,0,,{{\\pos(204,166)\\fad(200,200)}}{P['codigo']}")
    thumbs.append((P["foto"], a, b))
open(f"{T}/cap.ass","w").write("""[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Word,Inter Display,96,&H0000D4FF,&H0000D4FF,&H00000000,&H80000000,-1,0,0,0,100,100,0,0,1,8,3,2,40,40,380,1
Style: Cap,Inter Display,66,&H0000D4FF,&H0000D4FF,&H00000000,&H80000000,-1,0,0,0,100,100,0,0,1,7,2,2,60,60,400,1
Style: Dim,Inter Display,10,&H70000000,&H70000000,&H00000000,&H00000000,0,0,0,0,100,100,0,0,1,0,0,7,0,0,0,1
Style: Num,Inter Display,300,&H0000D4FF,&H0000D4FF,&H00000000,&H80000000,-1,0,0,0,100,100,0,0,1,10,4,5,0,0,0,1
Style: Tit,Inter Display,108,&H0000D4FF,&H0000D4FF,&H00000000,&H80000000,-1,0,0,0,100,100,0,0,1,8,4,5,0,0,0,1
Style: Sub,Inter Display,62,&H00FFFFFF,&H00FFFFFF,&H00000000,&H80000000,-1,0,0,0,100,100,0,0,1,6,3,5,0,0,0,1
Style: Nome,Inter Display,38,&H00FFFFFF,&H00FFFFFF,&H40000000,&H00000000,-1,0,0,0,100,100,0,0,1,3,0,7,0,0,0,1
Style: Mini,Inter Display,28,&H20FFFFFF,&H20FFFFFF,&H40000000,&H00000000,-1,0,0,0,100,100,0,0,1,3,0,7,0,0,0,1
Style: Cod,Inter Display,56,&H0000D4FF,&H0000D4FF,&H00000000,&H00000000,-1,0,0,0,100,100,0,0,1,4,0,7,0,0,0,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
""" + "\n".join(ev) + "\n")

# 6) junta tudo: vídeo + miniaturas + legendas + vozes
cmd = ["ffmpeg","-y","-v","error","-i",f"{T}/bg.mp4"]
for ph,_,_ in thumbs: cmd += ["-loop","1","-i",ph]
fc, last = "", "0:v"
for k,(ph,a,b) in enumerate(thumbs):
    fc += f"[{k+1}:v]scale=145:-1,format=rgba,fade=t=in:st={a:.2f}:d=0.2:alpha=1[t{k}];[{last}][t{k}]overlay=40:70:enable='between(t,{a:.2f},{b:.2f})':shortest=1[v{k}];"
    last = f"v{k}"
fc += f"[{last}]ass={T}/cap.ass[v];"
na = len(thumbs) + 1
for i,(f,st,d,_) in enumerate(plan): cmd += ["-i", f["_wav"]]
fc += "".join(f"[{na+i}:a]adelay={int(st*1000)}:all=1[a{i}];" for i,(f,st,d,_) in enumerate(plan))
fc += "".join(f"[a{i}]" for i in range(len(plan))) + f"amix=inputs={len(plan)}:normalize=0,apad[a]"
cmd += ["-filter_complex", fc, "-map","[v]","-map","[a]","-t",f"{END:.2f}","-c:v","libx264","-preset","veryfast","-crf","20",
        "-pix_fmt","yuv420p","-c:a","aac","-b:a","160k", OUT]
subprocess.run(cmd, check=True)
print("ok", OUT, round(END,2))
