# Woodland north of the Grand Arch: tree + scrub positions sampled from the Esri canopy (sat2/ga_north.png, 1 m/px, x=px-300, z=pz+3800)
import json,math,random
import numpy as np
from PIL import Image
random.seed(58)
a=np.asarray(Image.open('sat2/ga_north.png').convert('RGB')).astype(float)
r,g,b=a[...,0],a[...,1],a[...,2];br=(r+g+b)/3
can=((br>28)&(br<70)&(g-r>12)&(g-b>20)).astype(float)
# 5x5 box blur -> canopy fraction
k=np.ones(5)/5
f=np.apply_along_axis(lambda v:np.convolve(v,k,'same'),0,can);f=np.apply_along_axis(lambda v:np.convolve(v,k,'same'),1,f)
NALA=[(230,3870,30),(235,3905,30),(222.5,3940,24),(207.5,3970,20),(182.5,4000,18),(155,4025,16),(130,4047.5,16),(100,4060,15),(72.5,4085,16),(50,4110,17),(30,4135,18),(15,4165,18),(2.5,4195,17),(-7.5,4220,16),(-15,4250,15)]
LOBE=[(112,3943,16),(85,3962,22),(50,3978,26),(20,3992,26),(5,4010,22),(0,4024,14)]
POND=[(158,4040),(163,4020),(180,4003),(203,3994),(224,4000),(226,4022),(214,4044),(196,4056),(175,4055)]
POND2=[(121,4062),(128,4054),(140,4056),(143,4068),(134,4077),(123,4073)]
def segd(px,pz,P):
    best=1e9
    for i in range(len(P)-1):
        ax,az,aw=P[i];bx,bz,bw=P[i+1];dx,dz=bx-ax,bz-az;L2=dx*dx+dz*dz;t=max(0,min(1,((px-ax)*dx+(pz-az)*dz)/L2))
        d=math.hypot(px-ax-dx*t,pz-az-dz*t)-(aw+(bw-aw)*t)/2;best=min(best,d)
    return best
def inpoly(x,z,P):
    c=False
    for i in range(len(P)):
        x1,z1=P[i];x2,z2=P[(i+1)%len(P)]
        if (z1>z)!=(z2>z) and x<x1+(z-z1)*(x2-x1)/(z2-z1):c=not c
    return c
def blocked(x,z,pad=2.5):
    if -122<x<232 and 4236<z<4570: return True          # Grand Arch complex
    if segd(x,z,NALA)<pad or segd(x,z,LOBE)<pad: return True
    if inpoly(x,z,POND) or inpoly(x,z,POND2): return True
    return False
H,W=can.shape;cells=[(zz,xx) for zz in range(3,H-3,2) for xx in range(3,W-3,2) if f[zz,xx]>0.55];random.shuffle(cells)
grid={};trees=[]
def near(x,z,R):
    gx,gz=int(x//8),int(z//8)
    for i in range(gx-2,gx+3):
        for j in range(gz-2,gz+3):
            for (tx,tz,tr) in grid.get((i,j),[]):
                if math.hypot(tx-x,tz-z)<max(R,tr):return True
    return False
for zz,xx in cells:
    x=xx-300+random.uniform(-1,1);z=zz+3800+random.uniform(-1,1)
    if blocked(x,z):continue
    R=6.0+random.random()*2.2
    if near(x,z,R):continue
    s=0.85+0.55*min(1,(f[zz,xx]-0.55)/0.4)+random.uniform(-0.1,0.15)
    trees.append((round(x,1),round(z,1),round(s,2)));grid.setdefault((int(x//8),int(z//8)),[]).append((x,z,R))
# scrub bushes on the open grassland edges (lighter green / olive), sparse
bush=[]
for _ in range(9000):
    xx=random.randint(3,W-4);zz=random.randint(3,H-4);x=xx-300;z=zz+3800
    p=a[zz,xx];brr=p.mean()
    if not (70<brr<140 and p[1]>p[2]+15): continue
    if blocked(x,z,1.5) or near(x,z,3.0):continue
    bush.append((x,z))
    if len(bush)>=1400:break
out={'trees':[v for t in trees for v in t],'bush':[v for t in bush for v in t],'nala':[v for t in NALA for v in t],'lobe':[v for t in LOBE for v in t],'pond':[v for t in POND for v in t],'pond2':[v for t in POND2 for v in t]}
open('ganorth_data.js','w').write('const GAN='+json.dumps(out,separators=(',',':'))+';\n')
print(len(trees),'trees',len(bush),'bushes')
# preview
im=Image.open('sat2/ga_north.png').convert('RGB');from PIL import ImageDraw;d=ImageDraw.Draw(im)
for x,z,s in trees:d.ellipse([x+300-2,z-3800-2,x+300+2,z-3800+2],outline=(255,0,0))
for x,z in bush:d.point((x+300,z-3800),fill=(255,255,0))
im.save('sat2/ga_north_trees.png')
