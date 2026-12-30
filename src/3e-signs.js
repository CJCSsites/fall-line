/* ---------- trail signs where runs split, and riding from one run onto the next ---------- */
const LEVEL=['Easy','Intermediate','Hard','Extra hard','Park','Lift','Trees'];
const Signs={hash:new Map(),all:[],live:[],cx:1e9,cz:1e9};
const canRide=t=>t.kind!='free'&&t.kind!='pipe';
function heading(p,i,n=5){const a=p[Math.max(0,i-n)],b=p[Math.min(p.length-1,i+n)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[(b[0]-a[0])/l,(b[1]-a[1])/l]}
function trailsNear(x,z,r,f){const a=Math.floor(x/30),b=Math.floor(z/30),m=Math.ceil(r/30);for(let j=-m;j<=m;j++)for(let i=-m;i<=m;i++){const c=Signs.hash.get((a+i)+','+(b+j));if(c)for(const[t,k]of c){const d=Math.hypot(t.pts[k][0]-x,t.pts[k][1]-z);if(d<=r)f(t,k,d)}}}
function planSigns(){const H=Signs.hash=new Map(),F=Signs.all=[];W.signClear=new Set();for(const t of W.trails){t.forks=[];if(!canRide(t))continue;t.pts.forEach((p,i)=>{const k=Math.floor(p[0]/30)+','+Math.floor(p[1]/30);H.has(k)?H.get(k).push([t,i]):H.set(k,[[t,i]])})}
 const NR=26,LEFT=9,ev=[];
 for(const A of W.trails){if(!canRide(A))continue;const n=A.pts.length,run=new Map(),end=(B,r)=>{run.delete(B);if(B.pts.length-1-r.j<LEFT)return;ev.push({A,i:r.i,B,j:r.j})};
  for(let i=0;i<n;i++){const near=new Map();trailsNear(A.pts[i][0],A.pts[i][1],NR,(t,k,d)=>{if(t!=A&&(!near.has(t)||near.get(t)[1]>d))near.set(t,[k,d])});
   for(const[B,[k]]of near)run.set(B,{i,j:k});for(const[B,r]of[...run])if(i-r.i>2)end(B,r)}
  for(const[B,r]of[...run])end(B,r);
  // several runs leaving close together share one sign
  const E=ev.splice(0).sort((a,b)=>a.i-b.i);while(E.length){const g=[E.shift()];while(E.length&&E[0].i-g[0].i<6)g.push(E.shift());const i=g[0].i,h=heading(A.pts,i),O=[];const put=(t,k)=>{const q=t.pts[Math.min(k+8,t.pts.length-1)],p=t.pts[k],dx=q[0]-p[0],dz=q[1]-p[1],a=Math.atan2(h[0]*dz-h[1]*dx,dx*h[0]+dz*h[1]);if(Math.abs(a)<2.45&&!O.some(o=>o.t==t))O.push({t,k,a})};
   if(n-1-i>=LEFT)put(A,i);for(const e of g)put(e.B,e.j);if(!O.length||O.length==1&&O[0].t==A)continue;
   O.sort((a,b)=>(b.t==A)-(a.t==A)||b.t.len-a.t.len);O.length=Math.min(O.length,4);O.sort((a,b)=>a.a-b.a);
   for(const o of O)o.dir=o.a<-.24?-1:o.a>.24?1:0;if(O.length>1){const c=O.map(o=>o.dir);if(c.every(d=>d==c[0])){O[0].dir=c[0]==-1?-1:c[0]==1?0:-1;O[O.length-1].dir=c[0]==-1?0:1}}
   const key=O.map(o=>o.t.name+o.dir).join('|');let f=F.find(q=>q.key==key&&Math.hypot(q.p[0]-A.pts[i][0],q.p[1]-A.pts[i][1])<55);if(!f){f={key,p:A.pts[i],h,O,A,i};placeSign(f);F.push(f)}A.forks.push({i,f})}
  A.next=!!A.forks.some(q=>q.i>=n-9&&q.f.O.some(o=>o.t!=A))}
 return F.length}
// stand the sign in the wedge between the runs, or at the edge when there is no room
function placeSign(f){const{A,i,h}=f;let best=null;const free=(x,z)=>{let d=99;trailsNear(x,z,40,(t,k,q)=>{d=Math.min(d,q-t.w)});return d};
 const tryAt=(x,z,c)=>{const s=c-Math.min(free(x,z),6)*4;if(STRIPS.some(q=>stripUV(q,x,z,_uv)))return;if(!best||s<best.s)best={s,x,z}};
 if(f.O.length>1)for(let k=2;k<8;k++)for(let m=0;m+1<f.O.length;m++){const a=f.O[m],b=f.O[m+1],p=a.t.pts[Math.min(a.k+k,a.t.pts.length-1)],q=b.t.pts[Math.min(b.k+k,b.t.pts.length-1)];if(Math.hypot(p[0]-q[0],p[1]-q[1])>a.t.w+b.t.w+11){tryAt((p[0]+q[0])/2,(p[1]+q[1])/2,k*1.2);break}}
 for(const s of[1,-1])for(const e of[12,0,25])for(const o of[3,6,10])tryAt(f.p[0]+h[0]*e-h[1]*(A.w+o+2.5)*s,f.p[1]+h[1]*e+h[0]*(A.w+o+2.5)*s,12+o*.5);
 if(!best)best={x:f.p[0]-h[1]*(A.w+3),z:f.p[1]+h[0]*(A.w+3)};f.x=best.x;f.z=best.z;const s=A.pts[Math.max(0,i-5)];f.yaw=Math.atan2(s[0]-f.x,s[1]-f.z);
 // keep trees from hiding it
 for(let q=-.12;q<=2.6;q+=.08)for(const o of[-8,-3,3,8]){const x=lerp(f.x,s[0],q)+Math.cos(f.yaw)*o,z=lerp(f.z,s[1],q)-Math.sin(f.yaw)*o;W.signClear.add(Math.floor(x/7)+','+Math.floor(z/7))}}
const DGLYPH=(x,d,cx,cy,r)=>{x.beginPath();const dia=(a,s)=>{x.moveTo(a,cy-s);x.lineTo(a+s*.72,cy);x.lineTo(a,cy+s);x.lineTo(a-s*.72,cy);x.closePath()};if(d==0)x.arc(cx,cy,r*.86,0,7);else if(d==1)x.rect(cx-r*.8,cy-r*.8,r*1.6,r*1.6);else if(d==2)dia(cx,r*1.08);else if(d==4)x.ellipse(cx,cy,r,r*.6,0,0,7);else if(d==6){for(const[a,w]of[[-1,.5],[-.45,.72],[.1,.95]]){x.moveTo(cx,cy+a*r);x.lineTo(cx+w*r,cy+(a+.72)*r);x.lineTo(cx-w*r,cy+(a+.72)*r);x.closePath()}x.rect(cx-r*.14,cy+r*.8,r*.28,r*.3)}else if(d==5){x.rect(cx-r,cy-r,r*2,r*.2);x.rect(cx-r*.1,cy-r,r*.2,r*.9);x.rect(cx-r*.75,cy-r*.15,r*1.5,r*.18);x.rect(cx-r*.75,cy-r*.15,r*.18,r*1.05);x.rect(cx+r*.57,cy-r*.15,r*.18,r*1.05);x.rect(cx-r*.75,cy+r*.45,r*1.5,r*.45)}else{dia(cx-r*.68,r*.98);dia(cx+r*.68,r*.98)}x.fill()};
function signTexture(f){const RH=150,PW=1024,c=document.createElement('canvas');c.width=PW;c.height=RH*f.O.length;const x=c.getContext('2d');x.textBaseline='middle';f.O.forEach((o,k)=>{const y=k*RH,d=o.t.diff,m=y+RH/2;x.fillStyle='#f4f6f5';x.fillRect(0,y,PW,RH);x.fillStyle=DIFF[d][1];x.fillRect(7,y+7,PW-14,RH-14);
  x.fillStyle=x.strokeStyle='#fff';x.lineWidth=19;x.lineCap=x.lineJoin='round';const right=o.dir>0,ax=right?PW-76:76;x.save();x.translate(ax,m);x.rotate(o.dir*.96);x.beginPath();x.moveTo(0,50);x.lineTo(0,-46);x.moveTo(-36,-12);x.lineTo(0,-50);x.lineTo(36,-12);x.stroke();x.restore();
  const gx=right?92:210;DGLYPH(x,d,gx,m,50);const tx=gx+76,mw=(right?PW-150:PW-30)-tx;x.textAlign='left';let s=86;do{x.font=`700 ${s}px Bahnschrift,"DIN Alternate",sans-serif`;s-=3}while(x.measureText(o.t.name).width>mw&&s>30);x.fillText(o.t.name,tx,m-20,mw);x.font='600 42px Bahnschrift,"DIN Alternate",sans-serif';x.fillText(o.sub||LEVEL[d]+(o.t.kind=='trees'?', trees':o.t.mogul?', moguls':''),tx,m+48,mw)});
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}
let signPost,signBack;
function makeSign(f){const g=new THREE.Group(),n=f.O.length,w=11.2,h=1.65*n,y=groundH(f.x,f.z);signPost=signPost||patch(new THREE.MeshStandardMaterial({color:0x5d432c,roughness:.9}),'std');signBack=signBack||patch(new THREE.MeshStandardMaterial({color:0x7a5a3b,roughness:.85}),'std');
 const map=signTexture(f),fm=patch(new THREE.MeshStandardMaterial({map,color:0xc4c4c4,roughness:.8,emissive:0xffffff,emissiveMap:map,emissiveIntensity:.09+.3*WX.night}),'signm');const add=(ge,m,X,Y,Z)=>{const q=new THREE.Mesh(ge,m);q.position.set(X,Y,Z);q.castShadow=q.receiveShadow=true;g.add(q)};
 const b=2;add(new THREE.PlaneGeometry(w,h),fm,0,b+h/2,.075);add(new THREE.BoxGeometry(w+.1,h+.1,.12),signBack,0,b+h/2,0);
 for(const s of[-1,1]){const px=f.x+Math.cos(f.yaw)*4.2*s,pz=f.z-Math.sin(f.yaw)*4.2*s,lo=groundH(px,pz)-y-.4,hi=b+h+.18;add(new THREE.CylinderGeometry(.13,.15,hi-lo,10),signPost,4.2*s,(hi+lo)/2,-.14);add(new THREE.SphereGeometry(.13,10,6,0,6.3,0,1.6).scale(1.7,.8,1.7),signSnow(),4.2*s,hi,-.14)}
 add(new THREE.BoxGeometry(w+.16,.09,.24),signSnow(),0,b+h+.09,0);g.position.set(f.x,y,f.z);g.rotation.y=f.yaw;return g}
let _sn;const signSnow=()=>_sn=_sn||patch(new THREE.MeshStandardMaterial({color:0xf0f4f8,roughness:.9}),'std');
function dropSign(s){s.g.parent?.remove(s.g);s.g.traverse(o=>{o.geometry?.dispose();if(o.material?.map){o.material.map.dispose();o.material.dispose()}})}
function resetSigns(){Signs.live.forEach(dropSign);Signs.live=[];Signs.cx=1e9}
// only the closest signs exist, one new one per frame at most
function updateSigns(x,z){if(Math.hypot(x-Signs.cx,z-Signs.cz)>25){Signs.cx=x;Signs.cz=z;Signs.want=Signs.all.map(f=>[Math.hypot(f.x-x,f.z-z),f]).filter(q=>q[0]<900).sort((a,b)=>a[0]-b[0]).slice(0,24).map(q=>q[1]);Signs.live=Signs.live.filter(s=>Signs.want.includes(s.f)||(dropSign(s),false))}
 const f=Signs.want?.find(f=>!Signs.live.some(s=>s.f==f));if(f){const g=makeSign(f);scene.add(g);Signs.live.push({f,g})}}
// which run is the rider on now
function whereTo(){const t=G.trail;if(!canRide(t))return null;const h=[P.f.x,P.f.z];let b=null;trailsNear(P.pos.x,P.pos.z,34,(q,k,d)=>{if(q==t||q.pts.length-1-k<4)return;const e=heading(q.pts,k,3),c=e[0]*h[0]+e[1]*h[1];if(c<.2)return;const s=d-c*10;if(!b||s<b.s)b={s,t:q,k,d}});return b}
function ridePart(){const t=G.trail,n=t.pts.length-1;return clamp(((P.ti||0)-(G.ti0||0))/n,0,1)}
function moveOnto(b){const o=G.trail;(G.rode=G.rode||[]).push({t:o,f:ridePart()});G.wrap=G.did=null;G.prevT=o;G.prevAt=G.t;G.trail=b.t;P.ti=G.ti0=b.k;Resort.gate(b.t,true);toast(`Now on ${b.t.name}. ${DIFF[b.t.diff][0]}, ${LEVEL[b.t.diff].toLowerCase()}.`)}
function forkHud(){const el=$('#fork'),t=G.trail,i=P.ti||0;if(G.did==t&&!G.lift&&!G.line&&!G.wrap&&!P.crash)return guideHud(el);if(G.line)return;let q=null;if(t.forks&&!P.crash&&!G.lift&&!G.wrap){q=t.forks.find(q=>i>=q.i-20&&i<=q.i+1);if(t.lf&&i>=t.lf.i-9&&(!q||i>=t.lf.i-2))q=t.lf}const C=t.cuts&&!P.crash&&!G.lift&&!G.wrap?t.cuts.find(c=>i>=c.i-16&&i<=c.i+2):null,H=t.hits&&!P.crash&&!G.lift&&!G.wrap?t.hits.find(c=>i>=c.i-13&&i<=c.i+1):null,fk=(q?.f.key||'')+(C?C.f.key:'')+(H?H.key:'');cutRide();if(fk==G.fk)return;G.fk=fk;const rows=[...(q?q.f.O:[]),...(C?C.f.O:[]),...(H?H.O:[])];el.replaceChildren();el.hidden=!rows.length;for(const o of rows){const r=document.createElement('div');r.style.background=DIFF[o.t.diff][1];r.innerHTML=`<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" style="transform:rotate(${o.dir*55}deg)"><path fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" d="M12 20V4M5.500 10.500 12 4l6.500 6.500"/></svg><i aria-hidden="true">${[...'●■◆◆⬮▲🌲'][o.t.diff]}${o.t.diff==3?'◆':''}</i><b></b><span></span>`;r.children[2].textContent=o.t.name;r.children[3].textContent=o.sub||LEVEL[o.t.diff]+(o.t.kind=='trees'?', trees':'');r.setAttribute('aria-label',`${o.dir<0?'Left':o.dir>0?'Right':'Straight'}: ${o.t.name}, ${o.sub||LEVEL[o.t.diff]}`);el.append(r)}}
