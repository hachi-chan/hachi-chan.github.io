"use strict";
/* 道具ごとの動き。どこに、どれだけ、何回やってもいい。やりすぎると、こわれる */
const E2=(u,v,rx,ry,k=0)=>S.brush([u,v],rx,3,1,.45,0,ry,k);
const jawP=s=>spl([[.5+s*.375,.475],[.5+s*.352,.395],[.5+s*.302,.325],[.5+s*.225,.275]],24),lidP=(s,n=0)=>spl([[.5+s*.074,.729+n*.005],[.5+s*.103,.748+n*.009],[.5+s*.146,.758+n*.011],[.5+s*.192,.752+n*.010],[.5+s*.232,.734+n*.006]],32);
const NOSEP=spl([[.538,.566],[.518,.590],[.504,.618],[.5,.655],[.5,.695],[.5,.735],[.5,.768]],30);
const JW=[jawP(1),jawP(-1)];
function newK(sp){const L=sp.lim,m=sp.tr==="lucky"?1.35:1,gl=sp.tr==="glass"?.72:1,st=sp.tr==="stretch"?1.6:1,z=(a,b,i)=>lerp(a,b,L[i])*m;
  return{sp,t0:G.t,bill:0,billS:0,used:0,uses:{},ln:{},l1:{},ck:{},br:{nose:0,lip:0,eye:0,jaw:0,chin:0,top:0,skin:0,snap:0,burst:0,tooth:0},core:0,rod:[0,0],bent:0,jd:0,fill:[],bumps:[],numb:0,sleep:0,te:new Int8Array(32),ta:new Float32Array(32),lens:[0,0],lash:[.85,.85],heat:new Float32Array(1024),ink:0,foreInk:0,moles:0,cat:0,hairs:null,hairN:0,pores:null,pore:0,browP:new Uint8Array(24),brow:0,skp:null,skin:0,ear:0,pull:0,ham:0,wish:[],mum:0,ft:{},tk:0,
   lim:{nose:z(1.3,2.7,0)*gl,lip:z(1.7,2.9,1),eye:[z(1.5,2.6,2),z(1.5,2.6,3)],jaw:[z(1.25,2.2,4),z(1.25,2.2,5)],chin:z(1.7,3.1,6),top:z(1.6,2.8,7),skin:z(22,40,8)*st,fill:z(15,30,9)}}}
const pk=()=>K.sleep?0:(K.numb>.9&&K.sp.tr!=="nonumb"?.30:1)*(K.sp.tr==="scaredy"?1.25:1);
function ow(a,s=0){const k=pk();if(k<=0)return;if(K.sp.tr==="stoic"){P.tearQ+=a*.5;P.hurt(a*k*.45,s);if(a>.7&&!G.sayT&&rnd()<.5)line("stoic");return}P.hurt(min(1,a*k),s);if(K.sp.tr==="cry")P.tearQ+=a*.5}
const pain=a=>P.hold.pain=a*pk();
// 道具を使った、と数える（お金もここで）
function use(id,n=1){if(!K.uses[id])K.used++;K.uses[id]=(K.uses[id]||0)+n;K.bill+=TOOLS[id].c;K.tk=G.t;if(TOOLS[id].c>3e4&&G.t-(G.csh||-9)>1.2){G.csh=G.t;wait(.3,()=>A.cash())}}
/* 限界に近づくと、鳴る。こえると、こわれる */
function strain(q,p,dt,part){if(q<.66)return false;const a=clamp((q-.66)/.34);G.str=max(G.str||0,a);if(!K.sleep)P.feel("fear",.45+.5*a);O.ck=(O.ck||0)-dt;if(O.ck<=0){O.ck=lerp(.55,.09,a)*(.7+.6*rnd());A.creak(a);const s=S.scrH(p);word(pick1(["ミシ","ミシッ","ギギ","メリ","ピキ"]),s[0]+(rnd()-.5)*150,s[1]-50-rnd()*60,17+17*a,"#fff",.55);G.shake=max(G.shake,.25+.7*a);buzz(5+floor(12*a))}if(a>.3&&!K.ck[part]){K.ck[part]=1;line("creak")}return q>=1}
/* こわれた時の、共通の派手さ */
function bang(txt,p,ln,o={}){const s=S.scrH(p);K.fail=(K.fail||0)+1;flash(.75,190);G.slow=.22;G.slT=.42;G.shake=2.6;burstFx(s,150);word(txt,s[0],s[1]-24,min(104,S.w*.24),"#fff",1.25,{big:1,rot:(rnd()-.5)*.34});A[o.snd||"crack"]();spark(s,14,"#fff",1.3);buzz([50,30,90]);if(!K.sleep){P.hurt(1,sgn(p[0]+.01));P.feel("scream",1);P.vx+=2.4;P.vy+=(rnd()-.5)*4;A.ouch(1,K.sp.f0,K.sp.k);P.tearQ+=.8}else{K.sleep=0;K.numb=.5;P.sleep=0;wait(.8,()=>line("wake"))}
  G.ptr.on=false;G.off=null;O.end=1;pain(0);wait(o.w||1.15,()=>line(ln,{d:2300}));G.onBreak&&G.onBreak(txt)}
