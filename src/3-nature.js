/* ---------- forests ---------- */
const NEAR_T=80,CS=320,TG=6.4;const Trees={near:[],chunks:new Map(),cx:1e9,cz:1e9,cache:new Map()};
function rng(s){return()=>{s=Math.imul(s^(s>>>15),2246822519)+0x9e3779b9|0;let t=s^(s>>>13);t=Math.imul(t,3266489917);return((t^(t>>>16))>>>0)/4294967296}}
function boughTexture(seed){const c=document.createElement('canvas');c.width=512;c.height=512;const x=c.getContext('2d'),r=rng(seed);x.clearRect(0,0,512,512);
 const line=(a,b,p,q,w,s)=>{x.strokeStyle=s;x.lineWidth=w;x.beginPath();x.moveTo(a,b);x.lineTo(p,q);x.stroke()};x.lineCap='round';
 const twigs=[];for(let i=0;i<30;i++){const t=i/30,y=500-t*470,l=(1-t)*215*Math.min(1,.35+t*5)+22;for(const s of[-1,1])twigs.push([256,y,256+s*l*(.85+r()*.25),y-l*(.42+r()*.2)])}
 twigs.push([256,505,256,12]);
 const needles=(T,shade)=>{for(const[a,b,p,q]of T){const L=Math.hypot(p-a,q-b),n=L/1.7|0,an=Math.atan2(q-b,p-a);line(a,b,p,q,3,'#2a2018');for(let i=0;i<n;i++){const t=i/n,X=lerp(a,p,t),Y=lerp(b,q,t),l=(17-7*t)*(.7+r()*.5);for(const s of[-1,1]){const e=an+s*(.75+r()*.45);const g=shade*(.7+r()*.6);line(X,Y,X+Math.cos(e)*l,Y+Math.sin(e)*l,1.9,`rgb(${22*g|0},${46*g|0},${30*g|0})`)}}}};
 needles(twigs,.8);needles(twigs,1.35);
 // snow lies along each twig in soft, uneven loads: blue underneath, bright on top, needles poking through
 const load=twigs.map(()=>[r()*9,.35+r()*.9]);
 for(const[dx,dy,c0,k,al]of[[1.6,2.6,[128,146,176],1.05,.5],[0,0,[206,218,234],.92,.6],[-.8,-1.2,[243,247,252],.62,.7]])twigs.forEach(([a,b,p,q],m)=>{const L=Math.hypot(p-a,q-b),n=L/2.2|0,[ph,w]=load[m];for(let i=1;i<n;i++){const t=i/n,u=t*L*.045+ph,f=.55+.45*Math.sin(u)+.35*Math.sin(u*2.7+ph*3);if(f<.18)continue;const R=(8.5-5*t)*w*k*Math.min(1.15,f)*(.8+r()*.35);if(R<.7)continue;const g=1-r()*.07;x.fillStyle=`rgba(${c0[0]*g|0},${c0[1]*g|0},${c0[2]*g|0},${al})`;x.beginPath();x.ellipse(lerp(a,p,t)+dx+(r()-.5)*4,lerp(b,q,t)+dy+(r()-.5)*4,R*1.15,R*.8,r()*3,0,7);x.fill()}});
 for(const[a,b,p,q]of twigs){const L=Math.hypot(p-a,q-b),an=Math.atan2(q-b,p-a);for(let i=0;i<L/5;i++){const t=r(),X=lerp(a,p,t),Y=lerp(b,q,t),l=(16-7*t)*(.6+r()*.6),e=an+(r()<.5?-1:1)*(.6+r()*.6),g=.8+r()*.8;line(X,Y,X+Math.cos(e)*l,Y+Math.sin(e)*l,1.2,`rgb(${26*g|0},${48*g|0},${33*g|0})`)}}
 // bleed colour under transparent pixels so edges do not halo
 const im=x.getImageData(0,0,512,512),d=im.data;for(let i=0;i<d.length;i+=4)if(d[i+3]<12){d[i]=38;d[i+1]=56;d[i+2]=48}
 const t=new THREE.DataTexture(new Uint8Array(d.buffer),512,512);t.colorSpace=THREE.SRGBColorSpace;return mip(t,false)}
