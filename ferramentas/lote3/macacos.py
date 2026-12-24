"""Folhas do Lote 3 (Faísca, Gambiarra, Marreta, Ferrugem e Monge) e o abraço dos seis: tira sobras de fundo, junta as 18 poses de cada um e acha o lenço.
Uso: python3 macacos.py <pasta com 23-Faisca-topo.png ... 38-abraco.png> [prova.jpg]. Regrava assets/m/<id>-n.webp e js/poses.js (o Garagista fica como está)."""
import cv2, numpy as np, sys, os, json, re
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.join(AQUI, '..', '..'); K = np.ones((3, 3), np.uint8)
NOMES = ['Faisca', 'Gambiarra', 'Marreta', 'Ferrugem', 'Monge']; PARTES = [('topo', .75), ('fogueira', .9), ('escalada', .72)]
# Ponto de apoio de cada pose no quadro de 512: mãos (0 e 12, 13, 15, 16), chão (1 a 11) ou peito (14, 17)
APOIOS = {
  'faisca': [[350, 178], [283, 447], [270, 447], [290, 455], [185, 450], [235, 455], [303, 438], [290, 438], [195, 436], [295, 437], [250, 457], [255, 457], [326, 57], [275, 57], [243, 226], [352, 60], [289, 65], [247, 235]],
  'gambiarra': [[309, 177], [268, 449], [275, 450], [289, 462], [218, 462], [202, 462], [287, 446], [276, 446], [255, 446], [297, 460], [248, 464], [252, 464], [340, 57], [255, 60], [274, 218], [356, 60], [275, 64], [275, 228]],
  'marreta': [[330, 161], [250, 447], [273, 443], [289, 452], [247, 452], [264, 452], [293, 437], [272, 437], [227, 424], [269, 449], [243, 456], [238, 459], [340, 57], [306, 60], [274, 218], [326, 56], [264, 60], [274, 228]],
  'ferrugem': [[299, 145], [243, 433], [266, 436], [283, 454], [257, 454], [255, 447], [269, 442], [269, 442], [281, 444], [226, 435], [258, 456], [252, 457], [329, 57], [318, 60], [274, 202], [342, 55], [291, 63], [294, 235]],
  'monge': [[309, 170], [247, 432], [266, 435], [279, 460], [257, 460], [263, 500], [257, 437], [257, 437], [261, 462], [264, 423], [233, 465], [204, 465], [366, 57], [327, 57], [266, 226], [340, 59], [300, 60], [254, 228]] }

QUEIXO = {'gambiarra': {'*': 200, 0: 175}, 'marreta': {0: 147, 5: 132, 15: 185, 16: 190},
  'ferrugem': {0: 135, 1: 180, 2: 205, 3: 130, 4: 130, 5: 185, 6: 185, 7: 185, 8: 190, 12: 205, 13: 190, 14: 145, 15: 188, 16: 188}}

def limpa(im, id, parte):
    im = im.copy(); a = im[..., 3].astype(np.float32); a[a < 14] = 0; b = im[..., :3].astype(int); mi, ma = b.min(-1), b.max(-1); caixa = lambda x0, y0, x1, y1: (slice(y0, y1), slice(x0, x1))
    if id == 'monge' and parte == 'escalada':  # névoa cinza que sobrou em volta dele; os riscos dourados ficam
        longe = cv2.distanceTransform((a < 225).astype(np.uint8), cv2.DIST_L2, 3); a[(longe > 1.8) & (ma - mi < 70)] = 0
    if id == 'ferrugem' and parte == 'fogueira':  # branco do fundo entre a juba e o lenço
        for c in (caixa(115, 145, 180, 205), caixa(615, 145, 682, 205)):
            f = cv2.dilate((mi[c] > 200).astype(np.uint8), K, iterations=2); a[c] *= 1 - cv2.GaussianBlur(f.astype(np.float32), (3, 3), 0)
    if id == 'faisca' and parte == 'escalada':  # e debaixo do braço do Faísca cansado
        c = caixa(255, 235, 325, 305); f = cv2.dilate((mi[c] > 150).astype(np.uint8), K, iterations=2); f = cv2.GaussianBlur(f.astype(np.float32), (5, 5), 0)[..., None]; im[c][..., :3] = im[c][..., :3] * (1 - f) + im[c][..., :3] * np.array([.12, .38, .72]) * f
    im[..., 3] = a; return im

def lenco(c, id, i):
    h = cv2.cvtColor(c[..., :3], cv2.COLOR_BGR2HSV); H, S, V = [h[..., j].astype(int) for j in range(3)]
    m = (((H <= 5) | (H >= 172)) & (S > 140) & (V > 55) & (c[..., 3] > 80)).astype(np.uint8); q, l, s, _ = cv2.connectedComponentsWithStats(m); bons = [j for j in range(1, q) if s[j, 4] > 300]
    if id in QUEIXO:  # rosto vermelho e língua não são lenço: a parte da frente do pano fica logo abaixo do queixo
        g = max(bons, key=lambda j: s[j, 4] - 40 * s[j, 0]); y = QUEIXO[id].get(i, QUEIXO[id].get('*', 999)); meio = lambda j: s[j, 1] + s[j, 3] / 2
        bons = [j for j in bons if j == g or s[j, 0] < s[g, 0] + 15 or y < meio(j) < y + 90 or s[j, 0] < s[g, 0] + s[g, 2] * .55 and meio(j) > s[g, 1] + s[g, 3] * .7]
    o = np.isin(l, bons).astype(np.uint8)
    if id != 'faisca': o = np.maximum(o, cv2.dilate(o, np.ones((13, 13), np.uint8)) & ((H <= 9) & (S > 140) & (V > 190) & (c[..., 3] > 80)).astype(np.uint8)) if id != 'ferrugem' else o
    o = cv2.morphologyEx(o, cv2.MORPH_CLOSE, K); q, l, s, _ = cv2.connectedComponentsWithStats(1 - o); o[np.isin(l, [j for j in range(1, q) if s[j, 4] < 260])] = 1  # brilhos dentro do pano
    return cv2.GaussianBlur(o.astype(np.float32), (3, 3), 0) * (c[..., 3] / 255.)

