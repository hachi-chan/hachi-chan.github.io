"use strict";
/* 画面の字・案内・効果の絵 */
const $=s=>document.getElementById(s),TOUCH=matchMedia("(pointer:coarse)").matches,A=new Snd(),Q=new URLSearchParams(location.search);
let F,S,P,T,ov,ox,K=null,O={};const DATA={};
const PAR=["nose","eye","mouth","jaw","chin","cheek","top"],round=Math.round,ceil=Math.ceil,rnd=Math.random;
const G={t:0,mode:"load",id:null,tip:[0,0],ptr:{on:false,x:0,y:0,sx:0,sy:0,new:false,moved:0,sp:0},cam:{t:[0,10,60],yaw:0,pit:0,r:110,ox:0,oy:.08,rol:0},cT:null,camK:4,yaw:0,pitU:0,zm:1,fx:[],pk:[],tl:[],liq:1,guide:null,later:[],shots:{},slow:1,q:1,shake:0,live:0,sv:{z:{},r:{},n:0}};
const sgn=x=>x<0?-1:1,mm3=(a,b)=>v3.len(v3.sub(a,b)),pick1=a=>a[floor(rnd()*a.length)];
const wait=(s,f)=>G.later.push([G.t+s,f]),buzz=ms=>{try{navigator.vibrate&&navigator.vibrate(ms)}catch(e){}};
const ph=s=>s.map(x=>`<span>${x}</span>`).join("");
/* ---- ばね：形の数字は、全部ここを通って、ぷるんと動く ---- */
const SP={},sp=k=>SP[k]||(SP[k]={x:0,v:0,t:0,k:300,d:11});
const PV=(k,s=0)=>sp(k).t+s*sp(k+"_").t,addP=(k,a,s=0)=>{if(s){sp(k).t+=a/2;sp(k+"_").t+=s*a/2}else sp(k).t+=a},setP=(k,v,s=0)=>addP(k,v-PV(k,s),s),kick=(k,v)=>{sp(k).v+=v};
/* ---- 言う・書く ---- */
function say(txt,o={}){const e=$("say");e.className=o.ouch?"ouch":"";e.firstElementChild.textContent=txt;e.hidden=false;e.style.animation="none";e.offsetWidth;e.style.animation="";G.sayT=G.t+(o.d||(1300+txt.length*115))/1000;if(!o.mute&&K){P.say(txt);A.talk(txt,K.sp.f0,K.sp.k,o.mum||K.mum)}G.sayE=G.sayT}
// 同じせりふが続かないように、順番に言う
function line(k,o={}){const L=LNG[k];if(!L||!K||K.sleep&&!["nose","nose2","nose3"].includes(k))return;const c=K.ln[k]=(K.ln[k]??floor(rnd()*L.length))+1;say(L[c%L.length],o)}
const line1=k=>{if(!K.l1[k]&&(!G.sayT||G.sayT<G.t)){K.l1[k]=1;line(k)}};
function word(txt,x,y,s,c="#fff",d=.7,o={}){G.fx.push({k:"wd",txt,x:clamp(x,s*.6,S.w-s*.6),y:max(96,y),s,c,t:0,d,rot:o.rot??(rnd()-.5)*.5,big:o.big})}
function tip(t,s){$("tip").firstElementChild.textContent=t;$("tip").lastElementChild.textContent=s||""}
function mmTag(p,v,u="mm",f=1){const e=$("mm");if(!p){e.hidden=true;return}e.hidden=false;const s=S.scrH(p);e.style.left=clamp(s[0],60,S.w-60)+"px";e.style.top=clamp(s[1],110,S.h-230)+"px";e.textContent=(v>0?"+":v<0?"−":"")+abs(v).toFixed(f)+u}
const veil=on=>{const f=$("flash");f.style.zIndex=1;f.style.background="#24544d";f.style.transition=on?"none":"opacity .45s ease-out";f.offsetWidth;f.style.opacity=on?1:0};
function flash(a=1,ms=260,c="#fff"){const f=$("flash");f.style.zIndex=6;f.style.background=c;f.style.transition="none";f.style.opacity=a;f.offsetWidth;f.style.transition="opacity "+ms+"ms ease-out";f.style.opacity=0}
/* ---- 場所（展開図） ---- */
let BC={};function bnd(u,v){const k=u.toFixed(4)+","+v.toFixed(4);return BC[k]||(BC[k]=F.bind(u,v))}
const at=(u,v)=>F.bp(bnd(u,v)),nat=(u,v)=>F.bn(bnd(u,v)),wp=p=>m4.pt(S.M,p),wd=d=>m4.dir(S.M,d),px=(u,v)=>S.scrH(at(u,v)),near=(p,r)=>hypot(G.tip[0]-p[0],G.tip[1]-p[1])<r;
const spl=(P_,n)=>{const o=[];for(let i=0;i<=n;i++){const t=i/n*(P_.length-1),j=min(P_.length-2,floor(t)),f=t-j,a=P_[max(0,j-1)],b=P_[j],c=P_[j+1],d=P_[min(P_.length-1,j+2)];o.push([0,1].map(k=>.5*(2*b[k]+(c[k]-a[k])*f+(2*a[k]-5*b[k]+4*c[k]-d[k])*f*f+(3*b[k]-a[k]-3*c[k]+d[k])*f*f*f)))}return o};
const elq=(a,v,cx,cy,rx,ry)=>hypot((a-cx)/rx,(v-cy)/ry);
function reg(uv){const u=uv[0],v=uv[1],a=abs(u-.5);if(elq(a,v,0,.436,.108,.064)<1)return v>.440?"lipU":"lipL";if(elq(a,v,.146,.722,.112,.044)<1)return"eye";if(elq(a,v,0,.645,.066,.108)<1)return"nose";if(a<.25&&v>.766&&v<.835)return"brow";if(v>=.82)return"fore";if(a>.405&&v>.44)return"ear";if(v<.355&&a<.14&&v>.22)return"chin";if(v<.24)return"neck";if(a>.19&&v<.50)return"jaw";return"cheek"}
function poke(p,r,a,d,ry){G.pk.push({p,r,ry,a,d})}
function shutNear(p,k=1){for(let i=0;i<2;i++){const e=F.ER[i],d=hypot(p[0]-e[0],(p[1]-e[1])*1.25);P.shut[i]=max(P.shut[i],k*ss(34,20,d))}}
const spark=(p,n=6,c="#fff",s=1)=>{for(let i=0;i<n;i++)G.fx.push({k:"sp",x:p[0],y:p[1],vx:(rnd()-.5)*260*s,vy:(rnd()-.7)*240*s,t:0,d:.35+rnd()*.35,c,r:1.5+rnd()*2.5*s})};
const starFx=(p,r=34)=>G.fx.push({k:"star",x:p[0],y:p[1],t:0,d:.5,r}),burstFx=(p,r=80)=>G.fx.push({k:"bst",x:p[0],y:p[1],t:0,d:.34,r,a:rnd()*6});
/* ---- 目じるし・指の案内・火花 ---- */
const PEN="#2b3ea6";
function overlay(dt){const w=S.w,h=S.h,d=min(2,window.devicePixelRatio||1);if(ov.width!==round(w*d)||ov.height!==round(h*d)){ov.width=round(w*d);ov.height=round(h*d)}const c=ox;c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,h);const g=G.mode==="op"&&G.guide,t=G.t;c.lineCap="round";c.lineJoin="round";
  const ln=(P_,a,b,wd,col,ds)=>{c.beginPath();for(let i=a;i<=b;i++)i===a?c.moveTo(...P_[i]):c.lineTo(...P_[i]);c.setLineDash(ds||[]);c.lineWidth=wd;c.strokeStyle=col;c.stroke();c.setLineDash([])},
  fing=(x,y,p)=>{c.save();c.translate(x,y);const s=p?.92:1;c.scale(s,s);c.fillStyle="rgba(255,255,255,.96)";c.strokeStyle="rgba(20,36,60,.6)";c.lineWidth=1.6;c.beginPath();c.moveTo(-8,4);c.quadraticCurveTo(-8,-7,0,-7);c.quadraticCurveTo(8,-7,8,4);c.lineTo(8,24);c.quadraticCurveTo(26,24,26,40);c.lineTo(24,58);c.lineTo(-8,58);c.quadraticCurveTo(-26,40,-22,32);c.quadraticCurveTo(-17,27,-8,36);c.closePath();c.fill();c.stroke();c.restore()},
  // ペンで描いたような丸（少しゆがむ）
  ring=(x,y,r,a=1)=>{c.globalAlpha=a;for(const[wd,cl]of[[5.5,"rgba(255,255,255,.9)"],[2.8,PEN]]){c.beginPath();for(let i=0;i<=22;i++){const q=i/22*6.75+.4,rr=r*(1+.07*sin(q*2+1)+.03*i/22);i?c.lineTo(x+cos(q)*rr,y+sin(q)*rr*.94):c.moveTo(x+cos(q)*rr,y+sin(q)*rr*.94)}c.lineWidth=wd;c.strokeStyle=cl;c.stroke()}c.globalAlpha=1},
  arr=(x,y,dx,dy)=>{const l=hypot(dx,dy)||1,ux=dx/l,uy=dy/l,x2=x+dx,y2=y+dy,bx=(x+x2)/2-uy*l*.09,by=(y+y2)/2+ux*l*.09;for(const[wd,cl]of[[8,"rgba(255,255,255,.92)"],[3.6,PEN]]){c.lineWidth=wd;c.strokeStyle=cl;c.beginPath();c.moveTo(x+ux*20,y+uy*20);c.quadraticCurveTo(bx,by,x2,y2);c.moveTo(x2-ux*14-uy*11,y2-uy*14+ux*11);c.lineTo(x2,y2);c.lineTo(x2-ux*15+uy*8,y2-uy*15-ux*8);c.stroke()}};
  const fo=TOUCH?[4,58]:[0,0],pz=(t*.75)%1,e=ss(0,.72,pz),al=pz<.72?1:1-(pz-.72)/.28;
  if(g&&!G.ptr.on){
   if(g.k==="path"){for(const L of g.L){const n=L.length-1;ln(L,0,n,7,"rgba(255,255,255,.8)");ln(L,0,n,3.4,PEN,[1,8])}const L=g.L[0],n=L.length-1,q=L[clamp(round(g.bk?(sin(t*6)*.5+.5)*n:n*e),0,n)];ring(...L[0],15+2*sin(t*6));c.globalAlpha=al;fing(q[0]+fo[0],q[1]+fo[1],1);c.globalAlpha=1}
   if(g.k==="marks"){if(!g.nr)g.P.forEach((p,i)=>ring(p[0],p[1],(g.r||17)+2*sin(t*5+i)));const p=g.P[0];if(p&&g.drag){arr(...p,...g.drag);c.globalAlpha=al;fing(p[0]+g.drag[0]*e+fo[0],p[1]+g.drag[1]*e+fo[1],1);c.globalAlpha=1}else if(p)fing(p[0]+fo[0],p[1]+fo[1]+6*abs(sin(t*3.4)),1)}
   if(g.k==="sweep"){const p=g.P[0],a=t*2.4;fing(p[0]+sin(a)*w*(g.w||.16)+fo[0],p[1]+cos(a*.5)*h*.04+fo[1],1)}
   if(g.k==="dots"){for(const p of g.P){c.beginPath();c.arc(p[0],p[1],5+1.2*sin(t*6),0,7);c.fillStyle="rgba(255,255,255,.92)";c.fill();c.lineWidth=2.4;c.strokeStyle=PEN;c.stroke()}}}
  if(G.mode==="op"&&K&&K.pl)planDraw(c);
  if(G.mode==="op"&&O.th){const[a,b]=O.th;ln([a,b],0,1,3.4,"rgba(255,255,255,.9)");ln([a,b],0,1,1.6,"#1c2f8a",[7,5]);ring(...b,11)}
  G.fx=G.fx.filter(f=>{f.t+=dt;const k=clamp(f.t/f.d);if(f.k==="cl"){f.f(ss(0,1,k));return k<1}if(k>=1)return false;if(f.vx!==undefined){f.x+=f.vx*dt;f.y+=f.vy*dt}
   if(f.k==="sp"){f.vy+=620*dt;c.globalAlpha=1-k;c.fillStyle=f.c;c.beginPath();c.arc(f.x,f.y,f.r,0,7);c.fill()}
   else if(f.k==="dust"){f.vy+=340*dt;c.globalAlpha=.9*(1-k);c.fillStyle="#f6efe2";c.beginPath();c.arc(f.x,f.y,f.r,0,7);c.fill()}
   else if(f.k==="smk"){c.globalAlpha=(f.a||.20)*(1-k);const r=f.r*(1+2.2*k),q=c.createRadialGradient(f.x,f.y,0,f.x,f.y,r);q.addColorStop(0,f.c||"#fff");q.addColorStop(1,"rgba(255,255,255,0)");c.fillStyle=q;c.fillRect(f.x-r,f.y-r,r*2,r*2)}
   else if(f.k==="zap"){c.globalAlpha=1-k;const q=c.createRadialGradient(f.x,f.y,0,f.x,f.y,f.r*1.7);q.addColorStop(0,"rgba(255,255,255,1)");q.addColorStop(.35,"rgba(255,225,225,.85)");q.addColorStop(1,"rgba(255,80,90,0)");c.fillStyle=q;c.fillRect(f.x-f.r*2,f.y-f.r*2,f.r*4,f.r*4)}
   else if(f.k==="star"){const r=f.r*sin(PI*pow(k,.6)),q=f.t*2;c.save();c.translate(f.x,f.y);c.rotate(q);c.globalAlpha=1-k*k;c.fillStyle="#fff";c.shadowColor="#bfe2ff";c.shadowBlur=12;c.beginPath();for(let i=0;i<8;i++){const a=i*PI/4,z=i%2?r*.12:r;c.lineTo(cos(a)*z,sin(a)*z)}c.closePath();c.fill();c.restore()}
   else if(f.k==="bst"){const r=f.r*(.35+.65*ss(0,.5,k));c.save();c.translate(f.x,f.y);c.rotate(f.a);c.globalAlpha=1-k*k;for(const[z,cl]of[[1,"#d3261f"],[.78,"#f7d749"],[.5,"#fff"]]){c.fillStyle=cl;c.beginPath();for(let i=0;i<22;i++){const a=i*PI/11,q=(i%2?.58:1+.22*sin(i*5.3))*r*z;c.lineTo(cos(a)*q,sin(a)*q)}c.closePath();c.fill()}c.restore()}
   else if(f.k==="wd"){const z=f.big?(k<.10?1.7-7*k:1+.03*sin(f.t*70)*(1-k)):.7+.3*ss(0,.2,k);c.save();c.translate(f.x+(f.big?(rnd()-.5)*9*(1-k):0),f.y-(f.big?0:26*k));c.rotate(f.rot);c.scale(z,z);c.globalAlpha=k<.7?1:1-(k-.7)/.3;c.font=`${f.s}px YM,"Hiragino Maru Gothic ProN",sans-serif`;c.textAlign="center";c.textBaseline="middle";c.lineWidth=f.s*.24;c.strokeStyle=f.big?"#d3261f":"rgba(29,36,51,.85)";c.strokeText(f.txt,0,0);c.fillStyle=f.c;c.fillText(f.txt,0,0);c.restore()}
   c.globalAlpha=1;return true})}
