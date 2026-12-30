/* ---------- solid things: nothing on the hill can be ridden through ---------- */
// each one is an upright capsule: a line from a to b on the map, a radius, and the height it reaches
const Solid={near:[],cx:1e9,cz:1e9,gates:[],poles:[]};
function solidList(x,z){const L=Solid.near=[],R=48,ok=(a,b)=>Math.abs(a-x)<R&&Math.abs(b-z)<R,post=(a,b,r,h,n,o)=>{if(ok(a,b)){const y=groundH(a,b);L.push({ax:a,az:b,bx:a,bz:b,r,y,top:y+h,n,o})}};
 for(const f of Signs.all)if(ok(f.x,f.z)){const c=Math.cos(f.yaw)*5.6,s=Math.sin(f.yaw)*5.6,y=groundH(f.x,f.z);L.push({ax:f.x-c,az:f.z+s,bx:f.x+c,bz:f.z-s,r:.2,y,top:y+2.1+1.65*f.O.length,n:'trail sign'})}
 for(const p of Resort.towers||[])post(p[0],p[2],p[3],30,'lift tower');for(const p of Resort.posts||[])post(p[0],p[1],p[2],5,'lift station');
 for(const p of Resort.qposts||[])post(p[0],p[1],.05,1.2,'lift line post');for(const o of FIX.lamps)post(o.x,o.z,.16,11,'light pole');for(const o of FIX.guns)post(o.x,o.z,.32,4.2,'snow gun');
 for(const g of Solid.gates)post(g[0],g[1],.13,5.6,'gate post');
 for(const s of STRIPS){for(const q of s.rings||[])for(const e of[-1,1]){const v=q.v+(q.R+.12)*e;post(s.x+s.dx*q.u+s.dz*v,s.z+s.dz*q.u-s.dx*v,.09,q.h+1.5,'fire ring')}}
 for(const p of Solid.poles)if(!p.down)post(p[0],p[1],.04,1.9,'marker',p)}
function solidHit(dt){const x=P.pos.x,z=P.pos.z;if(Math.hypot(x-Solid.cx,z-Solid.cz)>8){Solid.cx=x;Solid.cz=z;solidList(x,z)}
 const sp=P.vel.length();
 for(const o of Solid.near){const ex=o.bx-o.ax,ez=o.bz-o.az,l=ex*ex+ez*ez,t=l?clamp(((x-o.ax)*ex+(z-o.az)*ez)/l,0,1):0,dx=x-o.ax-ex*t,dz=z-o.az-ez*t,d=Math.hypot(dx,dz),r=o.r+.24;if(d>=r||P.pos.y>o.top-.1||P.pos.y<o.y-3)continue;
  // slope markers are thin bamboo: they knock flat and cost you some speed
  if(o.o){if(o.o.down)continue;o.o.down=Math.atan2(P.vel.x,P.vel.z);Resort.redo?.();SND.thud(.3);if(sp>3){P.vel.multiplyScalar(.86);P.unst=Math.max(P.unst||0,.45)}continue}
  const nx=d>1e-4?dx/d:-P.f.x,nz=d>1e-4?dz/d:-P.f.z,into=-(P.vel.x*nx+P.vel.z*nz);if(into>4.2){crash('You hit a '+o.n,'hit');return true}
  P.pos.x=o.ax+ex*t+nx*(r+.01);P.pos.z=o.az+ez*t+nz*(r+.01);if(into>0){P.vel.x+=nx*into*1.15;P.vel.z+=nz*into*1.15;if(into>1.5){SND.thud(.4);P.unst=Math.max(P.unst||0,.5)}}}
 // low branches drag on you and dump their snow
 for(const t of Trees.hit||[]){const d=Math.hypot(t.x-P.pos.x,t.z-P.pos.z);if(d<Math.min(1.5,t.s*.1)&&P.pos.y<t.y+t.s*.5&&sp>2){P.vel.multiplyScalar(Math.exp(-1.1*dt));Rag.snow=Math.min(1,Rag.snow+dt*.9);if(Math.random()<dt*40)puff(P.pos.x+(Math.random()-.5),P.pos.y+1+Math.random(),P.pos.z+(Math.random()-.5),P.vel.x*.4,-.4,P.vel.z*.4,.14,.3)}}
 return false}
// the sides and back of rails and boxes, when you are riding on the snow next to them
function jibSide(st){if(!st?.rails||P.railC>0||P.rail)return false;for(const r of st.rails){const hl=Math.hypot(r.dir.x,r.dir.z),ax=P.pos.x-r.a[0],az=P.pos.z-r.a[2],t=(ax*r.dir.x+az*r.dir.z)/(hl*hl);if(t<.35||t>r.L+.15)continue;const sf=r.K.f(clamp(t/r.L,0,1),r.L),o=(ax*r.dir.z-az*r.dir.x)/hl-sf[1],w=r.K.c+.2;if(Math.abs(o)>=w)continue;const top=r.a[1]+r.dir.y*Math.min(t,r.L)+sf[0];if(P.pos.y>top-.3)continue;
  const sv=(P.vel.x*r.dir.z-P.vel.z*r.dir.x)/hl,s=Math.sign(o)||-Math.sign(sv)||1;if(-sv*s>4.2){crash('You hit the '+(r.K.n||(r.box?'box':'rail')).toLowerCase(),'hit');return true}
  const m=(w-Math.abs(o)+.01)*s;P.pos.x+=r.dir.z/hl*m;P.pos.z-=r.dir.x/hl*m;if(sv*s<0){P.vel.x-=r.dir.z/hl*sv*1.15;P.vel.z+=r.dir.x/hl*sv*1.15;if(Math.abs(sv)>1.2){SND.clink();P.unst=Math.max(P.unst||0,.5)}}}
 return false}
