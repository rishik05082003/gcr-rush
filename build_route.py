# Route from AIT Chowk (Sector 54) to Ireo Grand Arch: centrelines, cross-section profiles, OSM + traced buildings, side roads, satellite trees
import json,math,random
import numpy as np
from PIL import Image
F=json.load(open('south2_frame.json'));EXT=json.load(open('ext.json'))
dA=(-0.2953,0.9554);A0=(-12.1,2316.6)
PA=lambda s:(A0[0]+dA[0]*s,A0[1]+dA[1]*s)
SEGS={
 # name: polyline, half-width of the paved+footpath corridor, profile id
 'A':{'pts':[PA(22),PA(300),PA(600),PA(900),PA(1200),PA(1292)],'hw':31,'prof':'A'},
 'B':{'pts':[(-420,3586.5),(-600,3588),(-797,3591)],'hw':26,'prof':'B'},
 'B2':{'pts':[(-362,3580),(-300,3566),(-200,3540)],'hw':26,'prof':'B'},
 'B3':{'pts':[(-842,3592),(-1000,3596),(-1150,3600)],'hw':26,'prof':'B'},
 'C':{'pts':[(-822,3616),(-834,3667),(-895,3910),(-922,4036),(-1005,4462),(-1030,4614)],'hw':27,'prof':'C'},
 'C2':{'pts':[(-1044,4668),(-1053,4740),(-1063,4810)],'hw':27,'prof':'C'},
 'D':{'pts':[(-1012,4641.5),(-800,4636),(-600,4630.5),(-350,4616),(-100,4601.5),(90,4592),(320,4582)],'hw':35,'prof':'D'},
 'D2':{'pts':[(-1062,4648),(-1160,4650)],'hw':35,'prof':'D'},
}
def dseg(p,pts):
    best=(1e9,0)
    for i in range(len(pts)-1):
        a,b=pts[i],pts[i+1];dx,dz=b[0]-a[0],b[1]-a[1];L2=dx*dx+dz*dz;s=max(0,min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/L2))
        d=math.hypot(p[0]-a[0]-dx*s,p[1]-a[1]-dz*s)
        if d<best[0]:best=(d,i)
    return best[0]
def cen(p):return (sum(a for a,_ in p)/len(p),sum(b for _,b in p)/len(p))
def area(p): return abs(sum(p[i][0]*p[(i+1)%len(p)][1]-p[(i+1)%len(p)][0]*p[i][1] for i in range(len(p))))/2
def inpoly(x,z,p):
    ins=False
    for i in range(len(p)):
        a=p[i];b=p[i-1]
        if (a[1]>z)!=(b[1]>z) and x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1]+1e-9)+a[0]: ins=not ins
    return ins
RING=(12,2312,44)
GA_ZONE=(-110,232,4236,4552)          # Ireo Grand Arch: modelled individually
LM=[(-396,3280,30),(-282,3175,45)]    # DoubleTree by Hilton, Sector 55-56 station
# buildings traced on satellite where OSM is empty (x0,x1,z0,z1,floors,style,name) - bases at the south foot of leaning towers
TRACED=[
 (-786,-756,3758,3788,36,'glassT',''),(-814,-774,3798,3834,7,'white',''),(-808,-764,3844,3880,7,'white',''),(-802,-758,3888,3924,6,'white',''),
 (-818,-766,3990,4052,17,'hyatt','Grand Hyatt Gurgaon'),
 (-700,-662,3936,3978,26,'resB',''),(-650,-612,3930,3972,25,'resB',''),(-600,-562,3922,3964,26,'site',''),(-550,-512,3912,3954,24,'resB',''),
 (-482,-452,4372,4402,20,'glassG','Magnum Towers'),(-420,-388,4440,4474,22,'glass',''),(-372,-340,4446,4478,21,'glassT',''),(-322,-290,4452,4484,21,'glassT',''),(-300,-268,4318,4350,18,'glassG',''),(-412,-372,4500,4536,8,'glass',''),
 (-748,-714,4704,4742,34,'cream',''),(-602,-562,4680,4716,12,'glassG',''),(-700,-664,4694,4732,35,'cream',''),(-652,-618,4704,4744,33,'cream',''),(-312,-268,4672,4710,28,'white',''),
 (-900,-846,4692,4760,9,'beige','Ascott'),(-996,-930,4700,4760,6,'beige',''),
 (-1000,-922,3646,3700,3,'shed',''),
]
def near_route(c):
    return min((dseg(c,s['pts'])-s['hw'],k) for k,s in SEGS.items())
