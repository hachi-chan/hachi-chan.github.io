"use strict";
/* 道具（計算で作る形）。どれも、先っぽが原点、持ち手が +Y の向き */
function makeTools(S){const T={},g=S.grid.bind(S),N1=S.N1,I=()=>m4.id(),mv=(x,y,z,s=1)=>m4.trs([x,y,z],[1,0,0],[0,1,0],[0,0,1],s);
  const lathe=(pr,n=28,f)=>g(n,pr.length-1,(u,v)=>{const p=pr[Math.round(v*(pr.length-1))],a=-u*2*PI,r=p[0]*(f?f(u,p[1]):1);return[r*sin(a),p[1],r*cos(a)]},true);
  const smooth=(pr,k=4)=>{const o=[];for(let i=0;i<pr.length-1;i++)for(let j=0;j<k;j++){const t=j/k;o.push([lerp(pr[i][0],pr[i+1][0],t),lerp(pr[i][1],pr[i+1][1],t)])}o.push(pr[pr.length-1]);return o};
  const tube=(pt,rf,n=12)=>g(n,pt.length-1,(u,v)=>{const i=Math.round(v*(pt.length-1)),p=pt[i],a=pt[max(0,i-1)],b=pt[min(pt.length-1,i+1)],t=v3.nor(v3.sub(b,a)),x=v3.nor(v3.cross(t,[.13,.2,.97])),y=v3.cross(t,x),r=rf(v),w=-u*2*PI,R=Array.isArray(r)?r:[r,r];return[p[0]+x[0]*cos(w)*R[0]+y[0]*sin(w)*R[1],p[1]+x[1]*cos(w)*R[0]+y[1]*sin(w)*R[1],p[2]+x[2]*cos(w)*R[0]+y[2]*sin(w)*R[1]]},true);
  const path=(f,n)=>Array.from({length:n+1},(_,i)=>f(i/n)),steel={c:[.80,.82,.84],me:1,ro:.16},steel2={c:[.62,.64,.66],me:1,ro:.34},white={c:[.80,.81,.82],ro:.34},blue={c:[.06,.27,.50],ro:.35};
  const ball=(r,n=22,q=0)=>g(n,14,(u,v)=>{const a=-u*2*PI,b=(v-.5)*PI,k=r*(1+q*(N1(u*7+3,v*6)-.5)+q*.7*(N1(u*15,v*13+4)-.5));return[k*cos(b)*sin(a),k*sin(b),k*cos(b)*cos(a)]},true);
  // 綿と鉗子
  T.cotton=[{m:ball(8.6,30,.34),c:[.83,.84,.84],kind:3,ro:.95,W0:mv(0,6.5,0,1)},{m:tube(path(t=>[-1.6-5*sin(t*PI*.5)*t+2*t,9+t*98,1.2],22),t=>lerp(1.15,2.0,t)),...steel},{m:tube(path(t=>[1.6+5*sin(t*PI*.5)*t-2*t,9+t*98,-1.2],22),t=>lerp(1.15,2.0,t)),...steel},{m:tube(path(t=>{const a=t*2*PI;return[-11+9*cos(a),117+11*sin(a),1.2]},30),t=>1.7),...steel},{m:tube(path(t=>{const a=t*2*PI;return[11+9*cos(a),117+11*sin(a),-1.2]},30),t=>1.7),...steel},{m:ball(3,14),...steel2,W0:mv(0,54,0)}];
  // ペン
  T.pen=[{m:lathe(smooth([[.05,0],[.9,1.2],[1.5,4],[2.4,10],[4.2,14]])),c:[.10,.04,.24],ro:.5},{m:lathe(smooth([[4.2,14],[5.0,17],[5.2,60],[5.2,106],[4.4,110],[0,110.5]])),...white},{m:lathe(smooth([[5.32,70],[5.32,94]])),c:[.16,.06,.40],ro:.4}];
  // ピンセット
  const arm=s=>g(10,26,(u,v)=>{const y=v*108,w=lerp(.55,5.2,pow(v,.7))*(v>.9?lerp(1,.75,(v-.9)/.1):1),th=lerp(.45,1.0,v),x=s*(lerp(.35,0,v)+4.8*sin(v*PI)*.95+th*.4),a=-u*2*PI;return[x+th*cos(a),y,w*sin(a)]},true);T.tweez=[{m:arm(1),...steel},{m:arm(-1),...steel},{m:ball(3.4,16),...steel2,W0:mv(0,107,0)}];
  // 注射器（液の色は使う時に）
  const syr=(liq)=>[{m:lathe([[.02,0],[.34,1.6],[.36,24],[.36,25]],12),...steel},{m:lathe(smooth([[.5,24],[1.8,24.4],[2.0,29],[3.0,30],[3.2,34],[6.1,36]],3)),c:[.10,.42,.62],ro:.3},{m:lathe([[0,36.6],[5.2,36.6],[5.2,86],[0,86]],24),c:liq,ro:.12,liq:1},{m:lathe([[4.6,0],[5.3,0],[5.3,5],[4.6,5],[0,5]],24),c:[.05,.05,.055],ro:.5,plg:1},{m:lathe([[1.7,5],[1.7,54],[8.2,54],[8.2,56],[0,56]],20),...white,plg:1},{m:lathe([[6.1,36],[6.2,40],[6.2,86],[11,86],[11,88],[5.4,88]],30),c:[.75,.88,.92],ro:.08,al:.20,sh:0}];
  T.syrA=syr([.86,.80,.36]);T.syrB=syr([.90,.62,.66]);T.syrC=syr([.60,.82,.92]);
  // シリコンの芯（鼻の中へ入れる）。先から上へ
  T.implant=[{m:g(20,44,(u,v)=>{const y=v*46,a=-u*2*PI,k=v<.08?sqrt(v/.08):1,w=lerp(2.6,4.4,ss(0,1,v))*k*(v>.96?sqrt((1-v)/.04):1),h=lerp(1.3,3.0,ss(.1,.95,v))*k*(v>.96?sqrt((1-v)/.04):1),bend=2.2*sin(v*PI);return[w*sin(a),y,h*cos(a)+bend]},true),c:[.78,.80,.80],ro:.22,al:.995}];
  // 二重の線をつける細い棒
  T.rod=[{m:ball(1.05,14),...steel},{m:lathe(smooth([[.55,.5],[.6,14],[1.0,30],[1.5,34]])),...steel},{m:lathe(smooth([[1.5,34],[3.4,38],[3.7,60],[3.6,112],[2.2,116],[0,116.4]],5),22,(u,y)=>y>44&&y<76?1-.05*(sin(y*3.4)>0?1:0)*(1):1),...steel2}];
  // 歯を白くする光のペン
  T.lamp=[{m:lathe(smooth([[0,.2],[2.6,.2],[3.4,1.4],[3.6,8]])),c:[.35,.62,1.],kind:4,fill:3.2},{m:lathe(smooth([[3.7,7],[4.6,9],[5.0,20],[7.6,40],[8.4,70],[8.0,118],[5.5,123],[0,123.6]])),...white},{m:lathe(smooth([[7.95,46],[8.55,60]])),c:[.10,.40,.75],ro:.3},{m:ball(11,18),c:[.25,.5,1.],kind:4,fill:.55,al:.20,add:1,sh:0}];
  // けずる機械
  T.rasp=[{m:g(20,18,(u,v)=>{const a=-u*2*PI,y=v*17-2,k=sin(min(1,v*1.02)*PI*.96+.06),j=1+.16*(((floor(u*20)+floor(v*18))%2)?1:0);return[5.2*k*j*sin(a),y,2.0*k*j*cos(a)]},true),...steel2},{m:lathe(smooth([[1.7,13],[1.8,42],[3.2,46]])),...steel},{m:lathe(smooth([[4.2,45],[7.6,50],[8.6,64],[7.8,84],[8.8,104],[8.4,140],[4,147],[0,147.4]])),...white},{m:lathe(smooth([[8.8,60],[8.8,66]])),c:[.75,.36,.10],ro:.35}];
  // レーザー
  T.laser=[{m:ball(1.7,12),c:[1.,.06,.05],kind:4,fill:5,W0:mv(0,.8,0),sh:0},{m:tube(path(t=>[-5.6,1+t*24,0],3),t=>.7),...steel},{m:tube(path(t=>[5.6,1+t*24,0],3),t=>.7),...steel},{m:tube(path(t=>[lerp(-5.6,5.6,t),1,0],3),t=>.7),...steel},{m:lathe(smooth([[4.6,22],[7.2,24],[7.6,40],[10,52],[11,86],[9.4,120],[9.6,146],[4,152],[0,152.4]])),...white},{m:lathe(smooth([[7.3,25],[7.65,37]])),c:[.05,.05,.06],ro:.3},{m:lathe(smooth([[11.05,82],[11.05,90]])),c:[.55,.10,.24],ro:.3}];
  // つまむ手の代わり：やわらかい先のつまみ
  T.grip=[{m:g(18,22,(u,v)=>{const a=-u*2*PI,b=v*PI,k=1;return[-5.4+3.1*sin(b)*sin(a)*k,2+11*(1-cos(b))*.5-3,4.6*sin(b)*cos(a)]},true),c:[.16,.55,.60],ro:.55},{m:g(18,22,(u,v)=>{const a=-u*2*PI,b=v*PI;return[5.4+3.1*sin(b)*sin(a),2+11*(1-cos(b))*.5-3,4.6*sin(b)*cos(a)]},true),c:[.16,.55,.60],ro:.55},{m:tube(path(t=>[-5.4-2*sin(t*PI)+5.4*t*t,7+t*88,0],20),t=>lerp(1.5,2.6,t)),...steel},{m:tube(path(t=>[5.4+2*sin(t*PI)-5.4*t*t,7+t*88,0],20),t=>lerp(1.5,2.6,t)),...steel},{m:lathe(smooth([[2.4,92],[4.2,96],[4.2,128],[0,130]])),...steel2}];
  /* ---- 新しい道具 ---- */
  T.syrD=syr([.46,.80,.50]);
  // 吸引の管
  T.cann=[{m:lathe(smooth([[.5,0],[1.0,.7],[1.15,3],[1.2,58],[1.5,62]],3),18),...steel},{m:lathe(smooth([[1.5,60],[4.6,64],[5.2,70],[4.8,108],[5.4,114],[3.4,118],[0,118.4]],4)),...white},{m:lathe(smooth([[5.0,84],[5.35,86],[5.35,92],[4.95,94]],2)),c:[.55,.10,.10],ro:.4},{m:tube(path(t=>[14*sin(t*2.6),116+t*52,9*t*t*6],22),t=>3.0,12),c:[.86,.78,.52],ro:.14,al:.62,sh:0}];
  // 針と糸
  T.needle=[{m:tube(path(t=>{const a=lerp(-.05,2.7,t);return[9-9*cos(a),9*sin(a)*.98,0]},22),t=>t<.12?lerp(.05,.42,t/.12):.42,8),...steel},{m:tube(path(t=>[lerp(13.5,17.0,t),lerp(6,60,t),1.0],12),t=>lerp(1.2,2.3,t)),...steel},{m:tube(path(t=>[lerp(15.5,13,t),lerp(6,60,t),-1.0],12),t=>lerp(1.2,2.3,t)),...steel},{m:tube(path(t=>[lerp(17,24,t),lerp(60,118,t),1],12),t=>2.2),...steel2},{m:tube(path(t=>[lerp(13,6,t),lerp(60,118,t),-1],12),t=>2.2),...steel2},{m:ball(3.2,14),...steel2,W0:mv(15,60,0)}];
  // レンズをのせる棒
  T.lensT=[{m:g(26,8,(u,v)=>{const a=-u*2*PI,b=v*1.05;return[7.2*sin(b)*cos(a),2.2-(1-cos(b))*-4.2-2.2,7.2*sin(b)*sin(a)]},true),c:[.12,.30,.55],ro:.08,al:.80,lens:1,sh:0},{m:lathe(smooth([[3.0,.6],[2.2,3],[1.5,7],[1.6,16]],4)),c:[.80,.40,.52],ro:.35},{m:lathe(smooth([[1.9,15],[2.6,20],[2.6,78],[1.6,84],[0,84.4]],4)),c:[.86,.55,.64],ro:.3}];
  // つけまつげ
  T.lashT=[{m:tube(path(t=>[lerp(-11,11,t),1.4*sin(t*PI)*1.0-1,0],16),t=>.42,6),c:[.012,.012,.014],ro:.5}];for(let i=0;i<15;i++){const f=i/14,x=lerp(-10.5,10.5,f),L=5.5+3.4*f;T.lashT.push({m:tube(path(t=>[x+(f-.5)*7*t,1.4*sin(f*PI)-1+L*t*(1-.25*t),2.6*t*t],5),t=>.22*(1-.8*t),5),c:[.012,.012,.014],ro:.5})}T.lashT.push({m:tube(path(t=>[lerp(-3,-4.5,t),lerp(-1,-1,t)+t*92,lerp(1,3,t)*3],12),t=>lerp(.7,2.1,t)),...steel},{m:tube(path(t=>[lerp(3,4.5,t),-1+t*92,lerp(1,3,t)*3],12),t=>lerp(.7,2.1,t)),...steel});
  // 刺青の機械
  T.tat=[{m:lathe(smooth([[.05,0],[.32,2],[.34,9],[1.6,11],[2.6,20],[2.6,22]],3),16),...steel},{m:lathe(smooth([[4.0,22],[5.2,25],[5.4,30],[5.0,34],[5.4,38],[5.0,42],[5.4,46],[5.0,50],[5.2,58],[3.0,61]],4)),c:[.05,.05,.055],ro:.55},{m:tube(path(t=>[0,60+t*46,-5*sin(t*PI)],10),t=>[1.9,3.6]),...steel2},{m:lathe([[0,70],[5.6,70],[5.6,72],[4.7,72.4],[4.7,88],[5.6,88.4],[5.6,90],[0,90]],22),c:[.62,.10,.05],ro:.35,W0:mv(0,0,8)},{m:lathe([[0,70],[5.6,70],[5.6,72],[4.7,72.4],[4.7,88],[5.6,88.4],[5.6,90],[0,90]],22),c:[.75,.52,.16],ro:.3,me:1,W0:mv(0,0,20)},{m:tube(path(t=>[0,93,-4+t*32],6),t=>[3.2,1.5]),...steel}];
  // 木づち：たたく面が原点、頭は +Z、柄は +Y
  {const W=m4.trs([0,0,0],[1,0,0],[0,0,1],[0,-1,0]),wood={c:[.50,.30,.13],ro:.55};T.hammer=[{m:lathe(smooth([[0,0],[10.5,0],[12,1.6],[12.6,9],[12.6,29],[12,36.4],[10.5,38],[0,38]],3),30),...wood,W0:W},{m:lathe(smooth([[12.75,6],[12.95,7],[12.95,9.5],[12.75,10.5]],2),30),...steel2,W0:W},{m:lathe(smooth([[12.75,28],[12.95,29],[12.95,31.5],[12.75,32.5]],2),30),...steel2,W0:W},{m:lathe(smooth([[2.6,8],[2.8,16],[3.1,60],[3.8,110],[4.4,128],[3.2,133],[0,133.6]],4)),c:[.62,.42,.21],ro:.5,W0:mv(0,0,19)}]}
  // ペンチ
  T.plier=[{m:tube(path(t=>[lerp(1.6,4.4,t),t*34,0],10),t=>[lerp(1.6,3.6,t),lerp(2.2,3.4,t)],12),...steel2},{m:tube(path(t=>[-lerp(1.6,4.4,t),t*34,0],10),t=>[lerp(1.6,3.6,t),lerp(2.2,3.4,t)],12),...steel2},{m:ball(6.2,18),...steel,W0:mv(0,36,0)},{m:tube(path(t=>[5+9*sin(t*2.2),38+t*88,0],16),t=>[3.8,3.2],12),c:[.62,.08,.06],ro:.45},{m:tube(path(t=>[-5-9*sin(t*2.2),38+t*88,0],16),t=>[3.8,3.2],12),c:[.62,.08,.06],ro:.45}];
  // 抜けた歯
  T.tooth={m:g(18,16,(u,v)=>{const a=-u*2*PI,y=v*15,w=v<.5?lerp(1.6,3.7,ss(0,.5,v)):lerp(3.7,3.3,ss(.5,.95,v))*(v>.93?sqrt(max(0,(1-v)/.07)):1),d=w*.72,sp=v<.42?1.1*sin(2*a)*(1-v/.42):0;return[(w+sp)*cos(a),y,d*sin(a)]},true),c:[.86,.80,.62],ro:.22};
  for(const k in T)if(Array.isArray(T[k]))for(const p of T[k]){p.c=p.c||[.8,.8,.8]}
  // 抜く毛（根元が原点）。len, 太さ, 曲がり
  T.hair=(len,cur,k=1)=>({m:tube(path(t=>[cur*len*.35*t*t,len*t,len*.12*sin(t*3)],10),t=>.20*k*(1-.75*t)+.03,6),c:[.012,.010,.010],ro:.45});
  T.plug={m:g(8,12,(u,v)=>{const a=-u*2*PI,r=(.50+.09*sin(v*17+u*6)+.05*sin(v*41))*(v>.93?sqrt((1-v)/.07):1);return[r*sin(a)+.55*v*v,v,r*cos(a)+.12*sin(v*7)]},true),c:[.90,.82,.56],ro:.40};T.black={m:ball(.56,8),c:[.10,.075,.05],ro:.38};
  T.root={m:ball(.42,10),c:[.80,.74,.60],ro:.5};T.spark={m:ball(1,10),c:[1,1,1],kind:4,fill:4,add:1,al:.9,sh:0};
  return T}
/* 置き場所：先 p, 持ち手の向き h, こちら向き z */
function toolM(p,h,z,roll=0,s=1){const y=v3.nor(h);let x=v3.nor(v3.cross(y,z)),q=v3.cross(x,y);if(roll){const c=cos(roll),n=sin(roll),x2=v3.add(v3.mul(x,c),v3.mul(q,n));q=v3.add(v3.mul(q,c),v3.mul(x,-n));x=x2}return m4.trs(p,x,y,q,s)}
