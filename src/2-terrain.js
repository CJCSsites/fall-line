/* ---------- sky, haze and light shared by every material ---------- */
const U={uSun:{value:new V3(0,1,0)},uZen:{value:new V3()},uHor:{value:new V3()},uGlow:{value:new V3()},uHaze:{value:1/42000},uStorm:{value:0},uTime:{value:0},
 uHN:{value:null},uHF:{value:null},uDet:{value:null},uGN:{value:new THREE.Vector4()},uGF:{value:new THREE.Vector4()},uNearC:{value:new THREE.Vector3()},uEye:{value:new THREE.Vector2()},
 uK:{value:Array.from({length:12},()=>new THREE.Vector4())},uKH:{value:new Array(12).fill(0)},uKN:{value:0},
 uNrmN:{value:null},uNrmF:{value:null},uImgN:{value:null},uImgF:{value:null},uMskN:{value:null},uMskF:{value:null},uLitN:{value:null},uLitF:{value:null},uNoise:{value:null},uNoise2:{value:null},uSnowN:{value:null},
 uTrack:{value:null},uP:{value:new THREE.Vector2()},uSnowline:{value:0},uY0:{value:0},uSunC:{value:new V3()},uPl:{value:new V3()},uTr:{value:null},uSt:{value:Array.from({length:16},()=>new THREE.Vector4())},uSl:{value:Array.from({length:16},()=>new THREE.Vector2(-1,-1))},uMist:{value:-1e4},uTF:{value:2000},uPd:{value:new THREE.Vector2(0,1)}};
const SKY=`
uniform vec3 uSun,uZen,uHor,uGlow;uniform float uHaze,uStorm,uTime,uMist,uOver,uSkyL;
vec3 skyBase(vec3 d){float h=max(d.y,0.),mu=max(dot(d,uSun),0.);
 vec3 c=mix(uHor,uZen,1.-exp(-h*5.));float low=exp(-h*5.);
 c+=uGlow*(pow(mu,6.)*.22*(.35+low)+pow(mu,48.)*.35+pow(mu,500.)*1.2);
 return mix(c,vec3(.62,.66,.71)*(.8+.35*h)*uSkyL,max(uStorm,uOver));}
vec3 haze(vec3 c,vec3 p,vec3 eye){vec3 r=p-eye;float d=length(r);vec3 dir=r/max(d,.001);
 float hf=exp(-max(p.y+400.,0.)/2600.);vec3 k=mix(vec3(.62,1.,1.75)*uHaze*(.35+hf),vec3(1./330.),uStorm*uStorm);
 float mh=110.,ey=eye.y-uMist,py=p.y-uMist,dy=abs(r.y)<.5?.5:r.y;float md=max(0.,(exp(-clamp(ey/mh,-2.5,30.))-exp(-clamp(py/mh,-2.5,30.)))/(dy/mh))*d/5200.;
 vec3 e=exp(-d*k-md*vec3(1.,1.04,1.1));vec3 s=skyBase(normalize(vec3(dir.x,max(dir.y,0.)*.4+.03,dir.z)));s=mix(vec3(dot(s,vec3(.3,.55,.15))),s,.62);return c*e+s*(1.-e)*mix(vec3(.86,.94,1.),vec3(1.),uStorm);}`;
const LITG=`uniform sampler2D uNoise2;uniform float uCl,uNight,uHL;uniform vec2 uDr;uniform vec4 uFl[8];uniform vec3 uHLp,uHLd;
vec3 lampL(vec3 p,vec3 n){if(uNight<.01)return vec3(0.);vec3 s=vec3(0.);for(int i=0;i<8;i++){vec3 d=uFl[i].xyz-p;float l2=dot(d,d);if(uFl[i].w>0.&&l2<4900.){float l=sqrt(l2);s+=vec3(1.,.93,.80)*uFl[i].w*290.*max(dot(n,d/l),0.)/(l2+150.)*(1.-smoothstep(35.,70.,l));}}
 vec3 d=p-uHLp;float l=length(d);s+=vec3(.88,.94,1.)*uHL*150.*smoothstep(.76,.985,dot(d/l,uHLd))*(.22+.78*max(dot(n,-d/l),0.))/(l*l+45.);return s*uNight;}
float cloudSh(vec3 p){vec2 u=(p.xz-uSun.xz/max(uSun.y,.2)*p.y)/7400.-uDr;float a=texture2D(uNoise2,u).r*.62+texture2D(uNoise2,u*2.9+.37).r*.38;return mix(1.-.62*smoothstep(.72-.5*uCl,.90-.5*uCl,a),1.,max(uStorm,uOver));}
uniform sampler2D uLitN;uniform vec4 uGN;vec2 bakedLight(vec2 p){vec2 u=(p-uGN.xy)/(uGN.z*uGN.w);if(any(lessThan(u,vec2(.01)))||any(greaterThan(u,vec2(.99))))return vec2(1.);return texture2D(uLitN,u).rg;}`;
THREE.ShaderChunk.fog_pars_vertex='#ifdef USE_FOG\nvarying vec3 vWP;\n#endif';
THREE.ShaderChunk.fog_vertex='#ifdef USE_FOG\nvWP=(inverse(viewMatrix)*mvPosition).xyz;\n#endif';
THREE.ShaderChunk.fog_pars_fragment='';
THREE.ShaderChunk.fog_fragment='#ifdef USE_FOG\ngl_FragColor.rgb=haze(gl_FragColor.rgb,vWP,cameraPosition);\n#endif';
// attach shared sun/sky uniforms plus custom shader pieces to a standard material
function patch(m,key,o={}){m.fog=true;m.onBeforeCompile=s=>{Object.assign(s.uniforms,U,o.uniforms||{});
 s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>\n${SKY}${LITG}varying vec3 vWP;\n${o.fpars||''}`)
  .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>\n${o.lights||'{vec2 bl=bakedLight(vWP.xz);bl.x*=cloudSh(vWP);reflectedLight.directDiffuse*=bl.x;reflectedLight.directSpecular*=bl.x;reflectedLight.indirectDiffuse*=bl.y;}'}\nreflectedLight.directDiffuse+=diffuseColor.rgb*lampL(vWP,inverseTransformDirection(normal,viewMatrix))*.318;`);
 s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>\n${o.vpars||''}`);
 for(const[a,b]of o.vert||[])s.vertexShader=s.vertexShader.replace(`#include <${a}>`,b);
 for(const[a,b]of o.frag||[])s.fragmentShader=s.fragmentShader.replace(`#include <${a}>`,b)};
 m.customProgramCacheKey=()=>key;return m}

