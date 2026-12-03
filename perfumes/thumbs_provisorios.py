# Miniaturas PROVISÓRIAS (frasco desenhado, sem marca) até chegarem as fotos reais dos anúncios.
from PIL import Image, ImageDraw
CORES = {"lemale":(70,110,190),"malbec":(120,25,40),"lily":(235,170,190),"goodgirl":(25,30,70),"kaiak":(40,170,170)}
for k,c in CORES.items():
    S=4; W,H=90*S,120*S
    im=Image.new("RGBA",(W,H),(0,0,0,0)); d=ImageDraw.Draw(im)
    d.rounded_rectangle([12*S,40*S,78*S,114*S],radius=14*S,fill=c+(235,),outline=(255,255,255,255),width=3*S)
    d.rectangle([36*S,26*S,54*S,42*S],fill=(200,200,205,255),outline=(255,255,255,255),width=2*S)
    d.rounded_rectangle([30*S,6*S,60*S,28*S],radius=5*S,fill=(215,175,70,255),outline=(255,255,255,255),width=2*S)
    d.rounded_rectangle([20*S,50*S,30*S,100*S],radius=5*S,fill=(255,255,255,90))
    im.resize((90,120),Image.LANCZOS).save(f"thumbs/{k}.png")
