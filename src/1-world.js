import * as THREE from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';
import {Pass} from 'three/addons/postprocessing/Pass.js';
import {mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';
const V3=THREE.Vector3,$=s=>document.querySelector(s);
const clamp=(x,a,b)=>x<a?a:x>b?b:x,lerp=(a,b,t)=>a+(b-a)*t,sstep=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const damp=(a,b,k,dt)=>lerp(a,b,1-Math.exp(-k*dt));
const hash=(x,y,s=0)=>{let h=Math.imul(x|0,374761393)^Math.imul(y|0,668265263)^Math.imul(s|0,1274126177);h=Math.imul(h^(h>>>13),1274126177);h^=h>>>16;h=Math.imul(h,2246822519);return((h^(h>>>13))>>>0)/4294967296};
// periodic gradient noise
function pnoise(x,y,p,s){const xi=Math.floor(x),yi=Math.floor(y),fx=x-xi,fy=y-yi,m=a=>((a%p)+p)%p;
 const g=(i,j)=>{const a=hash(m(xi+i),m(yi+j),s)*6.28318;return Math.cos(a)*(fx-i)+Math.sin(a)*(fy-j)};
 const u=fx*fx*fx*(fx*(fx*6-15)+10),v=fy*fy*fy*(fy*(fy*6-15)+10);
 return lerp(lerp(g(0,0),g(1,0),u),lerp(g(0,1),g(1,1),u),v)*1.5}

/* ---------- real-world data ---------- */
const DEM=(z,x,y)=>`https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${z}/${x}/${y}.png`;
const IMG=(z,x,y)=>`https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless-2020_3857/default/g/${z}/${y}/${x}.jpg`;
const W={k:1,built:false};       // world: near/far height grids
async function getBitmap(url){for(let i=0;i<6;i++){try{const r=await fetch(url);if(r.ok)return await createImageBitmap(await r.blob(),{colorSpaceConversion:'none',premultiplyAlpha:'none'});if(r.status==404||r.status==403)return null}catch(e){}await new Promise(r=>setTimeout(r,350*(i+1)))}return null}
// web version: mountain shapes and pictures saved beside the page (m/). Heights are stored as differences from the neighbours, low bytes above high bytes
const PACK=window.PACKED;
async function packGrid(k,n,q,ce,ci,S,tick){const[e,i]=await Promise.all([getBitmap(`m/${k}-${n}e.png`),getBitmap(`m/${k}-${n}i.jpg`)]);if(!e)throw new Error('elevation');if(i)ci.drawImage(i,0,0);
 const c=document.createElement('canvas');c.width=S;c.height=S*2;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(e,0,0);const d=x.getImageData(0,0,S,S*2).data,v=new Int32Array(S*S),h=new Float32Array(S*S),H=S*S*4;
 for(let j=0,k=0;j<S;j++)for(let i=0;i<S;i++,k++){const u=d[k*4]|d[H+k*4]<<8,r=u&1?-(u+1)/2:u/2;v[k]=r+(i?j?v[k-1]+v[k-S]-v[k-S-1]:v[k-1]:j?v[k-S]:0);h[k]=v[k]/q}
 for(let t=0;t<n*n*2;t++)tick();return h}
async function loadGrid(lat,lon,z,n,tick){
 const N=2**z,fx=(lon+180)/360*N,r=lat*Math.PI/180,fy=(1-Math.log(Math.tan(r)+1/Math.cos(r))/Math.PI)/2*N;
 const h0=(n-1)/2,tx=Math.floor(fx)-h0,ty=Math.floor(fy)-h0,S=n*256,s=40075016.686*Math.cos(r)/N/256;
 const cv=()=>{const c=document.createElement('canvas');c.width=c.height=S;return c.getContext('2d',{willReadFrequently:true})};
 const ce=cv(),ci=cv();ci.fillStyle='#8a9088';ci.fillRect(0,0,S,S);ce.fillStyle='rgb(128,0,0)';ce.fillRect(0,0,S,S);
 let bad=0;const jobs=[],pk=PACK?spotAt(lat,lon):-1,ph=pk>=0&&await packGrid(pk,n,n==7?4:2,ce,ci,S,tick);
 if(!ph)for(let j=0;j<n;j++)for(let i=0;i<n;i++){const X=((tx+i)%N+N)%N,Y=ty+j;if(Y<0||Y>=N)continue;
  jobs.push(async()=>{const b=await getBitmap(DEM(z,X,Y));if(b)ce.drawImage(b,i*256,j*256);else bad++;tick()},async()=>{const b=await getBitmap(IMG(z,X,Y));if(b)ci.drawImage(b,i*256,j*256);tick()})}
 let q=0;await Promise.all(Array.from({length:12},async()=>{while(q<jobs.length)await jobs[q++]()}));
 if(bad>n*n*.6)throw new Error('elevation');
 const d=ph?null:ce.getImageData(0,0,S,S).data,h=ph||new Float32Array(S*S);
 if(!ph)for(let i=0;i<h.length;i++)h[i]=d[i*4]*256+d[i*4+1]+d[i*4+2]/256-32768;
 // sample i sits at world x0+i*s (origin = requested point)
 return{n:S,s,h,x0:-(fx-tx)*256*s+s/2,z0:-(fy-ty)*256*s+s/2,img:ci,half:S*s/2}}
// survey seams leave thin void trenches or walls: bridge any that both sides disagree with
function mendGrid(g){const n=g.n,h=g.h;for(let pass=0;pass<2;pass++)for(const w of[4,9,16])for(const st of[1,n]){const o=h.slice(),lim=w*g.s*2.2;for(let j=w;j<n-w;j++)for(let i=w;i<n-w;i++){const k=j*n+i,a=o[k-st*w],b=o[k+st*w];if(o[k]<Math.min(a,b)-lim||o[k]>Math.max(a,b)+lim)h[k]=(a+b)/2}}}
function blurGrid(g,times){const n=g.n;for(let t=0;t<times;t++){for(const st of[1,n]){const o=g.h.slice();for(let i=st;i<o.length-st;i++)g.h[i]=(o[i-st]+2*o[i]+o[i+st])*.25}}}
function classify(g,sea,tl){ // forest / water masks out of the satellite picture
 const n=g.n,d=g.img.getImageData(0,0,n,n).data,f=new Float32Array(n*n),m=new Uint8Array(n*n*4);
 for(let i=0;i<n*n;i++){const r=d[i*4],G=d[i*4+1],b=d[i*4+2],l=(r+G+b)/3;
  f[i]=(1-sstep(58,92,l))*sstep(-2,7,G-r)*sstep(-3,5,G-b)*(1-sstep(tl-150,tl+100,g.h[i]));
  const wt=g.h[i]<=.5&&sea?(1-sstep(80,120,l)):0;if(sea&&g.h[i]<0)g.h[i]=0;m[i*4+1]=wt*255;if(wt)f[i]=0}
 const o={h:f,n};blurGrid(o,2);for(let i=0;i<n*n;i++){m[i*4]=o.h[i]*255;m[i*4+3]=255}
 g.forest=o.h;g.mask=m}
// survey data is smooth at ~30 m; restore ribs and gullies on faces that are really steep
function crags(g,oct){const n=g.n,o=g.h.slice();for(let j=2;j<n-2;j++)for(let i=2;i<n-2;i++){const k=j*n+i,sx=(o[k+2]-o[k-2])/(4*g.s),sz=(o[k+2*n]-o[k-2*n])/(4*g.s),sl=Math.hypot(sx,sz),a=sstep(.5,1.05,sl);if(a<=0)continue;
  const x=g.x0+i*g.s,z=g.z0+j*g.s,y=o[k];let h=0;for(const[w,m]of oct){const e=pnoise((x+y*.35)/w+500,(z-y*.35)/w+500,4096,80+w|0);h+=(1-2.6*Math.abs(e))*m}g.h[k]+=a*h}}
function gridCubic(g,x,z,o){const n=g.n,px=(x-g.x0)/g.s,pz=(z-g.z0)/g.s,ix=Math.floor(px),iz=Math.floor(pz),a=px-ix,b=pz-iz;
 const a2=a*a,a3=a2*a,b2=b*b,b3=b2*b;
 const w0=(1-3*a+3*a2-a3)/6,w1=(4-6*a2+3*a3)/6,w2=(1+3*a+3*a2-3*a3)/6,w3=a3/6,v=[(1-3*b+3*b2-b3)/6,(4-6*b2+3*b3)/6,(1+3*b+3*b2-3*b3)/6,b3/6];
 const wr=g.wrap,c=wr?q=>((q%n)+n)%n:q=>clamp(q,0,n-1),i0=c(ix-1),i1=c(ix),i2=c(ix+1),i3=c(ix+2);let h=0;
 for(let j=0;j<4;j++){const r=c(iz-1+j)*n;h+=v[j]*(w0*g.h[r+i0]+w1*g.h[r+i1]+w2*g.h[r+i2]+w3*g.h[r+i3])}return h}
const gridAt=(a,g,x,z)=>{const i=clamp(Math.round((x-g.x0)/g.s),0,g.n-1),j=clamp(Math.round((z-g.z0)/g.s),0,g.n-1);return a[j*g.n+i]};
// snow surface drifts, shared by physics and graphics
const DET={n:256,s:.5,x0:0,z0:0,wrap:true,h:new Float32Array(65536)};
for(let j=0;j<256;j++)for(let i=0;i<256;i++){const u=i/256,v=j/256;DET.h[j*256+i]=.16*pnoise(u*9,v*9,9,1)+.085*pnoise(u*21,v*21,21,2)+.03*pnoise(u*50,v*50,50,3)}
const KICK=[];const KL=14;
function kickH(x,z){let h=0;for(const k of KICK){const dx=x-k.x,dz=z-k.z,u=dx*k.dx+dz*k.dz;if(u<-KL||u>1)continue;const v=Math.abs(dx*k.dz-dz*k.dx);if(v>4.6)continue;
 const t=(u+KL)/KL;h+=k.h*(u<0?t*t:1-sstep(0,.9,u))*(1-sstep(3.1,4.6,v))}return h}
function baseH(x,z){const g=W.near,d=Math.max(Math.abs(x-W.cx),Math.abs(z-W.cz)),m=sstep(.8*g.half,.96*g.half,d);
 return m<=0?gridCubic(g,x,z):m>=1?gridCubic(W.far,x,z):lerp(gridCubic(g,x,z),gridCubic(W.far,x,z),m)}
const mogulH=(x,z)=>{const s=Math.sin((x*.8+z*.6)*.84+.9*Math.sin(x*.11+z*.07))*Math.sin((z*.8-x*.6)*.84+.9*Math.sin(z*.09-x*.05));return .34*(s+.3*s*s-.1)};
const groundB=(x,z)=>{const g=groomAt(x,z);return baseH(x,z)+(1-.85*Math.min(g,1))*(gridCubic(DET,x,z)+2.4*gridCubic(DET,(x*.8+z*.6)/3.4,(z*.8-x*.6)/3.4))+kickH(x,z)+(g>1.15?mogulH(x,z)*sstep(1.15,1.85,g):0)};
const groundH=(x,z)=>{for(const s of STRIPS)if(stripUV(s,x,z,_uv))return stripH(s,_uv[0],_uv[1]);return groundB(x,z)};
function groundN(x,z,o,e=.45){const a=groundH(x-e,z),b=groundH(x+e,z),c=groundH(x,z-e),d=groundH(x,z+e);return o.set(a-b,2*e,c-d).normalize()}
function trace(x,z,maxLen){ // roll a virtual ball down the hill
 const g=W.near,S=30;let dx=0,dz=0,h=baseH(x,z),h0=h,score=0,len=0,first=0,hx=0,hz=0,slow=0;
 while(len<maxLen){const e=25,gx=baseH(x-e,z)-baseH(x+e,z),gz=baseH(x,z-e)-baseH(x,z+e),l=Math.hypot(gx,gz)||1e-6;
  dx=dx*.55+gx/l*.45;dz=dz*.55+gz/l*.45;const m=Math.hypot(dx,dz)||1;x+=dx/m*S;z+=dz/m*S;
  if(Math.max(Math.abs(x-W.cx),Math.abs(z-W.cz))>g.half*.78)break;
  const n=baseH(x,z),dr=h-n,deg=Math.atan(dr/S)*57.3;h=n;len+=S;
  if(len<=S){hx=dx/m;hz=dz/m}if(len<=180)first+=dr;
  if(deg<4){if(++slow>4)break}else slow=0;
  score+=deg>38?-dr*.6:deg>8?dr:dr*.3;if(gridAt(g.forest,g,x,z)>.5)score-=dr*.35;if(gridAt(g.mask.w||(g.mask.w=g.water()),g,x,z)>0)break}
 const f=Math.atan(first/180)*57.3;if(f<9||f>34)score*=.3;return{score,drop:h0-h,len,hx,hz,end:h}}
function findRun(){const g=W.near;g.water=()=>{const w=new Uint8Array(g.n*g.n);for(let i=0;i<w.length;i++)w[i]=g.mask[i*4+1];return w};
 let best=null;const R=Math.min(2800,g.half*.5);
 for(let z=-R;z<=R;z+=110)for(let x=-R;x<=R;x+=110){const r=Math.hypot(x,z);if(r>R)continue;const t=trace(x,z,3600);t.score*=1-.35*r/R;if(!best||t.score>best.score)best=Object.assign(t,{x,z})}return best}
async function loadWorld(lat,lon,prog,runs,lifts){W.liftData=lifts||[];
 const zn=Math.cos(lat*Math.PI/180)>.5?14:13;let c=0;const tick=()=>prog(++c/260*.84,c<100?'Downloading real elevation and satellite data':'Mapping the surrounding range');
 const[near,far]=await Promise.all([loadGrid(lat,lon,zn,7,tick),loadGrid(lat,lon,zn-2,9,tick)]);W.runs=runs||[];W.noruns=!runs;
 W.near=near;W.far=far;W.cx=near.x0+near.half;W.cz=near.z0+near.half;W.k=1;W.built=false;
 const here=gridCubic(near,0,0),sea=here>-20;mendGrid(near);mendGrid(far);const tl=4600-Math.max(0,Math.abs(lat)-28)*85;classify(near,sea,tl);classify(far,sea,tl);blurGrid(near,1);crags(near,[[150,9],[62,4.2],[30,1.6]]);crags(far,[[900,42],[380,24],[150,9]]);
 prog(.86,'Scouting the mountain');await new Promise(r=>setTimeout(r,20));
 let run=findRun();
 if(run.score<170){const k=clamp(230/Math.max(run.score,1),1,3);if(run.score*k>=170){W.k=k;blurGrid(near,3);for(const g of[near,far])for(let i=0;i<g.h.length;i++)g.h[i]=(g.h[i]-here)*k+here}
  else{W.built=true;for(const g of[near,far]){for(let j=0;j<g.n;j++)for(let i=0;i<g.n;i++){const x=g.x0+i*g.s,z=g.z0+j*g.s,r=Math.hypot(x,z);if(r>5200)continue;
    const a=Math.atan2(z,x),q=Math.min(r/900,1),n=pnoise(x/900+50,z/900+50,512,4)+.5*pnoise(x/380+90,z/380+90,512,5)+.22*pnoise(x/150+90,z/150+90,512,6),rd=.5+.5*Math.cos(a*5+n*1.5);
    g.h[j*g.n+i]+=820*Math.exp(-((r/1500)**1.35))*(1+q*(.28*n+.22*(rd-.5)));}
    for(let i=0;i<g.n*g.n;i++)if(g.mask[i*4+1]&&g.h[i]>4)g.mask[i*4+1]=0}}
  delete near.mask.w;run=findRun()}
 W.run=run;prog(.89,'Cutting trails, the park and the halfpipe');await new Promise(r=>setTimeout(r,20));W.y0=baseH(run.x,run.z);W.lat=lat;W.lon=lon;planResort();return run}
