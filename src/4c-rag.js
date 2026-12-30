/* ---------- wipeouts: a jointed body solved as linked particles ---------- */
const SEG=[[0,1],[1,2],[12,14],[13,15],[14,16],[15,17],[16,18],[17,19],[4,6],[5,7],[6,8],[7,9],[8,10],[9,11],[2,3]];
const RAD=[.13,.13,.12,.14,.11,.11,.07,.07,.07,.07,.05,.05,.10,.10,.06,.06,.05,.05,.04,.04,.03,.03],IW=[.35,.35,.35,.55,.5,.5,.9,.9,1,1,1.2,1.2,.6,.6,1,1,1.1,1.1,1.3,1.3,1,1];
// 1 = big cartwheeling wipeouts, 0 = just sit down in the snow
const DRAMA=.25;
const Rag={on:0,t:0,up:0,still:0,slow:0,x:[],v:[],q:[],c:[],gear:[],N:[],D:[],hits:[],m:0,snow:0,touch:0,cd:0};
for(let i=0;i<22;i++){Rag.x.push(new V3());Rag.v.push(new V3());Rag.q.push(new V3());Rag.N.push(new V3());Rag.D.push(0)}
const _r1=new V3(),_r2=new V3(),_r3=new V3(),_r4=new V3(),_rq=new THREE.Quaternion(),_rs=new V3();
function ragWorld(out){R.g.updateMatrix();for(let i=0;i<20;i++)out[i].copy(R.J[i]).applyMatrix4(R.g.matrix);if(!G.ski){const l=.76*R.sb.children[0].scale.z*G_LEAD();for(const s of[0,1])out[20+s].set(0,.05,s?-l:l).applyMatrix4(R.sbM).applyMatrix4(R.g.matrix)}}
const G_LEAD=()=>1;
function ragStart(kind){const{x,v,c}=Rag;ragWorld(x);Rag.np=G.ski?20:22;c.length=0;const d=(a,b)=>x[a].distanceTo(x[b]),fix=(a,b)=>{const q=d(a,b);c.push([a,b,q,q,1])},lim=(a,b,lo,hi=9)=>c.push([a,b,Math.min(lo,d(a,b)),Math.max(hi,d(a,b)),1]),soft=(a,b,k)=>{const q=d(a,b);c.push([a,b,q,q,k])};
 for(const s of SEG)fix(...s);for(const s of[[0,4],[0,5],[4,5],[1,4],[1,5],[2,12],[2,13],[12,13],[1,12],[1,13]])fix(...s);
 for(const s of[[4,12],[5,13],[4,13],[5,12]])lim(...s,.36,.66);lim(0,2,.42);lim(3,12,.2,.38);lim(3,13,.2,.38);lim(3,1,.46);lim(6,7,.16);
 for(const k of[0,1]){lim(4+k,8+k,.36);lim(12+k,16+k,.2);lim(6+k,12+k,.24);lim(6+k,3,.28);lim(6+k,10+k,.36,.52);lim(16+k,1,.2);lim(16+k,0,.2);lim(8+k,0,.36);lim(14+k,18+k,.3);soft(4+k,8+k,.02);soft(12+k,16+k,.015);soft(16+k,0,.006)}soft(3,1,.03);
 if(G.ski)lim(8,9,.13);else{const B=[8,9,10,11,20,21];for(let i=0;i<6;i++)for(let j=i+1;j<6;j++)fix(B[i],B[j])}
 // the way you go down depends on what stopped you
 const N=P.n,sp=P.vel.length(),dir=_r1.copy(P.vel);if(sp<1)dir.copy(P.f);dir.normalize();const roll=_r2.crossVectors(kind=='air'?P.up:N,dir).normalize(),w=new V3();
 const S=(Math.random()<.5?-1:1);if(kind=='edge')w.copy(roll).multiplyScalar(clamp(sp*.17,1.2,3.4)).addScaledVector(N,S*sp*.05);else if(kind=='hard')w.copy(roll).multiplyScalar(clamp(sp*.12,.6,2.2)).addScaledVector(dir,S*1.2);else if(kind=='slip')w.copy(dir).multiplyScalar(-(Rag.sg||1)*(2.4+Math.random()*.9)).addScaledVector(roll,.5+sp*.05).addScaledVector(N,S*.8);else if(kind=='hit')w.copy(roll).multiplyScalar(1.5).addScaledVector(N,S*3);
 else w.copy(roll).multiplyScalar(P.flipV*.6+sp*.05).addScaledVector(P.up,P.spinV*.7);
 w.multiplyScalar(DRAMA);
 for(let i=0;i<Rag.np;i++){const low=i>=8&&i<12||i>=20;v[i].crossVectors(w,_r3.subVectors(x[i],x[0])).add(P.vel).add(_r3.set(Math.random()-.5,-Math.random()*.6,Math.random()-.5).multiplyScalar(.2+sp*.02));
  if(kind=='edge'&&low)v[i].multiplyScalar(lerp(1,.62,DRAMA));if(kind=='hard'&&low){const q=v[i].dot(N);if(q<0)v[i].addScaledVector(N,-q)}}
 if(kind!='air')for(let i=0;i<Rag.np;i++){const q=v[i].dot(N);if(q>.2)v[i].addScaledVector(N,.2-q)}
 Rag.gear=[];if(G.ski)for(const o of[...R.sk,...R.poles]){const m=new THREE.Matrix4().multiplyMatrices(R.g.matrix,o.matrix),g={o,p:new V3(),q:new THREE.Quaternion(),v:new V3(),w:new V3(),pole:R.poles.includes(o)};m.decompose(g.p,g.q,_rs);g.v.copy(P.vel).multiplyScalar(.7+Math.random()*.2).add(_r3.set(Math.random()*2-1,.4+Math.random()*.9,Math.random()*2-1));g.w.set(Math.random()*4-2,Math.random()*4-2,Math.random()*4-2);Rag.gear.push(g)}
 // whatever you fall beside is solid too
 {const st=stripAt(P.pos);Rag.rl=(st?.rails||[]).filter(r=>r.dir&&Math.hypot((r.a[0]+r.b[0])/2-P.pos.x,(r.a[2]+r.b[2])/2-P.pos.z)<34).map(r=>({r,hl:Math.hypot(r.dir.x,r.dir.z)}))}
 Rag.k=kind;Rag.fd=(Rag.fd||new V3()).copy(P.vel).addScaledVector(N,-P.vel.dot(N));if(kind=='slip')Rag.fd.normalize().multiplyScalar(.6).addScaledVector(_r3.set(P.f.z,0,-P.f.x),Rag.sg||1);Rag.fd.normalize();
 Rag.on=1;Rag.t=Rag.still=Rag.m=0;Rag.slow=0;Rag.snow=Math.min(1,Rag.snow+.1);Rag.hits=[...(Trees.hit||[]).map(t=>({x:t.x,z:t.z,r:.2+t.s*.012,top:t.y+t.s*.8})),...Solid.near.filter(o=>!o.o).flatMap(o=>o.ax==o.bx?[{x:o.ax,z:o.az,r:o.r,top:o.top}]:[.14,.86].map(k=>({x:lerp(o.ax,o.bx,k),z:lerp(o.az,o.bz,k),r:.12,top:o.top}))),...rocks.hit.map(t=>({x:t.x,z:t.z,y:t.y,r:t.s*.8,rock:1,top:t.y+t.s*.8}))].filter(t=>Math.hypot(t.x-P.pos.x,t.z-P.pos.z)<34)}
