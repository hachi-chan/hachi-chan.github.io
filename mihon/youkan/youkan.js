import{hajime,LI,sub,dot,cross,nor}from'./e.js?v=3';
import{SH,MEI,kata,kiru,men3,omosa}from'./kata.js?v=2';
const $=i=>document.getElementById(i),cv=$('c'),ov=$('t'),g=ov.getContext('2d'),RAD=Math.PI/180;
const IRO=['#e2543a','#2f86d6','#2f9a5c','#c07d14','#8a57c2','#14929b'];
const REI={'立方体':[['三角形','A,C,F'],['四角形','A,C,EF'],['五角形','A,FG,GH'],['六角形','AB,BC,CG'],['ひし形','A,G,BF']],'三角柱':[['三角形','AD,BE,CF'],['四角形','AB,AC,EF'],['五角形','AB,DF,CF']],'四角すい':[['三角形','A,C,O'],['四角形','OA,OB,OC'],['五角形','AB,BC,OD']]};
const TEN=n=>n.length>1?`辺${n}の真ん中`:n;
let R,K=kata('立方体'),sel=[],n=null,d0=0,d=0,X=null,mode='doke',yaw=-45*RAD,pit=33*RAD,vy=0,gap=0,gapV=0,mie=false,erabu=false,cen0;
let hamono=1,W=0,DP=1,sc=.75,need=true,fine=false,run=false,last=0,still=0,ma=[],drag=null,mawari=null,utta=false,uchiai=null;
const rz=p=>{const c=Math.cos(yaw),s=Math.sin(yaw);return[p[0]*c-p[1]*s,p[0]*s+p[1]*c,p[2]]};
// ---- 切り取った かたまりの 置き方。q: 向き（四元数）、C: 重さのまん中の場所。どちらも、ようかんと一緒に回る
const HITO=[[1,0,0],[0,1,0],[0,0,1]],mv=(M,v)=>M.map(r=>dot(r,v)),tr=M=>[0,1,2].map(i=>M.map(r=>r[i])),mm=(A,B)=>{const T=tr(B);return A.map(r=>T.map(c=>dot(r,c)))},RZ=a=>{const c=Math.cos(a),s=Math.sin(a);return[[c,-s,0],[s,c,0],[0,0,1]]};
const shigen=m=>{const t=m[0][0]+m[1][1]+m[2][2],q=[];if(t>0){const s=Math.sqrt(t+1)*2;return[s/4,(m[2][1]-m[1][2])/s,(m[0][2]-m[2][0])/s,(m[1][0]-m[0][1])/s]}const i=m[0][0]>m[1][1]?(m[0][0]>m[2][2]?0:2):(m[1][1]>m[2][2]?1:2),j=(i+1)%3,k=(i+2)%3,s=Math.sqrt(1+m[i][i]-m[j][j]-m[k][k])*2;q[0]=(m[k][j]-m[j][k])/s;q[i+1]=s/4;q[j+1]=(m[j][i]+m[i][j])/s;q[k+1]=(m[k][i]+m[i][k])/s;return q};
const muku=([w,x,y,z])=>[[1-2*(y*y+z*z),2*(x*y-w*z),2*(x*z+w*y)],[2*(x*y+w*z),1-2*(x*x+z*z),2*(y*z-w*x)],[2*(x*z-w*y),2*(y*z+w*x),1-2*(x*x+y*y)]];
const nakama=(a,b,t)=>{let c=a.reduce((s,x,i)=>s+x*b[i],0);if(c<0){b=b.map(x=>-x);c=-c}const o=Math.acos(Math.min(1,c)),s=Math.sin(o);return s<1e-4?b:a.map((x,i)=>(x*Math.sin((1-t)*o)+b[i]*Math.sin(t*o))/s)};
let om=null,A0=null,B0=null,u=1,oki=null,yose=0,H=HITO,G=[0,0,0]; // yose: 2つの まん中を 皿のまん中へ（0〜1）
const soba=()=>({q:[1,0,0,0],C:om.c,s:0}); // もとの場所（くっついた形）
function ima(){ // いまの置き方
  const e=yu(u),a=A0.C,b=B0.C,n=X.n,m=a.map((x,i)=>A0.s===0?x+n[i]*3.2:B0.s===0?b[i]+n[i]*3.2:(x+b[i])/2+(i===2?1:0)),t=Math.min(1,Math.max(0,(e-.16)/.84));
  return{q:nakama(A0.q,B0.q,t),C:a.map((x,i)=>(1-e)*(1-e)*x+2*e*(1-e)*m[i]+e*e*b[i]),s:u<1?1:B0.s}}
