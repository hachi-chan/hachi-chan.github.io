"use strict";
/* 手術の順番：番号の丸で「つぎは、ここ」を出す。ちがう順番でも、とばしても、いつ終わってもいい。
   K.pl = [{id:道具, t:する事, P:しるしの場所（展開図）, ok:終わりか, n:のこり, pre:道具の設定, w:おねがい, dn:済み, sk:とばした}] */
const eyeP=()=>[[.354,.752],[.646,.752]],tcnt=(...a)=>{let n=0;for(const t of K.te)if(a.includes(t))n++;return n};
const hairX=()=>K.hairs.filter(h=>h.st<2).map(z=>S.scrH(v3.add(F.bp(z.b),v3.mul(OPS.tweez.hd(z),z.L*.6))));
const ZU={
 tweez:{t:"毛をぬく",X:()=>hairX(),P:()=>[],ok:()=>K.hairs.every(h=>h.st===2),n:()=>`あと${K.hairs.filter(h=>h.st<2).length}本`},
 numb:{t:"麻酔をさす",P:()=>[[.40,.60]],ok:()=>K.numb>=.9||!!K.sleep,n:()=>`${min(100,round(K.numb*100))}%`},
 core:{t:"鼻に芯を入れる",P:()=>[[.538,.566]],ok:()=>K.core>=1},
 rod:{t:"二重の線をかく",P:()=>eyeP().filter((p,i)=>!K.rod[i?0:1]),ok:()=>K.rod[0]>0&&K.rod[1]>0,n:()=>`あと${(K.rod[0]?0:1)+(K.rod[1]?0:1)}つ`},
 inj:{t:"くちびるを、ふくらます",P:()=>[[.5,.402]],ok:()=>max(PV("mouth",1),PV("mouth",-1))>=.5,n:()=>`${clamp(round(max(PV("mouth",1),PV("mouth",-1))/.5*100),0,100)}%`},
 rasp:{t:"えらを、けずる",P:()=>[K.ft.j1?0:[.5+.335,.385],K.ft["j-1"]?0:[.5-.335,.385]].filter(Boolean),ok:()=>!!(K.ft.j1&&K.ft["j-1"]),n:()=>`あと${(K.ft.j1?0:1)+(K.ft["j-1"]?0:1)}つ`},
 laser:{t:"はだを、つるつるに",P:()=>[[.5,.875],[.31,.57],[.69,.57]],ok:()=>K.skin>=.55,n:()=>`${clamp(round(K.skin/.55*100),0,100)}%`},
 teeth:{t:"歯を、きれいに",P:()=>[[.5,.440]],ok:()=>tcnt(1,2,4,5)>=6,n:()=>`あと${max(0,6-tcnt(1,2,4,5))}本`},
 lens:{t:"カラコンを入れる",P:()=>[[.354,.722],[.646,.722]].filter((p,i)=>!K.lens[i?0:1]),ok:()=>!!(K.lens[0]&&K.lens[1])},
 lash:{t:"まつげを、のばす",P:()=>eyeP().filter((p,i)=>K.lash[i?0:1]<1.5),ok:()=>min(...K.lash)>=1.5}
};
const ZN=["tweez","numb","core","rod","inj","rasp","laser","teeth","lens","lash"];
/* おねがいごとの、道具と場所。at=この道具の後に入れる（同じ道具があれば、入れかえる） */
const lowE=()=>{const a=PV("eye",1),b=PV("eye",-1);return a<=b?[[.646,.752]]:[[.354,.752]]},opt_=(k,v)=>()=>{OP[k]=v};
const WZ={
 nose:[{id:"core"}],nose2:[{id:"core",ok:ZU.core.ok},{id:"grip",at:"core",P:()=>[[.5,.607]],drag:[24,-76]}],sora:[{id:"core",ok:ZU.core.ok},{id:"grip",at:"core",P:()=>[[.5,.607]],drag:[24,-76]}],
 eye:[{id:"rod",P:lowE}],eye1:[{id:"rod",P:()=>[[.354,.752]]}],lip:[{id:"inj"}],jaw:[{id:"rasp"}],
 chin:[{id:"grip",at:"rasp",P:()=>[[.5,.305]],drag:[0,80]}],moon:[{id:"grip",at:"rasp",P:()=>[[.5,.305]],drag:[0,80]}],
 fore:[{id:"inj",add:1,at:"inj",P:()=>[[.5,.885]]}],skin:[{id:"laser"}],white:[{id:"teeth",pre:opt_("teeth",0)}],gold:[{id:"teeth",pre:opt_("teeth",1)}],tooth:[{id:"teeth",add:1,at:"numb",pre:opt_("teeth",2),P:()=>[[.53,.445]]}],haha:[{id:"teeth",pre:opt_("teeth",2)}],dia:[{id:"teeth",pre:opt_("teeth",3)}],
 hair:[{id:"tweez"}],horn:[{id:"inj",add:1,at:"inj",P:()=>[[.42,.885],[.58,.885]]}],uni:[{id:"inj",add:1,at:"inj",P:()=>[[.5,.885]]}],
 name:[{id:"tattoo",at:"laser",pre:opt_("tattoo",1),P:()=>[[.5,.875]]}],code:[{id:"tattoo",at:"laser",pre:opt_("tattoo",11),P:()=>[[.5,.875]]}],pass:[{id:"tattoo",at:"laser",pre:opt_("tattoo",10),P:()=>[[.5,.875]]}],oshi:[{id:"tattoo",at:"laser",pre:opt_("tattoo",1),P:()=>[[.30,.55]]}],mole:[{id:"tattoo",at:"laser",pre:opt_("tattoo",0),P:()=>[[.33,.53],[.66,.58],[.60,.35]]}],
 blue:[{id:"lens",pre:opt_("lens",1)}],love:[{id:"lens",pre:opt_("lens",7)}],cat:[{id:"lens",pre:opt_("lens",6),ok:()=>K.lens[0]==="ねこ"&&K.lens[1]==="ねこ"},{id:"pen",at:"lens",pre:opt_("pen",0),P:()=>[[.36,.52],[.64,.52]],drag:[70,0]}],
 lash:[{id:"lash"}],fix:[{id:"grip",at:"numb",P:()=>[[.5,.607]],drag:()=>[(sp("nb0").t>0?-1:1)*76,0]}],ear:[{id:"grip",at:"rasp",P:()=>[[.94,.60],[.06,.60]],drag:[70,-30]}],cheek:[{id:"inj",add:1,at:"inj",P:()=>[[.28,.50],[.72,.50]]}],
 brow:[{id:"tweez",add:1,at:"tweez",P:()=>[...[.30,.38,.45,.55,.62,.70].filter((u,i)=>!K.browP[clamp(floor(abs(u-.5)/.021),0,11)+(u>.5?12:0)]).map(u=>[u,.800])]}],
 flat:[{id:"rasp",add:1,at:"numb",P:()=>[[.5,.650]],no:"core"}],zero:[{id:"rasp",add:1,at:"rasp",P:()=>[[.5,.305]]}],thin:[{id:"suck",at:"inj",P:()=>[[.27,.53],[.73,.53]]}],
 half:[{id:"rod",P:()=>[[.354,.752]],ok:()=>K.rod[0]+K.rod[1]>=1},{id:"rasp",P:()=>[[.5-.335,.385]],ok:()=>!!(K.ft.j1||K.ft["j-1"])}],lift:[{id:"thread",at:"rasp",P:()=>[[.24,.53],[.76,.53]],drag:[-26,-78]}],
 imo:[{id:"hammer",at:"numb",P:()=>[[.36,.875],[.64,.875],[.28,.55],[.72,.55],[.24,.42],[.76,.42]]}],zzz:[{id:"numb"}]};