def reduz(p, esc):  # p com cor já multiplicada pela transparência
    w, h = round(p.shape[1] * esc), round(p.shape[0] * esc); return np.dstack([cv2.resize(p[..., :4], (w, h), interpolation=cv2.INTER_AREA), cv2.resize(p[..., 4], (w, h), interpolation=cv2.INTER_AREA)])
def grava(F, nome, q=84):
    a = F[..., 3:4]; F = F.copy(); F[..., :3] = np.where(a > 0, F[..., :3] * 255 / np.maximum(a, 1), 0); F = F.clip(0, 255).astype(np.uint8); m = np.full_like(F[..., :4], 255); m[..., 3] = F[..., 4]
    cv2.imwrite(f'{RAIZ}/assets/m/{nome}.webp', F[..., :4], [cv2.IMWRITE_WEBP_QUALITY, q]); cv2.imwrite(f'{RAIZ}/assets/m/{nome}-l.webp', m, [cv2.IMWRITE_WEBP_QUALITY, 60])
premulti = lambda c, m: np.dstack([c[..., :3] * (c[..., 3:] / 255.), c[..., 3], m * 255]).astype(np.float32)

def macaco(pasta, n, nome, prova):
    id = nome.lower(); P = []
    for k, (parte, esc) in enumerate(PARTES):
        im = limpa(cv2.imread(os.path.join(pasta, f'{23 + n * 3 + k}-{nome}-{parte}.png'), -1), id, parte)
        for i in range(6):
            c = im[i // 3 * 512:(i // 3 + 1) * 512, i % 3 * 512:(i % 3 + 1) * 512]; m = lenco(c, id, k * 6 + i); y, x = np.where(c[..., 3] > 6); x0, y0, x1, y1 = x.min(), y.min(), x.max() + 1, y.max() + 1; p = premulti(c, m)
            if prova is not None:
                a = p[..., 3:4] / 255.; v = p[..., :3] + np.array([60, 120, 40]) * (1 - a); v = v * (1 - m[..., None]) + np.array([255, 90, 0]) * m[..., None]; v = v.astype(np.uint8).copy(); cv2.drawMarker(v, tuple(APOIOS[id][k * 6 + i]), (255, 0, 255), cv2.MARKER_CROSS, 60, 4); prova.append(v)
            P.append((reduz(p[y0:y1, x0:x1], esc), int(x0), int(y0), esc))
    W = 1500; x = y = alto = 0; pos = {}
    for i in sorted(range(18), key=lambda i: -P[i][0].shape[0]):
        h, w = P[i][0].shape[:2]
        if x + w + 4 > W: x = 0; y += alto; alto = 0
        pos[i] = (x + 2, y + 2); x += w + 4; alto = max(alto, h + 4)
    F = np.zeros((y + alto, W, 5), np.float32); J = []
    for i, (p, x0, y0, esc) in enumerate(P): x, y = pos[i]; h, w = p.shape[:2]; F[y:y + h, x:x + w] = p; J.append([x, y, w, h, x0, y0, esc])
    grava(F, id + '-n'); return id, J

def abraco(pasta):
    c = cv2.imread(os.path.join(pasta, '38-abraco.png'), -1); c[..., 3][c[..., 3] < 14] = 0; m = lenco(c, 'todos', 0)
    for x0, y0, x1, y1 in ((700, 350, 855, 484), (480, 200, 605, 295), (400, 420, 480, 505), (600, 530, 655, 590), (915, 640, 985, 705), (640, 385, 672, 428), (1065, 690, 1180, 745), (400, 900, 1100, 1024)): m[y0:y1, x0:x1] = 0  # rostos e bocas não são lenço
    y, x = np.where(c[..., 3] > 6); x0, y0, x1, y1 = x.min(), y.min(), x.max() + 1, y.max() + 1; grava(reduz(premulti(c, m)[y0:y1, x0:x1], .8), 'abraco', 86); print('abraço', x0, y0, x1, y1, 'na folha original'); return m

if __name__ == '__main__':
    prova = [] if len(sys.argv) > 2 else None; feitos = [macaco(sys.argv[1], n, nome, prova) for n, nome in enumerate(NOMES)]; m = abraco(sys.argv[1])
    arq = RAIZ + '/js/poses.js'; t = open(arq, encoding='utf-8').read(); g = re.search(r'  garagista: \{.*?\] \}|\{ garagista: \{\n.*?\]\] \}', t, re.S).group(0); g = re.sub(r'^\{ ', '  ', g); s = lambda o: json.dumps(o, separators=(',', ':'))
    corpo = ',\n'.join([g] + [f'  {id}: {{\n  q: {s(J)},\n  a: {s(APOIOS[id])} }}' for id, J in feitos]); i, f = t.index('const POSES'), t.index('const [PUXA'); open(arq, 'w', encoding='utf-8').write(t[:i] + 'const POSES = {\n' + corpo + '\n};\n' + t[f:])
    if prova:
        L = [np.hstack([cv2.resize(v, (256, 256), interpolation=cv2.INTER_AREA) for v in prova[j:j + 9]]) for j in range(0, len(prova), 9)]; cv2.imwrite(sys.argv[2], np.vstack(L)); cv2.imwrite(sys.argv[2].replace('.', '-l.'), (m * 255).astype(np.uint8))