const HGLSL=`
uniform highp sampler2D uHN,uHF,uDet;uniform vec4 uGF;uniform vec3 uNearC;uniform vec2 uEye;uniform vec4 uK[12];uniform sampler2D uTr;uniform float uKH[12];uniform int uKN;
vec4 bw(float a){float a2=a*a,a3=a2*a;return vec4(1.-3.*a+3.*a2-a3,4.-6.*a2+3.*a3,1.+3.*a+3.*a2-3.*a3,a3)/6.;}
vec4 bd(float a){float a2=a*a;return vec4(-.5*(1.-a)*(1.-a),1.5*a2-2.*a,-1.5*a2+a+.5,.5*a2);}
vec3 cubicH(highp sampler2D t,vec2 p,float s,int n,bool wrap){p/=s;vec2 fl=floor(p),f=p-fl;ivec2 i=ivec2(fl);vec4 wx=bw(f.x),wy=bw(f.y),dx=bd(f.x),dy=bd(f.y);vec3 r=vec3(0.);
 for(int b=0;b<4;b++)for(int a=0;a<4;a++){ivec2 q=i+ivec2(a-1,b-1);q=wrap?((q%n)+n)%n:clamp(q,ivec2(0),ivec2(n-1));float h=texelFetch(t,q,0).r;r+=h*vec3(wx[a]*wy[b],dx[a]*wy[b]/s,wx[a]*dy[b]/s);}return r;}
float nearMix(vec2 p){vec2 q=abs(p-uNearC.xy);return smoothstep(.8*uNearC.z,.96*uNearC.z,max(q.x,q.y));}
float kick(vec2 p){float h=0.;for(int i=0;i<uKN;i++){vec2 d=p-uK[i].xy;float u=dot(d,uK[i].zw);if(u<-14.||u>1.)continue;float v=abs(d.x*uK[i].w-d.y*uK[i].z);if(v>4.6)continue;float t=(u+14.)/14.;h+=uKH[i]*(u<0.?t*t:1.-smoothstep(0.,.9,u))*(1.-smoothstep(3.1,4.6,v));}return h;}
vec3 mogul(vec2 p){float a=(p.x*.8+p.y*.6)*.84+.9*sin(p.x*.11+p.y*.07),b=(p.y*.8-p.x*.6)*.84+.9*sin(p.y*.09-p.x*.05),s=sin(a)*sin(b);vec2 ga=vec2(.672,.504)+.9*cos(p.x*.11+p.y*.07)*vec2(.11,.07),gb=vec2(-.504,.672)+.9*cos(p.y*.09-p.x*.05)*vec2(-.05,.09);return vec3(.34*(s+.3*s*s-.1),.34*(1.+.6*s)*(cos(a)*sin(b)*ga+sin(a)*cos(b)*gb));}
vec3 worldH(vec2 p){float m=nearMix(p);vec3 r=vec3(0.);
 if(m<1.)r+=(1.-m)*cubicH(uHN,p-uGN.xy,uGN.z,int(uGN.w),false);if(m>0.)r+=m*cubicH(uHF,p-uGF.xy,uGF.z,int(uGF.w),false);
 float d=distance(p,uEye),a=1.-smoothstep(60.,120.,d),b=1.-smoothstep(300.,700.,d);
 vec2 gu=(p-uGN.xy)/(uGN.z*uGN.w)+.5/uGN.w;float tg=m<1.?texture2D(uTr,gu).r:0.,gk=1.-.85*min(tg,1.);a*=gk;b*=gk;if(tg>1.15&&d<120.)r+=mogul(p)*smoothstep(1.15,1.85,tg)*(1.-smoothstep(60.,120.,d));
 if(a>0.)r+=a*cubicH(uDet,p,.5,256,true);
 if(b>0.){vec3 q=2.4*b*cubicH(uDet,vec2(p.x*.8+p.y*.6,p.y*.8-p.x*.6)/3.4,.5,256,true);r+=vec3(q.x,vec2(q.y*.8-q.z*.6,q.y*.6+q.z*.8)/3.4);}
 if(d<450.){float k=kick(p);if(k>0.||kick(p+vec2(.6,0.))+kick(p+vec2(0.,.6))>0.)r+=vec3(k,(kick(p+vec2(.3,0.))-kick(p-vec2(.3,0.)))/.6,(kick(p+vec2(0.,.3))-kick(p-vec2(0.,.3)))/.6);}
 return r;}`;
