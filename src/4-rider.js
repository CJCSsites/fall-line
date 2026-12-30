/* ---------- rider: a skinned figure polygonised from a smooth body field, posed by IK ---------- */
const v=(x,y,z)=>new V3(x,y,z);
const J={pel:v(0,.95,0),sp:v(0,1.12,0),nk:v(0,1.5,0),hd:v(0,1.74,.02)};
for(const[s,k]of[[1,'L'],[-1,'R']]){J['hip'+k]=v(.1*s,.93,0);J['kn'+k]=v(.115*s,.5,.012);J['an'+k]=v(.12*s,.1,0);J['to'+k]=v(.125*s,.06,.17);J['sh'+k]=v(.185*s,1.425,0);J['el'+k]=v(.455*s,1.425,0);J['wr'+k]=v(.71*s,1.425,0);J['fi'+k]=v(.86*s,1.425,0)}
const BONES=[['pel','sp'],['sp','nk'],['shL','elL'],['shR','elR'],['elL','wrL'],['elR','wrR'],['wrL','fiL'],['wrR','fiR'],['hipL','knL'],['hipR','knR'],['knL','anL'],['knR','anR'],['anL','toL'],['anR','toR'],['nk','hd']];
const HINT=BONES.map((_,i)=>i>=2&&i<=7?v(0,0,-1):i==12||i==13?v(0,1,0):v(0,0,1));
function basis(a,b,h,o){const y=_v.subVectors(b,a).normalize().clone(),z=h.clone().addScaledVector(y,-h.dot(y));if(z.lengthSq()<1e-6)z.set(.01,.02,1).addScaledVector(y,-y.z);z.normalize();return(o||new THREE.Matrix4()).makeBasis(new V3().crossVectors(y,z),y,z).setPosition(a)}
const PR=[];{const P=(a,b,r,q,k=.035,fz=1)=>PR.push([a,b,r,q,k,fz]);
 P(v(-.05,.97,-.005),v(.05,.97,-.005),.15,.15,.05,1.12);P(v(0,.86,-.005),v(0,1.12,0),.175,.155,.05,1.2);P(v(0,1.1,0),v(0,1.34,-.008),.155,.175,.07,1.25);P(v(-.1,1.38,-.01),v(.1,1.38,-.01),.115,.115,.07);P(v(0,1.42,0),v(0,1.56,.008),.078,.062,.045);P(v(-.05,1.44,-.09),v(.05,1.44,-.09),.062,.062,.05);P(v(0,1.62,.012),v(0,1.68,.012),.088,.096,.03);P(v(0,1.575,.036),v(0,1.63,.040),.052,.068,.035);P(v(0,1.618,.098),v(0,1.642,.096),.012,.010,.022);
 for(const s of[1,-1]){const k=s>0?'L':'R';P(J['hip'+k],J['kn'+k],.112,.088,.05);P(J['kn'+k],v(.12*s,.17,-.005),.087,.093,.04);P(v(.12*s,.26,-.01),v(.12*s,.08,-.012),.074,.066,.02);P(v(.12*s,.05,-.035),v(.127*s,.045,.165),.055,.05,.05);
  P(J['sh'+k],J['el'+k],.082,.066,.06);P(J['el'+k],v(.70*s,1.425,0),.065,.056,.04);P(v(.715*s,1.425,0),v(.75*s,1.425,0),.05,.05,.015);P(v(.76*s,1.425,0),v(.85*s,1.418,.004),.047,.036,.02);P(v(.755*s,1.42,.03),v(.80*s,1.41,.075),.022,.018,.02)}}
function bodySDF(x,y,z){let d=1;for(const[a,b,r,q,k,fz]of PR){const bx=b.x-a.x,by=b.y-a.y,bz=b.z-a.z,px=x-a.x,py=y-a.y,pz=(z-a.z)*fz,h=clamp((px*bx+py*by+pz*bz)/(bx*bx+by*by+bz*bz),0,1);
  const e=Math.hypot(px-bx*h,py-by*h,pz-bz*h)-lerp(r,q,h),t=Math.max(k-Math.abs(d-e),0)/k;d=Math.min(d,e)-t*t*k*.25}
 return d}
