"""Gera js/corpos.js: a malha de cada pintura e quanto cada ponto dela obedece a cada osso. As pinturas não mudam.
Uso: python3 gera.py [prova.png]. Refazer sempre que as folhas assets/m/<id>.webp ou <id>-n.webp mudarem."""
import os,sys,re,json,base64,math,numpy as np,cv2,scipy.sparse as sp,scipy.sparse.linalg as sl
from scipy.spatial import Delaunay
AQ=os.path.dirname(os.path.abspath(__file__));R=AQ+'/../../';sys.path.insert(0,AQ)
from marcas import novas,CAB
import importlib.util as iu
e=iu.spec_from_file_location('m0',AQ+'/../macacos/marcas.py');m0=iu.module_from_spec(e);e.loader.exec_module(m0)
def js(f):return open(R+'js/'+f).read()
s=js('quadros.js');QU=json.loads(s[s.index('{'):s.rindex('}')+1]);PO={m[1]:(json.loads(m[2]),json.loads(m[3])) for m in re.finditer(r"  (\w+): \{\s*q: (\[\[.*?\]\]),\s*a: (\[\[.*?\]\])",js('poses.js'),re.S)}
PANOS={}
for m in re.finditer(r'"(\w+)":(\[\[.*?\]\])',js('panos.js')):PANOS[m[1]]=json.loads(m[2])
# ossos: (de, até, prioridade no desenho, começo do trecho que puxa a pintura)
OSSOS=[('OM','Q',2,0),('OM','H',3,.35),('OM','EP',5,.4),('EP','HP',5,0),('OM','EL',5,.4),('EL','HL',5,0),('Q','KP',4,.3),('KP','FP',4,0),('Q','KL',4,.3),('KL','FL',4,0),('Q','T1',0,.35),('T1','T2',0,0),('OM','S1',1,.15),('S1','S2',1,0)]
CHAO=14
s2=math.sin;pi=math.pi
sys.modules.pop('marcas',None);G=open(AQ+'/../macacos/gera.py').read();exec('\n'.join(l for l in G.split('\n') if re.match('(PAR|VOA|CAI)=',l)))
BASE=[(0,0,PAR,0,0),(10,0,PAR,.4*pi,0),(16,1,None,0,1),(19,2,None,0,2),(22,3,VOA,0,3),(28,5,CAI,0,4),(36,4,None,0,5)] # quadro, pose original, onda, fase, cabeça
def base(i):
    Q=QU[i];M=m0.M[i.capitalize()];r=[]
    for q,p,onda,fase,cab in BASE:
        X=M[p];hl=X['HL'];x,y,w,h,dx,dy=Q['q'][q];J={}
        for a,(u,v) in X.items():
            d=(0,0)
            if onda and a in onda:ax,ay,f,k=onda[a];d=(ax*s2(fase*k+f),ay*s2(fase*k+f+.9))
            J[a]=(u-hl[0]+d[0],v-hl[1]+d[1]) # a partir da mão da frente
        J['OM']=J.pop('CH');k=[0,2,3,4,5,6][cab];linha=list(QU).index(i);c=CAB[i][cab];J['H']=((c[0]*1.19-k*340-10+dx)/.7,(c[1]*1.19-linha*350-5+dy)/.7)
        f=PANOS[i+'0'][q];r.append(dict(im=0,q=[x,y,w,h],k=.7,o=(dx/.7,dy/.7),J=J,f=f)) # u = px/k + o
        r[-1]['m']=Q['m']
    return r
def nova(i):
    r=[]
    for n,J in enumerate(novas(i)):
        x,y,w,h,dx,dy,k=PO[i][0][n];a=PO[i][1][n];J={b:(u-a[0],v-a[1]) for b,(u,v) in J.items()};r.append(dict(im=2,q=[x,y,w,h],k=k,o=(dx-a[0],dy-a[1]),J=J,f=PANOS[i+'2'][n],m=0,n=n))
    return r