const VP=`uniform vec4 uGN,uHole;uniform float uS,uCY;uniform vec2 uC;uniform sampler2D uTrack;uniform vec2 uP;varying vec3 vNW;${HGLSL}`;
const VV=[['beginnormal_vertex',`vec2 g=position.xz;float md=max(abs(uC.x+g.x*uS-uEye.x),abs(uC.y+g.y*uS-uEye.y))/(64.*uS);g-=fract(g*.5)*2.*clamp((md-.6)/.3,0.,1.);
     vec2 wxz=uC+g*uS;vec3 hh=worldH(wxz);vec3 objectNormal=normalize(vec3(-hh.y,1.,-hh.z));vNW=objectNormal;`],
    ['begin_vertex',`float ed=distance(wxz,uEye);vec2 pq=abs(wxz-uP);if(max(pq.x,pq.y)<34.)hh.x-=.02*texture2D(uTrack,wxz/81.92).r;
     hh.x-=ed*ed/12742000.+smoothstep(.80,.94,ed/(uGF.z*uGF.w*.5))*5000.;vec2 hq=min(wxz-uHole.xy,uHole.zw-wxz);if(min(hq.x,hq.y)>.2*uS)hh.x-=2.*uS;/* tuck the coarse edge under the finer ring */vec3 transformed=vec3(g.x*uS,hh.x-uCY,g.y*uS);`]];
const FP=`uniform vec4 uGF;uniform vec3 uNearC,uSunC;uniform vec4 uHole;uniform sampler2D uNrmN,uNrmF,uImgN,uImgF,uMskN,uMskF,uLitF,uNoise,uSnowN,uTrack;uniform vec2 uP,uEye,uPd;uniform float uSnowline,uTF;uniform sampler2D uTr;uniform vec4 uSt[16];uniform vec2 uSl[16];varying vec3 vNW;
    vec3 tN;float tR,tSnow;vec2 tL;
    vec4 tri(vec3 p,vec3 w){return texture2D(uNoise,p.zy)*w.x+texture2D(uNoise,p.xz)*w.y+texture2D(uNoise,p.xy)*w.z;}
    vec3 mogul(vec2 p){float a=(p.x*.8+p.y*.6)*.84+.9*sin(p.x*.11+p.y*.07),b=(p.y*.8-p.x*.6)*.84+.9*sin(p.y*.09-p.x*.05),s=sin(a)*sin(b);vec2 ga=vec2(.672,.504)+.9*cos(p.x*.11+p.y*.07)*vec2(.11,.07),gb=vec2(-.504,.672)+.9*cos(p.y*.09-p.x*.05)*vec2(-.05,.09);return vec3(.34*(s+.3*s*s-.1),.34*(1.+.6*s)*(cos(a)*sin(b)*ga+sin(a)*cos(b)*gb));}
    float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}`;
