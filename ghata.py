# Ghata urban village + labour colony + scattered houses north of the Grand Arch woodland.
# Plots are laid on rotated lane grids inside traced outlines; a plot is built wherever the Esri imagery (sat2/ghata_all.png,
# 1 m/px, x=px-340, z=pz+3380) is not vegetation (or, for the scattered cluster, wherever a grey/white/tarp roof is visible).
import json,math,random
import numpy as np
from PIL import Image,ImageDraw
random.seed(56)
a=np.asarray(Image.open('sat2/ghata_all.png').convert('RGB')).astype(float)
r,g,b=a[...,0],a[...,1],a[...,2];br=(r+g+b)/3;sat=a.max(2)-a.min(2)
veg=(g>r+4)&(g>b+8)
roof=((sat<30)&(br>140))|((b>r+20)&(b>g+8))|((sat<18)&(br>70)&(br<140))
X0,Z0=-340,3380
def frac(mask,cx,cz,w,d,ry):
    c,s=math.cos(ry),math.sin(ry);n=0;k=0
    for u in np.linspace(-w/2+0.5,w/2-0.5,4):
        for v in np.linspace(-d/2+0.5,d/2-0.5,4):
            x=cx+u*c+v*s;z=cz-u*s+v*c;px=int(round(x-X0));pz=int(round(z-Z0))
            if 0<=px<a.shape[1] and 0<=pz<a.shape[0]:n+=1;k+=mask[pz,px]
    return k/max(n,1)
def inpoly(x,z,P):
    c=False
    for i in range(len(P)):
        x1,z1=P[i];x2,z2=P[(i+1)%len(P)]
        if (z1>z)!=(z2>z) and x<x1+(z-z1)*(x2-x1)/(z2-z1):c=not c
    return c
VILL=[(-10,3420),(180,3380),(505,3380),(518,3530),(460,3680),(450,3780),(360,3840),(350,3912),(262,3915),(222,3850),(130,3765),(60,3785),(20,3830),(-40,3780),(-100,3700),(-112,3630),(-80,3560),(-40,3500)]
SCAT=[(-340,3950),(-232,3950),(-180,4000),(-150,4100),(-160,4232),(-262,4240),(-340,4200)]
COLONY=[(-240,3682),(-150,3680),(-92,3742),(-92,3830),(-125,3878),(-160,3884),(-240,3862)]
SHEDS=[(35,3855),(140,3850),(140,3970),(35,3970),(285,3800),(365,3800),(365,3925),(285,3925)]
def nearshed(x,z):return (35<x<140 and 3855<z<3970) or (285<x<365 and 3800<z<3925)
H=[]
# dense village: lane grid rotated -0.33 rad, 9-10 x 11-13 m plots, a 3.5 m lane every third plot, alleys 0.0-0.6 m
ry=-0.33;c,s=math.cos(ry),math.sin(ry)
for i in range(-80,80):
    for j in range(-60,60):
        u=i*9.6+ (i//3)*3.4; v=j*12.2+(j//2)*3.0
        cx=230+u*c+v*s+random.uniform(-0.7,0.7); cz=3650-u*s+v*c+random.uniform(-0.7,0.7)
        if random.random()<0.04:continue
        if not inpoly(cx,cz,VILL) or nearshed(cx,cz):continue
        w=8.4+random.uniform(-1.6,0.8);d=11.2+random.uniform(-2.2,0.8)
        if frac(veg,cx,cz,w,d,ry)>0.45:continue
        f=random.choices([2,3,4,5],[20,40,30,10])[0]
        H.append([round(cx,1),round(cz,1),round(w,1),round(d,1),round(ry+random.uniform(-0.04,0.04),3),f,0])
# scattered houses south-west: only where a roof is visible
ry2=0.12;c2,s2=math.cos(ry2),math.sin(ry2)
for i in range(-30,30):
    for j in range(-30,30):
        u=i*11.0;v=j*12.5;cx=-245+u*c2+v*s2;cz=4095-u*s2+v*c2
        if not inpoly(cx,cz,SCAT):continue
        w=7.5+random.uniform(-1,2);d=9.5+random.uniform(-1.5,2)
        if frac(roof,cx,cz,w,d,ry2)<0.35 or frac(veg,cx,cz,w,d,ry2)>0.4:continue
        H.append([round(cx,1),round(cz,1),round(w,1),round(d,1),round(ry2+random.uniform(-0.1,0.1),3),random.choices([1,2,3],[40,45,15])[0],0])
# labour colony: back-to-back rows of one-room tenements with tin roofs, lanes along (0.387,0.922)
dv=(0.387,0.922);nv=(0.922,-0.387);ryc=math.atan2(dv[0],dv[1])
C=[]
for k in range(-12,12):
    for side in (-1,1):
        off=k*11.6+side*2.05
        for m in range(-40,40):
            t=m*3.25;cx=-165+nv[0]*off+dv[0]*t;cz=3780+nv[1]*off+dv[1]*t
            if not inpoly(cx,cz,COLONY):continue
            if frac(veg,cx,cz,3.1,3.9,ryc)>0.5:continue
            C.append([round(cx,1),round(cz,1),side,random.choices([1,2],[88,12])[0]])
COL2=[(-115,3628),(-60,3608),(-28,3700),(-38,3792),(-100,3705)]
for h in H:
    if inpoly(h[0],h[1],COL2):h[5]=1;h[6]=1
gs=open('ganorth_data.js').read();GT=json.loads(gs[gs.index('=')+1:].rstrip().rstrip(';'))['trees'];T=[(GT[i],GT[i+1]) for i in range(0,len(GT),3)]
def hit(h):
    cx,cz,w,dd,ryy=h[:5];cc,ss=math.cos(ryy),math.sin(ryy)
    for tx,tz in T:
        if abs(tx-cx)>12 or abs(tz-cz)>12:continue
        u=(tx-cx)*cc-(tz-cz)*ss;v=(tx-cx)*ss+(tz-cz)*cc
        if abs(u)<w/2+1.5 and abs(v)<dd/2+1.5:return True
    return False
n0=len(H);H=[h for h in H if not hit(h)];print('dropped for trees',n0-len(H))
out={'vill':[v for q in VILL for v in q],'col':[v for q in COLONY+[] for v in q],'col2':[v for q in COL2 for v in q],'h':[v for h in H for v in h],'c':[v for q in C for v in q],'cry':round(ryc,4)}
open('ghata_data.js','w').write('const GHV='+json.dumps(out,separators=(',',':'))+';\n')
print(len(H),'houses',len(C),'colony rooms')
im=Image.open('sat2/ghata_all.png').convert('RGB');d=ImageDraw.Draw(im)
for cx,cz,w,dd,ryy,f,_ in H:
    cc,ss=math.cos(ryy),math.sin(ryy);pts=[(cx+u*cc+v*ss-X0,cz-u*ss+v*cc-Z0) for u,v in [(-w/2,-dd/2),(w/2,-dd/2),(w/2,dd/2),(-w/2,dd/2)]];d.polygon(pts,outline=(255,0,0) if f>=4 else (255,255,0))
for cx,cz,sd,f in C:d.point((cx-X0,cz-Z0),fill=(0,255,255))
im.save('sat2/ghata_houses.png')
