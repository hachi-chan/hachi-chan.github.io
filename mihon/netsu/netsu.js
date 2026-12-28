import * as THREE from 'three';
import {OrbitControls} from '../hajime/lib/jsm/controls/OrbitControls.js';
import {RoundedBoxGeometry} from '../hajime/lib/jsm/geometries/RoundedBoxGeometry.js';
import {H,TANKA,COP,TYPE,GLASS,BIG,SMALL,dims,calc,MONO,fue} from './keisan.js';
const $=i=>document.getElementById(i),V=$('v'),yenf=n=>Math.round(n).toLocaleString('ja-JP');
const st={type:'naka',year:0,jo:8,big:1,small:0,glass:1,cur:1,sheet:false,dan:'air',ti:20,to:5,h:8},NM={win:'窓',wall:'壁',ceil:'天井',floor:'床',air:'換気・すき間'},NS={...{win:'窓',wall:'壁',ceil:'天井',floor:'床',air:'換気'}},CL={win:'#4f7dff',wall:'#e7863a',ceil:'#e2b93b',floor:'#c0588f',air:'#58b7a5'};
// ---- 描く道具 ----
const R=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});R.outputColorSpace=THREE.LinearSRGBColorSpace;R.setClearColor(0x12101f,1);V.prepend(R.domElement);
const S=new THREE.Scene(),C=new THREE.PerspectiveCamera(30,1,.1,60),O=new OrbitControls(C,R.domElement);
O.enablePan=false;O.enableZoom=false;O.enableDamping=true;O.dampingFactor=.1;O.minPolarAngle=.35;O.maxPolarAngle=1.5;O.minAzimuthAngle=-.05;O.maxAzimuthAngle=1.45;O.rotateSpeed=.7;
const U={m:{value:1},wipe:{value:-1},ti:{value:20},to:{value:5},sz:{value:new THREE.Vector3(3,H,4.3)},st:{value:4.4},dr:{value:new THREE.Vector4(4,.85,0,0)},ds:{value:new THREE.Vector4(0,.85,0,0)},hot:{value:new THREE.Vector4(0,.3,0,0)},hr:{value:.5},px:{value:1}};
const VS=`varying vec3 vP,vN;void main(){vec4 p=modelMatrix*vec4(position,1.);vP=p.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*p;}`;
const FS=`precision highp float;varying vec3 vP,vN;uniform int k;uniform float a,m,wipe,ti,to,st,hr,px,gl;uniform vec3 col,sz;uniform vec4 dr,ds,hot;
vec3 pal(float t){t=clamp(t,0.,1.);vec3 c0=vec3(.027,.012,.11),c1=vec3(.14,.063,.475),c2=vec3(.478,.075,.565),c3=vec3(.812,.165,.36),c4=vec3(.95,.44,.114),c5=vec3(.988,.757,.227),c6=vec3(1.,.984,.878);
 if(t<.14)return mix(c0,c1,t/.14);if(t<.33)return mix(c1,c2,(t-.14)/.19);if(t<.52)return mix(c2,c3,(t-.33)/.19);if(t<.70)return mix(c3,c4,(t-.52)/.18);if(t<.87)return mix(c4,c5,(t-.70)/.17);return mix(c5,c6,(t-.87)/.13);}
float air(vec3 p){float t=ti+st*(p.y/sz.y-.5);
 float dz=max(0.,p.z+sz.z*.5),wx=1.-smoothstep(dr.y-.1,dr.y+.75,abs(p.x-dr.z));t-=dr.x*exp(-dz/1.15)*exp(-max(p.y,0.)/.38)*wx;
 float dx=max(0.,p.x+sz.x*.5),wz=1.-smoothstep(ds.y-.1,ds.y+.75,abs(p.z-ds.z));t-=ds.x*exp(-dx/.8)*exp(-max(p.y,0.)/.6)*wz;
 vec3 q=p-hot.xyz;return t+hot.w*exp(-dot(q,q)/(hr*hr));}
void main(){vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;float l=.5+.5*dot(n,normalize(vec3(.45,.8,.55))),T;
 if(k==0)T=air(vP)+a;
 else if(k==1){T=air(vP)-a;float c=min(min(vP.y,sz.y-vP.y),min(abs(vP.x+sz.x*.5)+step(abs(vP.x+sz.x*.5),.03)*9.,abs(vP.z+sz.z*.5)+step(abs(vP.z+sz.z*.5),.03)*9.));T-=a*.7*exp(-c/.16);}
 else T=a+.5*(vP.y/sz.y-.5);
 T+=(l-.62)*(k==2?.5:1.7);
 vec3 th=pal((T-3.)/22.);
 vec3 no=col*(.42+.66*l)*vec3(1.,.95,.88);if(gl>.5)no=col;
 float w=m;if(wipe>=0.)w=mix(1.-m,m,step(gl_FragCoord.x/px,wipe));
 gl_FragColor=vec4(mix(no,th,w),1.);}`;
