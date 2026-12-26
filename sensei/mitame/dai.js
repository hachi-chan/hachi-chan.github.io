/* 題：肉でできた字『おなじ顔クリニック』。「お」と「な」の穴から、目がこちらを見ている。字は、指でつまむと のびる。
   使い方：const d=MITAME.dai(置く場所の要素,{base:'mitame/',sawaru:種類=>{}});  d.tomeru(); d.ugokasu();
   題の種類：dai:'hana'（先生、鼻が折れました。何も書かないと、これ）／dai:'onaji'（おなじ顔クリニック）
   触った種類：'tumamu' つまんだ／'poyon' はなした／'me' 目をつついた／'hana' 鼻をつまんだ／'boki' 鼻がもっと曲がった（音をならす時に使う） */
(()=>{"use strict";
// 題の種類。c＝左右の目の場所と横の半分（字の絵の横幅を 1 とした時）、ta＝たて÷横、hana＝「鼻」の場所
const DAI={hana:{f:'dai_hana.webp',c:[[.159,.3640,.094],[.8262,.3590,.098]],ta:1.09815,hana:[.50,.50,.21],mb:[.66,.74],na:'先生、鼻が折れました'},onaji:{f:'dai.webp',c:[[.132,.2712,.055],[.522,.278,.060]],ta:1.13796,mb:[.88,1.08],na:'おなじ顔クリニック'}};
const VS=`#version 300 es
in vec2 p;out vec2 U;void main(){U=p*.5+.5;gl_Position=vec4(p,0.,1.);}`,FS=`#version 300 es
precision highp float;in vec2 U;out vec4 O;uniform sampler2D moji,ke;uniform vec4 hp[3];uniform vec2 hc[3],me_[2];uniform vec3 ec[2];uniform float t,mab[2],mb[2],pu,TA;
float ss(float a,float b,float x){float v=clamp((x-a)/(b-a),0.,1.);return v*v*(3.-2.*v);}
float hash(vec2 p){vec3 a=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float ns(vec2 v){vec2 i=floor(v),f=fract(v);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);}
vec3 gamma(vec3 c){return mix(12.92*c,1.055*pow(max(c,vec3(1e-5)),vec3(.41667))-.055,step(.0031308,c));}
// 目 1 つ。e：目のまん中から（横の半分＝1）、g：見る向き、b：とじ具合、k：0 手術の前 1 手術の後
vec4 me(vec2 e,vec2 g,float b,float k,vec2 up,out float rimY){float x=e.x,ar=pow(max(0.,1.-x*x*.86),.72);float hi=up.x*ar,lo=-up.y*pow(max(0.,1.-x*x*.86),.85),li=mix(hi,lo,b);rimY=li;if(abs(x)>1.05||e.y>hi+.30||e.y<lo-.20)return vec4(0.);
 float R=1.08;vec2 n=e/R;float z=sqrt(max(0.,1.-dot(n,n)));vec3 N=vec3(n,z);vec2 c=g*.50;float r=length((n-c)*vec2(1.,1.+.12*abs(g.y))),ir=mix(.36,.50,k),a=atan(n.y-c.y,n.x-c.x);
 float v=ns(vec2(a*9.,r*7.))*.6+ns(vec2(a*31.,r*3.))*.4;vec3 s=mix(vec3(.80,.74,.70),vec3(.93,.93,.94),k);s=mix(s,vec3(.74,.20,.16),(1.-k)*(ss(.36,1.,abs(x))*.42+.55*ss(.80,.93,ns(vec2(n.x*5.+3.*ns(n*3.),n.y*19.+n.x*4.)))*ss(.30,.8,abs(x))));
 vec3 q=mix(mix(vec3(.10,.05,.025),vec3(.34,.19,.09),v),mix(vec3(.10,.22,.40),vec3(.55,.80,.92),v),k);q*=.55+.75*ss(0.,ir,r);q=mix(q,vec3(.02),ss(ir*.80,ir*.99,r));q=mix(q,vec3(.006),1.-ss(pu*.92,pu,r));
 vec3 col=mix(q,s,ss(ir-.02,ir+.02,r))*(.34+.80*max(0.,dot(N,normalize(vec3(-.25,.55,.8)))));col*=.42+.58*ss(-.02,.42,li-e.y);col*=.75+.25*ss(-.02,.16,e.y-lo);
 vec2 w=n-vec2(-.20,.26);col+=vec3(1.)*(1.-ss(.085,.105,length(w)))*.95;col+=vec3(.8,.95,1.)*(1.-ss(.03,.05,length(n-vec2(.17,-.20))))*.55;col+=.05;return vec4(gamma(col),1.);}
void main(){vec2 q=vec2(U.x,(1.-U.y)*TA);for(int i=0;i<3;i++){vec2 d=q-hc[i]-hp[i].xy;float w=exp(-dot(d,d)/(.0128+.6*dot(hp[i].xy,hp[i].xy)));q-=hp[i].xy*w;}
 q+=.0014*vec2(sin(q.y*9.+t*1.3),cos(q.x*8.+t*1.1));vec4 o=vec4(0.);
 for(int i=0;i<2;i++){vec2 c=ec[i].xy;float hw=ec[i].z;vec2 e=(q-c)/hw;e.y=-e.y;float an=i==0?-.10:.10;e=mat2(cos(an),-sin(an),sin(an),cos(an))*e;if(abs(e.x)<1.25&&abs(e.y)<1.1){float rim;vec2 up_=i==0?vec2(.46,.44):vec2(.62,.50);vec4 m=me(e,me_[i],mab[i],float(i),up_,rim);
   if(m.a>0.){if(e.y>rim){vec2 k=vec2(c.x+(q.x-c.x)*.62,c.y-hw*(mb[i]+(mb[i]>.85?.22:.08)*min(1.,e.y-rim)-.10*e.x*e.x));vec3 f=texture(moji,vec2(k.x,k.y/TA)).rgb;f*=.62+.38*ss(0.,.34,e.y-rim)+.10*ss(.9,.2,abs(e.x));f*=1.-.45*(1.-ss(.0,.045,e.y-rim));m.rgb=f;}o=m;}}}
 if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<TA){vec4 m=texture(moji,vec2(q.x,q.y/TA));if(m.a<.97){float ed=ss(0.,.05,q.x)*ss(0.,.05,1.-q.x)*ss(0.,.04,q.y)*ss(0.,.05,TA-q.y);m.a=mix(max(0.,m.a-.10)*1.08*mix(ed,1.,ss(.75,.97,m.a)),m.a,ss(.80,.97,m.a));}o=vec4(mix(o.rgb*o.a,m.rgb,m.a),max(o.a,m.a));if(m.a<1.&&o.a>0.)o.rgb/=max(o.a,1e-3);}
 for(int i=0;i<2;i++){vec2 c=ec[i].xy;float hw=ec[i].z;vec2 e=(q-c)/hw;e.y=-e.y;float an=i==0?-.10:.10;e=mat2(cos(an),-sin(an),sin(an),cos(an))*e;vec2 up=i==0?vec2(.46,.44):vec2(.62,.50);float b=mab[i],s=mix(1.,-.62,b);s=abs(s)<.10?(s<0.?-.10:.10):s;float y=e.y/(up.x*s);vec2 k=vec2(.5+e.x*.40,(248.-86.*y)/256.);if(k.x>0.&&k.x<1.&&k.y>0.01&&k.y<.99){vec4 h=texture(ke,vec2(k.x,(k.y+float(i))*.5));o=vec4(mix(o.rgb,h.rgb*.25,h.a),max(o.a,h.a));}}
 O=vec4(o.rgb*o.a,o.a);}`;
const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x;
(window.MITAME=window.MITAME||{}).dai=(oya,op={})=>{const D_=DAI[op.dai||'hana'],C_=D_.c,TA=D_.ta,HN=D_.hana,base=op.base||'mitame/',cv=document.createElement('canvas');cv.style.cssText='display:block;width:100%;aspect-ratio:1/'+TA+';touch-action:none;cursor:grab';cv.setAttribute('role','img');cv.setAttribute('aria-label',D_.na);oya.append(cv);
 const g=cv.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false}),oto=op.sawaru||(()=>{});if(!g)return null;let P=null,u={},T=[],on=true,mie=true,last=0,now=0,pt=null;
 const pl=[0,1,2].map(()=>({c:[0,0],x:0,y:0,vx:0,vy:0,t:null})),me=[[0,0],[0,0]],mab=[0,0],bT=[1.4,2.1],bl=[-1,-1];let n=0,gr=null,ita=0,oru=0;
 const mk=(t,s)=>{const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(o));return o};
 const tex=i=>{const t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,i);g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);for(const k of[g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,k,g.CLAMP_TO_EDGE);return t};
 const im=async s=>{const i=new Image();i.src=base+s;await i.decode();return i};
 const yomi=Promise.all([im(D_.f),im('dai_ke.webp')]).then(a=>{P=g.createProgram();g.attachShader(P,mk(g.VERTEX_SHADER,VS));g.attachShader(P,mk(g.FRAGMENT_SHADER,FS));g.bindAttribLocation(P,0,'p');g.linkProgram(P);for(let i=0;i<g.getProgramParameter(P,g.ACTIVE_UNIFORMS);i++){const q=g.getActiveUniform(P,i);u[q.name.replace('[0]','')]=g.getUniformLocation(P,q.name)}T=a.map(tex);const b=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,b);g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0)});
 const xy=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.width]};
 cv.addEventListener('pointerdown',e=>{const[x,y]=xy(e);cv.setPointerCapture(e.pointerId);const p=pl[n=(n+1)%3];p.c=[x,y];p.x=p.y=p.vx=p.vy=0;p.t=[0,0];gr=p;pt=[x,y];let h=0;C_.forEach((c,i)=>{if(Math.hypot(x-c[0],y-c[1])<c[2]*1.15&&bl[i]<0){bl[i]=0;h=1}});const hn=HN&&!h&&Math.hypot(x-HN[0],y-HN[1])<HN[2];p.hn=hn;oru=0;oto(h?'me':hn?'hana':'tumamu');cv.style.cursor='grabbing'});
 const hanasu=()=>{if(!gr)return;const p=gr;gr=null;p.t=null;cv.style.cursor='grab';if(Math.hypot(p.x,p.y)>.03)oto('poyon')};cv.addEventListener('pointerup',hanasu);cv.addEventListener('pointercancel',hanasu);
 const mv=e=>{pt=xy(e)};addEventListener('pointermove',mv,{passive:true});
 const susumu=dt=>{now+=dt;if(gr&&gr.hn){const l=Math.hypot(gr.x,gr.y);ita=cl(l*9);if(l>.085&&!oru){oru=1;oto('boki')}if(l<.03)oru=0}else ita*=Math.exp(-dt*3);if(gr&&pt){const m=.17,dx=pt[0]-gr.c[0],dy=pt[1]-gr.c[1],l=Math.hypot(dx,dy)||1,f=m*Math.tanh(l/m)/l;gr.t=[dx*f,dy*f]}
  for(const p of pl){const a=p.t||[0,0],k=p.t?420:210,c=p.t?32:9,N=Math.max(1,Math.ceil(dt*150)),h=dt/N;for(let i=0;i<N;i++){p.vx+=((a[0]-p.x)*k-p.vx*c)*h;p.vy+=((a[1]-p.y)*k-p.vy*c)*h;p.x+=p.vx*h;p.y+=p.vy*h}}
  for(let i=0;i<2;i++){const c=C_[i];let q=pt?[cl((pt[0]-c[0])/.55,-1,1),cl(-(pt[1]-c[1])/.55,-.8,.8)]:[Math.sin(now*.6+i*.2)*.6+.25*Math.sin(now*2.3),-.35+.3*Math.sin(now*.43)];const m=me[i],k=1-Math.exp(-dt*13);m[0]+=(q[0]-m[0])*k;m[1]+=(q[1]-m[1])*k;bT[i]-=dt;if(bT[i]<0&&bl[i]<0){bl[i]=0;bT[i]=1.6+Math.random()*3.6}let b=0;if(bl[i]>=0){bl[i]+=dt;const x=bl[i];b=x<.09?x/.09:x<.14?1:1-(x-.14)/.17;if(x>.31)bl[i]=-1}mab[i]=cl(Math.max(b,i?0:.20+.05*Math.sin(now*.9),ita*(i?.72:.95)))}};
 const egaku=()=>{if(!P)return;const r=cv.clientWidth,d=Math.min(2,devicePixelRatio||1),w=Math.round(r*d),h=Math.round(r*TA*d);if(!w)return;if(cv.width!==w){cv.width=w;cv.height=h}g.viewport(0,0,w,h);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);g.disable(g.BLEND);g.useProgram(P);T.forEach((t,i)=>{g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,t)});g.uniform1i(u.moji,0);g.uniform1i(u.ke,1);g.uniform1f(u.t,now);g.uniform1f(u.TA,TA);g.uniform1f(u.pu,.15+.03*Math.sin(now*.7));g.uniform3fv(u.ec,C_.flat());g.uniform1fv(u.mab,mab);g.uniform1fv(u.mb,D_.mb);g.uniform2fv(u.me_,me.flat());g.uniform2fv(u.hc,pl.flatMap(p=>p.c));g.uniform4fv(u.hp,pl.flatMap(p=>[p.x,p.y,0,0]));g.drawArrays(g.TRIANGLE_STRIP,0,4)};
 if(window.IntersectionObserver)new IntersectionObserver(a=>mie=a[0].isIntersecting).observe(cv);
 const mawaru=t=>{if(!on)return;requestAnimationFrame(mawaru);const dt=Math.min(.05,(t-last)/1000||.016);last=t;if(!mie||document.hidden)return;susumu(dt);egaku()};requestAnimationFrame(mawaru);
 return{cv,yomi,susumu,egaku,tomeru(){on=false},ugokasu(){if(!on){on=true;requestAnimationFrame(mawaru)}},kesu(){on=false;removeEventListener('pointermove',mv);cv.remove()}}};
})();
