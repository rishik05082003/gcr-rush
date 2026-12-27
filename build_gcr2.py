import json,os
d=json.load(open('patch_frame.json'))
foot=[]
for b in d['b']:
    p=b['p']; cx=sum(q[0] for q in p)/len(p); cz=sum(q[1] for q in p)/len(p)
    if cx>80 and -100<cz<200 and b['t'].get('building')=='apartments' and len(p)==12: continue   # Camellias modelled separately
    if abs(cz)>460: continue
    foot.append({'p':p,'levels':b['t'].get('building:levels'),'name':b['t'].get('name','')})
trees=json.load(open('trees.json'))
t=open('gcr2_template.html').read()
blocks=''.join(open(f).read()+'\n' for f in ['route_block.js','grandarch_block.js'] if os.path.exists(f))
t=t.replace('/*__ROUTE_BLOCK__*/',blocks)
t=t.replace('/*__RENDER_FX__*/',open('render_fx.js').read() if os.path.exists('render_fx.js') else '')
GP=['game_models.js','game_core.js','game_ui.js']
t=t.replace('/*__GAME__*/','const GAME=(()=>{\n'+''.join(open(f).read()+'\n' for f in GP)+'})();' if all(os.path.exists(f) for f in GP) else 'const GAME={frame(){return false}};')
t=t.replace('/*__GANORTH__*/',open('ganorth_data.js').read())
t=t.replace('/*__GHATA__*/',open('ghata_data.js').read())
t=t.replace('__FOOTPRINTS__',json.dumps(foot,separators=(',',':'))).replace('__TREES__',json.dumps(trees,separators=(',',':'))).replace('__SITE__',open('site.json').read()).replace('__EXT__',open('ext.json').read()).replace('__ROUTE__',open('route.json').read())
open('golfcourse.html','w').write(t); print(len(foot),'footprints',len(trees),'trees',os.path.getsize('golfcourse.html'),'bytes')
