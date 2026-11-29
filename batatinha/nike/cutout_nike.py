# Cut the Nike Revolution 8 out of the side photo (light-grey background, white sole): GrabCut seeded with the background colour from the corners.
import numpy as np, cv2
from PIL import Image
from scipy import ndimage
bgr = cv2.imread('nike_4.jpg'); f = bgr.astype(np.int16)
corner = np.median(f[:20, :20].reshape(-1, 3), 0); print('bg', corner)
d = np.abs(f - corner).max(2)
lab, _ = ndimage.label(d < 4); border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
m = np.full(d.shape, cv2.GC_PR_FGD, np.uint8); m[d < 8] = cv2.GC_PR_BGD; m[np.isin(lab, list(border))] = cv2.GC_BGD; m[f.max(2) < 110] = cv2.GC_FGD
bm, fm = np.zeros((1, 65)), np.zeros((1, 65)); cv2.grabCut(bgr, m, None, bm, fm, 6, cv2.GC_INIT_WITH_MASK)
fg = (m == cv2.GC_FGD) | (m == cv2.GC_PR_FGD)
lab, n = ndimage.label(fg); sizes = ndimage.sum(fg, lab, range(1, n + 1)); fg = lab == (1 + int(np.argmax(sizes)))
fg = ndimage.binary_fill_holes(ndimage.binary_closing(fg, iterations=2))
a = cv2.GaussianBlur(fg.astype(np.float32), (0, 0), 1.0)
rgba = np.dstack([bgr[..., ::-1], (a * 255).astype(np.uint8)]); ys, xs = np.where(a > 0.05)
im = Image.fromarray(rgba, 'RGBA').crop((max(0, xs.min() - 4), max(0, ys.min() - 4), xs.max() + 5, ys.max() + 5)); im.save('../tenis_nike.png'); print(im.size)
