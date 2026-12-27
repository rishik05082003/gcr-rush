// =====================================================================================================
// GAME LAYER (1/3) - High-Poly Mahindra Thar (separate wheels, brakes, clearcoat, interior, glass,
//                    optical LED lights, twin HDR exhaust flames) + Clearcoat NPC Traffic Fleet
// Car-local frame: forward = -z, right = +x, up = +y, wheels on y = 0.
// =====================================================================================================
const GTAU=Math.PI*2,PI=Math.PI,clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t;
const GR=mulberry(9001);

// ---------- geometry kit (non-indexed, position / normal / uv) ----------
function prep(g){if(g.index)g=g.toNonIndexed();if(!g.attributes.normal)g.computeVertexNormals();if(!g.attributes.uv){const n=g.attributes.position.count;g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(n*2),2))}return g}
const _m4=new THREE.Matrix4(),_q=new THREE.Quaternion(),_e=new THREE.Euler(0,0,0,'YXZ'),_v1=new THREE.Vector3(),_v2=new THREE.Vector3();
function xf(g,x=0,y=0,z=0,rx=0,ry=0,rz=0){_e.set(rx,ry,rz,'YXZ');_q.setFromEuler(_e);_m4.compose(_v1.set(x,y,z),_q,_v2.set(1,1,1));g.applyMatrix4(_m4);return g}
const gbx=(w,h,d,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>prep(xf(new THREE.BoxGeometry(w,h,d),x,y,z,rx,ry,rz));
const gcy=(rt,rb,h,seg,x=0,y=0,z=0,rx=0,ry=0,rz=0,open=false)=>prep(xf(new THREE.CylinderGeometry(rt,rb,h,seg,1,open),x,y,z,rx,ry,rz));
const gsp=(r,x,y,z,ws=14,hs=10)=>prep(xf(new THREE.SphereGeometry(r,ws,hs),x,y,z));
const gtor=(R,r,x,y,z,ry=0,rs=10,ts=28)=>prep(xf(new THREE.TorusGeometry(R,r,rs,ts),x,y,z,0,ry,0));
const gcirc=(r,seg,x,y,z,ry=0,rx=0)=>prep(xf(new THREE.CircleGeometry(r,seg),x,y,z,rx,ry,0));
const gring=(r0,r1,seg,x,y,z,ry=0)=>prep(xf(new THREE.RingGeometry(r0,r1,seg),x,y,z,0,ry,0));
function extr(pts,w,bev=0.035,x0=0,bseg=3){const sh=new THREE.Shape();pts.forEach((p,i)=>i?sh.lineTo(p[0],p[1]):sh.moveTo(p[0],p[1]));
  const d=Math.max(0.002,w-2*bev),g=new THREE.ExtrudeGeometry(sh,{depth:d,bevelEnabled:bev>0,bevelThickness:bev,bevelSize:bev,bevelOffset:-bev,bevelSegments:bseg,curveSegments:4,steps:1});
  g.rotateY(-Math.PI/2);g.translate(d/2+x0,0,0);return prep(g)}
function archProfile(top,wz,cyc,ra,yb,seg=16){const P=top.map(p=>[p[0],p[1]]),h=yb-cyc,dz=Math.sqrt(Math.max(0,ra*ra-h*h)),a0=Math.asin(clamp(h/ra,-1,1));
  for(const zc of [...wz].sort((a,b)=>b-a)){P.push([zc+dz,yb]);for(let i=1;i<seg;i++){const a=a0+(Math.PI-2*a0)*i/seg;P.push([zc+ra*Math.cos(a),cyc+ra*Math.sin(a)])}P.push([zc-dz,yb])}
  return P}
function insetPoly(P,d){const n=P.length;let A=0;for(let i=0;i<n;i++){const p=P[i],q=P[(i+1)%n];A+=p[0]*q[1]-q[0]*p[1]}const s=A>0?1:-1,L=[];
  for(let i=0;i<n;i++){const p=P[i],q=P[(i+1)%n];let ex=q[0]-p[0],ey=q[1]-p[1];const l=Math.hypot(ex,ey)||1;ex/=l;ey/=l;L.push([p[0]-ey*s*d,p[1]+ex*s*d,ex,ey])}
  const R=[];for(let i=0;i<n;i++){const a=L[(i+n-1)%n],b=L[i],den=a[2]*b[3]-a[3]*b[2];if(Math.abs(den)<1e-9){R.push([b[0],b[1]]);continue}const t=((b[0]-a[0])*b[3]-(b[1]-a[1])*b[2])/den;R.push([a[0]+a[2]*t,a[1]+a[3]*t])}
  return R}
function clipA(P,v,keepLess){const R=[];for(let i=0;i<P.length;i++){const p=P[i],q=P[(i+1)%P.length],ip=keepLess?p[0]<=v:p[0]>=v,iq=keepLess?q[0]<=v:q[0]>=v;
  if(ip)R.push(p);if(ip!==iq){const t=(v-p[0])/(q[0]-p[0]);R.push([v,p[1]+(q[1]-p[1])*t])}}return R}
function triG(tris,n){const pos=[],nor=[],uv=[];for(const [a,b,c] of tris){const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2],cx=uy*vz-uz*vy,cy2=uz*vx-ux*vz,cz=ux*vy-uy*vx;
  const o=(cx*n[0]+cy2*n[1]+cz*n[2])<0?[a,c,b]:[a,b,c];for(const p of o){pos.push(p[0],p[1],p[2]);nor.push(n[0],n[1],n[2]);uv.push(p[0]+p[2],p[1])}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));return g}