const mat=(k,a,col,gl=0)=>new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:FS,side:THREE.DoubleSide,uniforms:{...U,k:{value:k},a:{value:a},gl:{value:gl},col:{value:new THREE.Color(col)}}});
let G=new THREE.Group();S.add(G);const add=(g,mt,x=0,y=0,z=0,p=G)=>{const o=new THREE.Mesh(g,mt);o.position.set(x,y,z);p.add(o);return o},box=(w,h,d,r=.02)=>r?new RoundedBoxGeometry(w,h,d,2,Math.min(r,w/2.01,h/2.01,d/2.01)):new THREE.BoxGeometry(w,h,d);
// 窓の穴があいた壁（幅wの面。holes=[中心x, 下y, 幅, 高さ]）
function wallGeo(w,holes){const s=new THREE.Shape([[-w/2,0],[w/2,0],[w/2,H],[-w/2,H]].map(p=>new THREE.Vector2(...p)));for(const [x,y,a,b] of holes)s.holes.push(new THREE.Path([[x-a/2,y],[x-a/2,y+b],[x+a/2,y+b],[x+a/2,y]].map(p=>new THREE.Vector2(...p))));return new THREE.ShapeGeometry(s)}
let cur=[],anchors={},paths={},heat=null;
function windowSet(par,x,y,w,h,c,tall){ // 壁の面の中に、わく・ガラス・カーテンを置く（zは部屋の内側が＋）
 const F=mat(2,c.t.frame,'#c9ced6'),Gm=mat(2,c.t.glass,'#26375f',1),f=.05,q=(a,b,X,Y,Z=.0)=>add(box(a,b,.06,.008),F,X,Y,Z,par);
 q(w,f,x,y+f/2);q(w,f,x,y+h-f/2);q(f,h,x-w/2+f/2,y+h/2);q(f,h,x+w/2-f/2,y+h/2);q(f*1.3,h,x,y+h/2,.012);
 add(new THREE.PlaneGeometry(w-f,h-f),Gm,x,y+h/2,-.02,par);
 const rail=add(box(w+.5,.035,.05,.01),mat(0,0,'#efe9dd'),x,y+h+.09,.11,par);
 for(const s of [-1,1]){const g=new THREE.PlaneGeometry(1,1,40,1),m=add(g,mat(2,c.t.cur,'#8a5a3c'),x,0,.12,par);cur.push({m,s,w:w/2+.2,x,top:y+h+.07,y,tall})}}
function setCur(k){ // k: 0 あいている 〜 1 しまっている
 for(const c of cur){const g=c.m.geometry,p=g.attributes.position,full=c.w,wd=full*(.17+.83*k),bot=st.cur===2?(c.tall?.01:c.y-.45):(c.tall?.16:c.y-.12),hh=c.top-bot,n=41;
  for(let i=0;i<n;i++){const u=i/(n-1),X=c.s*(full-u*wd),Z=Math.sin(u*Math.PI*2*7)*(.055-.03*k);p.setXYZ(i,X,c.top,Z);p.setXYZ(i+n,X,c.top-hh,Z*1.15)}
  p.needsUpdate=true;g.computeVertexNormals()}}
function cat(x,z,ry){const g=new THREE.Group();G.add(g);g.position.set(x,.03,z);g.rotation.y=ry;const m=mat(2,30.5,'#d98c3f'),e=mat(2,27,'#c47a33');
 const s=(r,a,b,c,X,Y,Z,M=m)=>{const o=add(new THREE.SphereGeometry(r,28,20),M,X,Y,Z,g);o.scale.set(a,b,c);return o};
 s(.19,1.15,.72,1,0,.12,0);s(.1,1,.9,1,.17,.12,.1);for(const q of [-1,1]){const o=add(new THREE.ConeGeometry(.034,.07,14),e,.19+q*.0,.21,.1+q*.055,g);o.rotation.x=q*.25}
 const t=add(new THREE.TorusGeometry(.2,.035,12,40,2.5),e,0,.06,0,g);t.rotation.set(-Math.PI/2,0,.4);return g}
