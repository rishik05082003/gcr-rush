// =====================================================================================================
// GAME LAYER (2/3) - NPC traffic, upgraded crash physics + particles, Race 1/2, checkpoints, camera
// =====================================================================================================
const ST={mode:'boot',cam:'chase',paused:false,ready:false,t:0,hitstop:0,lastDrive:'drive',nearCd:0,flashV:0};
// ground with the Genpact Chowk underpass: the roundabout deck covers the tunnel at y = 0
function groundFor(x,z,y){const g=groundAt(x,z);if(g<-0.3&&y>-3&&z>TUN[0]&&z<TUN[1]&&x>NB_CUT[0]-1&&x<SB_CUT[1]+1)return 0;return g}
const _res={x:0,z:0,n:0};

// ---------------------------------------------------------------- carriageways
const CW=[];
function ringPl(cx,cz,r){const L=GTAU*r;return {L,ring:1,at(s){const a=s/r,c=Math.cos(a),sn=Math.sin(a);return {x:cx+r*c,z:cz+r*sn,dx:-sn,dz:c,nx:-c,nz:-sn}},
  proj(x,z){const dx=x-cx,dz=z-cz,d=Math.hypot(dx,dz);let a=Math.atan2(dz,dx);if(a<0)a+=GTAU;return {d:Math.abs(d-r),s:a*r,t:r-d}}}}
function mkCW(pl,lanes,dir,tmin,tmax,vb,opt={}){const c={pl,lanes:lanes.slice().sort((a,b)=>a-b),dir,tmin,tmax,vb,cars:[],wait:[],obs:[],ring:!!opt.ring,cut:!!opt.cut,s0:opt.s0||0,s1:opt.s1===undefined?pl.L:opt.s1,L:pl.L,name:opt.name||''};
  let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;const st=Math.max(4,(c.s1-c.s0)/80);for(let s=c.s0;s<=c.s1+0.01;s+=st){const q=pl.at(s);x0=Math.min(x0,q.x);x1=Math.max(x1,q.x);z0=Math.min(z0,q.z);z1=Math.max(z1,q.z)}
  const m=Math.max(Math.abs(tmin),Math.abs(tmax))+14;c.bb=[x0-m,x1+m,z0-m,z1+m];CW.push(c);return c}
let P1=null;
function setupCW(){P1=pline([[0,ZMIN],[0,ZMAX]]);const T=x=>-x,j0=JZ[0]-ZMIN,j1=JZ[1]-ZMIN;
  mkCW(P1,[T(lc(X.nb,2,0)),T(lc(X.nb,2,1))],-1,T(X.nb[1]),T(X.nb[0]),17,{cut:1,name:'nb'});
  mkCW(P1,[T(lc(X.sb,2,0)),T(lc(X.sb,2,1))],1,T(X.sb[1]),T(X.sb[0]),17,{cut:1,name:'sb'});
  for(const [a,b] of [[0,j0],[j1,P1.L]]){mkCW(P1,[T(lc(X.wSvc,3,1)),T(lc(X.wSvc,3,2))],-1,T(X.wSvc[1]),T(X.wSvc[0])-3.5,9,{s0:a,s1:b,name:'wsvc'});
    mkCW(P1,[T(lc(X.eSvc,2,0)),T(lc(X.eSvc,2,1))],1,T(X.eSvc[1]),T(X.eSvc[0]),9,{s0:a,s1:b,name:'esvc'})}
  mkCW(ringPl(RC[0],RC[1],33),[-2.6,2.6],1,-5.6,5.6,10,{ring:1,name:'ring1'});
  mkCW(ringPl(ROUTE.ring[0],ROUTE.ring[1],32),[-2.6,2.6],1,-5.6,5.6,10,{ring:1,name:'ring2'});
  for(const k in ROUTE.segs){const sg=ROUTE.segs[k],pl=SEGP[k],pr=PROF[sg.prof];if(!pl||!pr)continue;for(const [t0,t1,ty] of pr.bands){if(ty!=='cw')continue;const n=pr.lanes,w=(t1-t0)/n,dir=(t0+t1)/2<0?1:-1;
    mkCW(pl,Array.from({length:n},(_,i)=>t0+w*(i+.5)),dir,t0,t1,15.5,{name:k})}}}

// ---------------------------------------------------------------- NPC cars
const CARS=[],FREE=[];
function pickT(park){const W=park?[.2,.18,.18,.02,.24,.18,0]:NPCT.map(t=>t.w);let s=0;for(const w of W)s+=w;let r=GR()*s;for(let i=0;i<W.length;i++){r-=W[i];if(r<=0)return NPCT[i]}return NPCT[0]}
const _col=new THREE.Color();
function newCar(T,state){_col.setHex(T.pal[(GR()*T.pal.length)|0]);const c={T,cr:_col.r,cg:_col.g,cb:_col.b,state,x:0,y:0,z:0,h:0,p:0,r:0,vx:0,vy:0,vz:0,yr:0,pv:0,rv:0,v:0,vt:0,s:0,t:0,tt:0,lane:0,tm:GR()*6,lc:0,sw:0,swA:0,yl:0,cw:null,over:0,hit:0,wt:0,air:0,nm:0};CARS.push(c);return c}
function populate(){for(const cw of CW){const gapAvg=cw.ring?30:(cw.vb<10?85:44);
  for(let li=0;li<cw.lanes.length;li++){let s=cw.s0+14+GR()*gapAvg;while(s<cw.s1-14){const T=pickT(false),c=newCar(T,0);c.cw=cw;c.lane=li;c.t=c.tt=cw.lanes[li];c.s=s;c.vt=c.v=cw.vb*T.vm*(0.8+0.4*GR());cw.cars.push(c);lanePos(c,0);s+=gapAvg*(0.55+0.9*GR())}}}}
function lanePos(c,dt){const cw=c.cw;let s=c.s,ex=0;if(!cw.ring){if(s>cw.s1){ex=s-cw.s1;s=cw.s1}else if(s<cw.s0){ex=cw.s0-s;s=cw.s0}}
  const q=cw.pl.at(s),dir=cw.dir;let t=c.t,lv=0;if(c.sw>0){const ph=(1.6-c.sw)/1.6*PI;t+=c.swA*Math.sin(ph);lv=c.swA*Math.cos(ph)*PI/1.6}
  const d=c.tt-c.t;if(Math.abs(d)>0.05)lv+=Math.sign(d)*1.7;
  c.x=q.x+q.nx*t+q.dx*dir*ex;c.z=q.z+q.nz*t+q.dz*dir*ex;const v=Math.max(c.v,2),vx=q.dx*dir*v+q.nx*lv,vz=q.dz*dir*v+q.nz*lv;c.h=Math.atan2(-vx,-vz);
  c.r=0;c.pv=0;c.rv=0;c.vy=0;
  if(cw.cut&&c.z>RAMP[0]-2&&c.z<RAMP[1]+2){c.y=groundAt(c.x,c.z);const sl=(groundAt(c.x,c.z+1)-groundAt(c.x,c.z-1))/2;c.p=Math.atan(sl*q.dz*dir)}else{c.y=0;c.p=0}}
function tryLane(cw,c,A,i,force){const opts=force?[c.lane+force]:(GR()<0.5?[c.lane-1,c.lane+1]:[c.lane+1,c.lane-1]),n=A.length;
  for(const nl of opts){if(nl<0||nl>=cw.lanes.length)continue;const t=cw.lanes[nl];let ok=true;
    for(let k=-7;k<=7&&ok;k++){if(!k)continue;let j=i+k;if(j<0||j>=n){if(!cw.ring)continue;j=((j%n)+n)%n}const o=A[j];if(!o||o===c)continue;if(Math.abs(o.t-t)>2&&Math.abs(o.tt-t)>2)continue;
      let dp=(o.s-c.s)*cw.dir;if(cw.ring){if(dp>cw.L/2)dp-=cw.L;if(dp<-cw.L/2)dp+=cw.L}if(dp>-15&&dp<17)ok=false}
    for(const ob of cw.obs){if(Math.abs(ob.t-t)<2.2){const dp=(ob.s-c.s)*cw.dir;if(dp>-9&&dp<35)ok=false}}
    if(ok){c.lane=nl;c.tt=t;c.lc=3+GR()*3;return true}}
  return false}
