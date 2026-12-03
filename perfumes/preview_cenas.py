# Amostra vertical: tela limpa, legenda amarela por frase (texto de exemplo) e
# nome + notas do perfume bem pequenos no canto. Só para aprovar o visual.
import subprocess, os
FONT = "/usr/share/fonts/opentype/inter/InterDisplay-Bold.otf"
FONT2 = "/usr/share/fonts/opentype/inter/Inter-SemiBold.otf"
SEC = [
 ("LE MALE LE PARFUM", "cardamomo · lavanda · baunilha", [
   ("20951",1,"O primeiro é o\nLe Male Le Parfum."), ("1244",1,"Ele tem cardamomo,\nlavanda e baunilha:"),
   ("2707",2,"um cheiro doce\ne marcante,"), ("48299",5,"perfeito pra aquele seu primo\nque vive se arrumando pro rolê.")]),
 ("MALBEC", "amadeirado · álcool de vinho", [
   ("8197",3,"O segundo é o Malbec."), ("17782",8,"Amadeirado e forte,"),
   ("41257",1,"feito com álcool de vinho."), ("52407",3,"É a cara do seu pai…\nou daquele tio do pavê.")]),
 ("LILY", "floral · suave", [
   ("4075",3,"O terceiro é o Lily.\nFloral, suave e elegante."), ("1187",4,"Esse aqui é pra sua mãe,\nque merece o melhor presente.")]),
 ("GOOD GIRL", "jasmim · cacau · café", [
   ("40746",2,"O quarto é o Good Girl."), ("100253",3,"Tem jasmim, cacau e café:\ndoce e misterioso."),
   ("41112",2,"Perfeito pra sua irmã\nou pra namorada.")]),
 ("KAIAK", "fresco · cítrico", [
   ("100170",3,"E o quinto é o Kaiak."), ("9294",2,"Fresquinho e cítrico,"),
   ("966",0,"ótimo pro calor\ndo fim de ano."), ("4167",1,"Agrada qualquer um\nda família.")]),
]
DUR = 2.4
T = "tmp_prev"; os.makedirs(T, exist_ok=True)
parts = []
for i,(name, notes, clips) in enumerate(SEC):
    for j,(cid, ss, cap) in enumerate(clips):
        out = f"{T}/{i}_{j}.mp4"
        for k,s in (("cap",cap),("name",name),("notes",notes)):
            open(f"{T}/{k}.txt","w").write(s)
        vf = ("scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,setsar=1,fps=30,fade=t=in:st=0:d=0.25,"
              # canto de cima à esquerda, pequeno e discreto
              f"drawtext=fontfile={FONT}:textfile={T}/name.txt:fontsize=30:fontcolor=white@0.85:borderw=3:bordercolor=black@0.6:x=48:y=90,"
              f"drawtext=fontfile={FONT2}:textfile={T}/notes.txt:fontsize=24:fontcolor=white@0.75:borderw=3:bordercolor=black@0.6:x=48:y=128,"
              # legenda do narrador: amarela, frase inteira, em destaque
              f"drawtext=fontfile={FONT}:textfile={T}/cap.txt:fontsize=64:fontcolor=#FFD400:borderw=7:bordercolor=black:"
              "line_spacing=14:text_align=C:x=(w-tw)/2:y=1460-th/2")
        subprocess.run(["ffmpeg","-y","-v","error","-ss",str(ss),"-i",f"clips/{cid}.mp4","-t",str(DUR),"-an","-vf",vf,
                        "-c:v","libx264","-preset","veryfast","-crf","23","-pix_fmt","yuv420p",out], check=True)
        parts.append(out)
open(f"{T}/list.txt","w").write("".join(f"file '{os.path.basename(p)}'\n" for p in parts))
subprocess.run(["ffmpeg","-y","-v","error","-f","concat","-safe","0","-i",f"{T}/list.txt","-c","copy","amostra_cenas_perfumes.mp4"], check=True)