def pano(d): # nó e ponta do lenço vêm de panos.js; o pescoço fica onde a pintura mostra
    f=d['f'];k=d['k'];o=d['o'];J=d['J'];no=(f[4]/k+o[0],f[5]/k+o[1]);po=(f[6]/k+o[0],f[7]/k+o[1])
    J['S1']=((no[0]+po[0])/2,sum(f[12+q] for q in(3,4))/2/k+o[1]) if 0 else ((no[0]*.45+po[0]*.55),(no[1]*.45+po[1]*.55));J['S2']=po
def malha(al,k,p0=26):
    pad=6;al=np.pad(al,pad);passo=p0*k;m=cv2.dilate((al>14).astype(np.uint8),np.ones((5,5)));H,W=m.shape;p=[];r=int(passo*.55)
    M=cv2.dilate(m,np.ones((2*r+1,2*r+1)));y=0;j=0
    while y<H+passo:
        x=(passo/2 if j%2 else 0)
        while x<W+passo:
            a,b=int(min(x,W-1)),int(min(y,H-1))
            if M[b,a]:p.append((x,y))
            x+=passo
        y+=passo*.87;j+=1
    P=np.array(p);T=Delaunay(P).simplices;l=np.max([np.linalg.norm(P[T[:,i]]-P[T[:,(i+1)%3]],axis=1) for i in range(3)],0);T=T[l<passo*1.7]
    # só triângulos que têm pintura
    z=np.zeros((H,W),np.uint8);ok=[]
    for t in T:
        q=P[t];x0,y0=np.maximum(np.floor(q.min(0)).astype(int),0);x1,y1=np.ceil(q.max(0)).astype(int)+1;c=np.zeros((max(1,y1-y0),max(1,x1-x0)),np.uint8);cv2.fillConvexPoly(c,np.round(q-[x0,y0]).astype(np.int32),1);v=m[y0:y1,x0:x1];ok.append(bool(v.size and (c[:v.shape[0],:v.shape[1]]&v).any()))
    T=T[np.array(ok)];u=np.unique(T);mp=-np.ones(len(P),int);mp[u]=range(len(u));return P[u]-pad,mp[T],m,pad
def dseg(P,a,b):
    a,b=np.array(a),np.array(b);d=b-a;t=np.clip(((P-a)@d)/max(d@d,1e-6),0,1);return np.linalg.norm(P-(a+t[:,None]*d),axis=1)
def pesos(P,T,J,solto):
    n=len(P);E=np.array(sorted({tuple(sorted((t[i],t[(i+1)%3]))) for t in T for i in range(3)}));i,j=E.T;w=np.ones(len(i));A=sp.coo_matrix((np.r_[w,w],(np.r_[i,j],np.r_[j,i])),(n,n)).tocsr();L=sp.diags(np.asarray(A.sum(1)).ravel())-A
    D=np.full((n,15),1e9)
    for b,(x,y,_,c) in enumerate(OSSOS):
        if x in J and y in J:p,q=np.array(J[x]),np.array(J[y]);D[:,b]=dseg(P,p+(q-p)*c,q)*(1.45 if b==0 else 1.25 if b in(6,8) else .8 if b==1 else 1)
    q=D.argmin(1);d=D.min(1);_,comp=sp.csgraph.connected_components(A);
    for c in range(comp.max()+1):
        k=comp==c
        if d[k].min()>18: # enfeite solto: desenho no chão fica no chão; faísca e risco seguem o osso mais perto
            q[k]=CHAO if solto and P[k][:,1].mean()>solto else np.bincount(q[k]).argmax();d[k]=1
    H=np.where(d<1e-3,50,np.minimum(50,1200/np.maximum(d,4)**2));lu=sl.splu((L+sp.diags(H)).tocsc());W=np.stack([lu.solve(H*(q==b)) for b in range(15)],1);W=np.clip(W,0,None);W[W<.04]=0
    o=np.argsort(-W,1)[:,:3];V=np.take_along_axis(W,o,1);V/=V.sum(1,keepdims=True);return o,V