function addObs(x,z,vx,vz,hl){for(const cw of CW){const b=cw.bb;if(x<b[0]||x>b[1]||z<b[2]||z>b[3])continue;const pr=cw.pl.proj(x,z);if(pr.t<cw.tmin-2.5||pr.t>cw.tmax+2.5)continue;if(!cw.ring&&(pr.s<cw.s0-6||pr.s>cw.s1+6))continue;
  const q=cw.pl.at(pr.s);cw.obs.push({s:pr.s,t:pr.t,v:(vx*q.dx+vz*q.dz)*cw.dir,hl})}}
function laneUpdate(cw,dt,cam){const A=cw.cars,n=A.length,dir=cw.dir,L=cw.L;
  for(let i=1;i<n;i++){const c=A[i],p=c.s*dir;let j=i-1;while(j>=0&&A[j].s*dir>p){A[j+1]=A[j];j--}A[j+1]=c}
  let gone=0;
  for(let i=0;i<n;i++){const c=A[i],p=c.s*dir;let gap=1e9,lv=0;
    for(let k=1;k<=Math.min(8,n-1);k++){let j=i+k,wrap=0;if(j>=n){if(!cw.ring)break;j-=n;wrap=L}const o=A[j];if(Math.abs(o.t-c.t)<1.9){gap=o.s*dir+wrap-p-(o.T.L+c.T.L)/2;lv=o.v;break}}
    for(const ob of cw.obs){if(Math.abs(ob.t-c.t)>2.2)continue;let d=(ob.s-c.s)*dir;if(cw.ring&&d<-L/2)d+=L;if(d>0&&d<80){const g=d-c.T.L/2-ob.hl;if(g<gap){gap=g;lv=Math.max(0,ob.v)}}}
    c.tm-=dt;if(c.lc>0)c.lc-=dt;if(c.nm>0)c.nm-=dt;
    const want=c.yl>0?c.vt*0.6:c.vt,safe=5+c.v*0.85;
    if(gap<safe*1.9&&lv<want-1.2&&c.lc<=0&&c.yl<=0&&tryLane(cw,c,A,i))gap=Math.max(gap,safe);
    if(c.tm<0){c.tm=2.5+GR()*6;const r=GR();if(r<0.34)c.vt=cw.vb*c.T.vm*(0.78+0.45*GR());else if(r<0.6&&c.yl<=0&&c.lc<=0)tryLane(cw,c,A,i,GR()<0.5?-1:1);else if(r<0.78&&c.yl<=0){c.sw=1.6;c.swA=(GR()<0.5?-1:1)*(0.3+0.4*GR())}}
    let tgt=want;if(gap<1e8)tgt=Math.min(tgt,lv+(gap-safe)*0.6);tgt=Math.max(0,tgt);
    const acc=tgt>c.v?2.8:(gap<2.5?16:7);c.v+=clamp(tgt-c.v,-acc*dt,acc*dt);
    c.t+=clamp(c.tt-c.t,-1.7*dt,1.7*dt);if(c.sw>0)c.sw-=dt;
    if(c.yl>0){c.yl-=dt;if(c.yl<=0){let bi=0;for(let li=1;li<cw.lanes.length;li++)if(Math.abs(cw.lanes[li]-c.t)<Math.abs(cw.lanes[bi]-c.t))bi=li;c.lane=bi;c.tt=cw.lanes[bi]}}
    c.s+=c.v*dir*dt;
    if(cw.ring){if(c.s>=L)c.s-=L;else if(c.s<0)c.s+=L}
    else{const ex=dir>0?c.s-cw.s1:cw.s0-c.s;if(ex>0){const dc=Math.hypot(c.x-cam.x,c.z-cam.z);if(ex>55||(ex>6&&dc>75)){c.state=3;c.wt=0.4+GR()*2;cw.wait.push(c);gone++}}}
    lanePos(c,dt)}
  if(gone)cw.cars=A.filter(c=>c.state===0);
  for(let i=cw.wait.length-1;i>=0;i--){const c=cw.wait[i];c.wt-=dt;if(c.wt>0)continue;const s=dir>0?cw.s0+8:cw.s1-8,q=cw.pl.at(s);
    if(Math.hypot(q.x-cam.x,q.z-cam.z)<110){c.wt=0.6;continue}const li=(GR()*cw.lanes.length)|0,t=cw.lanes[li];
    if(cw.cars.some(o=>Math.abs(o.t-t)<2&&Math.abs(o.s-s)<16)){c.wt=0.5;continue}
    c.state=0;c.s=s;c.lane=li;c.t=c.tt=t;c.v=c.vt;c.yl=0;c.sw=0;c.p=0;c.r=0;cw.cars.push(c);cw.wait.splice(i,1);lanePos(c,0)}}
function respawnLane(c,px,pz){const cw=c.cw;let s=0;for(let k=0;k<8;k++){s=cw.s0+14+GR()*Math.max(1,cw.s1-cw.s0-28);const q=cw.pl.at(s);if(Math.hypot(q.x-px,q.z-pz)>160)break}
  const li=(GR()*cw.lanes.length)|0;c.state=0;c.s=s;c.lane=li;c.t=c.tt=cw.lanes[li];c.v=c.vt;c.yr=0;c.yl=0;c.sw=0;c.p=0;c.r=0;c.vy=0;c.pv=0;c.rv=0;c.air=0;cw.cars.push(c);lanePos(c,0)}
function makeFree(c){if(c.state===1||c.state===2)return;if(c.state===0){const A=c.cw.cars,i=A.indexOf(c);if(i>=0)A.splice(i,1)}
  c.state=1;c.hit=0;c.vx=-Math.sin(c.h)*c.v;c.vz=-Math.cos(c.h)*c.v;c.vy=0;c.yr=0;c.pv=0;c.rv=0;c.r=0;c.air=0;FREE.push(c)}
function freeUpdate(dt,px,pz){for(let i=FREE.length-1;i>=0;i--){const c=FREE[i];c.hit+=dt;
  const sp=Math.hypot(c.vx,c.vz);
  const onG=c.y<=groundFor(c.x,c.z,c.y)+0.06;
  if(sp>0){const drag=onG?(Math.abs(c.r)>0.45?10.5:6.2):0.35;const d=Math.max(0,sp-drag*dt)/sp;c.vx*=d;c.vz*=d}
  c.yr*=Math.exp(-(onG?2.1:0.45)*dt);c.h+=c.yr*dt;
  const gx=groundFor(c.x,c.z,c.y);
  if(c.y>gx+0.02||c.vy>0){c.vy-=18*dt;c.y+=c.vy*dt;c.air+=dt;
    if(c.y<=gx){const imp=-c.vy;c.y=gx;if(imp>3.2){c.vy=imp*0.28;c.pv+=(Math.random()-0.5)*imp*0.35;c.rv+=(Math.random()-0.5)*imp*0.45;spawnDust(c.x,gx+0.15,c.z,Math.min(8,Math.ceil(imp)),0.9)}else c.vy=0;c.air=0}}
  else{c.y=gx;c.vy=0}
  c.pv+=(-c.p*18-c.pv*4.5)*dt;c.p+=c.pv*dt;
  c.rv+=(-c.r*14-c.rv*3.8)*dt;c.r+=c.rv*dt;
  c.p=clamp(c.p,-0.95,0.95);c.r=clamp(c.r,-1.35,1.35);
  if(onG&&(sp>7&&Math.abs(c.yr)>2.2||Math.abs(c.r)>0.65&&sp>4)&&Math.random()<0.45)spawnSparks(c.x,c.y+0.35,c.z,c.vx*-0.2,2.2,c.vz*-0.2,2);
  const nx=c.x+c.vx*dt,nz=c.z+c.vz*dt,g=groundFor(nx,nz,c.y);
  if(g>c.y+0.65){c.vx*=-0.35;c.vz*=-0.35;c.pv-=2.2;spawnSparks(nx,c.y+0.5,nz,-c.vx*0.3,3,-c.vz*0.3,4)}
  else{c.x=nx;c.z=nz;if(c.y<g)c.y=g}
  if(COLL.hit(c.x,c.z,c.T.W*0.5,c.y+0.3,c.y+1.3,_res)){c.x+=_res.x;c.z+=_res.z;const l=Math.hypot(_res.x,_res.z)||1,ux=_res.x/l,uz=_res.z/l,vn=c.vx*ux+c.vz*uz;
    if(vn<0){c.vx-=1.22*vn*ux;c.vz-=1.22*vn*uz;c.yr+=(GR()-0.5)*vn*0.45;c.pv+=vn*0.18;c.rv+=(GR()-0.5)*Math.abs(vn)*0.28;if(Math.abs(vn)>4)spawnSparks(c.x-ux*0.6,c.y+0.55,c.z-uz*0.6,ux*3,2.5,uz*3,Math.min(10,Math.ceil(Math.abs(vn)*0.6)))}}
  if(c.hit>8.5&&Math.hypot(c.x-px,c.z-pz)>85){FREE.splice(i,1);respawnLane(c,px,pz)}}}
