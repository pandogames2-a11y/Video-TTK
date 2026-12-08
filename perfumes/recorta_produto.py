# Tira o fundo branco da foto do produto (só o branco ligado à borda) → PNG transparente.
import sys, numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage
src, out = sys.argv[1], sys.argv[2]
im = Image.open(src).convert("RGB"); a = np.asarray(im).astype(int)
TH = int(sys.argv[3]) if len(sys.argv) > 3 else 235
white = (a.min(axis=2) > TH) & (np.ptp(a, axis=2) < 18)
lab, _ = ndimage.label(white)
border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
bg = np.isin(lab, list(border))
alpha = Image.fromarray(((~bg) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2))
rgba = im.copy(); rgba.putalpha(alpha)
rgba = rgba.crop(rgba.getbbox()); rgba.save(out); print(out, rgba.size)
