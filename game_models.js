// =====================================================================================================
// GAME LAYER (1/3) - models: geometry kit, the player's black Mahindra Thar, NPC car types (instanced)
// Car-local frame: forward = -z, right = +x, up = +y, wheels on y = 0.
// =====================================================================================================
const GTAU=Math.PI*2,PI=Math.PI,clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t;
const GR=mulberry(9001);
// ---------- geometry kit (everything ends up non-indexed with position / normal / uv) ----------
function prep(g){if(g.index)g=g.toNonIndexed();if(!g.attributes.normal)g.computeVertexNormals();if(!g.attributes.uv){const n=g.attributes.position.count;g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(n*2),2))}return g}
const _m4=new THREE.Matrix4(),_q=new THREE.Quaternion(),_e=new THREE.Euler(0,0,0,'YXZ'),_v1=new THREE.Vector3(),_v2=new THREE.Vector3();
function xf(g,x=0,y=0,z=0,rx=0,ry=0,rz=0){_e.set(rx,ry,rz,'YXZ');_q.setFromEuler(_e);_m4.compose(_v1.set(x,y,z),_q,_v2.set(1,1,1));g.applyMatrix4(_m4);return g}
const gbx=(w,h,d,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>prep(xf(new THREE.BoxGeometry(w,h,d),x,y,z,rx,ry,rz));
const gcy=(rt,rb,h,seg,x=0,y=0,z=0,rx=0,ry=0,rz=0,open=false)=>prep(xf(new THREE.CylinderGeometry(rt,rb,h,seg,1,open),x,y,z,rx,ry,rz));
const gsp=(r,x,y,z,ws=10,hs=8)=>prep(xf(new THREE.SphereGeometry(r,ws,hs),x,y,z));
const gtor=(R,r,x,y,z,ry=0,rs=6,ts=20)=>prep(xf(new THREE.TorusGeometry(R,r,rs,ts),x,y,z,0,ry,0));
const gcirc=(r,seg,x,y,z,ry=0,rx=0)=>prep(xf(new THREE.CircleGeometry(r,seg),x,y,z,rx,ry,0));
const gring=(r0,r1,seg,x,y,z,ry=0)=>prep(xf(new THREE.RingGeometry(r0,r1,seg),x,y,z,0,ry,0));
// side-profile extrusion: pts in (z, y), extruded across x over width w (centred on x0), bevelled edges that stay inside the outline
function extr(pts,w,bev=0.03,x0=0){const sh=new THREE.Shape();pts.forEach((p,i)=>i?sh.lineTo(p[0],p[1]):sh.moveTo(p[0],p[1]));
  const d=Math.max(0.002,w-2*bev),g=new THREE.ExtrudeGeometry(sh,{depth:d,bevelEnabled:bev>0,bevelThickness:bev,bevelSize:bev,bevelOffset:-bev,bevelSegments:2,curveSegments:2,steps:1});
  g.rotateY(-Math.PI/2);g.translate(d/2+x0,0,0);return prep(g)}
// body outline with wheel-arch cut-outs: top runs front-bottom -> over the roof -> rear-bottom, bottom edge comes back rear -> front
function archProfile(top,wz,cyc,ra,yb,seg=9){const P=top.map(p=>[p[0],p[1]]),h=yb-cyc,dz=Math.sqrt(Math.max(0,ra*ra-h*h)),a0=Math.asin(clamp(h/ra,-1,1));
  for(const zc of [...wz].sort((a,b)=>b-a)){P.push([zc+dz,yb]);for(let i=1;i<seg;i++){const a=a0+(Math.PI-2*a0)*i/seg;P.push([zc+ra*Math.cos(a),cyc+ra*Math.sin(a)])}P.push([zc-dz,yb])}
  return P}
// convex polygon inset (negative d = outset)
function insetPoly(P,d){const n=P.length;let A=0;for(let i=0;i<n;i++){const p=P[i],q=P[(i+1)%n];A+=p[0]*q[1]-q[0]*p[1]}const s=A>0?1:-1,L=[];
  for(let i=0;i<n;i++){const p=P[i],q=P[(i+1)%n];let ex=q[0]-p[0],ey=q[1]-p[1];const l=Math.hypot(ex,ey)||1;ex/=l;ey/=l;L.push([p[0]-ey*s*d,p[1]+ex*s*d,ex,ey])}
  const R=[];for(let i=0;i<n;i++){const a=L[(i+n-1)%n],b=L[i],den=a[2]*b[3]-a[3]*b[2];if(Math.abs(den)<1e-9){R.push([b[0],b[1]]);continue}const t=((b[0]-a[0])*b[3]-(b[1]-a[1])*b[2])/den;R.push([a[0]+a[2]*t,a[1]+a[3]*t])}
  return R}
function clipA(P,v,keepLess){const R=[];for(let i=0;i<P.length;i++){const p=P[i],q=P[(i+1)%P.length],ip=keepLess?p[0]<=v:p[0]>=v,iq=keepLess?q[0]<=v:q[0]>=v;
  if(ip)R.push(p);if(ip!==iq){const t=(v-p[0])/(q[0]-p[0]);R.push([v,p[1]+(q[1]-p[1])*t])}}return R}
function triG(tris,n){const pos=[],nor=[],uv=[];for(const [a,b,c] of tris){const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2],cx=uy*vz-uz*vy,cy2=uz*vx-ux*vz,cz=ux*vy-uy*vx;
  const o=(cx*n[0]+cy2*n[1]+cz*n[2])<0?[a,c,b]:[a,b,c];for(const p of o){pos.push(p[0],p[1],p[2]);nor.push(n[0],n[1],n[2]);uv.push(p[0]+p[2],p[1])}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));return g}