function honk(px,pz,fx,fz){let n=0;for(const cw of CW){const b=cw.bb;if(px<b[0]-60||px>b[1]+60||pz<b[2]-60||pz>b[3]+60)continue;let pt=null;
  for(const c of cw.cars){const dx=c.x-px,dz=c.z-pz,d=Math.hypot(dx,dz);if(d<1.5||d>62||dx*fx+dz*fz<0.5*d)continue;if(pt===null)pt=cw.pl.proj(px,pz).t;
    const kerb=cw.dir>0?cw.tmin+1.1:cw.tmax-1.1;c.tt=Math.abs(c.t-pt)<1.3?kerb:(c.t>pt?cw.tmax-1.1:cw.tmin+1.1);c.yl=5;c.lc=5.5;c.sw=0;n++}}return n}

// ---------------------------------------------------------------- particle FX (HDR sparks that bloom, soft dust/smoke, debris)
const PMAX=420,PT=[];let PM=null;const _pm4=new THREE.Matrix4(),_pq=new THREE.Quaternion(),_pe=new THREE.Euler(),_pv=new THREE.Vector3(),_ps=new THREE.Vector3(),_pc=new THREE.Color();
function setupParticles(){const g=new THREE.IcosahedronGeometry(0.5,0);
  const m=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0.78,depthWrite:false});
  PM=new THREE.InstancedMesh(g,m,PMAX);PM.frustumCulled=false;PM.count=0;PM.renderOrder=4;
  PM.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(PMAX*3).fill(1),3);
  PM.instanceMatrix.setUsage(THREE.DynamicDrawUsage);PM.instanceColor.setUsage(THREE.DynamicDrawUsage);
  PM.userData.dynamic=true;scene.add(PM)}
function pushPt(x,y,z,vx,vy,vz,life,s0,s1,grav,col,hdr=1){if(PT.length>=PMAX)PT.shift();PT.push({x,y,z,vx,vy,vz,t:0,life,s0,s1,grav,col,hdr})}
function spawnSparks(x,y,z,bx,by,bz,n){for(let i=0;i<n;i++){const a=Math.random()*GTAU,s=2.5+Math.random()*7.5;
  pushPt(x+(Math.random()-0.5)*0.35,y+(Math.random()-0.5)*0.22,z+(Math.random()-0.5)*0.35,
    bx+Math.cos(a)*s,by+1.5+Math.random()*5.5,bz+Math.sin(a)*s,0.20+Math.random()*0.26,0.08,0.02,16,Math.random()<0.45?0xffe896:0xff7b1c,4.5)}}
function spawnDust(x,y,z,n,sc=1,col=0x9c9689){for(let i=0;i<n;i++){const a=Math.random()*GTAU,s=0.5+Math.random()*2.4;
  pushPt(x+(Math.random()-0.5)*0.6,y,z+(Math.random()-0.5)*0.6,
    Math.cos(a)*s,0.5+Math.random()*1.6,Math.sin(a)*s,0.38+Math.random()*0.42,0.18*sc,0.52*sc,-0.7,col,0.72)}}
function spawnDebris(x,y,z,bx,by,bz,n,tint){for(let i=0;i<n;i++){const a=Math.random()*GTAU,s=2+Math.random()*6.5;
  pushPt(x,y,z,bx+Math.cos(a)*s,by+2.5+Math.random()*4.5,bz+Math.sin(a)*s,0.60+Math.random()*0.45,0.14,0.08,18,tint||0x22262e,0.95)}}
function updateParticles(dt){if(!PM)return;for(let i=PT.length-1;i>=0;i--){const p=PT[i];p.t+=dt;if(p.t>=p.life){PT.splice(i,1);continue}
    p.vy-=p.grav*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.grav>0&&p.y<0.04){p.y=0.04;p.vy*=-0.35;p.vx*=0.65;p.vz*=0.65}}
  for(let i=0;i<PT.length;i++){const p=PT[i],f=p.t/p.life,sc=lerp(p.s0,p.s1,f);
    _pv.set(p.x,p.y,p.z);_pe.set(p.t*6,p.t*8,0);_pq.setFromEuler(_pe);
    const sx=p.grav===16?sc*0.42:sc,sz=p.grav===16?sc*3.2:sc;_ps.set(sx,sc,sz);
    if(p.grav===16){_pq.setFromEuler(_pe.set(0,Math.atan2(p.vx,p.vz),0))}
    _pm4.compose(_pv,_pq,_ps);PM.setMatrixAt(i,_pm4);_pc.setHex(p.col).multiplyScalar((p.hdr||1)*(1-f*0.65));PM.setColorAt(i,_pc)}
  PM.count=PT.length;PM.instanceMatrix.needsUpdate=true;PM.instanceColor.needsUpdate=true}

// ---------------------------------------------------------------- instanced NPC rendering (supports full yaw/pitch/roll!)
const VIS2=520*520;let AOI=null,SHI=null;
function buildNPCMeshes(){for(const T of NPCT){const o=carModel(T);T.cap=T.auto?140:260;T.meshes=[];const mat=new THREE.InstancedBufferAttribute(new Float32Array(T.cap*16),16);mat.setUsage(THREE.DynamicDrawUsage);
  let top=0;for(const k of NKEYS){if(!o[k].length)continue;const g=mergeG(o[k]);g.computeBoundingBox();top=Math.max(top,g.boundingBox.max.y);
    const im=new THREE.InstancedMesh(g,NM[k],T.cap);im.instanceMatrix=mat;im.frustumCulled=false;im.castShadow=false;im.receiveShadow=(k==='paint'||k==='dark');im.count=0;im.userData.dynamic=true;
    if(k==='paint'){im.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(T.cap*3).fill(1),3);im.instanceColor.setUsage(THREE.DynamicDrawUsage);T.colA=im.instanceColor}
    scene.add(im);T.meshes.push(im)}
  T.H=T.auto?1.86:top;T.mat=mat;T.n=0}
  AOI=new THREE.InstancedMesh(AO_G,AO_M,2000);AOI.frustumCulled=false;AOI.renderOrder=1;AOI.count=0;AOI.instanceMatrix.setUsage(THREE.DynamicDrawUsage);scene.add(AOI);
  const SHG=mergeG([gbx(1,0.42,1,0,0.42,0),gbx(0.84,0.40,0.52,0,0.82,0.06)]);SHI=new THREE.InstancedMesh(SHG,new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false}),260);
  SHI.castShadow=true;SHI.frustumCulled=false;SHI.count=0;SHI.instanceMatrix.setUsage(THREE.DynamicDrawUsage);scene.add(SHI)}
