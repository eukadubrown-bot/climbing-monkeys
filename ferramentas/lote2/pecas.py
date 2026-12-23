"""Artes do Lote 2: separa cada desenho, apara, junta em folhas (assets/p) e grava js/pecas.js.
Uso: python3 pecas.py <pasta das artes>"""
import cv2, numpy as np, sys, os, json
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.join(AQUI, '..', '..'); P = sys.argv[1]
SAI = os.path.join(RAIZ, 'assets', 'p'); os.makedirs(SAI, exist_ok=True)
le = lambda n: cv2.imread(os.path.join(P, n + '.png'), -1)
q = lambda v: [cv2.IMWRITE_WEBP_QUALITY, v]
def reduz(c, e):  # reduz com a cor pesada pela transparência, para a borda não clarear
    c = c.astype(np.float32); c[..., :3] *= c[..., 3:] / 255
    c = cv2.resize(c, (max(1, round(c.shape[1] * e)), max(1, round(c.shape[0] * e))), interpolation=cv2.INTER_AREA)
    c[..., :3] = np.where(c[..., 3:] > 0, c[..., :3] * 255 / np.maximum(c[..., 3:], 1), 0); return c.clip(0, 255).astype(np.uint8)
def sem_preto(c):  # o preto vira transparência; o brilho fica
    f = c[..., :3].astype(np.float32); a = f.max(2, keepdims=True); a = np.where(a < 10, 0, a)
    return np.dstack([np.where(a > 0, f * 255 / np.maximum(a, 1), 0), a]).clip(0, 255).astype(np.uint8)
def religa(im, faixas):  # pontas de asa e de pena que vieram soltas, a 52 px do corpo: [x0, y0, x1, y1, quanto anda]
    for x0, y0, x1, y1, d in faixas: t = im[y0:y1, x0:x1].copy(); im[y0:y1, x0:x1] = 0; a = im[y0:y1, x0 + d:x1 + d]; a[:] = np.where(t[..., 3:] > a[..., 3:], t, a)
    return im