// flat polygon given in (z, y) lying in the plane x = const, facing +x (nx = 1) or -x
const polyX=(P,x,nx)=>{const t=[];for(let i=1;i<P.length-1;i++)t.push([[x,P[0][1],P[0][0]],[x,P[i][1],P[i][0]],[x,P[i+1][1],P[i+1][0]]]);return triG(t,[nx,0,0])};
// flat polygon given in (x, y) lying in the plane z = const, facing +z (nz = 1) or -z
const polyZ=(P,z,nz)=>{const t=[];for(let i=1;i<P.length-1;i++)t.push([[P[0][0],P[0][1],z],[P[i][0],P[i][1],z],[P[i+1][0],P[i+1][1],z]]);return triG(t,[0,0,nz])};
// sloping glass (windscreen / backlight) from (z0,y0) to (z1,y1) - pass points front first; floats `off` out along its normal
function slopeQuad(z0,y0,z1,y1,w,off=0.01,x=0){const ey=y1-y0,ez=z1-z0,L=Math.hypot(ey,ez),ny=ez/L,nz=-ey/L,oy=ny*off,oz=nz*off;
  const A=[x-w/2,y0+oy,z0+oz],B=[x+w/2,y0+oy,z0+oz],C=[x+w/2,y1+oy,z1+oz],D=[x-w/2,y1+oy,z1+oz];return triG([[A,B,C],[A,C,D]],[0,ny,nz])}
function mergeG(list){list=list.filter(Boolean).map(prep);let n=0;for(const g of list)n+=g.attributes.position.count;
  const P=new Float32Array(n*3),N=new Float32Array(n*3),U=new Float32Array(n*2);let k=0;
  for(const g of list){const c=g.attributes.position.count;P.set(g.attributes.position.array,k*3);N.set(g.attributes.normal.array,k*3);U.set(g.attributes.uv.array,k*2);k+=c;g.dispose()}
  const m=new THREE.BufferGeometry();m.setAttribute('position',new THREE.BufferAttribute(P,3));m.setAttribute('normal',new THREE.BufferAttribute(N,3));m.setAttribute('uv',new THREE.BufferAttribute(U,2));m.computeBoundingSphere();return m}

// ---------- textures ----------
const alloyTex=tex(256,256,(g,w,h)=>{const c=w/2;g.clearRect(0,0,w,h);g.fillStyle='#35383c';g.fillRect(0,0,w,h);
  g.fillStyle='#9a9fa6';g.beginPath();g.arc(c,c,c,0,7);g.fill();g.fillStyle='#16171a';g.beginPath();g.arc(c,c,c*0.9,0,7);g.fill();
  for(let i=0;i<5;i++)for(const off of [-0.17,0.17]){g.save();g.translate(c,c);g.rotate(i*GTAU/5+off);const gr=g.createLinearGradient(-c*0.1,0,c*0.1,0);gr.addColorStop(0,'#7d8288');gr.addColorStop(0.5,'#d9dde2');gr.addColorStop(1,'#8a8f95');g.fillStyle=gr;
    g.beginPath();g.moveTo(-c*0.065,c*0.22);g.lineTo(c*0.065,c*0.22);g.lineTo(c*0.105,c*0.91);g.lineTo(-c*0.105,c*0.91);g.closePath();g.fill();g.fillStyle='rgba(20,20,22,.55)';g.fillRect(-c*0.012,c*0.3,c*0.024,c*0.55);g.restore()}
  g.fillStyle='#a9aeb5';g.beginPath();g.arc(c,c,c*0.28,0,7);g.fill();g.strokeStyle='#5d6166';g.lineWidth=3;g.stroke();
  g.fillStyle='#24262a';for(let i=0;i<6;i++){const a=i*PI/3+0.26;g.beginPath();g.arc(c+Math.cos(a)*c*0.18,c+Math.sin(a)*c*0.18,c*0.036,0,7);g.fill()}
  g.fillStyle='#1d1f22';g.beginPath();g.arc(c,c,c*0.095,0,7);g.fill();g.fillStyle='#c9ced4';g.beginPath();g.arc(c,c,c*0.05,0,7);g.fill();
  g.strokeStyle='rgba(255,255,255,.4)';g.lineWidth=2;g.beginPath();g.arc(c,c,c*0.905,0,7);g.stroke()});
const treadTex=tex(512,64,(g,w,h)=>{g.fillStyle='#1b1b1b';g.fillRect(0,0,w,h);for(let i=0;i<40;i++){const x=i*w/40;g.fillStyle='#0b0b0b';g.fillRect(x,0,3,h*0.42);g.fillRect(x+6,h*0.58,3,h*0.42);g.fillRect(x+2,h*0.4,9,3);g.fillStyle='#262626';g.fillRect(x+4,4,1,h*0.3)}
  g.fillStyle='#0e0e0e';g.fillRect(0,h*0.47,w,2);g.fillStyle='#2b2b2b';g.fillRect(0,0,w,3);g.fillRect(0,h-3,w,3)});
const sideTex=tex(256,256,(g,w,h)=>{const c=w/2;g.fillStyle='#000';g.fillRect(0,0,w,h);g.fillStyle='#1c1c1c';g.beginPath();g.arc(c,c,c,0,7);g.fill();g.strokeStyle='#2a2a2a';g.lineWidth=2;for(const r of [0.72,0.96]){g.beginPath();g.arc(c,c,c*r,0,7);g.stroke()}
  g.fillStyle='#3a3a3a';g.font='bold 15px Arial';g.textAlign='center';for(let i=0;i<2;i++){g.save();g.translate(c,c);g.rotate(i*PI-0.5);g.fillText('ALL TERRAIN  255/65 R18',0,-c*0.82);g.restore()}});