function treeGeo(seed,slim){const r=rng(seed),P=[],Nn=[],Uv=[],C=[],I=[];const v=(p,n,u,w,c)=>{P.push(...p);Nn.push(...n);Uv.push(u,w);C.push(c,c,c);return P.length/3-1};
 const rows=34;for(let k=0;k<rows;k++){const t=k/(rows-1),y=.07+.915*Math.pow(t,.92),len=slim*(Math.pow(1-t,.82)*(.85+r()*.3)+.055),cnt=k>rows-6?4:t<.55?7:6,ph=r()*6.28,y0=y;
  for(let b=0;b<cnt;b++){const y=y0+(r()-.5)*.05*(1-t*.8),a=ph+b/cnt*6.283+(r()-.5)*.8,L=len*(.66+r()*.6),dx=Math.cos(a),dz=Math.sin(a),wd=L*.46+.012,drop=lerp(.42,-.5,Math.pow(t,1.6))*L,sag=.16*L;const ids=[];
   for(let s=0;s<=2;s++){const f=s/2,px=dx*L*f,pz=dz*L*f,py=y-drop*f-sag*f*f*(1-t)+.10*L*f*f*f;for(let e=-1;e<=1;e++){const q=e*wd*(1-.15*f);
     const n=new V3(dx*(.35+.4*f)-dz*e*.45,.85,dz*(.35+.4*f)+dx*e*.45).normalize();ids.push(v([px-dz*q,py-Math.abs(e)*wd*.38,pz+dx*q],[n.x,n.y,n.z],.5+e*.5,1-f,.34+.66*f))}}
   for(let s=0;s<2;s++)for(let e=0;e<2;e++){const o=s*3+e;I.push(ids[o],ids[o+1],ids[o+3],ids[o+3],ids[o+1],ids[o+4])}}}
 const g=new THREE.BufferGeometry();const set=(n,a,s)=>g.setAttribute(n,new THREE.Float32BufferAttribute(a,s));set('position',P,3);set('normal',Nn,3);set('uv',Uv,2);set('color',C,3);g.setIndex(I);return g}
