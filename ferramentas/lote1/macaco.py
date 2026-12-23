"""Folhas novas do Garagista (final de fase, fogueira e escalada): limpa o fundo, junta as 18 poses numa folha só e acha o lenço.
Uso: python3 macaco.py <pasta com 08-topo.png, 09-acampamento.png e 10-movimentos.png>"""
import cv2, numpy as np, sys, os, json
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.join(AQUI, '..', '..'); K = np.ones((3, 3), np.uint8)
# Branco que é do desenho (olhos, dentes, magnésio) na folha 10: x0, y0, x1, y1
BRANCOS = [(205, 278, 252, 318), (285, 140, 345, 215), (730, 140, 805, 212), (715, 290, 765, 325), (1285, 118, 1345, 180), (1270, 240, 1312, 278), (262, 785, 308, 822), (315, 645, 385, 712), (740, 645, 815, 725), (732, 800, 778, 835), (1185, 725, 1285, 800)]

def sem_xadrez(im):  # a folha 10 veio com restos do quadriculado de "transparente" entre o rabo e o corpo
    c = im[..., :3].astype(int); mi = c.min(-1); cr = c.max(-1) - mi; pode = (mi > 118) & (cr < 52)
    livre = np.ones(mi.shape, bool)
    for x0, y0, x1, y1 in BRANCOS: livre[y0:y1, x0:x1] = False
    s = ((mi > 158) & (cr < 44) & livre & (im[..., 3] > 20)).astype(np.uint8); q, l, st, _ = cv2.connectedComponentsWithStats(s)
    f = np.isin(l, [j for j in range(1, q) if st[j, 4] > 25]).astype(np.uint8)
    for _ in range(4): f = np.maximum(f, cv2.dilate(f, K) & (pode & livre).astype(np.uint8))
    im = im.copy(); a = im[..., 3].astype(np.float32) * (1 - cv2.GaussianBlur(cv2.dilate(f, K).astype(np.float32), (3, 3), 0)); a[f > 0] = 0; im[..., 3] = a; return im

def limpa(im, minimo):
    a = np.clip((im[..., 3].astype(np.float32) - 90) / 140, 0, 1); q, l, s, _ = cv2.connectedComponentsWithStats((a > .3).astype(np.uint8))
    a *= cv2.dilate(np.isin(l, [j for j in range(1, q) if s[j, 4] >= minimo]).astype(np.uint8), K)
    b = im[..., :3].astype(np.float32); d = cv2.distanceTransform((a > .6).astype(np.uint8), cv2.DIST_L2, 3); dentro = (d > 2.2).astype(np.float32); w = cv2.blur(dentro, (7, 7)); t = cv2.blur(b * dentro[..., None], (7, 7)) / np.maximum(w, .02)[..., None]
    k = ((d <= 2.2) & (w > .02) & (b.mean(-1) > t.mean(-1)))[..., None]; b = np.where(k, t * .72, b)  # borda: cor de dentro, sem halo claro
    return np.dstack([b, a * 255]).clip(0, 255).astype(np.uint8)

def lenco(c):
    h = cv2.cvtColor(c[..., :3], cv2.COLOR_BGR2HSV); H, S, V = [h[..., j].astype(int) for j in range(3)]
    m = (((H <= 5) | (H >= 172)) & (S > 140) & (V > 55) & (c[..., 3] > 80)).astype(np.uint8); m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, K); q, l, s, _ = cv2.connectedComponentsWithStats(m)
    o = np.isin(l, [j for j in range(1, q) if s[j, 4] > 420]).astype(np.uint8); o = cv2.morphologyEx(o, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)); q, l, s, _ = cv2.connectedComponentsWithStats(1 - o); o[np.isin(l, [j for j in range(1, q) if s[j, 4] < 500])] = 1; return cv2.GaussianBlur(o.astype(np.float32), (3, 3), 0) * (c[..., 3] / 255.)

def main(pasta):
    P = []
    for arq, esc, mini in (('08-topo', .75, 200), ('09-acampamento', .9, 12), ('10-movimentos', .72, 900)):
        im = cv2.imread(os.path.join(pasta, arq + '.png'), -1); im = sem_xadrez(im) if arq[0:2] == '10' else im; im = limpa(im, mini)
        for i in range(6):
            c = im[i // 3 * 512:(i // 3 + 1) * 512, i % 3 * 512:(i % 3 + 1) * 512]; m = lenco(c); y, x = np.where(c[..., 3] > 6); x0, y0, x1, y1 = x.min(), y.min(), x.max() + 1, y.max() + 1
            p = c.astype(np.float32); p[..., :3] *= p[..., 3:] / 255; p = np.dstack([p, m * 255])[y0:y1, x0:x1]; w, h = round((x1 - x0) * esc), round((y1 - y0) * esc)
            p = np.dstack([cv2.resize(p[..., :4], (w, h), interpolation=cv2.INTER_AREA), cv2.resize(p[..., 4], (w, h), interpolation=cv2.INTER_AREA)]); P.append((p, int(x0), int(y0), esc))
    W = 1500; x = y = alto = 0; pos = {}
    for i in sorted(range(18), key=lambda i: -P[i][0].shape[0]):
        h, w = P[i][0].shape[:2]
        if x + w + 4 > W: x = 0; y += alto; alto = 0
        pos[i] = (x + 2, y + 2); x += w + 4; alto = max(alto, h + 4)
    F = np.zeros((y + alto, W, 5), np.float32); J = []
    for i in range(18):
        p, x0, y0, esc = P[i]; x, y = pos[i]; h, w = p.shape[:2]; F[y:y + h, x:x + w] = p; J.append([x, y, w, h, x0, y0, esc])
    a = F[..., 3:4]; F[..., :3] = np.where(a > 0, F[..., :3] * 255 / np.maximum(a, 1), 0); F = F.clip(0, 255).astype(np.uint8)
    cv2.imwrite(RAIZ + '/assets/m/garagista-n.webp', F[..., :4], [cv2.IMWRITE_WEBP_QUALITY, 84]); m = np.zeros_like(F[..., :4]); m[..., :3] = 255; m[..., 3] = F[..., 4]; cv2.imwrite(RAIZ + '/assets/m/garagista-n-l.webp', m, [cv2.IMWRITE_WEBP_QUALITY, 60])
    print(F.shape, json.dumps(J, separators=(',', ':'))); return F
if __name__ == '__main__':
    F = main(sys.argv[1])
    if len(sys.argv) > 2:  # prova visual: folha sobre verde e o lenço em azul
        k = F[..., 3:4] / 255.; v = F[..., :3] * k + np.array([60, 120, 40]) * (1 - k); m = F[..., 4:5] / 255.; cv2.imwrite(sys.argv[2], np.hstack([v, v * (1 - m) + np.array([255, 90, 0]) * m]).astype(np.uint8))
