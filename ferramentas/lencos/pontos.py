"""Acha o lenço em cada quadro dos macacos, para o jogo saber onde pôr estampa, enfeite e partícula. Grava js/panos.js e assets/lenco-l.webp.
Uso, na raiz: python3 ferramentas/lencos/pontos.py [prova.png]   (numpy, scipy, opencv e pillow)"""
import json, re, sys
import cv2, numpy as np
from PIL import Image
from scipy import ndimage as nd

MAC = ['garagista', 'faisca', 'gambiarra', 'marreta', 'ferrugem', 'monge']
le = lambda f: np.array(Image.open(f).convert('RGBA'))
QUAD = json.loads(re.search(r'const QUADROS = (\{.*?\});', open('js/quadros.js').read(), re.S).group(1))
tx = open('js/poses.js').read()
POSES = {m: json.loads('[' + re.search(m + r': \{\s*q: \[(.*?)\],\s*a:', tx, re.S).group(1) + ']') for m in MAC}

def panos(msk, lado=1, varios=False):
    """msk já recortado no quadro; lado: 1 se o pano voa para a esquerda, -1 para a direita. Devolve por lenço: [x, y, larg, alt da caixa, nó x, y, ponta x, y, e 5 vezes x, y de cima, y de baixo]"""
    b = msk > 110; rot, n = nd.label(nd.binary_dilation(b, iterations=3)); rot[~b] = 0
    if not n: return [0] * 23
    tam = nd.sum(b, rot, range(1, n + 1)); ordem = np.argsort(-tam); saida = []
    for k in (ordem[tam[ordem] > max(tam) * .3] if varios else ordem[:1]):
        r = rot == k + 1; ys, xs = np.where(r); lx = xs * lado; q = lx >= np.quantile(lx, .985); kx, ky = xs[q].mean(), ys[q].mean()   # nó: o lado do pescoço
        D = np.hypot(xs - kx, ys - ky); q = D >= np.quantile(D, .9); tx, ty = xs[q].mean(), ys[q].mean(); L = max(1, np.hypot(tx - kx, ty - ky)); u = ((xs - kx) * (tx - kx) + (ys - ky) * (ty - ky)) / L / L   # ponta: entre as duas pontas do pano
        p = []
        for a in (.12, .34, .56, .76, .92):
            f = np.abs(u - a) < .05
            if not f.any(): f = np.abs(u - a) == np.abs(u - a).min()
            X = int(np.median(xs[f])); c = np.abs(xs - X) <= 2; c &= np.abs(u - a) < .25
            Y = ys[c] if c.any() else ys[f]; p += [X, Y.min(), Y.max()]
        Y, X = np.where(b if not varios else r); saida.append([X.min(), Y.min(), X.max() - X.min() + 1, Y.max() - Y.min() + 1, kx, ky, tx, ty] + p)
    return [[int(v) for v in s] for s in saida] if varios else [int(v) for v in saida[0]]

tudo, prova = {}, []
for m in MAC:
    for g, s in enumerate(['', '-g', '-n']):
        im = le(f'assets/m/{m}{s}.webp'); H, W = im.shape[:2]; ma = cv2.resize(le(f'assets/m/{m}{s}-l.webp')[..., 3], (W, H))
        qs = QUAD[m]['q'] if g == 0 else [[i % 3 * 560, i // 3 * 560, 560, 560] for i in range(6)] if g == 1 else POSES[m]
        fs = [panos(ma[y:y + h, x:x + w], -1 if g == 1 and m not in ('garagista', 'faisca') or g == 2 and m == 'monge' and i in (6, 7, 8, 9) else 1) for i, (x, y, w, h, *_) in enumerate(qs)]; tudo[m + str(g)] = fs; prova.append((im, qs, fs))
im = le('assets/m/abraco.webp'); H, W = im.shape[:2]; ma = cv2.resize(le('assets/m/abraco-l.webp')[..., 3], (W, H)); tudo['abraco0'] = panos(ma, 1, True)
# o lenço da oficina: tira a labareda que sobrou no canto
im = le('assets/lenco.webp'); r, g, b, a = [im[..., i].astype(int) for i in range(4)]; ok = (a > 60) & ~((g > 75) & (r - g < 150) & (g - b > 25)); ok[:, 236:] = 0
rot, n = nd.label(ok); ok = rot == 1 + np.argmax(nd.sum(ok, rot, range(1, n + 1))); ok = nd.binary_fill_holes(nd.binary_closing(ok, iterations=2)); m8 = cv2.GaussianBlur((ok * 255).astype(np.uint8), (3, 3), 0); m8 = np.minimum(m8, im[..., 3])
Image.fromarray(np.dstack([np.full_like(m8, 255)] * 3 + [m8])).save('assets/lenco-l.webp', quality=90)
y, x = np.where(ok); f = [x.min(), y.min(), x.max() - x.min() + 1, y.max() - y.min() + 1, 232, 130, 16, 98]
for X in (205, 165, 120, 75, 40): c = y[np.abs(x - X) < 3]; f += [X, c.min(), c.max()]
tudo['icone0'] = [[int(v) for v in f]]
open('js/panos.js', 'w').write('// Gerado por ferramentas/lencos/pontos.py: onde está o lenço em cada quadro, a partir do canto do quadro na folha.\n// [caixa x, y, largura, altura, nó x, y, ponta x, y, e cinco lugares do nó à ponta: x, borda de cima, borda de baixo]\nconst PANOS = ' + json.dumps(tudo, separators=(',', ':')).replace(']],"', ']],\n"') + ';\n')
if len(sys.argv) > 1:
    linhas = []
    for im, qs, fs in prova:
        t = np.full((170, 41 * 110, 3), 110, np.uint8)
        for i, ((x, y, w, h, *_), f) in enumerate(zip(qs, fs)):
            c = im[y:y + h, x:x + w].copy(); al = c[..., 3:] / 255; c = (c[..., :3] * al + 110 * (1 - al)).astype(np.uint8).copy(); R = max(2, h // 60)
            cv2.circle(c, tuple(f[4:6]), R * 2, (0, 0, 255), -1); cv2.circle(c, tuple(f[6:8]), R * 2, (0, 255, 0), -1)
            for k in range(5): cv2.circle(c, (f[8 + k * 3], f[9 + k * 3]), R, (255, 255, 0), -1); cv2.circle(c, (f[8 + k * 3], f[10 + k * 3]), R, (0, 255, 255), -1)
            e = min(108 / w, 168 / h); c = cv2.resize(c, (int(w * e), int(h * e)), interpolation=cv2.INTER_AREA); t[:c.shape[0], i * 110:i * 110 + c.shape[1]] = c
        linhas.append(t)
    Image.fromarray(np.vstack(linhas)).save(sys.argv[1])