extC=[cen(b['p']) for b in EXT['b']]
B=[];skipped=0
for b in F['b']:
    p=b['p']
    if len(p)>2 and p[0]==p[-1]:p=p[:-1]
    if len(p)<3:continue
    c=cen(p)
    if c[1]<2280 or math.hypot(c[0]-RING[0],c[1]-RING[1])<RING[2]+8:continue
    d,k=near_route(c)
    if d>150 or d<-5:continue
    if any(dseg(q,SEGS[k]['pts'])<SEGS[k]['hw']+0.5 for q in p):skipped+=1;continue
    if GA_ZONE[0]<c[0]<GA_ZONE[1] and GA_ZONE[2]<c[1]<GA_ZONE[3]:continue
    if any(math.hypot(c[0]-x,c[1]-z)<r for x,z,r in LM):continue
    if any(math.hypot(c[0]-a,c[1]-e)<8 for a,e in extC):continue
    if any(x0-3<c[0]<x1+3 and z0-3<c[1]<z1+3 for x0,x1,z0,z1,*_ in TRACED):continue
    A=area(p);t=b['t'];lv=t.get('building:levels');kind=t.get('building')
    if lv and lv.replace('.','').isdigit(): f=int(float(lv))
    elif kind in('apartments','residential') and A>900: f=12 if A>1500 else 9
    elif A<140: f=2
    elif A<500: f=4
    elif A<1200: f=5
    else: f=6
    st='house' if (A<700 and kind not in('commercial','office','retail','hotel')) else ('white' if kind in('apartments','residential') else 'beige')
    if kind in('school','industrial','warehouse','shed'):st='beige' if kind=='school' else 'shed'
    B.append({'p':[[round(a,1),round(e,1)] for a,e in p],'f':f,'s':st,'seg':k})
print(len(B),'OSM buildings on the route',skipped,'skipped (overlap corridor)')
# side roads meeting each segment edge -> gaps
GAPS=[];ROADS=[]
for r in F['roads']:
    h=r['t'].get('highway')
    if h not in('residential','tertiary','unclassified','living_street','service','secondary','tertiary_link'):continue
    if r['t'].get('name','') in('Golf Course Road','Golf Course Extension Road'):continue
    if h=='service' and r['t'].get('service') not in(None,'driveway'):continue
    p=r['p']
    for k,s in SEGS.items():
        hw=s['hw']
        ds=[dseg(q,s['pts']) for q in p]
        if min(ds)>hw+60 or max(ds)<hw-2: continue
        # keep the part of the road outside the corridor, up to 70 m out
        part=[q for q,d in zip(p,ds) if hw-3<d<hw+70]
        if len(part)<2:continue
        # crossing points with the corridor edge
        hit=False
        for i in range(len(p)-1):
            if (ds[i]-hw)*(ds[i+1]-hw)<0:
                f=(hw-ds[i])/(ds[i+1]-ds[i]);x=p[i][0]+(p[i+1][0]-p[i][0])*f;z=p[i][1]+(p[i+1][1]-p[i][1])*f
                w=4 if h=='service' else (6 if h in('residential','living_street','unclassified') else 8)
                GAPS.append({'seg':k,'x':round(x,1),'z':round(z,1),'w':w});hit=True
        if hit:ROADS.append({'p':[[round(a,1),round(e,1)] for a,e in part],'w':4 if h=='service' else (6 if h in('residential','living_street','unclassified') else 8),'seg':k})