const FF=[['map_fragment',`{vec2 q=vWP.xz;
#ifndef STRIP
    vec2 hm=min(fwidth(q)*2.,vec2((uHole.z-uHole.x)*.0156));if(q.x>uHole.x+hm.x&&q.x<uHole.z-hm.x&&q.y>uHole.y+hm.y&&q.y<uHole.w-hm.y)discard;
    for(int i=0;i<16;i++){if(uSl[i].x<0.)break;vec2 e=q-uSt[i].xy;float u=dot(e,uSt[i].zw),v=abs(e.x*uSt[i].w-e.y*uSt[i].z),in0=.35+min(length(hm),1.5);if(u>in0&&u<uSl[i].x-in0&&v<uSl[i].y-in0)discard;}
#endif

    float dist=distance(vWP,cameraPosition);vec2 an=abs(q-uNearC.xy);float fm=smoothstep(.8*uNearC.z,.96*uNearC.z,max(an.x,an.y));
    vec2 un=(q-uGN.xy)/uGN.z/uGN.w+.5/uGN.w,uf=(q-uGF.xy)/uGF.z/uGF.w+.5/uGF.w;
    vec3 Nb=normalize(mix(texture2D(uNrmN,un).xyz,texture2D(uNrmF,uf).xyz,fm)*2.-1.);
    vec3 img=mix(texture2D(uImgN,un).rgb,texture2D(uImgF,uf).rgb,fm);vec4 msk=mix(texture2D(uMskN,un),texture2D(uMskF,uf),fm);
    tL=mix(texture2D(uLitN,un).rg,texture2D(uLitF,uf).rg,fm);
    vec4 tr=texture2D(uTr,un)*(1.-fm);float mg=smoothstep(1.15,1.85,tr.r);tr.r=min(tr.r,1.);
#ifdef STRIP
    vec3 N=normalize(vNW);tr.r=1.;tr.g=vSv.x;
#else
    if(tr.r>.02){vec2 gp=un*uGN.w-.5,gi=floor(gp),gf=gp-gi;ivec2 g0=ivec2(gi);tr.g=mix(mix(texelFetch(uTr,g0,0).g,texelFetch(uTr,g0+ivec2(1,0),0).g,gf.x),mix(texelFetch(uTr,g0+ivec2(0,1),0).g,texelFetch(uTr,g0+ivec2(1,1),0).g,gf.x),gf.y);}
    vec3 N=normalize(mix(vNW,Nb,smoothstep(40.,130.,dist)));
    if(mg>.01){vec3 mo=mogul(q);N=normalize(N-vec3(mo.y,0.,mo.z)*mg*smoothstep(40.,130.,dist)*(1.-smoothstep(500.,1600.,dist)));tL.y*=1.-mg*.30*(1.-smoothstep(-.3,.25,mo.x))*(1.-smoothstep(400.,1200.,dist));}
#endif

    vec4 n1=texture2D(uNoise,q/43.),n2=texture2D(uNoise,q/310.+.3),n3=texture2D(uNoise,q/7.1);
    vec3 w=pow(abs(N),vec3(4.));w/=w.x+w.y+w.z;
    float steep=N.y+(n1.r-.5)*.22*(1.-.8*smoothstep(300.,1600.,dist))+(n2.r-.5)*.2+(n3.r-.5)*.07*(1.-smoothstep(100.,400.,dist));
    steep-=.07*smoothstep(1500.,6000.,dist);float rock=(1.-smoothstep(.70,.78,steep))*(1.-smoothstep(.1,.5,tr.r));
    // rock face
    vec4 ra=tri(vWP/23.,w),rb=tri(vWP/4.7,w),rc=tri(vWP/160.,w);{float rf=smoothstep(180.,1100.,dist);ra=mix(ra,mix(tri(vWP*vec3(.0031,.0125,.0031),w),rc,.3),rf);rb=mix(rb,tri(vWP*vec3(.0083,.031,.0083)+.37,w),rf);}float strata=.5+.5*sin(vWP.y*.55+rc.r*14.);
    float il=dot(img,vec3(.3,.6,.1));vec3 tint=mix(vec3(1.),clamp(img/max(il,.02),.6,1.5),.6);
    vec3 rcol=mix(vec3(.045,.045,.05),vec3(.25,.235,.22),ra.r*.55+rb.g*.3+strata*.15)*tint;
    float ledge=smoothstep(.52,.72,ra.r*.5+rb.r*.35+N.y*.35);
    float below=smoothstep(uSnowline+120.,uSnowline-260.,vWP.y+(n2.r-.5)*260.);
    below*=1.-.72*smoothstep(.36,.60,n1.r*.45+n2.r*.35+N.y*.2);tSnow=1.-rock*(1.-.75*ledge);
    // snow surface
    vec3 sn=texture2D(uSnowN,q/1.9).xyz*2.-1.,sn2=texture2D(uSnowN,q.yx/9.7).xyz*2.-1.;
    float fd=1.-smoothstep(6.,60.,dist);vec2 dn=sn.xy*.30*fd+sn2.xy*.24*(1.-smoothstep(40.,260.,dist))+(n1.ba-.5)*.42+(n2.ba-.5)*.5*(1.-smoothstep(4000.,14000.,dist));
    vec3 scol=mix(vec3(.88,.905,.94),vec3(.955,.962,.97),n1.r*.6+n3.r*.4);{float g1=texture2D(uNoise,q*1.9).g,g2=texture2D(uNoise,q*.43+.2).r;scol*=1.+((g1-.5)*.13*(1.-smoothstep(4.,26.,dist))+(g2-.5)*.10*(1.-smoothstep(20.,90.,dist)));}
    float fk=smoothstep(.36,.64,msk.r+((n1.g-.5)*.9+(n2.g-.5)*.9+(texture2D(uNoise,q/131.).r-.5)*.8)*smoothstep(.02,.25,msk.r)*smoothstep(1.,.8,msk.r));float forest=mix(msk.r,fk,.9)*smoothstep(uTF*.75,uTF*1.15,dist);dn*=1.-.72*tr.r;
    vec3 fcol=mix(vec3(.030,.044,.036),vec3(.50,.54,.58),smoothstep(.40,.72,n1.r*.35+n3.r*.35+texture2D(uNoise,q/19.).r*.3))*(.62+.55*n2.r);
    vec3 val=pow(img,vec3(1.1))*vec3(.62,.55,.5);
    vec3 col=mix(rcol,scol,tSnow);col=mix(col,val,below*(1.-forest));tSnow*=1.-below;
    col=mix(col,fcol,forest*.93);tSnow*=1.-forest;
    N=normalize(N+vec3(dn.x,0.,dn.y)*tSnow*.55+vec3(n3.b-.5,0.,n3.a-.5)*forest*1.6);
    {vec2 wr=vec2(q.x*.83+q.y*.56,q.y*.83-q.x*.56);float rp=sin(wr.x*7.+6.*(n3.r-.5)*3.+3.*sin(wr.y*.6))*(1.-smoothstep(8.,38.,dist))*(1.-tr.r)*tSnow*smoothstep(.42,.62,n1.g);N=normalize(N+vec3(.83,0.,.56)*rp*.09);vec4 gr=texture2D(uNoise,q*3.1);N=normalize(N+vec3(gr.b-.5,0.,gr.a-.5)*.34*tSnow*(1.-smoothstep(2.,14.,dist)));}
    // groomer corduroy and machine passes
    tr.r*=1.-mg;if(tr.r>.02){float fw=fwidth(tr.g),am=(1.-smoothstep(.016,.05,fw))*tr.r*tSnow;vec2 pd=normalize(vec2(tr.a,-tr.b)+1e-5);float ph=tr.g*57.12;N=normalize(N+vec3(pd.x,0.,pd.y)*cos(ph)*.17*am*(.75+.5*n1.r));col*=1.-.05*am*(.5+.5*sin(ph));
     float ps=fract(tr.g/5.4+.5),sm=smoothstep(.0,.03+fw*.3,ps)*smoothstep(0.,.03+fw*.3,1.-ps);col*=1.-.06*(1.-sm)*tr.r*(1.-smoothstep(150.,600.,dist));col*=1.+.018*tr.r*(step(.5,fract(tr.g/10.8+.25))*2.-1.);}
#ifdef STRIP
    col=mix(col,vec3(.08,.26,.62),.62*smoothstep(.25,.8,vSv.y));
#endif

    N=normalize(N+(1.-tSnow)*(1.-forest)*(vec3(0.,ra.b-.5,ra.a-.5)*w.x+vec3(ra.b-.5,0.,ra.a-.5)*w.y+vec3(ra.b-.5,ra.a-.5,0.)*w.z+.7*(vec3(0.,rb.b-.5,rb.a-.5)*w.x+vec3(rb.b-.5,0.,rb.a-.5)*w.y+vec3(rb.b-.5,rb.a-.5,0.)*w.z))*1.7);
    tL.y*=1.-.38*msk.r*(1.-forest);tL.x*=1.-.35*smoothstep(80.,140.,dist)*smoothstep(.3,.9,msk.r)*(1.-forest);
    // carved track
    vec2 tq=abs(q-uP);float tf=1.-smoothstep(30.,38.,max(tq.x,tq.y));{vec2 e=q-uP;tf*=mix(smoothstep(-.05,-.75,dot(e,uPd)),1.,smoothstep(1.1,1.6,length(e)));}
    if(tf>0.){vec2 t=q/81.92;float e=1./4096.;vec4 c=texture2D(uTrack,t);float hx=texture2D(uTrack,t+vec2(e,0.)).r-texture2D(uTrack,t-vec2(e,0.)).r,hz=texture2D(uTrack,t+vec2(0.,e)).r-texture2D(uTrack,t-vec2(0.,e)).r;
     float gx=texture2D(uTrack,t+vec2(e,0.)).g-texture2D(uTrack,t-vec2(e,0.)).g,gz=texture2D(uTrack,t+vec2(0.,e)).g-texture2D(uTrack,t-vec2(0.,e)).g;
     N=normalize(N+tf*vec3((hx-gx*.7)*3.+(n3.b-.5)*c.g*.8,0.,(hz-gz*.7)*3.+(n3.a-.5)*c.g*.8));tL.y*=1.-.30*c.r*tf;col*=1.-.05*c.r*tf;}
    tR=mix(.82,.62,tSnow);if(msk.g>.3){float wa=smoothstep(.3,.6,msk.g);col=mix(col,vec3(.012,.03,.045),wa);N=normalize(mix(N,vec3((n1.b-.5)*.12,1.,(n1.a-.5)*.12),wa));tR=mix(tR,.12,wa);tSnow*=1.-wa;}
    tN=N;diffuseColor.rgb=col;}`],['roughnessmap_fragment','float roughnessFactor=tR;'],['normal_fragment_maps','normal=normalize((viewMatrix*vec4(tN,0.)).xyz);']];
