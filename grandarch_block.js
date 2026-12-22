// =====================================================================================================
// IREO GRAND ARCH, Sector 58 - modelled block by block (satellite traces + site plan + photos, Apr 2026 Street View)
//  The Arch (GA-WW + GA-EW wings bridged at the top): blue glass curtain faces with white slab bands, cream stone cladding on the
//  inner faces of the opening and the soffit (with a recessed box), crown band, double-height glazed lobbies
//  Towers B, C, D, F, G: white shear-wall spine, staggered cantilevered balcony slabs with frameless glass rails, blue glass
//  Mid-rise blocks A, H, J: white boxes, staggered projecting square frames, grey jaali screen panels, roof pergola slabs
//  Clubhouse + pools, tennis courts, central green on the axis to the Arch, herringbone drives, palms, gate with the IREO CITY sign
// =====================================================================================================
{
const GA={};
// ---- procedural materials (modelled detail, no photos)
const stoneT=tex(512,512,(g,w,h)=>{g.fillStyle='#e4dac4';g.fillRect(0,0,w,h);const pw=w/4,ph=h/8;for(let y=0;y<8;y++)for(let x=0;x<4;x++){const v=(R()-.5)*14;g.fillStyle=`rgb(${228+v},${218+v},${196+v})`;g.fillRect(x*pw+2,y*ph+2,pw-4,ph-4);
  for(let k=0;k<30;k++){g.fillStyle=`rgba(${150+R()*60},${130+R()*50},${100+R()*40},.10)`;g.fillRect(x*pw+R()*pw,y*ph+R()*ph,2+R()*14,1+R()*2)}}g.fillStyle='rgba(90,80,60,.5)';for(let y=0;y<=8;y++)g.fillRect(0,y*ph-1,w,2);for(let x=0;x<=4;x++)g.fillRect(x*pw-1,0,2,h)});
const stone=lam({map:stoneT}),white=lam({color:0xf3f1ec}),whiteW=lam({map:tex(256,256,(g,w,h)=>{g.fillStyle='#f2f0ea';g.fillRect(0,0,w,h);speckle(g,w,h,3000,['rgba(0,0,0,.04)','rgba(255,255,255,.3)'],1,2);
  const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(90,85,75,.10)');g.fillStyle=gr;g.fillRect(0,0,w,h)})});
const gBlue=new THREE.MeshStandardMaterial({color:0x4d79a8,metalness:0.1,roughness:0.14,envMapIntensity:0.6,side:THREE.DoubleSide});GA.glass=gBlue;
const gTower=new THREE.MeshStandardMaterial({color:0x52708e,metalness:0.1,roughness:0.15,envMapIntensity:0.6,side:THREE.DoubleSide});const gDark=new THREE.MeshStandardMaterial({color:0x2d3d4d,metalness:0.1,roughness:0.15,envMapIntensity:0.55,side:THREE.DoubleSide});GA.glassD=gDark;
const rail=new THREE.MeshStandardMaterial({color:0xd3e9ec,metalness:0,roughness:0.06,transparent:true,opacity:0.24,envMapIntensity:0.28,depthWrite:false,side:THREE.DoubleSide});   // clear frameless glass (photos)GLASSES.push(gBlue,gDark,rail,gTower);
const jaali=lam({map:tex(128,256,(g,w,h)=>{g.fillStyle='#5f6266';g.fillRect(0,0,w,h);g.strokeStyle='#e9e7e1';g.lineWidth=3;for(let y=12;y<h;y+=26)for(let x=(y/26|0)%2?14:0;x<w+14;x+=28){g.beginPath();g.ellipse(x,y,9,5,(x+y)%3,0,7);g.stroke();g.beginPath();g.moveTo(x,y-11);g.lineTo(x,y+11);g.stroke()}})});
const herring=lam({map:tex(512,512,(g,w,h)=>{g.fillStyle='#6d625a';g.fillRect(0,0,w,h);const u=16;for(let y=-2*u;y<h+2*u;y+=u)for(let x=-4*u;x<w+4*u;x+=4*u){const off=(y/u|0)%4*u;const c=()=>{const v=(R()-.5)*22;return `rgb(${158+v},${128+v},${112+v})`};g.fillStyle=c();g.fillRect(x+off,y,2*u-2,u-2);g.fillStyle=c();g.fillRect(x+off+2*u,y-u,u-2,2*u-2)}blotch(g,w,h,10,'rgba(40,30,20,.08)',20,60)})});
const lawn=lam({map:tex(512,512,(g,w,h)=>{g.fillStyle='#5f8f3a';g.fillRect(0,0,w,h);for(let i=0;i<8;i++){g.fillStyle=i%2?'rgba(255,255,255,.04)':'rgba(0,0,0,.04)';g.fillRect(0,i*h/8,w,h/8)}speckle(g,w,h,26000,['rgba(40,75,25,.45)','rgba(130,170,80,.4)'],1,3)})});
const MT=(k,geo,mat)=>k;   // pools keyed by name
// ---- generic oriented-rectangle helpers (axis aligned here: the complex is laid out on the frame grid)
const R4=(x0,x1,z0,z1)=>[[x0,z0],[x1,z0],[x1,z1],[x0,z1]];
// floor-by-floor solid core (closed: walls + every slab) so nothing is hollow or see-through
function solid(p,y0,F,FH,mat,slabMat){prism(p,y0,F*FH,mat,1,M.roof);const tri=THREE.ShapeUtils.triangulateShape(p.map(q=>new THREE.Vector2(q[0],q[1])),[]),pos=[];for(let f=0;f<=F;f++){const y=y0+f*FH-0.02;for(const t of tri)for(const k of t)pos.push(p[k][0],y,p[k][1])}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.computeVertexNormals();add(g,slabMat||M.slab||(M.slab=lam({color:0x6d6a64,side:THREE.DoubleSide})),false,true)}
// glass curtain face on one side of a box: white slab band + transom + mullions + balcony glass rail per floor
function cface(x0,z0,x1,z1,y0,F,FH,out,op={}){const L=Math.hypot(x1-x0,z1-z0),dx=(x1-x0)/L,dz=(z1-z0)/L,nx=out[0],nz=out[1],ry=Math.atan2(-dz,dx),mx=(x0+x1)/2,mz=(z0+z1)/2;
  for(let f=0;f<=F;f++){const y=y0+f*FH;put('gaBand',G.box,white,mx+nx*0.18,y,mz+nz*0.18,ry,L+0.4,0.42,0.36);if(f<F){put('gaTran',G.box,M.mullion,mx+nx*0.04,y+FH*0.62,mz+nz*0.04,ry,L,0.06,0.08);
      if(op.rail!==false)put('gaRail',G.box,rail,mx+nx*0.34,y+0.75,mz+nz*0.34,ry,L,0.95,0.03);if(op.rail!==false)put('gaRailT',G.box,M.metal,mx+nx*0.34,y+1.23,mz+nz*0.34,ry,L,0.04,0.05)}}
  const st=op.step||1.5;for(let s=st;s<L-0.2;s+=st){const x=x0+dx*s,z=z0+dz*s;put('gaMul',G.box,M.mullion,x+nx*0.06,y0+F*FH/2,z+nz*0.06,ry,0.08,F*FH,0.12)}
  for(const s of [0,L]){const x=x0+dx*s,z=z0+dz*s;put('gaEdge',G.box,white,x+nx*0.15,y0+F*FH/2,z+nz*0.15,ry,0.6,F*FH,0.4)}}
// ======================= THE ARCH =======================
{const W0=[72,92],E0=[120,141],Z0=4362,Z1=4394,FH=3.3,F=32,FO=24,H=F*FH,HO=FO*FH;GA.arch={W0,E0,Z0,Z1,H,HO};
 // closed cores: two legs full height, bridge from the opening soffit to the roof
 for(const [a,b] of [W0,E0])solid(R4(a,b,Z0,Z1),0,F,FH,gBlue);
 solid(R4(W0[1],E0[0],Z0,Z1),HO,F-FO,FH,gBlue);
 // curtain faces: south (green side), north, outer sides; bridge front + back
 for(const [a,b] of [W0,E0]){cface(a,Z1,b,Z1,0,F,FH,[0,1]);cface(b,Z0,a,Z0,0,F,FH,[0,-1])}
 cface(W0[0],Z0,W0[0],Z1,0,F,FH,[-1,0],{rail:false});cface(E0[1],Z1,E0[1],Z0,0,F,FH,[1,0],{rail:false});
 cface(W0[1],Z1,E0[0],Z1,HO,F-FO,FH,[0,1]);cface(E0[0],Z0,W0[1],Z0,HO,F-FO,FH,[0,-1]);
 // the opening (photos): pale stone inner faces with a grid of tall windows, a stack of cantilevered balconies (white slabs, end fins,
 // frameless glass rails, full-height sliding glass behind) at the green-side corner of each inner face, white soffit with a
 // two-storey box hung under the bridge (window rows on both long faces) and downlights in the soffit
 box(0.5,HO,Z1-Z0,W0[1]+0.25,HO/2,(Z0+Z1)/2,stone,true,4.8,4.8);box(0.5,HO,Z1-Z0,E0[0]-0.25,HO/2,(Z0+Z1)/2,stone,true,4.8,4.8);
 box(E0[0]-W0[1],0.6,Z1-Z0,(W0[1]+E0[0])/2,HO-0.3,(Z0+Z1)/2,whiteW,true,4.8,4.8);
 {const BZ=9.5,PJ=2.4,zc=Z1-BZ/2;
  for(const [fx,sg] of [[W0[1]+0.5,1],[E0[0]-0.5,-1]]){
   for(let f=0;f<FO;f++){const y=f*FH;
    for(let z=Z0+2.5;z<Z1-BZ-1.5;z+=4){put('gaIWin',G.box,gDark,fx+sg*0.03,y+1.55,z,0,0.06,2.3,1.7);put('gaISill',G.box,white,fx+sg*0.08,y+0.38,z,0,0.16,0.08,1.9);put('gaIHead',G.box,white,fx+sg*0.06,y+2.75,z,0,0.12,0.12,1.9)}
    if(f<1)continue;
    put('gaBSlab',G.box,white,fx+sg*PJ/2,y-0.12,zc,0,PJ,0.3,BZ);
    put('gaBRail',G.box,rail,fx+sg*(PJ-0.06),y+0.55,zc,0,0.03,0.95,BZ-0.3);put('gaBRailT',G.box,M.metal,fx+sg*(PJ-0.06),y+1.03,zc,0,0.05,0.04,BZ-0.3);
    put('gaBDoor',G.box,gTower,fx+sg*0.03,y+1.45,zc,0,0.06,2.7,BZ-0.6);for(const dz of [-2.3,0,2.3])put('gaBFrame',G.box,M.mullion,fx+sg*0.07,y+1.45,zc+dz,0,0.04,2.7,0.08)}
   for(const zz of [Z1-BZ,Z1-0.15])box(PJ,HO-FH+0.2,0.3,fx+sg*PJ/2,FH+(HO-FH)/2-0.3,zz,white,true)}}
 {const cx=(W0[1]+E0[0])/2,cz=(Z0+Z1)/2,w=E0[0]-W0[1]-1.0,d=12,h=2*FH,yb=HO-0.6-h;box(w,h,d,cx,yb+h/2,cz,whiteW,true,4.8,4.8);
  for(const s of [-1,1]){const zf=cz+s*(d/2+0.03);for(let r=0;r<2;r++){const yc=yb+FH*r+1.6;for(let x=-w/2+1.6;x<w/2-1.2;x+=2.4)put('gaHWin',G.box,gDark,cx+x,yc,zf,0,1.9,1.7,0.06);put('gaHBand',G.box,white,cx,yb+FH*r+0.05,zf+s*0.06,0,w,0.3,0.12)}}
  for(let x=-w/2+2;x<w/2-1;x+=4)for(const z of [-d/2-6.5,-d/2-3,d/2+3])put('gaDown',G.cyl,M.lamp,cx+x,HO-0.62,cz+z,0,0.32,0.04,0.32);
  for(let x=-w/2+2;x<w/2-1;x+=4)for(const z of [-d/2+2,0,d/2-2])put('gaDown',G.cyl,M.lamp,cx+x,yb-0.02,cz+z,0,0.32,0.04,0.32)}
 // crown: white band, parapet, recessed top floor, lift/stair rooms; roof services
 prism(R4(W0[0]-0.4,E0[1]+0.4,Z0-0.4,Z1+0.4),H,1.6,white,1,M.roof);roofKit(R4(W0[0],E0[1],Z0,Z1),H+1.6,{res:true,noSolar:false,parMat:white,parH:1.1});
 // ground: glazed double-height lobbies projecting toward the green (see-through glass, furnished and lit inside), porte-cochere over the drop-off drive
 {const lg=new THREE.MeshStandardMaterial({color:0xbcd6de,transparent:true,opacity:0.26,metalness:0.1,roughness:0.05,envMapIntensity:0.7,depthWrite:false,side:THREE.DoubleSide});GLASSES.push(lg);
  const marble=lam({color:0xefe9dd}),wood=lam({color:0x5b3a26}),steel=lam({color:0xa9adb2}),glow=new THREE.MeshBasicMaterial({color:0xfff1d6});
  for(const [a,b,nm] of [[W0[0],W0[1],'GRAND ARCH - WEST WING'],[E0[0],E0[1],'GRAND ARCH - EAST WING']]){const cx=(a+b)/2,W=b-a-4,D=3.2;
   box(W,0.15,D,cx,0.075,Z1+D/2,marble);box(W+0.4,0.4,D+0.4,cx,7.4,Z1+D/2,white);box(W,7.0,0.05,cx,3.65,Z1+D,lg,false);for(const s of [-1,1])box(0.05,7.0,D,cx+s*W/2,3.65,Z1+D/2,lg,false);
   for(let x=-W/2;x<=W/2+0.01;x+=2)put('lbMul',G.box,M.metal,cx+x,3.65,Z1+D,0,0.08,7.0,0.1);put('lbTran',G.box,M.metal,cx,3.4,Z1+D,0,W,0.08,0.1);
   box(4,1.1,0.8,cx,0.7,Z1+1.4,wood);box(4.2,0.06,0.95,cx,1.28,Z1+1.4,marble);box(6,2.4,0.06,cx,3.4,Z1+0.05,lam({color:0x2a2c30}));sign('IREO',cx,3.4,Z1+0.1,0,3.2,1.1,'#d8c08a',null,'bold 300px Georgia,serif');
   for(const s of [-1,1]){box(1.5,2.7,0.05,cx+s*(W/2-2),1.5,Z1+0.06,steel);box(0.04,2.7,0.06,cx+s*(W/2-2),1.5,Z1+0.08,lam({color:0x30343a}));box(2.2,0.45,0.9,cx+s*4.5,0.4,Z1+2.4,lam({color:0x8b8f94}));box(2.2,0.6,0.2,cx+s*4.5,0.75,Z1+2.85,lam({color:0x7c8086}))}
   for(let x=-W/2+1.5;x<W/2;x+=3)box(1.2,0.04,1.0,cx+x,7.17,Z1+D/2,glow,false);{const g2=new THREE.CylinderGeometry(0.6,0.4,1.2,12);g2.translate(cx,5.8,Z1+D/2);add(g2,glow,false)}
   put('rkPot',G.cyl,rkInit().pot,cx+W/2-1,0.5,Z1+D-0.8,0,0.8,0.8,0.8);put('itPlant',LEAFCARD,M.hedgeCard,cx+W/2-1,1.5,Z1+D-0.8,0,0.9,1.2,0.9,0x3f7a2c);
   box(W+2,0.5,9,cx,7.6,Z1+D+4.5,white);for(const s of [-1,1])box(0.45,7.4,0.45,cx+s*(W/2+0.4),3.7,Z1+D+8.6,M.metal);
   sign(nm,cx,7.65,Z1+D+9.06,0,W,0.5,'#3a3f46','#f3f1ec','bold 70px Helvetica,Arial,sans-serif');for(let i=0;i<3;i++)box(W-1+i*0.6,0.15,0.35,cx,0.075+i*0.15,Z1+D+0.2+i*0.35,lam({color:0xd8d0c0}))}}
 // under the arch: paved court, round planter with a sculpture, uplighters
 quad(W0[1],E0[0],Z0,Z1+6,0.04,herring,6);{const g=new THREE.CylinderGeometry(4,4.2,0.6,32);g.translate((W0[1]+E0[0])/2,0.3,(Z0+Z1)/2);add(g,stone);disc((W0[1]+E0[0])/2,(Z0+Z1)/2,0,3.7,0.61,lawn)}
 {const g=new THREE.TorusKnotGeometry(1.2,0.25,64,8);g.translate((W0[1]+E0[0])/2,3.2,(Z0+Z1)/2);add(g,M.metal)}
 sign('IREO  THE GRAND ARCH',(W0[0]+E0[1])/2,H-3.5,Z1+0.45,0,30,2.4,'#ffffff',null,'bold 110px Helvetica,Arial,sans-serif');
 label('Ireo Grand Arch - The Arch',(W0[0]+E0[1])/2,H+14,(Z0+Z1)/2)}
// ======================= TOWERS: white spine + staggered cantilever balconies =======================
function iTower(x0,x1,z0,z1,F,name,op={}){const FH=3.3,H=F*FH,cx=(x0+x1)/2,cz=(z0+z1)/2,W=x1-x0,D=z1-z0,long=W>=D;
  solid(R4(x0+1.2,x1-1.2,z0+1.2,z1-1.2),0,F,FH,gTower);
  // spine: white shear walls on the two short ends + a central fin, with slot windows
  const ends=long?[[x0+0.6,cz,1.6,D],[x1-0.6,cz,1.6,D]]:[[cx,z0+0.6,W,1.6],[cx,z1-0.6,W,1.6]];
  // cream end walls with an irregular pattern of small punched windows (photos: "perforated" spine)
  const creamW=GA.creamW||(GA.creamW=lam({map:whiteW.map,color:0xf1e6d2}));
  for(const [ex,ez,ew,ed] of ends){box(ew,H+3,ed,ex,(H+3)/2,ez,creamW,true,4,4);const span=long?ed:ew,sg=long?Math.sign(ex-cx):Math.sign(ez-cz),n=Math.max(3,Math.round(span/4.6));
    for(let f=0;f<F;f++)for(let k=0;k<n;k++){if(R()<0.22)continue;const u=-span/2+1.2+(span-2.4)*(k+0.5)/n+(R()-0.5)*1.6,y=f*FH+1.0+R()*0.5,w=0.7+R()*0.5,h=0.9+R()*0.5;
      if(long)put('itPunch',G.box,gDark,ex+sg*(ew/2+0.02),y+h/2,ez+u,0,0.06,h,w);else put('itPunch',G.box,gDark,ex+u,y+h/2,ez+sg*(ed/2+0.02),0,w,h,0.06)}}
  box(long?2.2:W*0.25,H+5,long?D*0.25:2.2,cx+(long?W*0.18:0),(H+5)/2,cz+(long?0:D*0.18),whiteW,true,4,4);
  // staggered balconies on the two long faces: deep and shallow slabs alternate floor to floor and shift sideways
  const c0=[x0+1.2,x1-1.2,z0+1.2,z1-1.2],faces=long?[[[c0[0]+1,c0[3]],[c0[1]-1,c0[3]],[0,1]],[[c0[1]-1,c0[2]],[c0[0]+1,c0[2]],[0,-1]]]:[[[c0[1],c0[2]+1],[c0[1],c0[3]-1],[1,0]],[[c0[0],c0[3]-1],[c0[0],c0[2]+1],[-1,0]]];
  for(const [[ax,az],[bx,bz],[nx,nz]] of faces){const L=Math.hypot(bx-ax,bz-az),dx=(bx-ax)/L,dz=(bz-az)/L,ry=Math.atan2(-dz,dx);
    for(let f=1;f<=F;f++){const y=f*FH,deep=f%2?2.6:1.5,sh=(f%2?-1:1)*L*0.08,bw=L*0.78,mx=(ax+bx)/2+dx*sh,mz=(az+bz)/2+dz*sh;
      put('itSlab',G.box,white,mx+nx*deep/2,y,mz+nz*deep/2,ry,bw,0.3,deep);put('itRail',G.box,rail,mx+nx*(deep-0.05),y+0.65,mz+nz*(deep-0.05),ry,bw,1.0,0.03);
      for(const s of [-bw/2,bw/2])put('itRailS',G.box,rail,mx+dx*s+nx*deep/2,y+0.65,mz+dz*s+nz*deep/2,ry+Math.PI/2,deep,1.0,0.03);
      if(f<F&&R()<0.25)put('itPlant',LEAFCARD,M.hedgeCard,mx+dx*(R()-.5)*bw*0.8+nx*(deep-0.5),y+0.6,mz+dz*(R()-.5)*bw*0.8+nz*(deep-0.5),0,0.4,0.45,0.4,HEDGE[(R()*HEDGE.length)|0]);
      if(f<F&&R()<0.3)put('kAC',G.box,rkInit().split,mx+dx*(bw/2-0.6)+nx*0.6,y+0.45,mz+dz*(bw/2-0.6)+nz*0.6,ry,0.85,0.58,0.36)}
    for(let s=1.5;s<L;s+=1.6)put('itMul',G.box,M.mullion,ax+dx*s+nx*0.05,H/2,az+dz*s+nz*0.05,ry,0.07,H,0.1)}
  // stepped crown with a pergola frame
  prism(R4(x0+3,x1-3,z0+3,z1-3),H,4,whiteW,1,M.roof);for(let i=0;i<5;i++)put('itPerg',G.box,white,x0+3+(W-6)*i/4,H+5.6,cz,0,0.35,0.35,D-4);put('itPergB',G.box,white,cx,H+5.9,cz,0,W-5,0.35,0.35);
  roofKit(R4(x0+3,x1-3,z0+3,z1-3),H+4,{res:true,noSolar:true,parMat:white,parH:0.9,margin:1.2});
  // lobby: glazed double-height entrance on the side facing the internal drive, canopy, tower name, planters
  const ex=op.door||[cx,z1],dn=op.dn||[0,1],ery=Math.atan2(dn[0],dn[1]);box(dn[0]?0.3:10,7,dn[0]?10:0.3,ex[0]+dn[0]*0.2,3.5,ex[1]+dn[1]*0.2,gDark,false);
  box(dn[0]?6:12,0.45,dn[0]?12:6,ex[0]+dn[0]*3.2,7.3,ex[1]+dn[1]*3.2,white);for(const s of [-1,1])box(0.3,7.1,0.3,ex[0]+dn[0]*5.8+(dn[0]?0:s*5.4),3.55,ex[1]+dn[1]*5.8+(dn[0]?s*5.4:0),M.metal);
  sign(name,ex[0]+dn[0]*6.35,6.9,ex[1]+dn[1]*6.35,ery,9,0.75,'#2e3338','#f3f1ec','bold 80px Helvetica,Arial,sans-serif');
  sign(name.replace('TOWER ',''),ex[0]+dn[0]*0.5,H-4,ex[1]+dn[1]*0.5,ery,4,4,'#9aa3ab',null,'bold 300px Helvetica,Arial,sans-serif');
  for(const s of [-1,1]){const px=ex[0]+dn[0]*6+(dn[0]?0:s*7.5),pz=ex[1]+dn[1]*6+(dn[0]?s*7.5:0);put('itPlanter',G.box,stone,px,0.45,pz,0,1.6,0.9,1.6);put('hedge',LEAFCARD,M.hedgeCard,px,1.2,pz,0,0.8,0.6,0.8,0x4f8a2e)}
  label(name.replace('TOWER','Tower'),cx,H+12,cz)}
iTower(172,209,4457,4500,30,'TOWER B',{door:[172,4478],dn:[-1,0]});
iTower(115,160,4455,4487,30,'TOWER C',{door:[115,4471],dn:[-1,0]});
iTower(168,200,4268,4307,31,'TOWER D',{door:[184,4307],dn:[0,1]});
iTower(-72,-28,4395,4430,30,'TOWER F',{door:[-28,4412],dn:[1,0]});
iTower(28,63,4400,4436,30,'TOWER G1',{door:[63,4418],dn:[1,0]});
iTower(12,58,4476,4512,29,'TOWER G2',{door:[58,4494],dn:[1,0]});
box(10,40,8,40,20,4456,whiteW);   // link core between the two Tower G blocks
// ======================= MID-RISE: white boxes, projecting square frames, jaali panels, roof pergola =======================
function midBlock(x0,x1,z0,z1,F,name,front){const FH=3.3,H=F*FH,p=R4(x0,x1,z0,z1);solid(p,0,F,FH,whiteW);
  const faces=[[[x0,z1],[x1,z1],[0,1]],[[x1,z0],[x0,z0],[0,-1]],[[x1,z1],[x1,z0],[1,0]],[[x0,z0],[x0,z1],[-1,0]]];
  // photos: white cubic mass with an irregular scatter of windows of mixed sizes (small squares, tall slots, wide strips, full-height
  // glazing), some in deep projecting white frames, the odd grey jaali screen, and two-storey white boxes cantilevered out of the faces
  const WT=[[1.1,1.1,1.6,25],[1.2,2.2,1.4,25],[2.4,1.3,1.75,15],[2.8,2.6,1.45,10],[0,0,0,15],[-1,0,0,10]],WS=WT.reduce((a,t)=>a+t[3],0);
  const pick=()=>{let r=R()*WS;for(const t of WT){if((r-=t[3])<0)return t}return WT[0]};
  for(const [[ax,az],[bx,bz],[nx,nz]] of faces){const L=Math.hypot(bx-ax,bz-az),dx=(bx-ax)/L,dz=(bz-az)/L,ry=Math.atan2(-dz,dx),nb=Math.floor(L/3.4);
    const cubes=[];for(let k=0;k<Math.max(1,Math.round(L/22));k++){const w=4+R()*3,f0=1+((R()*(F-3))|0),s0=2+R()*(L-w-4);if(cubes.some(c=>Math.abs(c[0]-s0)<w+1&&Math.abs(c[2]-f0)<3))continue;cubes.push([s0,w,f0,1.6+R()*0.6])}
    for(const [s0,w,f0,pj] of cubes){const sc=s0+w/2,x=ax+dx*sc,z=az+dz*sc,y=f0*FH,h=2*FH;box(Math.abs(dx)>0.5?w:pj,h,Math.abs(dx)>0.5?pj:w,x+nx*pj/2,y+h/2,z+nz*pj/2,whiteW,true,4,4);
      put('mbCubeW',G.box,gDark,x+nx*(pj+0.03),y+h/2+0.2,z+nz*(pj+0.03),ry,w-1.2,h-1.6,0.06);for(const sd of [-1,1])put('mbCubeS',G.box,gDark,x+dx*sd*(w/2+0.03)+nx*pj/2,y+h/2+0.2,z+dz*sd*(w/2+0.03)+nz*pj/2,ry+Math.PI/2,pj-0.6,h-1.6,0.06)}
    const inCube=(s,f)=>cubes.some(([s0,w,f0])=>s>s0-0.6&&s<s0+w+0.6&&f>=f0&&f<f0+2);
    for(let b=0;b<nb;b++)for(let f=0;f<F;f++){const s=(L-nb*3.4)/2+b*3.4+1.7+(R()-0.5)*0.9;if(inCube(s,f))continue;const x=ax+dx*s,z=az+dz*s,y=f*FH,t=f===0?WT[3]:pick();
      if(t[0]===0)continue;
      if(t[0]<0){put('mbJaali',G.box,jaali,x+nx*0.06,y+FH/2,z+nz*0.06,ry,2.6,FH-0.3,0.08);continue}
      const [w,h,yc]=t;put('mbWin',G.box,gDark,x+nx*0.03,y+yc,z+nz*0.03,ry,w,h,0.06);
      if(R()<0.28&&f>0){const d=0.45;for(const [ox,oy,fw,fh] of [[0,h/2+0.08,w+0.32,0.16],[0,-h/2-0.08,w+0.32,0.16],[-w/2-0.08,0,0.16,h],[w/2+0.08,0,0.16,h]])put('mbFrame',G.box,white,x+dx*ox+nx*d/2,y+yc+oy,z+dz*ox+nz*d/2,ry,fw,fh,d)}
      else put('mbSill',G.box,white,x+nx*0.1,y+yc-h/2-0.04,z+nz*0.1,ry,w+0.2,0.08,0.18)}}
  for(let f=1;f<F;f++)ringBand(p,centroid(p),1.003,f*FH,0.18,white);
  // cantilevered roof slab with a pergola cut-out, glass balustrade, rooftop services
  prism(R4(x0-1.2,x1+1.2,z0-1.2,z1+1.2),H+3.2,0.45,white,1,white);for(const [px,pz] of [[x0+1,z0+1],[x1-1,z0+1],[x0+1,z1-1],[x1-1,z1-1]])put('mbCol',G.box,white,px,H+1.6,pz,0,0.4,3.2,0.4);
  roofKit(p,H,{res:true,noSolar:true,parMat:white,parH:1.1});
  if(front){box(6,3,0.3,front[0],1.5,front[1],gDark,false);box(8,0.35,3.5,front[0],3.4,front[1]+1.7,white);sign(name,front[0],3.4,front[1]+3.48,0,6,0.4,'#2e3338','#f3f1ec','bold 70px Helvetica,Arial,sans-serif')}
  label(name.replace('TOWER','Tower'),(x0+x1)/2,H+8,(z0+z1)/2)}
midBlock(85,147,4505,4536,9,'TOWER A',[116,4536]);midBlock(-57,0,4487,4537,9,'TOWER J',[-28,4537]);midBlock(-100,-67.5,4480,4542,9,'TOWER H',[-83,4542]);
// ======================= CLUBHOUSE, POOLS, COURTS =======================
{// clubhouse (satellite footprint 153-190 x 4324-4357; photos: blue-green glass curtain wall with a drum-like rounded end toward the
 // pool, white slab bands, roof garden), L-shaped pools with a planted island, stone + timber decks, loungers, umbrellas, glass pavilion
 const p=rrect(153,190,4324,4357,12,10,[0,0,1,1]),cg=new THREE.MeshStandardMaterial({color:0x3e7376,metalness:0.1,roughness:0.12,envMapIntensity:0.65,side:THREE.DoubleSide});GLASSES.push(cg);
 solid(p,0,3,4.2,cg);const c=centroid(p);for(let f=0;f<=3;f++)ringBand(p,c,1.01,f*4.2-0.25,0.5,white);
 {const P=closed(p);for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]);for(let u=0;u<L;u+=1.6){const f=u/L,x=a[0]+(b[0]-a[0])*f,z=a[1]+(b[1]-a[1])*f,ox=(x-c[0]),oz=(z-c[1]),ol=Math.hypot(ox,oz);put('clMul',G.box,M.mullion,x+ox/ol*0.08,6.3,z+oz/ol*0.08,Math.atan2(ox,oz),0.07,12.6,0.1)}}}
 for(let f=0;f<3;f++)ringBand(p,c,1.012,f*4.2+2.6,0.06,M.mullion);
 const roofLawn=lam({map:tex(256,256,(g,w,h)=>{g.fillStyle='#5d8a3a';g.fillRect(0,0,w,h);speckle(g,w,h,9000,['rgba(40,70,25,.4)','rgba(130,170,80,.4)'],1,3)}),side:THREE.DoubleSide});
 prism(p,12.6,0.45,white,1,roofLawn);prism(inset(closed(p),0.4),13.05,1.0,M.glassRail||white,1,null);
 for(let i=0;i<12;i++){const x=160+R()*24,z=4329+R()*24;put('rkPot',G.cyl,rkInit().pot,x,13.4,z,0,1.2,0.7,1.2);put('hedge',LEAFCARD,M.hedgeCard,x,14.3,z,R()*6,1.3,1.1,1.3,HEDGE[(R()*HEDGE.length)|0])}
 for(let i=0;i<40;i++){const x=158+R()*28,z=4327+R()*28;if(pip([x,z],closed(p)))put('hedge',LEAFCARD,M.hedgeCard,x,13.4,z,R()*6,1.0,0.4,1.0,0x5d8a3a)}
 box(9,3.0,9,182,14.6,4350,white);   // stair / lift head + pergola on the roof terrace
 for(let i=0;i<6;i++)put('clPerg',G.box,lam({color:0x6d4c41}),163+i*2.2,15.6,4338,0,0.18,0.18,8);
 box(20,0.4,6,171,4.4,4360,white);sign('THE CLUB',171,4.2,4363.05,0,6,0.6,'#2e3338','#f3f1ec');
 // decks
 quad(130,163,4304,4331,0.11,stone,4);quad(130,134,4304,4331,0.125,lam({color:0xa07a4f}),2);quad(135,161,4327,4331,0.13,lam({color:0xb08a5a}),2);
 // pools: tiled coping, water, a planted island with frangipani in the long pool
 const cop=lam({color:0xf1eee7});for(const [x0,x1,z0,z1] of [[135,146,4310,4320],[146,160,4314,4326]]){quad(x0-0.5,x1+0.5,z0-0.5,z1+0.5,0.135,cop,2);quad(x0,x1,z0,z1,0.15,M.pool,4)}
 box(3,0.6,3.4,140.5,0.3,4315,stone);quad(139.2,141.8,4313.5,4316.5,0.61,roofLawn,2);frangipani(140.5,4315);
 // loungers (white frame, cushion) and umbrellas along the west deck and the north deck
 for(let i=0;i<9;i++){const z=4306+i*2.6,x=132;put('lounger',G.box,white,x,0.4,z,Math.PI/2,0.7,0.3,1.9);put('clCush',G.box,lam({color:0xe9e4d8}),x,0.58,z,Math.PI/2,0.64,0.08,1.8)}
 for(let i=0;i<7;i++){const x=137+i*3.4,z=4307.5;put('lounger',G.box,white,x,0.4,z,0,0.7,0.3,1.9);put('clCush',G.box,lam({color:0xe9e4d8}),x,0.58,z,0,0.64,0.08,1.8)}
 for(const [x,z,col] of [[132,4309,0xf3f1ec],[132,4316,0x2b4f7a],[132,4323,0xf3f1ec],[140,4306,0x2b4f7a],[147,4306,0xf3f1ec],[154,4306,0x2b4f7a]]){const g2=new THREE.ConeGeometry(1.6,0.55,10);g2.translate(x,2.6,z);add(g2,lam({color:col}));box(0.08,2.5,0.08,x,1.25,z,M.metal);box(0.6,0.5,0.6,x+0.9,0.25,z,lam({color:0x6d4c41}))}
 // low glass pool pavilion (cafe) at the south end of the deck
 {const pg=new THREE.MeshStandardMaterial({color:0x9fc2c6,metalness:0.1,roughness:0.06,transparent:true,opacity:0.4,envMapIntensity:0.6,side:THREE.DoubleSide,depthWrite:false});GLASSES.push(pg);
  quad(147,159,4327.5,4333,0.14,lam({color:0xe8e4dc}),2);box(12,3.2,5.5,153,1.75,4330.2,pg,false);box(12.6,0.3,6.1,153,3.45,4330.2,white);for(let x=147;x<=159;x+=2)put('clPavM',G.box,M.metal,x,1.75,4333,0,0.06,3.2,0.06);
  for(let i=0;i<3;i++){put('clTab',G.cyl,white,149+i*3,0.75,4330.5,0,0.8,0.05,0.8);put('clTabL',G.cyl,M.metal,149+i*3,0.38,4330.5,0,0.08,0.75,0.08)}}
 quad(-30,10,4295,4335,0.05,M.court,4);for(const [a,b] of [[-28,-11],[-8,9]]){quad(a,b,4297,4333,0.06,lam({color:0x3c78c8}),4)}
 for(const z of [4295,4335])box(40,4,0.05,-10,2,z,M.fence,false);for(const x of [-30,10])box(0.05,4,40,x,2,4315,M.fence,false);box(0.05,1,30,-10,0.5,4315,M.white,false)}
// curved crèche / retail block by the gate: three floors, rounded east end, yellow-green louvres
{const p=rrect(161,210,4503,4529,12,8,[1,1,0,0]);solid(p,0,3,3.8,whiteW);for(let y=1;y<11;y+=0.6)ringBand(p,centroid(p),1.012,y,0.12,lam({color:[0xd9c43a,0x9cc23e][((y*10)|0)%2]}));prism(p,11.4,0.5,white,1,M.roof)}
// ======================= GROUNDS: central green, drives, landscape =======================
{quad(-110,232,4240,4556,0.03,lam({map:T.grass}),5);
 // herringbone drives: gate spine, loop around the green, arch drop-off, tower spurs
 const drv=(x0,x1,z0,z1)=>{quad(x0,x1,z0,z1,0.05,herring,6);for(const x of [x0,x1])put('drvK',G.box,stone,x,0.11,(z0+z1)/2,0,0.2,0.16,z1-z0);};
 drv(52,63,4482,4562);drv(52,126,4396,4406);drv(52,63,4396,4482);drv(115,126,4396,4455);drv(126,212,4448,4457);drv(-30,52,4440,4450);drv(160,172,4357,4448);drv(63,115,4476,4484);
 // central green (aerial photo): leaf-shaped lawn inside a light stone plaza, palms in square stone planters following the curve, maroon / red flower beds
 quad(63,115,4406,4476,0.07,lam({map:T.plaza}),3);
 {const lawnP=ell(89,4441,21,30,40,0.0).map(([x,z])=>{const t=(z-4441)/30;return [89+(x-89)*(1-0.35*t*t),z]});flat(lawnP,0.09,lawn);
  for(let i=0;i<lawnP.length;i++){const a=lawnP[i],b=lawnP[(i+1)%lawnP.length];strip(a,b,0.35,0.16,stone,0.16,false)}
  for(let i=0;i<16;i++){const a=i/16*Math.PI*2,x=89+Math.cos(a)*24.5*(1-0.35*Math.sin(a)**2),z=4441+Math.sin(a)*33;if(z<4409||z>4474)continue;put('gaPlanter',G.box,stone,x,0.35,z,0,1.6,0.7,1.6);palm(x,z)}}
 for(const [x0,x1,z0,z1,col] of [[64,74,4407,4413,0x8e1f3a],[104,114,4407,4413,0xc8307a],[64,74,4469,4475,0x8e1f3a],[104,114,4469,4475,0xa0283c]]){quad(x0,x1,z0,z1,0.09,M.soil,3);for(let x=x0+0.5;x<x1;x+=0.6)for(let z=z0+0.6;z<z1;z+=0.9)put('bloom',LEAFCARD,M.hedgeCard,x,0.35,z,R()*6,0.4,0.3,0.4,col)}
 for(const z of [4416,4466])for(const x of [66,112])tree(x,z,1.1,false);
 for(let z=4486;z<4560;z+=8){palm(49,z);palm(66,z)}for(let z=4410;z<4480;z+=10){palm(56,z);palm(122,z)}
 for(let z=4410;z<4476;z+=6)for(const x of [64,114]){put('bolL',G.cyl,M.darkgrey,x,0.5,z,0,0.18,0.9,0.18);put('bolLh',G.cyl,M.lamp,x,0.98,z,0,0.2,0.08,0.2)}
 for(const [x,z] of [[75,4425],[103,4425],[75,4458],[103,4458]]){put('bench',G.box,lam({color:0x7a5a3c}),x,0.5,z,0,2.0,0.08,0.5);put('benchL',G.box,M.darkgrey,x,0.25,z,0,1.8,0.5,0.4)}
 // slim black lamp posts along the drives
 for(let z=4486;z<4560;z+=14)for(const x of [51,64]){put('gaLp',G.cyl,M.black,x,2.5,z,0,0.1,5,0.1);put('gaLh',G.box,M.lamp,x,5.05,z,0,0.5,0.12,0.25)}
 // kids play area
 for(const [x,z,c] of [[20,4462,0xe53935],[26,4466,0x1e88e5],[23,4458,0xfdd835]]){box(2,2.4,2,x,1.2,z,lam({color:c}));const g=new THREE.BoxGeometry(0.8,0.1,4);g.rotateX(0.45);g.translate(x+1.5,1.1,z+1.8);add(g,lam({color:0xfdd835}))}
 quad(16,30,4454,4470,0.06,lam({color:0x9f4b3a}),3);
 // landscaping between towers: hedges and trees
 for(const [x,z] of [[-10,4470],[0,4420],[-50,4460],[100,4500],[150,4440],[205,4430],[140,4290],[205,4330],[-80,4450],[-20,4545],[160,4545],[200,4545],[-60,4555],[30,4545]])tree(x,z,1.3+R()*0.4,false);
 for(let x=-108;x<230;x+=0.9){if(Math.abs(x-57)<7||Math.abs(x+10)<4)continue;put('hedge',LEAFCARD,M.hedgeCard,x,0.7,4557.8,R()*6,0.8,0.6,0.8,HEDGE[(R()*HEDGE.length)|0])}   // clipped hedge inside the frontage wall
}
// ======================= WATER, RAMPS, SMALL THINGS =======================
{
 // basement ramps: sloped concrete walls, polycarbonate canopy on steel arches, clearance bar
 for(const [x,z,ry] of [[40,4468,0],[150,4436,Math.PI/2]]){const gr=new THREE.Group();const mk=(w,h,d,px,py,pz,m,rx=0)=>{const mm=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);mm.position.set(px,py,pz);mm.rotation.x=rx;mm.castShadow=true;gr.add(mm)};
   mk(6.6,0.1,18,0,-1.4,0,lam({color:0x4b4b4b}),0.16);for(const s of [-1,1])mk(0.25,1.2,18,s*3.4,0.3,0,M.concrete);for(let k=0;k<5;k++){const a=new THREE.Mesh(new THREE.TorusGeometry(3.4,0.06,4,16,Math.PI),M.metal);a.position.set(0,0.9,-8+k*4);gr.add(a)}
   const cv=new THREE.Mesh(new THREE.CylinderGeometry(3.45,3.45,17,16,1,true,-Math.PI/2,Math.PI),lam({color:0xb9d6e6,transparent:true,opacity:0.45,side:THREE.DoubleSide}));cv.rotation.x=Math.PI/2;cv.rotation.y=Math.PI/2;cv.position.y=0.9;gr.add(cv);
   mk(6.8,0.25,0.25,0,3.0,9.2,M.hazard);gr.position.set(x,0,z);gr.rotation.y=ry;scene.add(gr)}
 // visitor parking: EV chargers, cycle stand; play area swings
 for(let i=0;i<3;i++){box(0.5,1.6,0.35,42,0.8,4492+i*12,lam({color:0x1f8a4c}));box(0.52,0.4,0.37,42,1.4,4492+i*12,M.white)}
 for(let i=0;i<8;i++){const g2=new THREE.TorusGeometry(0.4,0.04,4,12,Math.PI);g2.translate(68+i*0.8,0.2,4484);add(g2,M.metal,false)}
 for(const x of [30,33]){box(0.1,2.6,0.1,x,1.3,4470,lam({color:0xe53935}));box(0.1,2.6,0.1,x,1.3,4472,lam({color:0xe53935}))}box(3.2,0.1,0.1,31.5,2.6,4471,lam({color:0xe53935}));for(const x of [30.8,32.2]){box(0.02,1.6,0.02,x,1.8,4471,M.metal);box(0.5,0.06,0.25,x,1.0,4471,lam({color:0xfdd835}))}
}
// ======================= GATE ON ARCHVIEW DRIVE =======================
{const gz=4560.5,gx=57;
 // frontage (Street View Apr 2026): a low grey stone-block boundary wall (light grey blocks with staggered charcoal panels, pale
 // coping, darker pillars) with dense perimeter planting behind it - trees and shrubs that screen the blocks from Archview
 const swT=tex(512,128,(g,w,h)=>{g.fillStyle='#c8c6c0';g.fillRect(0,0,w,h);for(let r=0;r<2;r++)for(let c=0;c<8;c++){const x=c*64+(r?32:0),y=r*56+8,dark=(c+r)%3===0;const v=(Math.random()-.5)*12;
    g.fillStyle=dark?`rgb(${74+v},${76+v},${80+v})`:`rgb(${205+v},${203+v},${197+v})`;g.fillRect(x+2,y,60,52)}g.fillStyle='rgba(80,75,65,.25)';for(let i=0;i<30;i++)g.fillRect(Math.random()*w,h-10-Math.random()*20,2,10+Math.random()*16)});
 const swM=lam({map:swT}),cop=lam({color:0xe2dfd8}),pil=lam({color:0x5a5d62});
 for(const [a,b] of [[-110,-65.8],[-58.8,51.5],[62.5,232]]){box(b-a,1.25,0.35,(a+b)/2,0.62,gz,swM,true,12,1.25);box(b-a+0.1,0.08,0.48,(a+b)/2,1.29,gz,cop);for(let x=a;x<=b;x+=12)put('gaPil',G.box,pil,x,0.75,gz,0,0.55,1.5,0.55);
   for(let x=a+2.5;x<b-2;x+=4.2+R()*1.8){tree(x+(R()-.5),gz-3.8-R()*2.5,1.3+R()*0.5,false)}for(let x=a+5;x<b-3;x+=6+R()*3){tree(x+(R()-.5)*2,gz-9-R()*3,1.5+R()*0.5,false)}for(let x=a+1;x<b-1;x+=1.1)put('hedge',LEAFCARD,M.hedgeCard,x,0.75,gz-1.4+(R()-.5)*0.6,R()*6,1.2,0.9,1.1,HEDGE[(R()*HEDGE.length)|0])}
 // (the IREO CITY letters stand on the roof of the bus shelter in front of the gate - see the Archview bus stops)
 // guard cabin (white with glass), boom barriers both ways, wooden slatted sliding gate parked behind the wall, speed hump, gate number
 box(3.4,3,4,gx+9,1.5,gz-3,white);box(3.42,1.4,3.2,gx+9,1.8,gz-3,gDark,false);box(4,0.25,4.6,gx+9,3.1,gz-3,white);sign('GATE 1',gx+9,3.1,gz-0.68,0,2.2,0.3,'#2e3338','#f3f1ec','bold 70px sans-serif');
 for(const [x,z] of [[gx-5,gz-1],[gx+5,gz-6]]){box(0.4,1.1,0.4,x,0.55,z,white);box(5,0.12,0.12,x+(x<gx?2.5:-2.5),1.05,z,M.red,false)}
 box(11,2.2,0.12,gx+13,1.3,gz-1.0,lam({color:0x7a5236}));for(let x=gx+8;x<gx+18.5;x+=0.25)put('gaSlat',G.box,lam({color:0x5e3d27}),x,1.3,gz-0.92,0,0.12,2.1,0.05);
 box(9,0.08,0.6,gx,0.09,gz-8,M.hazard);sign('THE GRAND ARCH',gx-24,1.3,gz+0.2,0,10,0.9,'#5b5045','#e9e2d2','bold 80px Georgia,serif');
 box(14,1.6,0.6,gx-24,0.8,gz+0.25,lam({color:0xe9e2d2}))}
// ======================= SECOND GATE (service / exit) =======================
{const gz=4560.5,gx=-62.3;   // west gate: satellite shows the drive between Towers H and J (x -66..-58)
box(3,3,3.6,gx+6,1.5,gz-3,white);box(3.02,1.3,2.8,gx+6,1.8,gz-3,gDark,false);box(3.6,0.25,4.2,gx+6,3.1,gz-3,white);box(0.4,1.1,0.4,gx-3,0.55,gz-1,white);box(5,0.12,0.12,gx-0.5,1.05,gz-1,M.red,false);quad(gx-3.5,gx+3.5,4440,gz,0.05,herring,6)}
// parked cars in the visitor bays along the drives
setTimeout(()=>{for(let i=0;i<10;i++){const g=makeCar();g.position.set(45,0,4490+i*6);g.rotation.y=Math.PI/2;scene.add(g)}for(let i=0;i<6;i++){const g=makeCar();g.position.set(130+i*6,0,4452);scene.add(g)}},0);
// residents: joggers on the loop drive, families on the green, people under the Arch and at the club, kids at the play area
{const P=[],loop=pline([[57,4401],[121,4401],[121,4479],[57,4479],[57,4401]]);for(let i=0;i<14;i++)P.push(person(loop,(Math.random()-.5)*2,Math.random()*loop.L,2.2+Math.random()*0.8,Math.random()<.5?1:-1,{col:[0xf5f5f5,0xe53935,0x1e88e5,0x212121][(Math.random()*4)|0],low:0x212121,sari:false,kid:false}));
 const green=pline([[70,4415],[108,4467]]);for(let i=0;i<22;i++)P.push(person(green,(Math.random()-.5)*14,Math.random()*green.L,Math.random()<0.4?0.8:0,Math.random()<.5?1:-1));
 const arch=pline([[96,4378],[116,4378]]);for(let i=0;i<8;i++)P.push(person(arch,(Math.random()-.5)*10,Math.random()*arch.L,Math.random()<0.5?0.9:0,1));
 const club=pline([[140,4332],[160,4332]]);for(let i=0;i<6;i++)P.push(person(club,(Math.random()-.5)*3,Math.random()*club.L,0,1));
 const play=pline([[18,4458],[30,4468]]);for(let i=0;i<8;i++)P.push(person(play,(Math.random()-.5)*4,Math.random()*play.L,Math.random()<0.5?1.4:0,1,{kid:true}));
 window.GA_PEOPLE=instPeople(P)}
window.GAV={front:[[100,1.7,4470],[106,45,4378]],arch:[[89,6,4440],[106,60,4378]],aerial:[[260,170,4700],[90,40,4420]],towerB:[[150,2,4520],[190,40,4478]]};
}