// dissolve branches that block the view of the rider
const SEE=`{vec3 a=uPl-cameraPosition,b=vWP-cameraPosition;float t=clamp(dot(a,b)/dot(a,a),0.,.95),k=distance(b,a*t);float dz=fract(52.98*fract(dot(floor(gl_FragCoord.xy),vec2(.0671,.00584))));if(length(b)<3.6||k<.7+.9*dz)discard;}\n`;
function buildTrees(scene,renderer){const tex=boughTexture(7);Trees.group=new THREE.Group();scene.add(Trees.group);
 const under=['map_fragment','#include <map_fragment>\nif(!gl_FrontFacing)diffuseColor.rgb*=vec3(.22,.26,.25);'];
 const mat=patch(new THREE.MeshStandardMaterial({map:tex,vertexColors:true,side:THREE.DoubleSide,alphaTest:.42,alphaToCoverage:true,roughness:.9,envMapIntensity:.9}),'bough',{fpars:'uniform vec3 uPl;uniform sampler2D uNoise;',vpars:'uniform float uTime;uniform vec3 uWind;',vert:[['begin_vertex','#include <begin_vertex>\nfloat wph=uTime*1.7+instanceMatrix[3].x*.13+instanceMatrix[3].z*.11;vec2 wip=instanceMatrix[3].xz;float wg=.62+.38*sin(uTime*.55-dot(wip,uWind.xy)*.05/max(uWind.z,1.))+.22*sin(uTime*1.6+wip.x*.07);vec2 wl=vec2(dot(normalize(instanceMatrix[0].xyz).xz,uWind.xy),dot(normalize(instanceMatrix[2].xyz).xz,uWind.xy));transformed.xz+=wl*wg*.0030*position.y*position.y+vec2(sin(wph)+.4*sin(wph*2.7+position.x*30.),cos(wph*.8))*.006*(.3+uWind.z*.13)*position.y*position.y+vec2(0.,sin(uTime*(4.+uWind.z*.3)+position.x*40.+position.z*30.))*.0064*(.3+uWind.z*.12)*length(position.xz);']],frag:[[under[0],SEE+under[1]+`\nelse {float a1=texture2D(uNoise,vWP.xz*.21+vWP.y*.17).r,a2=texture2D(uNoise,vWP.zx*.83+vWP.y*.31).g;float sl=smoothstep(.40,.60,a1*.52+a2*.48);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.83,.88,.95),sl*.80*smoothstep(.10,.55,vColor.r));}`]],lights:`{vec2 bl=bakedLight(vWP.xz);bl.x*=cloudSh(vWP);reflectedLight.directDiffuse*=bl.x;reflectedLight.directSpecular*=bl.x*.4;reflectedLight.indirectDiffuse*=bl.y;float bk=pow(max(dot(normalize(vWP-cameraPosition),uSun),0.),5.);reflectedLight.directDiffuse+=diffuseColor.rgb*directionalLights[0].color*bk*.16*bl.x;}`});
 mat.shadowSide=THREE.DoubleSide;
 const bark=patch(new THREE.MeshStandardMaterial({color:0x2c221b,roughness:1}),'bark',{fpars:'uniform vec3 uPl;',frag:[['map_fragment',SEE]]});
 const trunk=new THREE.CylinderGeometry(.002,.0155,1,7,1).translate(0,.44,0);
 // side-on portraits of each tree, used in the distance
 const rt=new THREE.WebGLRenderTarget(768,512,{generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,samples:4,colorSpace:THREE.LinearSRGBColorSpace,type:THREE.HalfFloatType});rt.texture.anisotropy=4;
 const s=new THREE.Scene(),cam=new THREE.OrthographicCamera(-.9,.9,1.02,0,-3,3);const vars=[[11,.215],[23,.165],[37,.25]];
 vars.forEach(([sd,sl],i)=>{const g=treeGeo(sd,sl);const bm=new THREE.MeshBasicMaterial({map:tex,vertexColors:true,side:THREE.DoubleSide,alphaTest:.4});bm.onBeforeCompile=q=>{q.fragmentShader=q.fragmentShader.replace('#include <map_fragment>',under[1])};
  const m=new THREE.Mesh(g,bm),t=new THREE.Mesh(trunk,new THREE.MeshBasicMaterial({color:0x2c221b}));m.position.x=t.position.x=(i-1)*.6;s.add(m,t);
  const a=new THREE.InstancedMesh(g,mat,420),b=new THREE.InstancedMesh(trunk,bark,420);for(const q of[a,b]){q.castShadow=q.receiveShadow=true;q.frustumCulled=false;q.count=0;scene.add(q)}Trees.near.push([a,b])});
 const cc=new THREE.Color(),ca=renderer.getClearAlpha();renderer.getClearColor(cc);renderer.setClearColor(0x0c1411,0);renderer.setRenderTarget(rt);renderer.clear();renderer.render(s,cam);renderer.setRenderTarget(null);renderer.setClearColor(cc,ca);
 Trees.uC={value:new THREE.Vector2(1e9,1e9)};
 Trees.fmat=patch(new THREE.MeshStandardMaterial({map:rt.texture,roughness:.95,alphaTest:.3,alphaToCoverage:true,side:THREE.DoubleSide,envMapIntensity:.9}),'treefar',{uniforms:{uTC:Trees.uC},
  vpars:'attribute vec4 iP;attribute vec2 iV;uniform vec2 uTC;uniform float uTF;varying float vH;varying float vT;',
  vert:[['beginnormal_vertex',`vec3 toC=cameraPosition-iP.xyz;toC.y=0.;toC=normalize(toC);vec3 rt=vec3(toC.z,0.,-toC.x);vec3 objectNormal=normalize(rt*position.x*2.6+vec3(0.,.55,0.)+toC*.42);`],
   ['begin_vertex',`float nd=distance(iP.xz,uTC),fdd=distance(iP.xz,cameraPosition.xz);float sc=nd<${NEAR_T}.?0.:iP.w*(1.-smoothstep(uTF,uTF*1.17,fdd+iV.y*250.));vec3 transformed=iP.xyz+(rt*position.x+vec3(0.,position.y,0.))*sc;vH=position.y;vT=iV.y;`],
   ['uv_vertex','vMapUv=vec2((uv.x+iV.x)/3.,uv.y);']],
  fpars:'varying float vH,vT;uniform sampler2D uNoise;',frag:[['map_fragment','#include <map_fragment>\nfloat dst=distance(vWP,cameraPosition);diffuseColor.a*=1.+min(dst/500.,1.6);diffuseColor.rgb*=(.55+.5*vH)*(.78+.42*fract(vT*7.3))*mix(vec3(1.),vec3(.88,1.02,1.),fract(vT*3.1));{float a1=texture2D(uNoise,vWP.xz*.21+vWP.y*.17).r,a2=texture2D(uNoise,vWP.zx*.83+vWP.y*.31).g;float sl=smoothstep(.40,.60,a1*.52+a2*.48);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.83,.88,.95),sl*.42);}']]});
 const q=new THREE.PlaneGeometry(.6,1.02).translate(0,.51,0);Trees.quad=q}