function sue(){ // 絵を描く前に、2つめの かたまりの場所を決める。もとの形の点 = H×(いまの点−G)
  if(!X){H=HITO;G=[0,0,0];return}const p=ima(),Z=RZ(yaw),R1=mm(Z,muku(p.q)),f=p.s===0||!oki?X.n:oki.f;H=mm(Z,tr(R1));G=mv(Z,p.C.map((x,i)=>x+f[i]*gap)).map((x,i)=>x-mv(R1,om.c)[i])}
const w2=p=>mv(tr(H),p).map((x,i)=>x+G[i]);
function naraberu(i,Ro,y,sd){ // 向き Ro のまま、本体の となり（sd: -1左、1右）の皿の上へ
  const Z=RZ(y),R1=mm(Z,Ro),P=om.ten.map(p=>mv(R1,sub(p,om.c))),Q=[];for(const v in K.V)if(dot(X.n,K.V[v])-X.d<1e-6)Q.push(mv(Z,K.V[v]));X.P.forEach(p=>Q.push(mv(Z,p)));
  const h=(L,t)=>[Math.min(...L.map(p=>p[t])),Math.max(...L.map(p=>p[t]))],a=h(Q,0),b=h(P,0),c=h(Q,1),d=h(P,1),x=sd>0?a[1]+SUKI-b[0]:a[0]-SUKI-b[1],yy=Math.max(c[0]-d[0]-.15,(c[0]+c[1]-d[0]-d[1])/2-.35),C=[x,yy,-h(P,2)[0]],l=Math.min(a[0],x+b[0]),r=Math.max(a[1],x+b[1]);
  return{i,y,sd,Ro,R1,C,B:{q:shigen(Ro),C:mv(tr(Z),C),s:1},w:r-l,mid:mv(tr(Z),[(l+r)/2,(Math.min(c[0],yy+d[0])+Math.max(c[1],yy+d[1]))/2,0]),f:mv(tr(Z),[sd*.8,0,.6])}}
const SUKI=.85;
function oku(y,p,onaji){ // 下にする面・向き・左右を、切り口が よく見えて 光が当たる所に
  if(onaji&&oki){const D=om.dai[oki.i];if(D&&D.w>.12)return naraberu(oki.i,oki.Ro,oki.y,oki.sd)}
  const Z=RZ(y),cut=X.n.map(x=>-x),T=[0,-Math.cos(p),Math.sin(p)],PP=K.PL.map(q=>[...mv(Z,q.slice(0,3)),q[3]]),Qn=mv(Z,X.n),g0=mv(Z,X.g).map((x,i)=>x+Qn[i]*.02);let best=null,bs=-1e9;
  const D0=om.dai.filter(D=>D),L=D0.filter(D=>D.w>.2);for(const D of L.length?L:[D0.sort((a,b)=>b.w-a.w)[0]]){
    const up=D.m.map(x=>-x),k=dot(cut,up);let h=cut.map((x,i)=>x-k*up[i]);if(Math.hypot(...h)<.05){h=K.PL.map(q=>cross(up,q.slice(0,3))).find(q=>Math.hypot(...q)>.5)}h=nor(h);const e2=cross(up,h);
    for(let a=-60;a<=60;a+=12){const t=a*RAD,h1=[Math.sin(t),-Math.cos(t),0],e1=cross([0,0,1],h1),R1=[0,1,2].map(i=>[0,1,2].map(j=>h1[i]*h[j]+(i===2?up[j]:0)+e1[i]*e2[j])),Ro=mm(tr(Z),R1);
      for(const sd of[-1,1]){const o=naraberu(D.i,Ro,y,sd),N=mv(R1,cut),c=mv(R1,sub(X.g,om.c)).map((x,i)=>x+o.C[i]),HH=mm(Z,tr(R1)),S={P:PP,Q:[...Qn,X.d],H:HH,G:o.C.map((x,i)=>x-mv(R1,om.c)[i]),O:mv(Z,o.mid),S:[1,1]},v=dot(N,T);
        const s=-Math.pow(v-.93,2)*5+Math.min(1.6,R.E(c.map((x,i)=>x+N[i]*.02),N,S,1)[1])*.5+Math.min(1.6,R.E(g0,Qn,S,0)[1])*.5-(teri(c,N,T)?.35:0)+Math.min(.6,D.w)*.25-Math.abs(a)*.0015-Math.max(0,o.w-5.4)*.3;if(s>bs){bs=s;best=o}}}}
  return best}