const plateTex=tex(256,64,(g,w,h)=>{g.fillStyle='#f3f3ee';g.fillRect(0,0,w,h);g.strokeStyle='#111';g.lineWidth=4;g.strokeRect(3,3,w-6,h-6);g.fillStyle='#1d4ea8';g.fillRect(6,6,24,h-12);
  g.fillStyle='#fff';g.font='bold 10px Arial';g.save();g.translate(22,h-10);g.rotate(-PI/2);g.fillText('IND',0,0);g.restore();g.fillStyle='#c8c8c8';g.beginPath();g.arc(18,16,6,0,7);g.fill();
  g.fillStyle='#111';g.font='bold 34px "Arial Narrow",Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('HR26 EX 4477',w/2+14,h/2+2)});
const badgeTex=txt=>tex(256,64,(g,w,h)=>{g.clearRect(0,0,w,h);g.font='900 48px "Arial Black",Impact,Arial';g.textAlign='center';g.textBaseline='middle';const gr=g.createLinearGradient(0,10,0,54);gr.addColorStop(0,'#f4f6f8');gr.addColorStop(0.5,'#8d939a');gr.addColorStop(1,'#e6e9ec');g.fillStyle=gr;g.fillText(txt,w/2,h/2+2)});

// ---------- materials ----------
const TM={
  paint:new THREE.MeshPhysicalMaterial({color:0x07080a,metalness:0.35,roughness:0.3,clearcoat:1,clearcoatRoughness:0.06,envMapIntensity:1.6}),
  top:new THREE.MeshStandardMaterial({color:0x0a0b0d,metalness:0.25,roughness:0.5,envMapIntensity:0.9}),
  plastic:lam({color:0x1c1d1f}),
  glass:new THREE.MeshStandardMaterial({color:0x0b1015,metalness:0.92,roughness:0.06,envMapIntensity:1.3}),
  chrome:new THREE.MeshStandardMaterial({color:0xe2e5e9,metalness:1,roughness:0.14,envMapIntensity:1.2}),
  grey:new THREE.MeshStandardMaterial({color:0x777b81,metalness:0.6,roughness:0.42,envMapIntensity:0.8}),
  lamp:new THREE.MeshBasicMaterial({color:0xf5f8ff}),
  lens:new THREE.MeshStandardMaterial({color:0xcfd6df,metalness:0.95,roughness:0.12,envMapIntensity:1.4}),
  amber:new THREE.MeshLambertMaterial({color:0xff9a1a,emissive:0x7a3a00}),
  tail:new THREE.MeshStandardMaterial({color:0x6e090e,emissive:0xff1622,emissiveIntensity:0.22,metalness:0.3,roughness:0.25}),
  rev:new THREE.MeshStandardMaterial({color:0xc9ced4,emissive:0xffffff,emissiveIntensity:0,metalness:0.5,roughness:0.2}),
  rubber:lam({color:0x121212}),
  tread:lam({map:treadTex}),
  side:lam({map:sideTex}),
  rim:new THREE.MeshStandardMaterial({map:alloyTex,metalness:0.62,roughness:0.34,envMapIntensity:1}),
  plate:lam({map:plateTex}),
  badge:new THREE.MeshStandardMaterial({map:badgeTex('THAR'),transparent:true,alphaTest:0.35,metalness:0.9,roughness:0.25}),
  badge4:new THREE.MeshStandardMaterial({map:badgeTex('4X4'),transparent:true,alphaTest:0.35,metalness:0.9,roughness:0.25}),
  under:lam({color:0x0d0d0e})};
treadTex.repeat.set(1,1);
GLASSES.push(TM.paint,TM.top,TM.glass,TM.chrome,TM.grey,TM.lens,TM.tail,TM.rev,TM.rim,TM.badge,TM.badge4);
const NM={paint:new THREE.MeshStandardMaterial({color:0xffffff,metalness:0.5,roughness:0.3,envMapIntensity:0.95}),
  glass:new THREE.MeshStandardMaterial({color:0x10161d,metalness:0.88,roughness:0.08,envMapIntensity:1.05}),
  dark:lam({color:0x17181a}),
  chrome:new THREE.MeshStandardMaterial({color:0xd8dbe0,metalness:1,roughness:0.18,envMapIntensity:1.1}),
  lamp:new THREE.MeshBasicMaterial({color:0xeef3ff}),
  tail:new THREE.MeshLambertMaterial({color:0x9c0c15,emissive:0x5c0309}),
  canvas:lam({color:0xf2c418})};
GLASSES.push(NM.paint,NM.glass,NM.chrome);
const NKEYS=['paint','glass','dark','chrome','lamp','tail','canvas'];

// =====================================================================================================
// The player's car: black Mahindra Thar (2020-, 3-door hard top, LX trim)
//   3985 x 1820 x 1855 mm, wheelbase 2450 mm, 255/65 R18 all-terrain tyres on 5 twin-spoke grey alloys,
//   six-slot grille between round headlamps, square plastic flares, tailgate spare, vertical tail lamps.
// =====================================================================================================
const THAR_TUB=[[-1.69,.60],[-1.69,1.06],[-1.665,1.085],[-.42,1.198],[-.40,1.21],[1.865,1.21],[1.89,1.19],[1.89,.52],[1.85,.46]];
const THAR_HT=[[-.40,1.205],[-.232,1.715],[-.17,1.785],[1.80,1.80],[1.865,1.765],[1.87,1.205]];
const THAR_R=0.395,THAR_WZ=1.225,THAR_WX=0.765;
function buildThar(){const P={};const add=(k,g)=>{(P[k]=P[k]||[]).push(g)};
  // body tub with wheel arches, hard top
  add('paint',extr(archProfile(THAR_TUB,[-THAR_WZ,THAR_WZ],THAR_R,0.47,0.46),1.60,0.035));
  add('top',extr(THAR_HT,1.54,0.04));
  // glass: windscreen, door windows (in black frames, flush with the body side), quarter glass on the hard top, backlight
  add('glass',slopeQuad(-.385,1.245,-.247,1.69,1.38,0.012));
  add('plastic',slopeQuad(-.40,1.205,-.232,1.715,1.50,0.004));
  const door=[[-.355,1.25],[-.236,1.655],[.50,1.655],[.50,1.25]],quarter=[[.76,1.31],[.76,1.695],[1.70,1.70],[1.70,1.31]];
  for(const s of [-1,1]){add('plastic',polyX(insetPoly(door,-0.045),s*0.800,s));add('glass',polyX(door,s*0.806,s));add('glass',polyX(quarter,s*0.774,s));
    add('plastic',gbx(0.035,0.40,0.045,s*0.785,1.45,0.545));}
  add('glass',polyZ([[-.62,1.30],[.62,1.30],[.62,1.70],[-.62,1.70]],1.877,1));
  // roof seam + drip rails
  add('plastic',gbx(1.46,0.006,0.014,0,1.803,0.70));for(const s of [-1,1])add('plastic',gbx(0.014,0.014,1.95,s*0.769,1.70,0.82));
  // plastic flares (squared trapezoids hugging the tyres) with amber side repeaters / DRL strips at the front
  const flare=(zc,top)=>{const R=0.49,h=0.45-0.395,a0=Math.asin(h/R),dz=Math.sqrt(R*R-h*h),P2=[[zc-.62,.45],[zc-.52,top],[zc+.52,top],[zc+.62,.45],[zc+dz,.45]];
    for(let i=1;i<10;i++){const a=a0+(PI-2*a0)*i/10;P2.push([zc+R*Math.cos(a),0.395+R*Math.sin(a)])}P2.push([zc-dz,.45]);return P2};
  for(const s of [-1,1]){add('plastic',extr(flare(-THAR_WZ,0.985),0.13,0.02,s*0.865));add('plastic',extr(flare(THAR_WZ,0.955),0.13,0.02,s*0.865));
    add('amber',gbx(0.012,0.035,0.17,s*0.932,0.835,-1.50));add('lamp',gbx(0.012,0.018,0.30,s*0.932,0.90,-1.60));
    // side steps, sills, door cut lines, handles, mirrors
    add('plastic',gbx(0.20,0.045,1.20,s*0.88,0.40,0));add('plastic',gbx(0.03,0.085,1.22,s*0.80,0.50,0));
    add('under',gbx(0.006,0.64,0.012,s*0.8025,0.88,-0.40));add('under',gbx(0.006,0.62,0.012,s*0.8025,0.87,0.52));add('under',gbx(0.006,0.012,0.92,s*0.8025,0.565,0.06));
    add('plastic',gbx(0.025,0.035,0.16,s*0.81,1.07,0.38));
    add('plastic',gbx(0.10,0.05,0.05,s*0.845,1.24,-0.33));add('plastic',gbx(0.09,0.21,0.17,s*0.925,1.30,-0.32));add('chrome',gbx(0.075,0.18,0.004,s*0.925,1.30,-0.234));
    // THAR badges on the front fenders, 4X4 on the rear quarters
    add('badge',polyX([[-1.20,0.97],[-0.94,0.97],[-0.94,1.035],[-1.20,1.035]],s*0.803,s));add('badge4',polyX([[1.38,0.98],[1.52,0.98],[1.52,1.035],[1.38,1.035]],s*0.803,s))}
  // ---- front: grille panel with six vertical slots, round headlamps (chrome bezel, reflector, projector, LED ring), bonnet clips
  add('paint',gbx(1.46,0.34,0.03,0,0.885,-1.700));
  for(let i=0;i<6;i++)add('under',gbx(0.085,0.215,0.02,-0.305+i*0.122,0.885,-1.716));
  add('chrome',gbx(0.10,0.05,0.012,0,0.995,-1.718));
  for(const s of [-1,1]){const x=s*0.475,y=0.93;add('chrome',gtor(0.135,0.022,x,y,-1.722,0,8,26));add('under',gcirc(0.135,24,x,y,-1.716,PI));
    add('lens',gcirc(0.118,24,x,y,-1.719,PI));add('chrome',gsp(0.045,x,y,-1.722));add('lamp',gtor(0.098,0.009,x,y,-1.728,0,5,26));
    add('plastic',gbx(0.05,0.03,0.04,s*0.40,1.07,-1.70));add('plastic',gbx(0.56,0.014,0.024,s*0.30,1.232,-0.36,0,s*0.05,0))}
  for(const s of [-1,1])add('under',gbx(0.012,0.006,1.22,s*0.66,1.147,-1.04,-0.0905,0,0));
  // front bumper: black, grey skid trim, plate, tow recesses, fog lamps
  add('plastic',gbx(1.78,0.27,0.24,0,0.555,-1.80));add('plastic',gbx(1.70,0.05,0.20,0,0.70,-1.78));
  add('grey',gbx(0.74,0.10,0.02,0,0.465,-1.925));add('plate',polyZ([[-.25,.56],[.25,.56],[.25,.68],[-.25,.68]],-1.923,-1));
  for(const s of [-1,1]){add('under',gbx(0.10,0.06,0.02,s*0.50,0.47,-1.924));add('under',gcirc(0.05,16,s*0.70,0.59,-1.923,PI));add('lamp',gcirc(0.035,16,s*0.70,0.59,-1.926,PI))}
  // ---- rear: vertical tail lamps, high-mount stop lamp, bumper with reflectors / reverse lamp / plate, tailgate spare wheel, handle
  for(const s of [-1,1]){add('plastic',gbx(0.13,0.36,0.03,s*0.74,0.93,1.900));add('tail',gbx(0.10,0.24,0.03,s*0.74,0.97,1.910));add('rev',gbx(0.10,0.07,0.03,s*0.74,0.81,1.910))}
  add('tail',gbx(0.32,0.03,0.03,0,1.74,1.878));
  add('plastic',gbx(1.74,0.22,0.18,0,0.53,1.95));add('plastic',gbx(0.20,0.20,0.07,0,1.06,1.915));add('plastic',gbx(0.045,0.11,0.03,-0.64,1.10,1.905));
  add('plate',polyZ([[-.25,.47],[.25,.47],[.25,.59],[-.25,.59]],2.042,1));
  for(const s of [-1,1])add('tail',gbx(0.12,0.03,0.01,s*0.70,0.56,2.042));add('rev',gbx(0.08,0.05,0.01,0.42,0.45,2.042));
  add('badge',polyZ([[.42,1.12],[.70,1.12],[.70,1.18],[.42,1.18]],1.892,1));
  // ---- underbody: ladder frame, axles, diffs, tank, exhaust
  for(const s of [-1,1])add('under',gbx(0.10,0.14,3.40,s*0.45,0.45,0.05));
  for(const z of [-THAR_WZ,THAR_WZ]){add('under',gcy(0.05,0.05,1.40,8,0,THAR_R,z,0,0,PI/2));add('under',gsp(0.14,0.08,THAR_R,z))}
  add('under',gbx(0.62,0.24,0.52,-0.18,0.42,1.0));add('under',gcy(0.035,0.035,1.70,8,0.36,0.36,1.0,PI/2,0,0));add('chrome',gcy(0.04,0.04,0.12,10,0.36,0.36,1.86,PI/2,0,0));
  add('under',gbx(1.50,0.06,3.10,0,0.47,0.10));
  // spare wheel on the tailgate (axis along z)
  const spare=new THREE.Group();spare.position.set(0,1.06,2.06);
  spare.add(new THREE.Mesh(prep(xf(new THREE.CylinderGeometry(THAR_R,THAR_R,0.255,30,1,true),0,0,0,PI/2,0,0)),TM.tread));
  spare.add(new THREE.Mesh(gring(0.235,THAR_R,30,0,0,0.128,0),TM.side));spare.add(new THREE.Mesh(gcirc(0.235,30,0,0,0.112,0),TM.rim));
  // merge per material
  const body=new THREE.Group();
  for(const k in P){const m=new THREE.Mesh(mergeG(P[k]),TM[k]);m.castShadow=!/lamp|lens|badge|glass|amber|rev|tail/.test(k);m.receiveShadow=true;body.add(m)}
  for(const m of spare.children){m.castShadow=true;m.receiveShadow=true}body.add(spare);
  // wheels: steer pivot -> spin -> tyre (open tread cylinder), sidewalls, alloy face
  const wheels=[];
  for(const [z,front] of [[-THAR_WZ,true],[THAR_WZ,false]])for(const s of [-1,1]){const pv=new THREE.Group();pv.position.set(s*THAR_WX,THAR_R,z);const sp=new THREE.Group();pv.add(sp);
    const tr=new THREE.Mesh(prep(xf(new THREE.CylinderGeometry(THAR_R,THAR_R,0.255,30,1,true),0,0,0,0,0,PI/2)),TM.tread);tr.castShadow=true;sp.add(tr);
    for(const side of [-1,1]){const sw=new THREE.Mesh(gring(0.235,THAR_R,30,side*0.1275,0,0,side*PI/2),TM.side);sp.add(sw)}
    const rim=new THREE.Mesh(gcirc(0.232,30,s*0.112,0,0,s*PI/2),TM.rim);sp.add(rim);sp.add(new THREE.Mesh(gcirc(0.232,20,-s*0.10,0,0,-s*PI/2),TM.under));
    wheels.push({pv,sp,front,s});}
  return {body,wheels}}

// =====================================================================================================
// NPC cars: seven types, each merged into one geometry per material and drawn as instances.
//   bm  - executive saloon, twin-kidney grille     mb - luxury saloon, wide single grille + bar
//   lx  - luxury SUV                               sc - mid-engine supercar wedge (Y lamps, wing)
//   ht  - city hatchback                           sv - Indian SUV (upright grille, roof rails)
//   au  - CNG auto-rickshaw (green body, yellow canopy, three wheels)
// =====================================================================================================
const NPCT=[
 {k:'bm',L:4.94,W:1.87,r:.34,wz:[-1.47,1.50],tr:.80,rim:.68,lux:1,w:.17,vm:1.05,m:1.8,
  body:[[-2.44,.30],[-2.48,.46],[-2.45,.64],[-2.30,.75],[-1.40,.86],[-.98,.90],[1.55,.97],[2.32,.97],[2.47,.86],[2.47,.42],[2.38,.30]],
  gh:[[-.98,.90],[-.20,1.40],[.95,1.43],[1.62,.97]],ghW:1.64,bp:.47,
  pal:[0x0e0f11,0xe9e9e6,0xa8acb1,0x1c2b4a,0x58191f,0x4e5257,0x2a4f8a,0x101a2c]},
 {k:'mb',L:4.94,W:1.87,r:.34,wz:[-1.47,1.50],tr:.80,rim:.70,lux:1,w:.15,vm:1.0,m:1.85,
  body:[[-2.44,.30],[-2.49,.48],[-2.46,.66],[-2.28,.76],[-1.35,.86],[-.95,.90],[1.50,.98],[2.30,.98],[2.47,.84],[2.47,.42],[2.38,.30]],
  gh:[[-.95,.90],[-.12,1.41],[.85,1.43],[1.65,.98]],ghW:1.64,bp:.47,
  pal:[0x0c0d0f,0xf1f1ee,0xb3b6ba,0x17191d,0x6b6e72,0x1d3a33,0x2b3340]},
 {k:'lx',L:4.92,W:1.98,r:.39,wz:[-1.50,1.48],tr:.86,rim:.66,lux:1,suv:1,w:.17,vm:1.0,m:2.3,
  body:[[-2.40,.42],[-2.46,.60],[-2.45,.86],[-2.25,1.02],[-1.20,1.10],[-.85,1.12],[2.30,1.16],[2.46,1.10],[2.46,.50],[2.36,.42]],
  gh:[[-.85,1.12],[-.15,1.70],[2.10,1.72],[2.36,1.16]],ghW:1.78,bp:.36,dp:.80,
  pal:[0x0e0f11,0xeeeeea,0xa9adb2,0x50545a,0x22302a,0xb7a88a,0x1a2438]},
 {k:'sc',L:4.70,W:2.03,r:.35,wz:[-1.36,1.30],tr:.86,rim:.74,sport:1,w:.12,vm:1.3,m:1.6,
  body:[[-2.30,.24],[-2.36,.38],[-2.24,.56],[-1.70,.70],[-1.36,.78],[-1.0,.78],[-.55,.82],[1.0,.92],[1.30,.94],[1.75,.92],[2.25,.88],[2.35,.70],[2.35,.30],[2.25,.24]],
  gh:[[-.55,.82],[.25,1.13],[.95,1.12],[2.0,.905]],ghW:1.45,bp:2,
  pal:[0xf06a12,0x8fd11b,0xf2c21b,0x5b2a86,0xc0161c,0xf2f2f2,0x111214,0x1e6fd0]},
 {k:'ht',L:3.86,W:1.73,r:.30,wz:[-1.22,1.23],tr:.74,rim:.62,w:.17,vm:.9,m:1.0,
  body:[[-1.88,.30],[-1.93,.46],[-1.90,.62],[-1.72,.74],[-1.00,.84],[-.70,.88],[1.55,.97],[1.85,.95],[1.93,.80],[1.93,.40],[1.85,.30]],
  gh:[[-.70,.88],[-.02,1.38],[1.35,1.41],[1.80,.955]],ghW:1.52,bp:.42,
  pal:[0xf0f0ec,0xa9adb2,0xb3121a,0x1b4f9c,0x55595e,0xd9541a,0x5b3b29,0x0f1012]},
 {k:'sv',L:4.40,W:1.82,r:.36,wz:[-1.33,1.30],tr:.78,rim:.64,suv:1,w:.14,vm:.95,m:1.6,
  body:[[-2.15,.40],[-2.20,.58],[-2.18,.84],[-2.0,.98],[-1.05,1.05],[-.75,1.08],[2.0,1.12],[2.18,1.06],[2.20,.50],[2.10,.40]],
  gh:[[-.75,1.08],[-.05,1.62],[1.85,1.64],[2.12,1.115]],ghW:1.62,bp:.38,dp:.80,
  pal:[0xeeeeea,0x111214,0xa9adb2,0x55595e,0xa8141c,0x1c2f5e,0x6f5a45]},
 {k:'au',L:2.65,W:1.35,r:.21,w:.08,vm:.62,m:.45,auto:1,pal:[0x2f9a43,0x2a8a3d,0x37a64a,0x3a9a3a]}];
function carModel(T){const o={};for(const k of NKEYS)o[k]=[];const add=(k,g)=>o[k].push(g);
  if(T.auto){ // auto-rickshaw
    add('paint',gbx(1.30,0.16,2.05,0,0.40,0.12));add('paint',gbx(1.30,0.55,0.95,0,0.68,0.70));add('paint',extr([[-1.32,.32],[-1.36,.80],[-1.22,1.18],[-0.95,1.22],[-0.85,.36]],1.20,0.06));
    add('canvas',gbx(1.36,0.08,2.10,0,1.80,0.05));add('canvas',gbx(1.34,0.70,0.05,0,1.42,1.07));add('canvas',gbx(0.04,0.95,1.05,-0.66,1.30,0.50));add('canvas',gbx(0.04,0.95,1.05,0.66,1.30,0.50));
    add('canvas',gbx(0.12,0.10,1.90,-0.64,1.74,0.05));add('canvas',gbx(0.12,0.10,1.90,0.64,1.74,0.05));
    add('dark',gbx(0.05,1.0,0.05,-0.62,1.28,-0.98));add('dark',gbx(0.05,1.0,0.05,0.62,1.28,-0.98));add('glass',slopeQuad(-1.14,1.18,-1.02,1.76,1.22,0.0));
    add('dark',gbx(1.10,0.30,0.55,0,0.92,0.55));add('dark',gbx(0.9,0.06,0.06,0,1.12,-0.80));
    add('lamp',gcirc(0.07,12,0,0.98,-1.335,PI));add('chrome',gtor(0.075,0.012,0,0.98,-1.33,0,5,14));add('tail',gbx(0.10,0.06,0.02,-0.50,0.62,1.18));add('tail',gbx(0.10,0.06,0.02,0.50,0.62,1.18));
    add('lamp',gbx(0.34,0.10,0.015,0,0.60,1.18));
    for(const [x,z] of [[0,-0.98],[-0.58,0.78],[0.58,0.78]]){add('dark',gcy(0.21,0.21,0.13,12,x,0.21,z,0,0,PI/2));add('chrome',gcy(0.10,0.10,0.14,8,x,0.21,z,0,0,PI/2))}
    add('dark',gbx(0.18,0.06,0.5,0,0.45,-0.80));
    return o}
  const W=T.W,hw=W/2,L=T.L,r=T.r,yb=T.body[0][1],fz=T.body[1][0],rz=T.body[T.body.length-2][0];
  add('paint',extr(archProfile(T.body,T.wz,r,r+0.06,yb),W,0.07));
  for(const zc of T.wz)add('dark',gbx(W-0.52,0.46,2*r+0.12,0,r+0.12,zc));
  // greenhouse in body colour (gives pillars + roof), glass laid over it
  const gh=T.gh,g0=gh[0],g3=gh[3],ghW=T.ghW;
  add('paint',extr(gh.concat([[g3[0],g3[1]-0.05],[g0[0],g0[1]-0.05]]),ghW,0.05));
  add('glass',slopeQuad(lerp(gh[0][0],gh[1][0],.05),lerp(gh[0][1],gh[1][1],.05),lerp(gh[0][0],gh[1][0],.95),lerp(gh[0][1],gh[1][1],.95),ghW-0.14,0.008));
  add('glass',slopeQuad(lerp(gh[2][0],gh[3][0],.06),lerp(gh[2][1],gh[3][1],.06),lerp(gh[2][0],gh[3][0],.94),lerp(gh[2][1],gh[3][1],.94),ghW-0.16,0.008));
  const side=insetPoly(gh,0.055),zb=lerp(gh[1][0],gh[2][0],T.bp),pieces=[];
  if(T.bp<1){pieces.push(clipA(side,zb-0.05,true));const rest=clipA(side,zb+0.05,false);if(T.dp){const zd=lerp(gh[1][0],gh[2][0],T.dp);pieces.push(clipA(rest,zd-0.05,true),clipA(rest,zd+0.05,false))}else pieces.push(rest)}else pieces.push(side);
  for(const s of [-1,1])for(const pc of pieces){if(pc.length<3)continue;add(T.lux?'chrome':'dark',polyX(insetPoly(pc,-0.03),s*(ghW/2+0.003),s));add('glass',polyX(pc,s*(ghW/2+0.007),s))}
  // wheels
  for(const zc of T.wz)for(const s of [-1,1]){const x=s*T.tr;add('dark',gcy(r,r,0.24,14,x,r,zc,0,0,PI/2));add('chrome',gcy(r*T.rim,r*T.rim,0.02,12,x+s*0.115,r,zc,0,0,PI/2));
    add('dark',gcy(r*0.42,r*0.42,0.03,6,x+s*0.122,r,zc,0,0,PI/2));if(T.sport)add('tail',gbx(0.03,0.10,0.14,x+s*0.07,r+0.08,zc-0.12))}
  // mirrors, skirts, handles
  for(const s of [-1,1]){add('paint',gbx(0.20,0.11,0.10,s*(hw+0.06),g0[1]+0.08,g0[0]+0.18));add('dark',gbx(0.05,0.05,0.06,s*(hw-0.01),g0[1]+0.06,g0[0]+0.18));
    add('dark',gbx(0.03,0.09,(T.wz[1]-T.wz[0])-2*r-0.2,s*(hw-0.005),yb+0.05,(T.wz[0]+T.wz[1])/2));
    if(!T.sport)for(const dz of [-0.35,0.45])add(T.lux?'chrome':'dark',gbx(0.02,0.03,0.14,s*(hw+0.003),lerp(g0[1],g3[1],0.5)-0.08,lerp(g0[0],g3[0],0.5)+dz))}
  // plates
  const pFz=fz-0.025,pRz=rz+0.02;
  add('lamp',gbx(0.50,0.11,0.02,0,yb+0.17,pFz));add('lamp',gbx(0.50,0.11,0.02,0,yb+0.36,pRz));
  if(T.k==='bm'){ // twin kidneys, slim lamps, L tail lamps, chrome tips
    for(const s of [-1,1]){add('chrome',gbx(0.30,0.21,0.05,s*0.165,0.60,-2.448));add('dark',gbx(0.25,0.17,0.05,s*0.165,0.60,-2.462));
      add('dark',gbx(0.46,0.12,0.10,s*0.60,0.68,-2.375));add('lamp',gbx(0.40,0.05,0.10,s*0.60,0.695,-2.385));add('dark',gbx(0.15,0.16,0.05,s*0.72,0.42,-2.455));
      add('tail',gbx(0.40,0.10,0.05,s*0.62,0.82,2.468));add('tail',gbx(0.12,0.10,0.05,s*0.80,0.73,2.468));add('chrome',gcy(0.045,0.045,0.10,10,s*0.55,0.35,2.42,PI/2,0,0))}
    add('dark',gbx(1.20,0.11,0.06,0,0.38,-2.47));add('dark',gbx(0.06,0.05,0.12,0,gh[2][1]+0.03,gh[2][0]-0.15))}
  else if(T.k==='mb'){ // wide single grille with chrome bar + ring, swept lamps, horizontal tails
    add('chrome',gbx(0.80,0.30,0.05,0,0.58,-2.458));add('dark',gbx(0.72,0.24,0.05,0,0.58,-2.47));add('chrome',gbx(0.72,0.035,0.03,0,0.585,-2.50));add('chrome',gtor(0.075,0.013,0,0.585,-2.505,0,6,20));
    for(const s of [-1,1]){add('dark',gbx(0.50,0.12,0.10,s*0.62,0.69,-2.37));add('lamp',gbx(0.44,0.045,0.10,s*0.62,0.705,-2.38));add('dark',gbx(0.20,0.12,0.05,s*0.70,0.42,-2.47));
      add('tail',gbx(0.50,0.11,0.05,s*0.58,0.80,2.468));add('chrome',gbx(0.20,0.06,0.05,s*0.55,0.36,2.43))}
    add('chrome',gbx(1.0,0.03,0.04,0,0.66,2.475))}
  else if(T.k==='lx'){ // upright grille, slim lamps, roof rails, light bar
    add('chrome',gbx(0.86,0.34,0.05,0,0.80,-2.44));add('dark',gbx(0.78,0.28,0.05,0,0.80,-2.452));for(const y of [0.72,0.80,0.88])add('chrome',gbx(0.76,0.025,0.03,0,y,-2.474));
    for(const s of [-1,1]){add('dark',gbx(0.44,0.12,0.10,s*0.68,0.90,-2.38));add('lamp',gbx(0.38,0.05,0.10,s*0.68,0.915,-2.39));add('dark',gbx(0.04,0.06,2.0,s*0.80,g3[1]+0.6,0.95));
      add('tail',gbx(0.30,0.12,0.05,s*0.78,1.0,2.462));add('dark',gbx(0.06,0.35,1.30,s*(hw+0.01),0.62,0))}
    add('tail',gbx(0.95,0.05,0.04,0,1.0,2.465));add('dark',gbx(1.70,0.16,0.08,0,0.50,-2.45));add('chrome',gbx(0.80,0.06,0.04,0,0.45,2.47))}
  else if(T.k==='sc'){ // Y daytime lamps, big intakes, side scoops, wing, hex exhaust, diffuser
    for(const s of [-1,1]){add('lamp',gbx(0.40,0.026,0.22,s*0.64,0.62,-2.05,-0.25,s*0.12,0));add('lamp',gbx(0.20,0.026,0.03,s*0.83,0.58,-2.12,0,0,s*0.6));
      add('dark',gbx(0.56,0.15,0.06,s*0.62,0.37,-2.33));add('dark',gbx(0.04,0.24,0.60,s*(hw+0.004),0.62,0.58,0.22,0,0));
      add('tail',gbx(0.42,0.05,0.04,s*0.62,0.80,2.355));add('tail',gbx(0.20,0.05,0.04,s*0.82,0.71,2.355,0,0,s*0.6));add('dark',gbx(0.04,0.18,0.10,s*0.55,0.99,2.10))}
    add('dark',gbx(0.50,0.09,0.06,0,0.33,-2.35));add('dark',gbx(1.95,0.03,0.22,0,0.25,-2.22));add('paint',gbx(1.78,0.035,0.30,0,1.09,2.10));
    add('dark',gcy(0.075,0.075,0.10,6,0,0.42,2.33,PI/2,0,0));add('chrome',gcy(0.05,0.05,0.11,6,0,0.42,2.34,PI/2,0,0));for(let i=-2;i<=2;i++)add('dark',gbx(0.03,0.13,0.26,i*0.24,0.30,2.24))}
  else if(T.k==='ht'){
    add('dark',gbx(0.64,0.20,0.05,0,0.56,-1.925));add('chrome',gbx(0.64,0.025,0.03,0,0.64,-1.95));
    for(const s of [-1,1]){add('dark',gbx(0.38,0.14,0.10,s*0.58,0.68,-1.81));add('lamp',gbx(0.30,0.07,0.10,s*0.58,0.69,-1.82));add('tail',gbx(0.14,0.25,0.05,s*0.74,0.82,1.928))}
    add('dark',gbx(1.40,0.10,0.05,0,0.36,-1.935))}
  else if(T.k==='sv'){
    add('chrome',gbx(0.86,0.32,0.05,0,0.80,-2.185));add('dark',gbx(0.78,0.26,0.05,0,0.80,-2.197));for(let i=-2;i<=2;i++)add('chrome',gbx(0.03,0.24,0.03,i*0.15,0.80,-2.218));
    for(const s of [-1,1]){add('dark',gbx(0.36,0.14,0.10,s*0.63,0.92,-2.12));add('lamp',gbx(0.30,0.06,0.10,s*0.63,0.93,-2.13));add('lamp',gbx(0.30,0.02,0.04,s*0.63,0.70,-2.19));
      add('dark',gbx(0.04,0.06,1.90,s*0.74,g3[1]+0.56,0.75));add('tail',gbx(0.22,0.20,0.05,s*0.70,0.98,2.19));add('dark',gbx(0.06,0.28,1.10,s*(hw+0.01),0.58,0))}
    add('chrome',gbx(0.92,0.08,0.05,0,0.47,-2.20));add('dark',gbx(1.70,0.14,0.08,0,0.48,2.20))}
  return o}