const _ce=new THREE.Euler(0,0,0,'YXZ'),_cq=new THREE.Quaternion(),_cm=new THREE.Matrix4(),_cv=new THREE.Vector3(),_cs=new THREE.Vector3(1,1,1);
function renderCars(){const cx=camera.position.x,cz=camera.position.z,fx=-Math.sin(camera.rotation.y),fz=-Math.cos(camera.rotation.y),AE=AOI.instanceMatrix.array,SE=SHI.instanceMatrix.array;
  for(const T of NPCT)T.n=0;let na=0,ns=0;
  for(const c of CARS){if(c.state===3)continue;const dx=c.x-cx,dz=c.z-cz,d2=dx*dx+dz*dz;if(d2>VIS2)continue;if(d2>1600&&dx*fx+dz*fz<-25)continue;
    const T=c.T;if(T.n>=T.cap)continue;const i=T.n++,e=T.mat.array,o=i*16,sh=Math.sin(c.h),ch=Math.cos(c.h);
    if(c.r&&Math.abs(c.r)>0.005){_ce.set(c.p||0,c.h,c.r,'YXZ');_cq.setFromEuler(_ce);_cv.set(c.x,c.y+Math.abs(Math.sin(c.r))*0.55,c.z);_cm.compose(_cv,_cq,_cs);_cm.toArray(e,o)}
    else{const sp=Math.sin(c.p),cp=Math.cos(c.p);e[o]=ch;e[o+1]=0;e[o+2]=-sh;e[o+3]=0;e[o+4]=sh*sp;e[o+5]=cp;e[o+6]=ch*sp;e[o+7]=0;e[o+8]=sh*cp;e[o+9]=-sp;e[o+10]=ch*cp;e[o+11]=0;e[o+12]=c.x;e[o+13]=c.y;e[o+14]=c.z;e[o+15]=1}
    const ca=T.colA.array;ca[i*3]=c.cr;ca[i*3+1]=c.cg;ca[i*3+2]=c.cb;
    if(na<2000){const a=na++*16,w=T.W+0.55,l=T.L+0.8;AE[a]=ch*w;AE[a+1]=0;AE[a+2]=-sh*w;AE[a+3]=0;AE[a+4]=0;AE[a+5]=1;AE[a+6]=0;AE[a+7]=0;AE[a+8]=sh*l;AE[a+9]=0;AE[a+10]=ch*l;AE[a+11]=0;AE[a+12]=c.x;AE[a+13]=groundFor(c.x,c.z,c.y)+0.035;AE[a+14]=c.z;AE[a+15]=1}
    if(d2<6400&&ns<260){const a=ns++*16,w=T.W*0.96,l=T.L*0.97,hh=T.H;SE[a]=ch*w;SE[a+1]=0;SE[a+2]=-sh*w;SE[a+3]=0;SE[a+4]=0;SE[a+5]=hh;SE[a+6]=0;SE[a+7]=0;SE[a+8]=sh*l;SE[a+9]=0;SE[a+10]=ch*l;SE[a+11]=0;SE[a+12]=c.x;SE[a+13]=c.y;SE[a+14]=c.z;SE[a+15]=1}}
  for(const T of NPCT){for(const im of T.meshes)im.count=T.n;T.mat.needsUpdate=true;T.colA.needsUpdate=true}
  AOI.count=na;AOI.instanceMatrix.needsUpdate=true;SHI.count=ns;SHI.instanceMatrix.needsUpdate=true}
function setupParked(){const wp=new THREE.Vector3(),wq=new THREE.Quaternion(),fw=new THREE.Vector3();let n=0;
  const put2=(x,z,h)=>{const T=pickT(true),c=newCar(T,2);c.x=x;c.z=z;c.h=h;c.y=groundAt(x,z)>-0.3?0:groundAt(x,z);COLL.obb(x,z,h,T.W,T.L,c.y,c.y+T.H-0.1);n++};
  for(const g of (typeof PARK_LIST!=='undefined'?PARK_LIST:[])){g.updateWorldMatrix(true,false);g.getWorldPosition(wp);g.getWorldQuaternion(wq);fw.set(0,0,-1).applyQuaternion(wq);put2(wp.x,wp.z,Math.atan2(-fw.x,-fw.z))}
  for(const p of (window.ROUTE_PARKED||[]))put2(p[0],p[1],p[2]);return n}

// ---------------------------------------------------------------- player: black Thar
const PL={x:20.5,y:0,z:0,h:PI,vx:0,vz:0,vy:0,yr:0,steer:0,ground:true,ghost:0,spinT:0,jcd:0,air:0,aF:0,pitch:0,roll:0,pVel:0,rVel:0,vf:0,vr:0,slip:0,crash:0,hitCd:0,dmg:0,boost:0,flameT:0,prevGear:1};
let THAR=null;
function setupThar(){const b=buildThar(),root=new THREE.Group(),pivot=new THREE.Group();root.rotation.order='YXZ';pivot.position.y=0.62;b.body.position.y=-0.62;pivot.add(b.body);root.add(pivot);
  for(const w of b.wheels)root.add(w.pv);const ao=new THREE.Mesh(AO_G,AO_M);ao.scale.set(2.5,1,4.7);ao.position.y=0.035;ao.renderOrder=1;ao.userData.noMask=true;root.add(ao);root.userData.dynamic=true;scene.add(root);
  THAR={root,pivot,wheels:b.wheels,flames:b.flames,exhaustLight:b.exhaustLight};placePlayer(20.5,0,PI)}
function clearTrafficNear(x,z,dist=42){for(const cw of CW)for(const c of cw.cars){if(Math.hypot(c.x-x,c.z-z)<dist){c.s+=(cw.ring?0:dist+35)*cw.dir;if(!cw.ring&&(c.s>cw.s1-10||c.s<cw.s0+10))c.s=cw.dir>0?cw.s1-11:cw.s0+11;lanePos(c,0)}}
  for(const c of FREE.slice()){if(Math.hypot(c.x-x,c.z-z)<dist){FREE.splice(FREE.indexOf(c),1);respawnLane(c,x,z)}}}
function placePlayer(x,z,h){Object.assign(PL,{x,z,h,y:groundFor(x,z,0),vx:0,vz:0,vy:0,yr:0,steer:0,ground:true,spinT:0,air:0,aF:0,pitch:0,roll:0,pVel:0,rVel:0,dmg:0,boost:0,flameT:0});tharVisual(0)}
const NEAR=[];const _ob={pen:0,nx:0,nz:0,cx:0,cz:0};
function obbHit(ax,az,ah,aw,al,bx,bz,bh,bw,bl,out){const A=[[-Math.sin(ah),-Math.cos(ah)],[Math.cos(ah),-Math.sin(ah)]],B=[[-Math.sin(bh),-Math.cos(bh)],[Math.cos(bh),-Math.sin(bh)]],dx=bx-ax,dz=bz-az;
  let best=1e9,nx=0,nz=0,fromA=true;
  for(let k=0;k<4;k++){const u=k<2?A[k]:B[k-2],ra=al*Math.abs(A[0][0]*u[0]+A[0][1]*u[1])+aw*Math.abs(A[1][0]*u[0]+A[1][1]*u[1]),rb=bl*Math.abs(B[0][0]*u[0]+B[0][1]*u[1])+bw*Math.abs(B[1][0]*u[0]+B[1][1]*u[1]),d=dx*u[0]+dz*u[1],pen=ra+rb-Math.abs(d);
    if(pen<=0)return false;if(pen<best){best=pen;const s=d<0?-1:1;nx=u[0]*s;nz=u[1]*s;fromA=k<2}}
  let bc=null,bv=fromA?1e9:-1e9;const corners=fromA?[[bx,bz,B,bl,bw]]:[[ax,az,A,al,aw]];
  for(const [cx,cz,F,l,w] of corners)for(const sl of [-1,1])for(const sw of [-1,1]){const px=cx+F[0][0]*l*sl+F[1][0]*w*sw,pz=cz+F[0][1]*l*sl+F[1][1]*w*sw,v=px*nx+pz*nz;if(fromA?v<bv:v>bv){bv=v;bc=[px,pz]}}
  out.pen=best;out.nx=nx;out.nz=nz;out.cx=bc[0];out.cz=bc[1];return true}
function impulse(a,b,nx,nz,cx,cz,e){const rax=cx-a.x,raz=cz-a.z,rbx=cx-b.x,rbz=cz-b.z;
  const vax=a.vx+a.w*raz,vaz=a.vz-a.w*rax,vbx=b.vx+b.w*rbz,vbz=b.vz-b.w*rbx,vn=(vbx-vax)*nx+(vbz-vaz)*nz;if(vn>=0)return 0;
  const ca=raz*nx-rax*nz,cb=rbz*nx-rbx*nz,j=-(1+e)*vn/(1/a.m+1/b.m+ca*ca/a.I+cb*cb/b.I);
  a.vx-=j*nx/a.m;a.vz-=j*nz/a.m;a.w-=ca*j/a.I;b.vx+=j*nx/b.m;b.vz+=j*nz/b.m;b.w+=cb*j/b.I;
  const tx=-nz,tz=nx,vt=(vbx-vax)*tx+(vbz-vaz)*tz,jt=clamp(-vt/(1/a.m+1/b.m),-0.35*j,0.35*j);a.vx-=jt*tx/a.m;a.vz-=jt*tz/a.m;b.vx+=jt*tx/b.m;b.vz+=jt*tz/b.m;return j}
