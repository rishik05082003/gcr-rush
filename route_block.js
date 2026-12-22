// =====================================================================================================
// ROUTE 2 - AIT Chowk (Sector 54) -> Golf Course Rd south (Raghvendra Marg) -> Golf Course Ext Rd / SPR -> Dayma Rd
//           -> Archview Dr -> Ireo Grand Arch.  OSM (2026) + Esri satellite + Street View (Apr 2026) survey.
// Roads are built along polylines with cross-section profiles (t = offset to the right of the travel direction).
// =====================================================================================================
// ---- polyline sampler: position, tangent, right-hand normal, projection
function pline(pts){const P=pts.map(q=>[q[0],q[1]]),S=[0];for(let i=1;i<P.length;i++)S.push(S[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));const L=S[S.length-1];
  function at(s){s=Math.max(0,Math.min(L,s));let i=0;while(i<P.length-2&&S[i+1]<s)i++;const a=P[i],b=P[i+1],l=S[i+1]-S[i],f=(s-S[i])/l;let tx=(b[0]-a[0])/l,tz=(b[1]-a[1])/l;const J=8;
    if(i>0&&s-S[i]<J){const a0=P[i-1],l0=S[i]-S[i-1],w=0.5*(1-(s-S[i])/J);tx=tx*(1-w)+(a[0]-a0[0])/l0*w;tz=tz*(1-w)+(a[1]-a0[1])/l0*w}
    if(i<P.length-2&&S[i+1]-s<J){const c=P[i+2],l2=S[i+2]-S[i+1],w=0.5*(1-(S[i+1]-s)/J);tx=tx*(1-w)+(c[0]-b[0])/l2*w;tz=tz*(1-w)+(c[1]-b[1])/l2*w}
    const tl=Math.hypot(tx,tz);tx/=tl;tz/=tl;return {x:a[0]+(b[0]-a[0])*f,z:a[1]+(b[1]-a[1])*f,dx:tx,dz:tz,nx:-tz,nz:tx,ry:Math.atan2(tx,tz)}}
  function proj(x,z){let best=[1e9,0,0];for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],dx=b[0]-a[0],dz=b[1]-a[1],L2=dx*dx+dz*dz,l=Math.sqrt(L2);let f=((x-a[0])*dx+(z-a[1])*dz)/L2;f=Math.max(0,Math.min(1,f));
    const px=a[0]+dx*f,pz=a[1]+dz*f,d=Math.hypot(x-px,z-pz);if(d<best[0])best=[d,S[i]+l*f,(x-px)*(-dz/l)+(z-pz)*(dx/l)]}return {d:best[0],s:best[1],t:best[2]}}
  return {P,S,L,at,proj,pt:(s,t)=>{const q=at(s);return [q.x+q.nx*t,q.z+q.nz*t]}}}
// ---- strip accumulator: flat bands and extruded kerbs / walls along polylines, one mesh per material
function SQ(mat,ro=0){return{p:[],u:[],i:[],mat,
  strip(pl,s0,s1,t0,t1,yf,su=2,step=2){if(s1-s0<0.05)return;const n=Math.max(1,Math.ceil((s1-s0)/step)),b0=this.p.length/3;
    for(let k=0;k<=n;k++){const s=s0+(s1-s0)*k/n,q=pl.at(s),y=typeof yf==='function'?yf(s):yf;for(const t of [t0,t1]){const x=q.x+q.nx*t,z=q.z+q.nz*t;this.p.push(x,y,z);this.u.push(x/su,z/su)}}
    for(let k=0;k<n;k++){const a=b0+k*2;this.i.push(a,a+1,a+2,a+1,a+3,a+2)}},
  // box-section extrusion (top + both faces + ends) centred on offset t; u runs along s for textured kerbs / walls
  ext(pl,s0,s1,t,w,y0,h,us=2,vs=null,step=2){if(s1-s0<0.05)return;COLL.ext(pl,s0,s1,t,w,y0,h);const n=Math.max(1,Math.ceil((s1-s0)/step)),V=vs||h;
    const quad=(A,B,C,D,ua,ub,va,vb)=>{const b=this.p.length/3;this.p.push(...A,...B,...C,...D);this.u.push(ua,va,ub,va,ub,vb,ua,vb);this.i.push(b,b+1,b+2,b,b+2,b+3)};
    let prev=null;for(let k=0;k<=n;k++){const s=s0+(s1-s0)*k/n,q=pl.at(s),L=[q.x+q.nx*(t-w/2),q.z+q.nz*(t-w/2)],Rr=[q.x+q.nx*(t+w/2),q.z+q.nz*(t+w/2)],cur={s,L,R:Rr};
      if(prev){const u0=prev.s/us,u1=s/us;
        quad([prev.L[0],y0,prev.L[1]],[cur.L[0],y0,cur.L[1]],[cur.L[0],y0+h,cur.L[1]],[prev.L[0],y0+h,prev.L[1]],u0,u1,0,h/V);
        quad([cur.R[0],y0,cur.R[1]],[prev.R[0],y0,prev.R[1]],[prev.R[0],y0+h,prev.R[1]],[cur.R[0],y0+h,cur.R[1]],u1,u0,0,h/V);
        quad([prev.L[0],y0+h,prev.L[1]],[cur.L[0],y0+h,cur.L[1]],[cur.R[0],y0+h,cur.R[1]],[prev.R[0],y0+h,prev.R[1]],u0,u1,0,w/V)}
      prev=cur}},
  done(){if(!this.p.length)return null;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(this.u,2));g.setIndex(this.i);g.computeVertexNormals();
    const m=new THREE.Mesh(g,this.mat);m.receiveShadow=true;m.castShadow=this.cast||false;m.renderOrder=ro;scene.add(m);return m}}}
{
const RT={},RS={};
// cached sign textures drawn as instanced planes (one texture per distinct sign, not per building)
const PLANE1=new THREE.PlaneGeometry(1,1),CSM={};
function csign(key,text,col,bg,font,aspect){if(CSM[key])return CSM[key];const c=document.createElement('canvas');c.width=512;c.height=Math.max(32,Math.round(512/aspect));const g=c.getContext('2d');if(bg){g.fillStyle=bg;g.fillRect(0,0,c.width,c.height)}
  g.fillStyle=col;g.font=font;g.textAlign='center';g.textBaseline='middle';const lines=text.split('\n');lines.forEach((l,i)=>g.fillText(l,256,c.height*(i+1)/(lines.length+1)));
  const t=new THREE.CanvasTexture(c);t.anisotropy=4;return CSM[key]=new THREE.MeshBasicMaterial({map:t,transparent:!bg,side:THREE.DoubleSide})}

const MAT={stud:lam({color:0xffffff}),rim:lam({color:0x9b988f,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-3}),iron:lam({color:0x3f3d39,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4}),patch:lam({color:0xffffff,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2})};
const asphaltR=M.asphalt.clone();asphaltR.side=THREE.DoubleSide;asphaltR.polygonOffset=true;asphaltR.polygonOffsetFactor=-1;asphaltR.polygonOffsetUnits=-1;
const kerbT=tex(256,32,(g,w,h)=>{g.fillStyle='#e3ad17';g.fillRect(0,0,w/2,h);g.fillStyle='#1f1f1f';g.fillRect(w/2,0,w/2,h);speckle(g,w,h,600,['rgba(0,0,0,.25)','rgba(255,255,255,.15)'],1,2)});
const kerbM=lam({map:kerbT}),kerbGrey=lam({map:tex(128,32,(g,w,h)=>{g.fillStyle='#b4b0a8';g.fillRect(0,0,w,h);g.fillStyle='rgba(60,60,60,.35)';for(let x=0;x<w;x+=32)g.fillRect(x,0,2,h);speckle(g,w,h,500,['rgba(0,0,0,.2)'],1,2)})});
const Q={asph:SQ(asphaltR),svc:SQ(asphaltR),pav:SQ(M.pavers),soil:SQ(M.soil),grass:SQ(M.grass),dirt:SQ(lam({map:T.dirt,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})),
  conc:SQ(lam({map:tex(256,256,(g,w,h)=>{g.fillStyle='#b9b5ac';g.fillRect(0,0,w,h);g.fillStyle='rgba(70,70,70,.3)';for(let i=0;i<w;i+=64){g.fillRect(i,0,2,h);g.fillRect(0,i,w,2)}blotch(g,w,h,10,'rgba(60,55,45,.08)',15,50);speckle(g,w,h,5000,['rgba(0,0,0,.15)','rgba(255,255,255,.12)'],1,2)})})),
  line:SQ(M.line,1),yel:SQ(M.yellowPaint,1),kerb:SQ(kerbM),kerbG:SQ(kerbGrey)};
Q.kerb.cast=true;
const bandsDK=SQ(lam({map:tex(512,512,(g,w,h)=>{const u=w/20;g.fillStyle='#3e3c3a';g.fillRect(0,0,w,h);for(let by=0;by<10;by++)for(let bx=0;bx<10;bx++)for(let k=0;k<2;k++){const v=92+((R()*20)|0);g.fillStyle=`rgb(${v},${v-2},${v-4})`;if((bx+by)%2===0)g.fillRect(bx*2*u+1.5,by*2*u+k*u+1.5,2*u-3,u-3);else g.fillRect(bx*2*u+k*u+1.5,by*2*u+1.5,u-3,2*u-3)}}),polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2}));
const tactM=lam({map:tex(64,256,(g,w,h)=>{g.fillStyle='#d6a91b';g.fillRect(0,0,w,h);g.fillStyle='#f0c93f';for(let x=5;x<w;x+=16)g.fillRect(x,0,6,h);g.fillStyle='rgba(0,0,0,.3)';for(let y=0;y<h;y+=64)g.fillRect(0,y,w,2)}),polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-3}),tactQ=SQ(tactM);

// ---- boundary walls: plastered brick with rain streaks, damp band, paan stains, posters, hand-painted ads, stencils and spray tags
const ADS=['TO-LET','PG FOR BOYS & GIRLS','TIFFIN SERVICE','IIT-JEE COACHING','DRIVER REQUIRED','RO WATER REPAIR','COOK AVAILABLE','PACKERS & MOVERS','SPOKEN ENGLISH','YOGA CLASSES','LOAN IN 24 HRS','FLAT FOR RENT','BEAUTY PARLOUR','TUITION 1-12','CAR WASH','BROKERS EXCUSE'];
const SPRAY=['RK','SONU','GGN','BHOLE','JAAT','#57','MJ','ROCKY','DK 22','SAHIL'];
function wallTex(base,seed){const rr=mulberry(seed);return tex(1024,256,(g,w,h)=>{
  g.fillStyle=base;g.fillRect(0,0,w,h);
  for(let i=0;i<5000;i++){g.fillStyle=`rgba(${rr()<.5?0:255},${rr()<.5?0:255},${rr()<.5?0:255},${0.03+rr()*0.04})`;g.fillRect(rr()*w,rr()*h,1+rr()*3,1+rr()*3)}
  const gr=g.createLinearGradient(0,h*0.55,0,h);gr.addColorStop(0,'rgba(60,50,35,0)');gr.addColorStop(1,'rgba(60,50,35,.45)');g.fillStyle=gr;g.fillRect(0,h*0.55,w,h*0.45);   // damp + mud splash band
  for(let i=0;i<26;i++){const x=rr()*w,y0=rr()*h*0.3,l=40+rr()*160;const s=g.createLinearGradient(0,y0,0,y0+l);s.addColorStop(0,'rgba(40,40,40,.18)');s.addColorStop(1,'rgba(40,40,40,0)');g.fillStyle=s;g.fillRect(x,y0,2+rr()*6,l)}   // rain streaks from the coping
  g.fillStyle='rgba(0,0,0,.25)';g.fillRect(0,0,w,10);
  for(let i=0;i<5;i++){g.fillStyle=`rgba(140,20,25,${0.35+rr()*0.3})`;const x=rr()*w,y=h*0.7+rr()*h*0.25;g.beginPath();g.ellipse(x,y,6+rr()*10,4+rr()*8,rr()*3,0,7);g.fill();for(let k=0;k<4;k++)g.fillRect(x+(rr()-.5)*14,y,1.5,6+rr()*18)}   // paan stains
  const np=2+((rr()*5)|0);for(let i=0;i<np;i++){const pw=50+rr()*70,ph=pw*(1.2+rr()*0.4),x=rr()*(w-pw),y=h*0.12+rr()*h*0.35,c=['#f4e04d','#ffffff','#f28b30','#e9435a','#7ad3f0','#c6f06a'][(rr()*6)|0];
    g.save();g.translate(x+pw/2,y+ph/2);g.rotate((rr()-.5)*0.08);g.fillStyle=c;g.fillRect(-pw/2,-ph/2,pw,ph);g.fillStyle='#1a1a1a';g.font=`bold ${(pw/7)|0}px sans-serif`;g.textAlign='center';
    const a=ADS[(rr()*ADS.length)|0];g.fillText(a.split(' ')[0],0,-ph*0.22);g.font=`${(pw/9)|0}px sans-serif`;g.fillText(a.split(' ').slice(1).join(' ')||'CALL',0,-ph*0.05);g.fillStyle='#b01010';g.fillText('98XXX XXXXX',0,ph*0.2);
    if(rr()<0.5){g.fillStyle='rgba(255,255,255,.5)';g.fillRect(-pw/2,ph*0.05,pw*0.6,ph*0.2)}g.restore()}   // half-torn posters
  if(rr()<0.6){g.fillStyle=['#b3131b','#1c3f8a','#111'][(rr()*3)|0];g.font='bold 34px Georgia,serif';g.fillText(['SHARMA PROPERTIES','NO PARKING','JAI MATA DI','PLOT FOR SALE','STICK NO BILLS'][(rr()*5)|0],rr()*w*0.5+20,h*0.3+rr()*h*0.25)}   // hand-painted lettering
  for(let i=0;i<2+((rr()*3)|0);i++){g.save();g.translate(rr()*w,h*0.45+rr()*h*0.3);g.rotate((rr()-.5)*0.4);g.strokeStyle=['#d0247a','#1d64d8','#18a34a','#111','#e3a512'][(rr()*5)|0];g.lineWidth=4+rr()*4;g.lineCap='round';g.font='bold italic 46px Impact,sans-serif';
    if(rr()<0.6){g.fillStyle=g.strokeStyle;g.fillText(SPRAY[(rr()*SPRAY.length)|0],0,0)}else{g.beginPath();g.moveTo(0,0);for(let k=0;k<6;k++)g.quadraticCurveTo(rr()*60,(rr()-.5)*50,k*18,(rr()-.5)*30);g.stroke()}g.restore()}   // spray tags
  for(let i=0;i<3;i++){g.fillStyle='rgba(0,0,0,.08)';g.fillRect(rr()*w,0,1,h)}})}
const WALL=[['#e9e2d2',11],['#ddd2bd',12],['#e7c9b4',13],['#d9d7d0',14],['#f0e7c8',15],['#cdbfa6',16],['#e3dcd0',17],['#d8b8a0',18]].map(([c,s])=>SQ(lam({map:wallTex(c,s)})));
const COPING=SQ(lam({color:0xb9b2a4})),PIER=SQ(lam({color:0xcfc6b4}));
WALL.forEach(w=>w.cast=true);
function wallRun(pl,s0,s1,t,h=2.1){for(let s=s0;s<s1-0.5;){const e=Math.min(s1,s+12+R()*14),q=WALL[(R()*WALL.length)|0];q.ext(pl,s,e,t,0.23,0,h,12,h*4);COPING.ext(pl,s,e,t,0.32,h,0.08,4);
    for(let p=s;p<e;p+=3.2){const a=pl.pt(p,t);put('rwPier',G.box,PIER.mat,a[0],(h+0.15)/2,a[1],pl.at(p).ry,0.36,h+0.15,0.36)}s=e}}
function scrub(pl,s0,s1,t){for(let s=s0;s<s1;s+=2.2){const p=pl.pt(s+R()*2,t+R()*16);if(R()<0.75)put('hedge',LEAFCARD,M.hedgeCard,p[0],0.5+R()*0.4,p[1],R()*6,0.9+R()*1.4,0.6+R()*0.8,0.9+R()*1.4,[0x5a7a34,0x6b8a3c,0x7a8a46,0x4f6e2c][(R()*4)|0]);if(R()<0.07)tree(p[0],p[1],0.8+R()*0.6,false)}
  Q.dirt.strip(pl,s0,s1,t,t+18,0.035,6,6)}
function greenRail(pl,s0,s1,t,dir=-1){Q.kerb.ext(pl,s0,s1,t,0.3,0,0.3,1.8,0.3);const gq=RT.grq||(RT.grq=SQ(km(0x2f7a46)));gq.cast=true;for(const y of [0.55,1.35])gq.ext(pl,s0,s1,t,0.06,y,0.06,2);
  for(let s=s0;s<s1;s+=0.22){const p=pl.pt(s,t);put('grBar',G.box,km(0x2f7a46),p[0],0.95,p[1],0,0.035,0.9,0.035)}for(let s=s0;s<s1;s+=2.6){const p=pl.pt(s,t);put('grPost',G.box,km(0x2f7a46),p[0],0.85,p[1],0,0.08,1.1,0.08)}
  for(let s=s0+3;s<s1-3;s+=9+R()*5){const p=pl.pt(s,t+dir*(4+R()*6));tree(p[0],p[1],1.0+R()*0.4,false)}}
function meshFence(pl,s0,s1,t){for(let s=s0;s<s1;s+=2.5){const a=pl.pt(s,t);put('mfPost',G.box,M.hoard,a[0],1.0,a[1],0,0.06,2.0,0.06)}Q.kerbG.ext(pl,s0,s1,t,0.18,0,0.25,2);
  const fm=RT.fenceM||(RT.fenceM=lam({color:0x2f6b3a,transparent:true,opacity:0.32,side:THREE.DoubleSide,depthWrite:false}));const q=RT.fenceQ||(RT.fenceQ=SQ(fm));
  const n=Math.ceil((s1-s0)/2),b0=q.p.length/3;for(let k=0;k<=n;k++){const s=s0+(s1-s0)*k/n,a=pl.pt(s,t);q.p.push(a[0],0.25,a[1],a[0],1.9,a[1]);q.u.push(s/2,0,s/2,1)}for(let k=0;k<n;k++){const a=b0+k*2;q.i.push(a,a+2,a+1,a+1,a+2,a+3)}}

// ---- cross-section profiles (t, metres right of travel). Types: cw carriageway, svc service lane, medM metro median, medT tree median,
//      medF frangipani median, medH hedge + railing median, sep hedge separator, foot footpath, verge unpaved shoulder, belt tree belt
const PROF={
  A:{lanes:3,bands:[[-31,-27.5,'foot'],[-27.5,-21,'svc'],[-21,-16.5,'sep'],[-16.5,-5.5,'cw'],[-5.5,5.5,'medM'],[5.5,17,'cw'],[17,21,'sep'],[21,27.5,'svc'],[27.5,31,'foot']],edge:'plots'},
  B:{lanes:3,bands:[[-26,-18,'verge'],[-18,-14.5,'foot'],[-14.5,-3.5,'cw'],[-3.5,3.5,'medH'],[3.5,14.5,'cw'],[14.5,26,'verge']],edge:'fenceL'},   // north side: unpaved shoulder and open scrub, no wall (Street View Apr 2026)
  C:{lanes:3,bands:[[-27,-20,'verge'],[-20,-16.5,'foot'],[-16.5,-5.5,'cw'],[-5.5,5.5,'medT'],[5.5,16.5,'cw'],[16.5,20,'foot'],[20,27,'verge']],edge:'walls'},
  D:{lanes:3,bands:[[-35,-29,'belt'],[-29,-26,'foot'],[-26,-20,'svc'],[-20,-16,'sep'],[-16,-6,'cw'],[-6,6,'medF'],[6,16,'cw'],[16,20,'sep'],[20,26,'svc'],[26,29,'foot'],[29,35,'belt']],edge:'walls'}};
const RAISED={medM:1,medT:1,medF:1,medH:1,sep:1,foot:1};
const SEGP={};for(const k in ROUTE.segs)SEGP[k]=pline(ROUTE.segs[k].pts);window.SEGP=SEGP;window.PROF=PROF;   // shared with the game layer (drivable lanes, race lines)
// gaps (side-road mouths) projected on their segment: outer bands, kerbs and walls stop; an asphalt crossing fills the mouth
const GAP={};for(const g of ROUTE.gaps){const pl=SEGP[g.seg],pr=pl.proj(g.x,g.z);(GAP[g.seg]=GAP[g.seg]||[]).push({s:pr.s,side:pr.t>0?1:-1,w:g.w})}
const zr=(s0,s1,side,k,pad=1.5)=>zruns([[s0,s1]],(GAP[k]||[]).filter(g=>g.side===side).map(g=>[g.s-g.w/2-pad,g.s+g.w/2+pad]));
const H=(t,a,b)=>t>=Math.min(a,b)&&t<=Math.max(a,b);
const DE0=507,DE1=990;   // Dayma Rd east frontage south of the Grand Hyatt (Street View Apr 2026): dirt verge + service lane + precast wall / ireo hoarding
function buildSeg(k){const sg=ROUTE.segs[k],pl=SEGP[k],pr=PROF[sg.prof],L=pl.L,B=pr.bands,DNC=k==='D'?pl.proj(-120,4592).s:0,DS0=k==='D'?430:-1,DS1=k==='D'?600:-1;   // DS0..DS1: Max Estates hoarding + dirt lot on the south side (maxFront)   // DNC: Archview north side west of the Grand Arch is an open verge (archNorth)
  const cwB=B.filter(b=>b[2]==='cw'),inner=[Math.min(...cwB.map(b=>b[0])),Math.max(...cwB.map(b=>b[1]))];
  for(const [t0,t1,ty] of B){const side=(t0+t1)/2>0?1:-1,outer=(t1<=inner[0]+0.01||t0>=inner[1]-0.01);
    let runs=outer?zr(0,L,side,k):[[0,L]];if(DNC&&side<0&&outer)runs=zruns(runs,[[0,DNC]]);if(DS0>0&&side>0&&outer)runs=zruns(runs,[[DS0,DS1]]);if(k==='C'&&side<0&&outer)runs=zruns(runs,[[DE0,DE1]]);const y=RAISED[ty]?0.2:0.025;
    if(outer)for(const g of (GAP[k]||[]).filter(g=>g.side===side))Q.asph.strip(pl,g.s-g.w/2-1.5,g.s+g.w/2+1.5,t0,t1,0.03,8);
    for(const [a,b] of runs){
      if(ty==='svc'&&DNC&&side<0){Q.dirt.strip(pl,a,b,t0,t1,0.04,6,4)}   // no service road in front of the Grand Arch: a dirt verge (Street View)
      else if(ty==='cw'||ty==='svc'){(ty==='cw'?Q.asph:Q.svc).strip(pl,a,b,t0,t1,0.022,8,4)}
      else if(ty==='foot'){Q.pav.strip(pl,a,b,t0,t1,0.2,2,4);const o=side>0?[t1-0.4,t1]:[t0,t0+0.4];bandsDK.strip(pl,a,b,o[0],o[1],0.212,2,4);const ti=side>0?[t1-1.5,t1-1.2]:[t0+1.2,t0+1.5];tactQ.strip(pl,a+0.6,b-0.6,ti[0],ti[1],0.214,1.2,4)}
      else if(ty==='verge'){Q.dirt.strip(pl,a,b,t0,t1,0.04,6,4)}
      else if(ty==='belt'){Q.grass.strip(pl,a,b,t0,t1,0.06,5,4)}
      else if(ty==='medM'){Q.conc.strip(pl,a,b,t0+0.15,t1-0.15,0.2,4,4)}
      else{Q.soil.strip(pl,a,b,t0+0.15,t1-0.15,0.2,4,4)}
      // kerbs on every raised band edge that meets a roadway
      if(RAISED[ty])for(const te of [t0,t1]){const nb=B.find(b=>(b[0]===te||b[1]===te)&&b[2]!==ty);if(nb&&(nb[2]==='cw'||nb[2]==='svc'))(ty==='foot'&&k!=='D'?Q.kerbG:Q.kerb).ext(pl,a,b,te+(te===t0?0.15:-0.15),0.3,0,0.25,1.8,0.25)}}}
  // lane markings: edge lines, dashed lane lines, studs; service lanes get a dashed centre line
  for(const [t0,t1,ty] of B){if(ty==='cw'){const n=pr.lanes,w=(t1-t0)/n;for(const te of [t0+0.35,t1-0.35])Q.line.strip(pl,2,L-2,te-0.07,te+0.07,0.036,2,6);
      for(let i=1;i<n;i++){const x=t0+w*i;for(let s=4;s<L-6;s+=9){Q.line.strip(pl,s,s+3,x-0.07,x+0.07,0.036,2,3);const p=pl.pt(s+4.5,x);put('rdStud',G.box,MAT.stud,p[0],0.045,p[1],pl.at(s).ry,0.13,0.03,0.1,0xf4f4ee)}}
      for(let s=R()*30;s<L;s+=30+R()*40){const p=pl.pt(s,t0+w*(((R()*n)|0)+0.5));put('rdManR',G.cyl,MAT.rim,p[0],0.026,p[1],0,1.2,0.012,1.2);put('rdMan',G.cyl,MAT.iron,p[0],0.032,p[1],0,0.82,0.012,0.82)}
      for(let s=R()*25;s<L;s+=22+R()*40){const ww=1+R()*2.4,ll=1.4+R()*4.5,p=pl.pt(s,t0+0.6+ww/2+R()*Math.max(0,t1-t0-ww-1.2));put('rdPatch',G.box,MAT.patch,p[0],0.025,p[1],pl.at(s).ry+(R()-.5)*0.08,ww,0.008,ll,R()<0.6?0x6e6d69:0x9b9993)}
      for(let s=8;s<L;s+=15+R()*5)for(const te of [t0,t1]){const x=te+(te===t0?0.45:-0.45),p=pl.pt(s,x);put('rdGul',G.box,MAT.iron,p[0],0.032,p[1],pl.at(s).ry,0.5,0.012,0.92)}}
    if(ty==='svc'){const c=(t0+t1)/2;for(let s=(DNC&&c<0?L:3);s<L-3;s+=6)if(!(DS0>0&&c>0&&s>DS0-3&&s<DS1+1))Q.line.strip(pl,s,s+2,c-0.06,c+0.06,0.036,2,2)}}
  // medians: hedges, trees, frangipani, railings, lamp poles, piers handled by the viaduct
  for(const [t0,t1,ty] of B){const c=(t0+t1)/2,w=t1-t0;
    if(ty==='medT'){for(let s=4;s<L-4;s+=1.2){const p=pl.pt(s,c+(R()-.5)*(w-2.5));put('hedge',LEAFCARD,M.hedgeCard,p[0],0.6,p[1],R()*6,0.8,0.5,0.8,HEDGE[(R()*HEDGE.length)|0])}for(let s=6;s<L-6;s+=9+R()*3){const p=pl.pt(s,c+(R()-.5)*2);tree(p[0],p[1],1.25+R()*0.35,false)}}
    if(ty==='medF'){for(const o of [-w/2+1.0,w/2-1.0])for(let s=3;s<L-3;s+=0.9){const p=pl.pt(s,c+o);put('hedge',LEAFCARD,M.hedgeCard,p[0],0.62,p[1],R()*6,0.75,0.45,0.75,HEDGE[(R()*HEDGE.length)|0])}
      for(let s=5;s<L-5;s+=7){const p=pl.pt(s,c+(R()-.5)*3);frangipani(p[0],p[1])}}
    if(ty==='medH'){for(let s=2;s<L-2;s+=0.9){const p=pl.pt(s,c+(R()-.5)*(w-2));put('hedge',LEAFCARD,M.hedgeCard,p[0],0.7,p[1],R()*6,0.9,0.6,0.9,HEDGE[(R()*HEDGE.length)|0])}
      for(const o of [-w/2+0.35,w/2-0.35]){Q.yel.ext(pl,2,L-2,c+o,0.05,1.05,0.05,2);for(let s=2;s<L-2;s+=2.4){const p=pl.pt(s,c+o);put('railP',G.box,M.hoard,p[0],0.65,p[1],0,0.06,0.9,0.06)}}}
    if(ty==='sep'){for(let s=(DNC&&c<0?DNC:2);s<L-2;s+=0.95){if(DS0>0&&c>0&&s>DS0&&s<DS1)continue;const p=pl.pt(s,c);put('hedge',LEAFCARD,M.hedgeCard,p[0],0.6,p[1],R()*6,(w-1)*0.45,0.5,0.7,HEDGE[(R()*HEDGE.length)|0])}}
    if((ty==='medT'||ty==='medF'||ty==='medH'))for(let s=17;s<L-5;s+=34){const p=pl.pt(s,c),q=pl.at(s);dblPole(p[0],p[1],q.ry)}
    if(ty==='foot'){const side=c>0?1:-1;for(const [a,b] of (DNC&&side<0?zruns(zr(0,L,side,k,2.5),[[0,DNC]]):(DS0>0&&side>0?zruns(zr(0,L,side,k,2.5),[[DS0,DS1]]):zr(0,L,side,k,2.5)))){
      if(k[0]==='A'||k[0]==='D')for(let s=a+4;s<b-3;s+=8.5+R()*2){const p=pl.pt(s,c-side*(w/2-1.0));tree(p[0],p[1],1.0+R()*0.3,true)}
      for(let s=a+12;s<b-4;s+=36){const p=pl.pt(s,c-side*(w/2-0.45)),q=pl.at(s);sglPole(p[0],p[1],q.ry+(side>0?-Math.PI/2:Math.PI/2))}
      for(let s=a+20;s<b-4;s+=55+R()*60){const p=pl.pt(s,c+side*(w/2-0.5)),q=pl.at(s),ty2=(R()*4)|0;streetBox(p[0],p[1],q.ry,ty2)}}}}
  // outer edge: house frontages with gates (A), wire-mesh fence on vacant land (B south), plastered walls (C, D)
  for(const side of [-1,1]){const te=side>0?B[B.length-1][1]+0.3:B[0][0]-0.3;
    let er=zr(0,L,side,k,2);if(k==='D'&&side<0){const g0=pl.proj(-112,4561).s,g1=pl.proj(234,4561).s;er=zruns(er,[[g0,g1]])}   // Grand Arch frontage has its own wall
    if(DNC&&side<0){er=zruns(er,[[0,DNC]]);const MK=[pl.proj(-505,4620).s,pl.proj(-372,4612).s];archNorth(pl,0,DNC,MK);magnumFront(pl,MK[0],MK[1]);meshFence(pl,pl.proj(70,4580).s,pl.proj(232,4572).s,-18.2)}
    if(DS0>0&&side>0){er=zruns(er,[[DS0,DS1]]);maxFront(pl,DS0,DS1)}
    if(DS0>0&&side>0){er=zruns(er,[[840,990]]);greenRail(pl,840,990,te,1);discoveryFront(pl)}
    if(DS0>0&&side>0){const gs=pl.proj(-345,4628).s;er=zruns(er,[[gs-8,gs+8]])}   // Mahindra Luminare portal
    if(DS0>0&&side>0){const a0=pl.proj(-962,4650).s,a1=pl.proj(-858,4648).s;er=zruns(er,[[a0,a1]]);meshFence(pl,a0,a1,te)}   // Ascott / IREO City Central frontage: green welded-mesh fence on a lawn strip (Street View Apr 2026)
    if(DS0>0&&side>0){const e0=pl.proj(-765,4650).s,e1=pl.proj(-605,4640).s;er=zruns(er,[[e0,e1]]);greenRail(pl,e0,e1,te,1);elevateWall(pl,(e0+e1)/2)}   // Elevate frontage: green MS railing + terracotta ENTRY wall
    if(k==='C'&&side<0){er=zruns(er,[[DE0,DE1]]);daymaEast(pl,DE0,DE1)}
    if(k==='A'&&side>0){er=zruns(er,[[SITE56.s0,SITE56.s1]]);hoarding(pl,SITE56.s0,SITE56.s1,te)}
    for(const pf of PREMIUM.filter(q=>q.seg===k&&q.side===side)){const a0=pl.proj(...pf.p0).s,a1=pl.proj(...pf.p1).s,gs=pl.proj(...pf.gate).s;er=zruns(er,[[Math.min(a0,a1),Math.max(a0,a1)]]);premiumFront(pl,Math.min(a0,a1),Math.max(a0,a1),te,gs,side)}
    for(const [a,b] of er){if(b-a<3)continue;
      if(pr.edge==='plots')plotFront(pl,a,b,te,side);
      else if(pr.edge==='fenceL'){if(side<0)meshFence(pl,a,b,te);else scrub(pl,a,b,te)}
      else if(k==='C2'&&side<0)greenRail(pl,a,b,te);
      else wallRun(pl,a,b,te,k[0]==='D'?2.4:2.1)}}
  // side-road stubs
  for(const r of ROUTE.roads.filter(r=>r.seg===k)){ribbon(r.p,r.w,0.028,asphaltR);ribbon(r.p,r.w+3,0.018,M.pavers)}
  RS[k]={pl,pr,L}}
// a parked car on open ground (body, glasshouse, roof, wheels, contact shadow) - instanced
const PCC=[0xf2f2f2,0xd9d9d9,0x9e9e9e,0x263238,0xb71c1c,0x1565c0,0xf5f5f5,0xa1887f];
function parkCar(x,z,ry){const c=Math.cos(ry),sn=Math.sin(ry),col=PCC[(R()*PCC.length)|0];
  put('apCarB',G.box,lam({color:0xffffff}),x,0.62,z,ry,1.72,0.72,4.1,col);put('apCarC',G.box,M.glassDark,x-0.25*sn,1.18,z-0.25*c,ry,1.56,0.5,2.1);put('apCarR',G.box,lam({color:0xffffff}),x-0.25*sn,1.45,z-0.25*c,ry,1.5,0.06,1.8,col);
  for(const [a,b] of [[-0.8,1.3],[0.8,1.3],[-0.8,-1.3],[0.8,-1.3]])put('apCarW',G.cyl,M.black,x+a*c+b*sn,0.32,z-a*sn+b*c,ry,0.62,0.2,0.62);put('treeAO',AO_G,AO_M,x,0.06,z,ry,2.6,1,5)}
// Archview Dr south side, s 430-600 (Street View Apr 2026): the long white Max Estates site hoarding (navy MAX logo panels) with a
// dirt car park in front, a red-and-white P sign, and the red-brick sales gallery (terrace pergola, glass front) just west of it
function maxFront(pl,s0,s1){const T0=16.3,TH=44;Q.kerb.ext(pl,s0,s1,T0-0.15,0.3,0,0.25,1.8,0.25);Q.dirt.strip(pl,s0,s1,T0,TH+2,0.034,6,4);
  for(let s=s0;s<s1;){const e=Math.min(s1,s+6+R()*20);if(R()<0.5)Q.grass.strip(pl,s,e,T0+0.4,T0+1.5+R()*2.5,0.05,5,4);s=e+R()*10}
  for(let i=0;i<34;i++){const s=s0+8+R()*(s1-s0-16),p=pl.pt(s,20+R()*19);parkCar(p[0],p[1],pl.at(s).ry+Math.PI/2+(R()-.5)*0.5)}
  {const ht=tex(1024,128,(g,w,h)=>{g.fillStyle='#f4f4f2';g.fillRect(0,0,w,h);for(let x=0;x<w;x+=128){g.fillStyle='rgba(0,0,0,.12)';g.fillRect(x,0,2,h)}
     for(const cx of [192,704]){g.fillStyle='#1f2a5c';g.fillRect(cx-34,22,68,68);g.fillStyle='#ffffff';g.font='bold 26px Helvetica,Arial,sans-serif';g.textAlign='center';g.fillText('MAX',cx,64);g.fillStyle='#1f2a5c';g.font='bold 12px Helvetica,Arial,sans-serif';g.fillText('MAX ESTATES',cx,108)}
     g.fillStyle='rgba(120,100,70,.35)';g.fillRect(0,h-14,w,14);for(let i=0;i<10;i++){const x=Math.random()*w,l=20+Math.random()*60;g.fillStyle='rgba(90,80,60,.12)';g.fillRect(x,8,3,l)}});
   const hq=SQ(lam({map:ht,side:THREE.DoubleSide}));hq.cast=true;hq.ext(pl,s0,s1,TH,0.12,0,3.0,16,3.0);hq.done();for(let s=s0;s<s1;s+=4){const p=pl.pt(s,TH+0.25);put('anHp',G.box,M.metal,p[0],1.5,p[1],pl.at(s).ry,0.08,3.0,0.08)}}
  {const p=pl.pt(s1-12,33),q=pl.at(s1-12);put('mxP',G.cyl,M.metal,p[0],1.25,p[1],0,0.07,2.5,0.07);put('mxPS',PLANE1,csign('psign','P','#c62828','#ffffff','bold 90px Helvetica,Arial,sans-serif',1),p[0],2.55,p[1],q.ry+Math.PI,0.75,0.75,1)}
  // red-brick sales gallery west of the hoarding
  {const sc=s0-22,c=pl.pt(sc,37),ry=pl.at(sc).ry,brick=lam({map:tex(256,256,(g,w,h)=>{g.fillStyle='#8a4a36';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=8)for(let x=(y/8)%2?-8:0;x<w;x+=16){const v=(Math.random()-.5)*30;g.fillStyle=`rgb(${150+v},${78+v*0.6},${58+v*0.5})`;g.fillRect(x+1,y+1,14,6)}})});
   box(22,7.2,13,c[0],3.6,c[1],brick,true,4,4,ry);const f=pl.pt(sc,30.4);box(16,5.6,0.12,f[0],2.9,f[1],M.glassDark,false,4,4,ry);const t=pl.pt(sc,37);box(23,0.35,14,t[0],7.4,t[1],lam({color:0xe8e2d6}),true,4,4,ry);
   for(let u=-10;u<=10;u+=2.5){const a=pl.pt(sc+u,37);put('mxPerg',G.box,lam({color:0x6d4c41}),a[0],9.1,a[1],ry+Math.PI/2,12,0.2,0.2)}for(const u of [-10,10])for(const v of [31.5,42.5]){const a=pl.pt(sc+u,v);put('mxCol',G.box,lam({color:0x6d4c41}),a[0],8.3,a[1],0,0.25,1.6,0.25)}}}