function build(){const c=calc(st),{w,d}=c.p&&dims(st.jo);S.remove(G);G.traverse(o=>{o.geometry&&o.geometry.dispose()});G=new THREE.Group();S.add(G);cur=[];
 U.sz.value.set(w,H,d);U.ti.value=st.ti;U.to.value=st.to;const kau=st.type[0]!=='n';
 // 床・壁
 const fl=add(new THREE.PlaneGeometry(w,d),mat(1,st.ti-c.t.floor,'#b98a5a'));fl.rotation.x=-Math.PI/2;
 const nb=Math.min(st.big,Math.max(1,Math.floor(w/1.95))),bx=[...Array(st.big?nb:0)].map((_,i)=>(i-(nb-1)/2)*Math.min(1.95,w/nb));
 const back=new THREE.Group();G.add(back);back.position.z=-d/2;add(wallGeo(w,bx.map(x=>[x,.0,...BIG])),mat(1,st.ti-c.t.wall,'#d9d2c4'),0,0,0,back);bx.forEach(x=>windowSet(back,x,0,...BIG,c,true));
 const left=new THREE.Group();G.add(left);left.position.x=-w/2;left.rotation.y=Math.PI/2;const ns=kau?st.small:0,sx=[...Array(ns)].map((_,i)=>(i-(ns-1)/2)*Math.min(2.2,d/Math.max(ns,1))-.25);
 add(wallGeo(d,sx.map(x=>[x,.85,...SMALL])),mat(1,kau?st.ti-c.t.wall:.15,'#d2cabb'),0,0,0,left);sx.forEach(x=>windowSet(left,x,.85,...SMALL,c,false));
 // 切り口（壁と床の厚み）
 const cut=mat(2,14,'#4b4560',1),t=.09;cut.uniforms.col.value.set('#57507a');add(box(w+t*2,.06,t,0),cut,0,H+.03,-d/2-t/2);add(box(t,.06,d+t,0),cut,-w/2-t/2,H+.03,0);add(box(t,H+.12,t,0),cut,w/2+t/2,H/2,-d/2-t/2);add(box(t,H+.12,t,0),cut,-w/2-t/2,H/2,d/2+t/2);add(box(w+t*2,.12,t,0),cut,0,-.062,d/2+t/2);add(box(t,.12,d+t*2,0),cut,w/2+t/2,-.062,0);
 // 家具
 const wood='#8c5e3a',rug=add(box(Math.min(2,w*.62),.02,1.5,.01),mat(0,.4,'#6f8f86'),.12,.012,d*.12);
 const tb=new THREE.Group();G.add(tb);tb.position.set(.1,0,d*.1);add(box(.95,.05,.6),mat(0,.3,wood),0,.36,0,tb);for(const x of [-.4,.4])for(const z of [-.23,.23])add(box(.05,.34,.05,.008),mat(0,.2,wood),x,.17,z,tb);
 add(new THREE.CylinderGeometry(.042,.036,.09,24),mat(2,38,'#efe6d6'),.22,.43,.05,tb);const bk=add(box(.2,.025,.27,.006),mat(0,.3,'#3c5a8a'),-.2,.4,.02,tb);bk.rotation.y=.3;
 const bz=d/2-1.02,bed=new THREE.Group();G.add(bed);bed.position.set(-w/2+.52,0,kau&&ns?bz:bz-.05);add(box(.98,.26,1.96),mat(0,.1,'#a98058'),0,.15,0,bed);add(box(.94,.17,1.9,.06),mat(0,.8,'#f1ece2'),0,.35,0,bed);add(box(1,.12,1.3,.05),mat(0,1.1,'#5f7fae'),0,.41,.3,bed);add(box(.6,.11,.34,.05),mat(0,.5,'#fbf8f0'),0,.47,-.72,bed);
 const sh=new THREE.Group();G.add(sh);sh.position.set(w/2-.2,0,-d*.02);add(box(.34,.78,.9),mat(0,.1,'#a27449'),0,.39,0,sh);
 cat(.62,d*.33,-.7);
 // エアコン
 const az=-d/2+1.25,ac=add(box(.24,.29,.82,.05),mat(2,st.dan==='air'?25:19,'#f7f5ef'),-w/2+.13,2.19,az);if(st.dan==='air')add(box(.05,.05,.7,.01),mat(2,45,'#dcd8ce'),-w/2+.23,2.05,az);
 // 換気口
 const vp=new THREE.Vector3(w/2-.28,2.12,-d/2+.012);const ve=add(new THREE.CircleGeometry(.09,28),mat(2,st.to+(st.ti-st.to)*.35,'#f4f1ea'),vp.x,vp.y,vp.z);
 // 電気ヒーター
 const hx=.88,hz=d*.12-.35;heat=null;if(st.dan==='heater'){add(box(.26,.38,.2,.05),mat(2,30,'#e9e6de'),hx,.21,hz);add(box(.18,.24,.03,.01),mat(2,90,'#ff7a2a'),hx,.22,hz+.1)}
 U.hot.value.set(...(st.dan==='heater'?[hx,.25,hz+.45,7]:[-w/2+.9,1.2,az,3.2]));U.hr.value=st.dan==='heater'?.6:.85;
 const Tw=st.cur?c.t.cur:c.t.glass,dr=Math.max(0,st.ti-Tw)*(st.cur===2?.2:st.cur?.45:.6);U.dr.value.set(st.big?dr:0,nb*.85+(nb-1)*.12,0,0);U.ds.value.set(ns?dr*.55:0,ns*.85,.25,0);
 U.st.value=st.year?3.4:4.4;setCur(st.cur?1:0);
 anchors={win:[bx.length?0:0,H+.02,-d/2],wall:kau?[-w/2,H+.02,d*.18]:[-w/2,H+.02,-d/2+.5],ceil:[w*.18,H*.78,d*.2],floor:[w*.12,.02,d*.36],air:[w/2,H+.02,-d/2]};
 // 熱の粒の通り道
 const rnd=Math.random,wins=[...bx.map(x=>()=>[x+(rnd()-.5)*1.5,.15+rnd()*1.7,-d/2,0,0,-1]),...sx.map(x=>()=>[-w/2,.95+rnd()*.9,-(x+(rnd()-.5)*1.5),-1,0,0])];
 paths={win:()=>wins[Math.floor(rnd()*wins.length)](),wall:()=>kau&&rnd()<.7?[-w/2,.2+rnd()*2,(rnd()-.5)*d,-1,0,0]:[(rnd()<.5?-1:1)*(w/2-.25+rnd()*.2),.2+rnd()*2,-d/2,0,0,-1],ceil:()=>[(rnd()-.5)*w*.9,H,(rnd()-.5)*d*.9,0,1,0],floor:()=>[(rnd()-.5)*w*.9,0,(rnd()-.5)*d*.9,0,-1,0],air:()=>[vp.x+(rnd()-.5)*.1,vp.y+(rnd()-.5)*.1,-d/2,0,0,-1]};
 seedPts(c);cam();ui(c)}
