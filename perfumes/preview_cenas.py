# Monta uma amostra vertical das cenas escolhidas para cada perfume (só para aprovar as cenas).
import subprocess, os
FONT = "/usr/share/fonts/opentype/inter/InterDisplay-Bold.otf"
SEC = [
 ("Nº 1  LE MALE LE PARFUM", "LAVANDA • BAUNILHA • CALOROSO", [("20951",1),("1244",1),("2707",2),("48299",5)]),
 ("Nº 2  MALBEC", "AMADEIRADO • VINHO", [("8197",3),("17782",8),("41257",1),("52407",3)]),
 ("Nº 3  LILY", "FLORAL • SUAVE", [("4075",3),("1187",4)]),
 ("Nº 4  GOOD GIRL", "JASMIM • CACAU • CAFÉ", [("40746",2),("100253",3),("41112",2)]),
 ("Nº 5  KAIAK", "FRESCO • CÍTRICO", [("100170",3),("9294",2),("966",0),("4167",1)]),
]
DUR = 2.2
os.makedirs("tmp_prev", exist_ok=True)
parts = []
def esc(s): return s.replace(":", "\\:").replace("'", "")
for i,(title, notes, clips) in enumerate(SEC):
    for j,(cid, ss) in enumerate(clips):
        out = f"tmp_prev/{i}_{j}.mp4"
        txt = title if j == 0 else notes
        vf = ("scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,setsar=1,fps=30,"
              f"drawtext=fontfile={FONT}:text='{esc(txt)}':fontsize=58:fontcolor=white:borderw=6:bordercolor=black@0.8:"
              "x=(w-tw)/2:y=1450:alpha='min(1,t/0.3)',fade=t=in:st=0:d=0.25")
        subprocess.run(["ffmpeg","-y","-v","error","-ss",str(ss),"-i",f"clips/{cid}.mp4","-t",str(DUR),"-an","-vf",vf,
                        "-c:v","libx264","-preset","veryfast","-crf","23","-pix_fmt","yuv420p",out], check=True)
        parts.append(out)
with open("tmp_prev/list.txt","w") as f:
    for p in parts: f.write(f"file '{os.path.basename(p)}'\n")
subprocess.run(["ffmpeg","-y","-v","error","-f","concat","-safe","0","-i","tmp_prev/list.txt","-c","copy","amostra_cenas_perfumes.mp4"], check=True)
