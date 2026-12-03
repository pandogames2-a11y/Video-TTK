"""Recorta a cabeça seguindo o contorno (pontos à mão) em vez do ovo — o queixo fica inteiro.
Uso: python3 cut_poly.py foto.jpg saida.png "x,y x,y ..." boca_x boca_y boca_meia_largura
Grava saida.json (mesmo formato do cut_head.py)."""
import sys, json
from PIL import Image, ImageDraw, ImageFilter
src, out, pts = sys.argv[1], sys.argv[2], [tuple(map(float, p.split(','))) for p in sys.argv[3].split()]
mx, my, mw = map(float, sys.argv[4:7])
im = Image.open(src).convert('RGBA'); pad = 30
x0, y0 = int(min(p[0] for p in pts)) - pad, int(min(p[1] for p in pts)) - pad
x1, y1 = int(max(p[0] for p in pts)) + pad, int(max(p[1] for p in pts)) + pad
W, H = x1 - x0, y1 - y0; P = [(x - x0, y - y0) for x, y in pts]
crop = im.crop((x0, y0, x1, y1))
mask = Image.new('L', (W, H), 0); ImageDraw.Draw(mask).polygon(P, fill=255); mask = mask.filter(ImageFilter.GaussianBlur(1.2))
border = mask.point(lambda v: 255 if v > 10 else 0).filter(ImageFilter.MaxFilter(19)).filter(ImageFilter.GaussianBlur(1.0))
res = Image.new('RGBA', (W, H), (0, 0, 0, 0)); res.paste((255, 255, 255, 255), (0, 0), border)
face = crop.copy(); face.putalpha(mask); res = Image.alpha_composite(res, face); res.save(out)
xs = [p[0] for p in P]; ys = [p[1] for p in P]
json.dump({'w': W, 'h': H, 'mouthY': my - y0, 'mouthX': mx - x0, 'mouthW': mw, 'neckY': max(ys),
           'rx': (max(xs) - min(xs)) / 2, 'top': min(ys)}, open(out[:-4] + '.json', 'w'))
print(out, W, H)