// ---- 熱の粒 ----
const N=260,PT=new THREE.BufferGeometry();PT.setAttribute('position',new THREE.BufferAttribute(new Float32Array(N*3),3));PT.setAttribute('c',new THREE.BufferAttribute(new Float32Array(N*4),4));
const PM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{s:{value:9}},vertexShader:'attribute vec4 c;varying vec4 q;uniform float s;void main(){q=c;vec4 p=modelViewMatrix*vec4(position,1.);gl_PointSize=s*(9./-p.z);gl_Position=projectionMatrix*p;}',fragmentShader:'varying vec4 q;void main(){float r=length(gl_PointCoord-.5);float a=smoothstep(.5,.18,r);gl_FragColor=vec4(q.rgb,q.a*a);}'});
const PO=new THREE.Points(PT,PM);PO.frustumCulled=false;PO.renderOrder=5;S.add(PO);let pts=[];
function born(k,t=0){const e=paths[k](),{w,d}=dims(st.jo),s=[(Math.random()-.5)*w*.7,.35+Math.random()*1.5,(Math.random()-.4)*d*.7];return {k,e,s,t,v:.16+Math.random()*.1}}
function seedPts(c){pts=[];for(const k in c.p){const n=Math.round(N*c.p[k]/c.K);for(let i=0;i<n&&pts.length<N;i++)pts.push(born(k,Math.random()))}}
function stepPts(dt){const p=PT.attributes.position,q=PT.attributes.c;for(let i=0;i<N;i++){let o=pts[i];if(!o){q.setW(i,0);continue}o.t+=dt*o.v;if(o.t>1)o=pts[i]=born(o.k);
  const t=o.t,[x,y,z,a,b,c]=o.e,[X,Y,Z]=o.s;let P;if(t<.62){const u=t/.62,s=u*u*(3-2*u);P=[X+(x-X)*s,Y+(y-Y)*s+Math.sin(u*3.14)*.18,Z+(z-Z)*s]}else{const u=(t-.62)/.38;P=[x+a*u*.95,y+b*u*.8+u*u*.15*(b?0:1),z+c*u*.95]}
  p.setXYZ(i,...P);const f=t<.1?t*10:t>.8?(1-t)*5:1,h=Math.min(1,Math.max(0,(t-.55)/.25));q.setXYZW(i,1-.55*h,.93-.25*h,.62+.38*h,f*.95)}p.needsUpdate=q.needsUpdate=true}