const red=(uv,r=9,v=.9)=>S.brush(uv,r,2,v,.75);
const BRK={
 nose(s){const n=++K.br.nose,b=s||(rnd()<.5?-1:1),p=at(.5,.66);K.bent=1;if(n===1||!sp("nb0").t)sp("nb0").t=b*(.46+.30*rnd());else if(n===2||!sp("nb1").t)sp("nb1").t=-sgn(sp("nb0").t)*(.38+.30*rnd());else{sp("nfl").t=min(1,sp("nfl").t+.55);sp("nb0").t=b*(.7+.3*rnd())}for(const k of["nb0","nb1","nfl"]){sp(k).k=420;sp(k).d=9}sp("nose").t*=.80;red([.5,.66],17);bang("ボキッ",p,n>2?"nose3":n>1?"nose2":"nose")},
 lip(){K.br.lip++;const p=at(.5,.44);sp("mouth").t=.12+.3*rnd();sp("mouth_").t=(rnd()-.5)*.9;for(const[u,v,r,T]of[[.5,.395,13,[0,-10,1,-3]],[.5+(rnd()<.5?-1:1)*.06,.40,9,[0,-9-6*rnd(),2,0]],[.5,.47,9,[0,-2,-3,-2]]]){const L=F.layer(at(u,v),r,{n:nat(u,v)});L.T=T;L.k=110;L.dm=7;L.done=1}red([.5,.436],20,.8);K.mum=1;bang("パンッ",p,"lip",{snd:"burst"})},
 eye(e){K.br.eye++;const s=e?-1:1;P.lidMax[e]=.10;K.wide=K.wide||[0,0];K.wide[e]=1;S.u.red=.85;P.tearQ+=1;bang("プチッ",at(.5+s*.146,.75),"eye",{snd:"snap"})},
 jaw(s){K.br.jaw++;K.jd=s;P.add={jawOpen:.50,jawLeft:s*.95,mouthStretch_L:.2,mouthLowerDown_R:.3};K.mum=1;red([.5+s*.33,.40],16);bang("ガクッ",at(.5+s*.33,.38),"jaw")},
 chin(){K.br.chin++;const s=rnd()<.5?-1:1,L=F.layer(at(.5,.295),17,{n:nat(.5,.295),nc:1});L.T=[s*(17+9*rnd()),5,1,0];L.k=150;L.dm=6;L.done=1;red([.5,.30],14);bang("ズルッ",at(.5,.29),"chin",{snd:"slip"})},
 top(){K.br.top++;sp("top").t=.45;for(const s of[1,-1]){const L=F.layer(at(.5+s*.13,.805),18,{n:nat(.5+s*.13,.805),eye:1,ry:12});L.T=[0,-13-3*rnd(),6,5];L.k=60;L.dm=6;L.done=1}P.lidMin=[.42,.42];bang("ドロッ",at(.5,.85),"top",{snd:"burst"})},
 skin(uv){K.br.skin++;for(let i=0;i<7;i++){const a=rnd()*6.3,d=rnd()*.030;S.ink([uv[0]+cos(a)*d,uv[1]+sin(a)*d],3+6*rnd(),[.020,.011,.007],.80,.75,{rough:.7})}S.ink(uv,12,[.09,.035,.018],.55,.9,{rough:.5});const s=G.tip;for(let i=0;i<9;i++)wait(i*.12,()=>G.fx.push({k:"smk",x:s[0]+(rnd()-.5)*24,y:s[1],vx:(rnd()-.5)*24,vy:-60-rnd()*30,t:0,d:1.5,r:13+rnd()*12,a:.42,c:"#6b625c"}));K.fail=(K.fail||0)+1;word("ジュッ",s[0],s[1]-60,52,"#fff",.9,{big:1});A.sizzle();G.shake=1.1;ow(1);P.feel("scream",.8);wait(.9,()=>line("skin"));buzz(60)},
 snap(p,L){K.br.snap++;if(L){L.T=[0,0,0,0];L.v=L.A.map(x=>-x*9);L.done=1}bang("パチン",p,"snap",{snd:"snap"})},
 burst(b,L){K.br.burst++;const p=F.bp(b);if(L){L.T[3]=-2.5;L.k=130;L.dm=8;L.done=1}const D=F.layer([p[0],p[1]-13,p[2]],10,{n:F.bn(b)});D.T=[0,-5,1,5.5];D.k=70;D.dm=7;D.done=1;red(b.uv,13);bang("プシュ",p,"burst",{snd:"burst"})},
 tooth(i,p){K.te[i]=3;K.br.tooth++;const s=S.scrH(p);G.tthF=G.tthF||[];G.tthF.push({p:wp(p),v:[(rnd()-.5)*150,170+rnd()*80,190+rnd()*80],r:rnd()*6,w:9+rnd()*9,t:0,gold:0});A.pop(1);A.crack(.5);starFx(s,44)}
};
/* 口の中の歯：指の下は、どの歯か */
function toothAt(){const y=(F.C[5533*3+1]+F.C[5517*3+1])/2,W=min(27,F.C[6213*3]-1.5);if(!G.tw)return-1;const p=m4.pt(m4.inv(S.M),G.tw);if(abs(p[1]-y)>19||abs(p[0])>W+6)return-1;const up=p[1]>y,tx=F.m.tx;let b=-1,bd=1e9;for(let i=up?0:16;i<(up?16:32);i++){const d=abs(tx[i]-p[0]);if(d<bd&&abs(tx[i])<W+3){bd=d;b=i}}return b}
const toothP=i=>{const y=(F.C[5533*3+1]+F.C[5517*3+1])/2;return[F.m.tx[i],y+(i<16?4.5:-5),108]};
const TCOL={0:[.88,.89,.90,0],1:[.88,.89,.90,1],2:[1.0,.60,.13,3],3:[0,0,0,-1],4:[1.5,1.6,1.9,1],5:[.75,.95,1.0,3]};
function teethTick(dt){for(let i=0;i<32;i++){const c=TCOL[K.te[i]];K.ta[i]+=((K.te[i]?1:0)-K.ta[i])*(1-exp(-dt*9));const o=i*4;S.tcl[o]=c[0];S.tcl[o+1]=c[1];S.tcl[o+2]=c[2];S.tcl[o+3]=K.te[i]===3?-1:c[3]>1.5?(K.ta[i]>.3?2+K.ta[i]:0):c[3]*K.ta[i]}}
/* 絵の具の色（光に比例した値） */
const INKS=[["黒",[.008,.008,.010]],["茶",[.075,.028,.012]],["赤",[.55,.010,.014]],["桃",[.78,.12,.22]],["青",[.012,.045,.36]],["緑",[.015,.22,.06]],["黄",[.85,.55,.03]],["白",[.82,.82,.80]],["肌",null]];
const LENS=[["黒デカ",{lens:1},"#17110e"],["青",{c:[.05,.22,.85]},"#2c6bd8"],["緑",{c:[.05,.42,.14]},"#2f9a4c"],["灰",{c:[.42,.44,.47]},"#a9adb3"],["紫",{c:[.34,.07,.62]},"#8a3fc0"],["赤",{c:[.62,.02,.02]},"#c8201c"],["ねこ",{c:[.72,.50,.03],ps:3},"#e0b01c"],["ハート",{c:[.95,.55,.62],ps:1,pc:[.75,.02,.12]},"#e2456f"],["星",{c:[.10,.10,.42],ps:2,pc:[1.,.75,.10]},"#f0c030"],["白目",{ps:5},"#e9e6e0"],["ぐるぐる",{c:[.85,.83,.80],ps:6,pc:[.02,.02,.025]},"#777"]];
const STMP=["ほくろ","名前","愛","鬼","夢","肉","無","犬","ハート","星","合格","バーコード"];
function stampTex(k,tx){const c=document.createElement("canvas"),x=c.getContext("2d"),nm=k==="名前",s=nm?tx:k;let w=256,h=256;if(nm){h=200;w=max(200,min(1100,s.length*190))}else if(k==="バーコード"){w=360;h=220}c.width=w;c.height=h;x.textAlign="center";x.textBaseline="middle";const inkc="#1b2550";x.fillStyle=inkc;
  if(k==="ほくろ"){x.fillStyle="#1a0f0b";x.beginPath();for(let i=0;i<=24;i++){const a=i/24*6.283,r=82*(1+.10*sin(a*3+1)+.06*sin(a*5));x.lineTo(128+r*cos(a),128+r*sin(a)*.94)}x.fill()}
  else if(k==="ハート"){x.fillStyle="#a81426";x.beginPath();x.moveTo(128,226);x.bezierCurveTo(-30,120,44,8,128,78);x.bezierCurveTo(212,8,286,120,128,226);x.fill();x.lineWidth=9;x.strokeStyle=inkc;x.stroke()}
  else if(k==="星"){x.beginPath();for(let i=0;i<10;i++){const a=-PI/2+i*PI/5,r=i%2?46:112;x.lineTo(128+r*cos(a),134+r*sin(a))}x.closePath();x.fill()}
  else if(k==="合格"){x.strokeStyle=x.fillStyle="#b3151d";x.lineWidth=13;x.beginPath();x.arc(128,128,112,0,7);x.stroke();x.font='96px YJ,YM,serif';x.fillText("合格",128,134)}
  else if(k==="バーコード"){let q=14;for(let i=0;q<340;i++){const b=3+((i*7919)%5)*3;x.fillRect(q,10,b,164);q+=b+4+((i*104729)%3)*4}x.font='34px DG,monospace';x.fillText("4 901234 567894",180,200)}
  else{x.font=`${nm?170:226}px YJ,YM,"Hiragino Mincho ProN",serif`;x.fillText(s,w/2,h/2+8,w-10)}
  return{t:S.texA(c),a:w/h,mole:k==="ほくろ"}}
/* ---- 選ぶ所（色・種類） ---- */
const OP={teeth:0,lens:0,pen:0,penw:1,tattoo:0,txt:"推し"};
function optBar(id){const e=$("opt");e.innerHTML="";e.className="";const bt=(lb,on,f,st="",cl="")=>{const b=document.createElement("button");b.innerHTML=lb;b.className=cl+(on?" on":"");if(st)b.style.cssText=st;b.onclick=()=>{A.tick();f();optBar(id)};e.append(b);return b};
  if(id==="teeth")["白くする","金にする","ぬく","ダイヤ"].forEach((s,i)=>bt(s,OP.teeth===i,()=>{OP.teeth=i;setMesh(i===2?"plier":"lamp")}));
  else if(id==="lens")LENS.forEach((l,i)=>bt(`<u style="background:${l[2]}"></u>${l[0]}`,OP.lens===i,()=>{OP.lens=i}));
  else if(id==="pen"){const sr=x=>round(255*pow(clamp(x),1/2.2));INKS.forEach((l,i)=>bt("",OP.pen===i,()=>{OP.pen=i},`--c:rgb(${(l[1]||[.55,.33,.22]).map(sr)})`,"sw"));["細","中","太"].forEach((s,i)=>bt(s,OP.penw===i,()=>{OP.penw=i}))}
  else if(id==="tattoo"){STMP.forEach((s,i)=>{if(s==="名前"){const b=document.createElement("label");b.className=OP.tattoo===i?"on":"";b.innerHTML="名前 ";const n=document.createElement("input");n.value=OP.txt;n.maxLength=8;n.onfocus=()=>{OP.tattoo=i;e.querySelectorAll(".on").forEach(q=>q.classList.remove("on"));b.classList.add("on")};n.oninput=()=>{OP.txt=n.value||"推し"};n.onkeydown=ev=>{if(ev.key==="Enter")n.blur()};b.append(n);e.append(b)}else bt(s,OP.tattoo===i,()=>{OP.tattoo=i})})}
  e.hidden=!e.children.length}