// Exact [0..1] UV-mapped quads for plates & badges (fixes stretched UV bug!)
function uvQuadZ(w,h,x,y,z,nz){const g=new THREE.PlaneGeometry(w,h);if(nz<0)g.rotateY(PI);g.translate(x,y,z);return prep(g)}
function uvQuadX(d,h,x,y,z,nx){const g=new THREE.PlaneGeometry(d,h);g.rotateY(nx>0?PI/2:-PI/2);g.translate(x,y,z);return prep(g)}
const polyX=(P,x,nx)=>{const t=[];for(let i=1;i<P.length-1;i++)t.push([[x,P[0][1],P[0][0]],[x,P[i][1],P[i][0]],[x,P[i+1][1],P[i+1][0]]]);return triG(t,[nx,0,0])};
const polyZ=(P,z,nz)=>{const t=[];for(let i=1;i<P.length-1;i++)t.push([[P[0][0],P[0][1],z],[P[i][0],P[i][1],z],[P[i+1][0],P[i+1][1],z]]);return triG(t,[0,0,nz])};
function slopeQuad(z0,y0,z1,y1,w,off=0.01,x=0){const ey=y1-y0,ez=z1-z0,L=Math.hypot(ey,ez),ny=ez/L,nz=-ey/L,oy=ny*off,oz=nz*off;
  const A=[x-w/2,y0+oy,z0+oz],B=[x+w/2,y0+oy,z0+oz],C=[x+w/2,y1+oy,z1+oz],D=[x-w/2,y1+oy,z1+oz];return triG([[A,B,C],[A,C,D]],[0,ny,nz])}
function mergeG(list){list=list.filter(Boolean).map(prep);let n=0;for(const g of list)n+=g.attributes.position.count;
  const P=new Float32Array(n*3),N=new Float32Array(n*3),U=new Float32Array(n*2);let k=0;
  for(const g of list){const c=g.attributes.position.count;P.set(g.attributes.position.array,k*3);N.set(g.attributes.normal.array,k*3);U.set(g.attributes.uv.array,k*2);k+=c;g.dispose()}
  const m=new THREE.BufferGeometry();m.setAttribute('position',new THREE.BufferAttribute(P,3));m.setAttribute('normal',new THREE.BufferAttribute(N,3));m.setAttribute('uv',new THREE.BufferAttribute(U,2));m.computeBoundingSphere();return m}

// ---------- crisp procedural automotive textures ----------
const alloyTex=tex(512,512,(g,w,h)=>{const c=w/2;g.clearRect(0,0,w,h);
  // Transparent outer rim background with gunmetal machined 5-twin-spoke design so brake rotors peek through!
  g.strokeStyle='#b8bec6';g.lineWidth=18;g.beginPath();g.arc(c,c,c*0.92,0,7);g.stroke();
  g.strokeStyle='#22252a';g.lineWidth=8;g.beginPath();g.arc(c,c,c*0.86,0,7);g.stroke();
  for(let i=0;i<5;i++)for(const off of [-0.175,0.175]){g.save();g.translate(c,c);g.rotate(i*GTAU/5+off);
    const gr=g.createLinearGradient(-c*0.09,0,c*0.09,0);gr.addColorStop(0,'#6e747c');gr.addColorStop(0.5,'#e8ecf0');gr.addColorStop(1,'#6e747c');g.fillStyle=gr;
    g.beginPath();g.moveTo(-c*0.055,c*0.24);g.lineTo(c*0.055,c*0.24);g.lineTo(c*0.095,c*0.90);g.lineTo(-c*0.095,c*0.90);g.closePath();g.fill();
    g.fillStyle='rgba(15,17,20,.65)';g.fillRect(-c*0.012,c*0.30,c*0.024,c*0.54);g.restore()}
  const hc=g.createRadialGradient(c,c,6,c,c,c*0.28);hc.addColorStop(0,'#d0d4da');hc.addColorStop(1,'#666b72');
  g.fillStyle=hc;g.beginPath();g.arc(c,c,c*0.27,0,7);g.fill();
  g.fillStyle='#1d1f24';for(let i=0;i<6;i++){const a=i*PI/3+0.26;g.beginPath();g.arc(c+Math.cos(a)*c*0.18,c+Math.sin(a)*c*0.18,c*0.035,0,7);g.fill()}
  g.fillStyle='#111215';g.beginPath();g.arc(c,c,c*0.095,0,7);g.fill();
  g.fillStyle='#d9dde2';g.beginPath();g.arc(c,c,c*0.048,0,7);g.fill()});
const treadTex=tex(512,64,(g,w,h)=>{g.fillStyle='#18191c';g.fillRect(0,0,w,h);for(let i=0;i<44;i++){const x=i*w/44;g.fillStyle='#08090b';g.fillRect(x,0,4,h*0.42);g.fillRect(x+5,h*0.58,4,h*0.42);g.fillRect(x+2,h*0.40,9,3);g.fillStyle='#2a2c30';g.fillRect(x+4,4,1.5,h*0.30)}
  g.fillStyle='#0b0c0e';g.fillRect(0,h*0.47,w,3);g.fillStyle='#2b2d31';g.fillRect(0,0,w,3);g.fillRect(0,h-3,w,3)});
