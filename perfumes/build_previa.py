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

# 1) voz de cada fala (cache pelo texto)
t, plan = GAP, []
for f in R["falas"]:
    wav = f"audio/{f['id']}.wav"; key = f"audio/{f['id']}.txt"
    if not (os.path.exists(wav) and os.path.exists(key) and open(key).read() == f["say"]):
        subprocess.run(["python3","-m","piper","-m",PIPER+".onnx","-c",PIPER+".onnx.json","-f",wav,"--length-scale","0.88"],
                       input=f["say"].encode(), check=True, capture_output=True)
        open(key,"w").write(f["say"])
    d = dur(wav); plan.append((f, t, d)); t += d + GAP
END = t + 0.5

# 2) pedaços: cada parte da fala ganha um tempo proporcional ao tamanho do texto
caps, scenes, prods = [], [], []
for i,(f, st, d) in enumerate(plan):
    nxt = plan[i+1][1] if i+1 < len(plan) else END
    tot = sum(max(len(p[0]),20) for p in f["partes"]); s = st
    for j,(cap, cenas) in enumerate(f["partes"]):
        cd = d * max(len(cap),20) / tot
        e = s + cd if j < len(f["partes"]) - 1 else nxt
        if cap: caps.append((s, s + cd, cap))
        n = len(cenas)
        for k,c in enumerate(cenas):
            a = (s if not (i == 0 and j == 0 and k == 0) else 0) + (e - s) * k / n if k else (0 if (i == 0 and j == 0) else s)
            b = s + (e - s) * (k + 1) / n
            scenes.append((c, a, b, f.get("produto")))
        s = e
    if f.get("titulo"): title_at = st
    if f.get("produto"): prods.append((f["produto"], st, nxt))
scenes.sort(key=lambda x: x[1])
for k in range(len(scenes)-1):   # sem buracos
    c,a,b,p = scenes[k]; scenes[k] = (c,a,scenes[k+1][1],p)
c,a,b,p = scenes[-1]; scenes[-1] = (c,a,END,p)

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
for i,(a,b,c) in enumerate(caps):
    n = sum(1 for ch in c if ch != "\n"); step = (b - a) * 1000 * 0.9 / max(1, n)
    txt, ms = "", 0
    for ch in c:
        if ch == "\n": txt += "\\N"; continue
        txt += "{\\alpha&HFF&\\t(%d,%d,\\alpha&H00&)}%s" % (ms, ms + 50, ch); ms += step
    end = caps[i+1][0] if i+1 < len(caps) else END
    ev.append(f"Dialogue: 3,{ts(a)},{ts(min(end, b + 1.2))},Cap,,0,0,0,,{txt}")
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
for i,(f,st,d) in enumerate(plan): cmd += ["-i", f"audio/{f['id']}.wav"]
fc += "".join(f"[{na+i}:a]adelay={int(st*1000)}:all=1[a{i}];" for i,(f,st,d) in enumerate(plan))
fc += "".join(f"[a{i}]" for i in range(len(plan))) + f"amix=inputs={len(plan)}:normalize=0,apad[a]"
cmd += ["-filter_complex", fc, "-map","[v]","-map","[a]","-t",f"{END:.2f}","-c:v","libx264","-preset","veryfast","-crf","20",
        "-pix_fmt","yuv420p","-c:a","aac","-b:a","160k", OUT]
subprocess.run(cmd, check=True)
print("ok", OUT, round(END,2))
