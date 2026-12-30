/* ---------- gear, wallet, upgrades ---------- */
const store=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem('fallline_'+k));localStorage.setItem('fallline_'+k,JSON.stringify(v))}catch(e){return null}};
// stats are speed, grip, pop, spin, landing (0-5)
const GEAR=[
 {id:'b0',t:'board',n:'Rental Deck',c:0,s:[0,1,1,0,1],a:['#e9e4d6','#f2b84b','#e2662f','#a92d2b','#16323f','#0d1c26','#d8321f']},
 {id:'b1',t:'board',n:'Tidewater',c:600,s:[1,2,2,1,2],a:['#dfeeee','#9fd3d0','#4ba3ad','#1f6f86','#123f57','#0b2433','#f3c36b']},
 {id:'b2',t:'board',n:'Jib Kitchen',c:1200,s:[2,3,3,4,2],a:['#f7d6df','#f59bb4','#e4527e','#8e2b6d','#3c1b4d','#1d0f2a','#ffe27a']},
 {id:'b3',t:'board',n:'North Wall',c:2400,s:[3,4,2,1,3],a:['#cfd6d8','#8b9aa1','#566670','#333f47','#1c252b','#0c1114','#c92f1c']},
 {id:'b4',t:'board',n:'Pipe Dream Pro',c:4200,s:[4,4,5,4,3],a:['#0f1724','#263c7a','#4d5fd0','#8d7df0','#d1b6ff','#f4ecff','#ffd35c']},
 {id:'b5',t:'board',n:'Freefall Carbon',c:7500,s:[5,5,4,4,4],a:['#101113','#1b1d20','#26292d','#3a3e44','#c92f1c','#0b0c0d','#e9e4d6']},
 {id:'b6',t:'board',n:'Powder Whale',c:3200,s:[3,4,3,2,5],a:['#e8f1f5','#b5dbe8','#6fb1cf','#2c6f9b','#174468','#0c2740','#f07f3a']},
 {id:'b7',t:'board',n:'Night Shift',c:5600,s:[5,4,5,5,3],a:['#0b0f1a','#17304a','#1f6f86','#3fd0b8','#b8ffe9','#0b0f1a','#ff5d8f']},
 {id:'b8',t:'board',n:'Golden Hour',c:9800,s:[6,6,5,5,5],a:['#ffe9b8','#ffc75e','#f58f3b','#c94a35','#6b2340','#2a0f24','#fff7e0']},
 {id:'b9',t:'board',n:'Avalanche Zero',c:15000,s:[7,7,6,6,6],a:['#f5f7f8','#d4dde1','#a7b6bd','#5f737d','#22313a','#0b1318','#19b5d8']},
 {id:'s0',t:'ski',n:'Rental Skis',c:0,s:[0,1,1,0,1],a:['#14202b','#d8321f','#ef7a3c','#f3c36b','#0c141b','#0c141b','#f3c36b']},
 {id:'s1',t:'ski',n:'Corduroy 78',c:600,s:[1,2,1,1,2],a:['#f1efe6','#c9d7c3','#7fae8b','#3f7d63','#1f4a3f','#12302a','#d8321f']},
 {id:'s2',t:'ski',n:'Twin Tip 94',c:1200,s:[2,3,3,4,2],a:['#ffe27a','#ffb84d','#f07f3a','#c2473b','#5a2340','#2a1226','#1d6fb8']},
 {id:'s3',t:'ski',n:'Steep & Deep',c:2400,s:[3,4,2,1,3],a:['#d6e6f2','#8fbde0','#4284bd','#1f5488','#133457','#0a1c30','#f2b84b']},
 {id:'s4',t:'ski',n:'Slopestyle Pro',c:4200,s:[3,4,5,5,3],a:['#1b1326','#3b2566','#6a3fae','#a96de0','#f0a8e6','#fff0fb','#8ff0d0']},
 {id:'s5',t:'ski',n:'Downhill 218',c:7500,s:[5,5,3,3,5],a:['#c92f1c','#a92414','#7d180d','#4c0e08','#1a0503','#0c0302','#ffffff']},
 {id:'s6',t:'ski',n:'Glade Runner',c:3200,s:[3,4,3,3,4],a:['#e5eadb','#a9c196','#5f8f5c','#2f5f41','#183a2b','#0b1f18','#f2b84b']},
 {id:'s7',t:'ski',n:'Mogul Master',c:5600,s:[4,5,4,4,5],a:['#fdf1e2','#f7b59a','#e36a5c','#a3355a','#4b1d4d','#220c2b','#48c2c5']},
 {id:'s8',t:'ski',n:'World Cup GS',c:9800,s:[7,6,4,4,5],a:['#0f1c3a','#1d3f8a','#3c78d8','#8fc0ff','#e8f3ff','#0a1226','#ffd23f']},
 {id:'s9',t:'ski',n:'Summit Titanium',c:15000,s:[7,7,6,6,6],a:['#dfe3e4','#b9c1c4','#838f94','#4a565c','#20292d','#0a0e10','#e2572b']},
 {id:'b10',t:'board',n:'Checker Slider',c:900,s:[1,2,3,3,2],p:4,l:.96,a:['#14181b','#f1ede2','','','','','#d8321f']},
 {id:'b11',t:'board',n:'Street Rat 150',c:1800,s:[2,2,4,5,3],p:3,l:.94,a:['#2b2f33','#ffe14d','','','','','#ff4f8b']},
 {id:'b12',t:'board',n:'Hot Sauce',c:2800,s:[4,3,3,3,3],p:5,a:['#160b0b','#ffb52e','','','','','#e0321c']},
 {id:'b13',t:'board',n:'Swell Rider',c:3800,s:[3,5,4,3,4],p:6,w:1.05,a:['#0e4a5c','#8fe0d6','','','','','#fff3d0']},
 {id:'b14',t:'board',n:'Big Fish 148',c:4600,s:[4,5,3,3,6],p:7,w:1.16,l:.95,a:['#17304f','#e86a5a','','','','','#ffd98a']},
 {id:'b15',t:'board',n:'Contour Split',c:6400,s:[4,6,4,3,5],p:8,a:['#22382d','#cfe3b4','','','','','#ef7a3c']},
 {id:'b16',t:'board',n:'Voltage Twin',c:8600,s:[5,4,6,7,4],p:2,l:.97,a:['#141026','#c8ff3d','','','','','#7a4dff']},
 {id:'b17',t:'board',n:'Bullet Train 172',c:12000,s:[8,6,3,2,5],p:7,w:.95,l:1.1,a:['#f4f6f7','#d8321f','','','','','#1a1d20']},
 {id:'b18',t:'board',n:'Halo',c:20000,s:[7,7,8,8,7],p:1,a:['#2a1458','#ffd1f0','','','','','#ffe36b']},
 {id:'s10',t:'ski',n:'Park Rats',c:1800,s:[2,2,4,5,3],p:3,a:['#20262b','#3fd0b8','','','','','#ffe14d']},
 {id:'s11',t:'ski',n:'Firewalker',c:4600,s:[5,4,4,3,4],p:5,a:['#140a0a','#ffb52e','','','','','#e0321c']},
 {id:'s12',t:'ski',n:'Voltage 90',c:8600,s:[5,4,6,7,4],p:2,a:['#141026','#c8ff3d','','','','','#7a4dff']},
 {id:'s13',t:'ski',n:'Halo Carbon',c:20000,s:[7,7,8,8,7],p:1,a:['#2a1458','#ffd1f0','','','','','#ffe36b']}];
