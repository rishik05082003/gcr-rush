import json,math
lat0,lon0=28.45128,77.09869   # patch centre (Street View pano)
R=6378137.0;kx=math.pi/180*R*math.cos(math.radians(lat0));ky=math.pi/180*R
u=(-75,-253);L=math.hypot(*u);u=(u[0]/L,u[1]/L);v=(-u[1],u[0])
if v[0]<0:v=(-v[0],-v[1])
def C(q):
    e=(q['lon']-lon0)*kx; s=-(q['lat']-lat0)*ky
    return (e*v[0]+s*v[1], -(e*u[0]+s*u[1]))
d=json.load(open('patch.json'))['elements']
out={'b':[],'land':[],'rail':[],'road':[]}
for e in d:
    t=e.get('tags',{})
    geoms=[]
    if e['type']=='way' and e.get('geometry'): geoms=[e['geometry']]
    elif e['type']=='relation': geoms=[m['geometry'] for m in e.get('members',[]) if m.get('role')=='outer' and m.get('geometry')]
    for g in geoms:
        p=[C(q) for q in g]
        xs=[a for a,b in p]; zs=[b for a,b in p]
        if max(zs)<-320 or min(zs)>320 or max(xs)<-260 or min(xs)>260: continue
        rec={'p':[[round(a,1),round(b,1)] for a,b in p],'t':{k:v for k,v in t.items() if not k.startswith(('addr','source','ref'))}}
        if 'building' in t or 'building:part' in t: out['b'].append(rec)
        elif 'railway' in t: out['rail'].append(rec)
        elif 'highway' in t: out['road'].append(rec)
        elif any(k in t for k in ('landuse','leisure','amenity','barrier')): out['land'].append(rec)
json.dump(out,open('patch_frame.json','w'))
def area(p): return abs(sum(p[i][0]*p[(i+1)%len(p)][1]-p[(i+1)%len(p)][0]*p[i][1] for i in range(len(p))))/2
print('BUILDINGS (x across, z along; patch is z in [-50,50]):')
for b in sorted(out['b'],key=lambda b:min(q[1] for q in b['p'])):
    p=b['p'];cx=sum(q[0] for q in p)/len(p);cz=sum(q[1] for q in p)/len(p)
    print(f"  c=({cx:6.0f},{cz:6.0f}) area={area(p):7.0f} x[{min(q[0] for q in p):.0f},{max(q[0] for q in p):.0f}] z[{min(q[1] for q in p):.0f},{max(q[1] for q in p):.0f}]",b['t'])
print('LAND:')
for b in out['land']:
    p=b['p'];print(f"  x[{min(q[0] for q in p):.0f},{max(q[0] for q in p):.0f}] z[{min(q[1] for q in p):.0f},{max(q[1] for q in p):.0f}]",b['t'])
print('RAIL near patch:')
for r in out['rail']:
    pts=[q for q in r['p'] if -150<q[1]<150]; print('  ',r['t'].get('name'),pts[:6])
print('ROADS crossing patch:')
for r in out['road']:
    pts=[q for q in r['p'] if -80<q[1]<80]
    if pts and r['t'].get('highway') not in ('footway',): print('  ',r['t'].get('highway'),r['t'].get('name'),r['t'].get('lanes'),r['t'].get('oneway'),[ (round(a),round(b)) for a,b in pts][:5])