const D=27;let F=10.2,shi=1.33;
const yori=()=>oki&&yose?mv(RZ(yaw),oki.mid).map(x=>x*yose):[0,0,0];
function kame(){const O=yori(),at=[O[0],O[1],shi],C=[at[0],at[1]-Math.cos(pit)*D,at[2]+Math.sin(pit)*D],f=nor(sub(at,C)),r=nor(cross(f,[0,0,1])),u=cross(r,f);return{C,M:[r,u,f]}}
const utsu=(p,k)=>{const q=sub(p,k.C),z=dot(q,k.M[2]);return[(1+dot(q,k.M[0])/z*F)*W/2,(1-dot(q,k.M[1])/z*F)*W/2,z]};
const zenbu=()=>K.FA.map(f=>[0,1,2].map(i=>[...f].reduce((t,x)=>t+K.V[x][i],0)/f.length));
// ---- 絵
function kaku(kirei){
  if(!R)return;sue();const k=kame(),px=Math.max(64,Math.round(W*DP*(kirei?1:sc)));if(cv.width!==px){cv.width=px;cv.height=px}
  const c=Math.cos(yaw),s=Math.sin(yaw),w=v=>v.map(p=>p?rz(p):p),nn=X?rz(X.n):null;
  R.kaku({W:px,Ht:px,C:k.C,M:k.M,F,AA:kirei?2:1,P:K.PL.map(p=>[...rz(p),p[3]]),K:K.PL.map(p=>p[2]<-.9?.03:p[2]>.9?.088:.13),Q:X?[...nn,X.d]:null,G,H,O:yori(),S:[1,X&&mie?1:0],T:[[c,-s,0],[s,c,0],[0,0,1]],yaw,cen:X?X.cen.map(w):[w(cen0),[]]});
  ji(k);
}
const naka=(p,k,m)=>{ // 点pが、かたまりmに かくれているか
  let a=1e-3,b=1e4,o=p,l=nor(sub(k.C,p));if(m){o=mv(H,sub(p,G));l=mv(H,l)}const T=K.PL.map(q=>[...rz(q),q[3]]);if(X){const q=[...rz(X.n),X.d];T.push(m?q.map(x=>-x):q)}
  for(const q of T){const e=dot(q,l),f=q[3]-dot(q,o);if(e>1e-6)b=Math.min(b,f/e);else if(e<-1e-6)a=Math.max(a,f/e);else if(f<0)return false}return b>a+.03};