const PB={x:0,z:0,vx:0,vz:0,w:0,m:1.95,I:1.95*1.7},NB={x:0,z:0,vx:0,vz:0,w:0,m:1,I:1};
function carBody(c,B){B.x=c.x;B.z=c.z;B.vx=c.state===1?c.vx:-Math.sin(c.h)*c.v;B.vz=c.state===1?c.vz:-Math.cos(c.h)*c.v;B.w=c.state===1?c.yr:0;B.m=c.T.m;B.I=c.T.m*(c.T.L*c.T.L+c.T.W*c.T.W)/12;return B}
function playerStep(dt,inp,fx){const P=PL;let f0=-Math.sin(P.h),f1=-Math.cos(P.h),r0=Math.cos(P.h),r1=-Math.sin(P.h);
  let vf=P.vx*f0+P.vz*f1,vr=P.vx*r0+P.vz*r1;const sp=Math.abs(vf);
  const maxS=0.62/(1+sp/13),tgt=inp.steer*maxS,rate=inp.steer?3.4:5.5;P.steer+=clamp(tgt-P.steer,-rate*dt,rate*dt);
  if(P.spinT>0)P.spinT-=dt;if(P.jcd>0)P.jcd-=dt;if(P.hitCd>0)P.hitCd-=dt;
  let a=0;
  if(P.ground){
    const dmgMul=1-Math.min(0.18,P.dmg*0.035);
    const boosting=!!(inp.boost||(window.__FX&&window.__FX.getTestBoost&&window.__FX.getTestBoost()));
    P.boost=lerp(P.boost,boosting&&inp.gas?1:(window.__FX&&window.__FX.getTestBoost&&window.__FX.getTestBoost()?1:0),1-Math.exp(-10*dt));
    if(P.flameT>0)P.flameT=Math.max(0,P.flameT-dt);
    const topV=boosting?54:46, accBase=boosting?13.6:9.8;
    if(inp.gas){if(vf<-0.5)a=15;else a=accBase*dmgMul*Math.max(0,1-Math.pow(Math.max(0,vf)/topV,1.6))}
    if(inp.brake){if(vf>0.5)a-=16.5;else if(vf>-12)a-=7}
    if(!inp.gas&&!inp.brake)a-=Math.sign(vf)*Math.min(Math.abs(vf)/dt,0.9+0.001*vf*vf);
    if(inp.hb)a-=Math.sign(vf)*Math.min(Math.abs(vf)/dt,3.2);
    a-=0.0008*vf*Math.abs(vf);vf+=a*dt;if(!inp.gas&&!inp.brake&&Math.abs(vf)<0.12)vf=0;
    const grip=inp.hb?1.3:(P.spinT>0?2.1:9.5);vr*=Math.exp(-grip*dt);
    let w=-vf*Math.tan(P.steer)/2.45;const lim=(inp.hb?16:11.5)/Math.max(2,Math.abs(vf));w=clamp(w,-lim,lim);if(inp.hb&&Math.abs(vf)>6)w*=1.4;
    P.yr+=(w-P.yr)*(1-Math.exp(-(P.spinT>0?1.8:10)*dt));
    if(inp.jump&&P.jcd<=0){P.vy=8.6;P.ground=false;P.jcd=0.45;fx.jump=1;P.pVel-=1.6}
  }else{P.yr*=Math.exp(-0.5*dt);P.yr-=inp.steer*1.1*dt}
  P.aF=lerp(P.aF,a,1-Math.exp(-6*dt));
  P.h+=P.yr*dt;f0=-Math.sin(P.h);f1=-Math.cos(P.h);r0=Math.cos(P.h);r1=-Math.sin(P.h);
  if(P.ground){P.vx=f0*vf+r0*vr;P.vz=f1*vf+r1*vr}
  P.vf=vf;P.vr=vr;P.slip=Math.abs(vr);
  const nx=P.x+P.vx*dt,nz=P.z+P.vz*dt;let g=groundFor(nx,nz,P.y);
  if(g>P.y+0.6){const gx=groundFor(nx,P.z,P.y),gz=groundFor(P.x,nz,P.y);
    if(gx<=P.y+0.6){P.x=nx;const iv=Math.abs(P.vz);if(iv>2){fx.hit=Math.max(fx.hit,iv);fx.wall=1;fx.px=P.x;fx.pz=P.z+Math.sign(P.vz)*1.5;fx.nx=0;fx.nz=-Math.sign(P.vz)}P.vz*=-0.28}
    else if(gz<=P.y+0.6){P.z=nz;const iv=Math.abs(P.vx);if(iv>2){fx.hit=Math.max(fx.hit,iv);fx.wall=1;fx.px=P.x+Math.sign(P.vx)*1.5;fx.pz=P.z;fx.nx=-Math.sign(P.vx);fx.nz=0}P.vx*=-0.28}
    else{const iv=Math.hypot(P.vx,P.vz);if(iv>2){fx.hit=Math.max(fx.hit,iv);fx.wall=1;fx.px=P.x;fx.pz=P.z;fx.nx=-P.vx/(iv||1);fx.nz=-P.vz/(iv||1)}P.vx*=-0.28;P.vz*=-0.28}}
  else{P.x=nx;P.z=nz}
  g=groundFor(P.x,P.z,P.y);
  if(P.ground){if(P.y-g>0.45)P.ground=false;else{P.y=g;P.vy=0}}
  if(!P.ground){P.vy-=17*dt;P.y+=P.vy*dt;P.air+=dt;if(P.y<=g){const imp=-P.vy;P.y=g;P.vy=0;P.ground=true;if(imp>3.5){fx.land=Math.max(fx.land,imp);P.pVel+=imp*0.25;P.rVel+=(Math.random()-0.5)*imp*0.18}P.air=0}}
  if(COLL.count()){let bl=0,bx=0,bz=0,bo=0;for(const o of [1.25,0,-1.25]){if(COLL.hit(P.x+f0*o,P.z+f1*o,0.93,P.y+0.25,P.y+1.85,_res)){const l=Math.hypot(_res.x,_res.z);if(l>bl){bl=l;bx=_res.x;bz=_res.z;bo=o}}}
    if(bl>0){P.x+=bx;P.z+=bz;const nx2=bx/bl,nz2=bz/bl,rx=f0*bo-nx2*0.93,rz=f1*bo-nz2*0.93,vcx=P.vx+P.yr*rz,vcz=P.vz-P.yr*rx,vn=vcx*nx2+vcz*nz2;
      const tx=-nz2,tz=nx2,vt=P.vx*tx+P.vz*tz;
      if(vn<0){const I=1.7,cr=rz*nx2-rx*nz2,j=-(1.22)*vn/(1+cr*cr/I);
        P.vx+=j*nx2;P.vz+=j*nz2;P.yr+=cr*j/I*0.65;
        P.vx-=tx*vt*0.14;P.vz-=tz*vt*0.14;
        const cpx=P.x+f0*bo-nx2*0.9,cpz=P.z+f1*bo-nz2*0.9;
        if(j>1.8){fx.hit=Math.max(fx.hit,j);fx.wall=1;fx.px=cpx;fx.pz=cpz;fx.nx=nx2;fx.nz=nz2;
          P.pVel+=Math.min(5,j*0.28)*(f0*nx2+f1*nz2<0?-1:1);
          P.rVel+=Math.min(5,j*0.32)*(r0*nx2+r1*nz2>0?1:-1);
          if(j>7.5){P.spinT=0.4;P.dmg=Math.min(5,P.dmg+(j-7)*0.08);if(P.ground){P.vy=Math.min(4.2,j*0.18);P.ground=false}}}
        else if(Math.abs(vt)>6&&Math.random()<0.4){fx.scrape=1;fx.px=cpx;fx.pz=cpz;fx.nx=nx2;fx.nz=nz2}}}}
  if(P.ghost<=0)for(const c of NEAR){if(c.state===3)continue;const top=c.y+c.T.H;if(P.y>top-0.18||P.y+1.85<c.y+0.2)continue;
    if(!obbHit(P.x,P.z,P.h,0.93,2.02,c.x,c.z,c.h,c.T.W/2,c.T.L/2,_ob)){
      if(c.state===0&&c.nm<=0&&P.ground&&sp>16){const d=Math.hypot(c.x-P.x,c.z-P.z);if(d<3.5){c.nm=3;fx.near=1}}
      continue}
    if(!P.ground&&P.vy<0&&P.y>top-0.75){P.y=top;P.vy=6.8;P.pVel-=2.4;fx.roof=1;if(c.state===0){c.v*=0.45;makeFree(c)}c.pv+=3.2;c.rv+=(Math.random()-0.5)*3;spawnDust(c.x,top,c.z,6,0.7);continue}
    if(c.state===2){
      const iv=Math.hypot(P.vx,P.vz);if(iv>3&&P.hitCd<=0){P.hitCd=0.12;fx.hit=Math.max(fx.hit,iv*0.7);fx.car=1;fx.px=_ob.cx;fx.pz=_ob.cz;fx.nx=-_ob.nx;fx.nz=-_ob.nz}
      continue}
    if(c.state===0)makeFree(c);
    const mA=PB.m,mB=c.T.m;PL.x-=_ob.nx*_ob.pen*mB/(mA+mB);PL.z-=_ob.nz*_ob.pen*mB/(mA+mB);c.x+=_ob.nx*_ob.pen*mA/(mA+mB);c.z+=_ob.nz*_ob.pen*mA/(mA+mB);
    PB.x=P.x;PB.z=P.z;PB.vx=P.vx;PB.vz=P.vz;PB.w=P.yr;carBody(c,NB);const j=impulse(PB,NB,_ob.nx,_ob.nz,_ob.cx,_ob.cz,0.38);
    P.vx=PB.vx;P.vz=PB.vz;P.yr=PB.w;c.vx=NB.vx;c.vz=NB.vz;c.yr=NB.w*1.45;c.hit=0;
    if(j>0.8){const dv=j/PB.m,dvB=j/mB;
      const cf=-Math.sin(c.h),cfz=-Math.cos(c.h),cr=Math.cos(c.h),crz=-Math.sin(c.h);
      const along=cf*_ob.nx+cfz*_ob.nz,side=cr*_ob.nx+crz*_ob.nz;
      c.pv+=along*clamp(dvB*0.45,-4.5,4.5);
      c.rv+=side*clamp(dvB*0.68,-7.5,7.5);
      if(dvB>4.5){c.vy=Math.max(c.vy,Math.min(c.T.auto?6.5:4.6,dvB*0.28));c.y=Math.max(c.y,groundFor(c.x,c.z,c.y)+0.04)}
      P.pVel+=clamp(-dv*0.26*(f0*_ob.nx+f1*_ob.nz),-3.8,3.8);
      P.rVel+=clamp(-dv*0.32*(r0*_ob.nx+r1*_ob.nz),-4.2,4.2);
      if(dv>6){P.spinT=0.35;P.dmg=Math.min(5,P.dmg+(dv-5.5)*0.07)}
      fx.hit=Math.max(fx.hit,dv);fx.car=1;fx.px=_ob.cx;fx.pz=_ob.cz;fx.nx=-_ob.nx;fx.nz=-_ob.nz;fx.col=0xd8dce2}}}