function chunkTrees(i,j){const key=i+','+j;let c=Trees.cache.get(key);if(c)return c;const A=[],n=CS/TG|0,g=W.near;
 for(let b=0;b<n;b++)for(let a=0;a<n;a++){const gi=i*n+a,gj=j*n+b,x=(gi+.15+.7*hash(gi,gj,1))*TG,z=(gj+.15+.7*hash(gi,gj,2))*TG;const inN=Math.max(Math.abs(x-W.cx),Math.abs(z-W.cz))<g.half*.85,G=inN?g:W.far;
  let f=gridAt(G.forest,G,x,z);const gd=inN?gladeD(x,z):99;if(gd<3.7)continue;if(gd<20&&(!inN||groomAt(x,z)<=.02))f=Math.max(f,.62);if(f<.12)continue;const gl=pnoise(x/70+900,z/70+900,4096,8);f=f*(.62+.75*gl);if(hash(gi,gj,3)>f)continue;
  const y=baseH(x,z);if(y<W.snowline-400)continue;const sl=Math.hypot(baseH(x+4,z)-y,baseH(x,z+4)-y)/4;if(sl>1.15)continue;
  if(W.signClear?.has(Math.floor(x/7)+','+Math.floor(z/7)))continue;
  if(kickCell(x,z).some(k=>{const u=(x-k.x)*k.dx+(z-k.z)*k.dz,v=Math.abs((x-k.x)*k.dz-(z-k.z)*k.dx);return v<8&&u>-45&&u<50}))continue;
  const r=hash(gi,gj,4);A.push({x,z,y:y-.35,s:(7+r*r*15)*(.75+.35*Math.min(1,f*1.4)),v:hash(gi,gj,5)*3|0,r:hash(gi,gj,6)*6.28,q:hash(gi,gj,7)})}
 A.sort((p,q)=>p.q-q.q);Trees.cache.set(key,A);return A}
