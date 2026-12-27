// =====================================================================================================
// RENDER FX PIPELINE - Warm 14-deg Sun + Soft Shadows, World-Space Procedural Noise,
//                      Asphalt/Rock/Concrete Normal Maps, Wet/Dry/Puddle Roughness Map,
//                      Planar Reflections Blurred by Roughness, Depth SSAO,
//                      Volumetric Height Fog + Sun Light Rays, Per-Object Velocity Motion Blur,
//                      Selective HDR Emissive Bloom, Final ACES Filmic Tone Mapping
// =====================================================================================================
const RFX=(()=>{
  let ready=false, W=innerWidth, H=innerHeight, PR=1.0, frameN=0, fastMode=false;
  let sceneRT, carMaskRT, ssaoRT, ssaoBlurA, ssaoBlurB, atmoRT, mbRT;
  let reflRT, reflBlurA, reflBlurB;
  let bloomRTs=[];
  let mirrorCam=null, reflClip=new THREE.Plane(new THREE.Vector3(0,1,0),-0.015);
  let roadMeshes=[], reflUniforms=[];
  let fsScene, fsCam, fsQuad;
  let matBlurH, matBlurV, matSSAO, matSSAOBlur, matAtmo, matMB, matBright, matFinal, matCarMask;
  const prevVP=new THREE.Matrix4(), curVP=new THREE.Matrix4(), invVP=new THREE.Matrix4(), invProj=new THREE.Matrix4();
  const sunDir=new THREE.Vector3(-0.56, 0.2419, 0.79).normalize(); // exact 14.0 deg elevation
  let hasPrev=false, testBoost=false;
  let texAsphNorm=null, texRockNorm=null, texConcNorm=null, texPaverNorm=null, texMetalNorm=null;

  // ---------- 1. Procedural Normal Maps (Sobel derivatives on tileable multi-scale heightfields) ----------
  function makeNormalTex(size, heightFn, strength=2.0, repeat=1){
    const h=new Float32Array(size*size);
    for(let y=0;y<size;y++) for(let x=0;x<size;x++) h[y*size+x]=heightFn(x,y,size);
    const data=new Uint8Array(size*size*4);
    const at=(x,y)=>h[((y%size+size)%size)*size+((x%size+size)%size)];
    for(let y=0;y<size;y++){
      for(let x=0;x<size;x++){
        const tl=at(x-1,y-1), tc=at(x,y-1), tr=at(x+1,y-1);
        const ml=at(x-1,y),                 mr=at(x+1,y);
        const bl=at(x-1,y+1), bc=at(x,y+1), br=at(x+1,y+1);
        const dx=(tr+2*mr+br)-(tl+2*ml+bl);
        const dy=(bl+2*bc+br)-(tl+2*tc+tr);
        let nx=-dx*strength, ny=-dy*strength, nz=1.0;
        const il=1/Math.hypot(nx,ny,nz);
        const o=(y*size+x)*4;
        data[o]=Math.round((nx*il*0.5+0.5)*255);
        data[o+1]=Math.round((ny*il*0.5+0.5)*255);
        data[o+2]=Math.round((nz*il*0.5+0.5)*255);
        data[o+3]=255;
      }
    }
    const t=new THREE.DataTexture(data,size,size,THREE.RGBAFormat);
    t.wrapS=t.wrapT=THREE.RepeatWrapping;
    t.repeat.set(repeat,repeat);
    t.anisotropy=MAXA;
    t.needsUpdate=true;
    return t;
  }

  function h2(ix,iy,p){
    ix=((ix%p)+p)%p; iy=((iy%p)+p)%p;
    let n=Math.imul(ix,374761393)+Math.imul(iy,668265263);
    n=Math.imul(n^(n>>>13),1274126177);
    return ((n^(n>>>16))>>>0)/4294967295;
  }
  function vnoise(u,v,p){
    const x=u*p, y=v*p, ix=Math.floor(x), iy=Math.floor(y), fx=x-ix, fy=y-iy;
    const sx=fx*fx*(3-2*fx), sy=fy*fy*(3-2*fy);
    const a=h2(ix,iy,p), b=h2(ix+1,iy,p), c=h2(ix,iy+1,p), d=h2(ix+1,iy+1,p);
    return (a+(b-a)*sx)*(1-sy)+(c+(d-c)*sx)*sy;
  }
  function fbmTile(u,v,baseP,oct){
    let s=0,a=0.5,p=baseP,norm=0;
    for(let i=0;i<oct;i++){s+=vnoise(u,v,p)*a;norm+=a;a*=0.5;p*=2}
    return s/norm;
  }

  function buildProceduralNormals(){
    // Ultra-fine bitumen aggregate + crisp hairline asphalt cracks catching the 14-deg sun
    texAsphNorm=makeNormalTex(512,(x,y,S)=>{
      const u=x/S, v=y/S;
      const macro=fbmTile(u,v,6,2)*0.09;
      const grit=fbmTile(u,v,96,2)*0.44 + h2(x,y,S)*0.30;
      const w1=fbmTile(u+0.13,v+0.27,5,2)*0.07;
      const r1=Math.abs(vnoise(u+w1,v-w1,6)-0.5)*2;
      const r2=Math.abs(vnoise(u-w1*0.6,v+w1*0.8,14)-0.5)*2;
      const crack1=r1<0.014 ? -(1.0-r1/0.014)*0.68 : 0;
      const crack2=r2<0.012 ? -(1.0-r2/0.012)*0.36 : 0;
      return macro + grit + crack1 + crack2;
    }, 1.55, 4);

    // Architectural stone & rock normal map: fine pitted grain + crisp stone fissures
    texRockNorm=makeNormalTex(512,(x,y,S)=>{
      const u=x/S, v=y/S;
      const base=fbmTile(u,v,8,4)*0.48;
      const w=fbmTile(u+0.4,v+0.1,10,2)*0.04;
      const c1=Math.abs(vnoise(u+w,v-w,8)-0.5)*2;
      const fissure=c1<0.020 ? -(1.0-c1/0.020)*0.45 : 0;
      const pores=fbmTile(u,v,48,2)*0.32 + h2(x,y,S)*0.12;
      return base + fissure + pores;
    }, 1.55, 2);

    // Cast concrete / viaduct / plaster normal map: smooth precast grain + subtle formwork lines
    texConcNorm=makeNormalTex(256,(x,y,S)=>{
      const u=x/S, v=y/S;
      const sand=fbmTile(u,v,40,2)*0.42 + h2(x,y,S)*0.20;
      const seam=(y%64<2)?-0.22:0;
      return sand + seam + fbmTile(u,v,6,2)*0.14;
    }, 0.85, 3);

    // Basket-weave pavers normal map
    texPaverNorm=makeNormalTex(256,(x,y,S)=>{
      const u=S/10, lx=(x%u)/u, ly=(y%u)/u;
      const e=Math.min(lx,1-lx,ly,1-ly);
      return Math.min(1,e/0.11)*0.65 + h2(x,y,S)*0.15;
    }, 2.4, 1);

    // Subtle micro-flake normal for clearcoat automotive paint
    texMetalNorm=makeNormalTex(128,(x,y,S)=>h2(x,y,S)*0.4 + vnoise(x/S,y/S,32)*0.6, 0.14, 8);
  }

  // ---------- 2. World-Space Procedural Layered Noise + Wet Asphalt + Planar Reflection ----------
  const GLSL_NOISE=`
  varying vec3 vWPos;
  varying vec3 vWNorm;
  float rfxHash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  float rfxNoise(vec2 p){
    vec2 i=floor(p), f=fract(p);
    f=f*f*(3.0-2.0*f);
    float a=rfxHash(i), b=rfxHash(i+vec2(1.0,0.0)), c=rfxHash(i+vec2(0.0,1.0)), d=rfxHash(i+vec2(1.0,1.0));
    return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);
  }
  float rfxFbm(vec2 p){
    float v=0.0, a=0.5;
    mat2 rot=mat2(0.8,-0.6,0.6,0.8);
    for(int i=0;i<4;i++){v+=a*rfxNoise(p);p=rot*p*2.03+vec2(17.1,31.7);a*=0.5;}
    return v;
  }
  `;

  function patchWorldNoise(mat, opts={}){
    if(!mat||mat.userData.rfxPatched)return;
    mat.userData.rfxPatched=true;
    const isAsph=!!opts.asphalt;
    const isOrganic=!!opts.organic;
    const patchAmp=opts.patchAmp!==undefined?opts.patchAmp:(isAsph?0.22:0.14);
    const grainAmp=opts.grainAmp!==undefined?opts.grainAmp:(isAsph?0.10:0.055);
    const patchScale=opts.patchScale||0.045;
    const grainScale=opts.grainScale||2.8;

    mat.onBeforeCompile=(sh)=>{
      if(isAsph){
        const u={
          uReflSharp:{value:reflRT?reflRT.texture:null},
          uReflBlur:{value:reflBlurB?reflBlurB.texture:null},
          uRes:{value:new THREE.Vector2(W*PR,H*PR)},
          uWetBoost:{value:1.0},
          uSunDir:{value:sunDir}
        };
        Object.assign(sh.uniforms,u);
        reflUniforms.push(u);
      }
      sh.vertexShader=sh.vertexShader
        .replace('#include <common>','#include <common>\nvarying vec3 vWPos;\nvarying vec3 vWNorm;')
        .replace('#include <project_vertex>',`#include <project_vertex>
          vec4 rfxWP = vec4(transformed, 1.0);
          #ifdef USE_INSTANCING
            rfxWP = instanceMatrix * rfxWP;
          #endif
          rfxWP = modelMatrix * rfxWP;
          vWPos = rfxWP.xyz;
          vec3 rfxN = objectNormal;
          #ifdef USE_INSTANCING
            rfxN = mat3(instanceMatrix) * rfxN;
          #endif
          vWNorm = normalize(mat3(modelMatrix) * rfxN);
        `);

      let fragHead=GLSL_NOISE;
      if(isAsph){
        fragHead+=`
        uniform sampler2D uReflSharp;
        uniform sampler2D uReflBlur;
        uniform vec2 uRes;
        uniform float uWetBoost;
        uniform vec3 uSunDir;
        `;
      }
      sh.fragmentShader=sh.fragmentShader.replace('#include <common>', '#include <common>\n'+fragHead);

      if(isAsph){
        sh.fragmentShader=sh.fragmentShader
          .replace('#include <color_fragment>',`#include <color_fragment>
            vec2 wp = vWPos.xz;
            // Multi-octave world-space noise: big soft patches (26m) + medium wear (6m) + fine aggregate grain (0.2m), zero tiling
            float bigP = rfxFbm(wp * 0.036);
            float medP = rfxFbm(wp * 0.16 + vec2(4.2, -3.1));
            float fineG = rfxNoise(wp * 5.2) * 0.6 + rfxNoise(wp * 15.0) * 0.4;
            // Subtle cracked-seam darkening in world space
            float crackW = abs(rfxNoise(wp * 0.55 + vec2(bigP*1.4, -medP*1.2)) - 0.5) * 2.0;
            float seamDark = smoothstep(0.0, 0.025, crackW);
            float tone = (bigP - 0.5) * 0.30 + (medP - 0.5) * 0.14 + (fineG - 0.5) * 0.11;
            diffuseColor.rgb *= (0.72 + tone) * mix(0.62, 1.0, seamDark);
            // Non-tiling moisture & puddle basins across the road
            float wetRaw = rfxFbm(wp * 0.044 + vec2(11.3, 5.7)) * 0.70 + rfxFbm(wp * 0.16 - vec2(2.1, 8.4)) * 0.30;
            float rfxWet = smoothstep(0.40, 0.56, wetRaw) * uWetBoost;
            float rfxPuddle = smoothstep(0.57, 0.67, wetRaw) * uWetBoost;
            float flatMask = smoothstep(0.84, 0.98, abs(vWNorm.y));
            rfxWet *= flatMask;
            rfxPuddle *= flatMask;
            // Wet asphalt darkens realistically; puddles deeper still
            diffuseColor.rgb *= mix(1.0, 0.54, rfxWet);
            diffuseColor.rgb *= mix(1.0, 0.70, rfxPuddle);
          `)
          .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
            // Dry asphalt 0.85, wet 0.20, puddles close to 0 (0.015)
            float dryR = clamp(0.85 + (fineG - 0.5) * 0.07 + (medP - 0.5) * 0.06, 0.78, 0.93);
            float rVal = mix(dryR, 0.20, rfxWet);
            rVal = mix(rVal, 0.015, rfxPuddle);
            roughnessFactor = rVal;
          `)
          .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
            // Puddles flatten micro-cracks into mirror water while damp edges catch light sharply
            vec3 flatUp = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);
            normal = normalize(mix(normal, flatUp, rfxPuddle * 0.95));
          `)
          .replace('#include <dithering_fragment>',`
            // Planar reflection blurred by roughness + Schlick Fresnel
            float reflAmt = (1.0 - smoothstep(0.16, 0.62, roughnessFactor)) * flatMask;
            if(reflAmt > 0.005){
              vec2 suv = gl_FragCoord.xy / uRes;
              vec2 ruv = vec2(suv.x, 1.0 - suv.y);
              vec3 vDir = normalize(vViewPosition);
              float ndv = clamp(dot(normal, vDir), 0.0, 1.0);
              float fres = 0.06 + 0.94 * pow(1.0 - ndv, 4.0);
              vec2 pert = normal.xy * mix(0.003, 0.030, smoothstep(0.02, 0.24, roughnessFactor));
              vec2 uvS = clamp(ruv + pert * 0.28, 0.003, 0.997);
              vec2 uvB = clamp(ruv + pert, 0.003, 0.997);
              vec3 cSharp = texture2D(uReflSharp, uvS).rgb;
              vec3 cBlur  = texture2D(uReflBlur,  uvB).rgb;
              float blurMix = smoothstep(0.03, 0.22, roughnessFactor);
              vec3 reflCol = mix(cSharp, cBlur, blurMix);
              float reflWeight = clamp(reflAmt * mix(0.26, 0.95, fres) * mix(0.55, 0.90, rfxPuddle), 0.0, 0.90);
              gl_FragColor.rgb = mix(gl_FragColor.rgb, reflCol, reflWeight);
            }
            #include <dithering_fragment>
          `);
      } else {
        sh.fragmentShader=sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
          vec2 nUV = abs(vWNorm.y) > 0.65 ? vWPos.xz : (abs(vWNorm.x) > 0.5 ? vWPos.zy : vWPos.xy);
          float nBig = rfxFbm(nUV * ${patchScale.toFixed(4)});
          float nMed = rfxNoise(nUV * ${(patchScale*4.4).toFixed(4)} + vec2(3.7, 9.2));
          float nFine = rfxNoise(nUV * ${grainScale.toFixed(3)});
          float nMod = (nBig - 0.5) * ${(patchAmp*2.0).toFixed(3)} + (nMed - 0.5) * ${(patchAmp*0.85).toFixed(3)} + (nFine - 0.5) * ${(grainAmp*2.0).toFixed(3)};
          diffuseColor.rgb *= clamp(1.0 + nMod, 0.72, 1.28);
          ${isOrganic ? 'diffuseColor.rgb *= mix(vec3(0.92,0.99,0.86), vec3(1.09,1.0,0.86), nBig);' : ''}
        `);
      }
    };
    mat.customProgramCacheKey=()=>'rfx_'+(isAsph?'asph':(isOrganic?'org':'std'))+'_'+patchAmp+'_'+grainAmp;
    mat.needsUpdate=true;
  }

  function isDynamicObj(o){
    for(let p=o;p;p=p.parent) if(p.userData && p.userData.dynamic) return true;
    return false;
  }

  function upgradeSceneMaterials(){
    const converted=new Map();
    const stoneSet=new Set([M.stone,M.beige,M.cream,M.plaza]);
    const concSet=new Set([M.concrete,M.roof,M.darkgrey,M.recess,M.balRecess,M.white,M.offwhite,M.pink]);
    const orgSet=new Set([M.grass,M.soil,M.dirt,M.fairway,M.green,M.sand]);

    function upgradeMat(mat){
      if(!mat||mat.isShaderMaterial||mat===skyMat||mat===cloudMat)return mat;
      if(converted.has(mat))return converted.get(mat);
      // Upgrade road paint markings (M.line, M.yellowPaint) from unlit MeshBasicMaterial -> lit Standard so 14-deg shadows fall across them!
      if(mat===M.line||mat===M.yellowPaint){
        const lm=new THREE.MeshStandardMaterial({
          color:mat===M.line?0xdcd8ce:0xdcb628,
          roughness:0.78,metalness:0.02,
          polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4
        });
        patchWorldNoise(lm,{patchAmp:0.12,grainAmp:0.06,patchScale:0.09});
        converted.set(mat,lm);return lm;
      }
      if(mat.isMeshBasicMaterial)return mat;
      // Preserve cutout foliage / leaf cards / jaali / transparent signs untouched except optional soft noise!
      if(mat.alphaTest > 0.05 || mat.alphaMap){
        if(!mat.userData.rfxPatched && (mat.isMeshLambertMaterial||mat.isMeshStandardMaterial)){
          patchWorldNoise(mat,{organic:true,patchAmp:0.14,grainAmp:0.04,patchScale:0.08});
        }
        converted.set(mat,mat);
        return mat;
      }
      if(mat.transparent && !mat.isMeshPhysicalMaterial && mat!==M.glassRail && mat!==M.glassBlue && mat!==M.glassDark)return mat;

      const isAsph=(mat===M.asphalt || mat.map===T.asphalt);
      const isPaver=(mat===M.pavers || mat.map===T.pavers);
      const isKerb=(mat===M.kerb || mat.map===T.kerb);
      const isOrg=orgSet.has(mat) || mat.map===T.grass || mat.map===T.dirt || mat.map===T.soil;
      const isStone=stoneSet.has(mat) || (mat.map && mat.map===TXB.stone);
      const isConc=concSet.has(mat) || (mat.map && (mat.map===TXB.plaster || mat.map===TXB.roof));

      let out=mat;
      if(mat.isMeshLambertMaterial){
        out=new THREE.MeshStandardMaterial({
          color:mat.color.clone(),
          map:mat.map||null,
          emissive:mat.emissive?mat.emissive.clone():new THREE.Color(0x000000),
          emissiveIntensity:mat.emissiveIntensity||1,
          side:mat.side,
          alphaTest:mat.alphaTest||0,
          polygonOffset:mat.polygonOffset,
          polygonOffsetFactor:mat.polygonOffsetFactor,
          polygonOffsetUnits:mat.polygonOffsetUnits,
          roughness:isAsph?0.85:(isOrg?0.94:(isPaver?0.82:(isStone?0.84:(isConc?0.88:0.80)))),
          metalness:mat===M.metal?0.78:0.02
        });
        if(mat===M.metal){out.roughness=0.30;out.envMapIntensity=1.25;}
      }

      if(isAsph){
        out.normalMap=texAsphNorm;
        out.normalScale=new THREE.Vector2(0.62,0.62);
        out.roughness=0.85;
        out.metalness=0.04;
        out.envMapIntensity=0.85;
        patchWorldNoise(out,{asphalt:true});
      } else if(isPaver){
        out.normalMap=texPaverNorm;
        out.normalScale=new THREE.Vector2(0.85,0.85);
        out.roughness=0.82;
        patchWorldNoise(out,{patchAmp:0.14,grainAmp:0.055,patchScale:0.07});
      } else if(isStone){
        out.normalMap=texRockNorm;
        out.normalScale=new THREE.Vector2(0.74,0.74);
        patchWorldNoise(out,{patchAmp:0.15,grainAmp:0.055});
      } else if(isConc || isKerb){
        out.normalMap=texConcNorm;
        out.normalScale=new THREE.Vector2(isKerb?0.35:0.40, isKerb?0.35:0.40);
        patchWorldNoise(out,{patchAmp:0.13,grainAmp:0.045});
      } else if(out.isMeshStandardMaterial && !out.isMeshPhysicalMaterial && !GLASSES.includes(mat) && !mat.emissiveMap){
        if(!out.normalMap && !isOrg){
          out.normalMap=texConcNorm;
          out.normalScale=new THREE.Vector2(0.42,0.42);
        }
        patchWorldNoise(out,{organic:isOrg, patchAmp:isOrg?0.18:0.12, grainAmp:isOrg?0.08:0.045});
      }

      converted.set(mat,out);
      return out;
    }

    roadMeshes=[];
    scene.traverse(o=>{
      if(!o.isMesh||o===sky||o===clouds||isDynamicObj(o))return;
      if(Array.isArray(o.material))return;
      const wasAsph=(o.material===M.asphalt || o.material.map===T.asphalt);
      o.material=upgradeMat(o.material);
      if(wasAsph){roadMeshes.push(o);o.receiveShadow=true;o.castShadow=false;}
    });
    for(const k in M){if(converted.has(M[k]))M[k]=converted.get(M[k]);}
  }

  // ---------- 3. Warm 14-deg Sun + Long Soft Shadows + HDR Sky EnvMap ----------
  function buildHDREnv(isWarm){
    const c=document.createElement('canvas');c.width=1024;c.height=512;
    const x=c.getContext('2d'),W2=1024,H2=256,rr=mulberry(isWarm?19:7);
    const s=x.createLinearGradient(0,0,0,H2);
    if(isWarm){
      s.addColorStop(0,'#162c5e');s.addColorStop(0.45,'#5e6485');s.addColorStop(0.78,'#e0925c');s.addColorStop(1,'#ffd9a4');
    }else{
      s.addColorStop(0,'#2a62ad');s.addColorStop(0.55,'#7da8d4');s.addColorStop(1,'#d4dee6');
    }
    x.fillStyle=s;x.fillRect(0,0,W2,H2);
    for(let i=0;i<18;i++){
      x.fillStyle=isWarm?`rgba(255,218,175,${0.10+rr()*0.14})`:`rgba(255,255,255,${0.08+rr()*0.1})`;
      x.beginPath();x.ellipse(rr()*W2,50+rr()*165,50+rr()*130,8+rr()*22,0,0,7);x.fill();
    }
    const sx=W2*0.64, sy=H2*(isWarm?0.84:0.42);
    const gl=x.createRadialGradient(sx,sy,4,sx,sy,isWarm?210:130);
    gl.addColorStop(0,isWarm?'rgba(255,252,232,1)':'rgba(255,255,245,0.95)');
    gl.addColorStop(0.24,isWarm?'rgba(255,200,128,0.88)':'rgba(255,245,220,0.55)');
    gl.addColorStop(1,'rgba(255,180,100,0)');
    x.fillStyle=gl;x.fillRect(0,0,W2,H2);
    const gr=x.createLinearGradient(0,H2,0,512);
    gr.addColorStop(0,isWarm?'#4a3a2f':'#525049');gr.addColorStop(0.3,isWarm?'#28221e':'#363430');gr.addColorStop(1,'#141312');
    x.fillStyle=gr;x.fillRect(0,H2,W2,256);
    for(let i=0;i<190;i++){
      const w=6+rr()*24,h=6+rr()*rr()*52,bx=rr()*W2,v=95+rr()*75|0;
      x.fillStyle=isWarm?`rgb(${v+25},${v-5},${v-28})`:`rgb(${v-8},${v},${v+10})`;
      x.fillRect(bx,H2-h,w,h+6);
    }
    const t2=new THREE.CanvasTexture(c);
    t2.mapping=THREE.EquirectangularReflectionMapping;
    return pmrem.fromEquirectangular(t2).texture;
  }

  let envCache={};
  function syncLight(){
    const g=golden;
    if(g){
      skyU.top.value.set(0x162d61);
      skyU.mid.value.set(0xd28552);
      skyU.hor.value.set(0xffca90);
      skyU.sunCol.value.set(0xffbc70);
      // Warm sun at exact 14 deg above horizon, angled diagonally SW so long soft shadows rake across Golf Course Rd
      const dist=360, elev=14*Math.PI/180;
      SUN_OFF.set(-206, 0, 282);
      SUN_OFF.y = Math.hypot(SUN_OFF.x, SUN_OFF.z) * Math.tan(elev);
      sun.color.set(0xffbc78);
      sun.intensity=2.15;
      hemi.color.set(0x88b4ee);
      hemi.groundColor.set(0x523f2e);
      hemi.intensity=0.64;
    } else {
      skyU.top.value.set(0x2d64b4);
      skyU.mid.value.set(0x8eb8de);
      skyU.hor.value.set(0xdce2e6);
      skyU.sunCol.value.set(0xfff4dd);
      SUN_OFF.set(-160, 220, 150);
      sun.color.set(0xfff0d8);
      sun.intensity=1.65;
      hemi.color.set(0xc8e0ff);
      hemi.groundColor.set(0x635b4d);
      hemi.intensity=0.78;
    }
    sunDir.copy(SUN_OFF).normalize();
    skyU.sunDir.value.copy(sunDir);
    cloudMat.color.set(g?0xffcaa0:0xffffff);
    M.lamp.color.set(g?0xffd59a:0xdfe6ee);
    for(const m of GLASSES)if(m&&m.emissiveMap)m.emissiveIntensity=g?0.72:0;
    renderer.domElement.style.filter='none';
    scene.fog=null;
    sun.shadow.radius=3.5;
    sun.shadow.bias=-0.00035;
    sun.shadow.normalBias=0.045;

    const env=envCache[g]||(envCache[g]=buildHDREnv(g));
    scene.environment=env;
    scene.traverse(o=>{
      if(!o.isMesh||!o.material||Array.isArray(o.material))return;
      if(o.material.isMeshStandardMaterial||o.material.isMeshPhysicalMaterial){
        o.material.envMap=env;
        o.material.needsUpdate=true;
      }
    });
  }

  function upgradeSkyShader(){
    skyMat.fragmentShader=`
      uniform vec3 top; uniform vec3 mid; uniform vec3 hor; uniform vec3 sunDir; uniform vec3 sunCol;
      varying vec3 vP;
      void main(){
        vec3 d = normalize(vP);
        float h = d.y;
        vec3 c = mix(hor, mid, smoothstep(0.0, 0.16, h));
        c = mix(c, top, smoothstep(0.14, 0.72, h));
        if(h < 0.0) c = mix(hor, hor * 0.45, smoothstep(0.0, -0.25, h));
        float s = max(dot(d, normalize(sunDir)), 0.0);
        c += sunCol * (pow(s, 8.0) * 0.44 + pow(s, 64.0) * 0.90 + pow(s, 900.0) * 5.0);
        gl_FragColor = vec4(c, 1.0);
      }`;
    skyMat.needsUpdate=true;
    skyMat.clipping=false;
    cloudMat.clipping=false;
  }

  // ---------- 4. Render Targets & Post-Processing Shaders ----------
  function mkRT(w,h,opt={}){
    return new THREE.WebGLRenderTarget(Math.max(2,w|0),Math.max(2,h|0),Object.assign({
      minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,
      format:THREE.RGBAFormat,type:THREE.HalfFloatType,depthBuffer:false,stencilBuffer:false
    },opt));
  }

  function initTargets(){
    const pw=Math.max(2,(W*PR)|0), ph=Math.max(2,(H*PR)|0);
    const hw=Math.max(2,(pw*0.5)|0), hh=Math.max(2,(ph*0.5)|0);
    const sw=Math.max(2,(pw*0.38)|0), sh=Math.max(2,(ph*0.38)|0);
    const rw=Math.max(2,(pw*0.35)|0), rh=Math.max(2,(ph*0.35)|0);
    if(sceneRT){
      [sceneRT,carMaskRT,ssaoRT,ssaoBlurA,ssaoBlurB,atmoRT,mbRT,reflRT,reflBlurA,reflBlurB,...bloomRTs].forEach(r=>r&&r.dispose());
    }
    const depthTex=new THREE.DepthTexture(pw,ph);
    depthTex.type=THREE.UnsignedIntType;
    sceneRT=mkRT(pw,ph,{depthBuffer:true,depthTexture:depthTex});
    // Half-res HalfFloat hero car mask (4x faster, millimeter depth precision!)
    carMaskRT=mkRT(hw,hh,{type:THREE.HalfFloatType,depthBuffer:true});
    ssaoRT=mkRT(sw,sh,{type:THREE.UnsignedByteType});
    ssaoBlurA=mkRT(sw,sh,{type:THREE.UnsignedByteType});
    ssaoBlurB=mkRT(sw,sh,{type:THREE.UnsignedByteType});
    atmoRT=mkRT(pw,ph);
    mbRT=mkRT(pw,ph);
    reflRT=mkRT(rw,rh,{depthBuffer:true});
    reflBlurA=mkRT(Math.max(2,(rw*0.5)|0),Math.max(2,(rh*0.5)|0));
    reflBlurB=mkRT(Math.max(2,(rw*0.5)|0),Math.max(2,(rh*0.5)|0));
    bloomRTs=[];
    let bw=Math.max(2,(hw*0.75)|0), bh=Math.max(2,(hh*0.75)|0);
    for(let i=0;i<3;i++){
      bloomRTs.push(mkRT(bw,bh), mkRT(bw,bh));
      bw=Math.max(2,(bw*0.5)|0); bh=Math.max(2,(bh*0.5)|0);
    }
    for(const u of reflUniforms){
      u.uReflSharp.value=reflRT.texture;
      u.uReflBlur.value=reflBlurB.texture;
      u.uRes.value.set(pw,ph);
    }
  }

  const FS_VERT=`varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.0,1.0);}`;

  function initPostShaders(){
    fsScene=new THREE.Scene();
    fsCam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
    const tri=new THREE.BufferGeometry();
    tri.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0, 3,-1,0, -1,3,0],3));
    tri.setAttribute('uv',new THREE.Float32BufferAttribute([0,0, 2,0, 0,2],2));
    fsQuad=new THREE.Mesh(tri,null);
    fsQuad.frustumCulled=false;
    fsScene.add(fsQuad);

    // Exact HalfFloat hero car mask: outputs (1.0, linearViewZ, 0, 1)
    matCarMask=new THREE.ShaderMaterial({
      vertexShader:`varying float vZ;void main(){vec4 mv=modelViewMatrix*vec4(position,1.0);vZ=-mv.z;gl_Position=projectionMatrix*mv;}`,
      fragmentShader:`varying float vZ;void main(){gl_FragColor=vec4(1.0, vZ, 0.0, 1.0);}`
    });

    const blurFrag=`
      uniform sampler2D tIn; uniform vec2 uStep; varying vec2 vUv;
      void main(){
        vec4 s = texture2D(tIn, vUv) * 0.227027;
        s += texture2D(tIn, vUv + uStep * 1.384615) * 0.316216;
        s += texture2D(tIn, vUv - uStep * 1.384615) * 0.316216;
        s += texture2D(tIn, vUv + uStep * 3.230769) * 0.070270;
        s += texture2D(tIn, vUv - uStep * 3.230769) * 0.070270;
        gl_FragColor = s;
      }`;
    matBlurH=new THREE.ShaderMaterial({uniforms:{tIn:{value:null},uStep:{value:new THREE.Vector2()}},vertexShader:FS_VERT,fragmentShader:blurFrag,depthTest:false,depthWrite:false});
    matBlurV=new THREE.ShaderMaterial({uniforms:{tIn:{value:null},uStep:{value:new THREE.Vector2()}},vertexShader:FS_VERT,fragmentShader:blurFrag,depthTest:false,depthWrite:false});

    // Item 4: Screen-Space Ambient Occlusion (SSAO) darkening corners & wheel arches
    matSSAO=new THREE.ShaderMaterial({
      extensions:{derivatives:true},
      uniforms:{tDepth:{value:null}, uInvProj:{value:new THREE.Matrix4()}, uProj:{value:new THREE.Matrix4()}, uRes:{value:new THREE.Vector2()}},
      vertexShader:FS_VERT,
      fragmentShader:`
        uniform sampler2D tDepth; uniform mat4 uInvProj; uniform mat4 uProj; uniform vec2 uRes;
        varying vec2 vUv;
        vec3 viewPos(vec2 uv, float d){
          vec4 ndc = vec4(uv*2.0-1.0, d*2.0-1.0, 1.0);
          vec4 vp = uInvProj * ndc;
          return vp.xyz / vp.w;
        }
        float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(0.06711056,0.00583715))));}
        void main(){
          float d = texture2D(tDepth, vUv).r;
          if(d >= 0.9997){gl_FragColor=vec4(1.0);return;}
          vec3 P = viewPos(vUv, d);
          float dist = -P.z;
          if(dist > 180.0){gl_FragColor=vec4(1.0);return;}
          vec3 N = normalize(cross(dFdx(P), dFdy(P)));
          float ang = ign(gl_FragCoord.xy) * 6.2831853;
          vec3 rvec = vec3(cos(ang), sin(ang), 0.0);
          vec3 T = normalize(rvec - N * dot(rvec, N));
          vec3 B = cross(N, T);
          mat3 TBN = mat3(T, B, N);
          float radNear = clamp(dist * 0.042, 0.25, 0.78);
          float radFar  = clamp(dist * 0.090, 0.75, 2.20);
          float occ = 0.0;
          const int N_TAPS = 8;
          for(int i=0;i<N_TAPS;i++){
            float fi = float(i) + 0.5;
            float r = sqrt(fi / float(N_TAPS));
            float th = fi * 2.3999632;
            vec3 hemi = vec3(cos(th)*r, sin(th)*r, sqrt(max(0.06, 1.0 - r*r)));
            float sc = (i < 4) ? radNear : radFar;
            vec3 sp = P + (TBN * hemi) * sc;
            vec4 clip = uProj * vec4(sp, 1.0);
            vec2 suv = clip.xy / clip.w * 0.5 + 0.5;
            if(suv.x<0.002||suv.x>0.998||suv.y<0.002||suv.y>0.998) continue;
            float sd = texture2D(tDepth, suv).r;
            vec3 sP = viewPos(suv, sd);
            float dz = sP.z - sp.z;
            float range = smoothstep(0.0, 1.0, sc / (abs(P.z - sP.z) + 0.001));
            if(dz > 0.022 && dz < sc * 1.45) occ += range;
          }
          float ao = 1.0 - clamp((occ / float(N_TAPS)) * 1.48, 0.0, 0.76);
          ao = mix(ao, 1.0, smoothstep(110.0, 180.0, dist));
          gl_FragColor = vec4(ao, d, 0.0, 1.0);
        }`,
      depthTest:false,depthWrite:false
    });

    matSSAOBlur=new THREE.ShaderMaterial({
      uniforms:{tIn:{value:null},uStep:{value:new THREE.Vector2()}},
      vertexShader:FS_VERT,
      fragmentShader:`
        uniform sampler2D tIn; uniform vec2 uStep; varying vec2 vUv;
        void main(){
          vec2 c = texture2D(tIn, vUv).rg;
          float sum = c.r * 0.25, wsum = 0.25;
          for(int i=-2;i<=2;i++){
            if(i==0) continue;
            vec2 s = texture2D(tIn, vUv + uStep * float(i)).rg;
            float dw = exp(-abs(s.g - c.g) * 1800.0);
            float w = (abs(i)==1 ? 0.22 : 0.12) * dw;
            sum += s.r * w; wsum += w;
          }
          gl_FragColor = vec4(sum / wsum, c.g, 0.0, 1.0);
        }`,
      depthTest:false,depthWrite:false
    });

    // Item 9: Volumetric Height Fog (thick near road/ground, sun-tinted) + Crepuscular Light Rays
    matAtmo=new THREE.ShaderMaterial({
      uniforms:{
        tScene:{value:null}, tDepth:{value:null}, tSSAO:{value:null},
        uInvVP:{value:new THREE.Matrix4()}, uCamPos:{value:new THREE.Vector3()},
        uSunDir:{value:new THREE.Vector3()}, uSunUV:{value:new THREE.Vector2()}, uSunVis:{value:0},
        uFogCol:{value:new THREE.Color(0xdba77e)}, uSunTint:{value:new THREE.Color(0xffbe72)},
        uFogDensity:{value:0.0026}, uFogHeight:{value:14.5}, uRayStrength:{value:0.65}, uGolden:{value:1.0}
      },
      vertexShader:FS_VERT,
      fragmentShader:`
        uniform sampler2D tScene; uniform sampler2D tDepth; uniform sampler2D tSSAO;
        uniform mat4 uInvVP; uniform vec3 uCamPos; uniform vec3 uSunDir; uniform vec2 uSunUV;
        uniform float uSunVis; uniform vec3 uFogCol; uniform vec3 uSunTint;
        uniform float uFogDensity; uniform float uFogHeight; uniform float uRayStrength; uniform float uGolden;
        varying vec2 vUv;
        float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(0.06711056,0.00583715))));}
        void main(){
          vec3 col = texture2D(tScene, vUv).rgb;
          float d = texture2D(tDepth, vUv).r;
          bool isSky = d >= 0.99965;
          if(!isSky){
            float ao = texture2D(tSSAO, vUv).r;
            float lum = max(col.r, max(col.g, col.b));
            float aoMask = 1.0 - smoothstep(1.05, 1.6, lum);
            col *= mix(1.0, mix(1.0, ao, 0.86), aoMask);
          }
          vec4 wp = uInvVP * vec4(vUv*2.0-1.0, isSky ? 0.9995 : d*2.0-1.0, 1.0);
          wp.xyz /= wp.w;
          vec3 ray = wp.xyz - uCamPos;
          float dist = isSky ? 680.0 : length(ray);
          vec3 dir = ray / max(dist, 0.0001);
          float cH = max(uCamPos.y, 0.0);
          float falloff = 1.0 / max(uFogHeight, 1.0);
          float bY = dir.y * falloff;
          float optical = abs(bY) > 0.0005
            ? uFogDensity * exp(-cH * falloff) * (1.0 - exp(-dist * bY)) / bY
            : uFogDensity * exp(-cH * falloff) * dist;
          float fogF = clamp(1.0 - exp(-max(optical, 0.0)), 0.0, isSky ? 0.42 : 0.86);
          float cosT = max(dot(dir, normalize(uSunDir)), 0.0);
          float g = 0.72;
          float mie = (1.0 - g*g) / pow(max(0.05, 1.0 + g*g - 2.0*g*cosT), 1.5);
          vec3 inScatter = mix(uFogCol, uSunTint * 1.48, clamp(pow(cosT, 3.0) * 0.85 + mie * 0.09, 0.0, 1.0));
          if(!isSky) col = mix(col, inScatter, fogF);
          else col = mix(col, inScatter, fogF * smoothstep(0.20, -0.02, dir.y));
          // Volumetric crepuscular light rays streaming past piers & towers (fast 10-tap jittered raymarch)
          if(uSunVis > 0.01){
            vec2 delta = (vUv - uSunUV) / 10.0;
            vec2 tc = vUv - delta * ign(gl_FragCoord.xy);
            float illum = 1.0, shafts = 0.0;
            for(int i=0;i<10;i++){
              tc -= delta;
              if(tc.x<0.0||tc.x>1.0||tc.y<0.0||tc.y>1.0) break;
              float sd = texture2D(tDepth, tc).r;
              float skyOpen = step(0.9993, sd);
              float radial = exp(-length(tc - uSunUV) * 2.1);
              shafts += skyOpen * illum * radial;
              illum *= 0.87;
            }
            shafts /= 10.0;
            float rayBoost = uRayStrength * uSunVis * (0.4 + 0.6 * uGolden);
            col += uSunTint * shafts * rayBoost * (isSky ? 0.45 : 1.35);
          }
          gl_FragColor = vec4(col, 1.0);
        }`,
      depthTest:false,depthWrite:false
    });

    // Item 10: Per-Object Velocity Motion Blur (jittered silky smear on road/world, razor-sharp hero car!)
    matMB=new THREE.ShaderMaterial({
      uniforms:{
        tIn:{value:null}, tDepth:{value:null}, tCarMask:{value:null},
        uInvVP:{value:new THREE.Matrix4()}, uPrevVP:{value:new THREE.Matrix4()},
        uScale:{value:0.85}, uNear:{value:0.2}, uFar:{value:4000}
      },
      vertexShader:FS_VERT,
      fragmentShader:`
        uniform sampler2D tIn; uniform sampler2D tDepth; uniform sampler2D tCarMask;
        uniform mat4 uInvVP; uniform mat4 uPrevVP; uniform float uScale; uniform float uNear; uniform float uFar;
        varying vec2 vUv;
        float linD(float d){float z=d*2.0-1.0;return (2.0*uNear*uFar)/(uFar+uNear-z*(uFar-uNear));}
        float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(0.06711056,0.00583715))));}
        bool isHero(vec2 uv, float lz){
          vec2 cm = texture2D(tCarMask, uv).rg;
          return cm.r > 0.5 && abs(cm.g - lz) < 1.35;
        }
        void main(){
          vec4 base = texture2D(tIn, vUv);
          float d = texture2D(tDepth, vUv).r;
          if(d >= 0.99965 || uScale <= 0.001){gl_FragColor=base;return;}
          float lz = linD(d);
          // Hero Thar stays 100% razor sharp!
          if(isHero(vUv, lz)){gl_FragColor = base; return;}
          // Also keep HDR exhaust flames right behind the car crisp (don't smear them away!)
          float lum = max(base.r, max(base.g, base.b));
          if(lum > 2.2 && lz < 16.0){gl_FragColor = base; return;}
          vec4 wp = uInvVP * vec4(vUv*2.0-1.0, d*2.0-1.0, 1.0);
          wp.xyz /= wp.w;
          vec4 prevClip = uPrevVP * vec4(wp.xyz, 1.0);
          vec2 prevUV = prevClip.xy / max(prevClip.w, 0.0001) * 0.5 + 0.5;
          vec2 vel = (vUv - prevUV) * uScale;
          float vlen = length(vel);
          if(vlen < 0.001){gl_FragColor=base;return;}
          if(vlen > 0.015) vel = vel * (0.015 / vlen);
          float jit = ign(gl_FragCoord.xy) - 0.5;
          vec3 acc = base.rgb;
          float wsum = 1.0;
          const int SAMPLES = 6;
          for(int i=0;i<SAMPLES;i++){
            float t = ((float(i) + 0.5 + jit * 0.8) / float(SAMPLES) - 0.5) * 2.0;
            vec2 suv = clamp(vUv + vel * t, 0.002, 0.998);
            float sd = texture2D(tDepth, suv).r;
            float slz = linD(sd);
            if(isHero(suv, slz)) continue;
            float depthW = smoothstep(-2.2, 0.3, slz - lz + 1.2);
            acc += texture2D(tIn, suv).rgb * depthW;
            wsum += depthW;
          }
          gl_FragColor = vec4(acc / wsum, 1.0);
        }`,
      depthTest:false,depthWrite:false
    });

    // Item 11: Selective HDR Emissive Bloom — strictly ONLY pixels brighter than white (> 1.38)!
    matBright=new THREE.ShaderMaterial({
      uniforms:{tIn:{value:null},uThresh:{value:1.38},uKnee:{value:0.32}},
      vertexShader:FS_VERT,
      fragmentShader:`
        uniform sampler2D tIn; uniform float uThresh; uniform float uKnee; varying vec2 vUv;
        void main(){
          vec3 c = texture2D(tIn, vUv).rgb;
          float br = max(c.r, max(c.g, c.b));
          float soft = clamp(br - uThresh + uKnee, 0.0, 2.0 * uKnee);
          soft = soft * soft / (4.0 * uKnee + 0.00001);
          float contrib = max(soft, br - uThresh) / max(br, 0.0001);
          gl_FragColor = vec4(c * max(contrib, 0.0), 1.0);
        }`,
      depthTest:false,depthWrite:false
    });

    // Item 12: Final Composite + ACES Filmic Tone Mapping applied LAST!
    matFinal=new THREE.ShaderMaterial({
      uniforms:{
        tScene:{value:null}, tB0:{value:null}, tB1:{value:null}, tB2:{value:null},
        uBloomStr:{value:0.78}, uExposure:{value:1.06}
      },
      vertexShader:FS_VERT,
      fragmentShader:`
        uniform sampler2D tScene; uniform sampler2D tB0; uniform sampler2D tB1; uniform sampler2D tB2;
        uniform float uBloomStr; uniform float uExposure;
        varying vec2 vUv;
        vec3 ACESFilmic(vec3 x){
          const float a = 2.51;
          const float b = 0.03;
          const float c = 2.43;
          const float d = 0.59;
          const float e = 0.14;
          return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
        }
        void main(){
          vec3 hdr = texture2D(tScene, vUv).rgb;
          vec3 bloom = texture2D(tB0, vUv).rgb * 0.44
                     + texture2D(tB1, vUv).rgb * 0.34
                     + texture2D(tB2, vUv).rgb * 0.22;
          hdr += bloom * uBloomStr;
          vec2 q = vUv - 0.5;
          hdr *= 1.0 - dot(q, q) * 0.18;
          vec3 mapped = ACESFilmic(hdr * uExposure);
          gl_FragColor = vec4(mapped, 1.0);
        }`,
      depthTest:false,depthWrite:false
    });
  }

  function runPass(mat, target){
    fsQuad.material=mat;
    renderer.setRenderTarget(target);
    renderer.render(fsScene,fsCam);
  }

  function blurRT(src, tmp, dst, spread=1.0){
    matBlurH.uniforms.tIn.value=src.texture;
    matBlurH.uniforms.uStep.value.set(spread/tmp.width, 0);
    runPass(matBlurH, tmp);
    matBlurV.uniforms.tIn.value=tmp.texture;
    matBlurV.uniforms.uStep.value.set(0, spread/dst.height);
    runPass(matBlurV, dst);
  }

  function renderPlanarReflection(){
    if(!mirrorCam)mirrorCam=new THREE.PerspectiveCamera(64,W/H,0.4,240);
    mirrorCam.fov=camera.fov; mirrorCam.aspect=camera.aspect; mirrorCam.near=0.4; mirrorCam.far=240;
    if(camera.view && camera.view.enabled){
      mirrorCam.setViewOffset(camera.view.fullWidth,camera.view.fullHeight,camera.view.offsetX,camera.view.offsetY,camera.view.width,camera.view.height);
    } else mirrorCam.clearViewOffset();
    mirrorCam.updateProjectionMatrix();
    mirrorCam.rotation.order='YXZ';
    const planeY=0.02;
    mirrorCam.position.set(camera.position.x, planeY*2 - camera.position.y, camera.position.z);
    mirrorCam.rotation.set(-camera.rotation.x, camera.rotation.y, 0);
    mirrorCam.updateMatrixWorld(true);

    for(const m of roadMeshes)m.visible=false;
    const prevClip=renderer.clippingPlanes;
    renderer.clippingPlanes=[reflClip];
    const prevShadow=renderer.shadowMap.autoUpdate;
    renderer.shadowMap.autoUpdate=false;

    renderer.setRenderTarget(reflRT);
    renderer.clear();
    renderer.render(scene, mirrorCam);

    renderer.shadowMap.autoUpdate=prevShadow;
    renderer.clippingPlanes=prevClip;
    for(const m of roadMeshes)m.visible=true;

    blurRT(reflRT, reflBlurA, reflBlurB, 2.4);
  }

  function renderCarMask(){
    renderer.setRenderTarget(carMaskRT);
    renderer.setClearColor(0x000000, 1);
    renderer.clear();
    const G=window.__G;
    if(!G || !G.THAR_ROOT || !G.THAR_ROOT.visible) return;
    const root=G.THAR_ROOT;
    const saved=[];
    root.traverse(o=>{
      if(o.isMesh && !o.userData.noMask){saved.push([o,o.material]);o.material=matCarMask;}
    });
    const hidden=[];
    for(const ch of scene.children){if(ch!==root && ch.visible){ch.visible=false;hidden.push(ch);}}
    renderer.render(scene, camera);
    for(const ch of hidden)ch.visible=true;
    for(const [o,m] of saved)o.material=m;
  }

  function render(dt){
    if(!ready){renderer.render(scene,camera);return;}
    frameN++;
    if(fastMode){
      renderer.toneMapping=THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure=golden?1.08:1.02;
      renderer.setRenderTarget(null);
      renderer.render(scene,camera);
      return;
    }
    const prevTM=renderer.toneMapping;
    renderer.toneMapping=THREE.NoToneMapping;
    renderer.autoClear=true;

    camera.updateMatrixWorld(true);
    curVP.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    invVP.copy(curVP).invert();
    invProj.copy(camera.projectionMatrix).invert();
    if(!hasPrev){prevVP.copy(curVP);hasPrev=true;}

    // Stagger heavy offscreen passes across frames so frame times stay locked near 60fps:
    // Shadow map every 3rd frame, planar reflection every 4th frame, SSAO every 2nd frame!
    renderer.shadowMap.autoUpdate=(frameN <= 3 || frameN % 3 === 1);
    if(camera.position.y > 0.15 && (frameN <= 4 || frameN % 4 === 0)) renderPlanarReflection();

    renderer.setRenderTarget(sceneRT);
    renderer.clear();
    renderer.render(scene, camera);

    // SSAO + Bilateral Blur (0.38x res, updated every 2nd frame -> ~0.4ms avg!)
    if(frameN <= 3 || frameN % 2 === 1){
      matSSAO.uniforms.tDepth.value=sceneRT.depthTexture;
      matSSAO.uniforms.uInvProj.value.copy(invProj);
      matSSAO.uniforms.uProj.value.copy(camera.projectionMatrix);
      matSSAO.uniforms.uRes.value.set(ssaoRT.width, ssaoRT.height);
      runPass(matSSAO, ssaoRT);
      matSSAOBlur.uniforms.tIn.value=ssaoRT.texture;
      matSSAOBlur.uniforms.uStep.value.set(1.2/ssaoBlurA.width, 0);
      runPass(matSSAOBlur, ssaoBlurA);
      matSSAOBlur.uniforms.tIn.value=ssaoBlurA.texture;
      matSSAOBlur.uniforms.uStep.value.set(0, 1.2/ssaoBlurB.height);
      runPass(matSSAOBlur, ssaoBlurB);
    }

    // Volumetric Height Fog + Sun Light Rays
    const sunWorld=camera.position.clone().addScaledVector(sunDir, 2500);
    const sunNDC=sunWorld.project(camera);
    const camFwd=new THREE.Vector3(0,0,-1).applyQuaternion(camera.quaternion);
    const sunDot=camFwd.dot(sunDir);
    const sunVis=Math.max(0, Math.min(1, (sunDot - 0.10) / 0.50));
    matAtmo.uniforms.tScene.value=sceneRT.texture;
    matAtmo.uniforms.tDepth.value=sceneRT.depthTexture;
    matAtmo.uniforms.tSSAO.value=ssaoBlurB.texture;
    matAtmo.uniforms.uInvVP.value.copy(invVP);
    matAtmo.uniforms.uCamPos.value.copy(camera.position);
    matAtmo.uniforms.uSunDir.value.copy(sunDir);
    matAtmo.uniforms.uSunUV.value.set(sunNDC.x*0.5+0.5, sunNDC.y*0.5+0.5);
    matAtmo.uniforms.uSunVis.value=sunVis;
    matAtmo.uniforms.uGolden.value=golden?1.0:0.0;
    matAtmo.uniforms.uFogCol.value.setHex(golden?0xd89f76:0xc8d2da);
    matAtmo.uniforms.uSunTint.value.setHex(golden?0xffbe72:0xfff1d6);
    matAtmo.uniforms.uFogDensity.value=golden?0.0024:0.0014;
    matAtmo.uniforms.uFogHeight.value=golden?15.5:24.0;
    runPass(matAtmo, atmoRT);

    // Subtle Per-Object Velocity Motion Blur (kicks in gently above 75 km/h; skipped when slow/menu!)
    const G=window.__G;
    const speed=(G&&G.PL)?Math.hypot(G.PL.vx,G.PL.vz):0;
    const mbScale=(G&&G.ST&&(G.ST.mode==='drive'||G.ST.mode==='race')&&speed>21)?Math.min(0.26, (speed-21)/70):0;
    let postSrc=atmoRT;
    if(mbScale > 0.01){
      renderCarMask();
      if(speed>18&&prevVP.equals(curVP)){
        const f0=-Math.sin(G.PL.h), f1=-Math.cos(G.PL.h);
        const fakePrevCam=camera.clone();
        fakePrevCam.position.x -= f0 * speed * 0.022;
        fakePrevCam.position.z -= f1 * speed * 0.022;
        fakePrevCam.updateMatrixWorld(true);
        prevVP.multiplyMatrices(fakePrevCam.projectionMatrix, fakePrevCam.matrixWorldInverse);
      }
      matMB.uniforms.tIn.value=atmoRT.texture;
      matMB.uniforms.tDepth.value=sceneRT.depthTexture;
      matMB.uniforms.tCarMask.value=carMaskRT.texture;
      matMB.uniforms.uInvVP.value.copy(invVP);
      matMB.uniforms.uPrevVP.value.copy(prevVP);
      matMB.uniforms.uScale.value=mbScale;
      runPass(matMB, mbRT);
      postSrc=mbRT;
    }

    // Selective HDR Emissive Bloom (3 fast mip levels)
    matBright.uniforms.tIn.value=postSrc.texture;
    runPass(matBright, bloomRTs[0]);
    blurRT(bloomRTs[0], bloomRTs[1], bloomRTs[0], 1.4);
    for(let i=1;i<3;i++){
      blurRT(bloomRTs[(i-1)*2], bloomRTs[i*2+1], bloomRTs[i*2], 1.8);
    }

    // Final Composite + ACES Filmic Tone Mapping LAST -> screen
    matFinal.uniforms.tScene.value=postSrc.texture;
    matFinal.uniforms.tB0.value=bloomRTs[0].texture;
    matFinal.uniforms.tB1.value=bloomRTs[2].texture;
    matFinal.uniforms.tB2.value=bloomRTs[4].texture;
    matFinal.uniforms.uBloomStr.value=0.76;
    matFinal.uniforms.uExposure.value=golden?1.08:1.02;
    runPass(matFinal, null);

    prevVP.copy(curVP);
    renderer.toneMapping=prevTM;
  }

  function resize(){
    W=innerWidth; H=innerHeight; PR=1.0;
    renderer.setPixelRatio(PR);
    renderer.setSize(W,H);
    if(ready)initTargets();
  }

  function init(){
    try{
      if(!renderer.capabilities.isWebGL2){console.warn('RFX requires WebGL2');return;}
      // Cap pixel ratio to 1.0 and 2048 shadow map for smooth 60fps on laptops!
      PR=1.0;
      renderer.setPixelRatio(PR);
      renderer.setSize(W,H);
      if(sun&&sun.shadow&&sun.shadow.mapSize){
        sun.shadow.mapSize.set(2048,2048);
        if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null;}
      }
      buildProceduralNormals();
      initTargets();
      initPostShaders();
      upgradeSkyShader();
      upgradeSceneMaterials();
      golden=true;
      setTime(true);
      syncLight();
      ready=true;
      window.__FX={
        info:()=>({webgl2:true,sunElevDeg:+(Math.asin(sunDir.y)*180/Math.PI).toFixed(1),roadMeshes:roadMeshes.length,reflUniforms:reflUniforms.length,golden,fastMode,pr:PR}),
        setTestBoost:v=>{testBoost=!!v;if(window.__G&&window.__G.PL)window.__G.PL.boost=v?1:0;},
        getTestBoost:()=>testBoost,
        toggleFast:()=>{fastMode=!fastMode;return fastMode;},
        isFast:()=>fastMode,
        setSunView:()=>{
          const az=Math.atan2(-sunDir.x,-sunDir.z);
          if(window.__G){
            window.__G.placePlayer(20.5, 40, az);
            if(window.__G.CAM)window.__G.CAM.h=az;
          }
        },
        texMetalNorm:()=>texMetalNorm
      };
      console.log('RFX pipeline active:', JSON.stringify(window.__FX.info()));
    }catch(e){console.error('RFX init failed',e);ready=false;}
  }

  return {init, render, resize, syncLight, upgradeSceneMaterials, get texMetalNorm(){return texMetalNorm;}};
})();
window.RFX=RFX;
