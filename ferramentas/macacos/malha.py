"""Deforma a pintura inteira do macaco como uma folha elástica (as-rigid-as-possible): nada é recortado."""
import numpy as np,cv2,scipy.sparse as sp,scipy.sparse.linalg as sl
from scipy.spatial import Delaunay
class Malha:
    def __init__(s,al,passo=15):
        m=cv2.dilate((al>12).astype(np.uint8),np.ones((9,9)));H,W=m.shape;p=[]
        for j,y in enumerate(range(0,H+passo,passo)):
            for x in range(0,W+passo,passo):
                X=x+(passo/2 if j%2 else 0);a,b=min(int(X),W-1),min(y,H-1)
                if m[max(0,b-passo//2):b+passo//2+1,max(0,a-passo//2):a+passo//2+1].any():p.append((X,y))
        s.P=np.array(p,float);t=Delaunay(s.P).simplices;c=s.P[t].mean(1).astype(int);l=np.max([np.linalg.norm(s.P[t[:,i]]-s.P[t[:,(i+1)%3]],axis=1) for i in range(3)],0)
        ok=(l<passo*1.6)
        def dentro(tri):
            q=s.P[tri];pts=np.array([q.mean(0),*(q+np.roll(q,1,0))/2]).astype(int);return sum(m[min(max(y,0),H-1),min(max(x,0),W-1)]>0 for x,y in pts)>=2
        s.T=np.array([a for a,k in zip(t,ok) if k and dentro(a)]);u=np.unique(s.T);mp=-np.ones(len(s.P),int);mp[u]=range(len(u));s.P=s.P[u];s.T=mp[s.T]
        E={tuple(sorted((t[i],t[(i+1)%3]))) for t in s.T for i in range(3)};s.E=np.array(list(E));n=len(s.P);i,j=s.E.T;w=np.ones(len(i));L=sp.coo_matrix((np.r_[-w,-w],(np.r_[i,j],np.r_[j,i])),(n,n)).tocsr();s.L=(L+sp.diags(-np.asarray(L.sum(1)).ravel())).tocsc();s.n=n
    def resolve(s,pins,it=30,V=None): # pins: [(x,y,dx,dy,raio)]
        n=s.n;w=np.zeros(n);alvo=s.P.copy()
        for x,y,dx,dy,r,*ang in pins:
            d=np.hypot(s.P[:,0]-x,s.P[:,1]-y);k=d<r
            if not k.any():k=d==d.min()
            q=s.P[k]-[x,y]
            if ang:a=np.radians(ang[0]);q=q@np.array([[np.cos(a),np.sin(a)],[-np.sin(a),np.cos(a)]])
            alvo[k]=q+[x+dx,y+dy];w[k]=50
        lu=sl.splu(s.L+sp.diags(w).tocsc());V=s.P.copy() if V is None else V;i,j=s.E.T;e=s.P[i]-s.P[j]
        # começa por uma solução suave
        V=s.P+np.stack([lu.solve(w*(alvo-s.P)[:,c]) for c in (0,1)],1)
        for _ in range(it):
            f=V[i]-V[j];S=np.zeros((n,2,2));o=e[:,:,None]*f[:,None,:];np.add.at(S,i,o);np.add.at(S,j,o);th=np.arctan2(S[:,0,1]-S[:,1,0],S[:,0,0]+S[:,1,1]);c,z=np.cos(th),np.sin(th);R=np.stack([np.stack([c,-z],1),np.stack([z,c],1)],1)
            M=(R[i]+R[j])/2;g=np.einsum('nab,nb->na',M,e);b=np.zeros((n,2));np.add.at(b,i,g);np.add.at(b,j,-g);b+=w[:,None]*alvo;V=np.stack([lu.solve(b[:,c]) for c in (0,1)],1)
        return V
    def pinta(s,im,V,tam,desl,esc=1.): # im RGBA premultiplicada float32
        W,H=tam;X=np.zeros((H,W),np.float32)-9;Y=X.copy();U=(V+desl)*esc
        for t in s.T:
            q=U[t];x0,y0=np.floor(q.min(0)).astype(int);x1,y1=np.ceil(q.max(0)).astype(int)+1;x0,y0=max(x0,0),max(y0,0);x1,y1=min(x1,W),min(y1,H)
            if x1<=x0 or y1<=y0:continue
            A=np.array([q[1]-q[0],q[2]-q[0]]).T;d=np.linalg.det(A)
            if d*s.sg(t)<=1e-6:continue
            yy,xx=np.mgrid[y0:y1,x0:x1];b=np.linalg.inv(A)@np.stack([xx.ravel()-q[0,0],yy.ravel()-q[0,1]]);k=((b[0]>=-1e-3)&(b[1]>=-1e-3)&(b.sum(0)<=1.001)).reshape(yy.shape);r=s.P[t];sx=(r[0,0]+b[0]*(r[1,0]-r[0,0])+b[1]*(r[2,0]-r[0,0])).reshape(yy.shape);sy=(r[0,1]+b[0]*(r[1,1]-r[0,1])+b[1]*(r[2,1]-r[0,1])).reshape(yy.shape);X[y0:y1,x0:x1][k]=sx[k];Y[y0:y1,x0:x1][k]=sy[k]
        return cv2.remap(im,X,Y,cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT,borderValue=(0,0,0,0))
    def sg(s,t):q=s.P[t];a,b=q[1]-q[0],q[2]-q[0];return np.sign(a[0]*b[1]-a[1]*b[0])
