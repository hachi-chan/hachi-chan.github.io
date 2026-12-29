// 内見の部屋の日なた。Blenderで描いた絵を12枚の「太陽の高さ」ごとに持ち、画面の点ごとの奥行きから、日の当たる境目をその場で計算して重ねる
import {TOWN,D,EYE,day,md,hiru,jikan,kikan} from './taiyo.js';
import {EL,CAM,SR,SP,SEA} from './e/hyou.js';
const $=i=>document.getElementById(i),V=$('v'),CV=$('cv'),rad=Math.PI/180,st={town:'東京',n:day(3,1),k:4},W=1000,H=806,B='e/';
const g=CV.getContext('webgl2',{alpha:false,antialias:false,preserveDrawingBuffer:!!window.__still});
const VS=`#version 300 es
in vec2 p;out vec2 q;void main(){q=p;gl_Position=vec4(p,0.,1.);}`;
const FS=`#version 300 es
precision highp float;in vec2 q;out vec4 o;
uniform sampler2D A,F0,F1,PM,SE,C0,C1;uniform float t,te,bh,fr,am,a0,a1,on;uniform vec4 vw,sr,r0,r1;uniform vec3 cp,cf,cr,cu;
vec4 spr(sampler2D s,vec4 r,vec2 u,out float k){vec2 v=(u-r.xy)/r.zw;k=0.;if(any(lessThan(v,vec2(.004)))||any(greaterThan(v,vec2(.996))))return vec4(0.);k=texture(s,vec2(v.x*.5+.5,v.y)).r;return texture(s,vec2(v.x*.5,v.y));}
vec2 yz(ivec2 i){vec3 c=floor(texelFetch(PM,clamp(i,ivec2(0),textureSize(PM,0)-1),0).rgb*255.+.5);float l=floor(c.g/16.);return vec2(c.r*16.+l,(c.g-l*16.)*256.+c.b)/4095.;}
float vis(vec2 p,float ty){float y=p.x*6.2-1.6,z=p.y*2.6;if(z<.035&&ty>-.12){y=ty;z=0.;}float w=.03+.009*(y+6.7);return smoothstep(-w,w,z+(y+6.7)*te-bh)*smoothstep(-.035,.035,(1.975-z)/te-.14-y);}
float hi(vec2 u,float ty){vec2 v=u*vec2(textureSize(PM,0))-.5,f=fract(v);ivec2 i=ivec2(floor(v));vec2 a=yz(i),b=yz(i+ivec2(1,0)),c=yz(i+ivec2(0,1)),d=yz(i+ivec2(1,1));vec4 X=vec4(a.x,b.x,c.x,d.x);
 return max(max(X.x,X.y),max(X.z,X.w))-min(min(X.x,X.y),min(X.z,X.w))>.02?min(min(vis(a,ty),vis(b,ty)),min(vis(c,ty),vis(d,ty))):vis(mix(mix(a,b,f.x),mix(c,d,f.x),f.y),ty);}
void main(){vec2 u=vw.xy+(q*vec2(.5,-.5)+.5)*vw.zw;vec3 a=texture(A,u).rgb,f=mix(texture(F0,u).rgb,texture(F1,u).rgb,t),d=normalize(cf+cr*(u.x*2.-1.)+cu*(1.-u.y*2.));
 float ty=d.z<0.?cp.y-cp.z/d.z*d.y:-9.,px=yz(ivec2(u*vec2(textureSize(PM,0)))).x,V=hi(u,ty);
 float s0,s1;vec4 k0=spr(C0,r0,u,s0)*a0,k1=spr(C1,r1,u,s1)*a1;V*=1.-min(1.,s0*a0+s1*a1);vec3 df=f-a;float m=smoothstep(.08,.19,max(df.r,max(df.g,df.b)));vec3 c=a*am+df*mix(fr,V+.18*fr*(1.-V)*(1.-min(1.,s0*a0+s1*a1)),m)*on;
 vec2 s=(u-sr.xy)/sr.zw;if(all(greaterThan(s,vec2(0.)))&&all(lessThan(s,vec2(1.))))c=mix(c,texture(SE,s).rgb,1.-smoothstep(.0,.05,px));
 c=k0.rgb+c*(1.-k0.a);c=k1.rgb+c*(1.-k1.a);o=vec4(c,1.);}`;
