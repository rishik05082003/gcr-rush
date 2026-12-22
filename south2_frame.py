import json,math,glob
import xml.etree.ElementTree as ET
lat0,lon0=28.45128,77.09869
R=6378137.0;kx=math.pi/180*R*math.cos(math.radians(lat0));ky=math.pi/180*R
u=(-75,-253);L=math.hypot(*u);u=(u[0]/L,u[1]/L);v=(-u[1],u[0])
if v[0]<0:v=(-v[0],-v[1])
def C(lat,lon):
    e=(lon-lon0)*kx; s=-(lat-lat0)*ky
    return (round(e*v[0]+s*v[1],1), round(-(e*u[0]+s*u[1]),1))
nodes={};ways={};rels={};named=[]
for f in glob.glob('osm2/*.osm'):
    r=ET.parse(f).getroot()
    for n in r.iter('node'):
        nodes[n.get('id')]=(float(n.get('lat')),float(n.get('lon')))
        t={x.get('k'):x.get('v') for x in n.findall('tag')}
        if t.get('name') or t.get('railway'): named.append({'p':C(*nodes[n.get('id')]),'t':t})
    for w in r.iter('way'):
        ways[w.get('id')]={'n':[x.get('ref') for x in w.findall('nd')],'t':{x.get('k'):x.get('v') for x in w.findall('tag')}}
    for rl in r.iter('relation'):
        rels[rl.get('id')]={'m':[(m.get('type'),m.get('ref'),m.get('role')) for m in rl.findall('member')],'t':{x.get('k'):x.get('v') for x in rl.findall('tag')}}
def geom(w): return [C(*nodes[i]) for i in w['n'] if i in nodes]
out={'b':[],'land':[],'rail':[],'roads':[],'named':[]}
seen=set()
for wid,w in ways.items():
    t=w['t'];p=geom(w)
    if len(p)<2: continue
    rec={'p':p,'t':{k:v for k,v in t.items() if not k.startswith(('addr','source','ref:'))},'id':wid}
    if 'building' in t or 'building:part' in t: out['b'].append(rec)
    elif 'railway' in t: out['rail'].append(rec)
    elif 'highway' in t: out['roads'].append(rec)
    elif any(k in t for k in ('landuse','leisure','amenity','barrier','natural')): out['land'].append(rec)
for rid,rl in rels.items():
    t=rl['t']
    if not any(k in t for k in ('building','landuse','leisure','amenity','boundary','place')): continue
    for typ,ref,role in rl['m']:
        if typ=='way' and role=='outer' and ref in ways:
            p=geom(ways[ref])
            if len(p)>2:
                rec={'p':p,'t':{k:v for k,v in t.items() if not k.startswith(('addr','source'))},'id':'r'+rid}
                (out['b'] if 'building' in t else out['land']).append(rec)
out['named']=named
json.dump(out,open('south2_frame.json','w'),separators=(',',':'))
print({k:len(v) for k,v in out.items()})
# Golf Course Road centreline(s)
for r in out['roads']:
    n=r['t'].get('name','');h=r['t'].get('highway')
    if ('Golf Course' in n) or h in ('primary','trunk','secondary') :
        zs=[q[1] for q in r['p']]
        if max(zs)>2100:
            print(h,n,r['t'].get('lanes'),r['t'].get('oneway'),r['t'].get('layer'),r['t'].get('tunnel'),r['t'].get('bridge'),[(round(a),round(b)) for a,b in r['p']][::max(1,len(r['p'])//8)])
print('RAIL:')
for r in out['rail']:
    print(r['t'].get('railway'),r['t'].get('name'),[(round(a),round(b)) for a,b in r['p']][::max(1,len(r['p'])//6)])