if __name__=='__main__':
    S={};prova=[]
    for i in QU:
        F={0:cv2.imread(R+f'assets/m/{i}.webp',-1),2:cv2.imread(R+f'assets/m/{i}-n.webp',-1)};S[i]=[]
        for d in base(i)+nova(i):
            pano(d);x,y,w,h=d['q'];c=F[d['im']][y:y+h,x:x+w];p0=26;P,T,m,pad=malha(c[...,3],d['k'])
            while len(P)>250:p0+=1.5;P,T,m,pad=malha(c[...,3],d['k'],p0)
            k=d['k'];U=P/k+np.array(d['o']);n=d.get('n',-1);J=d['J']
            o,V=pesos(U,T,J,max(J['FP'][1],J['FL'][1])-25 if 0<=n<12 else 0);pr=np.array([a[2] for a in OSSOS]+[0]);T=T[np.argsort(np.max(pr[o[T,0]],1),kind='stable')];assert len(P)<256,(i,len(P))
            b=np.concatenate([np.round(P*2+64).astype('<u2').tobytes() and np.frombuffer(np.round(P*2+64).astype('<u2').tobytes(),np.uint8),o.astype(np.uint8).ravel(),np.round(V[:,:2]*255).astype(np.uint8).ravel(),T.astype(np.uint8).ravel()])
            nomes='OM Q H EP HP EL HL KP FP KL FL T1 T2 S1 S2'.split();S[i].append([d['im'],*d['q'],k,round(d['o'][0],1),round(d['o'][1],1),d['m'],len(P),base64.b64encode(b.tobytes()).decode(),[[round(J[a][0]),round(J[a][1])] if a in J else 0 for a in nomes]])
            if len(sys.argv)>1:
                C=np.full((420,420,3),(110,150,150),np.uint8);z=420/560;A=c[...,3:]/255.;ox,oy=40,40
                v=cv2.resize(c.astype(np.float32),None,fx=z/k,fy=z/k,interpolation=cv2.INTER_AREA);vh,vw=min(420-ox,v.shape[0]),min(420-oy,v.shape[1]);a=v[:vh,:vw,3:]/255;C[oy:oy+vh,ox:ox+vw]=v[:vh,:vw,:3]*a+C[oy:oy+vh,ox:ox+vw]*(1-a)
                g=lambda p:(int((p[0]-d['o'][0])*z+ox),int((p[1]-d['o'][1])*z+oy))
                COR=[(255,255,255),(0,255,255),(255,0,0),(255,0,0),(0,0,255),(0,0,255),(255,255,0),(255,255,0),(0,255,0),(0,255,0),(255,0,255),(255,0,255),(0,128,255),(0,128,255)]
                for b_,(a1,a2,_,_) in enumerate(OSSOS):
                    if a1 in J and a2 in J:cv2.line(C,g(J[a1]),g(J[a2]),(0,0,0),4);cv2.line(C,g(J[a1]),g(J[a2]),COR[b_],2)
                for p,b_ in zip(U,o[:,0]):cv2.circle(C,g(p),2,COR[b_] if b_<14 else (0,0,0),-1)
                prova.append(C)
    open(R+'js/corpos.js','w').write('// Gerado por ferramentas/corpo/gera.py: a malha de cada pintura, para o corpo se mexer (js/corpo.js).\n// Por pose: folha, x, y, largura, altura, escala, origem x e y, meia distância das mãos, pontos, malha, juntas [pescoço, quadril, cabeça, cotovelo e mão de trás, cotovelo e mão da frente, joelho e pé de trás, joelho e pé da frente, rabo, rabo, lenço, lenço].\nconst CORPOS = '+json.dumps(S,separators=(',',':'))+';\n')
    print({i:sum(a[9] for a in S[i]) for i in S},os.path.getsize(R+'js/corpos.js'))
    if prova:
        for q in range(6):cv2.imwrite(sys.argv[1].replace('.png',f'{q}.png'),np.vstack([np.hstack((prova[q*25:q*25+25]+[prova[0]*0]*2)[r*9:r*9+9]) for r in range(3)]))
