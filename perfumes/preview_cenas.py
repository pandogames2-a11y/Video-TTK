# Amostra vertical: tela limpa; miniatura + nome + notas pequenos no canto;
# legenda amarela do narrador aparecendo LETRA POR LETRA (texto de exemplo).
import subprocess, os
FONT = "/usr/share/fonts/opentype/inter/InterDisplay-Bold.otf"
FONT2 = "/usr/share/fonts/opentype/inter/Inter-SemiBold.otf"
SEC = [
 ("lemale","LE MALE LE PARFUM", "cardamomo · lavanda · baunilha", [
   ("20951",1,"O primeiro é o\nLe Male Le Parfum."), ("1244",1,"Ele tem cardamomo,\nlavanda e baunilha:"),
   ("2707",2,"um cheiro doce\ne marcante,"), ("48299",5,"perfeito pra aquele seu primo\nque vive se arrumando pro rolê.")]),
 ("malbec","MALBEC", "amadeirado · álcool de vinho", [
   ("8197",3,"O segundo é o Malbec."), ("17782",8,"Amadeirado e forte,"),
   ("41257",1,"feito com álcool de vinho."), ("52407",3,"É a cara do seu pai…\nou daquele tio do pavê.")]),
 ("lily","LILY", "floral · suave", [
   ("4075",3,"O terceiro é o Lily.\nFloral, suave e elegante."), ("1187",4,"Esse aqui é pra sua mãe,\nque merece o melhor presente.")]),
 ("goodgirl","GOOD GIRL", "jasmim · cacau · café", [
   ("40746",2,"O quarto é o Good Girl."), ("100253",3,"Tem jasmim, cacau e café:\ndoce e misterioso."),
   ("41112",2,"Perfeito pra sua irmã\nou pra namorada.")]),
 ("kaiak","KAIAK", "fresco · cítrico", [
   ("100170",3,"E o quinto é o Kaiak."), ("9294",2,"Fresquinho e cítrico,"),
   ("966",0,"ótimo pro calor\ndo fim de ano."), ("4167",1,"Agrada qualquer um\nda família.")]),
]
DUR, CPS = 2.6, 22   # duração de cada cena; letras por segundo (depois vem do tempo da narração)
T = "tmp_prev"; os.makedirs(T, exist_ok=True)
parts, events, t0 = [], [], 0.0
def ts(t): return f"{int(t//3600)}:{int(t%3600//60):02d}:{t%60:05.2f}"
for i,(key,name,notes,clips) in enumerate(SEC):
    open(f"{T}/name.txt","w").write(name); open(f"{T}/notes.txt","w").write(notes)
    for j,(cid,ss,cap) in enumerate(clips):
        out = f"{T}/{i}_{j}.mp4"
        fc = ("[0:v]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,setsar=1,fps=30,fade=t=in:st=0:d=0.25[bg];"
              "[bg][1:v]overlay=40:70,"
              f"drawtext=fontfile={FONT}:textfile={T}/name.txt:fontsize=30:fontcolor=white@0.9:borderw=3:bordercolor=black@0.6:x=140:y=100,"
              f"drawtext=fontfile={FONT2}:textfile={T}/notes.txt:fontsize=24:fontcolor=white@0.8:borderw=3:bordercolor=black@0.6:x=140:y=140")
        subprocess.run(["ffmpeg","-y","-v","error","-ss",str(ss),"-i",f"clips/{cid}.mp4","-i",f"thumbs/{key}.png","-t",str(DUR),"-an",
                        "-filter_complex",fc,"-c:v","libx264","-preset","veryfast","-crf","23","-pix_fmt","yuv420p",out], check=True)
        parts.append(out)
        # legenda: cada letra começa invisível e acende na sua vez (máquina de escrever)
        txt, ms = "", 0
        for ch in cap:
            if ch == "\n": txt += "\\N"; continue
            ms += 1000/CPS
            txt += "{\\alpha&HFF&\\t(%d,%d,\\alpha&H00&)}%s" % (ms, ms+60, ch)
        events.append(f"Dialogue: 0,{ts(t0+0.1)},{ts(t0+DUR)},Cap,,0,0,0,,{txt}")
        t0 += DUR
open(f"{T}/list.txt","w").write("".join(f"file '{os.path.basename(p)}'\n" for p in parts))
subprocess.run(["ffmpeg","-y","-v","error","-f","concat","-safe","0","-i",f"{T}/list.txt","-c","copy",f"{T}/bg.mp4"], check=True)
open(f"{T}/cap.ass","w").write("""[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Cap,Inter Display,66,&H0000D4FF,&H0000D4FF,&H00000000,&H80000000,-1,0,0,0,100,100,0,0,1,7,2,2,60,60,400,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
""" + "\n".join(events) + "\n")
subprocess.run(["ffmpeg","-y","-v","error","-i",f"{T}/bg.mp4","-vf",f"ass={T}/cap.ass","-c:v","libx264","-preset","veryfast","-crf","23",
                "-pix_fmt","yuv420p","amostra_cenas_perfumes.mp4"], check=True)