function resetTrees(){for(const m of Trees.chunks.values()){Trees.group.remove(m);m.geometry.dispose()}Trees.chunks.clear();Trees.cache.clear();Trees.cx=1e9;Trees.todo=[];rocks.cache.clear();rocks.cx=1e9}
function makeChunk(i,j){const A=chunkTrees(i,j),g=new THREE.InstancedBufferGeometry();g.index=Trees.quad.index;for(const k of['position','normal','uv'])g.setAttribute(k,Trees.quad.attributes[k]);
 const p=new Float32Array(A.length*4),v=new Float32Array(A.length*2);let lo=1e9,hi=-1e9;A.forEach((t,k)=>{p.set([t.x,t.y,t.z,t.s],k*4);v.set([t.v,t.q],k*2);lo=Math.min(lo,t.y);hi=Math.max(hi,t.y+t.s)});
 g.setAttribute('iP',new THREE.InstancedBufferAttribute(p,4));g.setAttribute('iV',new THREE.InstancedBufferAttribute(v,2));g.instanceCount=A.length;const h=(lo+hi)/2||0;g.boundingSphere=new THREE.Sphere(new V3((i+.5)*CS,h,(j+.5)*CS),CS*.75+Math.max(0,(hi-lo)/2));
 const m=new THREE.Mesh(g,Trees.fmat);m.n=A.length;m.visible=A.length>0;m.matrixAutoUpdate=false;Trees.group.add(m);return m}
const _c0=new THREE.Color(),_m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_v=new V3(),_s=new V3(),_e=new THREE.Euler();
function updateTrees(x,z,budget=2){const R=2400,ci=Math.floor(x/CS),cj=Math.floor(z/CS),n=Math.ceil(R/CS);
 if(Trees.ci!==ci||Trees.cj!==cj||!Trees.todo||!Trees.chunks.size){Trees.ci=ci;Trees.cj=cj;const T=[];for(let j=-n;j<=n;j++)for(let i=-n;i<=n;i++){const d=Math.hypot(i,j)*CS;if(d<R&&!Trees.chunks.has((ci+i)+','+(cj+j)))T.push([d,ci+i,cj+j])}T.sort((a,b)=>a[0]-b[0]);Trees.todo=T;
  for(const[k,m]of Trees.chunks){const[i,j]=k.split(',');if(Math.hypot(i-ci,j-cj)*CS>R+CS){Trees.group.remove(m);m.geometry.dispose();Trees.chunks.delete(k);Trees.cache.delete(k)}}}
 while(budget-->0&&Trees.todo.length){const[,i,j]=Trees.todo.shift();Trees.chunks.set(i+','+j,makeChunk(i,j))}
 for(const[k,m]of Trees.chunks){if(!m.n)continue;const[i,j]=k.split(','),d=Math.hypot((+i+.5)*CS-x,(+j+.5)*CS-z);m.geometry.instanceCount=m.n*(d<700?1:clamp(1-(d-700)/2600,.4,1))|0}
 if(Math.hypot(x-Trees.cx,z-Trees.cz)>8){Trees.cx=x;Trees.cz=z;Trees.uC.value.set(x,z);const c=[0,0,0];Trees.hit=[];
  for(let j=Math.floor((z-NEAR_T)/CS);j<=Math.floor((z+NEAR_T)/CS);j++)for(let i=Math.floor((x-NEAR_T)/CS);i<=Math.floor((x+NEAR_T)/CS);i++)for(const t of chunkTrees(i,j)){const d=Math.hypot(t.x-x,t.z-z);if(d>=NEAR_T||c[t.v]>=420)continue;
   if(d<30)Trees.hit.push(t);_m.compose(_v.set(t.x,t.y,t.z),_q.setFromEuler(_e.set((t.q-.5)*.07,t.r,(t.r/6.28-.5)*.07)),_s.setScalar(t.s));const[a,b]=Trees.near[t.v];a.setMatrixAt(c[t.v],_m);a.setColorAt(c[t.v],_c0.setScalar(.8+.4*(t.q*7.3%1)));b.setMatrixAt(c[t.v]++,_m)}
  Trees.near.forEach((p,i)=>p.forEach(m=>{m.count=c[i];m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}))}}