// Archview Dr south side by the Grand Arch end (Street View Apr 2026, s ~900): green MS railing round a planted strip, a dark IREO
// boundary-wall sign at the lot entrance, dirt parking, and the DISCOVERY store (dark fascia, gold letters) in the low warehouse block
function discoveryFront(pl){const ry=pl.at(905).ry;
  {const p=pl.pt(912,39.5);box(7,1.6,0.45,p[0],0.8,p[1],lam({color:0x3c4147}),true,4,4,ry);sign('ireo',...pl.pt(912,39.2).slice(0,1),1.0,pl.pt(912,39.2)[1],ry+Math.PI,3.2,1.0,'#f2f2f0',null,'bold 120px Helvetica,Arial,sans-serif')}
  Q.dirt.strip(pl,880,960,36,47,0.035,6,4);for(let i=0;i<8;i++){const s=885+R()*70,p=pl.pt(s,38+R()*8);parkCar(p[0],p[1],ry+Math.PI/2+(R()-.5)*0.5)}
  {const s=878,f=pl.pt(s,47.6);box(22,1.6,0.6,f[0],4.6,f[1],lam({color:0x1e1f22}),true,4,4,ry);const g=pl.pt(s,47.2);sign('DISCOVERY',g[0],4.65,g[1],ry+Math.PI,13,1.1,'#e7c66a',null,'bold 120px Georgia,serif');
   const gl=pl.pt(s,47.75);box(18,3.2,0.1,gl[0],1.9,gl[1],M.glassDark,false,4,4,ry);const c=pl.pt(s,46);box(23,0.25,3.2,c[0],3.75,c[1],lam({color:0x2a2b2e}),true,4,4,ry)}}
// Archview Dr north side west of the Grand Arch (Street View Apr 2026, three panoramas): yellow-black kerb, then a wide open verge of
// dry grass and dirt with a line of green-painted MS posts (some braced, no mesh), a huge informal two-wheeler parking, parked cars,
// tarp shanties, a concrete pole line with sagging wires, a few trees, and the dark grey IREO hoarding along the plot at the west end
function archNorth(pl,s0,s1,K){const T0=-16.3,T1=-52,sk=s=>K&&s>K[0]-1&&s<K[1]+1;
  for(const [a,b] of zruns([[s0,s1]],K?[K]:[]))Q.dirt.strip(pl,a,b,T1,T0,0.034,6,4);for(let s=s0;s<s1;){const e=Math.min(s1,s+8+R()*30);if(R()<0.65&&!sk(s)&&!sk(e)){const a=T0-1.0-R()*2,b=a-6-R()*16;Q.grass.strip(pl,s,e,b,a,0.05,5,4)}s=e+R()*14}
  Q.kerb.ext(pl,s0,s1,T0+0.15,0.3,0,0.25,1.8,0.25);
  const gp=km(0x2f7d3a),BR=RT.brG||(RT.brG=(()=>{const g=new THREE.BoxGeometry(0.06,1.9,0.06);g.rotateZ(0.55);return g})());
  for(let s=s0+1;s<s1-1;s+=3.1){if(sk(s))continue;const p=pl.pt(s,-18),q=pl.at(s);put('anPost',G.box,gp,p[0],0.8,p[1],q.ry,0.08,1.6,0.08);if(R()<0.22){const b=pl.pt(s+0.55,-18);put('anBrace',BR,gp,b[0],0.72,b[1],q.ry,1,1,1)}}
  // two-wheeler parking: nose-in rows on the dirt
  const WH=RT.whG||(RT.whG=(()=>{const g=new THREE.CylinderGeometry(0.31,0.31,0.1,10);g.rotateZ(Math.PI/2);return g})()),BIKE=[0x1a1a1a,0xb71c1c,0x0d47a1,0x263238,0x9e9e9e,0x4a148c,0xf5f5f5,0x1b5e20];
  const bike=(x,z,ry)=>{const c=Math.cos(ry),sn=Math.sin(ry),at=lz=>[x+lz*sn,z+lz*c];let q=at(0);put('mbBody',G.box,lam({color:0xffffff}),q[0],0.62,q[1],ry,0.34,0.42,1.25,BIKE[(R()*BIKE.length)|0]);q=at(-0.15);put('mbSeat',G.box,M.black,q[0],0.9,q[1],ry,0.3,0.1,0.7);
    for(const lz of [-0.62,0.62]){q=at(lz);put('mbWheel',WH,M.black,q[0],0.31,q[1],ry,1,1,1)}q=at(0.62);put('mbBar',G.box,M.metal,q[0],1.05,q[1],ry,0.7,0.04,0.04)};
  for(let s=s0+240;s<Math.min(s1,s0+640);s+=0.85)for(let r=0;r<4;r++){if(R()<0.22||sk(s))continue;const p=pl.pt(s+(R()-.5)*0.2,-23.5-r*2.4+(R()-.5)*0.3);bike(p[0],p[1],pl.at(s).ry+(R()-.5)*0.25)}
  for(let i=0;i<70;i++){const s=s0+20+R()*(s1-s0-40);if((s>s0+235&&s<s0+645&&R()<0.7)||sk(s))continue;const p=pl.pt(s,-22-R()*24);bike(p[0],p[1],R()*6.28)}
  // parked cars on the dirt, at angles
  for(let i=0;i<46;i++){const s=s0+30+R()*(s1-s0-60),p=pl.pt(s,-33-R()*12);if(sk(s))continue;parkCar(p[0],p[1],pl.at(s).ry+Math.PI/2+(R()-.5)*0.6)}
  // tarp shanties (bamboo frame, plastic sheets) near the office end
  for(let i=0;i<7;i++){const s=s0+655+R()*90,p=pl.pt(s,-30-R()*12),ry=pl.at(s).ry+(R()-.5)*0.4,w=3+R()*3,d=2.5+R()*2;if(s>s1-4)continue;
    box(w,1.9,d,p[0],0.95,p[1],lam({color:[0x8a8076,0x6f6a62,0x9c8f7d][(R()*3)|0]}),true,4,4,ry);put('anTarp',G.box,lam({color:0xffffff,side:THREE.DoubleSide}),p[0],2.05,p[1],ry+(R()-.5)*0.1,w+0.8,0.05,d+0.8,[0x1f5fbf,0x2e7d32,0x1565c0,0x6d4c41,0xe0e0e0][(R()*5)|0]);
    for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]){const c=Math.cos(ry),sn=Math.sin(ry),u=a*(w/2+0.3),v=b*(d/2+0.3);put('anPole',G.cyl,km(0x8d7b5a),p[0]+u*c+v*sn,1.05,p[1]-u*sn+v*c,0,0.08,2.1,0.08)}}
  // concrete pole line with sagging wires along the back of the verge; a few trees
  const pos=[];let prev=null;for(let s=s0+12;s<s1-5;s+=38){const p=pl.pt(s,-21),q=pl.at(s);put('anRcc',G.box,km(0x9e9a92),p[0],4.6,p[1],q.ry,0.24,9.2,0.24);put('anArm',G.box,km(0x6d6f72),p[0],8.8,p[1],q.ry+Math.PI/2,1.8,0.08,0.08);
    if(prev)for(const o of [-0.8,0,0.8]){const a=[prev[0],8.85,prev[1]],b=[p[0],8.85,p[1]],nx=-(b[2]-a[2]),nz=(b[0]-a[0]),nl=Math.hypot(nx,nz);let pp=[a[0]+nx/nl*o,a[1],a[2]+nz/nl*o];for(let k=1;k<=6;k++){const f=k/6,pt=[a[0]+(b[0]-a[0])*f+nx/nl*o,a[1]-Math.sin(f*Math.PI)*0.9,a[2]+(b[2]-a[2])*f+nz/nl*o];pos.push(...pp,...pt);pp=pt}}prev=p}
  {const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));scene.add(new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:0x222222})))}
  for(let s=s0+10;s<s1-10;s+=18+R()*30){if(sk(s))continue;const p=pl.pt(s,-40-R()*11);tree(p[0],p[1],1.0+R()*0.5,false)}
  // IREO hoarding: dark grey metal panels with the logo, along the vacant Ireo plot at the west end
  {const ht=tex(512,128,(g,w,h)=>{g.fillStyle='#4b5056';g.fillRect(0,0,w,h);for(let x=0;x<w;x+=64){g.fillStyle='rgba(0,0,0,.25)';g.fillRect(x,0,2,h)}g.fillStyle='#e9e9e6';g.font='bold 54px Helvetica,Arial,sans-serif';g.textAlign='center';g.fillText('ireo',w*0.25,80);g.fillText('ireo',w*0.75,80);g.fillStyle='rgba(60,45,25,.35)';g.fillRect(0,h-12,w,12)});
   const hq=SQ(lam({map:ht,side:THREE.DoubleSide}));hq.cast=true;hq.ext(pl,s0,Math.min(s1,s0+330),-49,0.12,0,2.6,12,2.6);hq.done();for(let s=s0;s<Math.min(s1,s0+330);s+=3){const p=pl.pt(s,-49.2);put('anHp',G.box,M.metal,p[0],1.35,p[1],pl.at(s).ry,0.08,2.7,0.08)}}}
// construction site on the Sector 56 side of GCR south: blue corrugated hoarding with safety lettering, black site gate, concrete frame with scaffolding
const SITE56={s0:418,s1:482,t0:36,t1:60};
const HOARDT=tex(512,128,(g,w,h)=>{g.fillStyle='#1f5fb4';g.fillRect(0,0,w,h);for(let x=0;x<w;x+=8){g.fillStyle='rgba(255,255,255,.10)';g.fillRect(x,0,3,h);g.fillStyle='rgba(0,0,0,.12)';g.fillRect(x+4,0,2,h)}
  g.fillStyle='#ffffff';g.font='bold 30px Helvetica,Arial,sans-serif';g.textAlign='center';g.fillText('SAFETY FIRST',w/2,52);g.font='bold 20px Helvetica,Arial,sans-serif';g.fillText('WEAR HELMET  ·  NO ENTRY',w/2,88);g.fillStyle='rgba(60,45,25,.35)';g.fillRect(0,h-16,w,16)});
// Dayma Rd east frontage (Street View Apr 2026, s 507-990): yellow-black kerb, ~12 m dirt verge with saplings, rubble heaps, green shade-net patches
// and a pole line, a 6 m service lane with parked cars, then the boundary - grey precast concrete panel wall (north) and the long dark "ireo" hoarding
// (south) with a gap for the small 3-storey dhaba; vacant land behind.
const IREOT=tex(512,128,(g,w,h)=>{g.fillStyle='#3b4743';g.fillRect(0,0,w,h);speckle(g,w,h,2500,['rgba(255,255,255,.05)','rgba(0,0,0,.12)'],1,2);g.fillStyle='rgba(0,0,0,.18)';g.fillRect(0,h-14,w,14);
  g.fillStyle='#f2f2ee';g.font='bold 64px Helvetica,Arial,sans-serif';g.textAlign='center';g.fillText('ireo',w/2,h/2+20);g.fillStyle='rgba(160,120,80,.25)';g.fillRect(0,h-30,w,16)});