const sideTex=tex(512,512,(g,w,h)=>{const c=w/2;g.fillStyle='#141518';g.fillRect(0,0,w,h);
  g.fillStyle='#1b1d21';g.beginPath();g.arc(c,c,c,0,7);g.fill();
  g.strokeStyle='#2c2f36';g.lineWidth=4;for(const r of [0.68,0.75,0.94]){g.beginPath();g.arc(c,c,c*r,0,7);g.stroke()}
  // Moulded sidewall shoulder lugs
  for(let i=0;i<36;i++){const a=i*GTAU/36;g.save();g.translate(c,c);g.rotate(a);g.fillStyle='#24272d';g.fillRect(-5,-c*0.99,10,c*0.08);g.restore()}
  g.fillStyle='#525760';g.font='bold 24px Arial';g.textAlign='center';for(let i=0;i<2;i++){g.save();g.translate(c,c);g.rotate(i*PI-0.45);g.fillText('ALL TERRAIN  255/65 R18',0,-c*0.81);g.restore()}});
const plateTex=tex(512,128,(g,w,h)=>{g.fillStyle='#f3f3ee';g.fillRect(0,0,w,h);g.strokeStyle='#15171a';g.lineWidth=8;g.strokeRect(6,6,w-12,h-12);g.fillStyle='#1b4ea8';g.fillRect(12,12,48,h-24);
  g.fillStyle='#fff';g.font='bold 20px Arial';g.save();g.translate(44,h-18);g.rotate(-PI/2);g.fillText('IND',0,0);g.restore();g.fillStyle='#d2d6dc';g.beginPath();g.arc(36,32,12,0,7);g.fill();
  g.fillStyle='#111';g.font='900 66px "Arial Narrow",Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('HR26 EX 4477',w/2+26,h/2+4)});
plateTex.wrapS=plateTex.wrapT=THREE.ClampToEdgeWrapping;
const badgeTex=txt=>tex(256,64,(g,w,h)=>{g.clearRect(0,0,w,h);g.font='900 46px "Arial Black",Impact,Arial';g.textAlign='center';g.textBaseline='middle';const gr=g.createLinearGradient(0,10,0,54);gr.addColorStop(0,'#ffffff');gr.addColorStop(0.5,'#9aa0a8');gr.addColorStop(1,'#eceff2');g.fillStyle=gr;g.fillText(txt,w/2,h/2+2)});
const rotorTex=tex(256,256,(g,w,h)=>{const c=w/2;g.fillStyle='#969ca4';g.beginPath();g.arc(c,c,c,0,7);g.fill();
  for(let r=48;r<122;r+=4){g.strokeStyle=r%8?'rgba(255,255,255,.18)':'rgba(40,42,46,.22)';g.lineWidth=1.5;g.beginPath();g.arc(c,c,r,0,7);g.stroke()}
  g.fillStyle='#2a2c30';for(let i=0;i<12;i++){const a=i*GTAU/12;for(const rr of [68,86,104]){g.beginPath();g.arc(c+Math.cos(a+rr*0.008)*rr,c+Math.sin(a+rr*0.008)*rr,3.2,0,7);g.fill()}}
  g.fillStyle='#3c4046';g.beginPath();g.arc(c,c,44,0,7);g.fill()});

// ---------- Item 7: Physical Clearcoat Materials + HDR Emissives (> 1.0 for Selective Bloom) ----------
const TM={
  paint:new THREE.MeshPhysicalMaterial({color:0x050609,metalness:0.32,roughness:0.14,clearcoat:1.0,clearcoatRoughness:0.03,reflectivity:1.0,envMapIntensity:1.85}),
  top:new THREE.MeshPhysicalMaterial({color:0x0b0c0f,metalness:0.08,roughness:0.62,clearcoat:0.12,clearcoatRoughness:0.42,envMapIntensity:0.45}),
  plastic:new THREE.MeshStandardMaterial({color:0x0c0d10,metalness:0.05,roughness:0.68,envMapIntensity:0.35}),
  interior:new THREE.MeshStandardMaterial({color:0x16181c,metalness:0.04,roughness:0.80}),
  seat:new THREE.MeshStandardMaterial({color:0x362017,metalness:0.04,roughness:0.62}),
  glass:new THREE.MeshPhysicalMaterial({color:0x081118,metalness:0.08,roughness:0.04,clearcoat:1.0,clearcoatRoughness:0.02,transparent:true,opacity:0.54,envMapIntensity:2.3}),
  chrome:new THREE.MeshStandardMaterial({color:0xebeff4,metalness:1.0,roughness:0.10,envMapIntensity:1.8}),
  grey:new THREE.MeshStandardMaterial({color:0x7e838b,metalness:0.65,roughness:0.36,envMapIntensity:1.0}),
  caliper:new THREE.MeshPhysicalMaterial({color:0xd81b1b,metalness:0.35,roughness:0.22,clearcoat:0.9,clearcoatRoughness:0.08}),
  rotor:new THREE.MeshStandardMaterial({map:rotorTex,metalness:0.9,roughness:0.24,envMapIntensity:1.4}),
  // HDR Emissive lights (> 1.2 so ONLY hot cores & flames bloom!)
  lamp:new THREE.MeshBasicMaterial({color:new THREE.Color(2.4,2.25,1.95)}),
  lens:new THREE.MeshPhysicalMaterial({color:0xdce4ee,metalness:0.25,roughness:0.05,clearcoat:1.0,transparent:true,opacity:0.45,envMapIntensity:2.0}),
  amber:new THREE.MeshStandardMaterial({color:0xcc6a00,emissive:new THREE.Color(2.1,0.85,0.08),emissiveIntensity:0.9,roughness:0.2}),
  tail:new THREE.MeshStandardMaterial({color:0x550609,emissive:new THREE.Color(2.2,0.14,0.10),emissiveIntensity:0.75,metalness:0.2,roughness:0.18}),
  rev:new THREE.MeshStandardMaterial({color:0xc9ced4,emissive:new THREE.Color(2.2,2.2,2.1),emissiveIntensity:0,metalness:0.3,roughness:0.2}),
  rubber:new THREE.MeshStandardMaterial({color:0x141518,roughness:0.86,metalness:0.02}),
  tread:new THREE.MeshStandardMaterial({map:treadTex,roughness:0.88,metalness:0.02}),
  side:new THREE.MeshStandardMaterial({map:sideTex,roughness:0.82,metalness:0.04}),
  rim:new THREE.MeshStandardMaterial({map:alloyTex,transparent:true,alphaTest:0.25,metalness:0.82,roughness:0.22,envMapIntensity:1.6,side:THREE.DoubleSide}),
  plate:new THREE.MeshStandardMaterial({map:plateTex,roughness:0.35,metalness:0.1}),
  badge:new THREE.MeshStandardMaterial({map:badgeTex('THAR'),transparent:true,alphaTest:0.35,metalness:0.92,roughness:0.18}),
  badge4:new THREE.MeshStandardMaterial({map:badgeTex('4X4'),transparent:true,alphaTest:0.35,metalness:0.92,roughness:0.18}),
  under:new THREE.MeshStandardMaterial({color:0x0c0d10,roughness:0.82,metalness:0.2}),
  // Item 11: HDR Exhaust Boost Flames (brighter than white -> pure selective bloom!)
  flameCore:new THREE.MeshBasicMaterial({color:new THREE.Color(2.8,4.6,8.2),transparent:true,opacity:0.96,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}),
  flameMid:new THREE.MeshBasicMaterial({color:new THREE.Color(7.2,2.8,0.42),transparent:true,opacity:0.90,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}),
  flameOut:new THREE.MeshBasicMaterial({color:new THREE.Color(4.8,1.1,0.12),transparent:true,opacity:0.65,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide})
};
treadTex.repeat.set(1,1);
GLASSES.push(TM.paint,TM.top,TM.glass,TM.chrome,TM.grey,TM.lens,TM.tail,TM.rev,TM.rim,TM.badge,TM.badge4,TM.caliper,TM.rotor);

// Clearcoat physical materials for NPC traffic cars too!
const NM={
  paint:new THREE.MeshPhysicalMaterial({color:0xffffff,metalness:0.42,roughness:0.22,clearcoat:0.95,clearcoatRoughness:0.06,envMapIntensity:1.55}),
  glass:new THREE.MeshPhysicalMaterial({color:0x0b131b,metalness:0.12,roughness:0.05,clearcoat:1.0,clearcoatRoughness:0.02,envMapIntensity:1.9}),
  dark:new THREE.MeshStandardMaterial({color:0x17181c,roughness:0.72,metalness:0.1}),
  chrome:new THREE.MeshStandardMaterial({color:0xe0e4ea,metalness:1.0,roughness:0.12,envMapIntensity:1.5}),
  lamp:new THREE.MeshBasicMaterial({color:new THREE.Color(1.85,1.8,1.62)}),
  tail:new THREE.MeshStandardMaterial({color:0x8a0a10,emissive:new THREE.Color(1.75,0.12,0.08),emissiveIntensity:0.85,roughness:0.25}),
  canvas:new THREE.MeshStandardMaterial({color:0xf2c418,roughness:0.85,metalness:0.0})
};
GLASSES.push(NM.paint,NM.glass,NM.chrome);
const NKEYS=['paint','glass','dark','chrome','lamp','tail','canvas'];

// =====================================================================================================
// Item 6: High-Poly Black Mahindra Thar (LX 4x4) with sculpted hood, visible cabin interior,
//         transparent clearcoat glass, deep wheel wells, 48-seg wheels + vented brakes + red calipers,
//         optical multi-layer LED headlights, crisp plates, twin chrome exhausts + HDR boost flames.
// =====================================================================================================
const THAR_TUB=[[-1.70,.58],[-1.70,1.06],[-1.66,1.095],[-1.12,1.15],[-.42,1.202],[-.39,1.218],[1.865,1.215],[1.895,1.185],[1.895,.51],[1.85,.45]];
const THAR_HT=[[-.39,1.21],[-.23,1.725],[-.16,1.795],[1.79,1.81],[1.865,1.765],[1.875,1.21]];
const THAR_R=0.398,THAR_WZ=1.225,THAR_WX=0.775;

function buildThar(){
  const P={};const add=(k,g)=>{(P[k]=P[k]||[]).push(g)};
  // ---- High-poly bevelled body tub & sculpted hood power bulge ----
  add('paint',extr(archProfile(THAR_TUB,[-THAR_WZ,THAR_WZ],THAR_R,0.475,0.45,18),1.60,0.042,0,4));
  // Sculpted hood power dome & twin intake louvers
  add('paint',extr([[-1.62,1.09],[-1.52,1.145],[-0.50,1.235],[-0.43,1.205]],0.94,0.03,0,3));
  for(const s of [-1,1]){
    add('plastic',gbx(0.22,0.025,0.34,s*0.36,1.185,-0.92,-0.075,0,0));
    for(let k=0;k<4;k++)add('under',gbx(0.18,0.014,0.03,s*0.36,1.196,-1.03+k*0.072,-0.075,0,0));
  }
  // Windshield cowl & wipers
  add('plastic',gbx(1.48,0.045,0.18,0,1.218,-0.46));
  for(const s of [-1,1])add('plastic',gbx(0.56,0.015,0.024,s*0.29,1.242,-0.36,0,s*0.06,0));

  // ---- Hollow-look cabin frame (pillars + roof rails) + FULL VISIBLE INTERIOR! ----
  // Roof cap & rear corner pillars + B-pillar + A-pillar frame (so windows show inside!)
  add('top',gbx(1.54,0.09,1.98,0,1.765,0.82)); // hard-top roof slab
  add('top',gbx(1.54,0.56,0.22,0,1.49,1.76)); // C-pillars / rear frame
  add('top',gbx(1.50,0.10,0.26,0,1.72,-0.16)); // windshield header bar
  for(const s of [-1,1]){
    // A-pillars (sloped), B-pillars, C-pillars
    add('paint',gbx(0.085,0.56,0.09,s*0.735,1.47,-0.31,-0.31,0,0));
    add('top',gbx(0.085,0.56,0.16,s*0.735,1.48,0.58));
    add('top',gbx(0.085,0.56,0.14,s*0.735,1.48,1.75));
    add('top',gbx(0.08,0.08,1.95,s*0.74,1.72,0.82));
    // Roof rack bars
    add('plastic',gbx(0.04,0.05,1.65,s*0.64,1.835,0.85));
    add('plastic',gbx(0.05,0.04,0.10,s*0.64,1.81,0.12));add('plastic',gbx(0.05,0.04,0.10,s*0.64,1.81,1.55));
  }
  for(const z of [0.22,0.88,1.48])add('plastic',gbx(1.30,0.03,0.05,0,1.845,z));

  // Interior cabin: dashboard, instrument binnacle, steering wheel, seats, roll cage!
  add('interior',gbx(1.42,0.24,0.42,0,1.24,-0.18)); // dash
  add('interior',gbx(0.42,0.12,0.14,0.34,1.38,-0.20)); // gauge hood (RHD India!)
  add('plastic',gtor(0.16,0.018,0.34,1.34,0.02,0,8,20)); // steering wheel
  add('interior',gcy(0.025,0.025,0.22,8,0.34,1.31,-0.08,1.2,0,0)); // column
  add('interior',gbx(0.24,0.18,1.1,0,1.02,0.32)); // center console
  add('chrome',gcy(0.012,0.012,0.22,8,0,1.18,0.16,0.15,0,0)); // shifter
  for(const s of [-1,1]){
    // Bucket seat back + headrest + bolsters
    add('seat',gbx(0.46,0.54,0.13,s*0.36,1.32,0.44,-0.14,0,0));
    add('seat',gbx(0.24,0.17,0.10,s*0.36,1.63,0.48,-0.08,0,0));
    add('chrome',gcy(0.012,0.012,0.10,6,s*0.36-0.06,1.56,0.46));add('chrome',gcy(0.012,0.012,0.10,6,s*0.36+0.06,1.56,0.46));
    // Rear seats
    add('seat',gbx(0.44,0.46,0.12,s*0.38,1.28,1.24,-0.12,0,0));
    add('seat',gbx(0.22,0.15,0.09,s*0.38,1.55,1.28,-0.08,0,0));
    // Interior roll cage tubes
    add('interior',gcy(0.032,0.032,0.58,10,s*0.64,1.44,0.62));
    add('interior',gcy(0.032,0.032,1.15,10,s*0.64,1.68,1.18,PI/2,0,0));
  }
  add('interior',gcy(0.032,0.032,1.28,10,0,1.68,0.62,0,0,PI/2));

  // ---- Transparent Reflective Clearcoat Glass ----
  add('glass',slopeQuad(-.385,1.25,-.24,1.70,1.36,0.014));
  const door=[[-.345,1.255],[-.225,1.67],[.49,1.67],[.49,1.255]],quarter=[[.72,1.31],[.72,1.695],[1.67,1.70],[1.67,1.31]];
  for(const s of [-1,1]){
    add('plastic',polyX(insetPoly(door,-0.038),s*0.796,s));
    add('glass',polyX(door,s*0.804,s));
    add('glass',polyX(quarter,s*0.774,s));
  }
  add('glass',uvQuadZ(1.24,0.40,0,1.50,1.875,1));

  // ---- Deep Dark Wheel-Arch Inner Liners (catches SSAO!) + Squared Flares ----
  for(const zc of [-THAR_WZ,THAR_WZ]){
    add('under',gcy(0.465,0.465,1.68,18,0,THAR_R,zc,0,0,PI/2,true));
    add('under',gbx(1.16,0.56,0.92,0,THAR_R+0.14,zc));
  }
  const flare=(zc,top)=>{const R=0.495,h=0.45-THAR_R,a0=Math.asin(h/R),dz=Math.sqrt(R*R-h*h),P2=[[zc-.63,.45],[zc-.53,top],[zc+.53,top],[zc+.63,.45],[zc+dz,.45]];
    for(let i=1;i<16;i++){const a=a0+(PI-2*a0)*i/16;P2.push([zc+R*Math.cos(a),THAR_R+R*Math.sin(a)])}P2.push([zc-dz,.45]);return P2};
  for(const s of [-1,1]){
    add('plastic',extr(flare(-THAR_WZ,0.99),0.145,0.025,s*0.87,3));
    add('plastic',extr(flare(THAR_WZ,0.96),0.145,0.025,s*0.87,3));
    // Fender amber turn repeaters + glowing DRL strips
    add('amber',gbx(0.018,0.038,0.18,s*0.942,0.835,-1.50));
    add('lamp',gbx(0.018,0.020,0.32,s*0.942,0.905,-1.60));
    // Heavy side steps, rock sliders, door seams, handles, door hinges, wing mirrors
    add('plastic',gbx(0.22,0.048,1.22,s*0.89,0.40,0));
    add('chrome',gbx(0.025,0.03,1.18,s*0.99,0.40,0));
    add('plastic',gbx(0.035,0.085,1.24,s*0.805,0.50,0));
    add('under',gbx(0.008,0.64,0.012,s*0.804,0.88,-0.40));
    add('under',gbx(0.008,0.62,0.012,s*0.804,0.87,0.52));
    add('under',gbx(0.008,0.012,0.92,s*0.804,0.565,0.06));
    for(const hy of [0.68,1.06])add('plastic',gbx(0.032,0.045,0.08,s*0.812,hy,-0.38)); // door hinges
    add('plastic',gbx(0.03,0.038,0.17,s*0.815,1.07,0.38)); // handle
    add('plastic',gbx(0.11,0.052,0.052,s*0.85,1.24,-0.33));
    add('paint',gbx(0.10,0.22,0.18,s*0.935,1.30,-0.32));
    add('chrome',gbx(0.08,0.185,0.006,s*0.935,1.30,-0.226));
    // Crisp UV-mapped THAR & 4X4 fender badges
    add('badge',uvQuadX(0.26,0.068,s*0.806,1.00,-1.07,s));
    add('badge4',uvQuadX(0.15,0.058,s*0.806,1.005,1.45,s));
  }

  // ---- Front: 6-slot sculpted grille, multi-layer optical LED headlights, bull bumper + red tow hooks ----
  add('paint',gbx(1.48,0.35,0.04,0,0.885,-1.705));
  for(let i=0;i<6;i++){
    add('under',gbx(0.086,0.22,0.025,-0.305+i*0.122,0.885,-1.724));
    add('chrome',gbx(0.014,0.21,0.018,-0.305+i*0.122+0.045,0.885,-1.728));
  }
  add('chrome',gbx(0.11,0.052,0.015,0,1.00,-1.726));
  for(const s of [-1,1]){
    const x=s*0.475,y=0.93;
    // Deep optical headlight bucket: chrome bezel -> dark housing -> chrome reflector -> glowing HDR projector + LED halo -> outer clear glass lens!
    add('chrome',gtor(0.138,0.024,x,y,-1.726,0,10,32));
    add('under',gcirc(0.136,28,x,y,-1.716,PI));
    add('chrome',gcy(0.12,0.05,0.06,24,x,y,-1.70,PI/2,0,0,true));
    add('lamp',gsp(0.042,x,y,-1.724,14,10)); // HDR projector core
    add('lamp',gtor(0.102,0.012,x,y,-1.732,0,8,32)); // HDR LED angel-eye ring
    add('lens',gcirc(0.132,28,x,y,-1.738,PI));
    add('plastic',gbx(0.052,0.034,0.045,s*0.40,1.075,-1.705)); // bonnet clips
    add('under',gbx(0.012,0.008,1.22,s*0.66,1.148,-1.04,-0.0905,0,0));
  }
  // Front off-road bumper, skid plate, red tow hooks, fog lamps, CRISP front plate!
  add('plastic',gbx(1.82,0.27,0.26,0,0.555,-1.81));
  add('plastic',gbx(1.72,0.055,0.22,0,0.70,-1.79));
  add('grey',gbx(0.76,0.12,0.03,0,0.455,-1.945,0.25,0,0));
  add('plate',uvQuadZ(0.50,0.125,0,0.615,-1.944,-1));
  for(const s of [-1,1]){
    add('caliper',gtor(0.036,0.011,s*0.48,0.46,-1.948,0,8,16)); // red front recovery tow hooks
    add('under',gcirc(0.054,20,s*0.71,0.59,-1.942,PI));
    add('lamp',gcirc(0.036,18,s*0.71,0.59,-1.947,PI)); // HDR fog lamps
  }

  // ---- Rear: glowing LED vertical tail lamps, high-mount brake bar, crisp plate, twin chrome exhausts ----
  for(const s of [-1,1]){
    add('plastic',gbx(0.14,0.38,0.04,s*0.74,0.93,1.902));
    add('tail',gbx(0.105,0.25,0.036,s*0.74,0.975,1.916));
    add('rev',gbx(0.105,0.072,0.036,s*0.74,0.81,1.916));
    add('tail',gbx(0.13,0.034,0.016,s*0.70,0.56,2.046));
  }
  add('tail',gbx(0.36,0.035,0.036,0,1.745,1.882));
  add('plastic',gbx(1.78,0.23,0.19,0,0.53,1.955));
  add('plastic',gbx(0.22,0.22,0.08,0,1.06,1.92));
  add('plastic',gbx(0.048,0.12,0.035,-0.64,1.10,1.908));
  add('plate',uvQuadZ(0.50,0.125,0,0.53,2.054,1));
  add('rev',gbx(0.08,0.05,0.015,0.42,0.45,2.052));
  add('badge',uvQuadZ(0.28,0.068,0.56,1.15,1.898,1));

  // ---- Underbody + Dual Performance Chrome Exhausts ----
  for(const s of [-1,1]){
    add('under',gbx(0.10,0.14,3.42,s*0.45,0.44,0.05));
    add('under',gcy(0.034,0.034,1.55,10,s*0.52,0.34,1.10,PI/2,0,0));
    add('chrome',gcy(0.048,0.048,0.22,16,s*0.52,0.34,1.94,PI/2,0,0,true));
    add('under',gcirc(0.044,14,s*0.52,0.34,2.04,0));
  }
  for(const z of [-THAR_WZ,THAR_WZ]){add('under',gcy(0.052,0.052,1.42,10,0,THAR_R,z,0,0,PI/2));add('under',gsp(0.145,0.08,THAR_R,z))}
  add('under',gbx(0.64,0.24,0.52,-0.18,0.42,1.0));
  add('under',gbx(1.52,0.06,3.12,0,0.46,0.10));

  // ---- Tailgate Spare Wheel (high-poly 44-seg) ----
  const spare=new THREE.Group();spare.position.set(0,1.06,2.07);
  spare.add(new THREE.Mesh(prep(xf(new THREE.CylinderGeometry(THAR_R,THAR_R,0.255,44,1,true),0,0,0,PI/2,0,0)),TM.tread));
  spare.add(new THREE.Mesh(gring(0.232,THAR_R,44,0,0,0.128,0),TM.side));
  spare.add(new THREE.Mesh(gring(0.232,THAR_R,44,0,0,-0.128,PI),TM.side));
  spare.add(new THREE.Mesh(gcirc(0.238,36,0,0,0.115,0),TM.rim));
  spare.add(new THREE.Mesh(gcirc(0.22,24,0,0,0.07,0),TM.under));

  const body=new THREE.Group();
  for(const k in P){
    const m=new THREE.Mesh(mergeG(P[k]),TM[k]);
    m.castShadow=!/lamp|lens|badge|glass|amber|rev|tail|flame/.test(k);
    m.receiveShadow=true;
    body.add(m);
  }
  for(const m of spare.children){m.castShadow=true;m.receiveShadow=true}
  body.add(spare);

  // ---- Item 11: Twin HDR Exhaust Boost Flames + Dynamic Exhaust PointLight ----
  const flames=[];
  const coneG=(r,len)=>prep(xf(new THREE.ConeGeometry(r,len,14,1,true),0,0,len*0.5,PI/2,0,0));
  const fGeoOut=coneG(0.085,0.95), fGeoMid=coneG(0.058,0.68), fGeoCore=coneG(0.032,0.38);
  for(const s of [-1,1]){
    const fg=new THREE.Group();
    fg.position.set(s*0.52, 0.34, 2.04);
    const mo=new THREE.Mesh(fGeoOut,TM.flameOut);
    const mm=new THREE.Mesh(fGeoMid,TM.flameMid);
    const mc=new THREE.Mesh(fGeoCore,TM.flameCore);
    mo.userData.noMask=mm.userData.noMask=mc.userData.noMask=true;
    fg.add(mo,mm,mc);
    fg.visible=false;
    body.add(fg);
    flames.push(fg);
  }
  const exhaustLight=new THREE.PointLight(0xff7818, 0, 12, 2.0);
  exhaustLight.position.set(0, 0.24, 2.68);
  body.add(exhaustLight);

  // ---- Separate High-Poly Wheels (48-seg tire + beveled shoulder + twin-spoke alloy + vented brake rotor + red caliper!) ----
  const wheels=[];
  // Rounded tire shoulder torus + tread cylinder
  const tyreTreadG=prep(xf(new THREE.CylinderGeometry(THAR_R,THAR_R,0.22,48,1,true),0,0,0,0,0,PI/2));
  const tyreShL=prep(xf(new THREE.TorusGeometry(THAR_R-0.025,0.026,10,40), -0.108,0,0, 0,PI/2,0));
  const tyreShR=prep(xf(new THREE.TorusGeometry(THAR_R-0.025,0.026,10,40),  0.108,0,0, 0,PI/2,0));
  for(const [z,front] of [[-THAR_WZ,true],[THAR_WZ,false]])for(const s of [-1,1]){
    const pv=new THREE.Group();pv.position.set(s*THAR_WX,THAR_R,z);
    // Stationary red brake caliper attached to steering knuckle (does not spin!)
    const cal=new THREE.Mesh(gbx(0.055,0.13,0.11,s*0.03,0.05,front?0.12:-0.12),TM.caliper);
    pv.add(cal);
    const sp=new THREE.Group();pv.add(sp);
    const tr=new THREE.Mesh(tyreTreadG,TM.tread);tr.castShadow=true;sp.add(tr);
    sp.add(new THREE.Mesh(tyreShL,TM.rubber));sp.add(new THREE.Mesh(tyreShR,TM.rubber));
    for(const side of [-1,1])sp.add(new THREE.Mesh(gring(0.232,THAR_R-0.015,44,side*0.132,0,0,side*PI/2),TM.side));
    // Deep alloy rim barrel + visible vented steel brake rotor behind spokes + outer machined 5-twin-spoke face!
    sp.add(new THREE.Mesh(gcy(0.232,0.232,0.22,32,0,0,0,0,0,PI/2,true),TM.under));
    sp.add(new THREE.Mesh(gcirc(0.185,28,s*0.045,0,0,s*PI/2),TM.rotor));
    sp.add(new THREE.Mesh(gcirc(0.236,36,s*0.118,0,0,s*PI/2),TM.rim));
    sp.add(new THREE.Mesh(gcirc(0.232,20,-s*0.105,0,0,-s*PI/2),TM.under));
    wheels.push({pv,sp,front,s});
  }
  return {body,wheels,flames,exhaustLight};
}

// =====================================================================================================
// NPC cars: seven types with clearcoat physical paint & glass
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
  if(T.auto){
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
  add('paint',extr(archProfile(T.body,T.wz,r,r+0.06,yb,12),W,0.07,0,3));
  for(const zc of T.wz)add('dark',gbx(W-0.52,0.46,2*r+0.12,0,r+0.12,zc));
  const gh=T.gh,g0=gh[0],g3=gh[3],ghW=T.ghW;
  add('paint',extr(gh.concat([[g3[0],g3[1]-0.05],[g0[0],g0[1]-0.05]]),ghW,0.05,0,3));
  add('glass',slopeQuad(lerp(gh[0][0],gh[1][0],.05),lerp(gh[0][1],gh[1][1],.05),lerp(gh[0][0],gh[1][0],.95),lerp(gh[0][1],gh[1][1],.95),ghW-0.14,0.008));
  add('glass',slopeQuad(lerp(gh[2][0],gh[3][0],.06),lerp(gh[2][1],gh[3][1],.06),lerp(gh[2][0],gh[3][0],.94),lerp(gh[2][1],gh[3][1],.94),ghW-0.16,0.008));
  const side=insetPoly(gh,0.055),zb=lerp(gh[1][0],gh[2][0],T.bp),pieces=[];
  if(T.bp<1){pieces.push(clipA(side,zb-0.05,true));const rest=clipA(side,zb+0.05,false);if(T.dp){const zd=lerp(gh[1][0],gh[2][0],T.dp);pieces.push(clipA(rest,zd-0.05,true),clipA(rest,zd+0.05,false))}else pieces.push(rest)}else pieces.push(side);
  for(const s of [-1,1])for(const pc of pieces){if(pc.length<3)continue;add(T.lux?'chrome':'dark',polyX(insetPoly(pc,-0.03),s*(ghW/2+0.003),s));add('glass',polyX(pc,s*(ghW/2+0.007),s))}
  for(const zc of T.wz)for(const s of [-1,1]){const x=s*T.tr;add('dark',gcy(r,r,0.24,18,x,r,zc,0,0,PI/2));add('chrome',gcy(r*T.rim,r*T.rim,0.02,16,x+s*0.115,r,zc,0,0,PI/2));
    add('dark',gcy(r*0.42,r*0.42,0.03,8,x+s*0.122,r,zc,0,0,PI/2));if(T.sport)add('tail',gbx(0.03,0.10,0.14,x+s*0.07,r+0.08,zc-0.12))}
  for(const s of [-1,1]){add('paint',gbx(0.20,0.11,0.10,s*(hw+0.06),g0[1]+0.08,g0[0]+0.18));add('dark',gbx(0.05,0.05,0.06,s*(hw-0.01),g0[1]+0.06,g0[0]+0.18));
    add('dark',gbx(0.03,0.09,(T.wz[1]-T.wz[0])-2*r-0.2,s*(hw-0.005),yb+0.05,(T.wz[0]+T.wz[1])/2));
    if(!T.sport)for(const dz of [-0.35,0.45])add(T.lux?'chrome':'dark',gbx(0.02,0.03,0.14,s*(hw+0.003),lerp(g0[1],g3[1],0.5)-0.08,lerp(g0[0],g3[0],0.5)+dz))}
  const pFz=fz-0.025,pRz=rz+0.02;
  add('dark',gbx(0.50,0.11,0.02,0,yb+0.17,pFz));add('dark',gbx(0.50,0.11,0.02,0,yb+0.36,pRz));
  if(T.k==='bm'){
    for(const s of [-1,1]){add('chrome',gbx(0.30,0.21,0.05,s*0.165,0.60,-2.448));add('dark',gbx(0.25,0.17,0.05,s*0.165,0.60,-2.462));
      add('dark',gbx(0.46,0.12,0.10,s*0.60,0.68,-2.375));add('lamp',gbx(0.40,0.05,0.10,s*0.60,0.695,-2.385));add('dark',gbx(0.15,0.16,0.05,s*0.72,0.42,-2.455));
      add('tail',gbx(0.40,0.10,0.05,s*0.62,0.82,2.468));add('tail',gbx(0.12,0.10,0.05,s*0.80,0.73,2.468));add('chrome',gcy(0.045,0.045,0.10,10,s*0.55,0.35,2.42,PI/2,0,0))}
    add('dark',gbx(1.20,0.11,0.06,0,0.38,-2.47));add('dark',gbx(0.06,0.05,0.12,0,gh[2][1]+0.03,gh[2][0]-0.15))}
  else if(T.k==='mb'){
    add('chrome',gbx(0.80,0.30,0.05,0,0.58,-2.458));add('dark',gbx(0.72,0.24,0.05,0,0.58,-2.47));add('chrome',gbx(0.72,0.035,0.03,0,0.585,-2.50));add('chrome',gtor(0.075,0.013,0,0.585,-2.505,0,6,20));
    for(const s of [-1,1]){add('dark',gbx(0.50,0.12,0.10,s*0.62,0.69,-2.37));add('lamp',gbx(0.44,0.045,0.10,s*0.62,0.705,-2.38));add('dark',gbx(0.20,0.12,0.05,s*0.70,0.42,-2.47));
      add('tail',gbx(0.50,0.11,0.05,s*0.58,0.80,2.468));add('chrome',gbx(0.20,0.06,0.05,s*0.55,0.36,2.43))}
    add('chrome',gbx(1.0,0.03,0.04,0,0.66,2.475))}
  else if(T.k==='lx'){
    add('chrome',gbx(0.86,0.34,0.05,0,0.80,-2.44));add('dark',gbx(0.78,0.28,0.05,0,0.80,-2.452));for(const y of [0.72,0.80,0.88])add('chrome',gbx(0.76,0.025,0.03,0,y,-2.474));
    for(const s of [-1,1]){add('dark',gbx(0.44,0.12,0.10,s*0.68,0.90,-2.38));add('lamp',gbx(0.38,0.05,0.10,s*0.68,0.915,-2.39));add('dark',gbx(0.04,0.06,2.0,s*0.80,g3[1]+0.6,0.95));
      add('tail',gbx(0.30,0.12,0.05,s*0.78,1.0,2.462));add('dark',gbx(0.06,0.35,1.30,s*(hw+0.01),0.62,0))}
    add('tail',gbx(0.95,0.05,0.04,0,1.0,2.465));add('dark',gbx(1.70,0.16,0.08,0,0.50,-2.45));add('chrome',gbx(0.80,0.06,0.04,0,0.45,2.47))}
  else if(T.k==='sc'){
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
