# Prévia da ABERTURA (texto do usuário, 08/12): cenas reais de Natal + voz provisória Piper
# + legenda amarela letra por letra acompanhando a fala.
import subprocess, os
T = "tmp_ab"; os.makedirs(T, exist_ok=True)
GAP = 0.3
# (arquivo de voz, [pedaços de legenda])
FALAS = [("audio/f1.wav", ["Natal chegando e você ainda\nnão sabe o que vai dar", "pra quem você tirou\nno amigo secreto?"]),
         ("audio/f2.wav", ["Calma, que nesse vídeo\neu vou te ajudar."]),
         ("audio/f3.wav", ["5 presentes de Natal que\nsua família vai adorar."])]
def dur(f): return float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",f]))
t, caps, audio_in = GAP, [], []
for f, chunks in FALAS:
    d = dur(f); audio_in.append((f, t))
    n = sum(len(c) for c in chunks); s = t
    for c in chunks:
        cd = d * len(c) / n; caps.append((s, s + cd, c)); s += cd
    t += d + GAP
END = t + 0.4
# cenas: (clipe, início no clipe, começa em, termina em)
CENAS = [("44562",4,0,1.5), ("4713",2,1.5,caps[1][0]), ("14839",3,caps[1][0],caps[2][0]),
         ("100608",1,caps[2][0],caps[3][0]), ("42063",1,caps[3][0],END-1.2,0.8), ("46407",3,END-1.2,END)]
parts = []
for k,(cid,ss,a,b,*cx) in enumerate(CENAS):
    cx = cx[0] if cx else 0.5
    out = f"{T}/{k}.mp4"
    subprocess.run(["ffmpeg","-y","-v","error","-ss",str(ss),"-i",f"clips/{cid}.mp4","-t",f"{b-a:.3f}","-an","-vf",
        f"scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920:(iw-ow)*{cx}:0,setsar=1,fps=30",
        "-c:v","libx264","-preset","veryfast","-crf","20","-pix_fmt","yuv420p",out], check=True)
    parts.append(out)
open(f"{T}/list.txt","w").write("".join(f"file '{os.path.basename(p)}'\n" for p in parts))
subprocess.run(["ffmpeg","-y","-v","error","-f","concat","-safe","0","-i",f"{T}/list.txt","-c","copy",f"{T}/bg.mp4"], check=True)
def ts(x): return f"{int(x//3600)}:{int(x%3600//60):02d}:{x%60:05.2f}"
ev = []
ta = caps[-1][0]; caps = caps[:-1]
W = lambda d: "{\\alpha&HFF&\\fscx60\\fscy60\\t(%d,%d,\\alpha&H00&\\fscx108\\fscy108)\\t(%d,%d,\\fscx100\\fscy100)}" % (d, d+180, d+180, d+300)
ev.append(f"Dialogue: 0,{ts(ta)},{ts(END)},Dim,,0,0,0,,{{\\fad(250,0)\\p1}}m 0 0 l 1080 0 1080 1920 0 1920{{\\p0}}")
def circ(r):
    k = r*0.5523
    return (f"m {r} 0 b {r+k} 0 {2*r} {r-k} {2*r} {r} b {2*r} {r+k} {r+k} {2*r} {r} {2*r} "
            f"b {r-k} {2*r} 0 {r+k} 0 {r} b 0 {r-k} {r-k} 0 {r} 0")
# brilho de fundo, como uma lanterna ligada lá atrás (halo largo + miolo claro), pulsando de leve
for r, bl, al, col in ((470, 140, "A8", "&H60C8FF&"), (230, 90, "60", "&HC0F0FF&"), (90, 45, "30", "&HFFFFFF&")):
    ev.append(f"Dialogue: 1,{ts(ta)},{ts(END)},Star,,0,0,0,,{{\\an5\\pos(540,930)\\blur{bl}\\1c{col}\\alpha&HFF&"
              f"\\t(0,500,\\alpha&H{al}&)\\t(500,{int((END-ta)*1000)},\\fscx112\\fscy112)\\p1}}{circ(r)}{{\\p0}}")
ev.append(f"Dialogue: 2,{ts(ta)},{ts(END)},Num,,0,0,0,,{{\\pos(540,760)}}" + W(0) + "5")
ev.append(f"Dialogue: 2,{ts(ta)},{ts(END)},Tit,,0,0,0,,{{\\pos(540,960)}}" + W(250) + "PRESENTES " + W(480) + "DE NATAL")
ev.append(f"Dialogue: 2,{ts(ta)},{ts(END)},Sub,,0,0,0,,{{\\pos(540,1090)}}" + W(800) + "QUE SUA FAMÍLIA " + W(1150) + "VAI ADORAR")
for i,(a,b,c) in enumerate(caps):
    letters = [ch for ch in c if ch != "\n"]; step = (b - a) * 1000 * 0.9 / max(1, len(letters))
    txt, ms = "", 0
    for ch in c:
        if ch == "\n": txt += "\\N"; continue
        txt += "{\\alpha&HFF&\\t(%d,%d,\\alpha&H00&)}%s" % (ms, ms + 50, ch); ms += step
    end = caps[i+1][0] if i+1 < len(caps) else ta
    ev.append(f"Dialogue: 0,{ts(a)},{ts(end)},Cap,,0,0,0,,{txt}")
open(f"{T}/cap.ass","w").write("""[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Cap,Inter Display,66,&H0000D4FF,&H0000D4FF,&H00000000,&H80000000,-1,0,0,0,100,100,0,0,1,7,2,2,60,60,400,1
Style: Dim,Inter Display,10,&H70000000,&H70000000,&H00000000,&H00000000,0,0,0,0,100,100,0,0,1,0,0,7,0,0,0,1
Style: Num,Inter Display,300,&H00FFFFFF,&H00FFFFFF,&H00000000,&H80000000,-1,0,0,0,100,100,0,0,1,10,4,5,0,0,0,1
Style: Star,Inter Display,10,&H0000D4FF,&H0000D4FF,&H0000A0FF,&H00000000,0,0,0,0,100,100,0,0,1,0,0,7,0,0,0,1
Style: Tit,Inter Display,108,&H00FFFFFF,&H00FFFFFF,&H00000000,&H80000000,-1,0,0,0,100,100,0,0,1,8,4,5,0,0,0,1
Style: Sub,Inter Display,62,&H00FFFFFF,&H00FFFFFF,&H00000000,&H80000000,-1,0,0,0,100,100,0,0,1,6,3,5,0,0,0,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
""" + "\n".join(ev) + "\n")
cmd = ["ffmpeg","-y","-v","error","-i",f"{T}/bg.mp4"]
for f,_ in audio_in: cmd += ["-i", f]
mix = "".join(f"[{i+1}:a]adelay={int(st*1000)}:all=1[a{i}];" for i,(f,st) in enumerate(audio_in))
mix += "".join(f"[a{i}]" for i in range(len(audio_in))) + f"amix=inputs={len(audio_in)}:normalize=0,apad[a]"
cmd += ["-filter_complex", f"[0:v]ass={T}/cap.ass[v];" + mix, "-map","[v]","-map","[a]","-c:v","libx264","-preset","veryfast","-crf","20",
        "-pix_fmt","yuv420p","-c:a","aac","-b:a","160k","-t",f"{END:.2f}","abertura_previa.mp4"]
subprocess.run(cmd, check=True)
print("ok", round(END,2))
