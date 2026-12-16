# Draws the Goshawk Academy crest (pixel art, 128 x 144) and saves img/brand/crest.png.
# Version A (wings spread) is the school crest. Version B (head only) is kept as a spare.
# Run from the repo root: python3 tools/draw-crest.py
import numpy as np, math
from PIL import Image
W,H=128,144; C=63.5
def h(s): return tuple(int(s[i:i+2],16) for i in (0,2,4))
K=h('1c1426'); NAVY=h('17315e'); NAVY2=h('1e3f75'); NAVYD=h('102447')
G1,G2,G3,G4=h('fff0a8'),h('f5c542'),h('cf8f23'),h('8a5516')
B1,B2,B3,B4=h('b59a80'),h('8f7460'),h('6a5246'),h('46352f')
GR1,GR2,GR3=h('b3a596'),h('92857a'),h('6f645d')
CR1,CR2,CR3=h('fff6e0'),h('f0dcb4'),h('d0b184')
Y,X=np.mgrid[0:H,0:W].astype(float)
def erode(m):
    p=np.pad(m,1); return m&p[:-2,1:-1]&p[2:,1:-1]&p[1:-1,:-2]&p[1:-1,2:]
class P:
    def __init__(s): s.a=np.zeros((H,W,4),np.uint8)
    def put(s,m,c): s.a[m]=(*c,255)
    def shape(s,m,fill,out=K):
        s.put(m,out); i=erode(m); s.put(i,fill); return i
    def mir(s,f):
        "draw the left half, then mirror it"
        f(); L=s.a[:,:W//2].copy(); s.a[:,W//2:]=L[:,::-1]
def ell(cx,cy,rx,ry): return ((X-cx)/rx)**2+((Y-cy)/ry)**2<=1
def poly(pts):
    m=np.zeros((H,W),bool); n=len(pts)
    for i in range(n):
        (x1,y1),(x2,y2)=pts[i],pts[(i+1)%n]
        if y1==y2: continue
        c=((y1>Y)!=(y2>Y))&(X<(x2-x1)*(Y-y1)/(y2-y1)+x1); m^=c
    return m
def shield(p):
    t=np.clip((Y-68)/72,0,1)
    hw=59*(1-t**2.1)**0.72
    d=np.abs(X-C); u=np.clip(d/59,0,1)
    top=4+6*np.sin(u*math.pi)**1.0
    m=(d<=hw)&(Y>=top)&(Y<=140)
    cols=[K,G1,G2,G2,G3,G4,K]; r=m
    for i,c in enumerate(cols):
        p.put(r,c)
        if i==1: p.put(r&((X>C+20)|(Y>100)),G2)   # light from the top left
        if i==4: p.put(r&(X<C)&(Y<90),G3)
        r=erode(r)
    p.put(r,NAVY)
    a=np.degrees(np.arctan2(Y-58,X-C))
    p.put(r&(np.floor((a+7.5)/15).astype(int)%2==0),NAVY2)
    e=erode(erode(r)); p.put(r&~e,NAVYD)
    return r
def feather(p,b,t,w,c,bar,lite,bars=3,start=.35):
    bx,by=b; dx,dy=t[0]-bx,t[1]-by; L=math.hypot(dx,dy); ux,uy=dx/L,dy/L
    s=(X-bx)*ux+(Y-by)*uy; d=(X-bx)*-uy+(Y-by)*ux
    hw=np.where(s>L-w,np.sqrt(np.clip(w*w-(s-L+w)**2,0,None)),w)
    m=(s>=0)&(s<=L)&(np.abs(d)<=hw)
    i=p.shape(m,c)
    q=s/L
    for k in range(bars):
        z=start+k*(.92-start)/bars
        p.put(i&(q>z)&(q<z+.085),bar)
    p.put(i&(q>.93),lite)
def wings(p):
    # long outer feathers, drawn outside in
    arm=[(50,52),(43,47),(36,42),(29,37),(23,33),(18,31)]
    prim=[((22,32),(18,52)),((24,33),(21,63)),((27,35),(25,71)),((30,37),(30,78)),((34,40),(36,82)),((38,43),(41,84)),((44,46),(48,84))]
    for b,t in prim: feather(p,b,t,4.6,B1,B3,CR2,4,.42)
    cov=[((22,31),(20,45)),((25,32),(24,51)),((27,35),(27,55)),((32,38),(33,59)),((38,42),(39,62)),((44,46),(46,64))]
    for b,t in cov: feather(p,b,t,4.2,B2,B3,B1,1,.6)
    sm=poly([(54,46),(46,41),(38,34),(31,28),(24,23),(18,24),(16,30),(19,36),(26,41),(33,46),(41,52),(50,58),(56,58)])
    i=p.shape(sm,B3)
    p.put(i&~np.roll(i,2,0),B2)
    for row,(ox,oy) in enumerate(((0,0),(4,-2))):   # small overlapping feathers
        for n in range(6-row):
            x,y=21+ox+n*5.6,32+oy+n*3.7
            m=ell(x,y,3,3)&~ell(x,y-1,3,3)&i
            p.put(m,B4)
    p.put(i&~np.roll(i,1,0),B1)
def body(p):
    for k,x in((0,57),(1,61)): feather(p,(x,78),(x-2+k*2,101),4,B1,B3,CR2,4,.3)
    i=p.shape(ell(C,67,15.5,23),CR2)
    p.put(i&ell(C,64,10.5,20),CR1)
    p.put(i&~ell(C+0,64,14.5,22.5),CR3)
    for r,y in enumerate(range(57,87,5)):
        for x in ([63,57,51] if r%2==0 else [60,54]):
            if x<51+max(0,r-3)*2: continue
            if x==63: p.put((np.abs(X-C)<1)&(Y>=y)&(Y<=y+1)&i,B3); continue
            p.put((X==x)&(Y>=y)&(Y<=y+1)&i,B3); p.put((X==x-1)&(Y==y+1)&i,B2)
def head(p,cy,s):
    "s = size: 1 for the full bird, larger for the head only crest"
    e=lambda x,y,a,b: ell(C-x*s,cy+y*s,a*s,b*s)
    m=ell(C,cy,17*s,15.5*s)
    if s>1: # neck with a ragged feather edge
        n=poly([(C-15.5*s,cy+2*s),(C-18.5*s,cy+15*s),(C-15.5*s,cy+14.5*s),(C-14*s,cy+19*s),(C-10.5*s,cy+17*s),(C-8*s,cy+22*s),(C-4.5*s,cy+19*s),(C,cy+24*s),(C+1,cy+24*s),(C+1,cy)])
        m=m|n
    i=p.shape(m,GR2)
    p.put(i&(Y<cy-6*s),GR3)
    p.put(i&e(4,-11,8,3.2),GR2)
    if s>1:
        j=i&(Y>cy+9*s); p.put(j,CR2); p.put(j&(X<C-12*s),B2)
        for x,y in((3.5,17),(8.5,14.5)):
            p.put(i&(np.abs(X-(C-x*s))<1.1)&(np.abs(Y-(cy+y*s))<1.8*1),B3)
    p.put(i&e(0,10,11,6.8),CR2); p.put(i&e(0,9.5,8.5,5.4),CR1)
    p.put(i&e(13,3,4.5,6),GR1)
    # pale brow
    p.put(i&poly([(C-16*s,cy-3*s),(C-13*s,cy-7*s),(C-7*s,cy-7*s),(C-2.5*s,cy-2.5*s),(C-3*s,cy-.5*s),(C-8*s,cy-4*s),(C-13*s,cy-3.5*s)]),CR1)
    # eye
    lid=Y>cy-2.6*s+(X-(C-12*s))*.2
    p.put(e(8,1.2,4.4,4.4)&lid,K); lid2=Y>cy-2.6*s+(X-(C-12*s))*.2+1
    p.put(e(8,1.2,3.4,3.4)&lid2,h('f2a52b')); p.put(e(8,2.4,2.8,2)&lid2,h('ffc94d'))
    p.put(e(7.6,1.3,1.9,2.1)&lid2,K)
    r=max(1,round(s)); x0,y0=round(C-9*s),round(cy-.2*s)
    p.put((X>=x0)&(X<x0+r+(s==1))&(Y>=y0)&(Y<y0+r+(s==1)),(255,255,255))
def beak(p,cy,s):
    q=lambda l:[(C-x*s,cy+y*s) for x,y in l]
    half=lambda l:q(l)+[(2*C-a,b) for a,b in q(l)[::-1]]
    i=p.shape(poly(half([(1.5,-1.2),(3.6,1),(5,4.6),(3.8,7),(2,11.5),(.5,14)])),h('5d6472'))
    p.put(i&(np.abs(X-C)<1.2*s)&(Y<cy+8*s),h('98a2b3'))
    c=poly(half([(1,-.5),(3,1.6),(4.6,4.8),(2.6,4.4),(1,5.4)])); p.put(i&c,G2)
    p.put(i&c&(Y<cy+2*s),G1)
    for k in(-1,1): p.put((np.abs(X-(C+k*2*s))<=.6*s)&(np.abs(Y-(cy+3.1*s))<=.6*s),K)
def book(p,y,w,hh):
    u=np.clip((C-X)/w,0,1)
    top=y+6*(1-np.sin(np.clip(u*1.1,0,1)*math.pi*.5)**.8)-np.where(u>.75,0,0)
    top=np.round(y+5-5*np.sin(np.clip(u*1.25,0,1)*math.pi/2)+3*np.clip(u-.6,0,1)/.4)
    L=(X<=C)&(X>=C-w)
    cov=(X<=C)&(X>=C-w-3)&(Y>=top+2)&(Y<=top+hh+4)
    i=p.shape(cov,G3); p.put(i&(X<C-w),G2)
    p.put(i&(Y>=top+hh+3),G4)
    pg=L&(Y>=top)&(Y<=top+hh+1); i=p.shape(pg,CR1)
    p.put(i&(Y>=top+hh-1),CR3); p.put(i&(Y==top+hh-2),CR2)
    p.put(i&(X>C-4),CR2); p.put(i&(X>C-2),CR3)
    for k in range(4,int(hh)-3,4): p.put(i&(Y==top+k)&(X>C-w+4)&(X<C-6),h('b9a68c'))
    p.put((X>C-1)&(Y>=top)&(Y<=top+hh+4),K)
def talons(p):
    for x in(52,56,60):
        p.put((np.abs(X-x)<=1.6)&(Y>=87)&(Y<=95),K)
    for x in(52,56,60):
        p.put((np.abs(X-x)<=1)&(Y>=88)&(Y<=93),G2); p.put((X==x-1)&(Y>=88)&(Y<=92),G1)
        p.put((np.abs(X-x)<=.5)&(Y>=93)&(Y<=95),K)
def make(v):
    p=P(); r=shield(p); base=p.a.copy()
    if v=='A':
        def f():
            wings(p); body(p); head(p,36,1.0); book(p,91,32,16); talons(p)
        p.mir(f); beak(p,36,1.0)
    else:
        def f(): head(p,48,1.75); book(p,91,32,16)
        p.mir(f); beak(p,48,1.75)
    # keep the shield's own left to right lighting
    q=P(); q.a=base; m=P(); m.a=base.copy()
    un=(p.a==np.concatenate([base[:,:W//2],base[:,:W//2][:,::-1]],1)).all(2); p.a[un]=base[un]
    return Image.fromarray(p.a)
make('A').save('img/brand/crest.png')