const PCT=tex(256,128,(g,w,h)=>{g.fillStyle='#9a9892';g.fillRect(0,0,w,h);speckle(g,w,h,4000,['rgba(0,0,0,.12)','rgba(255,255,255,.1)'],1,2);g.fillStyle='rgba(50,48,44,.55)';g.fillRect(0,0,3,h);g.fillRect(0,h/2-1,w,2);g.fillStyle='rgba(90,70,50,.3)';g.fillRect(0,h-18,w,18)});
function daymaEast(pl,s0,s1){const TK=-16.5,TV=-29,TS=-35,TW=-35.4,DH0=742,DH1=752,PW=700;
 Q.kerb.ext(pl,s0,s1,TK-0.15,0.3,0,0.28,1.8,0.28);Q.dirt.strip(pl,s0,s1,TV,TK-0.3,0.045,6,4);Q.svc.strip(pl,s0,s1,TS,TV,0.024,8,4);Q.dirt.strip(pl,s0,s1,TW-14,TW+0.2,0.035,7,4);
 const iq=RT.iq||(RT.iq=SQ(lam({map:IREOT,side:THREE.DoubleSide})));iq.cast=true;const pq=RT.pcq||(RT.pcq=SQ(lam({map:PCT,side:THREE.DoubleSide})));pq.cast=true;
 pq.ext(pl,s0,PW,TW,0.15,0,1.8,2.4,1.8);for(let s=s0;s<PW;s+=2.4){const p=pl.pt(s,TW);put('deCol',G.box,km(0x86847e),p[0],0.95,p[1],pl.at(s).ry,0.25,1.9,0.25)}
 for(const [a,b] of [[PW,DH0],[DH1,s1]]){iq.ext(pl,a,b,TW,0.08,0,2.3,5.5,2.3);for(let s=a;s<b;s+=2.75){const p=pl.pt(s,TW-0.15);put('deHp',G.box,km(0x2a302d),p[0],1.15,p[1],pl.at(s).ry,0.08,2.3,0.08)}}
 // the dhaba: 3-storey cream block in the hoarding gap, red signboard, plastic chairs
 {const c=pl.pt((DH0+DH1)/2,TW-5),ry=pl.at((DH0+DH1)/2).ry+Math.PI/2;box(9,10,8,c[0],5,c[1],km(0xe8dcc4),true,4,4,ry);const f=pl.pt((DH0+DH1)/2,TW-0.9);box(8,1.3,0.2,f[0],8.8,f[1],km(0xc62828),false,4,4,ry);
  {const q=pl.at(749);sign('SHER-E-PUNJAB DHABA',f[0]+q.nx*0.12,8.8,f[1]+q.nz*0.12,Math.atan2(q.nx,q.nz),7.6,0.9,'#ffffff')}for(let f2=1;f2<3;f2++){const w=pl.pt((DH0+DH1)/2,TW-0.95);box(6,1.6,0.1,w[0],f2*3.3+1.6,w[1],M.glassDark,false,4,4,ry)}
  for(let k=0;k<6;k++){const p=pl.pt(DH0+1+k*1.4,TW+1.5+R());put('deChair',G.box,km(k%2?0xd32f2f:0x1e88e5),p[0],0.4,p[1],R()*6,0.45,0.8,0.45)}}
 // verge life: saplings with guards, rubble and stone heaps, shade-net patches, debris, a pole line with sagging wires
 for(let s=s0+6;s<s1;s+=18+R()*10){const p=pl.pt(s,TV+5+R()*4);tree(p[0],p[1],0.55+R()*0.25,false);put('deGuard',G.cyl,km(0x8a6a3a),p[0],0.6,p[1],0,0.7,1.2,0.7)}
 for(let s=s0+10;s<s1;s+=40+R()*40){const p=pl.pt(s,TV+3+R()*6);for(let k=0;k<5;k++)put('deRub',G.box,km([0x8d8b86,0xa59a8a,0x6f6c66][k%3]),p[0]+(R()-.5)*2,0.15,p[1]+(R()-.5)*2,R()*6,0.4+R()*0.8,0.25+R()*0.3,0.4+R()*0.8)}
 for(let s=s0+30;s<s1;s+=70+R()*50){const p=pl.pt(s,TV+6),g=new THREE.PlaneGeometry(3+R()*3,1.8+R()*2);g.rotateX(-Math.PI/2);g.rotateY(R()*3);g.translate(p[0],0.07,p[1]);add(g,lam({color:0x2e8b57,transparent:true,opacity:0.85,side:THREE.DoubleSide}),false,true)}
 let prev=null;for(let s=s0+4;s<s1;s+=32){const p=pl.pt(s,TV+1.2);put('dePole',G.cyl,km(0x9e9a92),p[0],4.5,p[1],0,0.28,9,0.28);put('dePoleX',G.box,km(0x55524c),p[0],8.6,p[1],pl.at(s).ry+Math.PI/2,0.12,0.12,1.6);
   if(prev){const a=new THREE.Vector3(prev[0],8.5,prev[1]),b=new THREE.Vector3(p[0],8.5,p[1]);for(const o of [-0.6,0.6]){const pts=[];for(let k=0;k<=8;k++){const t=k/8;pts.push(new THREE.Vector3(a.x+(b.x-a.x)*t+o*0.1,8.5-Math.sin(t*Math.PI)*0.8,a.z+(b.z-a.z)*t+o*0.1))}
     const geo=new THREE.BufferGeometry().setFromPoints(pts);const ln=new THREE.Line(geo,new THREE.LineBasicMaterial({color:0x222222}));scene.add(ln)}}prev=p}
 for(let s=s0+15;s<s1;s+=11+R()*25){if(R()<0.45)continue;const p=pl.pt(s,TS+2.2);parkCar(p[0],p[1],pl.at(s).ry+Math.PI/2+(R()<0.5?0:Math.PI))}}
function hoarding(pl,s0,s1,t){const hq=RT.hq||(RT.hq=SQ(lam({map:HOARDT,side:THREE.DoubleSide})));hq.cast=true;const gs=(s0+s1)/2;for(const [a,b] of [[s0,gs-4],[gs+4,s1]]){hq.ext(pl,a,b,t,0.1,0,2.6,8,2.6);for(let s=a;s<b;s+=3){const p=pl.pt(s,t);put('hdPost',G.box,km(0x174a8c),p[0],1.3,p[1],0,0.1,2.6,0.1)}}
  const p=pl.pt(gs,t),q=pl.at(gs);put('sgGate',G.box,M.black,p[0],1.25,p[1],q.ry,0.08,2.4,7.6);Q.dirt.strip(pl,gs-4,gs+4,t-6,t+20,0.045,6)}
// hotel / tower frontages: stone plinth, black bar railing, square stone pillars with lamp caps, clipped hedge behind, drive opening with gate posts
const PREMIUM=[{seg:'C',side:-1,p0:[-885,3950],p1:[-912,4092],gate:[-898,4021]},{seg:'A',side:1,p0:[-370,3240],p1:[-385,3322],gate:[-378,3282]},
  {seg:'D',side:1,p0:[-760,4655],p1:[-600,4648],gate:[-690,4652]},{seg:'C',side:1,p0:[-1048,4405],p1:[-1076,4606],gate:[-1062,4500]},{seg:'D',side:1,p0:[-330,4640],p1:[-250,4636],gate:[-290,4638]}];
function premiumFront(pl,s0,s1,t,gs,side){const st=lam({color:0xd8cdb8});for(const [a,b] of [[s0,gs-6],[gs+6,s1]]){if(b-a<1)continue;Q.kerbG.ext(pl,a,b,t,0.45,0,0.7,2);
    for(let s=a;s<b;s+=0.15){const p=pl.pt(s,t);put('pfBar',G.box,M.black,p[0],1.3,p[1],0,0.03,1.1,0.03)}const rq=RT.pfRail||(RT.pfRail=SQ(M.black));rq.ext(pl,a,b,t,0.06,1.85,0.06,2);
    for(let s=a;s<=b;s+=4){const p=pl.pt(s,t),q=pl.at(s);put('pfPil',G.box,st,p[0],1.0,p[1],q.ry,0.6,2.0,0.6);put('pfCap',G.box,km(0xb9ab92),p[0],2.05,p[1],q.ry,0.75,0.1,0.75);put('pfLamp',G.box,M.lamp,p[0],2.25,p[1],q.ry,0.3,0.3,0.3)}
    for(let s=a;s<b;s+=0.9){const p=pl.pt(s,t+side*1.2);put('hedge',LEAFCARD,M.hedgeCard,p[0],1.0,p[1],R()*6,0.8,0.9,0.8,0x467d2a)}}
  for(const e of [gs-6,gs+6]){const p=pl.pt(e,t),q=pl.at(e);put('pfGate',G.box,st,p[0],1.6,p[1],q.ry,1.0,3.2,1.0);put('pfGateL',G.cyl,M.lamp,p[0],3.5,p[1],0,0.45,0.5,0.45)}
  Q.asph.strip(pl,gs-6,gs+6,t-side*3,t+side*8,0.035,8)}
// ---- street furniture used along the route
function dblPole(x,z,ry){put('pole',G.cyl,M.metal,x,6.2,z,0,0.26,12,0.26);put('lpBase',G.box,M.concrete,x,0.45,z,ry,0.6,0.5,0.6);put('lpDoor',G.box,M.darkgrey,x,1.3,z,ry,0.3,0.5,0.3);
  const c=Math.cos(ry),s=Math.sin(ry);for(const sd of [-1,1]){put('arm',G.box,M.metal,x+c*sd*1.3,12.05,z-s*sd*1.3,ry,2.6,0.09,0.09);put('head',G.box,M.lamp,x+c*sd*2.65,12.15,z-s*sd*2.65,ry,0.85,0.16,0.34)}}
function sglPole(x,z,ry){put('pole',G.cyl,M.metal,x,4.6,z,0,0.2,9.2,0.2);const c=Math.sin(ry),s=Math.cos(ry);put('arm',G.box,M.metal,x+c*0.9,9.1,z+s*0.9,ry+Math.PI/2,1.8,0.08,0.08);put('head',G.box,M.lamp,x+c*1.85,9.15,z+s*1.85,ry+Math.PI/2,0.7,0.14,0.3);put('lpBase',G.box,M.concrete,x,0.4,z,0,0.45,0.4,0.45)}
function streetBox(x,z,ry,ty){if(ty===0){put('fpPil',G.box,km(0x87928a),x,0.88,z,ry,1.1,1.35,0.46);put('fpPilT',G.box,km(0x87928a),x,1.58,z,ry,1.2,0.06,0.56)}
  else if(ty===1){put('fpBinG',G.cyl,km(0x2e8b3a),x,0.6,z,0,0.52,0.7,0.52)}else if(ty===2){put('fpTel',G.box,km(0xd6d8da),x,0.95,z,ry,0.8,1.5,0.55)}
  else{put('trf',G.box,km(0x6b7470),x,1.2,z,ry,1.6,2.0,1.2);put('trfB',G.box,M.concrete,x,0.15,z,ry,2.0,0.3,1.6);put('trfF',G.box,M.hazard,x,0.9,z,ry,2.1,0.12,1.7)}}   // transformer on a plinth with a hazard fence
function frangipani(x,z){const h=2.2+R();put('trunk',G.trunk,M.trunk,x,h/2,z,0,0.22,h,0.22);for(let i=0;i<4;i++){const a=R()*6.28,r=0.6+R()*0.6;put('canopy',LEAFCARD,M.leafCard,x+Math.cos(a)*r,h+0.3+R()*0.6,z+Math.sin(a)*r,R()*6,1.0+R()*0.4,0.6,1.0+R()*0.4,0x4f7d34);if(R()<0.7)put('bloom',LEAFCARD,M.hedgeCard,x+Math.cos(a)*r,h+0.8+R()*0.4,z+Math.sin(a)*r,0,0.5,0.25,0.5,0xf5f1e6)}}
// plotted-house frontages (Sector 55/56): low plastered wall with pillars, black MS sliding gates every plot, nameplate, potted plants on the pillars
function plotFront(pl,a,b,t,side){let s=a;while(s<b-2){const pw=Math.min(b-s,12+R()*8),gs=s+2+R()*(pw-6),gw=3.6;
    if(gs-s>0.5)wallRun(pl,s,gs,t,1.35);if(s+pw-(gs+gw)>0.5)wallRun(pl,gs+gw,s+pw,t,1.35);
    for(const e of [gs,gs+gw]){const p=pl.pt(e,t),q=pl.at(e);put('gPil',G.box,km(0xd9cdb6),p[0],0.95,p[1],q.ry,0.55,1.9,0.55);put('gPilC',G.box,km(0xb9ab92),p[0],1.95,p[1],q.ry,0.7,0.1,0.7);if(R()<0.5){put('rkPot',G.cyl,rkInit().pot,p[0],2.18,p[1],0,0.4,0.36,0.4);put('rkPlant',blob,M.leaf,p[0],2.55,p[1],0,0.4,0.4,0.4,HEDGE[(R()*HEDGE.length)|0])}}
    const gc=gs+gw/2,p=pl.pt(gc,t),q=pl.at(gc);put('gGate',G.box,km([0x1d1f22,0x2c4a2e,0x3b2a20][(R()*3)|0]),p[0],0.95,p[1],q.ry,0.06,1.7,gw-0.6);
    for(let x=-gw/2+0.45;x<gw/2-0.3;x+=0.16){const g2=pl.pt(gc+x,t);put('gBar',G.box,M.black,g2[0],1.0,g2[1],q.ry,0.03,1.6,0.03)}
    const pq=pl.pt(gs-0.4,t+side*0.13);put('namePl',G.box,km(0xd8c27a),pq[0],1.35,pq[1],q.ry,0.04,0.25,0.4);
    s+=pw}}

for(const k of Object.keys(ROUTE.segs))buildSeg(k);
if(RT.pfRail)RT.pfRail.done();if(RT.hq)RT.hq.done();if(RT.iq)RT.iq.done();if(RT.pcq)RT.pcq.done();if(RT.grq)RT.grq.done();for(const q of Object.values(Q))q.done();bandsDK.done();tactQ.done();WALL.forEach(w=>w.done());COPING.done();PIER.done();if(RT.fenceQ)RT.fenceQ.done();

// ---- junction pads (asphalt), zebra crossings, stop lines, signals, police booths
function pad(poly,y=0.031){const tri=THREE.ShapeUtils.triangulateShape(poly.map(q=>new THREE.Vector2(q[0],q[1])),[]),pos=[],uv=[];for(const t of tri)for(const k of t){pos.push(poly[k][0],y,poly[k][1]);uv.push(poly[k][0]/8,poly[k][1]/8)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.computeVertexNormals();const m=new THREE.Mesh(g,asphaltR);m.receiveShadow=true;scene.add(m)}
function zebra(pl,s,t0,t1){const zq=RT.zq||(RT.zq=SQ(M.line,1));for(let t=t0+0.6;t<t1-0.3;t+=1.0)zq.strip(pl,s,s+5,t-0.25,t+0.25,0.037,2,5)}
function signal(x,z,ry,arm=4.5){put('sgPole',G.cyl,km(0x2b2e31),x,3.0,z,0,0.2,6,0.2);put('sgBand',G.cyl,M.hazard,x,0.6,z,0,0.24,1.0,0.24);
  const c=Math.cos(ry),s=-Math.sin(ry);put('sgArm',G.box,km(0x2b2e31),x+c*arm/2,5.8,z+s*arm/2,ry,arm,0.14,0.14);
  for(const o of [arm*0.55,arm]){const hx=x+c*o,hz=z+s*o;put('sgHead',G.box,km(0x16181a),hx,5.1,hz,ry,0.42,1.2,0.3);put('sgVis',G.box,km(0x16181a),hx,5.1,hz,ry,0.5,1.3,0.06);
    for(const [dy,col] of [[0.36,0xff3020],[0,0x3a2a10],[-0.36,0x1d3a24]]){put('sgL'+col,G.cyl,new THREE.MeshBasicMaterial({color:col}),hx-Math.sin(ry)*0.16,5.1+dy,hz-Math.cos(ry)*0.16,0,0.24,0.04,0.24)}}
  put('sgPed',G.box,km(0x16181a),x,2.6,z,ry,0.3,0.7,0.25);put('sgCam',G.box,km(0xe6e6e6),x+c*0.4,6.3,z+s*0.4,ry,0.25,0.18,0.45)}
function booth(x,z,ry,label){const g=new THREE.Group();const b=(w,h,d,px,py,pz,m)=>{const mm=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);mm.position.set(px,py,pz);mm.castShadow=true;g.add(mm)};
  b(2.2,0.12,2.2,0,2.55,0,M.white);b(2.0,0.25,2.0,0,0.12,0,M.concrete);for(const [px,pz] of [[-0.9,-0.9],[0.9,-0.9],[-0.9,0.9],[0.9,0.9]])b(0.08,2.4,0.08,px,1.3,pz,M.red);
  b(1.8,0.9,0.04,0,0.7,0.9,lam({color:0x2457b0}));b(1.6,0.3,0.03,0,2.3,0.92,lam({color:0xd6262d}));g.position.set(x,0,z);g.rotation.y=ry;scene.add(g);if(label)sign(label,x+Math.sin(ry)*0.95,2.3,z+Math.cos(ry)*0.95,ry,1.6,0.3,'#ffffff','#d6262d','bold 80px sans-serif')}
// GCR / SPR junction (signalised), with the Ghata substation behind
{const A=RS.A.pl,Bp=RS.B.pl;pad([[-440,3540],[-344,3540],[-336,3606],[-446,3608]]);pad([A.pt(A.L-2,-31),A.pt(A.L-2,31),[-344,3546],[-440,3546]]);
 zebra(A,A.L-8,-16.5,17);for(const p of [[Bp,2],[RS.B2.pl,2]])zebra(p[0],p[1],-14.5,14.5);
 signal(...A.pt(A.L-4,-18),A.at(A.L).ry+Math.PI/2);signal(...A.pt(A.L-4,18),A.at(A.L).ry-Math.PI/2);signal(-438,3610,Math.PI);signal(-342,3564,0);
 booth(-430,3612,0,'TRAFFIC POLICE');booth(-350,3540,Math.PI,'GURUGRAM POLICE')}
// SPR / Dayma junction, Dayma / Archview junction
{const Bp=RS.B.pl,Cp=RS.C.pl,Dp=RS.D.pl;pad([[-848,3568],[-790,3566],[-786,3612],[-820,3626],[-852,3624]]);pad([Bp.pt(Bp.L-1,-26),Bp.pt(Bp.L-1,26),[-842,3566],[-842,3618]]);
 zebra(Cp,3,-16.5,16.5);signal(...Cp.pt(2,-18),Cp.at(2).ry+Math.PI/2);signal(...Bp.pt(Bp.L-3,-16),Bp.at(Bp.L).ry-Math.PI/2);
 pad([[-1062,4612],[-1000,4612],[-1000,4672],[-1062,4672]]);zebra(Dp,3,-16,16);zebra(Cp,Cp.L-6,-16.5,16.5);signal(...Dp.pt(3,-18),Dp.at(3).ry+Math.PI/2);signal(...Cp.pt(Cp.L-3,18),Cp.at(Cp.L).ry-Math.PI/2);
 booth(-1060,4612,Math.PI/2,'TRAFFIC POLICE')}
// yellow box at the GCR / SPR junction; lane arrows on every route approach (left / straight / right as the lanes run)
{const yb=SQ(M.yellowPaint,1),bp=pline([[-430,3578],[-352,3578]]);for(const t of [-26,26])yb.strip(bp,0,78,t-0.15,t+0.15,0.036,2,6);const ln=(a,b)=>{const p=pline([a,b]);yb.strip(p,0,p.L,-0.15,0.15,0.036,2,p.L)};ln([-430,3552],[-430,3604]);ln([-352,3552],[-352,3604]);
 for(let x=-430;x<-352;x+=8){const c1=[[x,3552],[Math.min(-352,x+52),3552+Math.min(52,-352-x)]],c2=[[x,3604],[Math.min(-352,x+52),3604-Math.min(52,-352-x)]];ln(c1[0],c1[1]);ln(c2[0],c2[1])}yb.done();
 const ARW={},arrowMat=k=>{if(ARW[k])return ARW[k];const c=document.createElement('canvas');c.width=128;c.height=512;const g=c.getContext('2d');g.fillStyle=g.strokeStyle='#f1f1ea';g.lineWidth=18;
   const head=(x,y,dx,dy)=>{g.beginPath();g.moveTo(x+dx*34,y+dy*34);g.lineTo(x-dy*30,y+dx*30);g.lineTo(x+dy*30,y-dx*30);g.fill()};
   if(k==='S'){g.fillRect(55,40,18,460);head(64,40,0,-1)}else{const sg=k==='L'?-1:1;g.fillRect(55,270,18,230);g.beginPath();g.moveTo(64,280);g.quadraticCurveTo(64,170,64+sg*26,170);g.stroke();head(64+sg*26,170,sg,0)}
   const tx=new THREE.CanvasTexture(c);tx.anisotropy=MAXA;return ARW[k]=new THREE.MeshLambertMaterial({map:tx,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3})};
 const arrow=(k,pl,s,t,dir)=>{const q=pl.at(s),p=pl.pt(s,t),m=new THREE.Mesh(new THREE.PlaneGeometry(1.3,5.2),arrowMat(k));m.rotation.order='YXZ';m.rotation.set(-Math.PI/2,Math.atan2(-q.dx*dir,-q.dz*dir),0);m.position.set(p[0],0.04,p[1]);m.renderOrder=2;m.receiveShadow=true;scene.add(m)};
 for(const [k,ks] of [['A',['L','S','R']],['C',['L','S','S']],['B',['L','S','S']]]){const pl=RS[k].pl,b=PROF[ROUTE.segs[k].prof].bands.find(b=>b[2]==='cw'),w=(b[1]-b[0])/3;for(const d of [22,52])ks.forEach((kk,i)=>arrow(kk,pl,pl.L-d,b[0]+w*(i+0.5),1))}
 const D=RS.D.pl,s5=D.proj(5,4590).s;for(const t of [-27.6,27.6]){const q=D.at(s5),p=D.pt(s5,t),sd=t>0?1:-1,ry=q.ry;const P=(o,u)=>[p[0]+q.nx*o*sd+q.dx*u,p[1]+q.nz*o*sd+q.dz*u];
   for(const u of [-4,0,4])for(const o of [-1,0.8]){const a=P(o,u);put('bsPost',G.box,M.metal,a[0],1.4,a[1],ry,0.1,2.8,0.1)}const rf=P(0,0);put('bsRoof',G.box,lam({color:sd<0?0x3a3d42:0x1f5fbf}),rf[0],2.85,rf[1],ry,2.8,0.12,9.2);
   if(sd<0){const bp=P(0.88,0);put('bsPanel',G.box,lam({color:0x8d9095}),bp[0],1.4,bp[1],ry,0.08,2.2,8.6);{const lp=P(0.82,-1);sign('ireo',lp[0],1.7,lp[1],ry,3,1,'#f2f2f0',null,'bold 120px Helvetica,Arial,sans-serif')}   // the Grand Arch stop: dark frame, grey panel, IREO CITY letters on the roof
     const top=P(0.3,0);sign('ireoCITY',top[0],3.6,top[1],ry,7.2,1.25,'#ffffff',null,'bold 150px Helvetica,Arial,sans-serif');const hp=P(0.3,-4.1);sign('♥',hp[0],3.65,hp[1],ry,1.2,1.2,'#d32027',null,'bold 150px sans-serif');put('bsLetB',G.box,lam({color:0x3a3d42}),top[0],3.0,top[1],ry,0.3,0.25,8.4)}
   const bk=P(0.85,0);put('bsBack',G.box,M.glassRail,bk[0],1.4,bk[1],ry,0.04,1.8,8.4);put('bsBench',G.box,M.metal,P(0.4,0)[0],0.55,P(0.4,0)[1],ry,0.45,0.08,6);
   const ad=P(0.9,3.2);put('bsAd',G.box,lam({color:0xeaf0f6}),ad[0],1.4,ad[1],ry,0.12,1.9,1.3);const bs=P(-1.2,-5);put('bsPole',G.cyl,M.metal,bs[0],1.5,bs[1],0,0.08,3,0.08);
   sign('BUS STOP',bs[0],2.9,bs[1],ry+(sd>0?-Math.PI/2:Math.PI/2),1.4,0.4,'#ffffff','#1f5fbf','bold 70px Helvetica,Arial,sans-serif')}}
if(RT.zq)RT.zq.done();

// ---- AIT Chowk: signalised roundabout - red-paved island ring, lawn, flowering hedge, lone neem, chevron boards; ring road, footpath ring
{const [cx,cz]=ROUTE.ring,RI=26,RO=38;
 pad(ell(cx,cz,RO+6,RO+6,64),0.031);
 disc(cx,cz,RI,RI+1.4,0.24,lam({color:0xa84a3c}));disc(cx,cz,0,RI,0.22,M.grass);
 {const g=new THREE.CylinderGeometry(RI+1.4,RI+1.4,0.24,64,1,true);g.translate(cx,0.12,cz);add(g,kerbM,false)}
 for(let a=0;a<6.28;a+=0.06){const r=RI-1.4,x=cx+Math.cos(a)*r,z=cz+Math.sin(a)*r;put('hedge',LEAFCARD,M.hedgeCard,x,0.65,z,R()*6,0.9,0.55,0.9,HEDGE[(R()*HEDGE.length)|0]);if(R()<0.35)put('bloom',LEAFCARD,M.hedgeCard,x,1.05,z,0,0.45,0.3,0.45,[0xc8307a,0xe85a8a,0xf2a81d][(R()*3)|0])}
 tree(cx+6,cz-2,1.9,false);for(let i=0;i<5;i++){const a=i/5*6.28+0.4;tree(cx+Math.cos(a)*14,cz+Math.sin(a)*14,1.1,false)}
 for(let i=0;i<12;i++){const a=i/12*6.28;put('chev',G.box,M.hazard,cx+Math.cos(a)*(RI+0.4),0.85,cz+Math.sin(a)*(RI+0.4),-a,0.08,0.6,1.2)}
 for(let a=0;a<6.28;a+=0.04){const r=RO+3;const x=cx+Math.cos(a)*r,z=cz+Math.sin(a)*r;let arm=false;for(const ang of [-Math.PI/2,2.44,Math.PI,0.25])if(Math.abs(((a-ang+9.42)%6.283)-3.14)<0.32)arm=true;if(arm)continue;put('ringPav',G.box,M.pavers,x,0.1,z,-a,0.4,0.2,0.04*r+0.05)}
 for(const [a,ry] of [[-Math.PI/2+0.4,0],[0.6,Math.PI/2],[2.44+0.42,Math.PI],[Math.PI-0.4,-Math.PI/2]])signal(cx+Math.cos(a)*(RO+4),cz+Math.sin(a)*(RO+4),ry,5);
 // arms: west (to the depot road) and east (Sector 54) stubs
 ribbon([[cx-RO+2,cz-14],[-70,2292],[-110,2286]],14,0.025,asphaltR);ribbon([[cx+RO-2,cz+14],[80,2338],[120,2340]],14,0.025,asphaltR);
 label('AIT Chowk',cx,24,cz)}

// ---- Rapid Metro continuation: curve over AIT Chowk onto the Golf Course Road median, Sector 55-56 terminus, tail tracks; depot branches
const VPATH=(()=>{const A=RS.A.pl,p=[[VX,ZMAX-0.5],[VX,2296]],P3=[-38.7,2402.6],d=[-0.2953,0.9554],c1=[VX,2340],c2=[P3[0]-d[0]*45,P3[1]-d[1]*45];
  for(let i=1;i<=24;i++){const t=i/24,u=1-t;p.push([u*u*u*VX+3*u*u*t*c1[0]+3*u*t*t*c2[0]+t*t*t*P3[0],u*u*u*2296+3*u*u*t*c1[1]+3*u*t*t*c2[1]+t*t*t*P3[1]])}
  const e=[-12.1-0.2953*1232,2316.6+0.9554*1232];p.push(e);return pline(p)})();