function ragStep(dt,I){const{x,v,q,c,N,D,np}=Rag,S=G.S;Rag.t+=dt;Rag.cd-=dt;let touch=0;
 for(let i=0;i<np;i++){const h=groundH(x[i].x,x[i].z);if(x[i].y-h<RAD[i]+.5+Math.abs(v[i].y)*dt*2)groundN(x[i].x,x[i].z,N[i],.3);else N[i].set(0,1,0);D[i]=x[i].x*N[i].x+h*N[i].y+x[i].z*N[i].z}
 const near=Rag.hits.filter(t=>Math.hypot(t.x-x[0].x,t.z-x[0].z)<t.r+2.6),n=Math.max(2,Math.ceil(dt/.0045)),h=dt/n,dig=1.45+Rag.t*.6,sink=.06;
 const rl=(Rag.rl||[]).filter(({r})=>{const t=(x[0].x-r.a[0])*r.dir.x+(x[0].z-r.a[2])*r.dir.z;return t>-3&&t<r.L+3&&Math.abs((x[0].x-r.a[0])*r.dir.z-(x[0].z-r.a[2])*r.dir.x)<4});
 // reflexes: the hands shoot out toward the snow, then the body goes loose
 if(Rag.t<.75&&Rag.k!='hard')for(const i of[16,17]){_r3.copy(x[i-4]).addScaledVector(Rag.fd,.40).addScaledVector(N[0],-.26).sub(x[i]);const a=Math.min(9,_r3.length()*34)*dt*(1-Rag.t/.75)*4;_r3.normalize();v[i].addScaledVector(_r3,a);v[1].addScaledVector(_r3,-a*.12)}
 // keep the shoulders above the hips, so you slide out instead of going over your head
 {const e=.12-_r3.subVectors(x[1],x[0]).normalize().dot(N[0]);if(e>0){const a=Math.min(1,e)*30*dt;for(const i of[1,2,3])v[i].addScaledVector(N[0],a);for(const i of[0,4,5])v[i].addScaledVector(N[0],-a*.8)}}
 // once the tumble dies down: head up, swing the feet around downhill and dig in to stop
 if(Rag.t>.5&&Rag.touch>1){const s0=P.vel.length();if(s0>1.5){_r3.copy(P.vel).divideScalar(s0);const a=9*dt*Math.min(1,s0/5)*clamp((Rag.t-.5)*2,0,1);for(const i of[8,9])v[i].addScaledVector(_r3,a);for(const i of[2,12,13])v[i].addScaledVector(_r3,-a*.67)}v[3].addScaledVector(N[3],9*dt);v[2].addScaledVector(N[2],2*dt)}
 for(let s=0;s<n;s++){
  for(let i=0;i<np;i++){q[i].copy(x[i]);v[i].y-=9.81*h;x[i].addScaledVector(v[i],h)}
  for(let k=0;k<9;k++){for(const[a,b,lo,hi,st]of c){_r1.subVectors(x[b],x[a]);const L=_r1.length()||1e-5,t=L<lo?lo:L>hi?hi:L;if(t===L)continue;const e=(L-t)/L*st/(IW[a]+IW[b]);x[a].addScaledVector(_r1,e*IW[a]);x[b].addScaledVector(_r1,-e*IW[b])}
   if(k%3==0){_r1.subVectors(x[4],x[5]);_r2.subVectors(x[1],x[0]);_r4.crossVectors(_r1,_r2).normalize();for(const o of[0,1]){const e=-.09-_r3.subVectors(x[6+o],x[4+o]).dot(_r4);if(e>0){x[6+o].addScaledVector(_r4,e*.5);x[8+o].addScaledVector(_r4,e*.25);x[0].addScaledVector(_r4,-e*.12);x[1].addScaledVector(_r4,-e*.12)}}}
   if(k%3==0)for(const o of[0,1]){_r1.subVectors(x[10+o],x[8+o]).normalize();_r2.addVectors(x[4+o],x[8+o]).multiplyScalar(.5);const e=.03-_r3.subVectors(x[6+o],_r2).dot(_r1);if(e>0){x[6+o].addScaledVector(_r1,e*.6);x[4+o].addScaledVector(_r1,-e*.2);x[8+o].addScaledVector(_r1,-e*.2)}
    if(!G.ski&&k==0){boardUp(x,_r4);const y=_r3.subVectors(x[6+o],x[8+o]).dot(_r4);if(y<.2)x[6+o].addScaledVector(_r4,(.2-y)*.5)}}}
  for(let i=0;i<np;i++){const p=x[i];for(const t of near){if(p.y>t.top)continue;const dx=p.x-t.x,dz=p.z-t.z,dy=t.rock?p.y-t.y:0,l=Math.hypot(dx,dy,dz),r=t.r+RAD[i];if(l<r&&l>1e-4){const k=(r-l)/l;p.x+=dx*k;p.z+=dz*k;p.y+=dy*k}}
   for(const{r,hl}of rl){const ax=p.x-r.a[0],az=p.z-r.a[2],t=(ax*r.dir.x+az*r.dir.z)/(hl*hl);if(t<0||t>r.L)continue;const f=r.K.f(t/r.L,r.L),o=(ax*r.dir.z-az*r.dir.x)/hl-f[1],top=r.a[1]+r.dir.y*t+f[0]+RAD[i]*.8,w=r.K.c+RAD[i]*.8,e=top-p.y;if(Math.abs(o)>=w||e<=0||e>(r.box?r.y+.6:.34))continue;const sd=w-Math.abs(o);if(e<sd+.05)p.y+=e;else{const g=(o<0?-1:1)*sd/hl;p.x+=r.dir.z*g;p.z-=r.dir.x*g}if(Rag.cd<=0&&v[i].length()>2){SND.clink();Rag.cd=.2;G.shake=Math.max(G.shake||0,.3)}}
   const pen=D[i]+RAD[i]-sink-p.dot(N[i]);const vn0=v[i].dot(N[i]);if(pen>0)p.addScaledVector(N[i],pen);
   v[i].subVectors(p,q[i]).divideScalar(h);
   if(pen>0){touch++;let vn=v[i].dot(N[i]);const cap=.04*Math.max(-vn0,0)+.12;if(vn>cap)v[i].addScaledVector(N[i],cap-vn),vn=cap;_r1.copy(v[i]).addScaledVector(N[i],-vn);const sp=_r1.length(),lim=i>=8&&i<12||i>15,mu=(lim&&sp>3.5?.56:.47)*dig,cut=Math.min(sp,mu*pen/h*.8+sp*sp*.02*h);if(sp>1e-4)v[i].addScaledVector(_r1,-cut/sp);
    if(vn0<-2.6&&s==0){const k=Math.min(4,-vn0*.6);for(let a=0;a<k;a++)puff(p.x,p.y,p.z,v[i].x*.5+(Math.random()-.5)*3,Math.random()*-vn0*.55,v[i].z*.5+(Math.random()-.5)*3,a%3?.02+Math.random()*.03:.12+Math.random()*.2,a%3?.95:.4);if(i<6&&Rag.cd<=0){SND.thud(clamp(-vn0/22,.06,.5));G.shake=Math.max(G.shake||0,Math.min(.3,-vn0/40));Rag.cd=.3;Rag.snow=Math.min(1,Rag.snow+.05)}}
    else if(s==0&&sp>4&&Math.random()<sp*.009)puff(p.x,p.y,p.z,v[i].x*.7+(Math.random()-.5)*2,.6+Math.random()*sp*.16,v[i].z*.7+(Math.random()-.5)*2,Math.random()<.4?.12+Math.random()*.2:.025,.4)}}}
 // a body is heavy and loose: on the snow it soaks up spin and never springs back into the air
 {_r1.set(0,0,0);_r2.set(0,0,0);let m=0;for(let i=0;i<np;i++){const k=1/IW[i];_r1.addScaledVector(v[i],k);_r2.addScaledVector(N[i],k);m+=k}_r1.divideScalar(m);_r2.normalize();const tc=touch>0;if(tc)Rag.gt=.35;else Rag.gt=Math.max(0,(Rag.gt||0)-dt);const vn=_r1.dot(_r2),cut=Rag.gt>0&&vn>.25?.25-vn:0,fresh=clamp(1.5-Rag.t,0,1),cap=Math.min(4,1.5+_r1.length()*.2),dm=Math.exp(-(tc?lerp(5,3,fresh):.9)*dt);
  for(let i=0;i<np;i++){_r3.subVectors(v[i],_r1).multiplyScalar(dm);const l=_r3.length();if(tc&&l>cap)_r3.multiplyScalar(cap/l);v[i].addVectors(_r1,_r3);if(cut)v[i].addScaledVector(_r2,cut)}}
 for(const g of Rag.gear)gearStep(g,dt);
 {P.vel.set(0,0,0);let m=0;for(let i=0;i<20;i++){const k=1/IW[i];P.vel.addScaledVector(v[i],k);m+=k}P.vel.divideScalar(m)}P.pos.copy(x[0]);P.pos.y-=.12;Rag.touch=touch/n;P.air=touch==0;const sp=P.vel.length();Rag.m+=sp*dt;
 Rag.still=sp<1.1&&touch?Rag.still+dt:0;const armor=Bag.up[7]*.06;if(Rag.still>.35-armor*.5||Rag.t>6||(Rag.t>.9-armor*1.6&&sp<9&&(I.jump||I.up)))ragUp()}