/* はだ色のペン：画面の肌と同じ計算をした色 */
const skinCol=()=>K.skc||(K.skc=(c=>{const q=[c[0]**1.22,c[1]**1.24,c[2]**1.24],g=.30*q[0]+.55*q[1]+.15*q[2];return[q[0]*.73+g*.284,q[1]*.73+g*.27,q[2]*.73+g*.251]})(S.probeSkin()));
/* 横から見ている度合い（0＝正面、1＝横）。横から引いた時は、鼻は左右でなく、前とうしろへ動く */
const side_=()=>{const a=wd([0,0,1]);return ss(.34,.74,hypot(v3.dot(a,S.camR),v3.dot(a,S.camU)))};
/* ---- 道具 ---- */
const OPS={
/* つまむ：どこでも引っぱれる。鼻は高く、あごは長く、目じりは大きく */
grip:{cam:{r:104},guide:()=>K.bent?{k:"marks",P:[px(.5,.607)],drag:[(sp("nb0").t>0?-1:1)*76,0]}:{k:"marks",P:[px(.5,.607)],drag:[30,-70]},
 up(o,dt){const h=G.hit,R=G.ptr;A.rub(0,200);if(R.new&&h&&!o.on){const r=reg(h.uv),sd=sgn(h.p[0]);Object.assign(o,{on:1,end:0,r,b:F.bind(...h.uv),a:G.tip.slice(),sd,L:null,v0:{nose:sp("nose").t,nb0:sp("nb0").t,nb1:sp("nb1").t,chin:sp("chin").t,eye:PV("eye",sd),jd:K.jd},n:h.n.slice(),lx:0,far:0});if(K.sp.tr==="sweaty"&&rnd()<.35)o.slip=.35+rnd()*.5;A.squish(.6);use("grip")}
  if(!o.on)return;const p=F.bp(o.b),dx=(G.tip[0]-o.a[0])*S.mpp*S.dp,dy=-(G.tip[1]-o.a[1])*S.mpp*S.dp,d=hypot(dx,dy),iv=m4.inv(S.M),vd=m4.dir(iv,v3.add(v3.mul(S.camR,dx),v3.mul(S.camU,dy))),nw=wd(o.n),nx=v3.dot(nw,S.camR),ny=v3.dot(nw,S.camU),nl=min(1,hypot(nx,ny)),out=dx*nx+dy*ny+(1-nl)*d*.55,sd=o.sd,Lk=K.lim;G.lock=1;o.far=max(o.far,d);let q=0,part="skin",f=null;
  if(d>5)line1("grip");
  if(o.slip&&d>9){o.slip-=dt;if(o.slip<0){o.slip=0;A.slip();word("ツルッ",G.tip[0],G.tip[1]-40,30);G.ptr.on=false}}
  const lay=(r,op={})=>o.L||(o.L=F.layer(p,r,{n:o.n,nc:.8,...op}));
  if(o.r==="nose"&&K.bent){const v=clamp(o.v0.nb0+vd[0]/30,-1.15,1.15),c=sp("nb0");if(c.t*v<0||(abs(v)<.07&&abs(c.t)>.12)){A.crack(.75);G.shake=1.2;ow(.95,sd);word("ゴキッ",...S.scrH(p),34,"#fff",.8);buzz(35)}if(d>16&&!o.ht&&side_()>.6){o.ht=1;tip("つまむ","正面を向けて、反対へ引く")}c.k=900;c.d=34;c.t=v;sp("nb1").t=o.v0.nb1*(1-.7*clamp(d/30));sp("nfl").t*=1-dt*.8*clamp(d/20);A.rub(.5,170);pain(.6);o.nb=1}
  else if(o.r==="nose"){const sv=side_(),v=max(-.6,o.v0.nose+lerp(out,vd[2],sv)/(K.core?lerp(24,19,sv):lerp(38,30,sv))),lat=[(vd[0]-o.n[0]*out*.6)*(1-sv),(vd[1]-o.n[1]*out*.6*(1-sv))*.45,0];sp("nose").t=v;const l=lay(13);l.T=[lat[0]*.75,lat[1]*.6,0,0];q=max(v/Lk.nose,abs(lat[0])/19);part="nose";f=()=>BRK.nose(sgn(lat[0]||.01));mmTag(v3.add(p,[0,16,6]),(v-0)*18)}
  else if(o.r==="eye"){const a=vd[0]*sd+abs(vd[1])*.35,v=clamp(o.v0.eye+a/24,-.5,3);setP("eye",v,sd);const l=lay(9,{eye:1});l.T=[vd[0]*.30,vd[1]*.42,0,0];q=v/Lk.eye[sd>0?0:1];part="eye"+sd;f=()=>BRK.eye(sd>0?0:1);P.lidMin[sd>0?0:1]=0}
  else if(o.r==="chin"){const v=clamp(o.v0.chin-vd[1]/25,-.6,3.4);sp("chin").t=v;const l=lay(15);l.T=[vd[0]*.8,0,vd[2]*.7,0];q=max(v/Lk.chin,abs(vd[0])/(Lk.skin*.9));part="chin";f=()=>BRK.chin();mmTag(v3.add(p,[26,0,0]),v*17);if(o.v0.jd&&vd[1]>9&&K.jd){K.jd=0;P.add=null;K.mum=K.br.lip?1:0;A.crack(.8);word("カポッ",...S.scrH(p),46,"#fff",.9,{big:1});ow(.9);wait(.8,()=>line("fix"))}}
  else{const ear=o.r==="ear",lip=o.r==="lipU"||o.r==="lipL",lm=Lk.skin*(ear?1.5:lip?.85:1),k=lm*1.02*Math.tanh(d/lm)/max(d,.01),l=lay(ear?17:lip?10.5:17,ear?{all:1,nc:1}:{});l.T=[vd[0]*k,vd[1]*k,vd[2]*k+(ear?0:lip?.40:.26)*d*k,0];q=d/(lm*1.55);if(ear)K.ear=max(K.ear,d*k);f=()=>{const l=o.L;o.L=null;BRK.snap(F.bp(o.b),l);red(o.b.uv,12)}}
  if(!o.nb){const s=abs(d-o.lx)/max(dt,.001);o.lx=d;A.rub(clamp(s/90),140+160*clamp(q));pain(clamp(.14+s/420+(q>.7?.3:0)));if(s>70&&rnd()<dt*4)ow(.55,sd)}
  G.tpos=v3.add(p,v3.mul(v3.nor(v3.add(o.n,[0,.01,0])),1.5));G.tdir=v3.nor([o.n[0]*.8+.35,o.n[1]*.6-.42,.9]);
  if(strain(q,p,dt,part)&&f){f();o.on=0;mmTag(null);return}
  if(!R.on){o.on=0;pain(0);mmTag(null);A.boing();if(o.L){const T=o.L.T;for(let i=0;i<4;i++)T[i]*=.86;o.L.k=230;o.L.dm=7;o.L.done=1;const m=hypot(T[0],T[1],T[2]);K.pull+=m;if(m>9)K.bumps.push({uv:o.b.uv,h:m,k:"pull"});o.L=null}
   if(o.nb){o.nb=0;sp("nb0").k=300;sp("nb0").d=9;if(abs(sp("nb0").t)<.15&&abs(sp("nb1").t)<.25&&sp("nfl").t<.3){sp("nb0").t=0;sp("nb1").t=0;K.bent=0;A.ok();starFx(S.scrH(p),60);line("fix")}else if(o.far>12)tip("つまむ","まだ、曲がっている。反対へ")}
   else if(o.r==="nose"&&!K.core&&sp("nose").t>o.v0.nose+.15){sp("nose").t=lerp(o.v0.nose,sp("nose").t,.35);tip("つまむ","芯が無いと、もどる")}else kick("nose",o.r==="nose"?2:0)}}},
/* ふくらむ注射 */
inj:{cam:{r:102},guide:()=>({k:"marks",P:[px(.5,.400),px(.5,.885),px(.29,.56)]}),
 up(o,dt){const h=G.hit,R=G.ptr;A.gulp(0);if(R.new&&h&&!o.on){const r=reg(h.uv);Object.assign(o,{on:1,end:0,r,b:F.bind(...h.uv),n:h.n.slice(),amt:0,L:null,in:0});let a=0;for(const q of K.fill)a+=q.a*exp(-((q.uv[0]-h.uv[0])**2+(q.uv[1]-h.uv[1])**2)/.0036);o.f0=a;A.prick();ow(.75,sgn(h.p[0]));red(h.uv,1.6);use("inj");buzz(12);if(rnd()<.6)wait(.5,()=>line1("inj"))}
  if(!o.on)return;const p=F.bp(o.b),n=F.bn(o.b),u=o.b.uv[0],sd=abs(u-.5)>.034?sgn(u-.5):0,L=K.lim;G.lock=1;o.in=min(1,o.in+dt*7);o.amt+=dt;G.tdir=v3.nor([n[0]*.4+.42,(p[1]>20?.35:.12),.95]);G.tpos=v3.add(p,v3.mul(G.tdir,-6*o.in));G.liq=max(.04,1-(o.amt/2.6)%1);A.gulp(1,100+60*o.amt);
  let q=0,part="fill",f=()=>{const l=o.L;o.L=null;BRK.burst(o.b,l)};const lay=(r,op={})=>o.L||(o.L=F.layer(p,r,{n:o.n,nc:.35,...op}));
  if(o.r==="lipU"||o.r==="lipL"){addP("mouth",dt*.50,sd);const l=lay(8);l.T[3]=min(7,l.T[3]+dt*1.6);const v=max(PV("mouth",1),PV("mouth",-1));q=v/L.lip;part="lip";f=()=>{if(o.L){o.L.done=1;o.L=null}BRK.lip()};mmTag(v3.add(p,[26,8,4]),o.amt*1.3,"cc",1)}
  else if(o.r==="fore"){addP("top",dt*.22);const l=lay(13);l.T[3]+=dt*6.4;q=max(sp("top").t/L.top,(o.f0+l.T[3])/L.fill);if(sp("top").t/L.top>=1)f=()=>{if(o.L){o.L.done=1;o.L=null}BRK.top()};mmTag(v3.add(p,[0,20,4]),l.T[3])}
  else if(o.r==="chin"){addP("chin",dt*.42);const l=lay(11);l.T[3]+=dt*2.4;q=sp("chin").t/L.chin;part="chin";f=()=>{if(o.L){o.L.done=1;o.L=null}BRK.chin()};mmTag(v3.add(p,[26,0,4]),sp("chin").t*17)}
  else if(o.r==="eye"){const l=lay(o.b.uv[1]<.708?6.2:7.5,{eye:1});l.T[3]+=dt*3.4;q=(o.f0+l.T[3])/(L.fill*.7);mmTag(v3.add(p,[0,16,4]),l.T[3])}
  else{const nz=o.r==="nose",l=lay(nz?8.5:o.r==="ear"?10:15,o.r==="ear"?{all:1}:{});if(nz){l.T[2]+=dt*4.2;l.T[3]+=dt*1.5;o.am=l.T[2]*.75+l.T[3]}else{l.T[3]+=dt*6.6;o.am=l.T[3]}q=(o.f0+o.am)/(L.fill*(nz?.8:1));mmTag(v3.add(p,[0,18,4]),o.am)}
  if(o.L){o.L.k=240;o.L.dm=9;o.L.v[3]+=dt*26*sin(G.t*26)}pain(.32+(q>.7?.3:0));if(rnd()<dt*1.5)ow(.45,sgn(p[0]));
  if(strain(q,p,dt,part)){f();o.on=0;mmTag(null);G.liq=1;return}
  if(!R.on){o.on=0;pain(0);mmTag(null);A.squish(.9);G.liq=1;kick("mouth",o.r==="lipU"||o.r==="lipL"?1.6:0);kick("top",o.r==="fore"?1.2:0);kick("chin",o.r==="chin"?1.6:0);if(o.L){const a=o.r==="nose"?o.am:o.L.T[3];o.L.v[3]+=30;o.L.done=1;K.fill.push({uv:o.b.uv,a});if(a>4.5)K.bumps.push({uv:o.b.uv,h:a,k:"inj",r:o.r});o.L=null}}}},
/* 吸引：へこむ */
suck:{cam:{r:104},guide:()=>({k:"marks",P:[px(.27,.55),px(.73,.55)]}),
 up(o,dt){const h=G.hit,R=G.ptr;A.slurp(0);if(R.new&&h&&!o.on){const r=reg(h.uv);let a=0;for(const q of K.fill)a+=q.a*exp(-((q.uv[0]-h.uv[0])**2+(q.uv[1]-h.uv[1])**2)/.0036);Object.assign(o,{on:1,end:0,r,b:F.bind(...h.uv),n:h.n.slice(),L:null,in:0,f0:a});A.prick();ow(.7,sgn(h.p[0]));use("suck");wait(.5,()=>line1("suck"))}
  if(!o.on)return;const p=F.bp(o.b),sd=sgn(p[0]),r=o.r;G.lock=1;o.in=min(1,o.in+dt*6);G.tdir=v3.nor([o.n[0]*.5+.4,.05-.3,.9]);G.tpos=v3.add(p,v3.mul(G.tdir,-9*o.in));A.slurp(1,o.L?-o.L.T[3]:0);if(!o.L)o.L=F.layer(p,r==="nose"?8:r==="eye"?6:r==="ear"?9:14,{n:o.n,nc:.5,eye:r==="eye"});const L=o.L;L.T[3]-=dt*5.6;L.v[3]+=dt*30*sin(G.t*34);
  if(r==="cheek"||r==="jaw"){if(PV("cheek",sd)<1)addP("cheek",dt*.30,sd);if(PV("jaw",sd)<1)addP("jaw",dt*.22,sd)}if(r==="lipU"||r==="lipL")addP("mouth",-dt*.35);if(r==="chin")addP("chin",-dt*.22);
  const q=-(o.f0+L.T[3])/(K.lim.fill*.78);mmTag(v3.add(p,[0,18,4]),L.T[3]);pain(.3+(q>.7?.3:0));if(rnd()<dt*2)ow(.4,sd);
  if(strain(q,p,dt,"suck")){L.T[3]*=1.35;L.done=1;K.fill.push({uv:o.b.uv,a:L.T[3]});o.L=null;o.on=0;mmTag(null);S.ink(o.b.uv,13,[.10,.035,.03],.38,1,{});K.br.burst++;bang("ベコッ",p,"burst",{snd:"slip"});return}
  if(!R.on){o.on=0;pain(0);mmTag(null);A.pop(.5);L.done=1;K.fill.push({uv:o.b.uv,a:L.T[3]});if(L.T[3]<-4.5)K.bumps.push({uv:o.b.uv,h:L.T[3],k:"suck"});o.L=null}}},
/* けずる */
rasp:{cam:{r:104,yaw:-.32},guide:()=>({k:"path",L:[JW[G.yaw>.1?0:1].map(q=>px(...q))],bk:1}),
 up(o,dt){const h=G.hit,R=G.ptr;let on=0,s=0;if(R.on&&h){on=1;s=sgn(h.p[0]);const r=reg(h.uv),w=clamp(R.sp/420,0,1.25);if(R.new)use("rasp");poke(h.p,10,-2.2-1.2*sin(G.t*60),h.n);if(w>.5)line1("rasp");let q=0,part="jaw";
   const jl=JW[s>0?0:1];let d=1e9;for(const z of jl)d=min(d,mm3(at(...z),h.p));
   if(r!=="nose"&&r!=="chin"&&r!=="lipL"&&r!=="lipU"&&d<30){addP("jaw",dt*w*.46,s);if(PV("cheek",s)<1.5)addP("cheek",dt*w*.42,s);q=PV("jaw",s)/K.lim.jaw[s>0?0:1];part="jaw"+s;if(PV("jaw",s)>.9&&!K.ft["j"+s]){K.ft["j"+s]=1;for(const z of jl)E2(z[0],z[1],20,18);starFx(px(...jl[12]),50);A.ting(5)}}
   else if(r==="nose"){addP("nose",-dt*w*.55);sp("nose").t=max(-.65,sp("nose").t);part="nr"}else if(r==="chin"){addP("chin",-dt*w*.55);sp("chin").t=max(-.65,sp("chin").t)}
   else if(r==="fore"){addP("top",-dt*w*.35);sp("top").t=max(-.5,sp("top").t);o.lp=this.flat(o,h,w,dt)}else o.lp=this.flat(o,h,w,dt);
   if(rnd()<w*.9){const p=G.tip;G.fx.push({k:"dust",x:p[0],y:p[1],vx:s*(40+rnd()*120),vy:-60-rnd()*90,t:0,d:.7,r:1+rnd()*2.6})}
   if(strain(q,h.p,dt,part)){BRK.jaw(s);on=0}}
  if(!R.on&&G.yA&&o.x<.2){const a=K.ft.j1,b=K.ft["j-1"];if(a&&!b)G.yaw=-.32;else if(b&&!a)G.yaw=.32}o.x=(o.x||0)+((on?1:0)-(o.x||0))*(1-exp(-dt*14));A.drill(R.on?1:.30,o.x);F.vib=o.x*1.25;F.vt=G.t*170;pain(.38*o.x);P.tremor=o.x*1.2;if(o.x<.02)F.vib=0},
 flat(o,h,w,dt){o.ac=(o.ac||0)+dt*w;if(o.ac>.10){o.ac=0;const L=F.layer(h.p,10,{n:h.n,nc:1,eye:0});L.T[3]=-.85;L.k=400;L.dm=30;L.done=1;K.pull+=.3}}},
/* 芯：鼻の穴から。ほかの所にも、入る */
core:{cam:{r:86,yaw:.30,pit:-.14,t:[2,12,84]},guide:()=>({k:"marks",P:[px(.538,.566)],drag:[0,-74]}),
 up(o,dt){const h=G.hit,R=G.ptr;A.rub(0,200);if(!o.ph){const c=[px(.538,.566),px(.462,.566)],i=hypot(G.tip[0]-c[0][0],G.tip[1]-c[0][1])<hypot(G.tip[0]-c[1][0],G.tip[1]-c[1][1])?0:1,nr=near(c[i],TOUCH?66:50);if(!R.on&&!o.end)G.tdir=v3.nor([.10,-.80,.62]);
   if(R.new&&(nr||(h&&reg(h.uv)==="nose"))){Object.assign(o,{ph:1,s:0,y:G.tip[1],sd:i?-1:1,v0:sp("nose").t,add:K.core===0?max(.55,1-max(0,sp("nose").t)):.52,end:0});A.squish(1);ow(.9,i?-1:1);if(!K.l1.core)line1("core");buzz(20);use("core")}
   else if(R.new&&h){Object.assign(o,{ph:2,b:F.bind(...h.uv),n:h.n.slice(),a:G.tip.slice(),L:null,end:0,r:reg(h.uv)});A.squish(.9);ow(.8,sgn(h.p[0]));use("core");buzz(15)}return}
  G.lock=1;
  if(o.ph===1){let v=0;if(R.on){const d=o.y-G.tip[1];v=clamp(d*S.mpp*S.dp/34,0,dt*1.9);if(d>0)o.y-=v*34/(S.mpp*S.dp);else o.y=G.tip[1]}o.s=min(1,o.s+v);const c=NOSEP[floor(o.s*30)].slice();if(o.sd<0)c[0]=1-c[0];const b=at(...c),n=nat(...c),q=[.5+.038*o.sd,.566];G.tdir=v3.nor([.06*o.sd,-.86,.42]);G.tpos=v3.add(at(...q),v3.add(v3.mul(G.tdir,-50*o.s),[-.4*q[0],0,-3.5*o.s]));
   const w=o.v0+o.add*o.s;sp("nose").t=w;poke(b,7.2,4.8*sin(PI*min(1,o.s*.93+.07)),n,8.4);pain(.30+min(.5,v/dt*.5));A.rub(v>0?.8:0,150+220*o.s);if(v>0&&rnd()<dt*2.2)ow(.65,rnd()<.5?1:-1);mmTag(v3.add(at(.5,.607),[0,16,6]),w*18);
   if(strain(v>0||o.s>.9?w/K.lim.nose:0,at(.5,.66),dt,"nose")){K.core++;BRK.nose();o.ph=0;mmTag(null);return}
   if(o.s>=1){o.ph=0;K.core++;pain(0);mmTag(null);if(K.core===1){S.brush([.5,.67],9,3,1,.7,0,34);E2(.5,.605,17,15)}A.boing();buzz(30);P.feel("awe",.7);kick("nose",2.4);starFx(px(.5,.62),44);G.ptr.on=false;tip("芯",K.core===1?"高さは「つまむ」で変えられる。もう1本も入る":`${K.core}本 入っている`);line(K.core===1?"core":K.core===2?"core2":"core3")}
   else if(!R.on&&o.s<.12){o.ph=0;sp("nose").t=o.v0;mmTag(null)}}
  else if(o.ph===2){const p=F.bp(o.b),dx=(G.tip[0]-o.a[0])*S.mpp*S.dp,dy=-(G.tip[1]-o.a[1])*S.mpp*S.dp,d=hypot(dx,dy),vd=m4.dir(m4.inv(S.M),v3.add(v3.mul(S.camR,dx),v3.mul(S.camU,dy)));if(d>5&&!o.L){const t=v3.sub(vd,v3.mul(o.n,v3.dot(vd,o.n)));o.ax=v3.nor(t);o.L=F.layer(v3.add(p,v3.mul(o.ax,13)),6.2,{ax:o.ax,L:15,hard:1.35,n:o.n,nc:.55,eye:o.r==="eye"})}
   const k=clamp((d-5)/26);if(o.L){o.L.T[3]=10.5*k;A.rub(.6*(R.on?1:0),160+160*k);pain(.35);G.tdir=v3.nor(v3.add(v3.mul(o.ax,-1),v3.mul(o.n,.35)));G.tpos=v3.add(p,v3.add(v3.mul(o.ax,28*k),v3.mul(o.n,-3)))}else{G.tpos=p;G.tdir=v3.nor([.3,-.6,.7])}
   let a=0;for(const q of K.fill)a+=q.a*exp(-((q.uv[0]-o.b.uv[0])**2+(q.uv[1]-o.b.uv[1])**2)/.0036);if(strain((a+10.5*k)/(K.lim.fill*1.1),p,dt,"fill")){const l=o.L;o.L=null;BRK.burst(o.b,l);o.ph=0;return}
   if(!R.on||k>=1){o.ph=0;pain(0);G.ptr.on=false;if(o.L){o.L.done=1;o.L.v[3]+=40;if(k>.35){K.fill.push({uv:o.b.uv,a:10.5*k});K.bumps.push({uv:o.b.uv,h:10.5*k,k:"core",r:o.r});K.ncore=(K.ncore||0)+1;A.boing();line1("core")}o.L=null}}}}},
/* 二重：何本でも */
rod:{cam:{r:66,t:[0,34,82]},guide:()=>({k:"path",L:[lidP(-1,K.rod[1]).map(q=>px(...q)),lidP(1,K.rod[0]).map(q=>px(...q))]}),
 up(o,dt){A.scratch(0);const R=G.ptr;if(R.new||o.e==null){let b=1e9;for(const e of[0,1]){const L=lidP(e?-1:1,K.rod[e]);for(const i of[0,16,32]){const q=px(...L[i]),d=hypot(q[0]-G.tip[0],q[1]-G.tip[1]);if(d<b){b=d;o.ne=e}}}if(R.new&&b<110){if(o.e!==o.ne){o.e=o.ne;o.q=0}o.end=0;use("rod",0)}}
  if(!R.on||o.e==null){P.tremor=0;pain(0);return}const e=o.e,s=e?-1:1,L=lidP(s,min(6,K.rod[e])),i=floor(o.q);let bi=i,bd=1e9;for(let j=i;j<=min(32,i+6);j++){const p=px(...L[j]),d=hypot(p[0]-G.tip[0],p[1]-G.tip[1]);if(d<bd){bd=d;bi=j}}P.shut[e]=.42;P.tremor=.8;
  if(bd<(TOUCH?54:42)){const w=max(o.q,min(o.q+dt*36,bi));if(w>o.q){for(let k=i;k<=w;k++){const z=L[min(32,k)];if(!K.rod[e])E2(z[0],z[1]-.008,7.5,6);S.ink([z[0],z[1]],.62,[.13,.045,.028],.34,.8)}A.scratch(1);if(rnd()<dt*3)ow(.5,s)}o.q=w;const c=L[min(32,floor(o.q))],b=at(...c);poke(b,5.5,2.2,v3.mul(nat(...c),-1));G.lock=1;G.tpos=b;pain(.34);P.ps=s}
  if(o.q>=32){A.ting(K.rod[e]+3);starFx(px(...L[16]),40);const n=++K.rod[e];if(n===1)G.fx.push({k:"cl",t:0,d:.5,f:t=>{E2(.5+s*.146,.722,30*t,17*t);E2(.5+s*.155,.800,36*t,13*t)}});addP("eye",n===1?max(.5,.62-PV("eye",s)*.3):.42,s);K.lash[e]=max(K.lash[e],1.05);kick("eye",2);use("rod");o.e=null;G.ptr.on=false;const v=PV("eye",s)/K.lim.eye[e];if(v>=1)BRK.eye(e);else if(v>.72){A.creak(1);line("creak")}else line(n>2?"rod3":"rod")}}},
/* 糸：さした所を、はなした所へ引っぱる */
thread:{cam:{r:104},guide:()=>({k:"marks",P:[px(.24,.53)],drag:[-26,-78]}),
 up(o,dt){const h=G.hit,R=G.ptr;O.th=null;if(R.new&&h&&!o.on){Object.assign(o,{on:1,end:0,b:F.bind(...h.uv),n:h.n.slice(),r:reg(h.uv)});A.prick();ow(.7,sgn(h.p[0]));use("thread")}if(!o.on)return;const p=F.bp(o.b),s=S.scrH(p);O.th=[s,G.tip.slice()];G.guide=null;
  if(!R.on){o.on=0;O.th=null;const dx=(G.tip[0]-s[0])*S.mpp*S.dp,dy=-(G.tip[1]-s[1])*S.mpp*S.dp,d=hypot(dx,dy);if(d<7)return;const vd=m4.dir(m4.inv(S.M),v3.add(v3.mul(S.camR,dx),v3.mul(S.camU,dy))),k=min(.62,34/d),L=F.layer(p,19,{n:o.n,nc:1,eye:o.r==="eye"}),T=v3.mul(vd,k);L.T=[T[0],T[1],T[2],0];L.k=70;L.dm=9;const m=d*k,uv=o.b.uv,hb=G.hit&&G.hit.uv;A.zip();for(let i=0;i<4;i++)wait(.08+i*.09,()=>A.scratch(.8));wait(.45,()=>A.scratch(0));if(hb)for(let i=-1;i<=1;i++){const c=[hb[0]+i*.010,hb[1]];for(const a of[.8,-.8])S.ink(c,1.7,[.02,.022,.05],.8,.5,{ry:.30,an:a})}if(o.r==="eye"&&PV("eye",sgn(p[0]))<1)addP("eye",.22,sgn(p[0]));ow(.8,sgn(p[0]));line1("thread");
   if(m>K.lim.skin*.78){const b=o.b;L.done=0;O.ck=0;for(let i=0;i<4;i++)wait(.2+i*.12,()=>{A.creak(.8);word("ピキ",s[0]+(rnd()-.5)*80,s[1]-40,22)});wait(.85,()=>{L.T=[-T[0]*.25,-T[1]*.25-9,0,0];L.k=140;L.dm=6;BRK.snap(F.bp(b),null);L.done=1})}else{L.done=1;K.pull+=m;K.bumps.push({uv,h:m,k:"thread"})}}}},
/* レーザー：なぞった所だけ、つるつる。同じ所は、こげる */
laser:{cam:{r:104},guide:()=>K.skin>.05?null:{k:"sweep",P:[px(.5,.60)],w:.2},
 up(o,dt){const h=G.hit,R=G.ptr;A.hiss(0);if(!K.skp){K.skp=[];for(let v=.24;v<.95;v+=.062)for(let u=.17;u<.84;u+=.066){const e=min(hypot((u-.354)/.085,(v-.715)/.035),hypot((u-.646)/.085,(v-.715)/.035));if(e<1||hypot((u-.5)/.10,(v-.435)/.07)<1)continue;if(v<.33&&abs(u-.5)>.22)continue;if(v>.84&&abs(u-.5)>.27)continue;K.skp.push({b:bnd(u,v),d:0})}}const H=K.heat;for(let i=0;i<1024;i++)if(H[i]>0)H[i]=max(0,H[i]-dt*.05);
  if(!R.on||!h)return;if(R.new)use("laser");o.end=0;S.brush(h.uv,18,0,1,.42,.10);S.ink(h.uv,15,null,.55,.7,{erase:1});shutNear(h.p);A.hiss(1);o.z=(o.z||0)-R.sp*dt*S.mpp*S.dp-dt*22;const s=G.tip;if(o.z<0){o.z=17+rnd()*9;A.zap();G.fx.push({k:"zap",x:s[0],y:s[1],t:0,d:.10,r:52/(S.mpp*S.dp)*.55});if(rnd()<.6)ow(.36+rnd()*.3,sgn(h.p[0]));buzz(8);G.fx.push({k:"smk",x:s[0],y:s[1],vx:(rnd()-.5)*20,vy:-46,t:0,d:1.1,r:9+rnd()*9})}line1("laser");
  let n=0;for(const q of K.skp){if(!q.d&&mm3(F.bp(q.b),h.p)<22)q.d=1;n+=q.d}K.skin=n/K.skp.length;
  const i=clamp(floor(h.uv[0]*32),0,31)+32*clamp(floor(h.uv[1]*32),0,31);H[i]+=dt;let q=H[i];for(const j of[-1,1,-32,32])q+=(H[i+j]||0)*.45;if(q>1.25&&strain(q/2.1,h.p,dt,"skin")){for(const j of[0,-1,1,-32,32])H[i+j]=0;BRK.skin(h.uv.slice())}}},
/* 歯：白・金・ぬく・ダイヤ */
teeth:{cam:{r:45,t:[0,-32,100]},start(){setMesh(OP.teeth===2?"plier":"lamp");P.hold.teeth=1},stop(){P.hold.teeth=0},guide:()=>{const y=(F.C[5533*3+1]+F.C[5517*3+1])/2,a=S.scrH([-16,y+4,108]),b=S.scrH([16,y+4,108]);return OP.teeth===2?{k:"marks",P:[S.scrH([4,y+4,108])],drag:[0,60],r:13}:{k:"marks",P:[a],drag:[b[0]-a[0],0],r:13}},
 up(o,dt){const R=G.ptr,i=R.on||o.i!=null?toothAt():-1;P.hold.teeth=1;if(OP.teeth===2){if(R.new&&i>=0&&K.te[i]!==3){o.i=i;o.y=G.tip.slice();o.end=0;use("teeth");A.squish(.6);ow(.6)}
    if(o.i!=null){G.lock=1;const p=toothP(o.i),d=hypot(G.tip[0]-o.y[0],G.tip[1]-o.y[1])*S.mpp*S.dp,t=clamp(d/13);pain(.3+.6*t);G.tpos=v3.add(p,[0,(o.i<16?-1:1)*t*2.5,4+3*t]);G.tdir=v3.nor([.25,o.i<16?-.72:.55,.75]);A.rub(t,120+240*t);if(t>.35&&rnd()<dt*7)A.creak(t);if(t>=1){const j=o.i;o.i=null;BRK.tooth(j,p);ow(1,sgn(p[0]));P.feel("scream",.8);pain(0);G.shake=1;buzz(30);G.ptr.on=false;let n=0;for(let q=0;q<32;q++)n+=K.te[q]===3;K.noth=n;if(n===1||n%4===0)wait(.6,()=>line("tooth"));if(n>=6){sp("nfl");const L=F.layer(at(.5,.436),17,{n:nat(.5,.436),nc:1});L.T=[0,0,-1.6,0];L.done=1;K.mum=1}}else if(!R.on){o.i=null;pain(0);A.rub(0,100)}}return}
   if(!R.on)return;if(R.new){use("teeth");o.end=0;o.seen={}}if(i<0||K.te[i]===3)return;P.feel("dis",.22);if(!o.seen)o.seen={};if(o.seen[i])return;o.seen[i]=1;const k=OP.teeth===0?(K.te[i]===1||K.te[i]===4?4:1):OP.teeth===1?2:5;if(K.te[i]===k&&k!==4)return;K.te[i]=k;K.ta[i]=0;F.tt[i]=1;const s=S.scrH(toothP(i));starFx(s,24);A.ting((o.n=(o.n||0)+1));if(o.n%4===0)ow(.4);if(k===4&&!K.glow){K.glow=1;wait(.4,()=>say("まぶひい。",{mum:1}))}else if(o.n>3)line1("teeth")}},
/* カラコン */
lens:{cam:{r:66,t:[0,32,82]},guide:()=>({k:"marks",P:[px(.354,.722),px(.646,.722)]}),
 up(o,dt){const R=G.ptr;let e=-1,b=70;for(const i of[0,1]){const s=S.scrH(F.ER[i]),d=hypot(s[0]-G.tip[0],s[1]-G.tip[1]);if(d<b){b=d;e=i}}if(R.on)P.shut=[0,0];if(e>=0&&R.new){const l=LENS[OP.lens],s=e?-1:1;S.u.eye=S.u.eye||[{lens:0},{lens:0}];S.u.eye[e]={lens:0,a:.92,...l[1]};K.lens[e]=l[0];K.cat=(K.lens[0]==="ねこ"?1:0)+(K.lens[1]==="ねこ"?1:0);use("lens");A.squish(.5);starFx(S.scrH(F.ER[e]),40);ow(.45,s);P.blA=1;P.tearQ+=.25;o.pl=.18;o.pe=e;wait(.5,()=>line1("lens"))}if(o.pl>0){o.pl-=dt;const c=F.ER[o.pe];G.tpos=[c[0],c[1],c[2]+17];G.tdir=v3.nor([.4,-.3,.9])}}},
/* まつげ */
lash:{cam:{r:66,t:[0,38,82]},guide:()=>({k:"marks",P:[px(.354,.742),px(.646,.742)],drag:[0,-70]}),
 up(o,dt){const R=G.ptr;if(R.new){let b=95;o.e=null;for(const i of[0,1]){const s=px(i?.354:.646,.742),d=hypot(s[0]-G.tip[0],s[1]-G.tip[1]);if(d<b){b=d;o.e=i}}if(o.e!=null){o.y=G.tip[1];o.v=K.lash[o.e];use("lash");A.squish(.5)}}if(o.e==null)return;const e=o.e,s=e?-1:1,v=clamp(o.v+(o.y-G.tip[1])/34,0,5);G.lock=1;K.lash[e]=v;const p=at(.5+s*.146,.742);G.tpos=v3.add(p,[0,1+v*3,8]);G.tdir=v3.nor([.25,-.5,.9]);mmTag(v3.add(p,[0,16+v*4,4]),v*8);if(v>3.1){P.lidMin[e]=clamp((v-3.1)*.42,0,.62);line1("lash")}else P.lidMin[e]=0;if(!R.on){o.e=null;mmTag(null);A.boing()}}},
/* ペン */
pen:{cam:{r:96},guide:()=>null,
 up(o,dt){const h=G.hit,R=G.ptr;A.scratch(0);if(!R.on||!h){o.l=null;return}const c=INKS[OP.pen][1]||skinCol(),w=[1.0,2.3,5.6][OP.penw]*(OP.pen===8?1.7:1);if(R.new){use("pen");o.end=0;o.l=null}const uv=h.uv.slice();if(o.l&&hypot(uv[0]-o.l[0],uv[1]-o.l[1])<.12){S.inkLine(o.l,uv,w,c,OP.pen===8?.6:.93,OP.pen===8?.8:.35);const d=hypot(uv[0]-o.l[0],uv[1]-o.l[1])*288;K.ink+=d*w;if(uv[1]>.80)K.foreInk+=d/40;if(OP.pen<8&&uv[1]<.62&&uv[1]>.42&&abs(uv[0]-.5)>.10)K.wh=(K.wh||0)+d;if(K.wh>90&&!K.whk){K.whk=1;K.cat++}}else S.ink(uv,w,c,.93,.35);o.l=uv;A.scratch(clamp(R.sp/500));shutNear(h.p,.8);poke(h.p,5,1,v3.mul(h.n,-1));if(K.sp.tr==="ticklish"&&rnd()<dt*2)tickle();line1("pen")}},
/* 刺青 */
tattoo:{cam:{r:96},guide:()=>null,
 up(o,dt){const h=G.hit,R=G.ptr;A.buzzer(0);if(R.new&&h&&!o.on){Object.assign(o,{on:1,end:0,uv:h.uv.slice(),b:F.bind(...h.uv),t:0});use("tattoo")}if(!o.on)return;const p=F.bp(o.b),k=STMP[OP.tattoo];o.t+=dt;G.lock=1;G.tpos=v3.add(p,[sin(G.t*60)*1.5,cos(G.t*47)*1.5,0]);A.buzzer(1);pain(.45);poke(p,6,1.2*sin(G.t*90),v3.nor([0,0,1]));if(rnd()<dt*4)ow(.5,sgn(p[0]));const mole=k==="ほくろ",sz=mole?3+min(1.4,o.t)*7:18+min(1.5,o.t)*26;const q=S.scrH(p);G.fx=G.fx.filter(f=>f.k!=="szr");G.fx.push({k:"star",x:q[0]+(rnd()-.5)*sz,y:q[1]+(rnd()-.5)*sz,t:0,d:.2,r:6});mmTag(v3.add(p,[0,18,0]),sz);
  if(!R.on||o.t>1.5){o.on=0;G.ptr.on=false;pain(0);A.buzzer(0);mmTag(null);const nm=k==="名前",key=nm?k+OP.txt:k;STX[key]=STX[key]||stampTex(k,OP.txt);const t=STX[key],w=t.a>=1?sz*(nm?1+.22*(OP.txt.length-1):1.1):sz,H=w/t.a;S.stamp(t.t,o.uv,w,H,0,mole?.97:.93);red(o.uv,sz*.6,.55);A.ok();starFx(q,34);K.stp=K.stp||{};K.stp[k]=(K.stp[k]||0)+1;if(mole)K.moles++;else{K.ink+=sz*8;if(o.uv[1]>.78)K.foreInk+=1;if(nm)K.names=(K.names||0)+1}line1("tattoo")}}},
/* 毛抜き */
tweez:{cam:{r:74,t:[0,12,84]},guide:()=>{const h=K.hairs.filter(q=>q.st<2);if(!h.length)return null;const q=h[0],d=OPS.tweez.hd(q),P0=h.map(z=>S.scrH(v3.add(F.bp(z.b),v3.mul(OPS.tweez.hd(z),z.L*.6))));return{k:"marks",P:P0,drag:q.kd==="nose"?[q.sd*20,62]:[q.sd*26,-60],r:12}},
 hd(h){const n=F.bn(h.b);return h.kd==="nose"?v3.nor([h.sd*.25,-1.0,.75]):h.kd==="mole"?v3.nor([n[0]*.8+h.sd*.35,.75,n[2]*.7+.2]):v3.nor([n[0]+h.sd*.32,.95,.55])},
 // いちばん近い毛（根もとから先まで、どこをつまんでもいい）
 near(){let b=TOUCH?44:26,h=null;const T_=G.tip,C=TOUCH?[T_,[G.ptr.x,G.ptr.y]]:[T_];for(const q of K.hairs){if(q.st)continue;const p=F.bp(q.b),a=S.scrH(p),e=S.scrH(v3.add(p,v3.mul(this.hd(q),q.L))),x=e[0]-a[0],y=e[1]-a[1],l=x*x+y*y||1;for(const c of C){const t=clamp(((c[0]-a[0])*x+(c[1]-a[1])*y)/l),d=hypot(a[0]+x*t-c[0],a[1]+y*t-c[1]);if(d<b){b=d;h=q}}}return h},
 // 絵にかいてある毛（まゆ・ひげ・うぶ毛）も、つまめる
 pinch(o,uv){const a=abs(uv[0]-.5);o.br=uv.slice();o.bz=a<.30&&uv[1]>.752&&uv[1]<.848;o.ax=G.tip.slice();const i=clamp(floor(uv[0]*36),0,35)+36*clamp(floor(uv[1]*36),0,35);K.tw=K.tw||new Uint8Array(1296);o.ci=i},
 up(o,dt){const R=G.ptr;A.rub(0,200);if(R.new&&!o.h){o.h=this.near();if(o.h){o.h.st=1;o.ax=G.tip.slice();A.squish(.5);use("tweez")}else if(G.hit){this.pinch(o,G.hit.uv);use("tweez");A.squish(.4)}}
  const h=o.h;if(h){G.lock=1;const d0=this.hd(h),dx=G.tip[0]-o.ax[0],dy=G.tip[1]-o.ax[1],v=v3.add(v3.mul(S.camR,dx*S.mpp*S.dp),v3.mul(S.camU,-dy*S.mpp*S.dp)),l=v3.len(v),t=clamp(l/15);h.el=t;const vd=l>.5?v3.nor(m4.dir(m4.inv(S.M),v)):d0;h.dir=v3.nor(v3.add(v3.mul(d0,1-t),v3.add(v3.mul(vd,t),[0,0,.45*t])));h.pd=h.dir;h.ep=t*5.6;h.ev=0;pain(.18+.62*t);P.ps=h.sd;A.rub(t,170+330*t);G.tpos=v3.add(F.bp(h.b),v3.mul(h.dir,h.L*(1+.22*t)*.82));P.shut[h.sd>0?0:1]=t*.8;
   if(t>=1){h.st=2;o.h=null;A.pop(1);pain(0);ow(h.kd==="nose"?1:.86,h.sd);S.brush(h.uv,2.3,2,.95,.7);if(h.kd==="brow")E2(h.uv[0],h.uv[1],8.5,7);spark(G.tip,5,"#fff",.7);buzz(18);K.hairN++;G.held={m:h.m,L:h.L,t:0};G.ptr.on=false;if(h.kd==="nose"&&!K.snz){K.snz=1;sneeze(.25)}else if(K.hairN===1)line1("tweez")}else if(!R.on){h.st=0;o.h=null;pain(0)}return}
  if(o.br){G.lock=1;const d=hypot(G.tip[0]-o.ax[0],G.tip[1]-o.ax[1]),b=F.bind(...o.br),p=F.bp(b),t=clamp(d/34);G.tpos=v3.add(p,v3.mul(F.bn(b),1+5*t));pain(.2+.5*t);poke(p,7,4*t,F.bn(b));if(t>=1){A.pop(.7);A.rip&&A.rip();ow(.7,sgn(p[0]));const nw=!K.tw[o.ci];if(!o.bz){E2(o.br[0],o.br[1],12,11);if(nw)K.hairN+=.34;K.tw[o.ci]=1;if(nw)for(let j=0;j<6;j++)G.fx.push({k:"sp",x:G.tip[0]+(rnd()-.5)*20,y:G.tip[1],vx:(rnd()-.5)*90,vy:-60*rnd(),t:0,d:.9,c:"#1c1512",r:1.1});else if(G.t-(K.tu||-9)>1.1){K.tu=G.t;word("つるっ",G.tip[0],G.tip[1]-44,24)}buzz(10);line1("tweez");if(R.on&&G.hit)this.pinch(o,G.hit.uv);else{o.br=null;pain(0)}return}
   S.bald(o.br,10.5,9.5);S.brush(o.br,6,2,.42,.8);K.tw[o.ci]=1;const i=clamp(floor((abs(o.br[0]-.5))/.021),0,11)+(o.br[0]>.5?12:0);for(const j of[-1,0,1]){const z=i+j;if(z>=0&&z<24&&floor(z/12)===floor(i/12))K.browP[z]=1}let n=0;for(const z of K.browP)n+=z;K.brow=n/22;for(let j=0;j<9;j++)G.fx.push({k:"sp",x:G.tip[0]+(rnd()-.5)*20,y:G.tip[1],vx:(rnd()-.5)*90,vy:-60*rnd(),t:0,d:.9,c:"#1c1512",r:1.2});buzz(14);line1("tweez");if(R.on&&G.hit)this.pinch(o,G.hit.uv);else{o.br=null;pain(0)}}else if(!R.on){o.br=null;pain(0)}}}},
/* 木づち */
hammer:{cam:{r:104},guide:()=>null,
 up(o,dt){const h=G.hit,R=G.ptr;o.sw=max(0,(o.sw||0)-dt);if(h){const f=o.sw>0?(o.sw>.10?(.22-o.sw)/.12:1):0;const bk=o.sw>.10?26*(1-f):o.sw>0?0:(R.on?2:20);G.tpos=v3.add(h.p,v3.mul(h.n,bk));G.tz=wd(h.n);G.tdir=v3.nor(v3.add([.62,-.62,0],v3.mul(h.n,.25)))}
  if(R.new&&h&&!(o.sw>0)){o.sw=.22;const b=F.bind(...h.uv),r=reg(h.uv),sd=sgn(h.p[0]);use("hammer");wait(.115,()=>{const p=F.bp(b),n=F.bn(b),s=S.scrH(p);K.ham++;A.tok();G.shake=1.5;starFx(s,54);word(pick1(["コン","カン","ゴン","ペコ"]),s[0],s[1]-50,34);buzz(26);const L=F.layer(p,12,{n,nc:1,eye:0});L.T[3]=0;L.v[3]=-190;L.dm=8;L.done=1;P.vx+=n[1]*2-.6;P.vy-=n[0]*5;P.vz+=(rnd()-.5)*2;if(K.sleep){K.sleep=0;P.sleep=0;K.numb=.4;wait(.4,()=>line("wake"))}ow(.95,sd);red(b.uv,9,.8);
    if(r==="nose"){if(K.bent&&sgn(sp("nb0").t)===sd&&abs(h.uv[0]-.5)>.008){sp("nb0").t*=.35;sp("nb1").t*=.4;A.crack(.7);if(abs(sp("nb0").t)<.16){sp("nb0").t=0;sp("nb1").t=0;K.bent=0;A.ok();line("fix")}}else{K.hn=(K.hn||0)+.34+.25*rnd();const q=K.hn/(K.lim.nose*.55);if(q>=1){K.hn=0;BRK.nose(-sd)}else{A.creak(q);line1("hammer")}}}
    else if(r==="lipU"||r==="lipL"){let j=-1,bd=99;for(let i=2;i<30;i++)if(K.te[i]!==3&&abs(F.m.tx[i])<14&&abs(F.m.tx[i]-p[0])<bd&&(i<16)===(r==="lipU")){bd=abs(F.m.tx[i]-p[0]);j=i}if(j>=0&&rnd()<.6){BRK.tooth(j,[F.m.tx[j],p[1],p[2]+6]);K.noth=(K.noth||0)+1;line("tooth")}else{addP("mouth",.16);kick("mouth",3)}}
    else if(r!=="eye"&&r!=="ear"){wait(.55,()=>{const q=F.bp(b),l=F.layer(q,r==="fore"?9.5:11,{n:F.bn(b),nc:.5});l.T[3]=r==="fore"?9+4*rnd():5.5;l.k=120;l.dm=6;l.done=1;red(b.uv,11,1);A.pop(.6);K.bumps.push({uv:b.uv,h:l.T[3],k:"lump",r});K.lump=(K.lump||0)+1});line1("hammer")}else line1("hammer")})}}},
/* 麻酔 */
numb:{cam:{r:104},guide:()=>K.numb>.5?null:{k:"marks",P:[px(.5,.60)]},
 up(o,dt){const h=G.hit,R=G.ptr;A.gulp(0);if(R.new&&h&&!o.on){Object.assign(o,{on:1,end:0,b:F.bind(...h.uv),n:h.n.slice(),in:0});A.prick();ow(1,sgn(h.p[0]));red(h.uv,1.7);use("numb");buzz(20);line1("numb")}if(!o.on)return;const p=F.bp(o.b);G.lock=1;o.in=min(1,o.in+dt*7);G.tdir=v3.nor([.45,.18,.95]);G.tpos=v3.add(p,v3.mul(G.tdir,-8*o.in));poke(p,8,2.6*o.in,o.n);A.gulp(1,105+30*K.numb);pain(.4);K.numb+=dt*(K.sp.tr==="nonumb"?.12:.75);G.liq=1-(K.numb%1);P.numb=clamp(K.numb,0,1);if(K.numb>1&&!K.nm1){K.nm1=1;wait(.6,()=>line("numbed"))}if(K.numb>2.6&&!K.sleep){sleep()}if(!R.on||K.sleep&&o.on&&!R.on){o.on=0;pain(0);A.squish(.8);G.liq=1}}},
/* とかす注射：もとにもどす */
undo:{cam:{r:104},guide:()=>null,
 up(o,dt){const h=G.hit,R=G.ptr;A.gulp(0);if(R.new&&h&&!o.on){Object.assign(o,{on:1,end:0,b:F.bind(...h.uv),n:h.n.slice(),r:reg(h.uv),in:0});A.prick();ow(.7,sgn(h.p[0]));use("undo")}if(!o.on)return;const p=F.bp(o.b),sd=sgn(p[0]),r=o.r;G.lock=1;o.in=min(1,o.in+dt*7);G.tdir=v3.nor([.45,.18,.95]);G.tpos=v3.add(p,v3.mul(G.tdir,-6*o.in));A.gulp(1,240-60*o.in);pain(.3);o.ac=(o.ac||0)+dt;if(o.ac>.05){F.relax(p,24,1-exp(-o.ac*2.2));o.ac=0}
  const z=(k,s=0)=>{const v=PV(k,s);setP(k,abs(v)<.02?0:v*exp(-dt*1.7),s)};if(r==="nose"){z("nose");sp("nose_").t*=.95;if(sp("nose").t<.1)K.core=0}else if(r==="eye"){z("eye",sd);P.lidMax[sd>0?0:1]=min(1,P.lidMax[sd>0?0:1]+dt);P.lidMin[sd>0?0:1]=max(0,P.lidMin[sd>0?0:1]-dt*.5);if(PV("eye",sd)<.1)K.rod[sd>0?0:1]=0}else if(r==="lipU"||r==="lipL"){z("mouth");sp("mouth_").t*=1-dt*2;K.mum=K.jd?1:0}else if(r==="chin")z("chin");else if(r==="fore"||r==="brow"){z("top");P.lidMin=P.lidMin.map(x=>max(0,x-dt*.4))}else{z("jaw",sd);z("cheek",sd)}
  K.fill=K.fill.filter(q=>{const e=hypot(q.uv[0]-o.b.uv[0],q.uv[1]-o.b.uv[1]);if(e<.09)q.a*=exp(-dt*2);return abs(q.a)>.4});K.bumps=K.bumps.filter(q=>{const e=hypot(q.uv[0]-o.b.uv[0],q.uv[1]-o.b.uv[1]);if(e<.09)q.h*=exp(-dt*2);return abs(q.h)>2});line1("undo");if(!R.on){o.on=0;pain(0);A.squish(.6)}}},
/* 綿 */
cotton:{cam:{r:104},guide:()=>null,
 up(o,dt){const h=G.hit,R=G.ptr;A.wipe(0);if(R.on&&h){if(R.new)use("cotton");S.brush(h.uv,12,1,.75,.6);S.ink(h.uv,12,null,clamp(R.sp/900)*.5,.7,{erase:1});poke(h.p,13,2.0,v3.mul(h.n,-1));shutNear(h.p);P.feel("dis",.38);P.sweat=max(0,P.sweat-dt*.6);S.u.tear*=1-dt;A.wipe(clamp(R.sp/900));if(K.sp.tr==="ticklish"&&rnd()<dt*1.6)tickle();line1("cotton")}}}
};
const STX={};
/* ---- 体のかってな動き ---- */
function tickle(){if(K.sleep||G.t-(K.tick||-9)<2.4)return;K.tick=G.t;line("laugh",{d:900});P.feel("joy",1);P.vx+=2;P.vy+=(rnd()<.5?-1:1)*5;P.vz+=(rnd()-.5)*4;A.laugh(K.sp.f0,K.sp.k);slipHand()}
// くしゃみ：その時、道具が顔にあると…
function sneeze(d=1.5){if(K.sleep||K.snzN)return;K.snzN=1;if(d>1)say("は……は……",{d:d*900,mute:1});P.feel("awe",.8);wait(max(0,d-.42),()=>A.sneeze(K.sp.f0));wait(d-.1,()=>{P.shut=[.9,.9]});wait(d,()=>{K.snzN=0;P.feel("scream",1);P.vx+=3.4;say("ふぁっくしょい！",{ouch:1,mute:1,d:900});buzz(40);G.shake=1.6;slipHand(1)});wait(d+.5,()=>{P.shut=[0,0]})}
/* 手がすべる：使っている道具で、起きる事がちがう */
function slipHand(big){const R=G.ptr;if(G.mode!=="op"||!R.on)return;const id=G.id,o=O;if(id==="grip"&&o.on){if(o.r==="nose")BRK.nose(rnd()<.5?-1:1);else{const l=o.L;o.L=null;BRK.snap(F.bp(o.b),l)}o.on=0;mmTag(null)}else if(id==="core"&&o.ph===1){BRK.nose();o.ph=0;K.core++;mmTag(null)}else if(id==="pen"&&o.l){const a=rnd()*6.3,u=o.l,b=[clamp(u[0]+cos(a)*.22,.1,.9),clamp(u[1]+sin(a)*.18,.2,.95)];S.inkLine(u,b,[1,2.3,5.6][OP.penw],INKS[OP.pen][1]||skinCol(),.93,.35);K.ink+=120;o.l=null;word("あっ",G.tip[0],G.tip[1]-50,40,"#fff",.9,{big:1});R.on=false}else if(id==="inj"&&o.on&&o.L){o.L.T[3]+=9;R.on=false;word("ブシュ",G.tip[0],G.tip[1]-50,40,"#fff",.9,{big:1})}else if(id==="rasp"&&G.hit){addP("jaw",.45,sgn(G.hit.p[0]));word("ゴリッ",G.tip[0],G.tip[1]-50,40,"#fff",.9,{big:1});R.on=false}}
function sleep(){K.sleep=1;P.sleep=1;P.hold={...(P.hold.teeth?{teeth:1}:{})};wait(.5,()=>{const a=LNG.sleep;say(a[0],{mute:1,d:1800})})}
/* 場所の特ちょうを、進み具合にあわせて消す */
function feat(){const v=K.ft,m=clamp(max(PV("mouth",1),PV("mouth",-1))),t=clamp(sp("top").t),c=clamp(sp("chin").t);if(m>(v.m||0)+.05){v.m=m;S.brush([.5,.436],30*clamp(m*1.15),3,1,.35,0,24*clamp(m*1.15))}if(t>(v.t||0)+.05){v.t=t;S.brush([.5,.875],96*t,3,1,.4,0,34*t)}if(c>(v.c||0)+.05){v.c=c;E2(.5,.31,40*c,26*c)}P.botox=max(P.botox,t)}