const sh=(k,s)=>{const x=g.createShader(k);g.shaderSource(x,s);g.compileShader(x);if(!g.getShaderParameter(x,g.COMPILE_STATUS))throw g.getShaderInfoLog(x);return x},P=g.createProgram();
g.attachShader(P,sh(g.VERTEX_SHADER,VS));g.attachShader(P,sh(g.FRAGMENT_SHADER,FS));g.linkProgram(P);g.useProgram(P);
g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);{const l=g.getAttribLocation(P,'p');g.enableVertexAttribArray(l);g.vertexAttribPointer(l,2,g.FLOAT,false,0,0)}
const U={};for(let i=0;i<g.getProgramParameter(P,g.ACTIVE_UNIFORMS);i++){const n=g.getActiveUniform(P,i).name;U[n]=g.getUniformLocation(P,n)}['A','F0','F1','PM','SE','C0','C1'].forEach((n,i)=>g.uniform1i(U[n],i));
for(const k of ['cp','cf','cr','cu'])g.uniform3fv(U[k],CAM[k]);g.uniform4fv(U.sr,SR);
// ---- 絵を読む（要る物から先に） ----
const TX={},WA={};
function yomu(n){return WA[n]||(WA[n]=new Promise((ok,ng)=>{const i=new Image();i.onload=()=>{const t=g.createTexture();g.activeTexture(g.TEXTURE7);g.bindTexture(g.TEXTURE_2D,t);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,i);for(const [a,b] of [[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,a,b);TX[n]=t;dirty=1;ok(n)};i.onerror=()=>{delete WA[n];ng(n)};i.src=B+n+'.webp'}))}
const has=n=>TX[n],use=(u,n)=>{g.activeTexture(g.TEXTURE0+u);g.bindTexture(g.TEXTURE_2D,TX[n]||TX.a0)};
// ---- 状態 ----
let dirty=1,now={al:0,k:4},cat={a:'cb',b:'cb',t:1};
const bhr=k=>EYE+D*Math.tan(Math.min(k*10,80)*rad),hani=(al,k)=>{const t=Math.tan(al*rad);return {lo:Math.max(0,bhr(k)/t-D),hi:1.975/t-.14,t}};
const kisetsu=n=>SEA.find(s=>n<s[0])[1]+(st.k<1.7?'l':'');
function neko(){const h=hani(hiru(st.town,st.n),st.k);if(h.hi-h.lo<.40)return 'cb';const y=Math.min(2.12,Math.max(.27,h.lo+(h.hi-h.lo)*.6));let b=0;SP.forEach((s,i)=>{if(s.y&&Math.abs(s.y-y)<Math.abs(SP[b].y-y))b=i});const c=SP.find(s=>s.n===cat.b);return c&&c.y&&Math.abs(c.y-y)<.13?c.n:SP[b].n}
function state(jump){const to=neko();if(jump){now.al=hiru(st.town,st.n);now.k=st.k;cat={a:to,b:to,t:1}}else if(to!==cat.b){cat={a:cat.b,b:to,t:0}}yomu(to).catch(()=>{});yomu(kisetsu(st.n)).catch(()=>{});dirty=1;ui()}
function draw(){const h=hani(now.al,now.k),i=Math.max(0,Math.min(EL.length-2,EL.findIndex((e,j)=>now.al<(EL[j+1]||99)))),t=Math.max(0,Math.min(1,(now.al-EL[i])/(EL[i+1]-EL[i])));let a='f'+EL[i],b='f'+EL[i+1];for(const n of [a,b])yomu(n).catch(()=>{});if(!has(a))a=b;if(!has(b))b=a;const on=has(a)?1:0;
 use(0,'a0');use(1,a);use(2,b);use(3,'pos');const se=kisetsu(st.n);use(4,has(se)?se:Object.keys(TX).find(n=>n[0]==='s')||'a0');use(5,cat.a);use(6,cat.b);
 const f1=(n,v)=>g.uniform1f(U[n],v),r=n=>SP.find(s=>s.n===n).r;f1('t',t);f1('te',h.t);f1('bh',bhr(now.k));f1('fr',Math.max(0,Math.min(1,(h.hi-h.lo)/Math.max(.05,h.hi))));f1('am',1.24-.06*Math.min(8,now.k));f1('on',on);g.uniform4fv(U.r0,r(cat.a));g.uniform4fv(U.r1,r(cat.b));f1('a0',cat.a===cat.b||!has(cat.a)?0:1-cat.t);f1('a1',has(cat.b)?(cat.a===cat.b?1:cat.t):0);
 const as=CV.width/CV.height,ph=W/H;let w=1,hh=1;if(as>ph)hh=ph/as;else w=as/ph;g.uniform4f(U.vw,(1-w)*.47,(1-hh)*.62,w,hh);g.viewport(0,0,CV.width,CV.height);g.drawArrays(g.TRIANGLES,0,3)}
function size(){const r=Math.min(devicePixelRatio||1,2.6),w=Math.round(V.clientWidth*r),h=Math.round(V.clientHeight*r);if(CV.width!==w||CV.height!==h){CV.width=w;CV.height=h}dirty=1}
function frame(dt){const al=hiru(st.town,st.n),k=Math.min(1,dt*9),da=al-now.al,dk=st.k-now.k;if(Math.abs(da)>.01||Math.abs(dk)>.002){now.al+=Math.abs(da)<.03?da:da*k;now.k+=Math.abs(dk)<.004?dk:dk*k;dirty=1}if(cat.t<1&&has(cat.b)){cat.t=Math.min(1,cat.t+dt*3.2);if(cat.t>=1)cat.a=cat.b;dirty=1}if(dirty&&TX.a0&&TX.pos){dirty=0;draw();V.classList.add('ok')}}
// ---- 文字と操作 ----
const BA=[...Array(12)].map((_,i)=>{const b=document.createElement('button');b.type='button';b.onclick=()=>{stop();st.n=day(i+1,15);state()};$('ba').append(b);return b});
for(const t in TOWN){const b=document.createElement('button');b.textContent=t;b.onclick=()=>{st.town=t;state()};$('to').append(b)}
const han=x=>x<1?`${Math.round(x*60)}分`:`${Math.floor(x+.001)}時間${Math.round((x%1)*2)===1?'半':''}`,K=k=>String(k),jp=n=>{const [m,d]=md(n);return `${m}月${d}日`};
let bk='';function ui(){const j=Math.round(jikan(st.town,st.n,st.k)/60*2)/2,[m,d]=md(st.n),h=hani(hiru(st.town,st.n),st.k);$('tag').innerHTML=`${jp(st.n)}${m===12&&d===22?'（冬至）':''}の昼<small>${j?`この日、日がさすのは${han(j)}`:h.hi-h.lo>.05?'この日は、細い日なたが少しだけ':'この日、日はささない'}</small>`;$('ku').textContent=K(st.k);$('dy').value=st.n;
 const q=kikan(st.town,st.k);$('re').innerHTML=!q?'冬至の昼も、<em>日が入る</em>':q.n>=364?'1年じゅう、昼の日が<em>入らない</em>':`昼の日が<em>入らない</em>のは、<br><span>${q.a[0]}月${q.a[1]}日ごろ〜${q.b[0]}月${q.b[1]}日ごろ</span>`;
 const al=hiru(st.town,st.n),A=(al/10).toFixed(1);$('why').textContent=`${jp(st.n)}の昼の太陽の高さは、こぶしで${A}。屋根は${K(st.k)}なので、${al>st.k*10?'屋根の上に出る。':'屋根にかくれる。'}`;
 const key=st.town+st.k;if(key!==bk){bk=key;BA.forEach((b,i)=>{const x=jikan(st.town,day(i+1,15),st.k)/60,yo=hiru(st.town,day(i+1,15))<=st.k*10;b.className=yo?'y':'';b.innerHTML=`${x<.05?'0':x.toFixed(0)}<i style="height:${Math.max(3,x/12*104)}px"></i>${i+1}月`;b.setAttribute('aria-label',`${i+1}月 ${han(x)}`)});document.querySelectorAll('#to button').forEach(b=>b.setAttribute('aria-pressed',String(b.textContent===st.town)))}
 BA.forEach((b,i)=>b.classList.toggle('on',i+1===m))}
$('mi').onclick=()=>{st.k=Math.max(1,st.k-.5);state()};$('pl').onclick=()=>{st.k=Math.min(8,st.k+.5);state()};$('dy').oninput=e=>{stop();st.n=+e.target.value;state()};
let run=0;const stop=()=>{run=0;$('go').textContent='▶ 1年を回す'};$('go').onclick=()=>{if(run)stop();else{run=1;$('go').textContent='■ 止める'}};
{let x0=null,n0=0;CV.onpointerdown=e=>{x0=e.clientX;n0=st.n;try{CV.setPointerCapture(e.pointerId)}catch(_){}};CV.onpointermove=e=>{if(x0===null)return;const dx=e.clientX-x0;if(Math.abs(dx)<4)return;stop();st.n=((Math.round(n0+dx/V.clientWidth*220)-1)%365+365)%365+1;state()};CV.onpointerup=CV.onpointercancel=()=>{x0=null}}
const T=window.T={st,now,state,frame,size,TX,hold:false,go(m,d){st.n=day(m,d);state(true)},yomu,draw};
new ResizeObserver(size).observe(V);size();state(true);
yomu('pos');yomu('a0').then(async()=>{for(const n of [...EL.map(e=>'f'+e),...SP.map(s=>s.n),...new Set(SEA.map(s=>s[1]))])await yomu(n).catch(()=>{});T.all=1});
let t0=performance.now(),acc=0;const tick=t=>{const dt=Math.min(.05,(t-t0)/1000);t0=t;if(!T.hold){if(run){acc+=dt*24;if(acc>=1){st.n=(st.n-1+Math.floor(acc))%365+1;acc%=1;state()}}frame(dt)}requestAnimationFrame(tick)};requestAnimationFrame(tick);