function freeCollide(){for(const a of FREE){if(Math.hypot(a.vx,a.vz)<0.8&&Math.abs(a.yr)<0.2)continue;for(const c of NEAR){if(c===a||c.state===3||c.state===2)continue;
  if(!obbHit(a.x,a.z,a.h,a.T.W/2,a.T.L/2,c.x,c.z,c.h,c.T.W/2,c.T.L/2,_ob))continue;if(c.state===0)makeFree(c);
  const mA=a.T.m,mB=c.T.m;a.x-=_ob.nx*_ob.pen*mB/(mA+mB);a.z-=_ob.nz*_ob.pen*mB/(mA+mB);c.x+=_ob.nx*_ob.pen*mA/(mA+mB);c.z+=_ob.nz*_ob.pen*mA/(mA+mB);
  const A2=carBody(a,{}),B2=carBody(c,{});const j=impulse(A2,B2,_ob.nx,_ob.nz,_ob.cx,_ob.cz,0.32);a.vx=A2.vx;a.vz=A2.vz;a.yr=A2.w;c.vx=B2.vx;c.vz=B2.vz;c.yr=B2.w*1.2;c.hit=0;
  if(j>3){const dv=j/mB;c.rv+=(Math.random()-0.5)*Math.min(5,dv*0.5);c.pv+=(Math.random()-0.5)*Math.min(4,dv*0.4);spawnSparks(_ob.cx,c.y+0.55,_ob.cz,0,2.5,0,Math.min(6,Math.ceil(dv*0.6)))}}}}
function tharVisual(dt,inp){if(!THAR)return;const P=PL,R=THAR.root;R.position.set(P.x,P.y,P.z);
  const f0=-Math.sin(P.h),f1=-Math.cos(P.h);let sl=0;if(P.ground){const gF=groundFor(P.x+f0*1.2,P.z+f1*1.2,P.y),gR=groundFor(P.x-f0*1.2,P.z-f1*1.2,P.y);sl=Math.atan2(gF-gR,2.45)}else sl=clamp(P.vy*0.014,-0.18,0.16);
  R.rotation.set(sl,P.h,0);
  const d=dt||0.016,tp=clamp(P.aF*0.005,-0.06,0.045),tr=clamp(P.vf*(-P.yr)*0.0068,-0.075,0.075);
  P.pVel+=((tp-P.pitch)*28-P.pVel*7.2)*d;P.pitch=clamp(P.pitch+P.pVel*d,-0.22,0.22);
  P.rVel+=((tr-P.roll)*24-P.rVel*6.5)*d;P.roll=clamp(P.roll+P.rVel*d,-0.25,0.25);
  THAR.pivot.rotation.set(P.pitch,0,P.roll);
  if(P.dmg>2.2&&Math.random()<Math.min(0.4,(P.dmg-2)*0.12))spawnDust(P.x+f0*1.45,P.y+1.15,P.z+f1*1.45,-f0*0.6,0.42,P.dmg>3.8?0x50545c:0xadb2b8);
  for(const w of THAR.wheels){if(w.front)w.pv.rotation.y=-P.steer;w.sp.rotation.x-=P.vf*(dt||0)/THAR_R;w.pv.position.y=THAR_R-(P.ground?0:0.07)}
  const brake=inp&&inp.brake&&P.vf>0.5,rev=inp&&P.vf<-0.3;TM.tail.emissiveIntensity=brake?2.6:0.75;TM.rev.emissiveIntensity=rev?1.6:0;
  // Twin HDR exhaust flames (brighter than white -> pure selective bloom + flickering wet road reflection!)
  const fStr=Math.max(P.boost, P.flameT>0?0.9:0, (inp&&inp.gas&&P.vf>22)?0.28:0);
  if(THAR.flames){
    const on=fStr>0.06;
    for(let i=0;i<THAR.flames.length;i++){
      const fg=THAR.flames[i];fg.visible=on;
      if(on){
        const flk=0.78+0.42*Math.sin(ST.t*58+i*2.3)+0.22*Math.cos(ST.t*97+i);
        fg.scale.set(0.85+fStr*0.35, 0.85+fStr*0.35, (0.45+fStr*1.15)*flk);
        fg.rotation.z=ST.t*25+i*1.7;
      }
    }
    if(THAR.exhaustLight)THAR.exhaustLight.intensity=on?(1.85*fStr*(0.85+0.25*Math.sin(ST.t*65))):0;
  }
  R.visible=P.ghost>0?((ST.t*12|0)%2===0):true}

// ---------------------------------------------------------------- race tracks (Race 1: One Horizon -> Golf Course Ext, Race 2: reverse)
const TRACKS={};
function bezPts(a,c,b,step=3){const L=Math.hypot(c[0]-a[0],c[1]-a[1])+Math.hypot(b[0]-c[0],b[1]-c[1]),n=Math.max(2,Math.ceil(L/step)),R=[];
  for(let i=1;i<n;i++){const t=i/n,u=1-t;R.push([u*u*a[0]+2*u*t*c[0]+t*t*b[0],u*u*a[1]+2*u*t*c[1]+t*t*b[1],'join'])}return R}
function joinPts(A,B){const a=A[A.length-1],a0=A[A.length-2],b=B[0],b1=B[1];let ax=a[0]-a0[0],az=a[1]-a0[1],bx=b1[0]-b[0],bz=b1[1]-b[1];const la=Math.hypot(ax,az),lb=Math.hypot(bx,bz);ax/=la;az/=la;bx/=lb;bz/=lb;
  const den=ax*(-bz)-az*(-bx),ex=b[0]-a[0],ez=b[1]-a[1];let c=[(a[0]+b[0])/2,(a[1]+b[1])/2];
  if(Math.abs(den)>1e-4){const u=(ex*(-bz)-ez*(-bx))/den,w=(ax*ez-az*ex)/den;if(u>0&&w>0&&u<120&&w<120)c=[a[0]+ax*u,a[1]+az*u]}
  return bezPts(a,c,b)}