// 心電図
const EC={x:0,ph:0};function ecg(dt){if(G.mode!=="op"||!K)return;K.billS+=(K.bill-K.billS)*(1-exp(-dt*7));if(K.bill-K.billS<9)K.billS=K.bill;$("yen").textContent="¥"+round(K.billS).toLocaleString("en-US");const x=$("ecg").getContext("2d"),m=P.m,bpm=K.sleep?48:66+m.fear*50+m.pain*85+m.scream*30;EC.ph+=dt*bpm/60;if(EC.ph>=1){EC.ph-=1;if(A.c&&A.on)A.beep(m.pain>.5)}const p=EC.ph,g=(a,s,h)=>h*exp(-((p-a)*(p-a))/(s*s)),v=g(.18,.03,.14)-g(.285,.011,.16)+g(.31,.012,1)-g(.338,.012,.30)+g(.56,.05,.24)+(rnd()-.5)*(.03+m.pain*.10),X=EC.x;EC.x+=dt*74;x.fillStyle="#0b1512";if(EC.x>=176){EC.x=0;EC.py=null;x.fillRect(0,0,12,56)}x.fillRect(EC.x,0,14,56);const y=42-v*34;if(EC.py!=null&&EC.x>X){x.strokeStyle=m.pain>.5?"#ff8d7d":"#8df5a9";x.lineWidth=2.6;x.beginPath();x.moveTo(X,EC.py);x.lineTo(EC.x,y);x.stroke()}EC.py=y}