function planMake(){const w0=K.sp.wish;K.pl=w0==="none"?[]:w0==="cheap"?[{id:"tweez",...ZU.tweez,ok:()=>K.used>0}]:ZN.filter(k=>k!=="tweez"||K.hairs.length||w0==="brow").map(k=>({id:k,...ZU[k]}));if(w0!=="none"&&w0!=="cheap")for(const w of K.wish)planWish(w);planUI()}
function planWish(w){const L=WZ[w.id];if(!L||!K.pl)return;let last=-1;for(const z of L){const i=K.pl.findIndex(q=>q.id===z.id&&!q.w&&!q.dn),q={...(z.add||i<0?{}:K.pl[i]),...z,t:w.s,w:w.id,ok:z.ok||(()=>!!w.done),n:null,sk:0,dn:0};if(!q.P)q.P=ZU[z.id]?ZU[z.id].P:()=>[];if(z.no)K.pl=K.pl.filter(x=>x.id!==z.no||x.dn);
   if(!z.add&&i>=0){K.pl[i]=q;last=i}else{let j=z.at?K.pl.findIndex(x=>x.id===z.at):-1;const c=K.pl.findIndex(x=>!x.dn&&!x.sk);j=max(j,last,c<0?K.pl.length-1:c-1);K.pl.splice(j+1,0,q);last=j+1}}}
