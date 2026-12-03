"""Recorta a cabeça de uma foto em formato de 'adesivo' (borda branca) e salva PNG.
Uso: python3 cut_head.py foto.jpg saida.png cx cy rx ry_top ry_bot boca_y [boca_x boca_meia_largura]
  cx,cy = centro do rosto; rx = meia-largura; ry_top/ry_bot = altura acima/abaixo do centro;
  boca_y = linha entre os lábios (onde o queixo se separa). Grava também saida.json."""
import sys, json, math
from PIL import Image, ImageDraw, ImageFilter
src, out = sys.argv[1], sys.argv[2]
cx, cy, rx, rt, rb, my = map(float, sys.argv[3:9])
mx = float(sys.argv[9]) if len(sys.argv) > 9 else cx      # centro da boca (opcional)
mw = float(sys.argv[10]) if len(sys.argv) > 10 else rx * 0.55  # meia-largura do queixo (opcional)
im = Image.open(src).convert('RGBA')
pad = 30
x0, y0 = int(cx - rx - pad), int(cy - rt - pad)
W, H = int(2 * rx + 2 * pad), int(rt + rb + 2 * pad)
crop = im.crop((x0, y0, x0 + W, y0 + H))
def shape(grow):
    pts = []
    for k in range(240):
        a = 2 * math.pi * k / 240
        s, c = math.sin(a), math.cos(a)
        ry = rt if s < 0 else rb
        w = rx * (1 - 0.22 * max(0, s) ** 2)          # queixo mais estreito (ovo)
        pts.append((cx - x0 + (w + grow) * c, cy - y0 + (ry + grow) * s))
    return pts
mask = Image.new('L', (W, H), 0); ImageDraw.Draw(mask).polygon(shape(0), fill=255)
mask = mask.filter(ImageFilter.GaussianBlur(1.2))
border = Image.new('L', (W, H), 0); ImageDraw.Draw(border).polygon(shape(9), fill=255)
border = border.filter(ImageFilter.GaussianBlur(1.0))
res = Image.new('RGBA', (W, H), (0, 0, 0, 0))
res.paste((255, 255, 255, 255), (0, 0), border)
face = crop.copy(); face.putalpha(mask)
res = Image.alpha_composite(res, face)
res.save(out)
json.dump({'w': W, 'h': H, 'mouthY': my - y0, 'mouthX': mx - x0, 'mouthW': mw, 'neckY': cy - y0 + rb}, open(out[:-4] + '.json', 'w'))
print(out, W, H)