const LL=`{tL.x*=cloudSh(vWP);reflectedLight.directDiffuse*=tL.x;reflectedLight.directSpecular*=tL.x*.5;reflectedLight.indirectDiffuse*=tL.y;reflectedLight.indirectSpecular*=tL.y*mix(1.,.35,tSnow);
    float nl=max(dot(tN,uSun),0.);reflectedLight.directDiffuse+=uSunC*tL.x*tSnow*.075*vec3(.50,.76,1.)*exp(-abs(dot(tN,uSun))*4.);reflectedLight.indirectDiffuse*=mix(vec3(1.),vec3(1.10,1.02,.93),tSnow*(1.-.7*tL.x));
    float d=distance(vWP,cameraPosition);if(d<45.&&tSnow>.2){float sc=d<9.?150.:d<20.?70.:35.;vec3 c=floor(vWP*sc);float r=h31(c);if(r>.978){vec3 gn=normalize(vec3(h31(c+7.)-.5,.55,h31(c+13.)-.5)+tN*.4);vec3 hv=normalize(uSun+normalize(cameraPosition-vWP));
     float s=pow(max(dot(gn,hv),0.),320.);reflectedLight.directSpecular+=uSunC*mix(vec3(1.),.6+.8*vec3(h31(c+3.),h31(c+5.),h31(c+9.)),.5)*s*7.*reflectedLight.directDiffuse.g*(1.-smoothstep(25.,45.,d));}}}`;
const LV=11,GN=128,levels=[];
function buildTerrain(scene){
 const p=[],ix=[];for(let j=0;j<=GN;j++)for(let i=0;i<=GN;i++)p.push(i-GN/2,0,j-GN/2);
 for(let j=0;j<GN;j++)for(let i=0;i<GN;i++){const a=j*(GN+1)+i,b=a+1,c=a+GN+1,d=c+1;(i+j)&1?ix.push(a,c,b,b,c,d):ix.push(a,c,d,a,d,b)}
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));geo.setAttribute('normal',new THREE.Float32BufferAttribute(new Float32Array(p.length).map((_,i)=>i%3==1?1:0),3));geo.setIndex(ix);
 const mkMat=(u,strip)=>patch(new THREE.MeshStandardMaterial({color:0xffffff,roughness:.9,envMapIntensity:1}),strip?'terrainS':'terrain',{uniforms:u,
   vpars:strip?'attribute vec3 sv;varying vec3 vNW,vSv;':VP,vert:strip?[['beginnormal_vertex','vec3 objectNormal=normal;vNW=normal;vSv=sv;']]:VV,
   fpars:(strip?'#define STRIP\nvarying vec3 vSv;':'')+FP,frag:FF,lights:LL});
 Resort.mat=mkMat({},true);
 for(let l=0;l<LV;l++){const u={uS:{value:.5*2**l},uC:{value:new THREE.Vector2()},uCY:{value:0},uHole:{value:new THREE.Vector4(1,1,-1,-1)}};
  const m=mkMat(u);
  const me=new THREE.Mesh(geo,m);me.frustumCulled=false;me.receiveShadow=true;scene.add(me);levels.push({me,u})}}