function viaduct(pl,s0,s1,piers=true,y=0){const L=s1-s0,n=Math.max(1,Math.ceil(L/4));const deck=SQ(M.concrete),par=SQ(M.concrete);deck.cast=true;par.cast=true;
  deck.ext(pl,s0,s1,0,9.0,11.97+y,0.55,4,null,4);deck.ext(pl,s0,s1,0,5.4,10.5+y,1.5,4,null,4);for(const o of [-4.38,4.38])par.ext(pl,s0,s1,o,0.25,12.5+y,1.0,4,null,4);
  for(let s=s0;s<s1;s+=2.5){const q=pl.at(s);for(const o of [-4.38,4.38]){const p=pl.pt(s,o);put('post',G.box,M.metal,p[0],14.0+y,p[1],q.ry,0.06,1.0,0.06)}}
  for(const o of [-4.38,4.38]){const r=SQ(M.metal);r.ext(pl,s0,s1,o,0.07,14.47+y,0.07,4,null,4);r.done()}
  for(const o of [-1.7,1.7]){const tr=SQ(km(0x5a524a));tr.ext(pl,s0,s1,o,2.6,12.52+y,0.18,4,null,4);tr.done();for(const r of [-0.72,0.72]){const rl=SQ(km(0x8a8d90));rl.ext(pl,s0,s1,o+r,0.08,12.7+y,0.14,4,null,4);rl.done()}}
  if(piers)for(let s=s0+15;s<s1-5;s+=31){const p=pl.pt(s,0),q=pl.at(s);const g=new THREE.CylinderGeometry(1.0,1.1,9.3,24);g.translate(p[0],4.65,p[1]);add(g,M.concrete);
    put('vCap',G.box,M.concrete,p[0],10.1,p[1],q.ry,6.8,1.6,2.5);put('vCap2',G.box,M.concrete,p[0],9.0,p[1],q.ry,3.4,0.7,2.3);put('vPl',G.cyl,M.concrete,p[0],0.45,p[1],0,2.7,0.5,2.7);put('vHz',G.cyl,M.hazard,p[0],1.15,p[1],0,2.26,0.9,2.26);put('vPipe',G.cyl,km(0x3c3f42),p[0]+0.9,5.2,p[1]+0.6,0,0.2,10.4,0.2)}
  deck.done();par.done()}
viaduct(VPATH,0,VPATH.L-2);
{const ADS2=[['INVEST SMART','START YOUR SIP TODAY','#c62828'],['DREAM HOMES','SECTOR 58 · READY TO MOVE','#1d4fa0'],['MEGA SALE','UPTO 50% OFF','#e65100'],['CAREER INSTITUTE','ADMISSIONS OPEN','#2e7d32']];
 for(let s=VPATH.L-1250;s<VPATH.L-80;s+=62){const q=VPATH.at(s),p=VPATH.pt(s,0),a=ADS2[((s/62)|0)%ADS2.length];for(const sd of [-1,1]){const ry=q.ry+(sd>0?0:Math.PI),x=p[0]+q.dx*sd*1.25,z=p[1]+q.dz*sd*1.25;
   const ai=((s/62)|0)%ADS2.length;put('adB',G.box,km(0x2b2b2b),x,4.4,z,ry,2.6,3.6,0.2);put('ad'+ai,PLANE1,csign('ad'+ai,a[0]+'\n\n'+a[1],'#ffffff',a[2],'bold 40px Helvetica,Arial,sans-serif',0.72),x+q.dx*sd*0.12,4.4,z+q.dz*sd*0.12,ry,2.4,3.3,1)}}}
{const A=RS.A.pl,end=VPATH.pt(VPATH.L-2,0);for(const o of [-1.7,1.7]){const p=VPATH.pt(VPATH.L-3,o);put('buffer',G.box,M.red,p[0],13.2,p[1],VPATH.at(VPATH.L).ry,2.2,0.9,0.6)}
 depotLinks()}
// Depot connectors, traced from OSM ways 486368159+1183378528 (west) and 392109914+1183378529 (east). These are single-track viaducts from the yard west of AIT Chowk.
//  - West: runs beside the main line on hammerhead cap extensions, then merges near s 470.
//  - East: crosses the ring, swings out over the SB service road on portal frames, then merges back at s 440.
//  - The OSM main line sits about 5 m west of our median line, so OSM points shift 5 m east (ramped in over the junction).
function depotLinks(){const O=[-12.1,2316.6],D=[-0.2953,0.9554],E=[0.9554,0.2953],[rcx,rcz]=ROUTE.ring,A=RS.A.pl;
 const sA=p=>(p[0]-O[0])*D[0]+(p[1]-O[1])*D[1],tA=p=>-((p[0]-O[0])*E[0]+(p[1]-O[1])*E[1]),onA=(s,t)=>[O[0]+D[0]*s-E[0]*t,O[1]+D[1]*s-E[1]*t];
 const xf=p=>{const w=Math.max(0,Math.min(1,(sA(p)+40)/100));return [p[0]+E[0]*5*w,p[1]+E[1]*5*w]};
 const cr=(P,step=3)=>{const out=[];for(let i=0;i<P.length-1;i++){const p0=P[Math.max(0,i-1)],p1=P[i],p2=P[i+1],p3=P[Math.min(P.length-1,i+2)],n=Math.max(1,Math.ceil(Math.hypot(p2[0]-p1[0],p2[1]-p1[1])/step));
   for(let k=0;k<n;k++){const t=k/n,t2=t*t,t3=t2*t;out.push([0,1].map(j=>0.5*(2*p1[j]+(-p0[j]+p2[j])*t+(2*p0[j]-5*p1[j]+4*p2[j]-p3[j])*t2+(-p0[j]+3*p1[j]-3*p2[j]+p3[j])*t3)))}}out.push(P[P.length-1]);return out};
 const W=[[-298.4,2117.8],[-274.6,2134.6],[-177.5,2201.9],[-138.7,2227.9],[-129.6,2234.0],[-87.7,2264.5],[-80.4,2270.4],[-76.0,2274.5],[-69.4,2281.3],[-64.0,2287.4],[-58.6,2295.1],[-53.6,2303.0],[-50.2,2310.9],[-47.8,2316.3],[-45.5,2324.1],[-43.8,2329.8],[-42.1,2339.0],[-40.8,2352.7],[-41.3,2363.0],[-42.0,2373.6],[-44.1,2383.4],[-61.2,2436.1],[-129.3,2652.0],[-148.8,2734.0]].map(xf).concat([onA(468,1.7)]);
 const Eo=[[-288.7,2087.9],[-280.2,2097.9],[-268.1,2111.1],[-228.8,2147.9],[-209.6,2166.0],[-187.2,2186.6],[-176.1,2197.1],[-166.5,2204.6],[-159.2,2210.0],[-94.1,2255.9],[-64.0,2276.1],[-53.3,2284.0],[-45.9,2290.4],[-39.4,2297.7],[-31.9,2307.1],[-27.5,2313.5],[-21.8,2323.0],[-18.4,2330.5],[-12.4,2350.1],[-10.5,2361.6],[-9.5,2374.2],[-9.9,2384.5],[-10.6,2393.9],[-12.7,2404.3],[-16.4,2415.6],[-20.0,2425.5],[-26.0,2439.5],[-42.1,2474.5],[-63.2,2518.4],[-81.6,2559.2],[-88.1,2575.8],[-115.6,2655.5],[-144.9,2734.7]].map(xf).concat([onA(462,-1.7)]);
 const arm=pline([[rcx-36,rcz-14],[-70,2292],[-110,2286]]),LK=[];
 const pierOK=p=>Math.hypot(p[0]-rcx,p[1]-rcz)>46&&Math.abs(arm.proj(p[0],p[1]).t)>9.5;
 for(const raw of [W,Eo]){const pl=pline(cr(raw)),y=-0.03,L=pl.L;LK.push(pl);
  const deck=SQ(M.concrete),par=SQ(M.concrete);deck.cast=true;par.cast=true;
  deck.ext(pl,0,L,0,5.2,11.97+y,0.55,4,null,3);deck.ext(pl,0,L,0,3.0,10.5+y,1.5,4,null,3);
  // inner parapet stops where the connector deck runs into the main deck
  const near=s=>{const p=pl.pt(s,0),a=sA(p);return a>330&&Math.abs(tA(p))<7.4};
  for(const o of [-2.45,2.45]){let a=null;for(let s=0;s<=L;s+=2){const ok=!(near(s)&&Math.abs(tA(pl.pt(s,o)))<Math.abs(tA(pl.pt(s,0))));if(ok&&a===null)a=s;if((!ok||s+2>L)&&a!==null){par.ext(pl,a,Math.min(s,L),o,0.25,12.5+y,1.0,4,null,3);a=null}}}
  const tr=SQ(km(0x5a524a));tr.ext(pl,0,L,0,2.6,12.52+y,0.18,4,null,3);tr.done();for(const r of [-0.72,0.72]){const rl=SQ(km(0x8a8d90));rl.ext(pl,0,L,r,0.08,12.7+y,0.14,4,null,3);rl.done()}
  for(let s=1;s<L;s+=2.5){const q=pl.at(s);for(const o of [-2.45,2.45]){const p=pl.pt(s,o);if(near(s)&&Math.abs(tA(p))<Math.abs(tA(pl.pt(s,0))))continue;put('post',G.box,M.metal,p[0],14.0+y,p[1],q.ry,0.06,1.0,0.06)}}
  {const p=pl.pt(0.5,0),q=pl.at(0.5);put('vAbut',G.box,M.concrete,p[0],6.2,p[1],q.ry,5.6,12.4,2.4)}
  // piers: single column off the carriageways, portal frame straddling a carriageway / service road, nothing where the main line's hammerhead carries the deck
  for(let s=14;s<L-12;s+=27){const p=pl.pt(s,0),q=pl.at(s),a=sA(p),t=tA(p),at=Math.abs(t),sg=Math.sign(t)||1;
   if(a>85&&at<10.5)continue;
   if(a>25&&a<520&&at<31){const safe=at<=5.2||(at>=17.3&&at<=20.7)||at>=27.8;
     if(!safe){const [t1,t2]=at<17?[4.8,19]:[19,29.6],qa=A.at(A.proj(p[0],p[1]).s),L1=onA(a,sg*t1),L2=onA(a,sg*t2),c=onA(a,sg*(t1+t2)/2);
       for(const l of [L1,L2]){put('vPortL',G.box,M.concrete,l[0],4.6,l[1],qa.ry,1.3,9.2,1.3);put('vHz',G.cyl,M.hazard,l[0],1.0,l[1],0,1.9,0.8,1.9);put('vPl',G.cyl,M.concrete,l[0],0.3,l[1],0,2.2,0.6,2.2)}
       put('vPortB',G.box,M.concrete,c[0],9.8,c[1],qa.ry,t2-t1+1.6,1.4,1.9);continue}}
   if(!pierOK(p))continue;
   put('cPier',G.cyl,M.concrete,p[0],4.6,p[1],0,1.7,9.2,1.7);put('vCap',G.box,M.concrete,p[0],9.8,p[1],q.ry,4.4,1.4,2.2);put('vPl',G.cyl,M.concrete,p[0],0.3,p[1],0,2.6,0.6,2.6);put('vHz',G.cyl,M.hazard,p[0],1.0,p[1],0,1.9,0.8,1.9)}
  deck.done();par.done()}
 // hammerhead extensions on the main-line piers wherever a connector deck runs alongside
 for(let s=15;s<VPATH.L-5;s+=31){const p=VPATH.pt(s,0),a=sA(p);if(a<85||a>470)continue;const q=VPATH.at(s);
  for(const pl of LK){const m=pl.proj(...onA(a,0)),cp=pl.pt(m.s,0),t=tA(cp);if(Math.abs(sA(cp)-a)>4||Math.abs(t)>10.5||Math.abs(t)<3.6)continue;
   const sg=Math.sign(t),w=Math.abs(t)+2.0-3.0,c=onA(a,sg*(3.0+w/2));put('vCapX',G.box,M.concrete,c[0],10.1,c[1],q.ry,w,1.6,2.5);put('vCapX2',G.box,M.concrete,c[0],9.0,c[1],q.ry,w*0.7,0.7,2.2)}}
}
// Sector 55-56 station: concourse bridge over the whole road (pink/cream walls, blue name band), white barrel roof over the platforms, stair + lift wings on both footpaths
{const pl=VPATH,sm=pl.proj(...RS.A.pl.pt(888,0)).s,ry=pl.at(sm).ry,A=RS.A.pl;const at=(s,t)=>RS.A.pl.pt(888+s,t);
 const pink=lam({color:0xe7c3b5}),cream=lam({color:0xefe6d6}),blueB=lam({color:0x2d3f8f});
 const ob=(s,t,w,h,d,y,m)=>{const p=at(s,t);box(w,h,d,p[0],y,p[1],m,true,4,4,ry)};
 ob(0,0,64,4.6,48,8.0,cream);ob(0,-32.1,0.4,4.6,48,8.0,pink);ob(0,32.1,0.4,4.6,48,8.0,pink);
 for(const t of [-31,31]){for(let s=-20;s<=20;s+=5){const p=at(s,t);put('stnWin',G.box,M.glassDark,p[0],8.6,p[1],ry,0.12,1.6,2.8)}}
 for(const sgn of [-1,1]){const p=at(sgn*24.2,0);box(64,1.2,0.3,p[0],9.6,p[1],blueB,false,4,4,ry);}
 {const p=at(-24.4,0);sign('सेक्टर 55-56     Sector 55-56',p[0],9.6,p[1],ry+Math.PI,30,1.0,'#ffffff',null,'bold 64px sans-serif');const p2=at(24.4,0);sign('Sector 55-56     सेक्टर 55-56',p2[0],9.6,p2[1],ry,30,1.0,'#ffffff',null,'bold 64px sans-serif')}
 for(const t of [-18.7,-4,4,18.7])for(const s of [-18,0,18]){const p=at(s,t);const g=new THREE.CylinderGeometry(0.8,0.8,5.7,16);g.translate(p[0],2.85,p[1]);add(g,M.concrete)}
 {const g=new THREE.CylinderGeometry(14,14,92,36,1,true,Math.PI/2,Math.PI);g.rotateX(Math.PI/2);g.scale(1,0.38,1);const p=at(0,0);const m=add(g,roofW);m.position.set(p[0],16.2,p[1]);m.rotation.y=ry;
   for(let s=-44;s<=44;s+=6){const tg=new THREE.TorusGeometry(14.1,0.16,6,24,Math.PI);tg.scale(1,0.38,1);const q=at(s,0);const mm=add(tg,M.metal,false);mm.position.set(q[0],16.2,q[1]);mm.rotation.y=ry}}
 ob(0,0,24,0.4,92,13.0,M.concrete);for(const t of [-10.5,10.5])ob(0,t,3.2,1.0,80,13.7,cream);
 for(const t of [-36,36]){ob(-6,t,8,15,10,7.5,pink);ob(-6,t+Math.sign(t)*4.05,0.1,9,6,8,M.glassDark);ob(10,t,6,1.2,18,5.6,cream);for(let i=0;i<14;i++){const p=at(4+i*0.9,t);box(4.6,0.18,0.9,p[0],0.25+i*0.38,p[1],M.concrete,true,4,4,ry)}
   const p=at(10,t);const g=new THREE.BoxGeometry(6.6,0.15,20);g.rotateX(0.06);g.rotateY(ry);g.translate(p[0],7.2,p[1]);add(g,roofW)}
 label('Sector 55-56 Metro',...at(0,0).slice(0,1),26,at(0,0)[1])}

// ---- HT pylons at the Ghata substation (Street View + satellite)
function pylon(x,z,ry,h=36){const legs=[[-1,-1],[1,-1],[1,1],[-1,1]],b=4,tp=1.0,c=Math.cos(ry),s=Math.sin(ry),W=(lx,lz)=>[x+lx*c+lz*s,z-lx*s+lz*c];
  for(const [lx,lz] of legs){const p0=W(lx*b,lz*b),p1=W(lx*tp,lz*tp),dx=p1[0]-p0[0],dz=p1[1]-p0[1],L=Math.hypot(dx,dz,h);_o.position.set((p0[0]+p1[0])/2,h/2,(p0[1]+p1[1])/2);_o.lookAt(p1[0],h,p1[1]);_o.rotateX(Math.PI/2);_o.scale.set(0.22,L,0.22);_o.updateMatrix();const pl=pools.pylL||(pools.pylL={geo:G.box,mat:km(0x9aa0a4),m:[],c:[]});pl.m.push(_o.matrix.clone());pl.c.push(undefined)}
  for(let y=4;y<h;y+=4){const f=1-(y/h),w=(tp+(b-tp)*f)*2;for(const [lx,lz,rot] of [[0,1,0],[0,-1,0],[1,0,1],[-1,0,1]]){const p=W(lx*w/2,lz*w/2);put('pylH',G.box,km(0x9aa0a4),p[0],y,p[1],ry+(rot?Math.PI/2:0),w,0.12,0.12)}}
  for(const [y,w] of [[h-8,14],[h-3,11],[h+1,6]]){const p=W(0,0);put('pylA',G.box,km(0x9aa0a4),p[0],y,p[1],ry,w,0.4,0.6);for(const sd of [-1,1]){const q=W(sd*w/2,0);put('pylI',G.cyl,km(0xc9d2c9),q[0],y-1.0,q[1],0,0.25,1.6,0.25)}}
  return [W(-7,0),W(7,0),W(-5.5,0),W(5.5,0)]}
{const P2=[[-905,4672,0.05],[-660,4662,0.05],[-410,4650,0.06],[-160,4638,0.06]].map(([x,z,r])=>pylon(x,z,r,38));const lm2=new THREE.LineBasicMaterial({color:0x2a2a2a});   // HT line along the south side of Archview Dr (Street View)
 for(let i=0;i<P2.length-1;i++)for(let k=0;k<2;k++){const a=P2[i][k],b=P2[i+1][k],pts=[];for(let u=0;u<=16;u++){const f=u/16;pts.push(new THREE.Vector3(a[0]+(b[0]-a[0])*f,29-Math.sin(f*Math.PI)*6,a[1]+(b[1]-a[1])*f))}scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),lm2))}}
{const P=[[-425,3545,0.3],[-345,3540,0.1],[-395,3612,0.2],[-330,3618,0.05],[-470,3540,0.3]].map(([x,z,r])=>pylon(x,z,r));
 const lm=new THREE.LineBasicMaterial({color:0x2a2a2a});for(const [i,j] of [[4,0],[0,1],[2,3],[0,2],[1,3]])for(let k=0;k<2;k++){const a=P[i][k],b=P[j][k],pts=[];for(let u=0;u<=12;u++){const f=u/12;pts.push(new THREE.Vector3(a[0]+(b[0]-a[0])*f,27-Math.sin(f*Math.PI)*4,a[1]+(b[1]-a[1])*f))}scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),lm))}
 // substation: gravel yard, gantries, transformers behind a chain-link fence
 quad(-552,-360,3640,3790,0.03,lam({map:tex(128,128,(g,w,h)=>{g.fillStyle='#8f8a82';g.fillRect(0,0,w,h);speckle(g,w,h,6000,['rgba(40,40,40,.4)','rgba(230,230,220,.35)'],1,2)})}),4);
 for(let x=-540;x<-370;x+=18)for(let z=3655;z<3780;z+=22){put('ssG',G.box,km(0xa7adb0),x,5,z,0,0.3,10,0.3);put('ssG',G.box,km(0xa7adb0),x+8,5,z,0,0.3,10,0.3);put('ssB',G.box,km(0xa7adb0),x+4,9.8,z,0,8.4,0.3,0.3);if(R()<0.5){put('ssT',G.box,km(0x6f7a72),x+4,1.6,z+8,0,4,3.2,3);put('ssF',G.box,km(0x4b5350),x+4,3.6,z+8,0,4.4,0.8,0.4)}}
 label('Ghata Substation',-460,20,3700)}