GAPS.append({'seg':'D','x':57,'z':4561,'w':11})   # Ireo Grand Arch main gate off the Archview service road
GAPS.append({'seg':'D','x':-62.3,'z':4564,'w':7})   # Grand Arch west gate (OSM service road enters at x -65; Street View shows no gate at x -10)
print(len(GAPS),'gaps',len(ROADS),'stub roads')
# satellite trees: segment A strip (s,t) and the C/D box
T=[]
def veg_cells(im,c):
    a=np.asarray(im).astype(float);R,G,Bc=a[...,0],a[...,1],a[...,2];m=(R+G+Bc)/3
    v=((G-np.maximum(R,Bc))>7)&(m>35)&(m<130);H,W=v.shape
    return v[:H//c*c,:W//c*c].reshape(H//c,c,W//c,c).mean(axis=(1,3))
polys=[b['p'] for b in F['b']]
def in_bld(x,z):
    for x0,x1,z0,z1,*_ in TRACED:
        if x0-2<x<x1+2 and z0-2<z<z1+2:return True
    if GA_ZONE[0]<x<GA_ZONE[1] and GA_ZONE[2]<z<GA_ZONE[3]:return False
    return any(inpoly(x,z,p) for p in polys if abs(p[0][0]-x)<80 and abs(p[0][1]-z)<80)
cand=[]
im=Image.open('sat2/segA.png');cells=veg_cells(im,6);res=0.35;n=(-dA[1],dA[0])
P0=(12,2240);P1=(-14,2316)   # satstrip polyline used for segA.png: (12,2240)->(-14,2316)->(-389,3570)
pts=[(12,2240),(-14,2316),(-389,3570)];S=[0];segs=[]
for i in range(2):
    a,b=pts[i],pts[i+1];L=math.hypot(b[0]-a[0],b[1]-a[1]);segs.append((a,b,L));S.append(S[-1]+L)
for i in range(cells.shape[0]):
    for j in range(cells.shape[1]):
        if cells[i,j]<0.5:continue
        s=(i+.5)*6*res;t=-70+(j+.5)*6*res
        k=0 if s<S[1] else 1;a,b,L=segs[k];f=(s-S[k])/L;d=((b[0]-a[0])/L,(b[1]-a[1])/L);nn=(-d[1],d[0])
        x=a[0]+d[0]*L*f+nn[0]*t;z=a[1]+d[1]*L*f+nn[1]*t;cand.append((cells[i,j],x,z))
im=Image.open('sat2/cd.png');cells=veg_cells(im,3);res=0.8
for i in range(cells.shape[0]):
    for j in range(cells.shape[1]):
        if cells[i,j]>0.5:cand.append((cells[i,j],-1160+(j+.5)*3*res,3540+(i+.5)*3*res))
random.seed(5);cand.sort(key=lambda q:-q[0]-random.random()*0.2)
grid={}
for sc,x,z in cand:
    if z<2290 or math.hypot(x-RING[0],z-RING[1])<RING[2]+4:continue
    d,k=near_route((x,z))
    if d<1.5 or d>70:continue
    if GA_ZONE[0]-4<x<GA_ZONE[1]+4 and GA_ZONE[2]<z<4563:continue
    g=(int(x//6),int(z//6));ok=True
    for dx in(-1,0,1):
        for dz in(-1,0,1):
            for a,e,_ in grid.get((g[0]+dx,g[1]+dz),[]):
                if (x-a)**2+(z-e)**2<6.0**2:ok=False
    if not ok or in_bld(x,z):continue
    grid.setdefault(g,[]).append((round(x,1),round(z,1),round(0.85+sc*0.45,2)))
T=[t for v in grid.values() for t in v]
print(len(T),'trees')
json.dump({'segs':SEGS,'b':B,'traced':TRACED,'gaps':GAPS,'roads':ROADS,'trees':T,'ring':RING,'ga':GA_ZONE},open('route.json','w'),separators=(',',':'))