/* ---------- boulders, jumps ---------- */
const rocks={cache:new Map(),cx:1e9,hit:[],m:[]};
function buildRocks(scene){const mat=patch(new THREE.MeshStandardMaterial({roughness:.9}),'rock',{fpars:'uniform sampler2D uNoise;float rS;vec3 rB;',frag:[['map_fragment',`vec3 rn=normalize((vec4(vNormal,0.)*viewMatrix).xyz);vec4 rf=texture2D(uNoise,vWP.xz/.9+vWP.y*.4);vec3 rw=pow(abs(rn),vec3(3.));rw/=rw.x+rw.y+rw.z;vec4 a=texture2D(uNoise,vWP.zy/3.1)*rw.x+texture2D(uNoise,vWP.xz/3.1)*rw.y+texture2D(uNoise,vWP.xy/3.1)*rw.z;
   rS=smoothstep(.45,.62,rn.y+(a.r-.5)*.55+(rf.r-.5)*.2);rB=vec3(a.b-.5,0.,a.a-.5)*1.5+vec3(rf.b-.5,rf.a-.5,0.);diffuseColor.rgb=mix(mix(vec3(.05),vec3(.27,.25,.235),a.r*.6+a.g*.4),vec3(.86,.9,.94),rS);`],['normal_fragment_maps','normal=normalize(normal+(viewMatrix*vec4(rB*(1.-rS*.8)*1.3,0.)).xyz);']]});
 for(let v=0;v<3;v++){let g=new THREE.IcosahedronGeometry(1,9);g.deleteAttribute('normal');g.deleteAttribute('uv');g=mergeVertices(g,1e-4);const p=g.attributes.position;for(let i=0;i<p.count;i++){_v.fromBufferAttribute(p,i);const n=pnoise(_v.x*1.3+9*v+20,_v.y*1.3+_v.z*1.1+20,64,60)+.5*pnoise(_v.x*2.9+30,_v.z*2.9+_v.y*2+30,64,61);let r=1+.45*n;for(let c=0;c<7;c++){_s.set(hash(c,v,70)-.5,hash(c,v,71)-.4,hash(c,v,72)-.5).normalize();const d=_v.dot(_s)*r;if(d>.72)r*=.72/d*.85+.15}r*=1+.05*pnoise(_v.x*7+40,_v.y*7+_v.z*5+40,128,66);_v.multiplyScalar(r);p.setXYZ(i,_v.x,_v.y*.78,_v.z)}g.computeVertexNormals();
  const m=new THREE.InstancedMesh(g,mat,260);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;m.count=0;scene.add(m);rocks.m.push(m)}}
const RG=17;function rockCell(i,j){const k=i+','+j;let c=rocks.cache.get(k);if(c!==undefined)return c;c=null;const x=(i+hash(i,j,31))*RG,z=(j+hash(i,j,32))*RG,y=baseH(x,z),sl=Math.hypot(baseH(x+5,z)-y,baseH(x,z+5)-y)/5;
 const p=sstep(.5,1.,sl)*.32+.006;if(hash(i,j,33)<p&&gladeD(x,z)>8&&groomAt(x,z)<=0&&groomAt(x+7,z)<=0&&groomAt(x-7,z)<=0&&Math.hypot(x-W.run.x,z-W.run.z)>30&&!kickCell(x,z).some(k=>Math.hypot(x-k.x,z-k.z)<45)){const s=.5+Math.pow(hash(i,j,34),3)*3;c={x,z,y:y-s*.25,s,v:hash(i,j,35)*3|0,r:hash(i,j,36)*6.28}}rocks.cache.set(k,c);return c}
function updateRocks(x,z){if(Math.hypot(x-rocks.cx,z-rocks.cz)<14)return;rocks.cx=x;rocks.cz=z;if(rocks.cache.size>20000)rocks.cache.clear();const R=230,c=[0,0,0];rocks.hit=[];
 for(let j=Math.floor((z-R)/RG);j<=(z+R)/RG;j++)for(let i=Math.floor((x-R)/RG);i<=(x+R)/RG;i++){const t=rockCell(i,j);if(!t||c[t.v]>=260)continue;const d=Math.hypot(t.x-x,t.z-z);if(d>R)continue;if(d<34)rocks.hit.push(t);
  _m.compose(_v.set(t.x,t.y,t.z),_q.setFromEuler(_e.set(0,t.r,0)),_s.setScalar(t.s));rocks.m[t.v].setMatrixAt(c[t.v]++,_m)}
 rocks.m.forEach((m,i)=>{m.count=c[i];m.instanceMatrix.needsUpdate=true})}
