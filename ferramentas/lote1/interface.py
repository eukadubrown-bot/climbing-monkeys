"""Peças da interface e placa do nome: recorta, apara e grava em assets/ui. Uso: python3 interface.py <pasta das artes>"""
import cv2, numpy as np, sys, os
AQUI = os.path.dirname(os.path.abspath(__file__)); UI = os.path.join(AQUI, '..', '..', 'assets', 'ui'); os.makedirs(UI, exist_ok=True); P = sys.argv[1]
le = lambda n: cv2.imread(os.path.join(P, n + '.png'), -1)
def grava(nome, c, larg=None, q=86):
    if c.shape[2] == 4:
        y, x = np.where(c[..., 3] > 12); c = c[y.min():y.max() + 1, x.min():x.max() + 1].astype(np.float32); c[..., :3] *= c[..., 3:] / 255
    else: c = c.astype(np.float32)
    if larg: c = cv2.resize(c, (larg, round(c.shape[0] * larg / c.shape[1])), interpolation=cv2.INTER_AREA)
    if c.shape[2] == 4: c[..., :3] = np.where(c[..., 3:] > 0, c[..., :3] * 255 / np.maximum(c[..., 3:], 1), 0)
    cv2.imwrite(f'{UI}/{nome}.webp', c.clip(0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, q]); print(nome, c.shape[1], c.shape[0])
def so(im, x0, y0, x1, y1): return im[y0:y1, x0:x1].copy()
p = le('01-placa'); grava('placa', so(p, 0, 0, 1536, 826), 960); grava('beta', so(p, 460, 826, 1050, 1024), 330)
i = le('07-interface')
grava('botao', so(i, 30, 150, 490, 400)); grava('papel', so(i, 1040, 130, 1500, 410)); grava('tabua', so(i, 130, 670, 400, 810))
grava('seta', so(i, 402, 670, 500, 810)); q = so(i, 550, 540, 985, 950); h, w = q.shape[:2]; m = np.zeros((h, w), np.uint8); X0, Y0, X1, Y1, R = 56, 53, 379, 365, 44  # moldura oca: o miolo é a madeira repetida
cv2.rectangle(m, (X0 + R, Y0), (X1 - R, Y1), 255, -1); cv2.rectangle(m, (X0, Y0 + R), (X1, Y1 - R), 255, -1)
for a in (X0 + R, X1 - R):
    for b in (Y0 + R, Y1 - R): cv2.circle(m, (a, b), R, 255, -1, cv2.LINE_AA)
q[..., 3] = np.minimum(q[..., 3], 255 - m); grava('quadro', q)
for n, b in dict(porca=(1060, 585, 1210, 735), apagada=(1211, 585, 1342, 735), cadeado=(1343, 575, 1480, 740), pausa=(1100, 745, 1265, 910), fechar=(1280, 745, 1440, 910)).items(): grava(n, so(i, *b), 110)
grava('madeira', so(i, 624, 612, 912, 884)[..., :3], q=80)
c = so(i, 540, 100, 970, 400); grava('placa1', c.copy())
# a mesma plaquinha sem o lenço: sai o vermelho e a corda da esquerda vira espelho da direita (x = 335 na folha recortada)
d = c.copy(); d[:, :44] = 0; d[:131, :210] = 0; e = c[:176, 288:372][:, ::-1]; X0 = 80; a = e[..., 3:].astype(np.float32) / 255
v = cv2.cvtColor(d[..., :3], cv2.COLOR_BGR2HSV); v = ((v[..., 0] < 4) | (v[..., 0] > 173)) & (v[..., 1] > 170) & (v[..., 2] > 110); v[:, 150:] = False; v[190:] = False; d[v] = 0; d[:190, :44] = 0
alvo = d[:176, X0:X0 + 84]; alvo[:] = (alvo * (1 - a) + e * a).astype(np.uint8); alvo[..., 3] = np.maximum(alvo[..., 3], e[..., 3]); grava('placa2', d)
f = le('04-fases'); 
for k, y in enumerate((378, 517, 659, 801, 943, 1085, 1227)): grava(f'f{k + 1}', f[y:y + 104, 128:348][..., :3], q=82)