function bodyGeo(c=.0155){const x0=-.95,y0=-.03,z0=-.24,nx=Math.ceil(1.9/c),ny=Math.ceil(1.86/c),nz=Math.ceil(.52/c),F=new Float32Array(nx*ny*nz),id=(i,j,k)=>(k*ny+j)*nx+i;
 for(let k=0;k<nz;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const x=x0+i*c,y=y0+j*c;F[id(i,j,k)]=(y<1.2&&Math.abs(x)>.4)||(y>1.62&&Math.abs(x)>.35)?1:bodySDF(x,y,z0+k*c)}
 const P=[],I=[],M=new Int32Array(F.length).fill(-1);
 for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){let n=0,sx=0,sy=0,sz=0,neg=0;const q=[];for(let a=0;a<8;a++){const f=F[id(i+(a&1),j+(a>>1&1),k+(a>>2))];q.push(f);if(f<0)neg++}if(!neg||neg==8)continue;
  for(let a=0;a<8;a++)for(const b of[1,2,4])if(!(a&b)&&(q[a]<0)!=(q[a|b]<0)){const t=q[a]/(q[a]-q[a|b]);sx+=(a&1)+(b==1?t:0);sy+=(a>>1&1)+(b==2?t:0);sz+=(a>>2)+(b==4?t:0);n++}
  M[id(i,j,k)]=P.length/3;P.push(x0+(i+sx/n)*c,y0+(j+sy/n)*c,z0+(k+sz/n)*c)}
 const st=[1,nx,nx*ny];for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const o=id(i,j,k);for(let a=0;a<3;a++){const s=F[o]<0;if(s==(F[o+st[a]]<0))continue;const u=st[(a+1)%3],w=st[(a+2)%3],A=M[o],B=M[o-u],C=M[o-u-w],D=M[o-w];if(A<0||B<0||C<0||D<0)continue;s?I.push(A,B,C,A,C,D):I.push(A,C,B,A,D,C)}}
 const n=P.length/3,Nn=new Float32Array(n*3),si=new Uint16Array(n*4),sw=new Float32Array(n*4),e=.006;
 for(let i=0;i<n;i++){const x=P[i*3],y=P[i*3+1],z=P[i*3+2];_v.set(bodySDF(x+e,y,z)-bodySDF(x-e,y,z),bodySDF(x,y+e,z)-bodySDF(x,y-e,z),bodySDF(x,y,z+e)-bodySDF(x,y,z-e)).normalize();Nn.set([_v.x,_v.y,_v.z],i*3);
  const W=[];BONES.forEach(([a,b],q)=>{const A=J[a],B=J[b];const side=q>=2&&q<14?(q%2?-1:1):0;if(side&&side*x<-.012)return;if(q>=2&&q<8&&y<1.22)return;if(q>=8&&q<14&&y>1.05)return;if(q<2&&Math.abs(x)>.3)return;if(q==14&&(y<1.44||Math.abs(x)>.14))return;
   const l=B.distanceToSquared(A),h=clamp(((x-A.x)*(B.x-A.x)+(y-A.y)*(B.y-A.y)+(z-A.z)*(B.z-A.z))/l,0,1),d=Math.hypot(x-lerp(A.x,B.x,h),y-lerp(A.y,B.y,h),z-lerp(A.z,B.z,h));const rad=q<2?.13:q==14?.08:.07;W.push([Math.pow(Math.max(d/rad,.15),-7),q])});
  W.sort((a,b)=>b[0]-a[0]);let s=0;for(let k=0;k<4;k++)s+=W[k]?.[0]||0;for(let k=0;k<4;k++){si[i*4+k]=W[k]?.[1]||0;sw[i*4+k]=(W[k]?.[0]||0)/s}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('rest',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(Nn,3));g.setAttribute('skinIndex',new THREE.BufferAttribute(si,4));g.setAttribute('skinWeight',new THREE.BufferAttribute(sw,4));g.setIndex(I);return g}
function plank(len,waist,tip,rise,thick,setback,n=56,m=6){ // sidecut board with rocker, faces +z
 const P=[],Uv=[],I=[],row=[];for(const top of[1,0]){for(let i=0;i<=n;i++){const t=i/n*2-1,z=t*len/2,a=Math.abs(t),r=len/2-(1-a)*len/2;const end=clamp((1-a)*len/2/(tip*.62),0,1),hw=(waist+(tip-waist)*Math.min(1,Math.pow(a/.84,2)))*.5*Math.sqrt(1-(1-end)*(1-end)),up=t<0?rise[0]:rise[1],lift=up*Math.pow(clamp((a-.72)/.28,0,1),2);
   for(let j=0;j<=m;j++){const s=j/m*2-1;P.push(s*hw,lift+(top?thick*(1-.35*Math.pow(Math.abs(s),6)):0),z);Uv.push((s*hw/tip)+.5,i/n)}}}
 const w=m+1,o=(n+1)*w;for(let i=0;i<n;i++){for(let j=0;j<m;j++){const a=i*w+j;I.push(a,a+w,a+1,a+1,a+w,a+w+1);I.push(o+a,o+a+1,o+a+w,o+a+1,o+a+w+1,o+a+w)}for(const j of[0,m]){const a=i*w+j,b=o+a;j?I.push(a,a+w,b,b,a+w,b+w):I.push(a,b,a+w,b,b+w,a+w)}}
 let g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(Uv,2));g.setIndex(I);g.computeVertexNormals();return g}