function gearStep(g,dt){g.v.y-=9.81*dt;g.p.addScaledVector(g.v,dt);const a=g.w.length();if(a>.01){_rq.setFromAxisAngle(_r1.copy(g.w).divideScalar(a),a*dt);g.q.premultiply(_rq)}
 const h=groundH(g.p.x,g.p.z)+.03;if(g.p.y<h){g.p.y=h;groundN(g.p.x,g.p.z,_r2);const vn=g.v.dot(_r2);if(vn<0)g.v.addScaledVector(_r2,-vn*1.25);g.v.multiplyScalar(Math.exp(-(g.pole?3:1.5)*dt));g.w.multiplyScalar(Math.exp(-7*dt));_r1.set(0,1,0).applyQuaternion(g.q);_r3.copy(_r2);if(g.pole)_r3.copy(_r1).addScaledVector(_r2,-_r1.dot(_r2)).normalize();_rq.setFromUnitVectors(_r1,_r3);_rq.slerp(new THREE.Quaternion(),Math.exp(-8*dt));g.q.premultiply(_rq)}}
function ragUp(){Rag.from=Rag.x.map(q=>q.clone());$('#msg').classList.remove('on');let x=P.pos.x,z=P.pos.z;const all=[...(Trees.hit||[]),...rocks.hit];for(let k=0;k<16&&all.some(t=>Math.hypot(t.x-x,t.z-z)<1.5+(t.s<4?t.s:0));k++){x+=Math.cos(k*2.4)*(.6+k*.25);z+=Math.sin(k*2.4)*(.6+k*.25)}
 const st=stripAt({x,z}),yaw=st&&st.kind!='pipe'?Math.atan2(st.dx,st.dz):downhill(x,z);const ti=P.ti;spawn(x,z,yaw,true);P.ti=ti;P.last=null;Rag.on=2;Rag.up=0;Rag.dur=1.35-Bag.up[7]*.12}