// ---- 見え方 ----
let wpx=1;function cam(){const {w,d}=dims(st.jo),asp=wpx/V.clientHeight,rad=Math.hypot(w,H,d)/2*(1.06),fv=C.fov*Math.PI/360,fh=Math.atan(Math.tan(fv)*asp),dist=rad/Math.sin(Math.min(fv,fh))*.93;
 O.target.set(0,H*.43,0);const v=C.position.clone().sub(O.target);if(!cam.on){const az=.62,el=.5;v.set(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el));cam.on=1}v.setLength(dist);C.position.copy(O.target).add(v);O.update()}
function size(){wpx=V.clientWidth;const h=V.clientHeight,r=Math.min(devicePixelRatio||1,2);R.setPixelRatio(r);R.setSize(wpx,h,false);U.px.value=wpx*r;PM.uniforms.s.value=8.5*r;C.aspect=wpx/h;C.updateProjectionMatrix();cam()}
const LB={};for(const k in NM){const e=document.createElement('div');e.className='lb';e.style.borderColor=CL[k];V.append(e);LB[k]=e}
function labels(c){const v=new THREE.Vector3(),W=wpx,Hh=V.clientHeight,L=[];for(const k in LB){const e=LB[k],y=c.yen[k];if(y<c.total*.03){e.style.display='none';continue}e.style.display='';v.set(...anchors[k]).project(C);
  L.push({e,x:(v.x*.5+.5)*W,y:(-v.y*.5+.5)*Hh,w:e.offsetWidth,h:e.offsetHeight})}
 for(const q of L){q.x=Math.min(W-q.w-58,Math.max(6,q.x-q.w/2));q.y=Math.min(Hh-q.h-4,Math.max(q.x<150?50:4,q.y-q.h-4))}
 L.sort((a,b)=>a.y-b.y);for(let i=1;i<L.length;i++)for(let j=0;j<i;j++){const a=L[j],b=L[i];if(Math.abs(a.x-b.x)<Math.max(a.w,b.w)&&b.y<a.y+a.h+3&&a.y<b.y+b.h+3)b.y=Math.min(Hh-b.h-4,a.y+a.h+4)}
 for(const q of L)q.e.style.transform=`translate(${q.x}px,${q.y}px)`}