const R={J:Array.from({length:20},()=>new V3()),sbM:new THREE.Matrix4(),g:new THREE.Group(),p:{crouch:.35,lean:0,edge:0,yaw:0,brake:0,arms:0,tuck:0,air:0,grab:0,flail:0,bend:0,steer:0}};
function buildRider(scene){const S=(o,k='std')=>patch(new THREE.MeshStandardMaterial(o),k);scene.add(R.g);const sh=m=>{m.traverse(q=>{if(q.isMesh)q.castShadow=q.receiveShadow=true});return m};
 R.u={uPat:{value:new V3()},uSn:{value:0},uFP:{value:0}};for(const k of['uJ','uJ2','uPt','uPt2','uMk','uMk2','uGv','uBt'])R.u[k]={value:new THREE.Color()};
 const mat=patch(new THREE.MeshStandardMaterial({roughness:.8}),'body',{uniforms:R.u,vpars:'attribute vec3 rest;varying vec3 vR;',vert:[['uv_vertex','#include <uv_vertex>\nvR=rest;']],
  fpars:`varying vec3 vR;uniform vec3 uJ,uJ2,uPt,uPt2,uMk,uMk2,uGv,uBt,uPat;uniform float uSn,uFP;uniform sampler2D uNoise;float bR;float bH;
   float pat(float k,vec2 c){if(k<.5)return 0.;if(k<1.5)return smoothstep(1.300,1.303,c.y+.03*cos(c.x*8.));if(k<2.5)return step(.5,fract(c.y*9.));if(k<3.5){float n=texture2D(uNoise,c*.55).r*.65+texture2D(uNoise,c*1.3+.4).r*.35;return step(.51,n)*(.55+.45*step(.57,n));}if(k<4.5)return .5*(step(.5,fract(c.x*12.))+step(.5,fract(c.y*12.)));if(k<5.5)return step(1.12,c.y+c.x*.9);if(k<6.5)return smoothstep(.72,1.48,c.y);return step(c.y-floor(c.y*5.)/5.,.02+.34*abs(fract(c.x*5.)-.5));}`,
  frag:[['map_fragment',`vec3 p=vR;float ax=abs(p.x);if(uFP>2.5||uFP>.5&&(ax<.27||p.y<1.2||uFP>1.5&&ax>.603))discard;float ang=atan(p.z,p.x);vec2 bc=ax>.25&&p.y>1.2?vec2(p.y+p.z,1.30-(ax-.25)):vec2(p.x+p.z*.6,p.y);vec3 dark=vec3(.022,.024,.028);vec3 pants=mix(uPt,uPt2,uPat.y>.5&&uPat.y<1.5?smoothstep(.52,.523,p.y):pat(uPat.y,vec2(p.x+p.z*.6,p.y+(uPat.y>4.5&&uPat.y<5.5?.55:uPat.y>5.5&&uPat.y<6.5?.75:0.))));vec3 c;bR=.82;float seam=0.;
    float torso=step(ax,.30);float hem=.80+.012*sin(p.x*9.);
    vec4 nz=texture2D(uNoise,vec2(p.x+p.z,p.y)*1.3),ny=texture2D(uNoise,vec2(p.y+p.z*.7,p.x)*2.7);float fine=texture2D(uNoise,vec2(p.x+p.z,p.y)*14.).r;
    if(p.y<.175){c=uBt;bR=.55;if(p.y<.025)c=vec3(.012);seam=smoothstep(.006,.0,abs(p.y-.10))+smoothstep(.006,.0,abs(p.y-.14));}
    else if(ax>.725){c=uGv;bR=.6;seam=smoothstep(.005,.0,abs(ax-.735));}
    else if(p.y<hem){c=pants;seam=smoothstep(.004,.0,abs(p.z+.01))*step(.05,ax)*step(.13,ax);if(p.y<.21)c*=.7;}
    else if(p.y>1.505&&ax<.14){c=mix(uMk,uMk2,uPat.z>.5&&uPat.z<1.5?step(1.60,p.y):pat(uPat.z,vec2(p.x*2.+p.z,p.y*2.2-(uPat.z>4.5&&uPat.z<6.5?2.3:0.))));bR=.95;}
    else{c=uPat.x>.5&&uPat.x<1.5?mix(uJ,uJ2,pat(1.,p.xy)*step(ax,.2)):mix(uJ,uJ2,pat(uPat.x,uPat.x>4.5&&uPat.x<6.5?p.xy:bc));
     seam=smoothstep(.0035,.0,abs(p.y+.03*cos(p.x*8.)-1.30))*torso+smoothstep(.004,.0,ax)*step(0.,p.z)*1.5+smoothstep(.004,.0,abs(ax-.2))+smoothstep(.004,.0,abs(p.y-hem-.03))*torso;
     float pk=smoothstep(.004,.0,abs(abs(ax-.11)-.055+(p.y-.98)*.0))*step(.93,p.y)*step(p.y,.935);seam+=pk*.0;if(p.y<hem+.012)c*=.6;if(ax>.69)c=dark*1.4;}
    c*=.86+.28*fine;c*=1.-.32*clamp(seam,0.,1.);
    // cloth folds gather at joints
    float g=.35+1.1*exp(-pow((ax-.455)*9.,2.))*step(1.2,p.y)+.9*exp(-pow((p.y-.5)*7.,2.))+.9*exp(-pow((p.y-.24)*11.,2.))+.6*exp(-pow((p.y-1.05)*8.,2.))*torso;if(p.y<.175||ax>.725)g=.1;
    bH=(nz.g*.019+ny.r*.014)*g-.004*clamp(seam,0.,1.)+fine*.0006;
    float wv=sin(p.y*1500.)*sin((p.x+p.z)*1500.)*(1.-smoothstep(1.2,3.5,length(vViewPosition)));c*=1.+.10*wv;c*=mix(1.,.72,exp(-pow((ax-.17)*22.,2.))*step(p.y,1.36)*step(1.0,p.y));
    float sv=.42+(nz.r-.5)*1.7+(ny.r-.5)*1.5+(fine-.5)*.8,sn=smoothstep(0.,.20,sv-(1.-uSn))*step(.02,uSn);c=mix(c,vec3(.84,.88,.93),sn*.92);bR=mix(bR,.95,sn);bH+=sn*.004;diffuseColor.rgb=c;`],['roughnessmap_fragment','float roughnessFactor=bR;'],
   ['normal_fragment_maps',`{vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1);vec3 gr=sign(dt)*(dFdx(bH)*r1+dFdy(bH)*r2);normal=normalize(abs(dt)*normal-gr);}`]]});
 mat.defines={...mat.defines};
 const geo=bodyGeo(),me=new THREE.SkinnedMesh(geo,mat);me.frustumCulled=false;R.bones=BONES.map(()=>{const b=new THREE.Bone();b.matrixAutoUpdate=false;R.g.add(b);return b});
 const inv=BONES.map(([a,b],i)=>basis(J[a],J[b],HINT[i]).invert());R.g.add(me);R.me=me;me.bind(new THREE.Skeleton(R.bones,inv),new THREE.Matrix4());sh(me);
 // helmet, goggles, pack are rigid
 const hd=R.head=new THREE.Group();hd.matrixAutoUpdate=false;R.g.add(hd);const hm=R.hm=S({color:0x15191d,roughness:.32});const HG=R.helmetG=new THREE.Group();hd.add(HG);
 // helmet shell: open at the brow, down over the ears and round to the nape
 const DK=S({color:0x0c0e10,roughness:.85}),SM=S({color:0x25292d,roughness:.8}),HC=[0,.172,.004];
 const edge=a=>{const q=Math.abs(Math.atan2(Math.sin(a),Math.cos(a)));return lerp(lerp(.214,.104,sstep(.86,1.32,q)),.112,sstep(1.7,2.8,q))};
 const surf=(a,y,g=0)=>{const d=y-HC[1],k=d>0?Math.sqrt(Math.max(0,1-(d/.132)**2)):1-(d/.17)**2*.5;return v(Math.sin(a)*(.112*k+g),y,HC[2]+Math.cos(a)*(.133*k+g))};
 const grid=(n,m,f,mat)=>{const P=[],I=[];for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const p=f(i/n,j/m);P.push(p.x,p.y,p.z)}for(let j=0;j<m;j++)for(let i=0;i<n;i++){const q=j*(n+1)+i;I.push(q,q+n+1,q+1,q+1,q+n+1,q+n+2)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return new THREE.Mesh(g,mat)};
 const shellF=(g,dn)=>(u,w)=>{const a=u*6.28319+Math.PI,e=edge(a)-dn,top=HC[1]+.132,t=Math.sin(w*Math.PI/2),y=top-(top-e)*(1-Math.cos(w*Math.PI/2));const p=surf(a,Math.min(y,top-1e-5),g);if(w==0)p.set(0,top+g,HC[2]);return p};
 hm.side=THREE.DoubleSide;DK.side=SM.side=THREE.DoubleSide;HG.add(grid(72,26,shellF(0,0),hm),grid(60,20,shellF(-.007,.006),DK));
 {const c=[];for(let i=0;i<72;i++){const a=i/72*6.28319;c.push(surf(a,edge(a),-.001))}HG.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(c,true),180,.0052,8,true),hm))}
 for(const[x,z,l]of[[0,.045,.05],[0,-.035,.04],[.042,.03,.05],[-.042,.03,.05],[.042,-.045,.04],[-.042,-.045,.04]]){const Y=(x,z)=>HC[1]+.132*Math.sqrt(1-(x/.112)**2-(z/.133)**2),p=v(x,Y(x,z)-.0035,z+HC[2]),q=v(x,Y(x,z+.01)-.0035,z+.01+HC[2]),m=new THREE.Mesh(new THREE.CapsuleGeometry(.0062,l,4,10),DK);m.position.copy(p);m.quaternion.setFromUnitVectors(v(0,1,0),q.sub(p).normalize());HG.add(m)}
 // chin strap
 HG.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([v(.103,.112,.012),v(.088,.080,.034),v(.052,.046,.056),v(0,.034,.064),v(-.052,.046,.056),v(-.088,.080,.034),v(-.103,.112,.012)]),40,.0042,6),SM));
 // goggles: a curved lens in a frame that seals to the face; the strap runs back over the helmet
 const GO=(th,k,r)=>{const c=Math.cos(th),q=Math.sin(th),e=.55,s=Math.sign(c)*Math.pow(Math.abs(c),e)*k,t=Math.sign(q)*Math.pow(Math.abs(q),e)*k,a=s*1.08,y=.167+t*.041+.013*Math.exp(-((s/.2)**2))*Math.max(-t,0),z=r-.007*t*t;return v(Math.sin(a)*(.094+z),y,.010+Math.cos(a)*(.098+z))};
 R.lens=S({color:0xd9772a,metalness:1,roughness:.07,envMapIntensity:1.6});R.frame=S({color:0x0d0f11,roughness:.6});R.lens.side=R.frame.side=THREE.DoubleSide;
 hd.add(grid(64,12,(u,w)=>GO(-u*6.28319,w*.97,.022+.004*(1-w*w)),R.lens),grid(64,5,(u,w)=>GO(-u*6.28319,1+.05*Math.sin(w*3.1),lerp(.021,-.008,w)),R.frame));
 {const c=[];for(let i=0;i<64;i++)c.push(GO(i/64*6.28319,1,.021));hd.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(c,true),160,.0048,8,true),R.frame))}
 const band=(rx,rz,dy)=>grid(70,6,(u,w)=>{const a=1.02+u*(6.28319-2.04),y=lerp(.166,.182,Math.sin(u*Math.PI))+(w-.5)*.028,k=Math.min(1,Math.min(u,1-u)*9),o=.0035*Math.sqrt(Math.max(0,1-(2*w-1)**4)),p=rx?v(Math.sin(a)*(rx+o),y,.008+Math.cos(a)*(rz+o)):surf(a,y,.002+o),g=v(Math.sin(a)*(.109+o),y,.010+Math.cos(a)*(.113+o));p.lerpVectors(g,p,sstep(0,1,k));p.y+=-(dy||0)*-1;return p},SM);
 HG.add(band());
 {const B=R.beanie=new THREE.Group(),m=R.beanieM=S({color:0x15191d,roughness:.95});const g=new THREE.SphereGeometry(.119,36,24,0,6.2832,0,1.6),p=g.attributes.position;for(let i=0;i<p.count;i++){const a=Math.atan2(p.getZ(i),p.getX(i)),r=1+.012*Math.sin(a*36);p.setXYZ(i,p.getX(i)*r*.95,p.getY(i)*1.18,p.getZ(i)*r*1.04)}g.computeVertexNormals();const c=new THREE.Mesh(g,m);c.position.set(0,.185,.008);const f=new THREE.Mesh(new THREE.TorusGeometry(.112,.017,10,44).rotateX(Math.PI/2),m);f.scale.set(.95,1.5,1.05);f.position.set(0,.205,.008);const q=new THREE.Mesh(new THREE.IcosahedronGeometry(.036,2),m);q.position.set(0,.335,.008);B.add(c,f,q);B.position.y=.02;B.add(band(.0945,.1,-.02));hd.add(B)}
 sh(hd);
 const pk=R.pack=new THREE.Group();pk.matrixAutoUpdate=false;R.g.add(pk);{const g=new THREE.SphereGeometry(1,28,20),p=g.attributes.position;for(let i=0;i<p.count;i++){const f=(q,e)=>Math.sign(q)*Math.pow(Math.abs(q),e);p.setXYZ(i,f(p.getX(i),.45)*.135,f(p.getY(i),.5)*.205,f(p.getZ(i),.6)*.075)}g.computeVertexNormals();const b=new THREE.Mesh(g,R.packM=S({color:0x3c5a60,roughness:.85}));b.position.set(0,.17,-.185);pk.add(b);
  for(const s of[-1,1]){const t=new THREE.Mesh(new THREE.TorusGeometry(.15,.013,6,24,3.5),S({color:0x10171a,roughness:.9}));t.rotation.y=Math.PI/2;t.rotation.z=0;t.scale.set(1,1.1,1);t.position.set(s*.115,.2,-.03);t.rotation.set(0,-Math.PI/2,-.2);pk.add(t)}}sh(pk);
 const bind=()=>{const g=new THREE.Group(),b=S({color:0x111417,roughness:.45});const bx=(w,h,d,x,y,z,rx=0)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d,2,2,2),b);m.position.set(x,y,z);m.rotation.x=rx;g.add(m)};return[g,bx,b]};
 R.sb=new THREE.Group();{const b=new THREE.Mesh(plank(1.56,.25,.298,[.115,.115],.012),R.sbMat=S({map:artTex(false,gear(false).a),roughness:.24,side:THREE.DoubleSide},'stdm'));R.sb.add(b);
  for(const z of[.27,-.27]){const[g,bx,m]=bind();bx(.13,.022,.27,0,.022,.02);const hb=new THREE.Mesh(new THREE.CylinderGeometry(.075,.062,.24,16,1,true,Math.PI*.62,Math.PI*.76),m);m.side=THREE.DoubleSide;hb.position.set(0,.15,-.075);hb.rotation.x=.16;hb.rotation.order='YXZ';g.add(hb);
   for(const[y,zz,rr]of[[.075,.10,.062],[.135,.0,.078]]){const st=new THREE.Mesh(new THREE.TorusGeometry(rr,.013,6,18,Math.PI),m);st.position.set(0,y-.03,zz);st.rotation.x=-.5;g.add(st)}
   g.position.z=z;g.rotation.y=-Math.PI/2+(z>0?.26:-.12);g.name='b'+(z>0?'F':'B');R.sb.add(g)}}
 R.skMat=S({map:artTex(true,gear(true).a),roughness:.24,side:THREE.DoubleSide},'stdm');R.sk=[1,-1].map(s=>{const g=new THREE.Group();g.add(new THREE.Mesh(plank(1.76,.098,.132,[.05,.20],.014),R.skMat));const[q,bx]=bind();bx(.07,.03,.10,0,.03,.12);bx(.07,.05,.09,0,.04,-.15);bx(.05,.018,.34,0,.022,0);g.add(q);return g});
 R.poles=[0,1].map(()=>{const g=new THREE.Group(),m=S({color:0xb9c0c4,metalness:.7,roughness:.3}),d=S({color:0x111417,roughness:.7});const p=new THREE.Mesh(new THREE.CylinderGeometry(.008,.006,1.12,8).translate(0,-.5,0),m),h=new THREE.Mesh(new THREE.CylinderGeometry(.016,.014,.13,10).translate(0,.02,0),d),b=new THREE.Mesh(new THREE.CylinderGeometry(.045,.03,.012,14).translate(0,-.98,0),d);g.add(p,h,b);return g});
 for(const m of[R.sb,...R.sk,...R.poles]){sh(m);R.g.add(m)}}
