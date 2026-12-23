import cv2,numpy as np
from base import celulas
from marcas import M
FURO={('Garagista',0):[(294,95),(297,108)],('Garagista',1):[(305,89),(310,115)],('Garagista',2):[(147,389),(160,370),(140,400)],('Garagista',4):[(264,80),(265,98)],('Faisca',1):[(219,267),(188,186)],('Faisca',2):[(206,116),(187,156)],('Faisca',3):[(189,139),(184,161),(207,107),(200,115)],('Faisca',4):[(166,152),(153,183),(182,123),(176,130)],('Faisca',5):[(141,115),(214,119),(104,163),(180,304)],('Marreta',1):[(332,129),(204,130),(278,349),(290,373)],('Marreta',2):[(259,323)],('Marreta',5):[(296,273)]}
OLHO={'Garagista':[(261,135,14,7.5),(292,131,8,6.5),(250,127)],'Faisca':[(311,164,11,9.5),(342,163,7,8.5),(311,179)],'Gambiarra':[(265,148,11,6.5),(285,143,5,5.5),(262,158)],'Marreta':[(293,162,10,6.5),(320,162,7,6.5),(280,170)],'Ferrugem':[(297,127,10,5.5),(322,126,6,4.5),(292,137)],'Monge':[(288,106,9,5.5),(309,104,5,3.5),(280,113)]}
def limpas(n):
    r=[];ms=[];K=np.ones((3,3),np.uint8);X=cv2.getStructuringElement(cv2.MORPH_CROSS,(3,3))
    for i,c in enumerate(celulas(n)):
        b=c[...,:3];a=c[...,3]/255
        if n in('Garagista','Faisca','Marreta'):
            mi=b.min(-1);cr=b.max(-1)-mi;p=((mi>168)&(cr<42)).astype(np.uint8);f=(a<.5).astype(np.uint8)
            for _ in range(9):f=np.maximum(f,cv2.dilate(f,X)&p)
            q=((mi>(205 if n=='Marreta' else 185))&(cr<34)).astype(np.uint8);g=np.zeros_like(f)
            for x,y in FURO.get((n,i),[]):g[y-3:y+4,x-3:x+4]=q[y-3:y+4,x-3:x+4]
            for _ in range(70):g=cv2.dilate(g,X)&q
            f=np.maximum(f,cv2.dilate(g,K));a=np.minimum(a,1-cv2.GaussianBlur(f.astype(np.float32),(3,3),0));a[f>0]=0
        else:a=np.clip((a-.45)/.5,0,1)
        # borda: cor vinda de dentro, sem o brilho claro do fundo
        d=cv2.distanceTransform((a>.6).astype(np.uint8),cv2.DIST_L2,3);dentro=(d>2.2).astype(np.float32);s=cv2.blur(b*dentro[...,None],(7,7));w=cv2.blur(dentro,(7,7));t=np.where(w[...,None]>.02,s/np.maximum(w,.02)[...,None],b);k=((d<=2.2)&(b.mean(-1)>t.mean(-1)))[...,None];b=np.where(k,t*.72,b)
        c=np.dstack([b,a*255]).astype(np.float32);r.append(c)
        h=cv2.cvtColor(np.clip(b,0,255).astype(np.uint8),cv2.COLOR_BGR2HSV);H,S,V=[h[...,j].astype(int) for j in range(3)];m=(((H<=5)|(H>=172))&(S>140)&(V>55)&(a>.3)).astype(np.uint8);m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,K);q,l,s,ct=cv2.connectedComponentsWithStats(m);o=np.zeros_like(m);om=np.array(M[n][i]['OM']);yy,xx=np.mgrid[:512,:512];fora=(np.hypot(xx-om[0],yy-om[1])<95)&(yy<om[1]+(M[n][i]['CH'][1]-om[1])*.7)&(xx>om[0]-(75 if i==5 else 95))
        for j in range(1,q):
            if s[j,4]<120:continue
            D=np.hypot(*(np.argwhere(l==j)[:,::-1]-om).T)
            if D.max()<62:continue # rosto
            o[l==j]=1
        o[fora]=0
        ms.append(cv2.GaussianBlur(cv2.morphologyEx(o,cv2.MORPH_CLOSE,np.ones((5,5),np.uint8)).astype(np.float32),(3,3),0)*a)
    return r,ms
def pisca(n,c):
    c=c.copy();*O,(px,py)=OLHO[n];cor=c[py-2:py+3,px-2:px+3,:3].reshape(-1,3).mean(0);F=4;g=cv2.resize(c,None,fx=F,fy=F,interpolation=cv2.INTER_CUBIC);y=np.clip(g[...,:3],0,255).astype(np.uint8).copy()
    for cx,cy,rx,ry in O:
        m=np.zeros(y.shape[:2],np.uint8);cv2.ellipse(m,(int(cx*F),int(cy*F)),(int(rx*F),int(ry*F)),0,0,360,255,-1);m=(cv2.GaussianBlur(m,(0,0),2.5)/255.)[...,None];gr=np.clip((np.arange(y.shape[0])/F-cy)/ry,-1,1)[:,None,None]*-.1+1;y=(y*(1-m)+np.clip(cor*gr,0,255)*m).astype(np.uint8).copy()
        cv2.ellipse(y,(int(cx*F),int((cy-ry*.1)*F)),(int(rx*.95*F),int(ry*.75*F)),0,12,168,(22,18,30),int(1.9*F),cv2.LINE_AA)
    y=cv2.resize(y,(c.shape[1],c.shape[0]),interpolation=cv2.INTER_AREA).astype(np.float32);
    for cx,cy,rx,ry in O:
        s=(slice(int(cy-ry-4),int(cy+ry+5)),slice(int(cx-rx-4),int(cx+rx+5)));c[s][...,:3]=y[s]
    return c
if __name__=='__main__':
    L=[];H=[]
    for n in M:
        r,ms=limpas(n);o=[]
        for i,(c,m) in enumerate(zip(r,ms)):
            k=c[...,3:]/255;v=c[...,:3]*k+np.array([60,30,40])*(1-k)
            if i%2:m3=m[...,None];v=v*(1-m3)+np.array([255,120,0])*m3
            o.append(v)
        L.append(np.hstack(o));x,y=M[n][0]['OM'];p=pisca(n,r[0]);k=p[...,3:]/255;v=p[...,:3]*k+np.array([60,30,40])*(1-k);H.append(cv2.resize(v[y-60:y+60,x-70:x+80],None,fx=2.5,fy=2.5))
    cv2.imwrite('lim.png',cv2.resize(np.vstack(L),None,fx=.63,fy=.63,interpolation=cv2.INTER_AREA).astype(np.uint8));cv2.imwrite('pis.png',np.hstack(H).astype(np.uint8))