// ---- North of the Grand Arch (Esri imagery): keekar scrub woodland along the Ghata nala (stagnant algae-green water, mud banks),
//      a duckweed pond, the Ghata bundh lobe, an HT line on lattice towers, dirt tracks, a whitewashed plot wall, labour-quarter sheds.
//      Tree / bush positions are sampled from the satellite canopy by ganorth.py.
/*__GANORTH__*/
{const cr=(P,step=3)=>{const out=[];for(let i=0;i<P.length-1;i++){const p0=P[Math.max(0,i-1)],p1=P[i],p2=P[i+1],p3=P[Math.min(P.length-1,i+2)],n=Math.max(1,Math.ceil(Math.hypot(p2[0]-p1[0],p2[1]-p1[1])/step));
   for(let k=0;k<n;k++){const t=k/n,t2=t*t,t3=t2*t;out.push(p1.map((_,j)=>0.5*(2*p1[j]+(-p0[j]+p2[j])*t+(2*p0[j]-5*p1[j]+4*p2[j]-p3[j])*t2+(-p0[j]+3*p1[j]-3*p2[j]+p3[j])*t3)))}}out.push(P[P.length-1]);return out};
 const tri=(a,n)=>{const o=[];for(let i=0;i<a.length;i+=n)o.push(a.slice(i,i+n));return o};
 const vr=(P,y,mat,pad=0)=>{const pos=[],uv=[],idx=[];for(let i=0;i<P.length;i++){const a=P[Math.max(0,i-1)],c=P[Math.min(P.length-1,i+1)];let dx=c[0]-a[0],dz=c[1]-a[1];const L=Math.hypot(dx,dz)||1;dx/=L;dz/=L;const w=(P[i][2]||4)/2+pad,l=[P[i][0]-dz*w,P[i][1]+dx*w],r=[P[i][0]+dz*w,P[i][1]-dx*w];
   pos.push(l[0],y,l[1],r[0],y,r[1]);uv.push(l[0]/6,l[1]/6,r[0]/6,r[1]/6)}for(let i=0;i<P.length-1;i++){const k=i*2;idx.push(k,k+1,k+2,k+1,k+3,k+2)}
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return add(g,mat,false,true)};
 const poly=(P,y,mat)=>{const sh=new THREE.Shape(P.map(q=>new THREE.Vector2(q[0],-q[1])));const g=new THREE.ShapeGeometry(sh,12);g.rotateX(-Math.PI/2);g.translate(0,y,0);worldUV(g,6,6);return add(g,mat,false,true)};
 const water=new THREE.MeshStandardMaterial({color:0x222b18,roughness:0.16,metalness:0,envMapIntensity:0.32,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,side:THREE.DoubleSide});GLASSES.push(water);
 const scum=lam({map:tex(256,256,(g,w,h)=>{g.clearRect(0,0,w,h);blotch(g,w,h,26,'rgba(92,118,52,.55)',10,46);blotch(g,w,h,60,'rgba(120,150,70,.45)',3,12);speckle(g,w,h,5000,['rgba(150,190,90,.6)','rgba(60,70,40,.5)'],1,3)}),transparent:true,opacity:0.9,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4});
 const weed=lam({map:tex(256,256,(g,w,h)=>{g.fillStyle='#7c9c52';g.fillRect(0,0,w,h);speckle(g,w,h,14000,['rgba(160,200,100,.6)','rgba(70,100,40,.5)','rgba(200,220,140,.4)'],1,3);blotch(g,w,h,12,'rgba(40,60,30,.25)',8,24)}),polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4});
 const mud=lam({map:tex(256,256,(g,w,h)=>{g.fillStyle='#6e604b';g.fillRect(0,0,w,h);blotch(g,w,h,30,'rgba(40,35,25,.25)',8,40);speckle(g,w,h,9000,['rgba(150,135,105,.35)','rgba(30,28,20,.35)','rgba(90,110,50,.3)'],1,3)}),polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
 const dirtM=lam({map:T.dirt,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
 // scrubland ground: khaki dry grass with bare patches, dark leaf-litter shade under every canopy (drawn from the tree list),
 // faded out at the edges and cut away over the Grand Arch compound
 {const X0=-300,X1=460,Z0=3800,Z1=4420,cw=1024,ch=Math.round(1024*(Z1-Z0)/(X1-X0)),sx=cw/(X1-X0),sz=ch/(Z1-Z0);
  const gt=tex(cw,ch,(g,w,h)=>{g.fillStyle='#8f8a5a';g.fillRect(0,0,w,h);blotch(g,w,h,260,'rgba(150,130,90,.22)',8,40);blotch(g,w,h,200,'rgba(90,110,50,.22)',8,46);speckle(g,w,h,60000,['rgba(60,55,35,.25)','rgba(190,175,130,.25)','rgba(80,100,40,.25)'],1,2);
    for(const [x,z,sc] of tri(GAN.trees,3)){const cx=(x-X0)*sx,cz=(z-Z0)*sz,r=5.2*sc*sx,gr=g.createRadialGradient(cx,cz,0,cx,cz,r);gr.addColorStop(0,'rgba(38,44,22,.75)');gr.addColorStop(0.7,'rgba(48,56,28,.45)');gr.addColorStop(1,'rgba(60,66,34,0)');g.fillStyle=gr;g.fillRect(cx-r,cz-r,2*r,2*r)}
    for(const [x,z] of tri(GAN.bush,2)){const cx=(x-X0)*sx,cz=(z-Z0)*sz;g.fillStyle='rgba(70,80,40,.35)';g.beginPath();g.arc(cx,cz,1.6*sx,0,7);g.fill()}
    g.globalCompositeOperation='destination-out';const F=34;
    for(let i=0;i<F;i++){const a=(1-i/F);g.fillStyle=`rgba(0,0,0,${0.09*a})`;g.fillRect(0,0,w,i*sz);g.fillRect(0,h-i*sz,w,i*sz);g.fillRect(0,0,i*sx,h);g.fillRect(w-i*sx,0,i*sx,h)}
    for(let i=0;i<10;i++){const e=(10-i)*1.2;g.fillStyle='rgba(0,0,0,.25)';g.fillRect((-124-X0-e)*sx,(4234-Z0-e)*sz,(358+2*e)*sx,(Z1-4234+2*e)*sz)}
    g.fillStyle='#000';g.fillRect((-124-X0)*sx,(4234-Z0)*sz,358*sx,(Z1-4234)*sz)});
  gt.wrapS=gt.wrapT=THREE.ClampToEdgeWrapping;gt.anisotropy=8;
  const gm=new THREE.MeshLambertMaterial({map:gt,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
  const g=new THREE.PlaneGeometry(X1-X0,Z1-Z0);g.rotateX(-Math.PI/2);g.translate((X0+X1)/2,0.012,(Z0+Z1)/2);const m=add(g,gm,false,true);m.renderOrder=-1}
 // nala + bundh lobe: mud bank strip, water, a scum film on the slow stretches; ponds with duckweed
 for(const key of ['nala','lobe']){const P=cr(tri(GAN[key],3));vr(P,0.02,mud,4.5);vr(P,0.045,water,0);vr(P.filter((_,i)=>i%2===0),0.05,scum,-2)}
 for(const key of ['pond','pond2']){const P=tri(GAN[key],2);const c=P.reduce((a,q)=>[a[0]+q[0]/P.length,a[1]+q[1]/P.length],[0,0]);poly(P.map(q=>[c[0]+(q[0]-c[0])*1.12,c[1]+(q[1]-c[1])*1.12]),0.02,mud);poly(P,0.05,weed)}
 // reeds along the banks
 {const P=cr(tri(GAN.nala,3),4);for(let i=1;i<P.length-1;i++){const a=P[i-1],c=P[i+1],dx=c[0]-a[0],dz=c[1]-a[1],L=Math.hypot(dx,dz);for(const sd of [-1,1]){if(R()<0.35)continue;const w=P[i][2]/2+0.5+R()*2.5,x=P[i][0]+sd*(-dz/L)*w,z=P[i][1]+sd*(dx/L)*w;put('hedge',LEAFCARD,M.hedgeCard,x,0.7,z,R()*6,1.2+R()*1.6,0.9+R()*0.8,1.2+R()*1.6,[0x6f8a3a,0x8a9a4a,0x5d7a30][(R()*3)|0])}}}
 // woodland (keekar scrub) + understorey + scattered bushes on the open land
 for(const [x,z,s] of tri(GAN.trees,3)){tree(x,z,s,false);if(R()<0.5){const a=R()*6.28;put('hedge',LEAFCARD,M.hedgeCard,x+Math.cos(a)*3,0.55+R()*0.4,z+Math.sin(a)*3,R()*6,1.0+R()*1.5,0.7+R()*0.7,1.0+R()*1.5,[0x4f6e2c,0x5a7a34,0x6b7a3c][(R()*3)|0])}}
 for(const [x,z] of tri(GAN.bush,2))put('hedge',LEAFCARD,M.hedgeCard,x,0.45+R()*0.3,z,R()*6,0.8+R()*1.3,0.5+R()*0.6,0.8+R()*1.3,[0x6b8a3c,0x7a8a46,0x8a8f52,0x5a7a34][(R()*4)|0]);
 // HT line on lattice towers (tower footprints visible in the imagery; angle towers at the bends)
 {const PY=[[-190,3893],[-100,3917.5],[-27.5,3940],[102.5,4077.5],[252.5,4122.5],[329,4180],[405,4232]];
  const A=PY.map((p,i)=>{const a=PY[Math.max(0,i-1)],b=PY[Math.min(PY.length-1,i+1)];return pylon(p[0],p[1],Math.atan2(b[0]-a[0],b[1]-a[1]),36)});
  const lm=new THREE.LineBasicMaterial({color:0x2a2a2a});for(let i=0;i<A.length-1;i++)for(let k=0;k<4;k++){const a=A[i][k],b=A[i+1][k],y=k<2?27:32,pts=[];for(let u=0;u<=16;u++){const f=u/16;pts.push(new THREE.Vector3(a[0]+(b[0]-a[0])*f,y-Math.sin(f*Math.PI)*5,a[1]+(b[1]-a[1])*f))}scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),lm))}}
 // dirt tracks
 for(const [P,w] of [[[[440,3850],[447,3900],[425,3950],[415,4000],[400,4050],[405,4100],[412,4130],[430,4150],[460,4200]],3.2],[[[415,4000],[385,4050],[350,4110]],2.6],[[[290,4150],[340,4140],[390,4135],[425,4137]],2.6],
   [[[352,3935],[318,4045],[285,4150],[250,4245]],3.0],[[[-120,3850],[-130,3950],[-127,4050],[-130,4150],[-135,4250]],3.4],[[[-130,3950],[-80,3930],[-35,3910]],2.6]])ribbon(cr(P,4),w,0.03,dirtM);
 // barbed-wire fence (RCC posts) along the track east of the woodland; whitewashed plot walls with posters, stains and tags
 {const F=pline(cr([[356,3935],[322,4045],[289,4150],[254,4245]],4));for(let s=0;s<F.L;s+=3){const a=F.pt(s,-2.2);put('fnPost',G.box,km(0x9c968a),a[0],0.8,a[1],F.at(s).ry,0.12,1.6,0.12)}
  const lm=new THREE.LineBasicMaterial({color:0x4a4a48});for(const y of [0.5,0.95,1.4]){const pts=[];for(let s=0;s<=F.L;s+=3){const a=F.pt(s,-2.2);pts.push(new THREE.Vector3(a[0],y,a[1]))}scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),lm))}}
 {const wq=SQ(lam({map:wallTex('#efebe2',41)})),cp=SQ(COPING.mat);wq.cast=true;for(const P of [[[285,4160],[372,4188],[460,4217]],[[226,4290],[290,4305],[352,4320]]]){const pl=pline(P);wq.ext(pl,0,pl.L,0,0.23,0,2.3,12,2.3*4);cp.ext(pl,0,pl.L,0,0.32,2.3,0.08,4);
   for(let s=0;s<pl.L;s+=3.2){const a=pl.pt(s,0);put('rwPier',G.box,PIER.mat,a[0],1.22,a[1],pl.at(s).ry,0.36,2.45,0.36)}}wq.done();cp.done()}
 // labour-quarter sheds (brick, corrugated sheet / tarp roofs held down with tyres and bricks)
 {const brick=lam({color:0xb07a5c}),plas=lam({color:0xd8cfbf});const roofs=[0x8d9296,0x7f8a8f,0x2f62a8,0x8a5a3a,0x9aa2a6];
  for(const [x,z,L,ry] of [[60,3878,26,0.25],[85,3872,26,0.25],[110,3866,24,0.25],[64,3895,26,0.25],[89,3889,26,0.25],[114,3883,22,0.25],[70,3912,24,0.25],[95,3906,22,0.25],
    [305,3815,14,0.1],[325,3812,14,0.1],[345,3809,12,0.1],[300,3835,14,0.1],[320,3832,16,0.1],[340,3830,12,0.1],[310,3855,14,0.1],[332,3852,14,0.1]]){
   box(L,2.7,5.4,x,1.35,z,R()<0.5?brick:plas,true,4,4,ry);const rc=roofs[(R()*roofs.length)|0];box(L+0.6,0.12,6.2,x,2.78,z,km(rc),true,4,4,ry);
   const c=Math.cos(ry),s=Math.sin(ry);for(let i=0;i<4;i++){const u=(R()-0.5)*L*0.8,v=(R()-0.5)*4;put('tyre',G.cyl,km(0x202020),x+u*c+v*s,2.95,z-u*s+v*c,0,0.7,0.22,0.7)}
   for(let u=-L/2+2;u<L/2-1;u+=3.5){put('shDoor',G.box,km(0x3d4a5c),x+u*c+2.72*s,1.0,z-u*s+2.72*c,ry,1.0,2.0,0.06)}}}
 label('Ghata nala',100,10,4060)}