const planCur=()=>K&&K.pl?K.pl.findIndex(q=>!q.dn&&!q.sk):-1,planOf=id=>{const c=planCur();if(c<0||!id)return-1;if(K.pl[c].id===id)return c;return K.pl.findIndex(q=>q.id===id&&!q.dn&&!q.sk)};
const MARU="①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮⑯⑰⑱⑲⑳";
function planTick(){if(!K.pl)return;let ch=0;const c0=planCur();for(let i=0;i<K.pl.length;i++){const q=K.pl[i];if(q.dn)continue;let ok=false;try{ok=!!q.ok()}catch(e){}if(ok&&!(G.ptr.on&&G.id===q.id&&q.id!=="tweez")){q.dn=1;ch=1;if(i===c0||q.w){const L=marks(q).filter(m=>m.v),s=L.length?[L[0].x,L[0].y]:G.tip;A.stampS();A.ting(4);word("済",S.w/2,S.h*.30,44,"#fff",.9,{big:1,rot:-.12})}}}if(ch)planUI();else planLeft()}
/* 上の札：いま何番か。押すと、その道具が出る */
function planLeft(){const c=planCur(),q=K.pl[c],e=$("nxN");if(!e)return;const t=q&&q.n&&G.id===q.id?q.n():"";if(e.textContent!==t)e.textContent=t}
function planUI(){const c=planCur(),b=$("nx"),q=K.pl&&K.pl[c],n=K.pl?K.pl.length:0;b.hidden=false;if(q){const on=G.id===q.id;b.className=on?"on":"go";$("nxA").textContent=c+1;$("nxB").textContent=q.t;$("nxB").className=q.t.length>9?"lg":"";$("nxC").textContent=on?"":TOOLS[q.id].n+"を出す";$("nxS").hidden=false}else{b.className="go end";$("nxA").textContent="終";$("nxB").textContent=K.sp.wish==="none"?"なにもしないで、終わる":n?"ぜんぶ、済みました":"ほうたいへ";$("nxC").textContent="ほうたいを巻く";$("nxS").hidden=true}planLeft();
  document.querySelectorAll("#tls button").forEach(e=>{const k=e.dataset.k;let i=-1;if(K.pl){i=c>=0&&K.pl[c].id===k?c:K.pl.findIndex(x=>x.id===k&&!x.dn&&!x.sk);if(i<0)i=K.pl.findIndex(x=>x.id===k)}const z=i>=0?K.pl[i]:null;let s=e.querySelector("s");if(!s){s=document.createElement("s");e.append(s)}s.textContent=z?(z.dn?"済":i+1):"";s.className=z?(z.dn?"dn":i===c?"cu":z.sk?"sk":""):"no"});trayGlow()}
function planGo(){const c=planCur();A.init();A.tick();if(c<0){finish();return}const q=K.pl[c];if(q.pre)q.pre();if(G.id!==q.id)startTool(q.id);else{G.blinkT=G.t}}
function planSkip(){const c=planCur();if(c<0)return;A.tick();K.pl[c].sk=1;if(G.id===K.pl[c].id)startTool(null);planUI()}
/* しるしの、画面の上の場所。むこうを向いている所は、出さない */
function marks(q){let P_=[];const X=q.X?q.X().map(s=>({x:s[0],y:s[1],v:true})):[];try{P_=q.P()||[]}catch(e){}return X.concat(P_.slice(0,8).map(p=>{const q=at(...p),s=S.scrH(q),n=wd(v3.nor([q[0],0,q[2]-6]));return{x:s[0],y:s[1],v:v3.dot(n,S.camF)>.16,uv:p}}))}
function planMarks(){const o=[];if(!K||!K.pl||G.mode!=="op")return o;const c=planCur();if(c<0)return o;if(G.id){const i=planOf(G.id);if(i<0)return o;marks(K.pl[i]).forEach(m=>{if(m.v)o.push({...m,i,cu:1})});return o}
  let nx=0;K.pl.forEach((q,i)=>{if(q.dn||q.sk||i<c||nx>3)return;nx++;const L=marks(q).filter(m=>m.v).slice(0,i===c?4:1);L.forEach(m=>o.push({...m,i,cu:i===c}))});
  // 重なったら、少しずらす（しるしの丸だけ。場所は線でつなぐ）
  for(const m of o){m.X=m.x;m.Y=m.y}for(let k=0;k<24;k++)for(let a=0;a<o.length;a++)for(let b=a+1;b<o.length;b++){const A_=o[a],B=o[b],r=(A_.cu?25:15)+(B.cu?25:15)+3,dx=B.X-A_.X||.7,dy=B.Y-A_.Y||(a%2?.8:-.8),d=hypot(dx,dy);if(d<r){const u=(r-d)/d/2;if(!A_.cu){A_.X-=dx*u;A_.Y-=dy*u}if(!B.cu){B.X+=dx*u;B.Y+=dy*u}}}return o}
