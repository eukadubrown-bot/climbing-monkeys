import os
import pickle,cv2,numpy as np,json,sys
from marcas import M
from gera import AX,AY,E
OUT=os.path.dirname(os.path.abspath(__file__))+'/../../assets/m/';J={}
def bx(a):
    y,x=np.where(a[...,3]>6);return x.min(),y.min(),x.max()+1,y.max()+1
for n in M:
    o=pickle.load(open(f'q_{n}.pkl','rb'));B=[bx(a) for a,_,_ in o];W=2040;x=y=h=0;P={}
    for i in sorted(range(len(o)),key=lambda i:-(B[i][3]-B[i][1])):
        w,hh=B[i][2]-B[i][0]+4,B[i][3]-B[i][1]+4
        if x+w>W:x=0;y+=h;h=0
        P[i]=(x+2,y+2);x+=w;h=max(h,hh)
    H=y+h;S=np.zeros((H,W,4),np.float32);L=np.zeros((H,W),np.float32);F=[]
    for i,(a,m,c) in enumerate(o):
        x0,y0,x1,y1=B[i];px,py=P[i];S[py:py+y1-y0,px:px+x1-x0]=a[y0:y1,x0:x1];L[py:py+y1-y0,px:px+x1-x0]=m[y0:y1,x0:x1];F.append([int(v) for v in(px,py,x1-x0,y1-y0,round(x0-AX*E),round(y0-AY*E))])
    al=S[...,3:];S[...,:3]=np.where(al>0,S[...,:3]*255/np.maximum(al,1),0);S=np.clip(S,0,255).astype(np.uint8);i_=n.lower()
    cv2.imwrite(OUT+i_+'.webp',S,[cv2.IMWRITE_WEBP_QUALITY,86]);l=np.zeros((H,W,4),np.uint8);l[...,3]=np.clip(L,0,255);l=cv2.resize(l,(W//2,H//2),interpolation=cv2.INTER_AREA);cv2.imwrite(OUT+i_+'-l.webp',l,[cv2.IMWRITE_WEBP_QUALITY,70])
    p=M[n][0];J[i_]=dict(m=round((p['HL'][0]-p['HP'][0])/2,1),p=[c for _,_,c in o],q=F);print(n,W,H)
open(os.path.dirname(os.path.abspath(__file__))+'/../../js/quadros.js','w').write('// Onde está cada quadro na folha: [x, y, largura, altura, dx, dy a partir da mão]; m = meia distância entre as mãos; p = peito em cada quadro.\nconst QUADROS = '+json.dumps(J,separators=(',',':'))+';\n')