const KG=150,kCache=new Map();
function kickAt(i,j){const key=i+','+j;let k=kCache.get(key);if(k!==undefined)return k;k=null;
 if(hash(i,j,50)<.75){const x=(i+.2+.6*hash(i,j,51))*KG,z=(j+.2+.6*hash(i,j,52))*KG,e=12,gx=baseH(x-e,z)-baseH(x+e,z),gz=baseH(x,z-e)-baseH(x,z+e),l=Math.hypot(gx,gz),sl=l/(2*e);
  if(sl>.16&&sl<.62&&gridAt(W.near.forest,W.near,x,z)<.75&&gladeD(x,z)>17&&[[0,0],[22,0],[-22,0],[0,22],[0,-22]].every(o=>groomAt(x+o[0],z+o[1])<=0))k={x,z,dx:gx/l,dz:gz/l,h:1.5+1.3*hash(i,j,53)}}
 if(!k||Math.hypot(k.x-W.run.x,k.z-W.run.z)<50)k=null;kCache.set(key,k);return k}
function kickCell(x,z){const o=[],i=Math.floor(x/KG),j=Math.floor(z/KG);for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const k=kickAt(i+a,j+b);if(k)o.push(k)}return o}
let flags,flagC=[1e9,0];
function buildFlags(scene){const g=new THREE.CylinderGeometry(.022,.022,1.5,6).translate(0,.75,0),c=new THREE.PlaneGeometry(.42,.3,4,1).translate(.23,1.32,0);
 flags=[new THREE.InstancedMesh(g,patch(new THREE.MeshStandardMaterial({color:0x222222,roughness:.5}),'std'),24),new THREE.InstancedMesh(c,patch(new THREE.MeshStandardMaterial({color:0xd8321f,roughness:.8,side:THREE.DoubleSide}),'std'),24)];for(const f of flags){f.frustumCulled=false;f.castShadow=true;f.count=0;scene.add(f)}}
function updateKickers(x,z,force){if(!force&&Math.hypot(x-flagC[0],z-flagC[1])<20)return;flagC=[x,z];const L=[],i=Math.floor(x/KG),j=Math.floor(z/KG);for(let b=-3;b<=3;b++)for(let a=-3;a<=3;a++){const k=kickAt(i+a,j+b);if(k)L.push(k)}for(const k of W.cutKicks||[])if(Math.hypot(k.x-x,k.z-z)<420)L.push(k);
 L.sort((a,b)=>Math.hypot(a.x-x,a.z-z)-Math.hypot(b.x-x,b.z-z));KICK.length=0;KICK.push(...L.slice(0,12));U.uKN.value=KICK.length;
 KICK.forEach((k,n)=>{U.uK.value[n].set(k.x,k.z,k.dx,k.dz);U.uKH.value[n]=k.h;for(const s of[0,1]){const w=(s?1:-1)*4.7,X=k.x-k.dz*w,Z=k.z+k.dx*w;_m.makeRotationY(Math.atan2(k.dx,k.dz)+.4);_m.setPosition(X,groundH(X,Z)-.15,Z);flags.forEach(f=>f.setMatrixAt(n*2+s,_m))}});
 flags.forEach(f=>{f.count=KICK.length*2;f.instanceMatrix.needsUpdate=true})}