// ---- Ghata urban village (dense 2-5 storey plastered brick houses: slab bands, grilled windows, shutters, roof tanks, stair rooms,
//      tarps, rebar stubs), the labour colony (back-to-back one-room tenements under tin sheets) and scattered houses to the south-west.
//      Plots come from ghata.py (traced outlines filled on lane grids wherever the imagery is not vegetation). All instanced, all closed boxes.
/*__GHATA__*/
{const tri=(a,n)=>{const o=[];for(let i=0;i<a.length;i+=n)o.push(a.slice(i,i+n));return o};
 const facade=(F,seed)=>{const rr=mulberry(seed);return tex(256,64*F,(g,w,h)=>{g.fillStyle='#ffffff';g.fillRect(0,0,w,h);
   for(let i=0;i<2500;i++){const v=rr()<0.5?0:255;g.fillStyle=`rgba(${v},${v},${v},${0.04+rr()*0.05})`;g.fillRect(rr()*w,rr()*h,1+rr()*3,1+rr()*3)}
   for(let f=0;f<F;f++){const y0=h-(f+1)*64;g.fillStyle='rgba(0,0,0,.2)';g.fillRect(0,y0+60,w,4);
     if(f===0&&F>1&&rr()<0.55){g.fillStyle='#707478';g.fillRect(16,y0+14,100,48);g.fillStyle='rgba(0,0,0,.28)';for(let k=0;k<48;k+=4)g.fillRect(16,y0+14+k,100,1);g.fillStyle='#4a3a2c';g.fillRect(150,y0+16,40,46)}
     else{const n=2+((rr()*2)|0);for(let k=0;k<n;k++){const x=18+k*(w-36)/n+((w-36)/n-46)/2;g.fillStyle='#e9e4da';g.fillRect(x-4,y0+12,54,36);g.fillStyle='#2b3137';g.fillRect(x,y0+16,46,28);g.fillStyle='rgba(170,185,200,.35)';g.fillRect(x+2,y0+18,20,24);
       g.strokeStyle='#1c1e21';g.lineWidth=2;for(let bx=x+6;bx<x+46;bx+=7){g.beginPath();g.moveTo(bx,y0+16);g.lineTo(bx,y0+44);g.stroke()}if(rr()<0.3){g.fillStyle='#dcdcd7';g.fillRect(x+48,y0+22,16,12);g.fillStyle='#9a9a96';g.fillRect(x+50,y0+24,12,1)}}
       if(f>0&&rr()<0.35){g.fillStyle='rgba(30,30,30,.55)';g.fillRect(10,y0+40,w-20,2);for(let bx=12;bx<w-10;bx+=9)g.fillRect(bx,y0+40,2,22)}}   // balcony grille
     g.fillStyle='rgba(60,50,35,.12)';g.fillRect(0,y0+52,w,12)}
   const gr=g.createLinearGradient(0,h-30,0,h);gr.addColorStop(0,'rgba(70,55,40,0)');gr.addColorStop(1,'rgba(70,55,40,.45)');g.fillStyle=gr;g.fillRect(0,h-30,w,30);
   for(let i=0;i<8;i++){const x=rr()*w,sg=g.createLinearGradient(0,0,0,h*0.5);sg.addColorStop(0,'rgba(40,40,40,.22)');sg.addColorStop(1,'rgba(40,40,40,0)');g.fillStyle=sg;g.fillRect(x,0,3+rr()*5,h*0.5)}
   if(rr()<0.3){g.fillStyle=['#b3131b','#1c3f8a','#111','#1b5e20'][(rr()*4)|0];g.font='bold 14px sans-serif';g.fillText(['JAI MATA DI','ROOM FOR RENT','KIRANA STORE','TAILOR','MOBILE REPAIR','SHARMA SWEETS','PG AVAILABLE','DR. YADAV CLINIC','TENT HOUSE','ATTA CHAKKI'][(rr()*10)|0],20,h-6)}})};
 const MV=[null];for(let f=1;f<=5;f++)MV.push([0,1,2].map(v=>lam({map:facade(f,70+f+v*17)})));
 const roomT=tex(128,96,(g,w,h)=>{g.fillStyle='#ffffff';g.fillRect(0,0,w,h);speckle(g,w,h,900,['rgba(0,0,0,.08)','rgba(255,255,255,.3)'],1,3);g.fillStyle='#3e4650';g.fillRect(14,28,34,68);g.fillStyle='#2b3137';g.fillRect(70,36,32,24);
   g.strokeStyle='#1c1e21';g.lineWidth=2;for(let x=74;x<102;x+=6){g.beginPath();g.moveTo(x,36);g.lineTo(x,60);g.stroke()}const gr=g.createLinearGradient(0,h-26,0,h);gr.addColorStop(0,'rgba(70,55,40,0)');gr.addColorStop(1,'rgba(70,55,40,.5)');g.fillStyle=gr;g.fillRect(0,h-26,w,26)});
 const tinT=tex(128,128,(g,w,h)=>{g.fillStyle='#ffffff';g.fillRect(0,0,w,h);for(let x=0;x<w;x+=6){g.fillStyle='rgba(0,0,0,.18)';g.fillRect(x,0,2,h)}blotch(g,w,h,10,'rgba(120,70,40,.22)',6,20);g.fillStyle='rgba(0,0,0,.25)';g.fillRect(0,62,w,2)});
 // lanes and yards: dusty broken concrete / packed earth under the whole village and colony (covers the lawn-green ground)
 {const lane=lam({map:tex(256,256,(g,w,h)=>{g.fillStyle='#a49a88';g.fillRect(0,0,w,h);blotch(g,w,h,40,'rgba(120,105,85,.3)',8,40);blotch(g,w,h,14,'rgba(70,65,60,.25)',6,20);speckle(g,w,h,9000,['rgba(60,55,45,.3)','rgba(220,210,190,.3)'],1,3)}),polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
  for(const k of ['vill','col','col2']){const P=tri(GHV[k],2);const sh=new THREE.Shape(P.map(q=>new THREE.Vector2(q[0],-q[1])));const g=new THREE.ShapeGeometry(sh);g.rotateX(-Math.PI/2);g.translate(0,0.016,0);worldUV(g,8,8);add(g,lane,false,true)}}
 const MR=lam({map:roomT}),MT=lam({map:tinT}),MW=lam({color:0xffffff}),roofC=km(0x9b968c),tank=km(0x1c1e21);
 const PAL=[0xf1ede4,0xe8c9c0,0xf0d9b5,0xcfe0d0,0xc9dbe8,0xf2e6a8,0xe0b98a,0xeae2cf,0xb87458,0xd9d2c4,0xe7d3e6,0xf4efe6];
 const TIN=[0x5a5f66,0x6b7076,0x8e9398,0xd8dadb,0x2f62a8,0x8a5a3a,0x4a4f55];
 const at=(cx,cz,ry,u,v)=>{const c=Math.cos(ry),s=Math.sin(ry);return [cx+u*c+v*s,cz-u*s+v*c]};
 for(const [cx,cz,w,d,ry,F,ty] of tri(GHV.h,7)){
  if(ty===1){const H=2.8;put('ghRm',G.box,MR,cx,H/2,cz,ry,w,H,d,PAL[(R()*PAL.length)|0]);put('ghAO',AOF_G,AOF_M,cx,0.045,cz,ry,w,1,d);put('ghTin',G.box,MT,cx,H+0.06,cz,ry,w+0.5,0.08,d+0.5,TIN[(R()*TIN.length)|0]);continue}
  const H=F*3.0,col=PAL[(R()*PAL.length)|0];{const vv=(R()*3)|0;put('ghB'+F+'_'+vv,G.box,MV[F][vv],cx,H/2,cz,ry,w,H,d,col)}put('ghAO',AOF_G,AOF_M,cx,0.045,cz,ry,w,1,d);put('ghRoof',G.box,roofC,cx,H+0.1,cz,ry,w+0.16,0.2,d+0.16);
  const ph=R()<0.8?0.9:0.15;for(const [u,v,sx,sz] of [[0,-d/2,w+0.16,0.15],[0,d/2,w+0.16,0.15],[-w/2,0,0.15,d],[w/2,0,0.15,d]]){const p=at(cx,cz,ry,u,v);put('ghPar',G.box,MW,p[0],H+0.2+ph/2,p[1],ry,sx,ph,sz,col)}
  if(R()<0.75){const p=at(cx,cz,ry,(R()-0.5)*(w-2.5),(R()-0.5)*(d-2.5));put('ghTank',G.cyl,tank,p[0],H+0.85,p[1],0,1.1,1.3,1.1);if(R()<0.4){const q=at(cx,cz,ry,(R()-0.5)*(w-2.5),(R()-0.5)*(d-2.5));put('ghTank',G.cyl,tank,q[0],H+0.85,q[1],0,0.9,1.1,0.9)}}
  if(R()<0.5){const sx=R()<0.5?-1:1,sz=R()<0.5?-1:1,p=at(cx,cz,ry,sx*(w/2-1.5),sz*(d/2-1.7));put('ghStair',G.box,MV[1][0],p[0],H+0.2+1.25,p[1],ry,2.8,2.5,3.2,col);put('ghRoof',G.box,roofC,p[0],H+2.8,p[1],ry,3.0,0.15,3.4)}
  if(R()<0.15){const p=at(cx,cz,ry,(R()-0.5)*(w-4),(R()-0.5)*(d-4));put('ghTarp',G.box,km(0x2f62a8),p[0],H+0.32,p[1],ry+R()*0.6,2.5+R()*2,0.05,2.5+R()*2)}
  if(R()<0.12)for(const [su,sv] of [[-1,-1],[1,-1],[1,1],[-1,1]]){const p=at(cx,cz,ry,su*(w/2-0.25),sv*(d/2-0.25));put('ghRebar',G.box,km(0x5a3a2a),p[0],H+0.2+0.7,p[1],0,0.05,1.4,0.05)}
  if(R()<0.2){const p=at(cx,cz,ry,(R()-0.5)*(w-2),(R()-0.5)*(d-2));put('ghDish',G.cyl,km(0xd9d9d6),p[0],H+0.9,p[1],0,0.65,0.06,0.65);put('ghDishP',G.box,M.metal,p[0],H+0.55,p[1],0,0.05,0.7,0.05)}}
 for(const [cx,cz,sd,F] of tri(GHV.c,4)){const ry=GHV.cry,H=2.7*F;put('ghRm',G.box,MR,cx,H/2,cz,ry,3.1,H,3.9,PAL[(R()*PAL.length)|0]);put('ghTin',G.box,MT,cx,H+0.06,cz,ry,3.35,0.08,4.3,TIN[(R()*TIN.length)|0]);
  if(R()<0.25){put('tyre',G.cyl,km(0x202020),cx+(R()-0.5)*2,H+0.18,cz+(R()-0.5)*2,0,0.7,0.22,0.7)}if(R()<0.08){put('ghTank',G.cyl,tank,cx,H+0.7,cz,0,0.9,1.1,0.9)}}
 label('Ghata village',250,40,3600);label('Labour colony',-165,14,3780)}

// ---- buildings along the route (OSM + traced on satellite): merged geometry, every block closed with floor slabs, facade + roof kits
MERGE={};
const clearOf=(x,z)=>{for(const k in RS){const r=RS[k];const pr=r.pl.proj(x,z);if(pr.d<ROUTE.segs[k].hw+0.5&&pr.s>0.5&&pr.s<r.L-0.5)return true}return false};
const towardRoute=c=>{let best=null,bd=1e9;for(const k in RS){const r=RS[k],pr=r.pl.proj(c[0],c[1]);if(pr.d<bd){bd=pr.d;best=r.pl.pt(pr.s,0)}}return best};
const SHOPS=['PROPERTY DEALER','APOLLO PHARMACY','CAFE','SALON','BANK','DENTAL CLINIC','REAL ESTATE','RESTAURANT','MOBILE STORE','BOUTIQUE','OPTICALS','GYM','BAKERY','TRAVEL AGENCY','IMMIGRATION','SPA'];
const ACP=[0xc9cdd1,0x8e9499,0xe9e6df,0x2f4e7a,0x9b4a3a,0xd8c29c,0x5d6b63,0xf0efe9];
function shopBlock(p,F,seed,tw){const rr=mulberry(seed),c=centroid(p),clad=km(ACP[(rr()*ACP.length)|0]),gl=rr()<0.5?M.glassBlue:M.glassDark;banded(p,F,3.6,clad,gl,0.9,0.25,1.4,{kit:'com',ac:0.12,mull:[rr()<0.5?1.2:2.4,0.12],entry:{toward:tw,clear:clearOf}});
  const em=edgeMid(p,tw,0.3),L=8+rr()*6,ry=em[2];const cs=['#c62828','#1565c0','#2e7d32','#f9a825','#6a1b9a','#00838f','#d84315','#37474f'];
  for(let k=0;k<2;k++){const off=(k-0.5)*L*0.9,x=em[0]+Math.cos(ry)*off,z=em[1]-Math.sin(ry)*off,bg=cs[(rr()*cs.length)|0];put('shopFas',G.box,km(parseInt(bg.slice(1),16)),x,3.2,z,ry,L*0.85,1.1,0.25);const si=(rr()*SHOPS.length)|0;put('ss'+si,PLANE1,csign('ss'+si,SHOPS[si],'#ffffff',null,'bold 44px Helvetica,Arial,sans-serif',8),x+Math.sin(ry)*0.14,3.2,z+Math.cos(ry)*0.14,ry,L*0.8,0.9,1)}
  if(rr()<0.5){const x=em[0]+Math.sin(ry)*0.4,z=em[1]+Math.cos(ry)*0.4;put('acpFin',G.box,km(ACP[(rr()*ACP.length)|0]),x,F*3.6/2,z,ry,2.4,F*3.6,0.6)}}
// Ireo Grand View High Street (Dayma Rd west side, Street View Apr 2026): 3-4 storey retail street - glass shopfronts inside a rust-terracotta steel frame,
// white upper band, rooftop pergola, landscaped strip with palms in front; small 11 kV gantry by the road
const HSP=(()=>{const C=RS.C.pl,a=C.proj(-1030,4420).s,b=C.proj(-1050,4596).s;return {a,b,poly:[C.pt(a,34),C.pt(b,34),C.pt(b,72),C.pt(a,72)]}})();
{const C=RS.C.pl,{a,b}=HSP,terr=lam({color:0xa8502f}),FH=4.5,F=3;const p=[C.pt(a,36),C.pt(b,36),C.pt(b,70),C.pt(a,70)];banded(p,F,FH,M.white,M.glassDark,1.0,0.6,1.6,{kit:'com',mull:[2.0,0.12]});
 for(let s=a+2;s<b-1;s+=6){const q=C.at(s),pt=C.pt(s,34.8);put('hsPost',G.box,terr,pt[0],(F*FH+2)/2,pt[1],q.ry,0.5,F*FH+2,0.5)}
 for(let f=1;f<=F;f++){const pl2=pline([C.pt(a,34.8),C.pt(b,34.8)]);const bq=RT.hsB||(RT.hsB=SQ(terr));bq.ext(pl2,0,pl2.L,0,0.6,f*FH-0.3,0.55,4);bq.cast=true}
 {const pl2=pline([C.pt(a,34.2),C.pt(b,34.2)]);const pq=RT.hsP||(RT.hsP=SQ(terr));for(let s=0;s<pl2.L;s+=1.2)pq.ext(pline([pl2.pt(s,-0.1),pl2.pt(s,1.8)]),0,1.9,0,0.12,F*FH+1.6,0.2,2);}
 const cs=['#ffffff','#f5e6c8'];for(let s=a+8;s<b-8;s+=18){const q=C.at(s),pt=C.pt(s,35.4),si=((s|0)%SHOPS.length);put('ss'+si,PLANE1,csign('ss'+si,SHOPS[si],'#ffffff',null,'bold 44px Helvetica,Arial,sans-serif',8),pt[0],FH-0.6,pt[1],q.ry+Math.PI/2,7,0.8,1)}
 {const m=(a+b)/2,q=C.at(m),pt=C.pt(m,34.6);sign('IREO GRAND VIEW HIGH STREET',pt[0],F*FH+0.9,pt[1],q.ry+Math.PI/2,22,1.4,'#f5f1e8','#7a3a22','bold 70px Helvetica,Arial,sans-serif')}
 for(let s=a+4;s<b-4;s+=9){const pt=C.pt(s,30);palm(pt[0],pt[1])}{const gq=SQ(M.grass),pq2=SQ(M.pavers);gq.strip(C,a,b,27.4,33.6,0.07,5,6);pq2.strip(C,a,b,33.6,35.5,0.12,2,6);gq.done();pq2.done()}
 {const g=C.pt(a+25,24.5);for(const o of [-2,2])put('ssG',G.box,km(0xa7adb0),g[0]+o,4,g[1],0,0.3,8,0.3);put('ssB',G.box,km(0xa7adb0),g[0],7.8,g[1],0,4.4,0.3,0.3);put('ssT',G.box,km(0x6f7a72),g[0],1.4,g[1]+1.6,0,2.2,2.4,1.6);put('trfF',G.box,M.hazard,g[0],0.9,g[1]+1.6,0,3.2,0.12,2.4)}
 label('Ireo Grand View High Street',...centroid(p).slice(0,1),26,centroid(p)[1])}
const S56P=[RS.A.pl.pt(SITE56.s0-2,SITE56.t0-6),RS.A.pl.pt(SITE56.s1+2,SITE56.t0-6),RS.A.pl.pt(SITE56.s1+2,SITE56.t1+8),RS.A.pl.pt(SITE56.s0-2,SITE56.t1+8)];
{const p=[RS.A.pl.pt(SITE56.s0+8,SITE56.t0+2),RS.A.pl.pt(SITE56.s1-8,SITE56.t0+2),RS.A.pl.pt(SITE56.s1-8,SITE56.t1),RS.A.pl.pt(SITE56.s0+8,SITE56.t1)],F=5,FH=3.3,cc=centroid(p);
 const conc=km(0xa9a59e);for(let f=0;f<=F;f++){const tri=THREE.ShapeUtils.triangulateShape(p.map(q=>new THREE.Vector2(q[0],q[1])),[]),sl=[];for(const t of tri)for(const k of t)sl.push(p[k][0],f*FH+0.1,p[k][1]);mergeAdd(conc,sl);prism(p,f*FH,0.25,conc,1,null)}
 for(let i=0;i<4;i++){const a=p[i],b=p[(i+1)%4],L=Math.hypot(b[0]-a[0],b[1]-a[1]);for(let s=0;s<=L;s+=4.8){const x=a[0]+(b[0]-a[0])*s/L,z=a[1]+(b[1]-a[1])*s/L;put('cCol',G.box,conc,x,F*FH/2,z,0,0.45,F*FH,0.45);
   if(i===0)for(let y=1;y<F*FH;y+=2){put('scaf',G.box,km(0x8d7350),x+1.2,y,z,0,0.06,2,0.06);put('scafH',G.box,km(0x8d7350),x+1.2,y+1,z+1.2,0,0.06,0.06,2.4)}}}
 for(let i=0;i<8;i++)put('rebar',G.box,km(0x5a3b2a),cc[0]+(R()-.5)*20,F*FH+0.8,cc[1]+(R()-.5)*12,R()*3,0.04,1.6,0.04);
 for(let i=0;i<5;i++){const x=cc[0]+(R()-.5)*30,z=cc[1]+(R()-.5)*20;put('cMat',G.box,i%2?M.concrete:km(0xb94a2a),x,0.5,z,R()*3,2+R()*2,1,1.2+R())}}
// ---- Mahindra Luminare, Sector 59 (Google Maps labels + photos + satellite + Street View): three ~33-storey slab towers south of
//      Archview (x ~ -385, -290, -199). Cream walls with full-height sliding glazing and cream stone jaali strips; continuous
//      wrap-around balconies on every floor (white slab edge, frameless glass rail, steel cap); a dark bronze full-height spine with
//      slit windows on both long faces rising past the roof; a bronze crown frame; glazed stilt lobby with a canopy toward Archview.
//      Every floor has a full slab, so the tower is closed and solid from every angle.
const LUMI=[[-385,4707],[-199,4695]];
const LUMW=(()=>{const t=tex(512,256,(g,w,h)=>{g.fillStyle='#ece3d3';g.fillRect(0,0,w,h);speckle(g,w,h,2500,['rgba(0,0,0,.04)','rgba(255,255,255,.25)'],1,2);
   for(const bx of [0,256]){g.fillStyle='#34424d';g.fillRect(bx+26,34,124,212);g.fillStyle='rgba(185,205,222,.38)';g.fillRect(bx+30,38,56,204);g.fillStyle='rgba(240,230,210,.5)';g.fillRect(bx+92,40,52,200);
     g.fillStyle='#d9dde0';g.fillRect(bx+86,34,5,212);g.fillStyle='#34424d';g.fillRect(bx+186,66,50,150);g.fillStyle='#ddd0b8';g.fillRect(bx+160,34,16,212);
     for(let y=38;y<244;y+=9)for(let x=bx+161;x<bx+175;x+=5){g.fillStyle='#a8977a';g.fillRect(x,y,3,5)}}
   g.fillStyle='rgba(0,0,0,.1)';g.fillRect(0,0,w,6)});t.repeat.set(1/7,1/3.15);return lam({map:t})})();
const LUMB=lam({map:(()=>{const t=tex(128,256,(g,w,h)=>{g.fillStyle='#4a3527';g.fillRect(0,0,w,h);for(let y=10;y<h;y+=32){g.fillStyle='#1f2329';g.fillRect(20,y,24,22);g.fillRect(84,y,24,22);g.fillStyle='rgba(255,255,255,.06)';g.fillRect(20,y,24,3)}
   g.fillStyle='rgba(0,0,0,.25)';g.fillRect(62,0,4,h)});return t})()});
function luminareTower(r,F){const FH=3.15,H=F*FH,BD=1.7,u=r.u,v=[u[1],-u[0]],o=r.o,L=r.L,D=r.D;
  const rect=(a0,a1,b0,b1)=>[[o[0]+u[0]*a0-v[0]*b0,o[1]+u[1]*a0-v[1]*b0],[o[0]+u[0]*a1-v[0]*b0,o[1]+u[1]*a1-v[1]*b0],[o[0]+u[0]*a1-v[0]*b1,o[1]+u[1]*a1-v[1]*b1],[o[0]+u[0]*a0-v[0]*b1,o[1]+u[1]*a0-v[1]*b1]];
  const outer=rect(0,L,0,D),core=rect(BD,L-BD,BD,D-BD),c=centroid(outer),ry=Math.atan2(-u[1],u[0]),slabTop=km(0xd6d0c4),cap=km(0x8d9196);
  footAO(outer);prism(core,0,H,LUMW,1,null);
  // ground floor: recessed glazed lobby band under the first slab
  prism(rect(BD+0.6,L-BD-0.6,BD+0.6,D-BD-0.6),0.05,FH-0.3,M.glassDark,1,null);
  for(let f=1;f<=F;f++){const y=f*FH;prism(outer,y-0.25,0.25,white0(),1,slabTop);if(f<F){prism(rect(0.05,L-0.05,0.05,D-0.05),y,1.05,M.glassRail,1,null);ringBand(closed(outer),c,1.0,y+1.05,0.06,cap)}}
  // bronze spines on both long faces (rise 5 m past the roof)
  const longU=L>=D;for(const sd of [0,1]){const a=longU?L/2:(sd?D-0.9:0.9),b=longU?(sd?D-0.9:0.9):D/2,pc=[o[0]+u[0]*(longU?L/2:(sd?L-0.9:0.9))-v[0]*(longU?(sd?D-0.9:0.9):D/2),o[1]+u[1]*(longU?L/2:(sd?L-0.9:0.9))-v[1]*(longU?(sd?D-0.9:0.9):D/2)];
    box(longU?5.2:2.4,H+5,longU?2.4:5.2,pc[0],(H+5)/2,pc[1],LUMB,true,4,4,ry)}
  // crown: bronze frame band with an overhang, roof slab, services
  prism(rect(-0.4,L+0.4,-0.4,D+0.4),H+0.2,2.6,LUMB,1,null);prism(core,H,0.3,km(0xe8e2d6),1,M.roof);roofKit(core,H+0.3,{res:true,noSolar:true,parMat:km(0xe8e2d6),parH:1.0});
  // lobby canopy toward Archview (the long face whose outward normal points north, -z)
  {const nN=v[1]>0?[-v[0],-v[1]]:[v[0],v[1]],bN=v[1]>0?0:D,pc=[o[0]+u[0]*L/2-v[0]*bN+nN[0]*2.5,o[1]+u[1]*L/2-v[1]*bN+nN[1]*2.5];box(10,0.35,5,pc[0],4.2,pc[1],km(0x3b2c22),true,4,4,ry);
   for(const sd of [-1,1])box(0.3,4.2,0.3,pc[0]+u[0]*sd*4.6+nN[0]*2.2,2.1,pc[1]+u[1]*sd*4.6+nN[1]*2.2,M.metal,true,4,4,ry)}
  label('Mahindra Luminare',c[0],H+10,c[1])}
var _W0;function white0(){return _W0||(_W0=km(0xf3f1ec))}
// Luminare portal on Archview (photos): two cream stone pylons, a dark steel pergola beam with fins across the drive, the name in relief
function luminarePortal(){const D=RS.D.pl,s=D.proj(-345,4628).s,ry=D.at(s).ry,P=(u,t)=>D.pt(s+u,t),stone=lam({map:txb('stone')});
  for(const u of [-6.5,6.5]){const p=P(u,37);box(2.8,7.6,2.8,p[0],3.8,p[1],stone,true,2.4,2.4,ry)}
  {const p=P(0,37);box(16,0.7,1.6,p[0],7.9,p[1],km(0x2e3034),true,4,4,ry);for(let u=-7;u<=7;u+=1.4){const q=P(u,37);put('lumFin',G.box,km(0x2e3034),q[0],7.4,q[1],ry,0.12,0.5,2.6)}}
  {const p=P(-6.5,35.55);sign('Luminare',p[0],5.2,p[1],ry+Math.PI,2.6,0.7,'#6b5a45',null,'italic 110px Georgia,serif');sign('by Mahindra Lifespaces',p[0],4.6,p[1],ry+Math.PI,2.4,0.22,'#6b5a45',null,'60px Helvetica,Arial,sans-serif')}
  {const a=P(-14,38),b=P(14,38);for(const p of [a,b])box(12,1.8,0.35,p[0],0.9,p[1],stone,true,2.4,2.4,ry)}
  quad2(D,s-6,s+6,16.4,37,km(0x9a948b));
  // grounds (satellite): paved drive from the portal to the tower lobbies, lawns with trees, a pool with a deck, low hedges, lamp posts
  const g0=P(0,38);ribbon([[g0[0],g0[1]],[-345,4670],[-385,4680]],7,0.05,M.pavers);ribbon([[-345,4670],[-292,4665]],7,0.05,M.pavers);ribbon([[-292,4665],[-230,4668],[-199,4672]],6,0.05,M.pavers);
  const TW=[[-385,4707],[-290,4691],[-199,4695]];quad(-420,-170,4662,4765,0.03,km(0x5f8a3e),6);
  for(let i=0;i<70;i++){const x=-418+R()*246,z=4664+R()*98;if(TW.some(t=>Math.hypot(t[0]-x,t[1]-z)<34))continue;if(Math.abs(z-4668)<5)continue;tree(x,z,0.9+R()*0.6,false)}
  {const px=-350,pz=4733;quad(px-8,px+8,pz-11,pz+11,0.08,km(0xd8d2c6),3);quad(px-5,px+5,pz-8.5,pz+8.5,0.1,M.pool,3);for(let i=0;i<5;i++)put('lounger',G.box,km(0xf3f1ec),px-6.5,0.35,pz-7+i*3.4,0,0.7,0.3,1.9)}
  for(let x=-410;x<-180;x+=1.2)if(!TW.some(t=>Math.abs(t[0]-x)<26))put('hedge',LEAFCARD,M.hedgeCard,x,0.55,4662,R()*6,1.0,0.6,0.9,HEDGE[(R()*HEDGE.length)|0]);
  for(const [x,z] of [[-345,4660],[-345,4675],[-365,4680],[-325,4667],[-305,4666],[-270,4667],[-240,4668],[-215,4670]]){put('pole',G.cyl,M.metal,x+3,2.2,z,0,0.12,4.4,0.12);put('lumLamp',G.box,M.lamp,x+3,4.5,z,0,0.5,0.15,0.5)}}
function quad2(pl,s0,s1,t0,t1,mat){const q=SQ(lam({color:mat.color.getHex(),polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));q.strip(pl,s0,s1,t0,t1,0.045,4,2);q.done()}
// ---- detailed glass office (Grand Arch standard): reflective curtain wall with a spandrel band + slab every floor (closed), silver
//      mullion grid, white frame piers at the corners and along each face, white parapet crown (optional tall frame fin), roof plant,
//      double-height glazed lobby with canopy, name and retail signage on the face nearest `toward`.
const OFG=new THREE.MeshStandardMaterial({color:0x3e6c98,metalness:0.35,roughness:0.08,envMapIntensity:0.9,side:THREE.DoubleSide});GLASSES.push(OFG);
const OFG2=new THREE.MeshStandardMaterial({color:0x56697a,metalness:0.35,roughness:0.08,envMapIntensity:0.9,side:THREE.DoubleSide});GLASSES.push(OFG2);
function officeGlass(cx,cz,u,L,D,F,op={}){const FH=op.fh||3.8,H=F*FH,v=[u[1],-u[0]],o=[cx-u[0]*L/2+v[0]*D/2,cz-u[1]*L/2+v[1]*D/2];
  const rect=(a0,a1,b0,b1)=>[[o[0]+u[0]*a0-v[0]*b0,o[1]+u[1]*a0-v[1]*b0],[o[0]+u[0]*a1-v[0]*b0,o[1]+u[1]*a1-v[1]*b0],[o[0]+u[0]*a1-v[0]*b1,o[1]+u[1]*a1-v[1]*b1],[o[0]+u[0]*a0-v[0]*b1,o[1]+u[1]*a0-v[1]*b1]];
  const P=rect(0,L,0,D),c=[cx,cz],glass=op.glass||OFG,frame=op.frame||km(0xeceeee),spand=km(op.spand||0x2a3846),slab=km(0x77797b);footAO(P);
  prism(P,0,H,glass,1,null);for(let f=1;f<=F;f++)prism(rect(-0.06,L+0.06,-0.06,D+0.06),f*FH-0.55,0.55,spand,1,slab);
  const E=[[P[0],P[1]],[P[1],P[2]],[P[2],P[3]],[P[3],P[0]]];
  const out=(a,b)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/l,dz=(b[1]-a[1])/l,m=[(a[0]+b[0])/2,(a[1]+b[1])/2];let nx=dz,nz=-dx;if((m[0]+nx-c[0])**2+(m[1]+nz-c[1])**2<(m[0]-c[0])**2+(m[1]-c[1])**2){nx=-nx;nz=-nz}return {l,dx,dz,nx,nz,m,ery:Math.atan2(-dz,dx)}};
  for(const [a,b] of E){const {l,dx,dz,nx,nz,ery}=out(a,b);
    for(let s=1.5;s<l-0.5;s+=1.5)put('ofMul',G.box,M.metal,a[0]+dx*s+nx*0.07,H/2,a[1]+dz*s+nz*0.07,ery,0.07,H,0.12);
    const np=Math.max(1,Math.round(l/13));for(let i=0;i<np;i++){const s=l*i/np,x=a[0]+dx*s+nx*0.35,z=a[1]+dz*s+nz*0.35,hh=H+(i===0&&op.fin?7:1.6);box(0.9,hh,0.9,x,hh/2,z,frame,true,4,4,ery)}}
  prism(rect(-0.1,L+0.1,-0.1,D+0.1),H,1.5,frame,1,M.roof);roofKit(rect(0,L,0,D),H+1.5,{res:false,noSolar:true,parMat:frame,parH:0.6,margin:1.5});
  if(op.toward){let best=null,bd=1e9;for(const [a,b] of E){const m=[(a[0]+b[0])/2,(a[1]+b[1])/2],d=Math.hypot(m[0]-op.toward[0],m[1]-op.toward[1]);if(d<bd){bd=d;best=[a,b]}}
    const {l,dx,dz,nx,nz,m,ery}=out(best[0],best[1]),cw=Math.min(16,l*0.5);
    box(cw,0.45,5,m[0]+nx*2.6,7.4,m[1]+nz*2.6,frame,true,4,4,ery);for(const sd of [-1,1])box(0.35,7.2,0.35,m[0]+dx*sd*(cw/2-0.6)+nx*4.8,3.6,m[1]+dz*sd*(cw/2-0.6)+nz*4.8,M.metal,true,4,4,ery);
    box(Math.min(14,l*0.45),6.6,0.12,m[0]+nx*0.15,3.4,m[1]+nz*0.15,M.glassDark,false,4,4,ery);const fy=Math.atan2(nx,nz);
    if(op.name)sign(op.name,m[0]+nx*5.15,7.4,m[1]+nz*5.15,fy,Math.min(14,l*0.45),0.42,'#ffffff',null,'bold 80px Helvetica,Arial,sans-serif');
    if(op.retail){const q=[m[0]-dx*(l*0.33)+nx*0.25,m[1]-dz*(l*0.33)+nz*0.25];box(9,1.1,0.2,q[0],4.6,q[1],km(op.retail[1]),true,4,4,ery);sign(op.retail[0],q[0]+nx*0.13,4.6,q[1]+nz*0.13,fy,8,0.8,'#ffffff',null,'bold 90px Helvetica,Arial,sans-serif')}}
  if(op.label)label(op.label,cx,H+10,cz)}
// ---- Magnum Towers + Magnum Global Park, Sector 58 (Google Maps pins, photos, satellite, Street View Apr 2026): two blue-glass office
//      blocks with white frame piers near Archview (Axis Bank at the base, MAGNUM TOWERS letters on the hedge, tenant directory pylon) and
//      the two taller grey-blue Global Park towers on a podium wrapped in horizontal grey louvres behind them
function magnumComplex(){const ARCH=[-430,4600];
  officeGlass(-443,4528,[0.80,-0.60],40,30,11,{toward:ARCH,name:'MAGNUM TOWERS - 1',retail:['AXIS BANK',0x97144d],label:'Magnum Tower 1'});
  officeGlass(-389,4512,[-0.069,0.998],98,36,12,{toward:ARCH,name:'MAGNUM TOWERS - 2',fin:true,retail:['ICICI BANK',0xb02a10],label:'Magnum Tower 2'});
  officeGlass(-462,4412,[0.985,0.17],34,38,22,{glass:OFG2,fh:4.0,toward:ARCH,name:'MAGNUM GLOBAL PARK',fin:true,label:'Magnum Global Park'});
  officeGlass(-421,4430,[0.34,0.94],58,28,24,{glass:OFG2,fh:4.0,fin:true});
  {const pod=[[-488,4448],[-404,4448],[-404,4490],[-488,4490]];prism(pod,0,16,OFG2,1,M.roof);footAO(pod);for(let y=1.2;y<16;y+=0.8)ringBand(closed(pod),centroid(pod),1.008,y,0.18,km(0x9da3a8));
   roofKit(pod,16,{res:false,noSolar:false,parMat:km(0xd9dadb),parH:1.0,margin:1.2})}
  quad(-480,-372,4556,4586,0.04,M.pavers,4);
  {const x=-430,z=4582;box(16,1.0,1.2,x,0.5,z,km(0x3f6b2e));for(let i=0;i<14;i++)put('hedge',LEAFCARD,M.hedgeCard,x-7.5+i*1.15,1.1,z,R()*6,1.2,0.6,1.1,0x4f8a2e);
   sign('MAGNUM TOWERS',x,1.9,z+0.7,0,13,1.2,'#1d3fbf',null,'bold 120px Helvetica,Arial,sans-serif');
   box(2.6,6.2,0.5,x+11,3.1,z,km(0x3b4046));['SAFEGUARD GLOBAL','CIANS ANALYTICS','CO-OFFIZ','IWOVE','PENTAX MEDICAL','AKZONOBEL','GEBBS','ANTEA INDIA'].forEach((t,i)=>sign(t,x+11,5.6-i*0.62,z+0.27,0,2.3,0.45,'#ffffff','#3b4046','bold 60px Helvetica,Arial,sans-serif'));
   for(const dx of [-12,-14,-16])put('pole',G.cyl,M.metal,x+dx,5,z-1,0,0.12,10,0.12)}}
// Archview north frontage in front of Magnum (Street View): kerb, landscaped verge (lawn, clipped hedge bands, palms, flowering shrubs),
// a nose-in parking row between hedges, then the forecourt
function magnumFront(pl,s0,s1){const T0=-16.3;Q.kerb.ext(pl,s0,s1,T0+0.15,0.3,0,0.25,1.8,0.25);Q.grass.strip(pl,s0,s1,-27,T0,0.05,5,4);Q.asph.strip(pl,s0,s1,-34,-27,0.03,8,4);Q.grass.strip(pl,s0,s1,-37,-34,0.05,5,4);
  for(let s=s0+1;s<s1-1;s+=1.0)for(const t of [-19,-25.5]){const p=pl.pt(s,t);put('hedge',LEAFCARD,M.hedgeCard,p[0],0.5,p[1],R()*6,1.0,0.55,0.9,HEDGE[(R()*HEDGE.length)|0])}
  for(let s=s0+4;s<s1-3;s+=8+R()*3){const p=pl.pt(s,-22.3);palm(p[0],p[1])}
  for(let s=s0+2;s<s1-2;s+=2.3){const p=pl.pt(s,-21+R()*2);if(R()<0.6)put('bloom',LEAFCARD,M.hedgeCard,p[0],0.4,p[1],R()*6,0.6,0.35,0.6,[0xc8307a,0xe85a8a,0xf2a81d,0xd84315][(R()*4)|0])}
  for(let s=s0+3;s<s1-3;s+=2.6){if(R()<0.18)continue;const p=pl.pt(s,-30.5);parkCar(p[0],p[1],pl.at(s).ry+Math.PI/2+(R()-.5)*0.1)}
  for(let s=s0+1;s<s1-1;s+=1.0){const p=pl.pt(s,-35.5);put('hedge',LEAFCARD,M.hedgeCard,p[0],0.6,p[1],R()*6,1.0,0.7,0.9,0x4f8a2e)}}
// ---- Elevate by Conscient & Hines, Sector 59 (Google Maps pin, Hines / Conscient photos, satellite, Street View): five slender ~35-storey
//      white towers (bases placed ~35 m south of their roofs in the oblique imagery), a white pier-and-slab grid with grey glass, a dark
//      recessed vertical slot down the middle of every face, stacked corner balconies with glass rails, white crown with roof planting;
//      a terracotta (red sandstone) clubhouse with an arcade; green MS railing on Archview with the terracotta ENTRY / "elevate" wall
const ELW=(()=>{const t=tex(512,256,(g,w,h)=>{g.fillStyle='#f4f2ed';g.fillRect(0,0,w,h);
   for(let x=0;x<w;x+=128){g.fillStyle='#46515b';g.fillRect(x+18,44,92,180);g.fillStyle='rgba(190,206,220,.35)';g.fillRect(x+22,48,40,172);g.fillStyle='#e9e6df';g.fillRect(x+62,44,4,180);g.fillStyle='#d8dde0';g.fillRect(x+18,150,92,3)}
   g.fillStyle='#ffffff';g.fillRect(0,0,w,30);g.fillStyle='rgba(0,0,0,.08)';g.fillRect(0,30,w,3);speckle(g,w,h,1500,['rgba(0,0,0,.04)'],1,2)});t.repeat.set(1/8,1/3.2);return lam({map:t})})();
function elevateTower(cx,cz,W,D,F){const FH=3.2,H=F*FH,x0=cx-W/2,x1=cx+W/2,z0=cz-D/2,z1=cz+D/2,P=[[x0,z0],[x1,z0],[x1,z1],[x0,z1]],slot=km(0x2c3238),wh=km(0xf6f5f1),rail=M.glassRail;
  footAO(P);prism(P,0,H,ELW,1,null);for(let f=1;f<=F;f++)prism([[x0-0.08,z0-0.08],[x1+0.08,z0-0.08],[x1+0.08,z1+0.08],[x0-0.08,z1+0.08]],f*FH-0.3,0.3,wh,1,km(0xcfcac0));
  // dark recessed slot down the middle of each face (rises 4 m past the roof on the long faces)
  for(const [x,z,w,d] of [[cx,z0-0.15,4,0.4],[cx,z1+0.15,4,0.4],[x0-0.15,cz,0.4,4],[x1+0.15,cz,0.4,4]])box(w,H+4,d,x,(H+4)/2,z,slot,true,4,4,0);
  // stacked corner balconies: L-shaped slab + glass rails on the two outer sides, every floor
  for(const [sx,sz] of [[-1,-1],[1,-1],[1,1],[-1,1]]){const cxn=sx<0?x0:x1,czn=sz<0?z0:z1;for(let f=1;f<F;f++){const y=f*FH;
    put('elBal',G.box,wh,cxn+sx*0.6,y-0.12,czn+sz*0.6,0,5.4,0.24,5.4);put('elRailA',G.box,rail,cxn+sx*3.25,y+0.55,czn+sz*0.6-sz*0.0,0,0.04,1.0,5.4);put('elRailB',G.box,rail,cxn+sx*0.6,y+0.55,czn+sz*3.25,0,5.4,1.0,0.04);
    if(R()<0.25)put('itPlant',LEAFCARD,M.hedgeCard,cxn+sx*2.4,y+0.5,czn+sz*2.4,0,0.5,0.5,0.5,HEDGE[(R()*HEDGE.length)|0])}}
  // crown: white frame band, roof slab, planting and services
  prism([[x0-0.4,z0-0.4],[x1+0.4,z0-0.4],[x1+0.4,z1+0.4],[x0-0.4,z1+0.4]],H,2.4,wh,1,null);prism(P,H,0.3,wh,1,M.roof);roofKit(P,H+0.3,{res:true,noSolar:true,parMat:wh,parH:0.9});
  for(let i=0;i<6;i++)put('hedge',LEAFCARD,M.hedgeCard,x0+3+R()*(W-6),H+1.0,z0+3+R()*(D-6),R()*6,1.6,1.0,1.6,0x4f8a2e)}
function elevateComplex(){const TW=[[-730,4750,36,38],[-706,4708,32,40],[-637,4722,35,36],[-640,4790,38,38],[-688,4838,42,34]];
  for(const [x,z,w,d] of TW)elevateTower(x,z,w,d,35);
  // terracotta clubhouse with an arcade and a roof garden
  const terra=lam({map:tex(256,256,(g,w,h)=>{g.fillStyle='#a85a3c';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=16){g.fillStyle='rgba(60,25,15,.18)';g.fillRect(0,y,w,2)}speckle(g,w,h,4000,['rgba(255,220,190,.1)','rgba(60,20,10,.12)'],1,3)})});
  {const P=[[-686,4708],[-662,4708],[-662,4746],[-686,4746]];prism(P,0,8,terra,1,km(0x5f8a3e));footAO(P);for(let z=4710;z<4746;z+=3.6)box(0.9,6,0.9,-688.2,3,z,terra,true,2,2,0);box(2,0.6,40,-688,6.3,4727,terra,true,2,2,0);
   box(0.1,5,34,-686.1,2.6,4727,M.glassDark,false,4,4,0)}
  // grounds: lawns, palms, a long pool between the towers, paved walks, lamp posts
  quad(-765,-600,4680,4880,0.03,km(0x5f8a3e),6);quad(-722,-705,4770,4812,0.08,km(0xd8d2c6),3);quad(-719,-708,4773,4809,0.1,M.pool,3);
  for(let i=0;i<60;i++){const x=-762+R()*160,z=4682+R()*195;if(TW.some(([tx,tz,w,d])=>Math.abs(tx-x)<w/2+6&&Math.abs(tz-z)<d/2+6))continue;if(x>-692&&x<-656&&z>4704&&z<4750)continue;(R()<0.5?palm:(a,b)=>tree(a,b,0.9+R()*0.5,false))(x,z)}
  ribbon([[-690,4670],[-690,4690],[-700,4705]],6,0.05,M.pavers);label('Elevate by Conscient & Hines',-690,125,4760)}
function elevateWall(pl,sc){const ry=pl.at(sc).ry,terra=km(0xa0553a),p=pl.pt(sc,37.5);box(26,2.6,1.0,p[0],1.3,p[1],terra,true,4,4,ry);
  {const q=pl.pt(sc-8,36.95);sign('ENTRY',q[0],2.0,q[1],ry+Math.PI,3,0.6,'#3a2a22',null,'bold 90px Helvetica,Arial,sans-serif')}{const q=pl.pt(sc+4,36.95);sign('elevate',q[0],1.5,q[1],ry+Math.PI,5,1.0,'#3a2a22',null,'110px Georgia,serif');sign('SOULFUL LIVING',q[0],0.85,q[1],ry+Math.PI,3,0.3,'#3a2a22',null,'bold 60px Helvetica,Arial,sans-serif')}
  for(let u=-12;u<=12;u+=1.1){const q=pl.pt(sc+u,36.3);put('hedge',LEAFCARD,M.hedgeCard,q[0],0.5,q[1],R()*6,1.1,0.7,1.0,[0x4f8a2e,0x6b8a3c,0x3f7a2c][(R()*3)|0])}}
// floor counts checked on Street View (Apr 2026): the two residential towers south of Archview are ~30 storeys, not 9 / 12
// (the last is a cluster of low warehouse / showroom sheds - satellite: sand roofs, no shadow - not 6 floors)
const FOVR=[[...RS.D.pl.pt(622,89),30],[...RS.D.pl.pt(809,88),32],[...RS.D.pl.pt(927,80),2]];for(const b of ROUTE.b){const c0=centroid(b.p);for(const o of FOVR)if(Math.hypot(c0[0]-o[0],c0[1]-o[1])<3)b.f=o[2]}
for(const b of ROUTE.b){const c=centroid(b.p),hh=Math.abs(Math.round(c[0]*7+c[1]*13)),res=b.s==='house'||b.s==='white',fh=b.s==='shed'?4.5:(res?3.2:3.8);
  if(pip(c,S56P)||pip(c,HSP.poly))continue;
  if(LUMI.some(q=>Math.hypot(c[0]-q[0],c[1]-q[1])<4)){luminareTower(obb(b.p),33);continue}
  if(b.seg==='A'&&RS.A.pl.proj(c[0],c[1]).d<62&&b.s!=='white'){shopBlock(b.p,Math.max(4,Math.min(5,b.f+1)),hh,towardRoute(c));continue}
  const band=b.s==='house'?km(HOUSE_PAL[hh%HOUSE_PAL.length]):b.s==='beige'?km(BEIGE_PAL[hh%BEIGE_PAL.length]):b.s==='white'?M.white:lam({color:0x9aa0a6});
  if(b.s==='white'&&b.f>=8&&detailed(b.p,b.f,'res',{fh:3.2}))continue;
  banded(b.p,b.f,fh,band,b.s==='shed'?M.darkgrey:(res?M.glassDark:M.glassBlue),b.s==='house'?1.25:1.1,0.35,1.1,{kit:b.s==='shed'?null:(res?'res':'com'),ac:res?0.22:0.08,pipes:res,mull:res?[2.3,0.8]:null,entry:{toward:towardRoute(c),clear:clearOf}});
  if(b.s==='house'&&b.f>=3)houseBalconies(b.p,b.f,fh,towardRoute(c))}
function houseBalconies(p,F,fh,tw){p=closed(p);const [a,b]=edgeToward(p,tw),L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<6)return;const c=centroid(p);let nx=-(b[1]-a[1])/L,nz=(b[0]-a[0])/L;const mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2;if((c[0]-mx)*nx+(c[1]-mz)*nz>0){nx=-nx;nz=-nz}
  const e=Math.atan2(-(b[1]-a[1]),b[0]-a[0]),dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L,bw=Math.min(L*0.6,9),rail=R()<0.5?M.glassRail:M.black;
  for(let f=1;f<F;f++){const y=f*fh;put('hbSlab',G.box,km(0xece6da),mx+nx*0.7,y+0.08,mz+nz*0.7,e,bw,0.18,1.4);
    if(rail===M.glassRail)put('hbGR',G.box,M.glassRail,mx+nx*1.38,y+0.65,mz+nz*1.38,e,bw,0.95,0.04);else for(let q=-bw/2;q<=bw/2;q+=0.15)put('hbBar',G.box,M.black,mx+nx*1.38+dx*q,y+0.62,mz+nz*1.38+dz*q,e,0.025,0.9,0.025);
    put('hbTop',G.box,km(0x3a3a3a),mx+nx*1.38,y+1.1,mz+nz*1.38,e,bw,0.05,0.07);if(R()<0.35)put('kAC',G.box,rkInit().split,mx+nx*0.9+dx*(bw/2-0.6),y+0.5,mz+nz*0.9+dz*(bw/2-0.6),e,0.85,0.58,0.36)}
  // stilt parking at ground: dark opening + a parked car
  put('hbStilt',G.box,km(0x2c2b29),mx+nx*0.05,1.3,mz+nz*0.05,e,Math.min(L*0.7,10),2.5,0.08)}