SOLTAS = {'14-gaviao': [(988, 797, 998, 836, 52)], '16-morcegos': [(954, 682, 998, 784, 52), (538, 710, 548, 739, -52)]}
def celulas(im, cw, ch):  # pedaços que invadem a célula vizinha voltam para o desenho de onde saíram
    n, rot, st, ce = cv2.connectedComponentsWithStats((im[..., 3] > 24).astype(np.uint8), connectivity=8)
    cols, lins = im.shape[1] // cw, im.shape[0] // ch; grande = [i for i in range(1, n) if st[i, 4] > 9000]; dono = np.full(n, -1)
    for i in range(1, n):
        x, y = ce[i]; c = int(y // ch) * cols + int(x // cw)
        if st[i, 4] > 9000: dono[i] = c
        else:  # lasca: vai com o desenho grande mais próximo, se houver
            d = [(np.hypot(max(st[g, 0] - x, 0, x - st[g, 0] - st[g, 2]), max(st[g, 1] - y, 0, y - st[g, 1] - st[g, 3])), g) for g in grande]
            dono[i] = c if not d or min(d)[0] > 60 else int(ce[min(d)[1]][1] // ch) * cols + int(ce[min(d)[1]][0] // cw)
    gordo = cv2.dilate(rot.astype(np.float32), np.ones((5, 5))).astype(int); lab = np.where(rot > 0, rot, gordo); mapa = np.where(lab > 0, dono[lab], -1)
    return [np.dstack([im[..., :3], np.where(mapa == k, im[..., 3], 0)]) for k in range(cols * lins)]
PECAS = {}
def folha(arq, itens, larg, qual=84):  # itens: [(nome, imagem inteira, centro da célula, escala)]
    x = y = alt = 0; pos = []
    for nome, im, (cx, cy), e in itens:
        yy, xx = np.where(im[..., 3] > 10); x0, x1, y0, y1 = xx.min(), xx.max() + 1, yy.min(), yy.max() + 1; c = reduz(im[y0:y1, x0:x1], e); h, w = c.shape[:2]
        if x + w > larg: x, y, alt = 0, y + alt + 4, 0
        pos.append((c, x, y)); PECAS[nome] = [arq, x, y, w, h, int(x0 - cx), int(y0 - cy), e]; x += w + 4; alt = max(alt, h)
    F = np.zeros((y + alt, larg, 4), np.uint8)
    for c, a, b in pos: F[b:b + c.shape[0], a:a + c.shape[1]] = c
    cv2.imwrite(f'{SAI}/{arq}.webp', F, q(qual)); print(arq, F.shape[1], F.shape[0], os.path.getsize(f'{SAI}/{arq}.webp') // 1024, 'KB')
def grade(n, nomes, e, cw=512, ch=512, preto=False):
    im = le(n); im = sem_preto(im) if preto else religa(im, SOLTAS.get(n, [])); cs = [im * 0 + np.dstack([im[..., :3], im[..., 3] * (np.add.outer(np.arange(im.shape[0]) // ch * (im.shape[1] // cw), np.arange(im.shape[1]) // cw) == k)]).astype(np.uint8) for k in range(len(nomes))] if preto else celulas(im, cw, ch)
    cols = im.shape[1] // cw; return [(a, cs[k], (k % cols * cw + cw // 2, k // cols * ch + ch // 2), e) for k, a in enumerate(nomes)]
folha('apoios', grade('11-pedras', ['molhada', 'molhadinha', 'seca', 'forja', 'trilho', 'trilho2'], .72), 940)
folha('mecanismos', grade('12-mecanismos', ['roldana', 'suspensa', 'cano', 'martelo0', 'martelo1', 'aviso'], .6), 780)
folha('efeitos', grade('13-efeitos', ['vapor0', 'vapor1', 'vapor2', 'rajada', 'batida', 'respingo'], .55, preto=True), 760, 78)
folha('bichos', grade('14-gaviao', [f'gaviao{i}' for i in range(6)], .56) + grade('15-caranguejo', [f'caranguejo{i}' for i in range(6)], .34) + grade('16-morcegos', [f'morcego{i}' for i in range(6)], .36), 960)
folha('chama', grade('20-chama', [f'chama{i}' for i in range(6)], .8, preto=True), 720, 82)
m = le('17-encarregado'); folha('encarregado', [('encarregado', m, (768, 512), .66)], 1014, 82)
im = le('18-lencos')
for a, c, (cx, cy), e in grade('18-lencos', ['chuva', 'musgo', 'feira', 'cachoeira', 'trovao', 'carvao', 'alvorada', 'estacao'], 1, 384, 512):
    yy, xx = np.where(c[..., 3] > 60); c = reduz(c[yy.min():yy.max() + 1, xx.min():xx.max() + 1], 1); cv2.imwrite(f'{RAIZ}/assets/ui/l-{a}.webp', cv2.resize(c, (128, 128), interpolation=cv2.INTER_AREA), q(86))
cv2.imwrite(f'{RAIZ}/assets/acampamento.webp', le('19-acampamento')[..., :3], q(82))
l = le('21-link')[110:914, :, :3]; cv2.imwrite(f'{RAIZ}/link.jpg', cv2.resize(l, (1200, 628), interpolation=cv2.INTER_AREA), [cv2.IMWRITE_JPEG_QUALITY, 84])
ic = le('22-icone')[..., :3]
for t in (180, 192, 512): cv2.imwrite(f'{RAIZ}/icon-{t}.png', cv2.resize(ic, (t, t), interpolation=cv2.INTER_AREA), [cv2.IMWRITE_PNG_COMPRESSION, 9])
open(f'{RAIZ}/js/pecas.js', 'w').write('// Gerado por ferramentas/lote2/pecas.py. nome: [folha em assets/p, x, y, largura, altura, x e y a partir do centro do quadro original, escala]\nconst PECAS = ' + json.dumps(PECAS).replace('], ', '],\n  ') + ';\n')