function updateTerrain(e){U.uEye.value.set(e.x,e.z);const cy=groundH(e.x,e.z);
 levels.forEach((l,i)=>{const s=l.u.uS.value,x=Math.round(e.x/(2*s))*2*s,z=Math.round(e.z/(2*s))*2*s;l.u.uC.value.set(x,z);l.u.uCY.value=cy;l.me.position.set(x,cy,z);l.x=x;l.z=z;
  if(i){const p=levels[i-1],h=64*s/2-.05*s;l.u.uHole.value.set(p.x-h,p.z-h,p.x+h,p.z+h)}})}

/* ---------- textures derived from the terrain ---------- */
const fTex=(a,n,wrap)=>{const t=new THREE.DataTexture(a,n,n,THREE.RedFormat,THREE.FloatType);if(wrap)t.wrapS=t.wrapT=THREE.RepeatWrapping;t.needsUpdate=true;return t};
function mip(t,wrap,an=8){t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=an;t.wrapS=t.wrapT=wrap?THREE.RepeatWrapping:THREE.ClampToEdgeWrapping;t.needsUpdate=true;return t}
let texDone=0;function staticTextures(){if(texDone++)return;U.uDet.value=fTex(DET.h,256,true);
 const n=512,h=new Float32Array(n*n),r=new Float32Array(n*n),d=new Uint8Array(n*n*4),s=new Uint8Array(n*n*4),q=new Float32Array(n*n);
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){const u=i/n,v=j/n,k=j*n+i;let a=0,f=6,m=.5,g=0;for(let o=0;o<6;o++){const e=pnoise(u*f,v*f,f,o+20);a+=e*m;g+=(1-Math.abs(e)*2)*m;f*=2;m*=.52}h[k]=a;r[k]=g;
  q[k]=.5*pnoise(u*14,v*14,14,40)+.35*pnoise(u*40,v*24,8,41)*0+.3*pnoise(u*45,v*45,45,42)+.35*pnoise(u*128,v*128,128,43)+.25*(hash(i,j,9)-.5)}
 const at=(a,i,j)=>a[((j+n)%n)*n+(i+n)%n];
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){const k=j*n+i,g=(a,m)=>[(at(a,i-1,j)-at(a,i+1,j))*m,(at(a,i,j-1)-at(a,i,j+1))*m];let[x,y]=g(h,5);
  d[k*4]=clamp(128+h[k]*150,0,255);d[k*4+1]=clamp(r[k]*170+40,0,255);d[k*4+2]=clamp(128+x*127,0,255);d[k*4+3]=clamp(128+y*127,0,255);
  [x,y]=g(q,1.5);const l=1/Math.hypot(x,y,1);s[k*4]=128+127*x*l;s[k*4+1]=128+127*y*l;s[k*4+2]=255*l;s[k*4+3]=255}
 U.uNoise.value=U.uNoise2.value=mip(new THREE.DataTexture(d,n,n),true);U.uSnowN.value=mip(new THREE.DataTexture(s,n,n),true)}
let bakeRT=[];
function terrainTextures(){for(const k of['uTr','uHN','uHF','uNrmN','uNrmF','uImgN','uImgF','uMskN','uMskF'])U[k].value?.dispose();
 for(const[g,a]of[[W.near,'N'],[W.far,'F']]){U['uH'+a].value=fTex(g.h,g.n);U['uG'+a].value.set(g.x0,g.z0,g.s,g.n);
  const n=g.n,d=new Uint8Array(n*n*4);for(let j=0;j<n;j++)for(let i=0;i<n;i++){const k=j*n+i,x=(g.h[j*n+Math.max(i-1,0)]-g.h[j*n+Math.min(i+1,n-1)])/(2*g.s),z=(g.h[Math.max(j-1,0)*n+i]-g.h[Math.min(j+1,n-1)*n+i])/(2*g.s),l=1/Math.hypot(x,z,1);
   d[k*4]=127.5+127.5*x*l;d[k*4+1]=127.5+127.5*l;d[k*4+2]=127.5+127.5*z*l;d[k*4+3]=255}
  U['uNrm'+a].value=mip(new THREE.DataTexture(d,n,n));U['uMsk'+a].value=mip(new THREE.DataTexture(g.mask,n,n));
  const t=new THREE.CanvasTexture(g.img.canvas);t.colorSpace=THREE.SRGBColorSpace;t.flipY=false;U['uImg'+a].value=mip(t)}
 {const a=W.near.tr,h=new Uint16Array(a.length);for(let i=0;i<a.length;i++)if(a[i])h[i]=THREE.DataUtils.toHalfFloat(a[i]);const t=new THREE.DataTexture(h,W.near.n,W.near.n,THREE.RGBAFormat,THREE.HalfFloatType);t.magFilter=t.minFilter=THREE.LinearFilter;t.needsUpdate=true;U.uTr.value=t}
 U.uMist.value=W.snowline+190;U.uNearC.value.set(W.cx,W.cz,W.near.half);U.uSnowline.value=W.snowline;U.uY0.value=W.y0}