for(const t of [5,10,15,20,25]){const b=document.createElement('b');b.textContent=t+'℃';b.style.bottom=(t-3)/22*100+'%';$('sc').append(b)}
// ---- 操作 ----
let last=calc(st);const seg=(nm,opts,get,set)=>{const s=document.createElement('span');s.textContent=nm;const r=document.createElement('div');r.className='r';r.setAttribute('role','group');r.setAttribute('aria-label',nm);for(const [v,t] of opts){const b=document.createElement('button');b.textContent=t;b.onclick=()=>{set(v);build()};b._v=v;b._g=get;r.append(b)}$('g').append(s,r)};
const sl=(nm,id,mn,mx,stp,un)=>{const s=document.createElement('span');s.textContent=nm;const r=document.createElement('label');r.className='s';r.innerHTML=`<input type="range" min="${mn}" max="${mx}" step="${stp}" aria-label="${nm}"><output></output>`;const i=r.firstChild;i._id=id;i._u=un;i.oninput=()=>{st[id]=+i.value;build()};$('g').append(s,r)};
seg('どんな部屋',Object.entries(TYPE).map(([k,v])=>[k,v.n]),()=>st.type,v=>{st.type=v;st.big=TYPE[v].big;st.small=TYPE[v].small;st.jo=v==='ie1'?14:8});
seg('建った年',[[0,'1999年まで'],[1,'2000年から']],()=>st.year,v=>{st.year=v;st.glass=v?2:1});
seg('広さ',[6,8,10,14,18].map(j=>[j,j+'畳']),()=>st.jo,v=>st.jo=v);
seg('窓',[[1,'1枚ガラス'],[2,'2枚ガラス'],[3,'内窓つき']],()=>st.glass,v=>st.glass=v);
seg('カーテン',[[0,'あけたまま'],[1,'ふつう'],[2,'厚くて床まで']],()=>st.cur,v=>st.cur=v);
seg('暖房',[['air','エアコン'],['heater','電気ヒーター']],()=>st.dan,v=>st.dan=v);
sl('外の気温','to',-8,14,1,'℃');sl('部屋の温度','ti',16,26,1,'℃');sl('1日の時間','h',1,24,1,'時間');
function ui(c){last=c;const r=c.total;$('yen').innerHTML=`暖房の電気代は、1か月 約<b>${yenf(r)}</b>円`;
 $('bar').innerHTML='';const lab=[];for(const k in NM){const q=c.yen[k]/r;if(!(q>.005))continue;const e=document.createElement('span');e.style.cssText=`flex:${q} 1 0;background:${CL[k]};color:#fff`;e.textContent=q>.11?`${NS[k]} ${Math.round(q*100)}%`:'';$('bar').append(e);lab.push(NM[k]+Math.round(q*100)+'%')}$('bar').setAttribute('aria-label','逃げる熱の内わけ '+lab.join('、'));
 for(const k in LB)LB[k].innerHTML=k==='air'?`${NM[k]}<br><b>${yenf(c.yen[k])}円</b>`:`${NM[k]} ${(k==='win'?c.t.win:c.t[k]).toFixed(0)}℃<br><b>${yenf(c.yen[k])}円</b>`;
 const T=[];const m=(o,t,s)=>{const q={...st,...o};T.push([calc(q).total-r,t,s,o])};
 if(st.dan==='heater')m({dan:'air'},'電気ヒーターを、エアコンに','同じ熱を、3分の1くらいの電気で作る');else m({dan:'heater'},'エアコンを、電気ヒーターに','「エアコンは高いから」と足もとのヒーターに変えると');
 if(st.cur<2)m({cur:2},'カーテンを、厚くて床までの物に','下のすき間から落ちる冷たい空気を止める');if(st.glass<3)m({glass:3},'内窓を付ける','工事か、置くだけの内窓');
 if(!st.sheet)m({sheet:true},'窓に断熱シートを貼る',`空気の層が5mmくらいの物。1,500円なら、元が取れるのは冬の${Math.max(1,Math.round(1500/(r-calc({...st,sheet:true}).total)))}か月ぶん`);else T.push([calc({...st,sheet:false}).total-r,'断熱シートをはがす','',{sheet:false}]);
 if(st.h>1)m({h:st.h-1},'1日1時間、短くする','');if(st.ti>16)m({ti:st.ti-1},'部屋の温度を1度下げる','');
 T.sort((a,b)=>a[0]-b[0]);$('te').innerHTML='';for(const [y,t,s,o] of T){const b=document.createElement('button');b.innerHTML=`<span>${t}${s?`<small>${s}</small>`:''}</span><b style="color:${y<0?'#8be08b':'#ffa08a'}">${y<0?'−':'＋'}${yenf(Math.abs(y))}円</b>`;b.onclick=()=>{Object.assign(st,o);build()};$('te').append(b)}
 {const p=document.createElement('p');p.className='n';p.innerHTML='「<b>遮熱</b>」のフィルムは別の物です。日ざしを入れないので、環境省の計算（東京の一戸建て、2月）では、暖房の電気代が<b style="color:#ffa08a">307円上がりました</b>。夏は下がります。';$('te').append(p)}
 document.querySelectorAll('#g .r button').forEach(b=>b.setAttribute('aria-pressed',String(b._g()===b._v)));document.querySelectorAll('#g input').forEach(i=>{i.value=st[i._id];i.nextSibling.textContent=st[i._id]+i._u});labels(c);kick()}
