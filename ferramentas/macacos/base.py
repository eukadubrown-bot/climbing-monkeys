import cv2,numpy as np,json,sys
from marcas import M
import os
K=os.path.join(os.path.dirname(os.path.abspath(__file__)),'folhas','') # aqui entram Garagista.png etc., 1536x1024, 3x2 poses
def celulas(n):
    im=cv2.imread(K+n+'.png',-1);r=[]
    for i in range(6):
        c=im[i//3*512:(i//3+1)*512,i%3*512:(i%3+1)*512].astype(np.float32);a=np.clip((c[...,3]-96)/(236-96),0,1) # tira o brilho em volta
        g=(a>.35).astype(np.uint8);q,l,s,_=cv2.connectedComponentsWithStats(g);bom=np.isin(l,[j for j in range(1,q) if s[j,4]>140]).astype(np.uint8);a=a*cv2.dilate(bom,np.ones((3,3)));c[...,3]=a*255;r.append(c)
    return r
if __name__=='__main__':
    L=[]
    for n in M:
        o=[]
        for i,c in enumerate(celulas(n)):
            k=c[...,3:]/255;q=(c[...,:3]*k+np.array([170,150,110])*(1-k)).astype(np.uint8).copy()
            for j,(m,p) in enumerate(M[n][i].items()):cv2.circle(q,p,5,(255,0,255),-1);cv2.putText(q,m,(p[0]+5,p[1]-3),0,.5,(255,255,255),2);cv2.putText(q,m,(p[0]+5,p[1]-3),0,.5,(0,0,0),1)
            o.append(q)
        L.append(np.hstack(o))
    cv2.imwrite('m1.png',cv2.resize(np.vstack(L[:3]),None,fx=.72,fy=.72,interpolation=cv2.INTER_AREA));cv2.imwrite('m2.png',cv2.resize(np.vstack(L[3:]),None,fx=.72,fy=.72,interpolation=cv2.INTER_AREA))