const fsq=(()=>{const c=new THREE.OrthographicCamera(-1,1,1,-1,0,1),m=new THREE.Mesh(new THREE.PlaneGeometry(2,2)),s=new THREE.Scene();m.frustumCulled=false;s.add(m);return(r,mat,rt)=>{m.material=mat;r.setRenderTarget(rt);r.render(s,c);r.setRenderTarget(null)}})();
function bakeLight(r){ // long mountain shadows + sky occlusion, ray-marched over the real relief
 bakeRT.forEach(t=>t.dispose());bakeRT=[];
 [['N',1536],['F',1536]].forEach(([a,n])=>{const rt=new THREE.WebGLRenderTarget(n,n,{depthBuffer:false,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter});bakeRT.push(rt);
  const m=new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,depthTest:false,uniforms:{uHN:U.uHN,uHF:U.uHF,uGN:U.uGN,uGF:U.uGF,uNearC:U.uNearC,uSun:U.uSun,uG:U['uG'+a],uFar:{value:a=='F'?1:0}},vertexShader:'out vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
   fragmentShader:`precision highp float;precision highp sampler2D;in vec2 v;out vec4 o;uniform sampler2D uHN,uHF;uniform vec4 uGN,uGF,uG;uniform vec3 uNearC,uSun;uniform float uFar;
   float bil(sampler2D t,vec2 p,vec4 g){p=(p-g.xy)/g.z;vec2 f=fract(p);ivec2 i=ivec2(floor(p)),m=ivec2(int(g.w)-1),z=ivec2(0);
    return mix(mix(texelFetch(t,clamp(i,z,m),0).r,texelFetch(t,clamp(i+ivec2(1,0),z,m),0).r,f.x),mix(texelFetch(t,clamp(i+ivec2(0,1),z,m),0).r,texelFetch(t,clamp(i+1,z,m),0).r,f.x),f.y);}
   float H(vec2 p){vec2 q=abs(p-uNearC.xy);return max(q.x,q.y)<uNearC.z*.88?bil(uHN,p,uGN):bil(uHF,p,uGF);}
   void main(){vec2 p=uG.xy+v*uG.z*uG.w;float h=H(p)+mix(1.5,12.,uFar);vec2 d=normalize(uSun.xz);float tn=uSun.y/length(uSun.xz),vis=1.,t=mix(12.,60.,uFar);
    for(int i=0;i<76;i++){vis=min(vis,.5+(h+t*tn-H(p+d*t)-t*t/12742000.)/(t*.02));if(vis<=0.)break;t*=1.108;}
    float ao=0.;for(int a=0;a<10;a++){float an=float(a)*.6283;vec2 e=vec2(cos(an),sin(an));float mx=0.,s=mix(14.,70.,uFar);for(int i=0;i<8;i++){mx=max(mx,(H(p+e*s)-h)/s);s*=1.8;}ao+=1.-mx/sqrt(1.+mx*mx);}
    o=vec4(smoothstep(0.,1.,vis),pow(ao/10.,1.15),0.,1.);}`});fsq(r,m,rt);m.dispose();U['uLit'+a].value=rt.texture})}

/* ---------- sky dome ---------- */
let skyMesh,envRT,pmrem;
function buildSky(scene,renderer){pmrem=new THREE.PMREMGenerator(renderer);
 const frag=env=>`${SKY}varying vec3 vD;uniform sampler2D uNoise;uniform vec3 uSunC;uniform float uCl,uNight;
 void main(){vec3 d=normalize(vD);vec3 c=skyBase(d);
 ${env?`if(d.y<0.)c=mix(c,(uSunC*max(uSun.y,.1)*.2+uHor*.45)*vec3(.92,.96,1.),smoothstep(0.,-.12,d.y));c=mix(c,vec3(dot(c,vec3(.25,.6,.15))),.60)*1.18;`:`
 if(d.y>-.02){vec2 u=d.xz/(max(d.y,0.)+.12);vec2 w=vec2(uTime*.0007,0.);
  vec2 wp=(texture2D(uNoise,u*.09+w).ba-.5)*.55,uu=u+wp;
  #define CD(p) (texture2D(uNoise,(p)*.055+w).r*.50+texture2D(uNoise,(p)*vec2(.16,.11)+w*2.).r*.27+texture2D(uNoise,(p)*.47+w*3.).r*.15+texture2D(uNoise,(p)*1.3+w*5.).r*.08)
  float a=CD(uu);vec2 sl=uSun.xz*.16;float s=CD(uu+sl)*.5+CD(uu+sl*2.4)*.3+CD(uu+sl*4.5)*.2;
  float cv=smoothstep(.62-.4*uCl,.98-.48*uCl,a)*smoothstep(0.,.12,d.y)*.8;float mu=max(dot(d,uSun),0.);
  float th=smoothstep(.0,.25,a-(.62-.4*uCl));vec3 lit=mix(uHor*.62,uHor*.40,th)+uSunC*(.27+.6*pow(mu,14.)*(1.-.7*th))*exp(-max(s-.47,0.)*6.5);c=mix(c,lit,cv*(1.-max(uStorm,uOver)));
  if(uNight>.01){vec3 g=d*170.,i=floor(g),f=fract(g)-.5;float h=fract(sin(dot(i,vec3(12.9,78.2,37.7)))*43758.5),k=fract(h*917.);if(h>.984)c+=mix(vec3(1.,.85,.7),vec3(.75,.87,1.),k)*uNight*(1.-cv)*(1.-max(uStorm,uOver))*smoothstep(.0,.2,d.y)*(.12+.9*pow(k,6.))*(.8+.2*sin(uTime*(3.+k*5.)+h*900.))*smoothstep(.30,.05,length(f));}}
 float sd=dot(d,uSun);c+=uSunC*smoothstep(.99994,.99998,sd)*18.*(1.-max(uStorm,uOver));`}
 gl_FragColor=vec4(c,1.);}`;
 const mk=e=>new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:U,vertexShader:'varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=p.xyww;}',fragmentShader:frag(e)});
 const g=new THREE.SphereGeometry(10,48,32);skyMesh=new THREE.Mesh(g,mk(false));skyMesh.frustumCulled=false;skyMesh.renderOrder=5;scene.add(skyMesh);
 const es=new THREE.Scene(),em=new THREE.Mesh(g,mk(true));em.frustumCulled=false;es.add(em);
 skyMesh.bake=()=>{envRT?.dispose();envRT=pmrem.fromScene(es,0,.1,100);scene.environment=envRT.texture}}

