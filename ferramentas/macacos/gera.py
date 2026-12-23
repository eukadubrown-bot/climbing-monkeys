import cv2,numpy as np,sys,math,json,pickle
from marcas import M
from malha import Malha
from limpo import limpas,pisca
R=dict(HP=24,HL=24,EP=14,EL=14,OM=40,CH=26,Q=28,KP=16,KL=16,FP=20,FL=20,T1=12,T2=14,S1=12,S2=12)
CW,CH_,AX,AY,E=700,760,480,230,.7 # âncora = mão de alcance (HL)
s2=math.sin
class Mac:
    def __init__(s,n):
        s.n=n;r,ms=limpas(n);r.append(pisca(n,r[0]));ms.append(ms[0]);s.im=[];s.ma=[]
        for c,m in zip(r,ms):
            p=c.copy();p[...,:3]*=c[...,3:]/255;z=np.zeros_like(p);z[...,3]=m*255;s.im.append([np.pad(q,((60,60),(60,60),(0,0))) for q in(p,z)])
        s.ma=[Malha(np.pad(c[...,3],60),14) for c in r[:6]]
    def q(s,i,j=None,k=0,onda=None,fase=0,fecha=False):
        X=M[s.n][i];o=np.array(X['HL'],float);D={}
        for a in X:D[a]=np.zeros(2)
        if j is not None:
            Y=M[s.n][j];oj=np.array(Y['HL'],float)
            for a in X:
                if a in Y:D[a]=((np.array(Y[a])-oj)-(np.array(X[a])-o))*k
            for a in('T1','T2'): # o rabo vai com o quadril e atrasa um pouco
                if a in X:D[a]=D['Q']*(.8 if a=='T1' else .65)
        if onda:
            for a,(ax,ay,f,h) in onda.items():
                if a in X:D[a]=D[a]+[ax*s2(fase*h+f),ay*s2(fase*h+f+.9)]
        fx=[a for a in X if a in R];pins=[(X[a][0]+60,X[a][1]+60,D[a][0],D[a][1],R[a]) for a in fx]
        V=s.ma[i].resolve(pins,16);d=np.array([AX,AY])-o-60;src=s.im[6 if fecha else i];w=(int(CW*E),int(CH_*E))
        a,m=[s.ma[i].pinta(z,V,w,d,E) for z in src];return a,m[...,3],[(np.array(X['CH'])+D['CH']-o).round(1).tolist()][0]
pi=math.pi
PAR=dict(FP=(9,2,0,1),FL=(9,2,.35,1),KP=(5,1,.5,1),KL=(5,1,.7,1),Q=(2.5,2,.9,1),CH=(1,1.6,.9,1),OM=(1.6,2.4,1.5,1),T1=(8,5,-.6,1),T2=(13,8,-1.4,1),S1=(4,6,0,2),S2=(6,13,-1.1,2))
VOA=dict(FP=(6,4,0,1),FL=(5,4,1.4,1),KP=(3,2,.3,1),KL=(3,2,1.6,1),HP=(5,7,.6,1),T1=(5,5,0,1),T2=(8,8,-1,1),S1=(3,9,0,1),S2=(4,17,-1.2,1))
CAI=dict(FP=(12,12,0,1),FL=(12,12,2.6,1),KP=(5,6,.3,1),KL=(5,6,2.9,1),HP=(12,16,1.5,1),HL=(10,16,0,1),EP=(4,7,1.7,1),EL=(4,7,.2,1),OM=(2,2,0,1),T1=(6,6,0,1),T2=(10,10,-1,1),S1=(8,5,0,1),S2=(16,8,-1.2,1))
def lista():
    L=[(0,None,0,PAR,2*pi*i/10,False) for i in range(10)]+[(0,None,0,PAR,2*pi*i/10,True) for i in(2,7)]          # 0-9 parado, 10-11 piscando
    L+=[(0,1,.14),(0,1,.28),(1,0,.26),(1,0,.12),(1,None,0)]                                                      # 12-16 carga
    L+=[(1,2,.2),(2,1,.22),(2,3,0),(2,3,.3),(3,2,.3)]                                                            # 17-21 salto
    L+=[(3,None,0,VOA,2*pi*i/4,False) for i in range(4)]                                                         # 22-25 alcance
    L+=[(3,5,.3),(5,3,.3)]+[(5,None,0,CAI,2*pi*i/6,False) for i in range(6)]                                     # 26-27, 28-33 queda
    L+=[(3,4,.35),(4,3,.35),(4,None,0),(4,0,.13),(4,0,.26),(0,4,.24),(0,4,.1)]                                   # 34-40 pegada e volta
    return L
if __name__=='__main__':
    n=sys.argv[1];m=Mac(n);o=[]
    for t in lista():o.append(m.q(*t))
    pickle.dump(o,open(f'q_{n}.pkl','wb'));b=[]
    for a,z,c in o:
        k=a[...,3:]/255;v=a[...,:3]+np.array([150,130,95])*(1-k);b.append(cv2.resize(v,None,fx=.52,fy=.52,interpolation=cv2.INTER_AREA))
    b+=[b[0]*0+90]*(42-len(b));cv2.imwrite(f'g_{n}.jpg',np.vstack([np.hstack(b[i:i+9]) for i in range(0,36,9)]+[np.hstack(b[33:42])]).astype(np.uint8))
    cort=[i for i,(a,_,_) in enumerate(o) if max(a[0,:,3].max(),a[-1,:,3].max(),a[:,0,3].max(),a[:,-1,3].max())>20];print(n,len(o),'cortados',cort)