for(const [x0,x1,z0,z1,f,st,name] of ROUTE.traced){const p=[[x0,z0],[x1,z0],[x1,z1],[x0,z1]],c=centroid(p);
  if(x0===-312&&z0===4672){luminareTower(obb(p),33);continue}   // Mahindra Luminare tower 2
  if((x0===-900&&z0===4692)||(x0===-996&&z0===4700))continue;   // replaced by ascottComplex() (the second traced box covered the IREO City loop road)
  if(x0===-786&&z0===3758){hyattResTower(p);continue}   // Grand Hyatt Residences main tower
  {const ci=[[-814,3798],[-808,3844],[-802,3888]].findIndex(q=>q[0]===x0&&q[1]===z0);if(ci>=0){hyattClub(p,ci);continue}}   // Residences clubhouse / retail blocks
  if((x0===-700&&z0===3936)||(x0===-650&&z0===3930)){constructionTower(p,f);continue}   // Residences towers under construction (Street View Apr 2026)
  if(name==='Magnum Towers'||(x0===-420&&z0===4440)||(x0===-412&&z0===4500))continue;   // replaced by magnumComplex()
  if(st==='cream'&&z0>=4690&&z0<=4710&&x0<=-618&&x0>=-750)continue;   // replaced by elevateComplex()
  if(st==='site'){constructionTower(p,f);continue}
  if(st==='resB'){const tw=towardRoute(c);banded(p,f,3.2,km(0xcabca6),M.glassDark,1.1,0.4,1.4,{kit:'res',ac:0.18,mull:[2.0,0.6],entry:{toward:tw,clear:clearOf}});houseBalconies(p,f,3.2,tw);continue}
  if(st==='hyatt'){continue}   // modelled individually below
  if(st==='white'&&detailed(p,f,'res',{fh:3.2}))continue;
  if(st==='cream'){detailed(p,f,'res',{fh:3.2,wall:0xdccbb0,trim:0xefe6d6,rail:'glass'});const r2=obb(p);prism(inset(p,3),f*3.2+1,4.5,km(0xdccbb0),1,M.roof);prism(inset(p,6),f*3.2+5.5,3.5,km(0xefe6d6),1,M.roof);continue}   // stepped crown
  if(st==='glassG'){officeTower(p,f,{glass:M.glassDark,frame:km(0x8d969c),step:1.2,fh:3.9,spandrel:km(0x6f7a82),crownH:3.5,crownMat:km(0x8d969c)});continue}
  if(st==='glassT'||st==='glass'){officeTower(p,f,{glass:st==='glassT'?M.glassDark:M.glassBlue,frame:M.mullion,step:1.5,fh:3.9,fins:st==='glassT'?3:0,finMat:M.metal});if(name){const em=edgeMid(p,towardRoute(c),0.5);sign(name.toUpperCase(),em[0],f*3.9-2,em[1],em[2],16,1.6,'#ffffff')}continue}
  banded(p,f,st==='shed'?5:3.8,st==='beige'?km(BEIGE_PAL[Math.abs(x0|0)%BEIGE_PAL.length]):M.white,st==='shed'?M.darkgrey:M.glassBlue,1.2,0.4,1.2,{kit:st==='shed'?null:'com',entry:{toward:towardRoute(c),clear:clearOf}})}
// Ascott IREO City (Sector 59, SE of Dayma Rd x Archview Dr) - Google Maps pin + two Street View rays (Archview Dr, Apr 2026) + Esri roof + renders/photos
// (DC Jain, PropTiger, Property in Gurgaon): 23-storey dark blue-grey glass tower (the old traced 9-floor beige box was wrong), stacked balconies with
// glass rails on the east third of the north and south faces, light-grey full-height corner frames, open crown frame with ASCOTT letters, pink banner;
// terraced IREO City Central retail podium (warm glass shopfronts, grey canopy, terracotta upper level, planted terrace), Ascott glass porte-cochere.
function ascottComplex(){const x0=-898,x1=-866,z0=4698,z1=4722,F=23,FH=3.3,H=F*FH;
 const gt=tex(256,256,(g,w,h)=>{g.fillStyle='#ffffff';g.fillRect(0,0,w,h);g.fillStyle='#3c4855';g.fillRect(0,h-30,w,30);g.fillStyle='#9aa6b2';g.fillRect(0,0,4,h)});gt.repeat.set(1/1.5,1/FH);
 const AG=new THREE.MeshStandardMaterial({color:0x40566c,map:gt,metalness:0.55,roughness:0.05,envMapIntensity:1.05,side:THREE.DoubleSide});GLASSES.push(AG);
 const FR=lam({color:0xd9dcdf}),SL=lam({color:0xc9ccd0}),RAIL=new THREE.MeshStandardMaterial({color:0xd3e9ec,transparent:true,opacity:0.28,metalness:0.2,roughness:0.05,depthWrite:false});
 prism([[x0,z0],[x1,z0],[x1,z1],[x0,z1]],0,H,AG,1,M.roof);
 for(let f=1;f<F;f++){const y=f*FH;for(const [z,s] of [[z0,-1],[z1,1]]){put('asSlab',G.box,SL,-871.5,y,z+s*0.9,0,11,0.25,1.8);put('asRail',G.box,RAIL,-871.5,y+0.6,z+s*1.78,0,11,1.0,0.05);put('asRailTop',G.box,M.metal,-871.5,y+1.12,z+s*1.78,0,11,0.06,0.08)}}
 for(const [x,z] of [[x0,z0],[x1,z0],[x1,z1],[x0,z1]])box(1.4,H+5,1.4,x,(H+5)/2,z,FR);
 for(let x=x0+1.5;x<x1-11;x+=1.5)for(const z of [z0-0.08,z1+0.08])put('asMul',G.box,M.metal,x,H/2,z,0,0.08,H,0.12);
 for(let z=z0+1.5;z<z1;z+=1.5)for(const x of [x0-0.08,x1+0.08])put('asMul',G.box,M.metal,x,H/2,z,0,0.12,H,0.08);
 for(const y of [H+0.8,H+4.6]){box(x1-x0+1.4,0.6,0.6,(x0+x1)/2,y,z0,FR);box(x1-x0+1.4,0.6,0.6,(x0+x1)/2,y,z1,FR);box(0.6,0.6,z1-z0+1.4,x0,y,(z0+z1)/2,FR);box(0.6,0.6,z1-z0+1.4,x1,y,(z0+z1)/2,FR)}
 sign('ASCOTT',(x0+x1)/2-4,H+2.7,z0-0.7,Math.PI,14,2.0,'#f2f2f0',null,'bold 230px Helvetica,Arial,sans-serif');sign('ASCOTT',x0-0.7,H+2.7,(z0+z1)/2,-Math.PI/2,12,1.8,'#f2f2f0',null,'bold 230px Helvetica,Arial,sans-serif');
 box(1.2,11,0.08,-868,15,z0-1.9,lam({color:0xd8587a}),false);
 // IREO City Central podium: warm glass shopfronts + grey canopy (L1), terracotta upper level set back (L2), planted terrace edge
 const PD=[[-925,4690],[-858,4690],[-858,4742],[-925,4742]],WG=lam({color:0xe9c98a,emissive:0x3a2a10});
 prism(PD,0,5,WG,1,M.roof);prism([[-921,4694],[-862,4694],[-862,4738],[-921,4738]],5,4.6,km(0xa0583c),1,M.roof);
 for(const [a,b] of [[PD[0],PD[1]],[PD[3],PD[0]]]){const L=Math.hypot(b[0]-a[0],b[1]-a[1]),d=[(b[0]-a[0])/L,(b[1]-a[1])/L],ry=Math.atan2(-d[1],d[0]);let n=[d[1],-d[0]];if(n[1]>0.5||n[0]>0.5)n=[-n[0],-n[1]];
   const m=[(a[0]+b[0])/2+n[0]*1.2,(a[1]+b[1])/2+n[1]*1.2];box(L,0.35,2.4,m[0],4.2,m[1],km(0x55595e),false,4,4,ry);for(let s=1;s<L;s+=6){const q=[a[0]+d[0]*s+n[0]*0.15,a[1]+d[1]*s+n[1]*0.15];put('asPier',G.box,km(0x2e3034),q[0],2.1,q[1],ry,0.5,4.2,0.4)}
   for(let s=0.5;s<L;s+=1.1){const q=[a[0]+d[0]*s-n[0]*0.8,a[1]+d[1]*s-n[1]*0.8];put('hedge',LEAFCARD,M.hedgeCard,q[0],5.5,q[1],R()*6,1.0,0.8,1.0,0x4f8a2e)}}
 sign('IREO CITY CENTRAL',-891,4.25,4688.75,Math.PI,16,0.6,'#ffffff');
 // Ascott porte-cochere on the west face (drop-off from the loop road)
 box(7,0.5,10,-929,5.4,4712,km(0x2a2d31));for(const z of [4708,4716])put('asCol',G.cyl,M.metal,-932,2.6,z,0,0.3,5.2,0.3);box(0.1,4.4,6,-925.1,2.2,4712,M.glassBlue,false);
 sign('ASCOTT',-932.55,5.4,4712,-Math.PI/2,6,0.45,'#f2e6c8');for(const z of [4702,4722])palm(-929,z);
 for(let x=-922;x<-860;x+=9)palm(x,4686);
 // IREO City internal loop road (Google Maps) past the Ascott drop-off, with the roundabout at its north end
 ribbon([[-938,4662],[-930,4680],[-933,4700],[-937,4722],[-942,4748],[-948,4778]],7,0.04,(()=>{const m=M.asphalt.clone();m.side=THREE.DoubleSide;return m})());ribbon([[-938,4662],[-930,4680],[-933,4700],[-937,4722],[-942,4748],[-948,4778]],9.5,0.02,(()=>{const m=M.pavers.clone();m.side=THREE.DoubleSide;return m})());
 prism(ell(-935,4688,4.5,4.5,24),0,0.3,M.kerb,1,M.grass);put('hedge',LEAFCARD,M.hedgeCard,-935,0.7,4688,0,2.4,0.8,2.4,0x4f8a2e);
 // IREO City Central west retail blocks west of the loop road (Esri roofs), beige with glass shopfronts
 for(const p of [[[-1000,4684],[-962,4684],[-962,4709],[-1000,4709]],[[-1005,4711],[-985,4711],[-985,4751],[-1005,4751]]])banded(p,3,4.2,km(0xd6c6a8),M.glassBlue,1.2,0.45,1.2,{kit:'com'});
 const P=[],pl=pline([[-924,4687],[-860,4687]]);for(let i=0;i<5;i++)P.push(person(pl,(i%2?0.6:-0.6),4+i*12,0.8,i%2?1:-1));for(const [x,z] of [[-930,4710],[-930.5,4713]])P.push(person(pline([[x,z],[x+0.3,z]]),0,0.1,0,1));
 setTimeout(()=>{window.ASCOTT_PEOPLE=instPeople(P)},0)}
// Grand Hyatt Residences (IREO, Sector 58, east of Dayma Rd north of the Grand Hyatt) - Street View (Apr 2026) + renders/photos (DC Jain, 100acress,
// Realistic Realtors, JLL Homes): main tower on the traced site [-786..-756, 3758..3788] - 33 storeys of dark glass in a beige stone grid (corner piers,
// paired mid piers, a stone band every second floor), stepped stone blade crown with the IREO red crown box; the low cream clubhouse / retail blocks
// along the drive (Romeo Lane) - 3 storeys of big glass under cream bands with roof pergolas; the two towers behind are concrete frames under
// construction (green netting) as in Street View; landscaped entry drive from Dayma Rd with a planted island and cones.
function hyattResTower(p){const x0=p[0][0],x1=p[1][0],z0=p[0][1],z1=p[2][1],F=33,FH=3.3,H=F*FH,cx=(x0+x1)/2,cz=(z0+z1)/2;
 const gt=tex(256,256,(g,w,h)=>{g.fillStyle='#ffffff';g.fillRect(0,0,w,h);g.fillStyle='#3a4450';g.fillRect(0,h-26,w,26);g.fillStyle='#8f9aa6';g.fillRect(0,0,4,h)});gt.repeat.set(1/1.6,1/FH);
 const HG=new THREE.MeshStandardMaterial({color:0x34495e,map:gt,metalness:0.55,roughness:0.05,envMapIntensity:1.05,side:THREE.DoubleSide});GLASSES.push(HG);
 const ST=km(0xd9ccb2),RD=km(0xc8202a);prism(p,0,H,HG,1,M.roof);
 for(const [x,z] of [[x0,z0],[x1,z0],[x1,z1],[x0,z1]])box(2.6,H+1.5,2.6,x,(H+1.5)/2,z,ST);
 for(const f of [0.33,0.67]){for(const z of [z0-0.5,z1+0.5]){put('hrPier',G.box,ST,x0+(x1-x0)*f,H/2,z,0,1.0,H,1.2)}for(const x of [x0-0.5,x1+0.5]){put('hrPier',G.box,ST,x,H/2,z0+(z1-z0)*f,0,1.2,H,1.0)}}
 for(let f=2;f<=F;f+=2){const y=f*FH;put('hrBand',G.box,ST,cx,y,z0-0.3,0,x1-x0,0.55,0.7);put('hrBand',G.box,ST,cx,y,z1+0.3,0,x1-x0,0.55,0.7);put('hrBand',G.box,ST,x0-0.3,y,cz,0,0.7,0.55,z1-z0);put('hrBand',G.box,ST,x1+0.3,y,cz,0,0.7,0.55,z1-z0)}
 for(let k=0;k<7;k++){const t=k/6,h=4+Math.sin(t*Math.PI)*9;for(const z of [z0,z1])put('hrBlade',G.box,ST,x0+2+(x1-x0-4)*t,H+h/2,z,0,0.6,h,0.9);for(const x of [x0,x1])put('hrBlade',G.box,ST,x,H+h/2,z0+2+(z1-z0-4)*t,0,0.9,h,0.6)}
 box(10,7,10,cx,H+3.5,cz,RD);box(12,0.6,12,cx,H+7.3,cz,ST);
 box(x1-x0-4,6,0.15,cx,3,z1+0.9,M.glassBlue,false);box(x1-x0,0.5,5,cx,6.5,z1+2.5,ST);sign('GRAND HYATT RESIDENCES',cx,6.5,z1+5.05,0,12,0.45,'#3a3226')}
function hyattClub(p,i){const x0=p[0][0],x1=p[1][0],z0=p[0][1],z1=p[2][1],CR=km(0xe9dfcb);banded(p,3,4.2,CR,M.glassDark,1.0,0.6,1.2,{kit:null});
 for(let x=x0+2;x<x1-1;x+=4)put('hcPerg',G.box,CR,x,3*4.2+1.2+2.2,(z0+z1)/2,0,0.3,0.3,z1-z0-4);for(const z of [z0+2,z1-2])put('hcPergB',G.box,CR,(x0+x1)/2,3*4.2+1.2+2.4,z,0,x1-x0-4,0.3,0.3);
 for(let x=x0+2;x<x1-1;x+=4)for(const z of [z0+2,z1-2])put('hcPost',G.box,CR,x,3*4.2+1.2+1.2,z,0,0.25,2.4,0.25);
 if(i===1){sign('Romeo Lane',x0-0.15,9.8,(z0+z1)/2,-Math.PI/2,8,1.4,'#f5efe2',null,'italic bold 160px Georgia,serif')}}
luminarePortal();magnumComplex();elevateComplex();ascottComplex();
 ribbon([[-856,3858],[-840,3858.5],[-815,3860],[-795,3861]],8,0.045,(()=>{const m=M.pavers.clone();m.side=THREE.DoubleSide;return m})());prism([[-842,3857],[-826,3857.5],[-826,3859.5],[-842,3859]],0,0.3,M.kerb,1,M.grass);
 for(let x=-841;x<-826;x+=1.2)put('hedge',LEAFCARD,M.hedgeCard,x,0.7,3858.3,R()*6,0.9,0.9,0.9,R()<0.3?0xd6409a:0x4f8a2e);for(const [x,z] of [[-846,3854],[-838,3854],[-846,3863]])put('hrCone',G.cyl,lam({color:0xff5a1f}),x,0.35,z,0,0.35,0.7,0.35);

flushMerge();if(RT.hsB)RT.hsB.done();if(RT.hsP)RT.hsP.done();
function edgeMid(p,tw,out){const [a,b]=edgeToward(p,tw),L=Math.hypot(b[0]-a[0],b[1]-a[1]),c=centroid(p);let nx=-(b[1]-a[1])/L,nz=(b[0]-a[0])/L;const mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2;if((c[0]-mx)*nx+(c[1]-mz)*nz>0){nx=-nx;nz=-nz}return [mx+nx*out,mz+nz*out,Math.atan2(nx,nz)]}
// construction site tower: bare concrete frame on the upper floors, shear-wall core, green safety net, tower crane, hoist, hoarding
function constructionTower(p,F){const c=centroid(p),FH=3.1,done=Math.floor(F*0.7),H=F*FH,r=obb(p);
  banded(p,done,FH,km(0xbfbab0),km(0x4a4d50),1.0,0.6,0.3,{mull:[3.2,0.35],kit:null});
  const pi=inset(p,0.8);for(let f=done;f<F;f++){const y=f*FH;const tri=THREE.ShapeUtils.triangulateShape(pi.map(q=>new THREE.Vector2(q[0],q[1])),[]),sl=[];for(const t of tri)for(const k of t)sl.push(pi[k][0],y+FH-0.05,pi[k][1]);mergeAdd(km(0xa9a59e),sl)}
  for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]);for(let s=0;s<=L;s+=4.5){const x=a[0]+(b[0]-a[0])*s/L,z=a[1]+(b[1]-a[1])*s/L;put('cCol',G.box,km(0xa9a59e),x,done*FH+(F-done)*FH/2,z,0,0.5,(F-done)*FH,0.5)}}
  box(r.L*0.25,(F+2)*FH-H+H,r.D*0.3,c[0],(F+2)*FH/2,c[1],km(0x9d9890),true,4,4,Math.atan2(-r.u[1],r.u[0]));
  const net=lam({color:0x2d7a3c,transparent:true,opacity:0.55,side:THREE.DoubleSide});prism(inset(p,-0.6),done*FH-6,8,net,1,null);
  // tower crane
  const kx=c[0]+r.u[0]*(r.L/2+6),kz=c[1]+r.u[1]*(r.L/2+6),kh=H+18;for(let y=0;y<kh;y+=2){put('crM',G.box,M.yellow,kx,y+1,kz,0,1.6,0.12,1.6)}for(const [dx,dz] of [[-0.8,-0.8],[0.8,-0.8],[0.8,0.8],[-0.8,0.8]])put('crL',G.box,M.yellow,kx+dx,kh/2,kz+dz,0,0.14,kh,0.14);
  const ang=R()*6.28,jx=Math.cos(ang),jz=Math.sin(ang);put('crJ',G.box,M.yellow,kx+jx*18,kh+1,kz+jz*18,-ang,50,1.2,1.2);put('crCab',G.box,M.white,kx,kh-0.5,kz,-ang,2,2,2);put('crCW',G.box,M.concrete,kx-jx*10,kh+0.2,kz-jz*10,-ang,4,1.6,2);
  put('crHook',G.box,M.black,kx+jx*30,kh-12,kz+jz*30,0,0.05,24,0.05)}