/* ---------- carved snow tracks: a scrolling 82 m window at 4 cm per pixel ---------- */
const TW=81.92,TR=4096;const track={};
function buildTrack(){track.rt=new THREE.WebGLRenderTarget(TR,TR,{depthBuffer:false,type:THREE.HalfFloatType,format:THREE.RGFormat});track.rt.texture.wrapS=track.rt.texture.wrapT=THREE.RepeatWrapping;U.uTrack.value=track.rt.texture;
 const g=track.g=new THREE.BufferGeometry(),N=48;track.p=new Float32Array(N*4*3);track.u=new Float32Array(N*4*3);g.setAttribute('position',new THREE.BufferAttribute(track.p,3));g.setAttribute('a',new THREE.BufferAttribute(track.u,3));
 const ix=[];for(let i=0;i<N;i++)ix.push(i*4,i*4+1,i*4+2,i*4+2,i*4+1,i*4+3);g.setIndex(ix);
 track.m=new THREE.Mesh(g,new THREE.ShaderMaterial({depthTest:false,depthWrite:false,transparent:true,blending:THREE.CustomBlending,blendEquation:THREE.MaxEquation,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,side:THREE.DoubleSide,
  vertexShader:`attribute vec3 a;varying vec3 v;void main(){v=a;gl_Position=vec4(position.xy*2.-1.,0.,1.);}`,
  fragmentShader:`varying vec3 v;void main(){float x=abs(v.x);float w=v.y;float d=1.-smoothstep(w*.3,w+.06,x);float b=smoothstep(w*.6,w+.07,x)*(1.-smoothstep(w+.07,w+.2+.2*v.z,x));gl_FragColor=vec4(d*(.55+.45*v.z),b*(.35+.65*v.z),0.,1.);}`}));
 track.m.frustumCulled=false;track.s=new THREE.Scene();track.s.add(track.m);track.c=new THREE.Camera();track.n=0}
// stamp a segment a->b; half width w, strength k
function stamp(ax,az,bx,bz,w,k){const L=Math.hypot(bx-ax,bz-az);if(L<1e-4)return;const o=w+.42,nx=-(bz-az)/L*o,nz=(bx-ax)/L*o,ex=(bx-ax)/L*.07,ez=(bz-az)/L*.07;
 const X=Math.floor(ax/TW)*TW,Z=Math.floor(az/TW)*TW,lx=ax-X,lz=az-Z,ox=lx<TW/2?TW:-TW,oz=lz<TW/2?TW:-TW,near=v=>v<3||v>TW-3;
 for(const sx of near(lx)?[0,ox]:[0])for(const sz of near(lz)?[0,oz]:[0]){if(track.n>=48)return;const i=track.n++*4,P=track.p,A=track.u;
  [[ax-ex+nx,az-ez+nz,1],[ax-ex-nx,az-ez-nz,-1],[bx+nx,bz+nz,1],[bx-nx,bz-nz,-1]].forEach((q,j)=>{P[(i+j)*3]=(q[0]-X+sx)/TW;P[(i+j)*3+1]=(q[1]-Z+sz)/TW;A[(i+j)*3]=q[2]*o;A[(i+j)*3+1]=w;A[(i+j)*3+2]=k})}}
function flushTrack(r,x,z,reset){const rt=track.rt,S=64,cx=Math.floor(x/TW*TR/S),cz=Math.floor(z/TW*TR/S),n=TR/S;const ac=r.autoClear;r.autoClear=false;
 const cc=new THREE.Color();r.getClearColor(cc);const ca=r.getClearAlpha();r.setClearColor(0,1);
 if(reset||track.cx===undefined||Math.abs(cx-track.cx)>20||Math.abs(cz-track.cz)>20){r.setRenderTarget(rt);r.clear();track.cx=cx;track.cz=cz}
 const strip=(c,v)=>{const q=(((c+n/2)%n)+n)%n;rt.scissorTest=true;v?rt.scissor.set(0,q*S,TR,S):rt.scissor.set(q*S,0,S,TR);r.setRenderTarget(rt);r.clear();rt.scissorTest=false;rt.scissor.set(0,0,TR,TR)};
 while(track.cx!=cx){const d=Math.sign(cx-track.cx);track.cx+=d;strip(track.cx,false)}while(track.cz!=cz){const d=Math.sign(cz-track.cz);track.cz+=d;strip(track.cz,true)}
 if(track.n){track.g.setDrawRange(0,track.n*6);track.g.attributes.position.needsUpdate=track.g.attributes.a.needsUpdate=true;r.setRenderTarget(rt);r.render(track.s,track.c);track.n=0}
 r.setRenderTarget(null);r.setClearColor(cc,ca);r.autoClear=ac;U.uP.value.set(x,z)}
