/* 見た目の部品：肌・目・歯・布の描き方を、写真に近い描き方へ差し替える。scene.js のすぐ後に読むだけで効く。ゲームの中身・顔の形は変えない */
(()=>{"use strict";
const HADA_COM=`
float G1_(float a,float w){return exp(-(a*a)/(w*w));}
// 仕上げの色：黒はしまり、明るい所は白くとばさず丸める
vec3 siage(vec3 c){c=max(c,vec3(0.));float g=dot(c,vec3(.3,.59,.11));c*=mix(.80,1.,smoothstep(0.,.20,g));c=c*(1.+c*.16)/(1.+c*.62);return mix(12.92*c,1.055*pow(max(c,vec3(1e-5)),vec3(.41667))-.055,step(.0031308,c));}
`;
const TONE_OLD="vec3 tone(vec3 c,vec2 f){c=agx(c*uE);c+=(h21(f+uT)-.5)*.012;return c;}",
TONE_NEW=HADA_COM+"vec3 tone(vec3 c,vec2 f){c=siage(c*uE*.64);float l=dot(c,vec3(.3,.59,.11));c+=(h21(f+uT)-.5)*(.020-.010*l);return clamp(c,0.,1.);}";
// きめ・毛穴・色むらを 1 枚にまとめた、くり返し模様（はじめに 1 回だけ描く）
const MOYO=`in vec2 q;out vec4 o;
float ph(vec2 i,float n,float s){i=mod(i,n);vec3 a=fract(vec3((i+s).xyx)*vec3(.1031,.103,.0973));a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float vn_(vec2 p,float n,float s){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(ph(i,n,s),ph(i+vec2(1,0),n,s),f.x),mix(ph(i+vec2(0,1),n,s),ph(i+1.,n,s),f.x),f.y);}
float hi(vec2 p){float h=0.;{float n=24.;vec2 q=p*n,i=floor(q),f=q-i;for(int j=-1;j<=1;j++)for(int k=-1;k<=1;k++){vec2 a=vec2(k,j);vec2 d=f-a-.12-.76*vec2(ph(i+a,n,1.),ph(i+a,n,5.));h-=.95*(.2+.8*ph(i+a,n,9.))*exp(-dot(d,d)*(24.+70.*ph(i+a,n,3.)));}}
 {float n=44.;vec2 q=p*n,i=floor(q),f=q-i;float a1=9.,a2=9.;for(int j=-1;j<=1;j++)for(int k=-1;k<=1;k++){vec2 a=vec2(k,j);vec2 d=f-a-vec2(ph(i+a,n,21.),ph(i+a,n,37.));float r=dot(d,d);if(r<a1){a2=a1;a1=r;}else a2=min(a2,r);}h-=.44*(1.-smoothstep(0.,.17,sqrt(a2)-sqrt(a1)));}
 h+=.24*(vn_(p*88.,88.,51.)-.5);return h;}
void main(){const float e=1./512.;float h=hi(q),a=hi(q+vec2(e,0.)),b=hi(q+vec2(0.,e));vec2 g=clamp(vec2(h-a,h-b)*1.5,-1.,1.);
 float m=vn_(q*5.,5.,3.)*.5+vn_(q*11.,11.,13.)*.3+vn_(q*23.,23.,33.)*.2;o=vec4(g*.5+.5,clamp(.86+h*.5,0.,1.),m);}`;
const SHD_OLD=SHD,SHD_NEW=`uniform sampler2DShadow tS;uniform float uSh;
float shadow(vec4 S){vec3 s=S.xyz*.5+.5;if(uSh<.5||s.x<.01||s.y<.01||s.x>.99||s.y>.99)return 1.;float r=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2831853,c=cos(r),n=sin(r),a=0.;mat2 m=mat2(c,n,-n,c);const vec2 k[10]=vec2[10](vec2(-.33,-.75),vec2(.45,-.58),vec2(.88,.05),vec2(.40,.72),vec2(-.42,.64),vec2(-.90,-.02),vec2(.14,-.16),vec2(-.18,.26),vec2(.52,.18),vec2(-.50,-.28));for(int i=0;i<10;i++)a+=texture(tS,s+vec3(m*k[i]*3.6/1024.,-.0004));return a*.1;}`;
const SHD_KR=SHD_NEW.replace('i<10;i++)a+=','i<5;i++)a+=').replace('return a*.1;','return a*.2;').replace('k[i]*3.6','k[i*2]*3.6');
const HADA=(v2,kr)=>`in vec3 P,N${v2?',Ob':''};${v2?'uniform vec4 uSc;uniform sampler2D tI;':''}in vec2 T,K;in vec4 S;uniform sampler2D tC,tN,tD,tM,tP,tW,tMo;${v2?'uniform sampler2D tH;':''}uniform vec3 uCam;uniform float uE,uT,uBack,uFlush,uPale,uSweat,uSwell,uClean,uGloss,uOil;uniform vec2 uShut;uniform vec4 uEU,uBt;uniform vec3 uTm;uniform float uW[7];uniform vec4 uDr[${ND}];out vec4 o;`+(kr?SHD_KR:SHD_NEW)+ENV+TONE_NEW+`
float el(vec2 c,vec2 r){vec2 d=(T-c)/r;return exp(-dot(d,d));}
float el2(float cx,float cy,float rx,float ry){vec2 d=(vec2(abs(T.x-.5),T.y)-vec2(cx,cy))/vec2(rx,ry);return exp(-dot(d,d));}
void main(){vec3 V=normalize(uCam-P),n=normalize(N);if(!gl_FrontFacing)n=-n;vec2 uv=T-vec2(uBack,0.);float fr_=1.-uBack;
 float lip=el(vec2(.5,.432),vec2(.085,.052))*fr_,oral=smoothstep(.10,.80,K.y),me=max(el(uEU.xy,vec2(.062,.030)),el(uEU.zw,vec2(.062,.030)))*fr_;
 // 大きいむら（色）と、線のゆらぎ
 vec4 q1=texture(tMo,uv*vec2(1.7,1.7)),q2=texture(tMo,uv*vec2(4.3,4.1)+.37),q3=texture(tMo,uv.yx*vec2(9.7,9.1)+.11);
 vec2 yu=(vec2(q2.a+.6*q3.a,${kr?'q1.a':'texture(tMo,uv.yx*4.1+.7).a'}+.6*q3.a)-.80)*vec2(.0052,.0062)*(1.-min(1.,me*1.6))*(1.-min(1.,lip*1.7))*fr_;vec2 uw=uv+yu;
 vec3 c;vec4 t=vec4(.5,.5,1.,1.),t2=t,p=vec4(0.);float cl=uClean;
 if(uBack>.5){c=pow(texture(tC,uv).rgb,vec3(uBt.w))*uBt.rgb;${v2?'if(uSc.a>.0){float k=uSc.a*smoothstep(44.,58.,Ob.y+max(0.,-Ob.z-30.)*.6);c=mix(c,uSc.rgb*(.94+.12*q2.a),k);}':''}}
 else{p=texture(tP,uv);float wh=max(uClean,smoothstep(.18,.80,p.r));cl=max(wh,smoothstep(.10,.90,p.a));float lm=exp(-dot((uv-vec2(.5,.432))/vec2(.085,.052),(uv-vec2(.5,.432))/vec2(.085,.052)));c=texture(tD,uv).rgb;c*=mix(mix(uTm,vec3(1.),smoothstep(.35,.8,lm)*.65),vec3(1.),wh);c=mix(texture(tC,uw).rgb,c,cl);t=mix(texture(tN,uw),texture(tM,uv),cl);t2=mix(texture(tN,uw,2.4),texture(tM,uv,2.4),cl);}
 ${v2?HZG:''}
 vec3 px=dFdx(P),py=dFdy(P);vec2 ux=dFdx(T),uy=dFdy(T);float dt=ux.x*uy.y-ux.y*uy.x;vec3 Tg=normalize((px*uy.y-py*ux.y)*sign(dt)+1e-6),B=normalize((py*ux.x-px*uy.x)*sign(dt)+1e-6);
 float le=(el(uEU.xy,vec2(.105,.040))*uShut.x+el(uEU.zw,vec2(.105,.040))*uShut.y)*fr_;
 float ao=min(K.x,1.)*t.b;ao=mix(ao,max(ao,.80),clamp(le*1.25,0.,1.));
 float nose=el(vec2(.5,.600),vec2(.055,.060))*fr_,chk=el2(.19,.565,.105,.085)*fr_,fore=el(vec2(.5,.87),vec2(.22,.07))*fr_,ear=el2(.455,.60,.05,.11)*fr_,beard=max(el(vec2(.5,.33),vec2(.20,.085)),el(vec2(.5,.525),vec2(.09,.022)))*fr_;
 vec2 sw=vec2(0.);float kw=0.;
 if(uBack<.5){float a0=uW[0]*smoothstep(.810,.838,T.y)*smoothstep(.95,.93,T.y),a1=uW[1]*el(vec2(.5,.800),vec2(.075,.045)),a2=uW[2]*el(vec2(.5,.708),vec2(.075,.055)),a3=(T.x>.5?uW[3]:uW[4])*max(el2(.255,.715,.085,.075),el2(.15,.700,.085,.055)),a4=uW[5]*el2(.150,.500,.110,.120),a5=uW[6]*max(el(vec2(.5,.310),vec2(.13,.06)),el(vec2(.5,.520),vec2(.11,.022)));
  float w=clamp(a0+a1+a2+a3+a4+a5,0.,1.5);if(w>.01){vec3 q=texture(tW,uw).rgb;sw=(q.rg-.5)*2.2*w;kw=(1.-q.b)*w;ao*=1.-.55*clamp(kw,0.,1.);}}
 // ---- 色：線形の色にして、茶の色素と血の色で、むらを足す
 vec3 al=pow(max(c,vec3(.002)),vec3(1.22,1.24,1.24));float g0=dot(al,vec3(.30,.55,.15));
 float raw=1.-.80*cl,hada=(1.-lip*.9)*(1.-oral);
 al=mix(al,vec3(g0)*vec3(1.05,1.,.93),.27*hada);                       // だいだい色のかたよりを、弱める
 float mel=((q1.a-.5)*.62+(q2.a-.5)*.34+(q3.a-.5)*.20)*raw+.05*fore-.03*chk,hem=((${kr?'q1.a':'texture(tMo,uv.yx*2.6+.23).a'}-.5)*.80+(q3.a-.5)*.42)*(.35+.65*raw)+.16*nose+.13*chk+.22*ear-.04*fore-.06*beard;
 al*=exp(-mel*vec3(.52,.86,1.20)*hada-hem*vec3(.02,.80,.62)*hada);al*=mix(vec3(1.),vec3(.93,.985,1.03),beard*.55*hada);
 float red=clamp(p.b*.95+uFlush*(.55*nose+.62*chk+.34*fore+.8*ear+.16)+uSwell*(.5*nose+.35*chk)+kw*.5,0.,1.3)*(.72+.55*q2.a);
 al*=mix(vec3(1.),vec3(1.05,.50,.47),min(red,1.)*.72);al=mix(al,vec3(dot(al,vec3(.33)))*vec3(1.03,1.,.94),uPale*.40);
 float br=uSwell*(el2(.146,.745,.085,.036)+el2(.146,.690,.085,.030)+.45*nose)*fr_;al*=mix(vec3(1.),vec3(.50,.34,.60),clamp(br,0.,1.)*.72);
 al=mix(al,vec3(.24,.042,.038),oral);
 // ---- 汗・なみだ・しずく
 float wet=p.g;vec2 sd=vec2(0.);float dro=0.;
 if(uBack<.5){float sm=uSweat*clamp(fore*1.25+nose*.7+el(vec2(.5,.525),vec2(.10,.018))*.9+chk*.45,0.,1.);if(sm>.02){vec2 g=T*vec2(150.,150.),i=floor(g);for(int y=0;y<2;y++)for(int x=0;x<2;x++){vec2 j=i+vec2(x,y)-step(.5,1.-fract(g));float h=h21(j),r=.44*sm*h*h;if(h>.35){vec2 d=(g-j-.5-.28*(vec2(h21(j+7.),h21(j+13.))-.5));float q=length(d*vec2(1.,.86))/max(r,.02);if(q<1.){sd=d/r*1.15;dro=1.-smoothstep(.75,1.,q);}}}}
  for(int i=0;i<${ND};i++){vec4 D=uDr[i];if(D.z>0.){vec2 d=(T-D.xy)/D.z;d.y*=d.y>0.?1./D.w:1.;float q=length(d);if(q<1.){sd=d*1.2;dro=max(dro,1.-smoothstep(.82,1.,q));}}}}
 wet=max(wet,dro);al*=mix(1.,.84,dro);
 // ---- 細かい形：毛穴ときめ（近づくほど見える）
 float mpp=max(length(px),length(py)),nr=1.-smoothstep(.12,.42,mpp),nf=1.-smoothstep(.30,.95,mpp);vec4 po=texture(tMo,uv*17.5),pb=${kr?'q3':'texture(tMo,uv*6.8+.31)'};
 float ks0=(.52+.34*nose+.26*chk+.10*fore)*(1.-.86*lip)*(1.-.70*cl)*(1.-oral)*(1.-me*.7);vec2 pn=((po.xy*2.-1.)*nr*2.1+(pb.xy*2.-1.)*nf*.75)*ks0;
 vec2 s1=(t.rg-.5)*1.1,s2=(t2.rg-.5)*1.1;float ks=1.45+1.1*lip-.55*cl;vec3 dn=(Tg*sd.x+B*sd.y)*dro;
 vec3 nb=normalize(n-(Tg*(s2.x+sw.x*.7)+B*(s2.y+sw.y*.7))*1.35),nd=normalize(n-(Tg*(s1.x+sw.x)+B*(s1.y+sw.y))*1.35-(Tg*pn.x+B*pn.y)*.50),nsz=normalize(n-(Tg*(s1.x*ks+sw.x*1.3)+B*(s1.y*ks+sw.y*1.3))-(Tg*pn.x+B*pn.y)+dn);
 ${v2?'if(uBack<.5){vec4 ik=texture(tI,uv);if(ik.a>.004){float ia=min(ik.a,1.)*(.95-.22*nr*(1.-smoothstep(.45,.85,po.b)));al=mix(al,ik.rgb/ik.a*(.90+.20*q3.a),ia);}}':''}
 al*=mix(vec3(1.),mix(vec3(.60,.46,.40),vec3(1.05),smoothstep(.40,.92,po.b)),min(1.,nr*ks0*1.35));al*=mix(1.,.90+.12*smoothstep(.45,.95,pb.b),nf*hada);
 // ---- 光
 float sh=shadow(S),d=dot(n,uL),dr=dot(nb,uL),dg=dot(nd,uL);
 vec3 kd=vec3(pow(max(0.,.42+.58*dr),1.55),pow(max(0.,.34+.66*mix(dr,dg,.6)),1.52),pow(max(0.,.29+.71*dg),1.46));
 vec3 shc=vec3(pow(sh,.55),sh*.96+.04*sqrt(sh),pow(sh,1.10));shc=mix(shc,vec3(1.),vec3(.135,.060,.045));
 vec3 key=vec3(3.30,3.16,2.98)*kd*mix(vec3(1.),shc,smoothstep(-.35,.10,d));
 vec3 F2=normalize(vec3(.86,.12,.52)),F3=normalize(vec3(-.24,.15,1.));vec3 fil=vec3(.40,.415,.435)*max(0.,(dot(nd,F2)+.30)/1.30)+vec3(.30,.31,.33)*max(0.,dot(nd,F3));
 vec3 amb=mix(vec3(.17,.145,.14),vec3(.36,.375,.39),nd.y*.5+.5);
 vec3 occ=vec3(.32+.68*ao,.16+.84*ao,.12+.88*ao);occ*=mix(1.,ao,.45);
 vec3 col=al*(key*mix(vec3(1.),occ,.66)+(fil+amb)*occ);
 // ---- てかり：広いつやと、するどいつやの 2 つ。毛穴の所は光らない
 float shy=fore+nose+chk*.8+el2(.10,.60,.05,.05)*.5,mu=.55+.9*q2.a*q3.a*2.;
 wet=clamp(wet+uSweat*.30*(fore+nose)+oral*.9+uGloss*cl*(lip*.95+shy*.20)+uOil*(1.-cl)*shy*.24,0.,1.);float nv=clamp(dot(nsz,V),0.,1.);vec3 H=normalize(V+uL);float nh=max(0.,dot(nsz,H)),vh=max(0.,dot(V,H)),nl=max(0.,dot(nsz,uL)),Fr=.028+.972*pow(1.-vh,5.);
 float por=mix(1.,.45+.62*po.b,nr);
 float r1=mix(.46-.07*nose-.05*fore,.30,wet),r2=mix(.27-.03*nose-.05*lip,.085,wet);float A1=sq(r1*r1),A2=sq(r2*r2);
 float D1=A1/(3.1416*sq(nh*nh*(A1-1.)+1.)),D2=A2/(3.1416*sq(nh*nh*(A2-1.)+1.));float Gv=.5/max(.08,mix(2.*max(nl,.05)*max(nv,.05),max(nl,.05)+max(nv,.05),r1*r1));
 col+=vec3(3.1,3.05,3.)*(D1*.44*mix(1.,.55+.9*q3.a,raw)+min(D2,120.)*mix(.10+.12*shy,.62,wet)*mu)*Fr*Gv*nl*sh*ao*por*mix(.92,1.1,cl);
 vec3 R=reflect(-V,nsz);float fe=.026+.50*pow(1.-nv,5.);col+=envm(R,mix(.80,.10,wet))*fe*mix(.34,1.45,wet)*ao*ao*mix(.45,1.,sh)*por;
 // ---- うぶ毛のふち光・耳のすける赤
 float rim=pow(1.-max(0.,dot(n,V)),3.2);col+=vec3(.46,.50,.52)*rim*ao*(.10+.42*max(0.,dot(n,normalize(vec3(-.5,.45,-.62)))+.35)+.10*max(0.,d));
 col+=al*vec3(1.8,.22,.10)*ear*max(0.,-d+.25)*.45;
 col*=mix(1.,.10+.45*ao,oral*.75);
 o=vec4(tone(col,gl_FragCoord.xy),1.);}`;
const prog0=View.prototype.prog;
Stage.prototype.prog=function(n,vs,fs){if(window.MITAME_MAE)return prog0.call(this,n,vs,fs);if(fs.includes(TONE_OLD))fs=fs.replace(TONE_OLD,TONE_NEW);if(fs.includes(SHD_OLD))fs=fs.replace(SHD_OLD,SHD_NEW);if(n==="skin"){const v2=fs.includes("uSc");this.karuiSkin=()=>prog0.call(this,"skinK",vs,LIB+HADA(v2,1));fs=LIB+HADA(v2,0)}if(n==="obj")fs=fs.replace("vec3 k=c*(vec3(2.9,2.85,2.75)*max(0.,(d+.22)/1.22)","vec3 k=c*(vec3(2.35,2.32,2.26)*max(0.,(d+.22)/1.22)");return prog0.call(this,n,vs,fs)};
// ---- まつ毛：ふちから前へ出て、弧をえがいて上がる。4 本ずつ先が集まる。目じりほど長い
const H1=s=>{const x=Math.sin(s*91.7+13.1)*43758.5;return x-Math.floor(x)};
const lr0=Stage.prototype.lashRoots,la0=Stage.prototype.lashes;Stage.prototype.lashRoots=function(){if(window.MITAME_MAE)return lr0.call(this);const m=this.face.m;this.lr=[];for(let e=0;e<2;e++)for(const[k,nl,l0,up,cn]of[["rimUp",92,6.9,1,4],["rimDp",38,3.0,0,3]]){const a=m[k][e];for(let i=0;i<nl;i++){const u=(i+.5+.7*(H1(i+e*50+up*99)-.5))/nl,f=clamp(up?.05+.93*u:.12+.84*u)*(a.length-1),j=min(a.length-2,floor(f)),c=floor((i+.8*H1(floor(i/cn)*3+e))/cn),uc=((c+.5)*cn)/nl;this.lr.push({a:a[j],b:a[j+1],t:f-j,u,e,up,l:l0*(.78+.44*H1(i*3+e*7)),j:uc-u,k:H1(i*9+e*3)-.5,g:H1(c*7+e*31+up)-.5})}}
 this.la=new Float32Array(6*6200);const g=this.g;g.bindBuffer(g.ARRAY_BUFFER,this.lb);g.bufferData(g.ARRAY_BUFFER,this.la.byteLength,g.DYNAMIC_DRAW)};
Stage.prototype.lashes=function(cam,mpp){if(window.MITAME_MAE)return la0.call(this,cam,mpp);if(this.la.length<6*6200)this.lashRoots();const f=this.face,A=this.la;let o=0;const iM=m4.inv(this.M),c=m4.pt(iM,cam),l2=this.u.lash2,N=7,pts=[];for(let i=0;i<=N;i++)pts.push([0,0,0]);
 for(const q of this.lr){const[LK,WK]=l2?l2[q.e]:this.u.lash;if(LK<.02)continue;const p=v3.mix(f.at(q.a),f.at(q.b),q.t),sd=q.e?-1:1,sh=this.shut[q.e]||0,K=min(1.25,f.eyeS[q.e]||1),ex=max(0,LK-.8),w=q.u;
  const L=q.l*K*(q.up?(.56+.62*ss(.02,.74,w)*(1-.30*ss(.88,1,w)))*(.62+.56*LK):(.74+.34*w)*min(1.2,.62+.45*LK)),wd=34*K,soto=((w-.36)*(.62+.42*ex)+q.g*.16)*sd,
   t0=q.up?-.10-1.0*sh:.10,t1=q.up?lerp(1.16+.22*min(1,ex),.12,sh):-1.02,st=L/N;
  let x=p[0],y=p[1],z=p[2];for(let i=0;i<=N;i++){const t=i/N,P0=pts[i];P0[0]=x+q.j*wd*sd*t*t*.62;P0[1]=y;P0[2]=z;const th=t0+(t1-t0)*Math.pow(t,.80)+q.k*.16*t,s=soto*(.5+.8*t),k=st/Math.hypot(1,s);x+=s*k;y+=sin(th)*k;z+=cos(th)*k}
  const w0=max(.074*K*WK*(q.up?1:.72),mpp*.62),al=clamp(.112*K*WK*(q.up?1:.75)/max(w0,.02),.14,1),vd=v3.nor(v3.sub(c,p));
  for(let i=0;i<=N;i++){const a=pts[max(0,i-1)],b=pts[min(N,i+1)],s=v3.nor(v3.cross(v3.sub(b,a),vd)),t=i/N,ww=w0*(1-.82*t*t)*.5+mpp*.10;for(const k of[-1,1]){if(o/6>=6190)break;const X=pts[i][0]+s[0]*ww*k,Y=pts[i][1]+s[1]*ww*k,Z=pts[i][2]+s[2]*ww*k;if((i===0&&k===-1)&&o){A.set(A.subarray(o-6,o),o);o+=6;A[o]=X;A[o+1]=Y;A[o+2]=Z;A[o+3]=0;A[o+4]=0;o+=6}A[o]=X;A[o+1]=Y;A[o+2]=Z;A[o+3]=k;A[o+4]=al*(1-.5*t*t*t);o+=6}}
 }this.lashN=o/6;const g=this.g;g.bindBuffer(g.ARRAY_BUFFER,this.lb);g.bufferSubData(g.ARRAY_BUFFER,0,A.subarray(0,o))};
const use0=View.prototype.use;
Stage.prototype.use=function(n){const kr=n==="skin"&&!window.MITAME_MAE&&(window.MITAME_KARUI??this.q<.82);if(kr&&!this.progs.skinK&&this.karuiSkin){const c=this.g.getParameter(this.g.CURRENT_PROGRAM);this.karuiSkin();this.g.useProgram(c)}const u=use0.call(this,kr&&this.progs.skinK?"skinK":n);if(n==="skin"&&!window.MITAME_MAE){if(!this.tMo)this.moyo();if(this.tMo)this.bind(u,"tMo",8,this.tMo)}return u};
Stage.prototype.moyo=function(){const g=this.g,W=512,t=g.createTexture();g.activeTexture(g.TEXTURE8);g.bindTexture(g.TEXTURE_2D,t);g.texImage2D(g.TEXTURE_2D,0,g.RGBA8,W,W,0,g.RGBA,g.UNSIGNED_BYTE,null);const f=g.createFramebuffer(),pv=g.getParameter(g.FRAMEBUFFER_BINDING),vp=g.getParameter(g.VIEWPORT),cp=g.getParameter(g.CURRENT_PROGRAM);
 g.bindFramebuffer(g.FRAMEBUFFER,f);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,t,0);prog0.call(this,"moyo","in vec2 a0;out vec2 q;void main(){q=a0*.5+.5;gl_Position=vec4(a0,0.,1.);}",MOYO);g.useProgram(this.progs.moyo.p);g.viewport(0,0,W,W);g.disable(g.DEPTH_TEST);g.disable(g.BLEND);g.bindVertexArray(this.qb);g.drawArrays(g.TRIANGLE_STRIP,0,4);g.bindVertexArray(null);
 g.bindFramebuffer(g.FRAMEBUFFER,pv);g.viewport(...vp);g.enable(g.DEPTH_TEST);g.bindTexture(g.TEXTURE_2D,t);g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.REPEAT);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.REPEAT);if(this.aniso)g.texParameterf(g.TEXTURE_2D,this.aniso.TEXTURE_MAX_ANISOTROPY_EXT,4);g.deleteFramebuffer(f);this.tMo=t;g.useProgram(cp)};
})();