function laneLine(k,s0,s1,t,step=4){const pl=SEGP[k],R=[],n=Math.max(1,Math.ceil(Math.abs(s1-s0)/step));for(let i=0;i<=n;i++){const s=s0+(s1-s0)*i/n,q=pl.at(s);R.push([q.x+q.nx*t,q.z+q.nz*t,k,s])}return R}
function cwArc(cx,cz,r,a0,a1,step=3){while(a1<a0)a1+=GTAU;const n=Math.max(3,Math.ceil((a1-a0)*r/step)),R=[];for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n;R.push([cx+r*Math.cos(a),cz+r*Math.sin(a),'ring'])}return R}
function buildTracks(){
  const ac=ROUTE.ring,r=32;
  const cat=(...parts)=>{let P=parts[0].slice();for(let i=1;i<parts.length;i++){P=P.concat(joinPts(P,parts[i]),parts[i])}return P};
  const s1_r1=[];for(let z=0;z<=2262;z+=4)s1_r1.push([20.5,z,'s1']);
  const A_r1=laneLine('A',12,SEGP.A.L-4,-11),B_r1=laneLine('B',8,180,-9);
  const a1_s=Math.atan2(2262-ac[1],20.5-ac[0])+0.05,a1_e=Math.atan2(A_r1[0][1]-ac[1],A_r1[0][0]-ac[0])-0.08;
  const arc1=cwArc(ac[0],ac[1],r,a1_s,a1_e);
  TRACKS.r1=finishTrack('r1','Race 1','One Horizon → Golf Course Ext',cat(s1_r1,arc1,A_r1,B_r1));
  const B_r2=laneLine('B',180,8,9),A_r2=laneLine('A',SEGP.A.L-4,12,11);
  const s1_r2=[];for(let z=2262;z>=0;z-=4)s1_r2.push([-2,z,'s1']);
  const a2_s=Math.atan2(A_r2[A_r2.length-1][1]-ac[1],A_r2[A_r2.length-1][0]-ac[0])+0.06,a2_e=Math.atan2(2262-ac[1],-2-ac[0])-0.05;
  const arc2=cwArc(ac[0],ac[1],r,a2_s,a2_e);
  TRACKS.r2=finishTrack('r2','Race 2','Golf Course Ext → One Horizon',cat(B_r2,A_r2,arc2,s1_r2))}
function finishTrack(key,name,sub,pts){const cum=[0];for(let i=1;i<pts.length;i++)cum.push(cum[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));const len=cum[cum.length-1];
  const gates=[],sp=420;
  const gateAt=i=>{const p=pts[i],tag=p[2],a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],tx=b[0]-a[0],tz=b[1]-a[1],tl=Math.hypot(tx,tz)||1;
    let c,hw;if(tag==='s1'){c=[6,p[1]];hw=31}else if(ROUTE.segs[tag]){const q=SEGP[tag].at(p[3]);c=[q.x,q.z];hw=ROUTE.segs[tag].hw}else{c=[p[0],p[1]];hw=26}
    return {i,c,n:[tx/tl,tz/tl],hw,d:cum[i]}};
  for(let d=sp;d<len-220;d+=sp){let i=cum.findIndex(v=>v>=d);while(i<pts.length-1&&(pts[i][2]==='ring'||pts[i][2]==='join'||(pts[i][2]!=='s1'&&pts[i][3]<16)))i++;if(gates.length&&cum[i]-gates[gates.length-1].d<220)continue;if(i<pts.length-20)gates.push(gateAt(i))}
  const fin=gateAt(pts.length-1);fin.finish=true;gates.push(fin);
  const h0=Math.atan2(-(pts[1][0]-pts[0][0]),-(pts[1][1]-pts[0][1]));return {key,name,sub,pts,cum,len,gates,h0,minMs:Math.max(45000,Math.round(len/52*1000))}}

// gate visuals
let gateTex=null,chkTex=null;
function gateMeshes(){gateTex=tex(64,256,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'rgba(255,230,40,0)');gr.addColorStop(0.55,'rgba(255,220,30,.22)');gr.addColorStop(1,'rgba(255,214,20,.75)');g.fillStyle=gr;g.fillRect(0,0,w,h);g.fillStyle='rgba(255,255,255,.35)';for(let y=0;y<h;y+=16)g.fillRect(0,y,w,3)});
  chkTex=tex(256,64,(g,w,h)=>{for(let x=0;x<w;x+=16)for(let y=0;y<h;y+=16){g.fillStyle=((x+y)/16)%2?'#111':'#f4f4f4';g.fillRect(x,y,16,16)}});chkTex.wrapS=THREE.RepeatWrapping}
function makeGate(G){const grp=new THREE.Group(),l=[G.n[1],-G.n[0]],W=G.hw*2,ry=Math.atan2(l[0],l[1]);grp.userData.dynamic=true;
  const pyl=new THREE.MeshLambertMaterial({color:0xffd21a,emissive:0x5a4400});
  for(const s of [-1,1]){const p=new THREE.Mesh(new THREE.CylinderGeometry(0.32,0.42,6,10),pyl);p.position.set(G.c[0]+l[0]*G.hw*s,3,G.c[1]+l[1]*G.hw*s);grp.add(p);
    const b=new THREE.Mesh(new THREE.CylinderGeometry(0.36,0.36,0.6,10),new THREE.MeshBasicMaterial({color:0x111111}));b.position.copy(p.position);b.position.y=4.6;grp.add(b)}
  const cm=new THREE.MeshBasicMaterial({map:G.finish?chkTex:gateTex,transparent:true,opacity:G.finish?0.55:0.9,side:THREE.DoubleSide,depthWrite:false,blending:G.finish?THREE.NormalBlending:THREE.AdditiveBlending});
  if(G.finish){cm.map=chkTex.clone();cm.map.needsUpdate=true;cm.map.repeat.set(W/4,1.5)}
  const cur=new THREE.Mesh(new THREE.PlaneGeometry(W,G.finish?1.6:5.5),cm);cur.position.set(G.c[0],G.finish?5.6:2.75,G.c[1]);cur.rotation.y=ry;grp.add(cur);
  const band=new THREE.Mesh(new THREE.PlaneGeometry(W,2.2),new THREE.MeshBasicMaterial({color:G.finish?0xffffff:0xffd21a,transparent:true,opacity:0.45,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4}));
  band.rotation.set(-PI/2,0,ry);band.position.set(G.c[0],groundFor(G.c[0],G.c[1],0)+0.04,G.c[1]);if(G.finish){band.material.map=chkTex.clone();band.material.map.repeat.set(W/2,1);band.material.map.needsUpdate=true;band.material.color.set(0xffffff);band.material.opacity=0.85}grp.add(band);
  grp.visible=false;scene.add(grp);return {grp,cur,mat:cm}}

// ---------------------------------------------------------------- race state
const RACE={on:false,key:null,tr:null,gate:0,t:0,cd:0,phase:'',ri:0,prevA:0,ww:0,splits:[],gm:[],stunts:0};
function nearIdx(tr,x,z,from){let bi=from,bd=1e18;const a=Math.max(0,from-15),b=Math.min(tr.pts.length-1,from+80);for(let i=a;i<=b;i++){const p=tr.pts[i],d=(p[0]-x)**2+(p[1]-z)**2;if(d<bd){bd=d;bi=i}}return {i:bi,d:Math.sqrt(bd)}}
function nearIdxAll(tr,x,z){let bi=0,bd=1e18;for(let i=0;i<tr.pts.length;i++){const p=tr.pts[i],d=(p[0]-x)**2+(p[1]-z)**2;if(d<bd){bd=d;bi=i}}return bi}
function clearRaceMeshes(){for(const g of RACE.gm){scene.remove(g.grp);g.grp.traverse(o=>{if(o.geometry)o.geometry.dispose()})}RACE.gm=[]}
function startRace(key){const tr=TRACKS[key];clearRaceMeshes();RACE.on=true;RACE.key=key;RACE.tr=tr;RACE.gate=0;RACE.t=0;RACE.cd=3.6;RACE.phase='count';RACE.ri=0;RACE.ww=0;RACE.splits=[];RACE.stunts=0;
  RACE.gm=tr.gates.map(g=>makeGate(g));placePlayer(tr.pts[0][0],tr.pts[0][1],tr.h0);PL.ghost=0;
  for(const cw of CW)for(const c of cw.cars){if(Math.hypot(c.x-PL.x,c.z-PL.z)<70){c.s+=(cw.ring?0:90)*cw.dir;if(!cw.ring&&(c.s>cw.s1-10||c.s<cw.s0+10))c.s=cw.dir>0?cw.s1-11:cw.s0+11;lanePos(c,0)}}
  for(const c of FREE.slice()){FREE.splice(FREE.indexOf(c),1);respawnLane(c,PL.x,PL.z)}
  const g=tr.gates[0];RACE.prevA=(PL.x-g.c[0])*g.n[0]+(PL.z-g.c[1])*g.n[1]}