/* ---------- powder spray and falling snow ---------- */
const PN=3200,spray={i:0,p:new Float32Array(PN*3),v:new Float32Array(PN*3),d:new Float32Array(PN*3)};let fall;
function buildSnowFx(scene){const g=spray.g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(spray.p,3));g.setAttribute('d',new THREE.BufferAttribute(spray.d,3));for(let i=0;i<PN;i++)spray.p[i*3+1]=-9999;
 const uni=Object.assign({uPx:{value:900},uL:{value:1}},U);spray.u=uni;
 const m=new THREE.Points(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:uni,vertexShader:`attribute vec3 d;uniform float uPx;varying float a;varying float r;varying vec3 vP;void main(){vP=position;vec4 p=viewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;float s=d.y*uPx/max(-p.z,.2);gl_PointSize=min(s,uPx*.4);a=d.x*(d.y>.09?smoothstep(1.2,4.,-p.z):smoothstep(.3,1.6,-p.z));r=d.z;}`,
  fragmentShader:`${SKY}${LITG}uniform vec3 uSunC;uniform float uL;uniform sampler2D uNoise;varying float a,r;varying vec3 vP;void main(){vec2 bl=bakedLight(vP.xz);vec3 sc=mix(uSunC,vec3(dot(uSunC,vec3(.3,.55,.15))),.72);vec2 q=gl_PointCoord-.5;float l=length(q)*2.;float n=texture2D(uNoise,gl_PointCoord*.11+r).r;float n2=texture2D(uNoise,gl_PointCoord*.33+r*3.).r;float k=smoothstep(1.,.0,l+(n-.5)*1.9+(n2-.5)*1.1)*a*smoothstep(1.,.55,l);if(k<.004)discard;
   vec3 c=sc*bl.x*(.40+.16*max(-(q.y),-.2))*uL+vec3(dot(uHor,vec3(.33)))*.45+uHor*.15+vec3(1.,.95,.86)*.10*uNight;vec3 vd=normalize(vP-cameraPosition);c+=uSunC*uL*bl.x*.3*pow(max(dot(vd,uSun),0.),6.);gl_FragColor=vec4(haze(c,vP,cameraPosition),k);}`}));m.frustumCulled=false;m.renderOrder=8;scene.add(m);
 const N=24000,f=new Float32Array(N*3);for(let i=0;i<f.length;i++)f[i]=Math.random();const fg=new THREE.BufferGeometry();fg.setAttribute('position',new THREE.BufferAttribute(f,3));
 fall=new THREE.Points(fg,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:Object.assign({uC:{value:new V3()},uO:{value:new V3()},uPx:uni.uPx,uV:{value:new V3()}},U),vertexShader:`uniform vec3 uC,uO;uniform float uPx;varying float a;void main(){vec3 b=vec3(44.,26.,44.);vec3 p=mod(position*b+uO-uC,b)-b*.5;a=1.-smoothstep(14.,22.,length(p.xz));p+=uC;vec4 e=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*e;gl_PointSize=clamp((.034+.034*fract(position.x*91.))*uPx/max(-e.z,.3),2.2,26.);a*=smoothstep(.6,2.6,-e.z);}`,
  fragmentShader:`varying float a;uniform vec3 uHor;uniform float uSkyL;void main(){float l=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(.95)*(.06+1.05*uSkyL+uHor*.5),a*smoothstep(1.,.2,l));}`}));fall.frustumCulled=false;fall.renderOrder=9;scene.add(fall);buildRush(scene)}
function puff(x,y,z,vx,vy,vz,size,alpha){const i=spray.i=(spray.i+1)%PN,k=i*3;spray.p[k]=x;spray.p[k+1]=y;spray.p[k+2]=z;spray.v[k]=vx;spray.v[k+1]=vy;spray.v[k+2]=vz;spray.d[k]=alpha;spray.d[k+1]=size;spray.d[k+2]=Math.random()}
function updateSpray(dt){const{p,v,d}=spray,dr=Math.exp(-2.3*dt);for(let i=0;i<PN;i++){const k=i*3;if(d[k]<=.004){p[k+1]=-9999;d[k]=0;continue}const big=d[k+1]>.085;for(let a=0;a<3;a++){v[k+a]*=dr;p[k+a]+=v[k+a]*dt}v[k+1]-=(big?2.2:8)*dt;d[k]*=Math.exp(-(big?2.3:1.3)*dt);d[k+1]+=(big?.62:.01)*dt;if(!big&&v[k+1]<-5)d[k]=0}
 spray.g.attributes.position.needsUpdate=spray.g.attributes.d.needsUpdate=true}