const kakure=(p,k)=>naka(p,k,0)||(X&&mie&&naka(p,k,1));
function maru(x,y,r,c,t){g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=c;g.fill();g.lineWidth=2.2;g.strokeStyle='#fff';g.stroke();if(t){g.fillStyle='#fff';g.font=`800 ${r*1.35}px "Hiragino Sans","Noto Sans JP",sans-serif`;g.fillText(t,x,y+r*.06)}}
function ji(k){
  g.setTransform(DP,0,0,DP,0,0);g.clearRect(0,0,W,W);g.textAlign='center';g.textBaseline='middle';g.lineJoin=g.lineCap='round';
  const q=p=>utsu(rz(p),k),fs=Math.max(14,W*.041),nn=X?rz(X.n):null,sen=(L,c,w)=>{g.beginPath();L.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.strokeStyle=c;g.lineWidth=w;g.stroke()};
  // どけた かたまりの、もとの形
  if(X&&!mie&&mode==='doke')for(const e of K.ED){let a=K.V[e[0]],b=K.V[e[1]],s=dot(X.n,a)-X.d,t=dot(X.n,b)-X.d;if(s<1e-6&&t<1e-6)continue;if(s*t<0){const m=a.map((x,i)=>x+(b[i]-x)*s/(s-t));s<0?a=m:b=m}
    const N=14,P=[];for(let i=0;i<=N;i++)P.push(a.map((x,j)=>x+(b[j]-x)*i/N));let L=[];const oku=()=>{if(L.length>1){sen(L,'rgba(70,48,40,.55)',3.4);sen(L,'rgba(255,255,255,.95)',1.7)}L=[]};for(const p of P){if(naka(rz(p),k,0))oku();else L.push(q(p))}oku()}
  const tags=[];
  if(X&&!erabu){const PP=X.P.map(p=>rz(p)),m=X.men.length;
    if(!mie)PP.forEach((p,i)=>{const b=PP[(i+1)%m],a=utsu(p,k),c=utsu(b,k);if(kakure(p.map((x,t)=>(x+b[t])/2+nn[t]*.03),k))return;sen([a,c],'rgba(255,255,255,.9)',5);sen([a,c],IRO[X.men[i]%6],3)});
    PP.forEach((p,i)=>{const b=PP[(i+1)%m],h=p.map((x,t)=>(x+b[t])/2);if(kakure(h.map((x,t)=>x+nn[t]*.03),k))return;const z=utsu(h,k);tags.push([z[0],z[1],i])});
    if(mie&&mode==='hanasu'&&u>=1&&gap<.05)for(const j of[0,1])PP.forEach((p,i)=>{const b=PP[(i+1)%m],h=p.map((x,t)=>(x+b[t])/2),o=(q,e)=>{const v=q.map((x,t)=>x+nn[t]*e*(j?-1:1));return j?w2(v):v};if(kakure(o(h,.03),k))return;const z=utsu(o(h,0),k);if(j)tags.push([z[0],z[1],i]);const a=utsu(o(p,0),k),c=utsu(o(b,0),k);sen([a,c],'rgba(255,255,255,.9)',4);sen([a,c],IRO[X.men[i]%6],2.4)});
  }
  // 角の名前（画面の上で、まん中から外へずらす）
  const mc=utsu([0,0,K.mid[2]],k),c2=X&&mie?w2(rz(om.c)):null,m2=c2&&utsu(c2,k);
  for(const v in K.V){const p=K.V[v],up=X&&dot(X.n,p)-X.d>1e-6,go=up&&mie;if(up&&!mie&&mode!=='doke')continue;const w=go?w2(rz(p)):rz(p),e=nor(sub(w,go&&(u<1||B0.s||gap>.3)?c2:rz([0,0,K.mid[2]])));
    const wo=w.map((x,i)=>x+e[i]*.05);if(up&&!mie?naka(wo,k,0):kakure(wo,k))continue;if(up&&mie&&mode==='doke'&&gap>.8)continue;const z=utsu(w,k),mn=go&&(u<1||B0.s||gap>.3)?m2:mc;let dx=z[0]-mn[0],dy=z[1]-mn[1],l=Math.hypot(dx,dy);if(l<fs*1.2){dx=.75;dy=-.66;l=1}const lo=oki&&yose>.5?.98:1.15;let a=z[0]+dx/l*fs*lo,b=z[1]+dy/l*fs*lo;
    for(const t of tags){const x=a-t[0],y=b-t[1],h=Math.hypot(x,y)||1,m=fs*1.6;if(h<m){a+=x/h*(m-h);b+=y/h*(m-h)}}
    a=Math.max(fs*.8,Math.min(W-fs*.8,a));b=Math.max(fs,Math.min(W-fs*.8,b));g.font=`700 ${fs}px "Hiragino Sans","Noto Sans JP",sans-serif`;g.lineWidth=5;g.strokeStyle='rgba(255,255,255,.92)';g.strokeText(v,a,b);g.fillStyle='#3a2a22';g.fillText(v,a,b)}
  // 包丁が通る線
  if(X&&mie&&hamono<1){const PP=X.P.map(rz),m=PP.length,u=hamono*m;for(let i=0;i<m;i++){if(u<=i)break;const p=PP[i],q=PP[(i+1)%m],f=Math.min(1,u-i),N=16;let L=[];const dasu=()=>{if(L.length>1){sen(L,'rgba(255,255,255,.55)',7);sen(L,'#fff',2.6)}L=[]};for(let j=0;j<=N*f;j++){const h=p.map((x,t)=>x+(q[t]-x)*j/N),e=nor(sub(h,rz([0,0,K.mid[2]])));if(naka(h.map((x,t)=>x+e[t]*.06),k,0)&&naka(h.map((x,t)=>x+e[t]*.06),k,1))dasu();else L.push(utsu(h,k))}dasu()}}
  for(const[a,b,i]of tags)maru(a,b,fs*.72,IRO[X.men[i]%6],String(i+1));
  if(erabu)for(const t in K.PT){const p=rz(K.PT[t]),e=nor(sub(p,rz([0,0,K.mid[2]])));if(kakure(p.map((x,i)=>x+e[i]*.06),k))continue;const z=utsu(p,k),i=sel.indexOf(t);maru(z[0],z[1],i<0?fs*.42:fs*.72,i<0?'#1b6fc4':'#d8401f',i<0?'':String(i+1))}
}
// ---- 動き
function kick(){need=true;if(!run){run=true;last=performance.now();requestAnimationFrame(mawasu)}}
const hiroi=()=>Math.max(6.3,Math.min(9.4,42.5/oki.w)),SHITA=1.6;
const yu=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
function mawasu(t){
  const dt=Math.min(.05,(t-last)/1e3);if(t>last){ma.push(t-last);if(ma.length>9)ma.shift()}last=t;let ugoku=false;
  if(!drag&&Math.abs(vy)>.02){yaw+=vy*dt;vy*=Math.pow(.04,dt);ugoku=true}
  if(mawari){mawari.t+=dt/mawari.s;const u=yu(Math.min(1,mawari.t));yaw=mawari.a[0]+(mawari.b[0]-mawari.a[0])*u;pit=mawari.a[1]+(mawari.b[1]-mawari.a[1])*u;ugoku=true;if(mawari.t>=1){const f=mawari.f;mawari=null;if(f)f()}}
  const hz=mode==='hanasu'&&X&&oki,Fm=hz?hiroi():10.2,sm=hz?SHITA:1.33,ym=hz?1:0,kz=1-Math.pow(.002,dt);if(Math.abs(F-Fm)>.004||Math.abs(shi-sm)>.004||Math.abs(yose-ym)>.002){F+=(Fm-F)*kz;shi+=(sm-shi)*kz;yose+=(ym-yose)*kz;ugoku=true}else yose=ym;
  if(X&&u<1&&!mawari&&hamono>=1&&!window.__tome){u=Math.min(1,u+dt/.95);ugoku=true}
  if(hamono<1&&X){hamono=Math.min(1,hamono+dt/.62);ugoku=true}
  const m=mode==='doke'?9:0;
  if(X&&!mawari&&hamono>=1&&(m||u>=1)&&Math.abs(gap-m)>.004){if(mode==='doke'){gapV=Math.min(22,gapV+dt*(gap<.25?2.2:26));gap=Math.min(m,gap+gapV*dt)}else{gap+=(m-gap)*Math.min(1,dt*7);gapV=0}if(mode==='doke'&&gap>=m){mie=false;A0=B0=soba();u=1}ugoku=true}
  if(ugoku||need){need=ugoku;fine=false;still=t;kaku(false);const a=ma.reduce((x,y)=>x+y,0)/ma.length;if(ma.length>8){if(a>36&&sc>.3){sc*=.8;ma=[]}else if(a<18&&sc<1&&!drag){sc=Math.min(1,sc*1.15);ma=[]}}}
  else if(!fine&&!drag&&t-still>150){kaku(true);fine=true;ma=[]}
  if(ugoku||need||!fine||drag)requestAnimationFrame(mawasu);else run=false;
}
// 切り口が よく見える向き
// 窓の映りこみで 切り口が白っぽくなる向きか
const teri=(c,N,T)=>{const k=2*dot(N,T),R=N.map((x,i)=>k*x-T[i]);return LI.some(L=>{const m=dot(R,L.n);if(m>-.03)return false;const t=dot(sub(L.p,c),L.n)/m,q=sub(c.map((x,i)=>x+R[i]*t),L.p);return Math.abs(dot(q,L.u))<L.h[0]*1.5&&Math.abs(dot(q,L.v))<L.h[1]*1.5})};
function muki(){
  let b=-1e9,y=yaw,p=pit;const v0=.93;for(let a=0;a<72;a++){const w=a*5*RAD,c=Math.cos(w),s=Math.sin(w),mw=q=>[q[0]*c-q[1]*s,q[0]*s+q[1]*c,q[2]];for(const e of [27,33,39,46]){const r=e*RAD,N=[X.n[0]*c-X.n[1]*s,X.n[0]*s+X.n[1]*c,X.n[2]],v=-N[1]*Math.cos(r)+N[2]*Math.sin(r),kk=Math.abs(Math.sin(2*(w-0))),dy=Math.abs(Math.atan2(Math.sin(w-yaw),Math.cos(w-yaw))),q=-Math.pow(v-v0,2)*5+kk*.12-dy*.05-Math.abs(e-(mode==='hanasu'?38:33))*.004-(teri(mw(X.cen[0][6]),N,[0,-Math.cos(r),Math.sin(r)])?.3:0);if(q>b){b=q;y=yaw+Math.atan2(Math.sin(w-yaw),Math.cos(w-yaw));p=r}}}
  mawari={a:[yaw,pit],b:[y,p],t:0,s:Math.max(.35,Math.min(.9,Math.hypot(y-yaw,p-pit)*.6))};vy=0;
}
// ---- 切る
function na(P){const m=P.length,e=P.map((p,i)=>sub(P[(i+1)%m],p)),L=e.map(x=>Math.hypot(...x)),same=Math.max(...L)-Math.min(...L)<1e-4,c=e.map((x,i)=>dot(x,e[(i+1)%m])/L[i]/L[(i+1)%m]),ck=Math.max(...c)-Math.min(...c)<1e-4,pa=(i,j)=>Math.hypot(...cross(e[i],e[j]))<1e-4*L[i]*L[j];
  if(m===3)return same?'正三角形':L.some((x,i)=>Math.abs(x-L[(i+1)%3])<1e-4)?'二等辺三角形':'';if(m===4){const v=c.every(x=>Math.abs(x)<1e-4);return same?(v?'正方形':'ひし形'):v?'長方形':pa(0,2)&&pa(1,3)?'平行四辺形':pa(0,2)||pa(1,3)?'台形':''}return same&&ck?'正'+MEI[m]:''}