GEAR.forEach(g=>{if(g.p)g.a.p=g.p});GEAR.sort((a,b)=>a.c-b.c);
const UPS=[['Race wax','Less drag and friction. Raises your top speed.'],['Sharp edges','Tighter turns that hold at high speed.'],['Carbon core','Higher jumps.'],['Swing weight','Faster spins and flips.'],['Damping','Survive harder and crooked landings.'],['Stiff boots','Quicker edge to edge. The board answers sooner.'],['Rail base','Keep your speed on rails and boxes, and score more there.'],['Body armor','Get back up faster after a wipeout.'],['Shock legs','Soak up moguls and bumps without losing speed.'],['Style coach','More points for every trick.'],['Sponsor deal','More coins at the end of every run.'],['Aero suit','Much less wind drag when you tuck.']];
const SN=['Speed','Grip','Pop','Spin','Landing'];
const Bag=Object.assign({coins:0,own:['b0','s0'],board:'b0',ski:'s0',up:[0,0,0,0,0],jacket:0},store('bag')||{});const saveBag=()=>store('bag',Bag);
const upCost=l=>[150,300,550,900,1400,2100,3000,4200][l],gear=ski=>GEAR.find(g=>g.id==Bag[ski?'ski':'board']);
const stats=()=>gear(G.ski).s.map((v,i)=>{const L=lenF();return Math.max(-1,v+Bag.up[i]*.8+[L*.8,L*.35,0,-L*.8,L*.4][i])});
function boardArt(sk,a){if(a.p)return customArt(sk,{bpat:a.p,b1:a[0],b2:a[1],b3:a[6]});const c=document.createElement('canvas');c.width=256;c.height=1024;const x=c.getContext('2d'),r=rng(a[1].charCodeAt(2)*31+a[3].charCodeAt(4));x.fillStyle=a[0];x.fillRect(0,0,256,1024);
 for(let i=0;i<5;i++){x.fillStyle=a[i+1];x.beginPath();x.moveTo(0,1024);let y=330+i*125;for(let q=0;q<=256;q+=8){y+=(r()-.5)*46;x.lineTo(q,y-60*Math.sin(q/256*3.14+i))}x.lineTo(256,1024);x.fill()}
 x.fillStyle=a[6];x.beginPath();x.arc(128,205,sk?70:52,0,7);x.fill();x.fillStyle='rgba(0,0,0,.10)';for(let i=0;i<500;i++)x.fillRect(r()*256,r()*1024,1,14);return c}