function boardUp(X,o){const z=_rs.subVectors(X[8],X[9]).multiplyScalar(P.stance).normalize();_r1.subVectors(X[10],X[8]).add(X[11]).sub(X[9]);_r1.multiplyScalar(-P.stance);_r1.addScaledVector(z,-_r1.dot(z)).normalize();return o.crossVectors(z,_r1).normalize()}
const _L=Array.from({length:22},()=>new V3());
function ragPose(X){const L=_L;for(let i=0;i<20;i++)L[i].subVectors(X[i],P.pos);R.g.position.copy(P.pos);R.g.quaternion.identity();
 const left=new V3().subVectors(L[4],L[5]),up=new V3().subVectors(L[1],L[0]),fr=new V3().crossVectors(left,up),f2=new V3().crossVectors(new V3().subVectors(L[12],L[13]),new V3().subVectors(L[2],L[1]));
 setB(0,L[0],L[1],fr);setB(1,L[1],L[2],f2);setB(14,L[2],L[3],f2);R.head.matrix.copy(R.bones[14].matrix).multiply(_m.makeScale(1.07,1.07,1.07)).multiply(_m.makeTranslation(0,-.03,0));R.pack.matrix.copy(R.bones[1].matrix);
 for(const o of[0,1]){const fd=new V3().subVectors(L[10+o],L[8+o]);setB(8+o,L[4+o],L[6+o],fd);setB(10+o,L[6+o],L[8+o],fd);setB(12+o,L[8+o],L[10+o],new V3().subVectors(L[6+o],L[8+o]));
  const pl=new V3().addVectors(L[12+o],L[16+o]).multiplyScalar(-.5).add(L[14+o]);if(pl.length()<.03)pl.addScaledVector(f2,-.2/(f2.length()||1));setB(2+o,L[12+o],L[14+o],pl);setB(4+o,L[14+o],L[16+o],pl);setB(6+o,L[16+o],L[18+o],pl)}
 if(!G.ski){const y=boardUp(X,new V3()),z=new V3().subVectors(L[8],L[9]).multiplyScalar(P.stance).normalize();const x=new V3().crossVectors(y,z).normalize();const tilt=.12;y.applyAxisAngle(z,tilt*P.stance);x.applyAxisAngle(z,tilt*P.stance);const m=new THREE.Matrix4().makeBasis(x,y,z);m.setPosition(new V3().addVectors(L[8],L[9]).multiplyScalar(.5).addScaledVector(y,-.128));R.sbM.copy(m);R.sb.matrix.copy(m).multiply(_m.makeRotationY(P.stance>0?0:Math.PI))}
 }