function henji(){
  const k=X?X.P.length:0;$('kaku').textContent=X?MEI[k]||k+'角形':erabu?`あと${3-sel.length}つ`:'';
  const t=X?na(X.P):'';$('toku').textContent=t;$('kazu').textContent=X?`包丁が通った面は、${X.men.length}つ`:erabu?'青い点をタップ。なぞると回る':'';
  $('men').innerHTML=X?X.men.map((f,i)=>`<li><i style="background:${IRO[f%6]}">${i+1}</i>${K.FA[f]}</li>`).join(''):'';
  document.querySelectorAll('#mi button').forEach(b=>{b.setAttribute('aria-pressed',b.dataset.m===mode);b.disabled=!X});$('er').setAttribute('aria-pressed',erabu);$('er').textContent=erabu?'やめる':'点を3つ選んで、切る';
  document.querySelectorAll('#rei button').forEach(b=>b.setAttribute('aria-pressed',!erabu&&b.dataset.p===sel.join(',')&&Math.abs(d-d0)<1e-6));document.querySelectorAll('#ka button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===K.k));
  $('zu').disabled=!X;[0,1,2].forEach(i=>{if(sel[i])$('p'+i).value=sel[i]});
}
function kiruyo(p,ani=true){
  const m=men3(...p.map(t=>K.PT[t])),x=m&&kiru(K,m.n,m.d);if(!x)return false;
  sel=p.slice();n=m.n;d0=d=m.d;X=x;om=omosa(K,X);A0=B0=soba();u=1;erabu=false;uchiai=null;mie=true;gap=0;gapV=0;hamono=0;mode='doke';const L=Object.values(K.V).map(v=>dot(n,v)),z=$('zu');z.min=Math.min(...L)+.02;z.max=Math.max(...L)-.02;z.step=.005;z.value=d;henji();
  if(ani)muki();else{muki();yaw=mawari.b[0];pit=mawari.b[1];mawari=null;gap=9;hamono=1;mie=false}kick();return true;
}
$('zu').oninput=()=>{const v=+$('zu').value;d=Math.abs(v-d0)<.03?d0:v;const x=kiru(K,n,d)||kiru(K,n,d+.004)||kiru(K,n,d-.004);if(!x)return;X=x;om=omosa(K,X);if(mode==='doke'){mie=false;gap=9;A0=B0=soba();u=1}else if(mode==='kuttsuku'){A0=B0=soba();u=1}else{const m=oki&&oki.i,b=u;oki=oku(yaw,pit,true);if(oki.i!==m&&b>=1){A0={...B0,C:oki.B.C.map((x,i)=>i===2?B0.C[2]:x)};u=.35}B0=oki.B;if(u>=1)A0=B0}henji();kick()};
document.querySelectorAll('#mi button').forEach(b=>b.onclick=()=>{if(!X)return;const m=b.dataset.m;if(m===mode)return;const p=mie&&ima(),f=p&&(p.s===0||!oki?X.n:oki.f);mode=m;muki();if(m==='hanasu')oki=oku(mawari.b[0],mawari.b[1]);const saki=m==='hanasu'?oki.B:soba();
  if(!mie){A0=B0=saki;u=1;mie=true;gap=Math.min(gap,4)}else if(m==='doke'){A0=B0=p;u=1}else{A0={q:p.q,C:p.C.map((x,i)=>x+f[i]*gap),s:gap>.3?1:p.s};B0=saki;u=0;gap=0}gapV=0;henji();kick()});
function eranda(t){const i=sel.indexOf(t);if(i>=0)sel.splice(i,1);else if(sel.length<3)sel.push(t);$('msg').textContent='';if(sel.length===3&&!kiruyo(sel)){$('msg').textContent='その3つは、同じ面の上か、まっすぐ一列。ほかの点をタップ';sel.pop()}henji();kick()}
$('er').onclick=()=>{if(erabu){erabu=false;kiruyo(uchiai&&uchiai.length===3?uchiai:REI[K.k][K.k==='立方体'?3:2][1].split(','));return}uchiai=sel.slice();erabu=true;sel=[];X=null;mie=false;$('msg').textContent='';henji();kick()};
function rei(){$('rei').innerHTML=REI[K.k].map(([a,p])=>`<button type="button" data-p="${p}">${a}</button>`).join('');document.querySelectorAll('#rei button').forEach(b=>b.onclick=()=>{$('msg').textContent='';kiruyo(b.dataset.p.split(','))});[0,1,2].forEach(i=>{const e=$('p'+i);e.textContent='';Object.keys(K.PT).forEach(t=>e.add(new Option(TEN(t),t)))})}
function katachi(k){K=kata(k);cen0=zenbu();rei();$('msg').textContent='';const r=REI[k];kiruyo(r[k==='立方体'?3:2][1].split(','))}
document.querySelectorAll('#ka button').forEach(b=>b.onclick=()=>katachi(b.dataset.k));
[0,1,2].forEach(i=>$('p'+i).onchange=()=>{const p=[0,1,2].map(j=>$('p'+j).value);$('msg').textContent=kiruyo(p)?'':'その3つでは切れない。同じ面の上か、まっすぐ一列'});
// ---- 指
ov.onpointerdown=e=>{drag={x:e.clientX,y:e.clientY,a:e.clientX,b:e.clientY,t:e.timeStamp,m:0};vy=0;mawari=null;ov.setPointerCapture(e.pointerId);$('h').className='y';kick()};
ov.onpointermove=e=>{if(!drag)return;const x=e.clientX-drag.x,y=e.clientY-drag.y,s=3.6/W;drag.m=Math.max(drag.m,Math.hypot(e.clientX-drag.a,e.clientY-drag.b));if(drag.m<5)return;yaw+=x*s;pit=Math.max(13*RAD,Math.min(80*RAD,pit+y*s*.75));const dt=Math.max(1,e.timeStamp-drag.t);vy=vy*.6+.4*x*s/dt*1e3;drag.x=e.clientX;drag.y=e.clientY;drag.t=e.timeStamp;kick()};
ov.onpointerup=e=>{if(!drag)return;const m=drag.m,t=e.timeStamp-drag.t;drag=null;if(t>90)vy=0;vy=Math.max(-7,Math.min(7,vy));
  if(m<8&&erabu){const r=ov.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,k=kame();let b=30,h=null;for(const t in K.PT){const p=rz(K.PT[t]),q=nor(sub(p,rz([0,0,K.mid[2]])));if(kakure(p.map((x,i)=>x+q[i]*.06),k))continue;const z=utsu(p,k),l=Math.hypot(z[0]-x,z[1]-y);if(l<b){b=l;h=t}}if(h)eranda(h)}kick()};
ov.onpointercancel=()=>{drag=null;vy=0;kick()};
ov.onkeydown=e=>{const k={ArrowLeft:[-.14,0],ArrowRight:[.14,0],ArrowUp:[0,.1],ArrowDown:[0,-.1]}[e.key];if(k){yaw+=k[0];pit=Math.max(13*RAD,Math.min(80*RAD,pit+k[1]));mawari=null;e.preventDefault();kick()}};
function hiro(){W=$('d').clientWidth;DP=Math.min(2,Math.max(1,window.devicePixelRatio||1));ov.width=ov.height=Math.round(W*DP);kick()}
addEventListener('resize',hiro);
// 814通り…全部の3点で、角の数と面の数をたしかめる（点検用）
window.__zenbu=()=>{const o={};for(const k in SH){const Q=kata(k),N=Object.values(Q.PT),c={};let ng=0,all=0;for(let i=0;i<N.length;i++)for(let j=i+1;j<N.length;j++)for(let l=j+1;l<N.length;l++){all++;const m=men3(N[i],N[j],N[l]),x=m&&kiru(Q,m.n,m.d);if(!x)continue;c[x.P.length]=(c[x.P.length]||0)+1;if(x.men.includes(-1)||new Set(x.men).size!==x.P.length)ng++}o[k]={all,c,ng}}return o};
window.__S=()=>({kaku:X&&X.P.length,men:X&&X.men.map(f=>K.FA[f]),sel:sel.join(','),mode,gap,u,oki:oki&&[K.FA[oki.i],oki.sd,+om.dai[oki.i]?.w.toFixed(2),+oki.w.toFixed(2)],mie,sc,fine,run,yaw:yaw/RAD,pit:pit/RAD,erabu});
window.__ten=()=>{const k=kame();return Object.fromEntries(Object.keys(K.PT).map(t=>[t,utsu(rz(K.PT[t]),k).slice(0,2).map(Math.round)]))};
try{
  cen0=zenbu();rei();hiro();R=await hajime(cv,new URL('./',import.meta.url).href);if(!R)throw 0;
  const q=new URLSearchParams(location.search);if(q.get('s')&&SH[q.get('s')]){K=kata(q.get('s'));cen0=zenbu();rei()}
  const p=(q.get('p')||REI[K.k][K.k==='立方体'?3:2][1]).split(','),ani=q.get('ani')!=='0'&&!matchMedia('(prefers-reduced-motion:reduce)').matches;
  if(ani){kaku(true);$('d').className='ok';await new Promise(r=>setTimeout(r,650));kiruyo(p)}else{kiruyo(p,false);if(q.get('m')){mode=q.get('m');mie=true;gap=0;muki();yaw=mawari.b[0];pit=mawari.b[1];mawari=null;if(mode==='hanasu'){oki=oku(yaw,pit);A0=B0=oki.B;yose=1;F=hiroi();shi=SHITA;if(q.get('u')){A0=soba();u=+q.get('u');window.__tome=1}}henji()}if(q.get('yaw'))yaw=q.get('yaw')*RAD;if(q.get('pit'))pit=q.get('pit')*RAD;$('d').className='ok';kick()}
}catch(e){if(e)console.warn(e);location.replace('karui.html')}