const _a=new V3(),_b=new V3(),_c=new V3(),_d=new V3();
function ik(a,t,l1,l2,pole){const d=_a.subVectors(t,a);let L=d.length();const mx=(l1+l2)*.995;if(L>mx){t.copy(a).addScaledVector(d,mx/L);L=mx}d.normalize();const q=(l1*l1-l2*l2+L*L)/(2*L),h=Math.sqrt(Math.max(l1*l1-q*q,0));const p=_b.copy(pole).addScaledVector(d,-pole.dot(d)).normalize();return new V3().copy(a).addScaledVector(d,q).addScaledVector(p,h)}
const setB=(i,a,b,h)=>{R.J[SEG[i][0]].copy(a);R.J[SEG[i][1]].copy(b);basis(a,b,h,R.bones[i].matrix)};
// pose in rider space: +z travel, +y up, +x left
function poseRider(t,ski0,stance){const p=R.p,sit=p.sit,stand=p.stand,ski=ski0||sit||stand,cr=clamp(p.crouch,0,1.1),RZ=(x,y,z,a)=>v(x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a),z);
 const bs=p.bs||1,dig=-bs*p.brake*.40,by=p.brake*(ski?0:1.38)*bs-(ski?0:p.steer*.26*(1-p.brake))+(p.slide||0)+(sit?stance*Math.PI/2:0),B=new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(-(p.ol||0)*.34,by,p.edge*(1-p.brake),'ZYX')).multiply(new THREE.Matrix4().makeRotationZ(ski?0:dig));
 R.sb.visible=!ski0;R.sk.forEach(s=>s.visible=ski0);R.poles.forEach(s=>s.visible=ski0&&!sit&&!stand);R.pack.visible=!sit;
 const lift=p.air*.16*cr+p.grab*.12,lean=p.lean;B.setPosition(0,lift,sit?.45:0);const Fb=v(-stance,0,0);
 const F=ski?v(0,0,1):v(-stance,0,0);const h=lerp(.90,.50,cr)+lift*.35;const wob=Math.sin(t*2.1)*.006;
 const back=ski?-.13*cr:-.17*cr;const hip=RZ(F.x*back,h+wob,(ski?-.10*cr:0)-.24*p.brake,lean);if(sit)hip.set(0,.57+wob,-.02);if(stand)hip.set(0,.93+wob,0);
 const yawTo=(d,a)=>v(d.x*Math.cos(a)+d.z*Math.sin(a),0,-d.x*Math.sin(a)+d.z*Math.cos(a));
 const tw=stance; // rotation from facing sideways toward travel
 const fl=(k,s)=>p.flail*Math.sin(t*9*s+k)*.45;
 const pf=ski?yawTo(F,-lean*.35+p.yaw):yawTo(F,tw*.35+p.yaw*.6),cf=ski?yawTo(F,-lean*.55+p.yaw*1.5):yawTo(F,tw*(.75+.38*(p.fp||0))+p.yaw*1.3);
 const tl=lean*(ski?.35:.5),bend=(ski?.30+.55*cr+p.tuck*.5:.18+.52*cr)+p.bend+fl(1,.7)-(sit?.32:stand?.2:0);
 const up1=RZ(0,1,0,tl).addScaledVector(pf,bend*.55);up1.z-=.10*p.brake;up1.normalize();const up2a=RZ(0,1,0,tl*.6).addScaledVector(cf,bend);up2a.z+=.12*p.brake;const up2=up2a.normalize();
 const sp=hip.clone().addScaledVector(up1,.17),nk=sp.clone().addScaledVector(up2,.38);setB(0,hip,sp,pf);setB(1,sp,nk,cf);
 const lf=new V3().crossVectors(up1,pf).normalize(),lc=new V3().crossVectors(up2,cf).normalize();
 // head looks down the line
 const look=v((ski?-p.steer*.35:-p.steer*.3)+(p.lkx||0),-.12+(p.lky||0),1).normalize();if(p.flail>.3)look.copy(cf);const hu=v(0,1,0).addScaledVector(up2,.6).addScaledVector(look,.12).normalize();const he=nk.clone().addScaledVector(hu,.24);setB(14,nk,he,look);R.head.matrix.copy(R.bones[14].matrix).multiply(_m.makeScale(1.07,1.07,1.07)).multiply(_m.makeTranslation(0,-.03,0));R.pack.matrix.copy(R.bones[1].matrix);
 for(const s of[1,-1]){const L=s>0,o=L?0:1;
  // legs. snowboard: rider's left foot leads when stance=1
  const an=v(),toe=v(),fz=s*stance*.27;let foot;
  if(stand){an.set(s*.12,.12,-.02);toe.set(s*.14,.07,.15);if(ski0){const g=R.sk[o];g.matrixAutoUpdate=false;g.matrix.makeRotationX(-Math.PI/2).setPosition(.62+s*.07,.95,-.55)}else{R.sb.matrixAutoUpdate=false;R.sb.matrix.makeRotationX(-Math.PI/2).setPosition(.55,.85,-.55)}}
  else if(ski0){const wedge=0,hy=1.32*bs*p.brake,g=R.sk[o];const ex=s*(.115+.05*p.brake+.03*Math.abs(p.edge)),tz=(s*p.steer>0?-1:1)*-.07*Math.min(1,Math.abs(p.edge)*2);const rel=(s*lean>0?1:0)*Math.abs(Math.sin(lean))*.0;
   const q=new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(fl(s,.6)*.6+(p.air?-.06:0),hy,p.edge*(1-p.brake)+dig+fl(s*2,.5)*.5,'YXZ'));q.setPosition(ex*Math.cos(hy),lift+rel,tz*(1-p.brake)-ex*Math.sin(hy)+(sit?.45:0));g.matrixAutoUpdate=false;g.matrix.copy(q);foot=q;an.set(0,.135,-.02).applyMatrix4(q);toe.set(0,.10,.15).applyMatrix4(q)}
  else{an.set(-Fb.x*.02,.128,fz).applyMatrix4(B);const ta=s*stance>0?.26:-.12;toe.set(Fb.x*Math.cos(ta)*.17-Fb.x*.02,.092,fz+Math.sin(ta)*.17).applyMatrix4(B);R.sb.matrixAutoUpdate=false;R.sbM.copy(B);R.sb.matrix.copy(B).multiply(_m.makeRotationY(stance>0?0:Math.PI));}
  const hp=hip.clone().addScaledVector(lf,s*.1);const fd=toe.clone().sub(an).normalize();const pole=fd.clone().addScaledVector(up1,.25);if(sit)pole.copy(fd).multiplyScalar(.5).add(v(0,1,0));if(!ski)pole.z+=s*stance*.28;const kn=ik(hp,an,.432,.402,pole);
  setB(8+o,hp,kn,fd);setB(10+o,kn,an,fd);setB(12+o,an,toe,RZ(0,1,0,p.edge));
  // arms
  const sh=nk.clone().addScaledVector(up2,-.075).addScaledVector(lc,s*.185);let hand,pole2;const sw=Math.sin(t*1.7+s)*.02;
  if(ski){hand=hip.clone().add(v(s*(.36+p.arms*.22)+ -lean*.12,.16+.12*p.arms+sw+.08*s*Math.sign(-lean)*Math.min(1,Math.abs(lean)),.34-.1*p.arms));if(p.tuck>0)hand.lerp(nk.clone().add(v(s*.12,-.16,.42)),p.tuck);pole2=v(s*.7,-.5,-.6);if(sit)hand=hip.clone().add(v(s*.2,.2+sw*.3,.36));if(stand)hand=hip.clone().add(v(s*.3,-.02+sw*.4,.08))}
  else{const ld=s*stance>0;hand=ld?sh.clone().add(v(F.x*.10,-.27+.16*p.arms+sw,.36)):sh.clone().add(v(F.x*.16,-.30+.22*p.arms+sw,-.30-.06*p.arms));hand.addScaledVector(F,p.steer*(ld?.08:-.05));if(p.tuck>0)hand.lerp(hip.clone().add(v(F.x*.28,.12,s*stance*.2)),p.tuck*.7);
   if(p.grab>0&&!ld){hand.lerp(v(F.x*.15,.03,.06).applyMatrix4(B),p.grab)}else if(p.grab>0)hand.lerp(sh.clone().add(v(-F.x*.2,.32,.38)),p.grab*.8);pole2=v(-F.x*.6,-.5,ld?-.1:-.4)}
  if(ski&&p.grab>0){if(s>0)hand.lerp(v(.16,.08,.38).applyMatrix4(R.sk[0].matrix),p.grab);else hand.lerp(sh.clone().add(v(-.45,.3,0)),p.grab*.8)}
  // flips: throw the arms up off the lip, then hold the shins
  if(p.set>.01)hand.lerp(nk.clone().addScaledVector(up2,.40).addScaledVector(lc,s*.25).addScaledVector(cf,.20),p.set*.85*(1-p.grab));
  if(p.ft>.01)hand.lerp(kn.clone().addScaledVector(lf,s*.07).addScaledVector(fd,.09).add(v(0,-.05,0)),p.ft*.9*(1-p.grab));
  if(p.push>.01){const c=hip.clone().addScaledVector(pf,.36).addScaledVector(lf,s*.24);c.y=.07;hand.lerp(c,p.push)}
  if(p.fp>0){const q=1-(p.grab>0&&(ski?s>0:s*stance<0)?p.grab:0),ld=s*stance>0,st=p.steer,sw=st-(p.sw||0),bob=.012*Math.sin(t*3.1+s*1.4)+.02*Math.sin(t*1.3+s),up=.11*p.arms*p.air+.12*s*lean-(p.rv?.45:0);
   // skis: hands ahead, the outside one pushes on, the inside one drops and reaches for the pole plant. Board: side on, lead arm down the hill, back arm out over the toes
   if(ski){const inn=-s*st;hand.lerp(nk.clone().add(v(s*(.27+.10*p.arms*p.air-.09*p.tuck)-st*.10-sw*.08,-.20+bob+up-.055*Math.max(0,inn)+.035*Math.max(0,-inn)+.05*p.tuck,.47+.07*Math.max(0,-inn)+.16*Math.max(0,-s*sw))),p.fp*q);pole2=v(s*.8,-.7,-.25)}
   else if(ld){hand.lerp(nk.clone().add(v(-F.x*.13-st*.17-sw*.12,-.165+bob+up-.05*Math.abs(st)+.05*p.tuck,.56-.04*Math.abs(st))),p.fp*q);pole2=v(-F.x*.55,-.85,-.1)}
   else{hand.lerp(nk.clone().add(v(F.x*(.35+.08*p.air*p.arms)-st*.10+sw*.10,-.19+bob+up+.08*st*F.x*-1,.36+.05*st*F.x*-1-.10*p.tuck)),p.fp*q);pole2=v(F.x,-.55,-.5)}}
  if(p.flail>0)hand.add(v(fl(s*3,1.3),fl(s+5,1.1)+.25*p.flail,fl(s*2+1,.9)));
  const wr=hand,el=ik(sh,wr,.27,.255,pole2),fi=wr.clone().addScaledVector(_c.subVectors(wr,el).normalize(),.14);setB(2+o,sh,el,pole2);setB(4+o,el,wr,pole2);setB(6+o,wr,fi,pole2);
  if(ski0){const g=R.poles[o],pd=v(s*.10,-.62,-.75-.6*p.tuck).add(v(fl(s,1),0,fl(s*2,1))).normalize();const c=wr.clone().lerp(fi,.55);g.matrixAutoUpdate=false;basis(c,c.clone().sub(pd),v(0,0,1),g.matrix)}}}