function ragGear(k,tgt){for(let i=0;i<Rag.gear.length;i++){const g=Rag.gear[i],p=g.p.clone(),q=g.q.clone();if(tgt){const tp=new V3(),tq=new THREE.Quaternion();tgt[i].decompose(tp,tq,_rs);p.lerp(tp,k);p.y+=Math.sin(k*3.14)*.35;q.slerp(tq,k)}g.o.matrixAutoUpdate=false;g.o.matrix.compose(p.sub(P.pos),q,_rs.set(1,1,1))}}
const _T=Array.from({length:22},()=>new V3()),_X=Array.from({length:22},()=>new V3());
function ragAnimate(dt){R.g.updateMatrix();
 if(Rag.on==1){ragPose(Rag.x);ragGear(0);if(Rag.touch>1&&P.last&&P.vel.length()>.6)stamp(P.last.x,P.last.z,P.pos.x,P.pos.z,.26*Math.min(1,.45+Rag.t*.9),.9*Math.min(1,.25+Rag.t*1.6));return}
 const k=sstep(0,.56,Rag.up/Rag.dur);ragWorld(_T);const tg=Rag.gear.map(g=>new THREE.Matrix4().multiplyMatrices(R.g.matrix,g.o.matrix));
 for(let i=0;i<22;i++){const e=clamp(k*1.35-(i<4||i>11&&i<20?.35:.1)*(1-k),0,1);_X[i].lerpVectors(Rag.from[i],_T[i],sstep(0,1,e))}
 if(k<.97)for(let n=0;n<8;n++)for(const[a,b,lo,hi,st]of Rag.c){if(st<1)continue;_r1.subVectors(_X[b],_X[a]);const L=_r1.length()||1e-5,t=L<lo?lo:L>hi?hi:L;if(t!==L){const e=(L-t)/L*.5*(1-k*k);_X[a].addScaledVector(_r1,e);_X[b].addScaledVector(_r1,-e)}}
 for(let i=0;i<20;i++)_X[i].y=Math.max(_X[i].y,groundH(_X[i].x,_X[i].z)+RAD[i]*.7);ragPose(_X);ragGear(k,tg)}
