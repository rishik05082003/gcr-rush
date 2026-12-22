import json,math,random
import numpy as np
from PIL import Image
F=json.load(open('south_frame.json'))
old=json.load(open('patch_frame.json'))['b']
oldC=[(sum(a for a,_ in b['p'])/len(b['p']),sum(c for _,c in b['p'])/len(b['p'])) for b in old]
def cen(p): return (sum(a for a,_ in p)/len(p),sum(c for _,c in p)/len(p))
def area(p): return abs(sum(p[i][0]*p[(i+1)%len(p)][1]-p[(i+1)%len(p)][0]*p[i][1] for i in range(len(p))))/2
def inpoly(x,z,p):
    ins=False
    for i in range(len(p)):
        a=p[i];b=p[i-1]
        if (a[1]>z)!=(b[1]>z) and x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1]+1e-9)+a[0]: ins=not ins
    return ins
# named landuse -> spec (floors, style); floors from listings / Street View counts; others estimated
NAMED={'Masterpiece':(9,'glass'),'Palm Spring Plaza':(7,'glass'),'Augusta Point':(8,'glass'),'Paras Downtown Centre':(5,'redframe'),
 'Central Plaza Mall':(6,'beige'),'Ocus Technopolis':(8,'glass'),'Vatika Atrium':(6,'glass'),'Vatika Tower':(16,'white'),'Time Centre':(4,'beige'),
 'Vipul Plaza':(7,'glass'),'Centrum Plaza':(7,'beige'),'Orchid Centre':(8,'glass'),'Paras Twin Towers':(18,'glass'),'Suncity Business Tower':(9,'glass'),
 'Sector 54 Gurgaon Metro Rail Depot':(2,'shed'),'City Bus Depot Sector 52/53':(2,'shed'),'The Summit':(18,'white'),'East West Apartments':(10,'white'),
 'Krishna Apartments':(10,'beige'),'Saraswati Kunj':(8,'beige'),'Alaknanda Cooperative Group Housing Society':(10,'beige'),'Rail Vihar':(8,'beige'),
 'Anand Apartments':(8,'beige'),'The Belaire Apartments':(27,'white')}
lands=[l for l in F['land'] if l['t'].get('name')]
B=[];labels={}
for b in F['b']:
    p=b['p']; cx,cz=cen(p)
    if abs(cx)>330 or cz<280 or cz>2330 or abs(cx)<26: continue
    if any(math.hypot(cx-a,cz-c)<12 for a,c in oldC): continue
    A=area(p); t=b['t']; name=None
    for l in lands:
        if inpoly(cx,cz,l['p']): name=l['t']['name']; break
    lv=t.get('building:levels')
    if name in NAMED: f,st=NAMED[name]
    elif name and 'construction' in (l['t'].get('landuse') or ''): continue
    elif lv and lv.replace('.','').isdigit(): f,st=int(float(lv)),'beige'
    elif A<180: f,st=3,('villa' if (cx>90 and 380<cz<700) else 'house')
    elif A<450: f,st=(3,'villa') if (cx>90 and 380<cz<700) else (4,'house')
    elif A<900: f,st=(14,'white') if t.get('building')=='apartments' else (6,'beige')
    elif A<2500: f,st=(16,'white') if t.get('building') in ('apartments','residential') or (cx>40 and cz<700) else (8,'glass')
    else: f,st=(20,'white') if t.get('building')=='apartments' else (8,'glass')
    if name in NAMED and name not in labels: labels[name]=[round(cx),round(cz),f]
    B.append({'p':p,'f':f,'s':st})
# side roads that meet the corridor (exclude the parallel service roads)
ROADS=[];GAPS=[]
for r in F['roads']:
    t=r['t'];h=t.get('highway')
    if h not in ('residential','tertiary','secondary','secondary_link','tertiary_link','unclassified','living_street'): continue
    if t.get('name','').startswith('Golf Course Road') or t.get('name') in ('Genpact Circle','Paras Hospital Road','AIT Chowk'): continue
    p=[q for q in r['p'] if 280<q[1]<2300]
    if len(p)<2: continue
    xs=[q[0] for q in p]
    if max(abs(x) for x in xs)<48: continue
    if min(abs(x) for x in xs)>48: continue
    p=[q for q in p if abs(q[0])<330]
    if len(p)<2: continue
    w=6 if h=='residential' else 8
    ROADS.append({'p':p,'w':w})
    for i in range(len(r['p'])-1):
        a,b=r['p'][i],r['p'][i+1]
        for xl,side in ((-26,'w'),(40,'e')):
            if (a[0]-xl)*(b[0]-xl)<=0 and a[0]!=b[0]:
                z=a[1]+(b[1]-a[1])*(xl-a[0])/(b[0]-a[0])
                if 280<z<2300: GAPS.append([side,round(z-w/2-2,1),round(z+w/2+2,1)])
# satellite trees for the extension
im=np.asarray(Image.open('sat_south.png')).astype(float);res=0.25;X0,Z0=-330,240
R_,G_,B_=im[...,0],im[...,1],im[...,2];mean=(R_+G_+B_)/3
veg=((G_-np.maximum(R_,B_))>7)&(mean>40)&(mean<125)
c=8;H,W=veg.shape;cells=veg[:H//c*c,:W//c*c].reshape(H//c,c,W//c,c).mean(axis=(1,3))
polys=[b['p'] for b in F['b']]
def nearroad(x,z):
    for rd in ROADS:
        p=rd['p']
        for i in range(len(p)-1):
            a,b=p[i],p[i+1];dx,dz=b[0]-a[0],b[1]-a[1];L2=dx*dx+dz*dz or 1;s=max(0,min(1,((x-a[0])*dx+(z-a[1])*dz)/L2))
            if math.hypot(x-a[0]-dx*s,z-a[1]-dz*s)<rd['w']/2+2: return True
    return False
cand=[]
for i in range(cells.shape[0]):
    for j in range(cells.shape[1]):
        if cells[i,j]>0.5:
            x=X0+(j+.5)*2;z=Z0+(i+.5)*2
            if z<272 or z>2300 or -29<x<40: continue
            cand.append((cells[i,j],x,z))
# coarse spatial index for building test
from collections import defaultdict
idx=defaultdict(list)
for k,p in enumerate(polys):
    xs=[a for a,_ in p];zs=[c for _,c in p]
    for gx in range(int(min(xs)//20),int(max(xs)//20)+1):
        for gz in range(int(min(zs)//20),int(max(zs)//20)+1): idx[(gx,gz)].append(k)
random.seed(9);cand.sort(key=lambda t:-t[0]-random.random()*0.2)
T=[];grid={}
for s,x,z in cand:
    if any(inpoly(x,z,polys[k]) for k in idx[(int(x//20),int(z//20))]): continue
    k=(int(x//6),int(z//6));ok=True
    for dx in (-1,0,1):
        for dz in (-1,0,1):
            for a,b,_ in grid.get((k[0]+dx,k[1]+dz),[]):
                if (x-a)**2+(z-b)**2<5.4**2: ok=False
    if not ok or nearroad(x,z): continue
    t=(round(x,1),round(z,1),round(0.85+s*0.5,2));T.append(t);grid.setdefault(k,[]).append(t)
json.dump({'b':B,'roads':ROADS,'gaps':GAPS,'trees':T,'labels':labels},open('ext.json','w'),separators=(',',':'))
print(len(B),'buildings',len(ROADS),'side roads',len(GAPS),'gaps',len(T),'trees');print(labels)