const artTex=(sk,a)=>{const t=new THREE.CanvasTexture(boardArt(sk,a));t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};
function equip(){if(!R.sbMat)return;applyLook()}
let shopTab='me';
function openShop(from){G.shopFrom=from;hide(from);show('#shop');if(shopTab=='ski'||shopTab=='board')shopTab=G.ski?'ski':'board';drawShop()}
function drawShop(){const E=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e};$('#coins').textContent=Bag.coins.toLocaleString();document.querySelectorAll('#tabs button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.t==shopTab));const w=$('#wares');w.replaceChildren();w.className=shopTab;if(shopTab=='me')return drawMe(w,E);viewClose();
 const buy=(cost,f,label)=>{const b=E('button','buy',label||`Buy for ${cost.toLocaleString()}`);if(cost>Bag.coins){b.disabled=true;b.textContent=`${(cost-Bag.coins).toLocaleString()} coins short`}b.onclick=()=>{if(cost>Bag.coins)return;Bag.coins-=cost;f();saveBag();equip();drawShop()};return b};
 if(shopTab=='up'){UPS.forEach((u,i)=>{const l=Bag.up[i],r=E('div','uprow'),d=E('div');d.append(E('b','',u[0]),E('span','',u[1]));const p=E('div','pips');p.setAttribute('role','img');p.setAttribute('aria-label',`Level ${l} of 8`);for(let k=0;k<8;k++)p.append(E('i',k<l?'on':''));r.append(d,p,l<8?buy(upCost(l),()=>Bag.up[i]++):E('span','max','Maxed out'));w.append(r)});return}
 for(const g of GEAR.filter(g=>g.t==shopTab)){const it=E('div','item'),cv=boardArt(g.t=='ski',g.a),pic=E('div','pic');for(let k=0;k<(g.t=='ski'?2:1);k++){const q=E('canvas');q.width=g.t=='ski'?52:128;q.height=512;q.getContext('2d').drawImage(cv,0,0,q.width,512);pic.append(q)}
  const inf=E('div','inf');inf.append(E('b','',g.n));const dl=E('dl');SN.forEach((n,i)=>{const dd=E('dd'),b=E('i');b.style.width=(g.s[i]/7*100)+'%';dd.setAttribute('aria-label',g.s[i]+' of 7');dd.append(b);dl.append(E('dt','',n),dd)});inf.append(dl);
  const own=Bag.own.includes(g.id),eq=Bag[g.t=='ski'?'ski':'board']==g.id;const set=()=>{Bag[g.t=='ski'?'ski':'board']=g.id};
  if(eq)inf.append(E('span','max','Equipped'));else if(own){const b=E('button','buy alt','Equip');b.onclick=()=>{set();LK().bpat=0;saveBag();equip();drawShop()};inf.append(b)}else inf.append(buy(g.c,()=>{Bag.own.push(g.id);set();LK().bpat=0}));it.append(pic,inf);w.append(it)}}