function respawnPlayer(){if(RACE.on&&RACE.tr){const tr=RACE.tr,gi=RACE.gate-1,i=gi>=0?tr.gates[gi].i:0,p=tr.pts[i],q=tr.pts[Math.min(tr.pts.length-1,i+1)],h=Math.atan2(-(q[0]-p[0]),-(q[1]-p[1]));placePlayer(p[0],p[1],h);RACE.ri=i;
    const g=tr.gates[RACE.gate];if(g)RACE.prevA=(PL.x-g.c[0])*g.n[0]+(PL.z-g.c[1])*g.n[1]}
  else{let best=null,bd=1e9;for(const cw of CW){const b=cw.bb;if(PL.x<b[0]||PL.x>b[1]||PL.z<b[2]||PL.z>b[3])continue;const pr=cw.pl.proj(PL.x,PL.z);if(!cw.ring&&(pr.s<cw.s0+5||pr.s>cw.s1-5))continue;
      for(const t of cw.lanes){const d=Math.abs(pr.t-t)+pr.d*0.2;if(d<bd){bd=d;best=[cw,pr.s,t]}}}
    if(best&&bd<80){const [cw,s,t]=best,q=cw.pl.at(s);placePlayer(q.x+q.nx*t,q.z+q.nz*t,Math.atan2(-q.dx*cw.dir,-q.dz*cw.dir))}else{const tr=TRACKS.r1,i=nearIdxAll(tr,PL.x,PL.z),p=tr.pts[i],q=tr.pts[Math.min(tr.pts.length-1,i+1)];placePlayer(p[0],p[1],Math.atan2(-(q[0]-p[0]),-(q[1]-p[1])))}}
  PL.ghost=1.6}

// ---------------------------------------------------------------- skid marks
let SKID=null,skN=0;const skLast=[null,null];
function setupSkid(){SKID=new THREE.InstancedMesh(AO_G,new THREE.MeshBasicMaterial({color:0x111111,transparent:true,opacity:0.42,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3}),900);SKID.count=0;SKID.frustumCulled=false;SKID.renderOrder=1;scene.add(SKID)}
function skidMarks(on){const P=PL,f0=-Math.sin(P.h),f1=-Math.cos(P.h),r0=Math.cos(P.h),r1=-Math.sin(P.h),e=SKID.instanceMatrix.array;
  for(let k=0;k<2;k++){const s=k?1:-1,x=P.x+r0*s*THAR_WX-f0*THAR_WZ,z=P.z+r1*s*THAR_WX-f1*THAR_WZ,L=skLast[k];
    if(on&&L){const dx=x-L[0],dz=z-L[1],d=Math.hypot(dx,dz);if(d>0.6){const i=skN%900,o=i*16,h=Math.atan2(dx,dz),c=Math.cos(h),sn=Math.sin(h),w=0.26;
      e[o]=c*w;e[o+1]=0;e[o+2]=-sn*w;e[o+3]=0;e[o+4]=0;e[o+5]=1;e[o+6]=0;e[o+7]=0;e[o+8]=sn*d;e[o+9]=0;e[o+10]=c*d;e[o+11]=0;e[o+12]=(x+L[0])/2;e[o+13]=P.y+0.03;e[o+14]=(z+L[1])/2;e[o+15]=1;
      skN++;SKID.count=Math.min(900,skN);SKID.instanceMatrix.needsUpdate=true;skLast[k]=[x,z];
      if(Math.random()<0.35)spawnDust(x,P.y+0.12,z,1,0.45,0xc8c8c8)}}else skLast[k]=on?[x,z]:null}}

// ---------------------------------------------------------------- camera
const CAM={h:PI,orb:0,orbP:0,shake:0,punchX:0,punchZ:0,fov:64,drag:false,lx:0,ly:0,idle:0};
const angLerp=(a,b,t)=>{let d=((b-a+PI)%GTAU+GTAU)%GTAU-PI;return a+d*t};
function camGame(dt){const P=PL,sp=Math.hypot(P.vx,P.vz);let px=0,py=0,pz=0,yw,pt;
  if(!CAM.drag){CAM.idle+=dt;if(CAM.idle>0.6){CAM.orb*=Math.exp(-2.5*dt);CAM.orbP*=Math.exp(-2.5*dt)}}
  if(ST.cam==='hood'){const f0=-Math.sin(P.h),f1=-Math.cos(P.h);px=P.x+f0*0.15;pz=P.z+f1*0.15;py=P.y+2.0;yw=P.h+CAM.orb;pt=-0.05+CAM.orbP+THAR.root.rotation.x}
  else{let vh=P.h;if(sp>6&&P.ground){const mv=Math.atan2(-P.vx,-P.vz);if(Math.cos(mv-P.h)>0)vh=angLerp(P.h,mv,0.35)}
    CAM.h=angLerp(CAM.h,vh,1-Math.exp(-(P.ground?5:2)*dt));const h=CAM.h+CAM.orb,f0=-Math.sin(h),f1=-Math.cos(h),dist=6.6+Math.min(sp,40)*0.048,ht=2.45+Math.min(sp,40)*0.012+CAM.orbP*4;
    px=P.x-f0*dist;pz=P.z-f1*dist;py=P.y+ht;const gy=groundFor(px,pz,P.y)+0.5;if(py<gy)py=gy;
    const lx=P.x+f0*3.2,ly=P.y+1.25,lz=P.z+f1*3.2,dx=lx-px,dy=ly-py,dz=lz-pz;yw=Math.atan2(-dx,-dz);pt=Math.atan2(dy,Math.hypot(dx,dz))}
  CAM.punchX*=Math.exp(-10*dt);CAM.punchZ*=Math.exp(-10*dt);px+=CAM.punchX;pz+=CAM.punchZ;
  if(CAM.shake>0){CAM.shake=Math.max(0,CAM.shake-dt*2.4);const s=CAM.shake*CAM.shake*0.42;px+=(Math.random()-0.5)*s;py+=(Math.random()-0.5)*s;pz+=(Math.random()-0.5)*s}
  camera.position.set(px,py,pz);camera.rotation.set(pt,yw,0);yaw=yw;pitch=pt;
  const fv=ST.cam==='hood'?70+Math.min(10,sp*0.22):62+Math.min(16,sp*0.32);CAM.fov=lerp(CAM.fov,fv,1-Math.exp(-3*dt));if(Math.abs(camera.fov-CAM.fov)>0.05){camera.fov=CAM.fov;camera.updateProjectionMatrix()}}
function camShow(dt){const P=PL,f0=-Math.sin(P.h),f1=-Math.cos(P.h),r0=Math.cos(P.h),r1=-Math.sin(P.h),a=Math.sin(ST.t*0.13)*0.62,r=6.6;
  const px=P.x+(f0*Math.cos(a)+r0*Math.sin(a))*r,pz=P.z+(f1*Math.cos(a)+r1*Math.sin(a))*r,py=P.y+1.25+Math.sin(ST.t*0.21)*0.25,dx=P.x-px,dy=P.y+0.95-py,dz=P.z-pz;
  camera.position.set(px,py,pz);yaw=Math.atan2(-dx,-dz);pitch=Math.atan2(dy,Math.hypot(dx,dz));camera.rotation.set(pitch,yaw,0);if(Math.abs(camera.fov-50)>0.05){camera.fov=50;camera.updateProjectionMatrix()}}