/* 番号の丸を描く。overlay から呼ぶ */
function planDraw(c){const L=G.mks=planMarks();if(!L.length)return;const t=G.t,hold=G.ptr.on,one=!!G.id;let lb=0;for(const m of L){const x=m.X??m.x,y=m.Y??m.y,cu=m.cu,r=one?17:cu?21+1.6*sin(t*5):13.5,col=cu?"#c9201a":PEN,al=one?(hold?.35:.95):cu?1:.86;c.save();c.globalAlpha=al;
    if(m.X!=null&&hypot(m.X-m.x,m.Y-m.y)>r+3){c.beginPath();c.moveTo(m.x,m.y);c.lineTo(x,y);c.lineWidth=4.5;c.strokeStyle="rgba(255,255,255,.85)";c.stroke();c.lineWidth=2;c.strokeStyle=col;c.stroke();c.beginPath();c.arc(m.x,m.y,3.2,0,7);c.fillStyle=col;c.fill()}
    if(one){for(const[wd,cl]of[[5.5,"rgba(255,255,255,.9)"],[2.8,col]]){c.beginPath();for(let i=0;i<=22;i++){const q=i/22*6.75+.4,rr=r*(1+.07*sin(q*2+1)+.03*i/22);i?c.lineTo(x+cos(q)*rr,y+sin(q)*rr*.94):c.moveTo(x+cos(q)*rr,y+sin(q)*rr*.94)}c.lineWidth=wd;c.strokeStyle=cl;c.stroke()}
      if(!lb){c.beginPath();c.arc(x-r*.95,y-r*.95,10.5,0,7);c.fillStyle="#fff";c.fill();c.beginPath();c.arc(x-r*.95,y-r*.95,9,0,7);c.fillStyle=col;c.fill();c.fillStyle="#fff";c.font='14px YM,"Hiragino Maru Gothic ProN",sans-serif';c.textAlign="center";c.textBaseline="middle";c.fillText(m.i+1,x-r*.95,y-r*.95+.5)}}
    else{c.beginPath();c.arc(x,y,r+2.4,0,7);c.fillStyle="#fff";c.fill();c.beginPath();c.arc(x,y,r,0,7);c.fillStyle=cu?col:"rgba(255,255,255,.96)";c.fill();c.lineWidth=2.4;c.strokeStyle=col;c.stroke();c.fillStyle=cu?"#fff":col;c.font=`${cu?25:16}px YM,"Hiragino Maru Gothic ProN",sans-serif`;c.textAlign="center";c.textBaseline="middle";c.fillText(m.i+1,x,y+.5)}
    c.restore();if(cu)lb=1}
  // する事の名前は、丸の上にかぶらない所へ、最後に書く
  const C=one?[]:L.filter(m=>m.cu);if(C.length){const gx=m=>m.X??m.x,gy=m=>m.Y??m.y,a=C.reduce((p,q)=>gx(q)>gx(p)?q:p),b=C.reduce((p,q)=>gx(q)<gx(p)?q:p),s=K.pl[a.i].t;c.save();c.font='17px YM,"Hiragino Maru Gothic ProN",sans-serif';const w=c.measureText(s).width+18,R_=gx(a)+31+w<S.w-60,X=R_?gx(a)+31:max(6,gx(b)-31-w),y=gy(R_?a:b);c.fillStyle="#fff";c.strokeStyle="#c9201a";c.lineWidth=2.2;c.beginPath();c.roundRect?c.roundRect(X,y-15,w,30,6):c.rect(X,y-15,w,30);c.fill();c.stroke();c.fillStyle="#1d2433";c.textAlign="left";c.textBaseline="middle";c.fillText(s,X+9,y+1);c.restore()}}
/* 道具を持っていない時に、丸を押したら、その道具を出す */
function planTap(){const R=G.ptr;if(!G.mks||!R.new||G.id)return false;let b=null,bd=TOUCH?40:30;for(const m of G.mks){const d=hypot((m.X??m.x)-R.x,(m.Y??m.y)-R.y);if(d<bd){bd=d;b=m}}if(!b)return false;const q=K.pl[b.i];if(q.pre)q.pre();A.tick();startTool(q.id);R.on=false;R.new=false;return true}