// Grand Hyatt Gurgaon (Dayma Rd) - photos: slender 33-storey slab wrapped in a champagne-bronze grid of projecting window frames over dark glass,
// recessed vertical slot down the middle of each long face, cantilevered podium roof, grey-beige stone podium, red GRAND | HYATT monument sign
{const x0=-818,x1=-766,z0=3990,z1=4052,stone=lam({color:0xc9c0b0});stone.userData.stone=true;const bronze=lam({color:0xb59c72}),gl=new THREE.MeshStandardMaterial({color:0x2b2a28,metalness:0.15,roughness:0.14,envMapIntensity:0.6,side:THREE.DoubleSide});GLASSES.push(gl);
 banded([[x0,z0],[x1,z0],[x1,z1],[x0,z1]],4,4.5,stone,M.glassDark,1.6,0.6,0.6,{kit:null,mull:[2.4,0.4]});
 const tx0=-802,tx1=-782,tz0=3998,tz1=4044,y0=18.6,F=33,FH=3.4,H=F*FH;box(58,0.8,66,(x0+x1)/2,y0-0.2,(z0+z1)/2,stone);   // cantilevered podium roof
 prism([[tx0,tz0],[tx1,tz0],[tx1,tz1],[tx0,tz1]],y0,H,gl,1,M.roof);
 const faces=[[[tx0,tz1],[tx0,tz0],[-1,0]],[[tx1,tz0],[tx1,tz1],[1,0]],[[tx0,tz0],[tx1,tz0],[0,-1]],[[tx1,tz1],[tx0,tz1],[0,1]]];
 for(const [[ax,az],[bx,bz],[nx,nz]] of faces){const L=Math.hypot(bx-ax,bz-az),dx=(bx-ax)/L,dz=(bz-az)/L,ry=Math.atan2(-dz,dx),nb=Math.round(L/2.85),bw=L/nb;
   for(let b=0;b<nb;b++){const s=(b+0.5)*bw,x=ax+dx*s,z=az+dz*s;if(L>30&&Math.abs(s-L/2)<bw*0.9){put('ghSlot',G.box,km(0x7c6a4d),x+nx*0.05,y0+H/2,z+nz*0.05,ry,bw*0.6,H,0.2);continue}
     for(let f=0;f<F;f++){const y=y0+f*FH;for(const [ox,oy,w,h,d] of [[0,FH-0.12,bw,0.24,0.7],[0,0.12,bw,0.24,0.7],[-bw/2+0.1,FH/2,0.2,FH,0.7],[bw/2-0.1,FH/2,0.2,FH,0.7]])put('ghFr',G.box,bronze,x+dx*ox+nx*d/2,y+oy,z+dz*ox+nz*d/2,ry,w,h,d)}}}
 // dark mechanical / refuge band two floors deep about a quarter of the way up (photos), and the podium's horizontal grey louvres
 prism([[tx0-0.45,tz0-0.45],[tx1+0.45,tz0-0.45],[tx1+0.45,tz1+0.45],[tx0-0.45,tz1+0.45]],y0+7*FH,2*FH-0.2,km(0x2a2622),1,null);
 for(let y=1.4;y<y0-1;y+=0.7)ringBand(closed([[x0,z0],[x1,z0],[x1,z1],[x0,z1]]),[(x0+x1)/2,(z0+z1)/2],1.012,y,0.16,km(0x8f8a82));
 prism([[tx0+1,tz0+1],[tx1-1,tz0+1],[tx1-1,tz1-1],[tx0+1,tz1-1]],y0+H,3,bronze,1,M.roof);roofKit([[tx0+1,tz0+1],[tx1-1,tz0+1],[tx1-1,tz1-1],[tx0+1,tz1-1]],y0+H+3,{parMat:bronze,parH:1.2});
 const xe=x0-0.2;box(16,0.6,14,xe-7,6.2,(z0+z1)/2,stone);for(const dz of [-6,6])box(0.7,6,0.7,xe-14,3,(z0+z1)/2+dz,stone);
 box(7,3.4,0.8,xe-26,1.7,(z0+z1)/2-12,lam({color:0xc8202a}));sign('GRAND | HYATT',xe-26,2.3,(z0+z1)/2-12.42,Math.PI,6.4,0.9,'#ffffff',null,'300 90px Georgia,serif');sign('GURGAON',xe-26,1.35,(z0+z1)/2-12.42,Math.PI,3.4,0.4,'#ffffff',null,'300 70px Georgia,serif');
 sign('GRAND | HYATT',xe-26,2.3,(z0+z1)/2-11.58,0,6.4,0.9,'#ffffff',null,'300 90px Georgia,serif');
 disc(xe-20,(z0+z1)/2,0,4,0.25,M.water);disc(xe-20,(z0+z1)/2,4,4.6,0.3,stone);for(let i=0;i<8;i++)palm(xe-8-i*4,(z0+z1)/2+(i%2?9:-9));label('Grand Hyatt Gurgaon',(x0+x1)/2,y0+H+12,(z0+z1)/2)}
// DoubleTree by Hilton (GCR west, Sector 56) - photo sphere: dark blue glass curtain-wall tower over a stone podium, timber-clad soffit at the podium edge,
// rooftop pool deck; road-facing name sign and porte-cochere
{const cx=-396,cz=3280,A=RS.A.pl,pr=A.proj(cx,cz),q=A.at(pr.s),ang=Math.atan2(q.dz,q.dx),ry=q.ry,stone=lam({color:0xd6c8b0});stone.userData.stone=true;
 const pod=obox([cx,cz],ang,46,40);banded(pod,2,4.5,stone,M.glassDark,1.4,0.5,0.6,{mull:[2.0,0.35]});
 const tw=obox(A.pt(pr.s,pr.t-3),ang,40,26);const gl=new THREE.MeshStandardMaterial({color:0x22375a,metalness:0.15,roughness:0.14,envMapIntensity:0.6,side:THREE.DoubleSide});GLASSES.push(gl);
 curtain(tw,9.6,9,3.6,gl,M.mullion,1.4);const timber=lam({color:0x9a5b33});const tw2=obox(A.pt(pr.s,pr.t-3),ang,42.4,28.4);prism(tw2,9.0,0.6,timber,1,null);
 prism(tw,9.6+32.4,1.6,stone,1,M.roof);roofKit(tw,9.6+34,{parMat:stone,noSolar:true});prism(obox(A.pt(pr.s,pr.t+4),ang,18,8),9.6+34,0.3,M.pool,1,null);
 const cp=A.pt(pr.s,pr.t-25.5);box(12,0.5,7,cp[0],5,cp[1],lam({color:0xf2efe8}),true,4,4,ry+Math.PI/2);for(const s of [-5,5]){const p=A.pt(pr.s+s,pr.t-28.5);box(0.4,5,0.4,p[0],2.5,p[1],M.metal)}
 const sp=A.pt(pr.s,pr.t-16.4);sign('DoubleTree by Hilton',sp[0],36,sp[1],ry+Math.PI/2,16,1.8,'#ffffff',null,'bold 80px Helvetica,Arial,sans-serif');
 label('DoubleTree by Hilton',cx,52,cz)}
// satellite trees along the route
{const plC=SEGP.C;for(const t of ROUTE.trees){const pr=plC.proj(t[0],t[1]);if(pr.s>DE0&&pr.s<DE1&&pr.t<-16&&pr.t>-36)continue;tree(t[0],t[1],t[2]*1.05,false)}}
// ---- traffic on the route (instanced: one draw call per part type): cars / SUVs in fleet colours and green-yellow autos in every lane,
//      keeping left; Dayma Rd northbound runs as a slow queue (Street View); parked cars along the service lanes
{const V=[];for(const k of ['A','B','C','D']){const pl=RS[k].pl,pr=PROF[ROUTE.segs[k].prof];for(const [t0,t1,ty] of pr.bands){if(ty!=='cw')continue;const n=pr.lanes,w=(t1-t0)/n,dir=(t0+t1)/2<0?1:-1;
   for(let i=0;i<n;i++){const jam=k==='C'&&dir<0,cnt=Math.max(2,Math.round(pl.L/(jam?13:70)));for(let j=0;j<cnt;j++)V.push({pl,t:t0+w*(i+0.5)+(R()-.5)*0.4,dir,s:(j+R()*0.5)*pl.L/cnt,v:jam?0.5+R()*0.7:6+R()*8,auto:R()<0.22,suv:R()<0.45,col:PAINT[(R()*PAINT.length)|0]})}}
   if(k==='A'||k==='D')for(const [t0,t1,ty] of pr.bands)if(ty==='svc')for(let s=20;s<pl.L-20;s+=12+R()*26){const side=(t0+t1)/2>0?1:-1;V.push({pl,t:side>0?t1-1.2:t0+1.2,dir:1,s,v:0,auto:false,suv:R()<0.45,col:PAINT[(R()*PAINT.length)|0]})}}
 window.ROUTE_PARKED=V.filter(v=>v.v===0).map(v=>{const q=v.pl.at(v.s);return [q.x+q.nx*v.t,q.z+q.nz*v.t,Math.atan2(-q.dx*v.dir,-q.dz*v.dir)]})}
var GH_WHEEL=null;
// ---- street life: stray dogs, cows on the open verges, vendor carts with umbrellas, chai stalls under blue tarps, litter on the shoulders
{const part=(key,geo,mat,x,z,ry,lx,ly,lz,sx,sy,sz,col)=>{const c=Math.cos(ry),s=Math.sin(ry);put(key,geo,mat,x+lx*c+lz*s,ly,z-lx*s+lz*c,ry,sx,sy,sz,col)};
 const fur=[0xb08050,0x8a6a48,0x2b2622,0xd9c7a8,0x9c7b5a,0x6b5440],cowc=[0xf0ece4,0xd8d2c8,0x9a948c,0xe7dfd2];
 function dog(x,z,ry,lying){const col=fur[(R()*fur.length)|0];if(lying){part('dogB',G.box,lam({color:0xffffff}),x,z,ry,0,0.18,0,0.32,0.26,0.75,col);part('dogH',G.box,lam({color:0xffffff}),x,z,ry,0.1,0.2,0.45,0.2,0.18,0.24,col);return}
   part('dogB',G.box,lam({color:0xffffff}),x,z,ry,0,0.48,0,0.26,0.26,0.7,col);part('dogH',G.box,lam({color:0xffffff}),x,z,ry,0,0.66,0.42,0.18,0.2,0.26,col);part('dogT',G.box,lam({color:0xffffff}),x,z,ry,0,0.62,-0.42,0.05,0.05,0.3,col);
   for(const [lx,lz] of [[-0.09,0.25],[0.09,0.25],[-0.09,-0.25],[0.09,-0.25]])part('dogL',G.box,lam({color:0xffffff}),x,z,ry,lx,0.18,lz,0.06,0.36,0.06,col)}
 function cow(x,z,ry){const col=cowc[(R()*cowc.length)|0];part('cowB',G.box,lam({color:0xffffff}),x,z,ry,0,1.05,0,0.75,0.8,1.8,col);part('cowH',G.box,lam({color:0xffffff}),x,z,ry,0,1.2,1.1,0.4,0.42,0.55,col);part('cowHump',G.box,lam({color:0xffffff}),x,z,ry,0,1.5,0.6,0.4,0.25,0.35,col);
   for(const sd of [-1,1])part('cowHorn',G.box,M.darkgrey,x,z,ry,sd*0.16,1.5,1.12,0.05,0.25,0.05);for(const [lx,lz] of [[-0.25,0.65],[0.25,0.65],[-0.25,-0.65],[0.25,-0.65]])part('cowL',G.box,lam({color:0xffffff}),x,z,ry,lx,0.33,lz,0.13,0.66,0.13,col);
   part('cowT',G.box,lam({color:0xffffff}),x,z,ry,0,0.8,-0.92,0.05,0.7,0.05,col)}
 function cart(x,z,ry){const um=[0xd32f2f,0x1e88e5,0xfdd835,0x43a047][(R()*4)|0];part('cartB',G.box,lam({color:0x7a5236}),x,z,ry,0,0.85,0,1.2,0.12,2.2);part('cartS',G.box,lam({color:0x5e3d27}),x,z,ry,0,0.95,0,1.25,0.2,2.25);
   for(const lz of [-0.7,0.7])part('cartW',G.cyl,M.black,x,z,ry,0,0.42,lz,0.84,0.1,0.84);put('cartU',new THREE.ConeGeometry(1.4,0.6,10),lam({color:0xffffff}),x,2.55,z,0,1,1,1,um);put('cartP',G.cyl,M.metal,x,1.6,z,0,0.06,1.6,0.06);
   for(let i=0;i<6;i++)part('cartFr',G.box,lam({color:0xffffff}),x,z,ry,(R()-.5)*0.9,1.05+R()*0.1,(R()-.5)*1.8,0.25,0.15,0.25,[0xe53935,0xfb8c00,0xfdd835,0x7cb342,0x8e24aa][(R()*5)|0])}
 function chai(x,z,ry){part('chaiS',G.box,lam({color:0x8d8a84}),x,z,ry,0,1.1,0,2.6,2.2,2.2);part('chaiT',G.box,lam({color:0x1f5fbf,side:THREE.DoubleSide}),x,z,ry,0,2.4,0.9,3.6,0.05,3.4);part('chaiC',G.box,lam({color:0xb0a89a}),x,z,ry,0,0.5,1.3,2.4,1.0,0.5);
   for(let i=0;i<3;i++)part('chaiB',G.box,lam({color:0x6d4c41}),x,z,ry,-1+i,0.4,2.6,0.9,0.1,0.3)}
 const pick=(k,band)=>{const pl=RS[k].pl,B=PROF[ROUTE.segs[k].prof].bands.filter(b=>b[2]===band);if(!B.length)return null;const b=B[(R()*B.length)|0],s=20+R()*(pl.L-40),t=b[0]+0.6+R()*(b[1]-b[0]-1.2);return [...pl.pt(s,t),pl.at(s).ry]};
 for(let i=0;i<34;i++){const k=['A','B','C','D'][(R()*4)|0],p=pick(k,R()<0.5?'foot':(k==='A'||k==='D'?'svc':'verge'));if(p)dog(p[0],p[1],p[2]+R()*6,R()<0.55)}
 for(let i=0;i<22;i++){const z=ZMIN+R()*(ZMAX-ZMIN),w=R()<0.5;dog(w?X.wFoot[0]+1+R()*3:X.eFoot[0]+0.8+R()*4.5,z,R()*6,R()<0.6)}
 for(let i=0;i<9;i++){const k=['B','C','C','B','C'][(R()*5)|0],p=pick(k,'verge');if(p)cow(p[0],p[1],p[2]+(R()-.5)*1.5)}
 for(const [k,s,t] of [['A',880,-29],['A',905,29],['A',1255,-29],['B',30,-22],['B',60,21],['C',30,22],['A',120,-29],['A',600,29]]){const pl=RS[k].pl,p=pl.pt(s,t);cart(p[0]+R()*2,p[1]+R()*2,pl.at(s).ry+R());if(R()<0.6)chai(...pl.pt(s+8,t+(t>0?1.5:-1.5)),pl.at(s).ry+(t>0?-Math.PI/2:Math.PI/2))}
 for(const k of ['B','C','A']){const pl=RS[k].pl;for(let i=0;i<220;i++){const s=R()*pl.L,sd=R()<0.5?-1:1,B=PROF[ROUTE.segs[k].prof].bands,ed=sd>0?B[B.length-1][1]:B[0][0],p=pl.pt(s,ed-sd*(0.3+R()*5));
   put('litter',G.box,lam({color:0xffffff}),p[0],0.06,p[1],R()*6,0.15+R()*0.35,0.02,0.1+R()*0.3,[0xf5f5f5,0x2196f3,0xe53935,0x212121,0xfdd835,0x8bc34a][(R()*6)|0])}}
 for(let i=0;i<10;i++){const p=pick(['B','C'][(R()*2)|0],'verge');if(p){const g=new THREE.ConeGeometry(1.5+R()*2,0.8+R()*0.8,9);g.translate(p[0],0.4,p[1]);add(g,lam({map:T.dirt}))}}
 // ---- Ghata village lanes: people at doorways and walking, parked motorbikes, cows, dogs, handcarts; concrete poles with service
 //      cables slung to the rooftops (everything placed in the lanes: rejection-sampled against the house footprints)
 {const tri=(a,n)=>{const o=[];for(let i=0;i<a.length;i+=n)o.push(a.slice(i,i+n));return o};const HS=tri(GHV.h,7),grid=new Map(),key=(x,z)=>((x/16)|0)+','+((z/16)|0);
  for(const h of HS){const r=Math.hypot(h[2],h[3])/2+1;for(let gx=Math.floor((h[0]-r)/16);gx<=Math.floor((h[0]+r)/16);gx++)for(let gz=Math.floor((h[1]-r)/16);gz<=Math.floor((h[1]+r)/16);gz++){const k=gx+','+gz;(grid.get(k)||grid.set(k,[]).get(k)).push(h)}}
  const inside=(x,z,pad)=>{for(const h of (grid.get(Math.floor(x/16)+','+Math.floor(z/16))||[])){const c=Math.cos(h[4]),s=Math.sin(h[4]),dx=x-h[0],dz=z-h[1],u=dx*c-dz*s,v=dx*s+dz*c;if(Math.abs(u)<h[2]/2+pad&&Math.abs(v)<h[3]/2+pad)return h}return null};
  const VP=tri(GHV.vill,2),inPoly=(x,z)=>pip([x,z],VP);let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const [x,z] of VP){x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z)}
  const lanePt=(pad=0.6)=>{for(let k=0;k<60;k++){const x=x0+R()*(x1-x0),z=z0+R()*(z1-z0);if(inPoly(x,z)&&!inside(x,z,pad))return [x,z]}return null};
  const near=(x,z,r)=>{const out=[];for(let gx=Math.floor((x-r)/16);gx<=Math.floor((x+r)/16);gx++)for(let gz=Math.floor((z-r)/16);gz<=Math.floor((z+r)/16);gz++)for(const h of (grid.get(gx+','+gz)||[]))if(Math.hypot(h[0]-x,h[1]-z)<r&&!out.includes(h))out.push(h);return out};
  // people
  const P=[];for(let i=0;i<640;i++){const p=lanePt(0.5);if(!p)continue;P.push(person(pline([[p[0],p[1]],[p[0]+0.01,p[1]+1]]),0,0,0,1,{y:0.02}))}
  for(const [cx,cz,sd,F] of tri(GHV.c,4))if(R()<0.06){const o=sd*2.6;P.push(person(pline([[cx-0.922*o*0.0+0.922*sd*2.4,cz-0.387*sd*2.4],[cx+0.922*sd*2.4+0.01,cz-0.387*sd*2.4+1]]),0,0,0,1,{y:0.02}))}
  window.GH_PEOPLE=instPeople(P);
  // motorbikes and scooters parked against the walls
  const WHEEL=GH_WHEEL||(GH_WHEEL=(()=>{const g=new THREE.CylinderGeometry(0.31,0.31,0.1,12);g.rotateZ(Math.PI/2);return g})());const BIKE=[0x1a1a1a,0xb71c1c,0x0d47a1,0x263238,0x9e9e9e,0x4a148c,0xf5f5f5];
  for(let i=0;i<140;i++){const p=lanePt(0.35);if(!p)continue;const h=inside(p[0],p[1],1.6);const ry=h?h[4]+(R()<0.5?0:Math.PI/2):R()*6.28;const c=Math.cos(ry),sn=Math.sin(ry),at=(lz,y)=>[p[0]+lz*sn,y,p[1]+lz*c];
   const col=BIKE[(R()*BIKE.length)|0];{const q=at(0,0.62);put('mbBody',G.box,lam({color:0xffffff}),q[0],q[1],q[2],ry,0.34,0.42,1.25,col)}{const q=at(-0.15,0.9);put('mbSeat',G.box,M.black,q[0],q[1],q[2],ry,0.3,0.1,0.7)}
   for(const lz of [-0.62,0.62]){const q=at(lz,0.31);put('mbWheel',WHEEL,M.black,q[0],q[1],q[2],ry,1,1,1)}{const q=at(0.62,1.05);put('mbBar',G.box,M.metal,q[0],q[1],q[2],ry,0.7,0.04,0.04)}{const q=at(0.7,0.85);put('mbLamp',G.box,km(0xf5f2e8),q[0],q[1],q[2],ry,0.16,0.14,0.08)}}
  // cows, dogs, handcarts, plastic chairs and charpais outside doors
  for(let i=0;i<22;i++){const p=lanePt(1.2);if(p)cow(p[0],p[1],R()*6.28)}
  for(let i=0;i<40;i++){const p=lanePt(0.5);if(p)dog(p[0],p[1],R()*6.28,R()<0.6)}
  for(let i=0;i<12;i++){const p=lanePt(1.4);if(p)cart(p[0],p[1],R()*6.28)}
  for(let i=0;i<60;i++){const p=lanePt(0.4);if(!p)continue;const ry=R()*6.28;if(R()<0.5)put('ghChair',G.box,km(0xffffff),p[0],0.42,p[1],ry,0.46,0.84,0.46,[0xf5f5f5,0x1e88e5,0xc62828,0x2e7d32][(R()*4)|0]);
   else{put('ghCot',G.box,km(0x8d6e4b),p[0],0.42,p[1],ry,0.9,0.08,1.9);for(const [a,b] of [[-0.4,-0.9],[0.4,-0.9],[-0.4,0.9],[0.4,0.9]]){const c=Math.cos(ry),sn=Math.sin(ry);put('ghCotL',G.box,km(0x5d4037),p[0]+a*c+b*sn,0.2,p[1]-a*sn+b*c,ry,0.06,0.4,0.06)}}}
  // electric poles (RCC, crossarm) in the lanes, spaced out; each feeds the nearest houses with sagging service cables, poles linked to each other
  const poles=[];for(let i=0;i<400&&poles.length<90;i++){const p=lanePt(1.0);if(p&&!poles.some(q=>Math.hypot(q[0]-p[0],q[1]-p[1])<24))poles.push(p)}
  const pos=[],wire=(a,b,sag)=>{let prev=a;for(let k=1;k<=6;k++){const f=k/6,pt=[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f-Math.sin(f*Math.PI)*sag,a[2]+(b[2]-a[2])*f];pos.push(...prev,...pt);prev=pt}};
  for(const p of poles){put('ghPole',G.box,km(0x9e9a92),p[0],4.0,p[1],R(),0.22,8,0.22);const ry=R()*3;put('ghArm',G.box,km(0x6d6f72),p[0],7.6,p[1],ry,1.6,0.08,0.08);put('ghBox',G.box,km(0x5f6b6d),p[0],3.0,p[1],ry,0.35,0.5,0.25);
   const top=[p[0],7.55,p[1]];for(const h of near(p[0],p[1],28).sort(()=>R()-0.5).slice(0,6)){const H=(h[5]||1)*(h[6]===1?2.8:3.0),c=Math.cos(h[4]),s=Math.sin(h[4]),dx=p[0]-h[0],dz=p[1]-h[1];
     const u=Math.max(-h[2]/2,Math.min(h[2]/2,dx*c-dz*s)),v=Math.max(-h[3]/2,Math.min(h[3]/2,dx*s+dz*c)),ex=h[0]+u*c+v*s,ez=h[1]-u*s+v*c;wire(top,[ex,Math.max(2.8,H-0.4),ez],0.5)}
   for(const q of poles){const d=Math.hypot(q[0]-p[0],q[1]-p[1]);if(d>1&&d<40&&q[0]>p[0])for(const o of [-0.6,0.6])wire([p[0]+o,7.6,p[1]],[q[0]+o,7.6,q[1]],0.9)}}
  {const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));scene.add(new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:0x1d1d1d})))}}
}
// ---- people on the route: walkers on every footpath, crowds at the metro station, bus stops, vendor carts, guards at gates
{const P=[];for(const k of ['A','B','C','D']){const pl=RS[k].pl,B=PROF[ROUTE.segs[k].prof].bands.filter(b=>b[2]==='foot');for(const b of B){const c=(b[0]+b[1])/2;for(let i=0;i<Math.round(pl.L/15);i++)P.push(person(pl,c+(Math.random()-.5)*1.4,Math.random()*pl.L,Math.random()<0.7?1.0+Math.random()*0.5:0,Math.random()<0.5?1:-1))}}
 const A=RS.A.pl;for(let i=0;i<26;i++)P.push(person(A,(Math.random()<.5?-1:1)*(28+Math.random()*2.5),870+Math.random()*40,0,1));   // metro station crowd at the stair foot
 const D=RS.D.pl,s5=D.proj(5,4590).s;for(const t of [-27.4,27.4])for(let i=0;i<5;i++)P.push(person(D,t+(Math.random()-.5),s5+(Math.random()-.5)*6,0,1));   // bus stops
 for(const [k,s,t] of [['A',880,-29],['A',905,29],['B',30,-22],['C',30,22]])for(let i=0;i<3;i++)P.push(person(RS[k].pl,t+(Math.random()-.5)*2,s+(Math.random()-.5)*4,0,1));   // around vendor carts
 for(const [x,z] of [[66,4556],[-56,4556]])P.push(Object.assign(person(pline([[x,z],[x,z+1]]),0,0,0,1),{col:0x2b3a55,low:0x2b3a55,sari:false,face:0,y:0.05}));   // gate guards in navy
 window.ROUTE_PEOPLE=instPeople(P)}
{const A=RS.A.pl,s=A.proj(-71.9,2578).s,t=-29.2,q=A.at(s),ry=q.ry,P=(o,u)=>{const p=A.pt(s+u,t+o);return p};
 for(const u of [-4,0,4])for(const o of [-0.9,0.9]){const a=P(o,u);put('bsPost',G.box,M.metal,a[0],1.4,a[1],ry,0.1,2.8,0.1)}const rf=P(0,0);put('bs2Roof',G.box,lam({color:0x2e7d4f}),rf[0],2.85,rf[1],ry,2.6,0.12,9.2);
 const hd=P(0.2,0);put('bs2Head',G.box,lam({color:0x2e7d4f}),hd[0],3.25,hd[1],ry,0.1,0.7,9.0);sign('PRIME DEVELOPMENTS',hd[0]+q.nx*0.06*-1,3.25,hd[1]+q.nz*0.06*-1,ry+Math.PI/2,8.6,0.6,'#ffffff',null,'bold 70px Helvetica,Arial,sans-serif');
 const bk=P(-0.85,0);put('bsBack',G.box,M.glassRail,bk[0],1.4,bk[1],ry,0.04,1.8,8.4);const bn=P(-0.4,0);put('bsBench',G.box,M.metal,bn[0],0.55,bn[1],ry,0.45,0.08,6);
 const Pp=[];for(let i=0;i<7;i++)Pp.push(person(A,t+(Math.random()-.5)*1.4,s+(Math.random()-.5)*7,0,1));window.BUS_PEOPLE=instPeople(Pp)}
// ---- route camera presets
window.ROUTEV={ait:[[30,30,2230],[5,0,2330]],gcr:[[-60,1.7,2520],[-120,3,2700]],stn:[[-215,6,3020],[-290,10,3180]],junc:[[-360,14,3480],[-420,4,3600]],dayma:[[-880,1.7,3840],[-930,4,4060]],arch:[[-500,2,4626],[100,10,4590]]};
}