function meisai(){const n=['d0','k0','d1','k1'].map(i=>parseFloat($(i).value));if(n.some(x=>!(x>0))){$('mr').textContent='日数とkWhを入れてください。';$('mt').innerHTML='';return}const f=fue(...n);
 if(f<=.05){$('mr').innerHTML=`1日あたり <b>${(n[1]/n[0]).toFixed(1)}</b> → <b>${(n[3]/n[2]).toFixed(1)}kWh</b>。使った量は増えていません。円が上がったなら、日数か単価か値引きのほうです。`;$('mt').innerHTML='';return}
 $('mr').innerHTML=`1日あたり <b>${(n[1]/n[0]).toFixed(1)}</b> から <b>${(n[3]/n[2]).toFixed(1)}kWh</b>へ。増えた <b>${f.toFixed(1)}kWh</b>は、下のどれか1つなら、毎日この時間です。W数は例なので、本体のラベルの数字に書きかえてください。`;
 const ho=(f,w)=>{const h=f*1000/w;return !(w>0)?'':h>24?'24時間より長い':h>=.95?(q=>{const m=Math.round(q*6)*10;return Math.floor(m/60)+'時間'+(m%60?m%60+'分':'')})(h):Math.max(1,Math.round(h*60))+'分'};
 $('mt').innerHTML=MONO.map(([t,k],i)=>`<tr><td><label for="w${i}">${t}</label></td><td><input id="w${i}" inputmode="numeric" value="${k}">W</td><td>${ho(f,k)}</td></tr>`).join('');
 $('mt').querySelectorAll('input').forEach((e,i)=>e.oninput=()=>{MONO[i][1]=parseFloat(e.value);e.closest('tr').lastChild.textContent=ho(f,MONO[i][1])})}
for(const i of ['d0','k0','d1','k1'])$(i).oninput=meisai;meisai();
// サーモとふつうの切りかえ（左から右へ、線が通る）
let wp=null;const mode=v=>{if(U.m.value===v)return;U.m.value=v;wp=0;$('s1').setAttribute('aria-pressed',v===1);$('s0').setAttribute('aria-pressed',v===0);$('sc').style.opacity=v;kick()};$('s1').onclick=()=>mode(1);$('s0').onclick=()=>mode(0);
$('moto').innerHTML='<p>これは、くらべるための目安です。逃げる熱を「U値×面積×温度差」、換気を「0.34×1時間に入れかわる回数×体積×温度差」で計算しています。電気は1kWh 31円、エアコンは電気1に対して熱3.5、電気ヒーターは1。朝の暖めはじめ、日ざし、人や家電の熱、となりの部屋の寒さは入れていないので、実際の電気代はこれより高くなりがちです。色は、本物のサーモカメラの写真ではなく、計算した温度から塗っています。</p><p>もとにした物: <a href="https://www.env.go.jp/policy/etv/pdf/list/r07/051-2501b.pdf">環境省の実証（窓の遮熱コーティング、2025年度）</a>／<a href="https://www.env.go.jp/policy/etv/pdf/list/h25/051-1315a.pdf">環境省の実証（窓に後から付ける2枚ガラス、2013年度）</a>／<a href="https://www.kenken.go.jp/becc/documents/house/3-3_230725_v21.pdf">窓の熱の逃げやすさ（建築研究所）</a></p>';
// ---- 動かす ----
let hot=0,run=false,lt=0;const still=matchMedia('(prefers-reduced-motion: reduce)').matches;function kick(){hot=still?3:1e9;if(!run&&!T.hold){run=true;requestAnimationFrame(loop)}}
function frame(dt){if(wp!==null){wp+=dt/.7;U.wipe.value=wp;if(wp>=1){wp=null;U.wipe.value=-1}}O.update();stepPts(dt);R.render(S,C);labels(last)}
let vis=true;new IntersectionObserver(e=>{vis=e[0].isIntersecting;if(vis)kick()}).observe(V);
function loop(t){if(T.hold||!vis||document.hidden){run=false;return}const dt=Math.min(.05,(t-lt)/1000||.016);lt=t;frame(dt);if(--hot>0)requestAnimationFrame(loop);else run=false}
document.addEventListener('visibilitychange',()=>kick());O.addEventListener('start',kick);
const T=window.T={hold:false,st,U,O,C,R,build,size,frame,mode,cam,calc:()=>last};
new ResizeObserver(()=>{size();if(!T.hold)kick()}).observe(V);size();build();
