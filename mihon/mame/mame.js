import * as THREE from 'three';
import {OrbitControls} from '../hajime/lib/jsm/controls/OrbitControls.js';
import {RoundedBoxGeometry} from '../hajime/lib/jsm/geometries/RoundedBoxGeometry.js';
import * as U from './ugoki.js';
import {HYOU,OKU,TUYO} from './hyou.js';
import * as NK from '../hiatari/neko.js';
const $=i=>document.getElementById(i),V=$('v'),{TW,DX0,DX1,RX,RY,DT}=U,st={o:2,t:0,k:1,seed:1},HW=.42,X=x=>x-1.36,rad=Math.PI/180;
// ---- 描く道具 ----
const R=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.08;V.prepend(R.domElement);
const S=new THREE.Scene(),C=new THREE.PerspectiveCamera(28,1,.1,80),O=new OrbitControls(C,R.domElement);
O.enablePan=false;O.enableZoom=false;O.enableDamping=true;O.dampingFactor=.1;O.minPolarAngle=.25;O.maxPolarAngle=1.5;O.minAzimuthAngle=-1.62;O.maxAzimuthAngle=1.62;O.rotateSpeed=.6;
S.add(new THREE.HemisphereLight(0xfff0dc,0x8a6a4c,1.35));
const L=new THREE.DirectionalLight(0xffdfb2,2.5);L.position.set(-1.6,6.5,3.4);L.target.position.set(0,0,.6);L.castShadow=true;L.shadow.mapSize.set(2048,2048);L.shadow.bias=-.0004;L.shadow.normalBias=.012;L.shadow.radius=3;{const c=L.shadow.camera;c.left=-4.2;c.right=4.2;c.top=5;c.bottom=-5;c.near=1;c.far=16}S.add(L,L.target);
const lp=new THREE.PointLight(0xffc27a,5,6,1.5);lp.position.set(0,2.3,1.7);S.add(lp);const lr=new THREE.PointLight(0xffb76a,3.2,5,1.5);lr.position.set(0,2.1,-.6);S.add(lr);
const M=(c,r=.85,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:r,...o}),G=new THREE.Group();S.add(G);
const add=(g,m,x=0,y=0,z=0,p=G,cs=1,rs=1)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=!!cs;o.receiveShadow=!!rs;p.add(o);return o};
const rb=(w,h,d,r=.015)=>r?new RoundedBoxGeometry(w,h,d,3,Math.min(r,w/2.01,h/2.01,d/2.01)):new THREE.BoxGeometry(w,h,d);
// 計算と同じ「はしからはしまで」で箱を置く（x0,y0,z0 〜 x1,y1,z1。yが奥行き、zが高さ）
const hako=(a,m,r=.012,p=G,cs=1)=>add(rb(a[3]-a[0],a[5]-a[2],a[4]-a[1],r),m,X((a[0]+a[3])/2),(a[2]+a[5])/2,(a[1]+a[4])/2,p,cs);
const tex=(w,h,f,rx=1,ry=1)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=8;return t};
let sd=7;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;
const ita=(h0,s0,l0)=>tex(1024,1024,(g,w,h)=>{const n=9,b=w/n;for(let i=0;i<n;i++){let y=-rn()*h*.6;while(y<h){const Q=h*(.45+rn()*.35);g.fillStyle=`hsl(${h0+rn()*4},${s0+rn()*8}%,${l0+rn()*8}%)`;g.fillRect(i*b,y,b,Q);for(let k=0;k<16;k++){g.strokeStyle=`rgba(96,56,24,${.05+rn()*.09})`;g.lineWidth=.6+rn()*1.6;const x=i*b+rn()*b;g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+rn()*8-4,y+Q*.3,x+rn()*8-4,y+Q*.7,x+rn()*6-3,y+Q);g.stroke()}g.fillStyle='rgba(60,34,14,.5)';g.fillRect(i*b,y+Q-1.6,b,1.6);y+=Q}g.fillStyle='rgba(60,34,14,.42)';g.fillRect(i*b,0,1.5,h)}});
const nuno=(c1,c2,n=6)=>tex(128,128,(g,w,h)=>{g.fillStyle=c1;g.fillRect(0,0,w,h);for(let i=0;i<2600;i++){g.fillStyle=i%2?c2:'rgba(255,255,255,.10)';g.globalAlpha=.25;g.fillRect(rn()*w,rn()*h,2,1)}},n,n);
// ---- 部屋 ----
const kabe=M('#efe6d5',.95),kiri=new THREE.MeshBasicMaterial({color:'#5a4a40'}),ki=M('#8a5a34',.6),ki2=M('#b98a58',.62),sukeru=new THREE.MeshBasicMaterial({color:'#fff3df',transparent:true,opacity:.10,depthWrite:false});
{const f=add(new THREE.PlaneGeometry(RX,RY),new THREE.MeshStandardMaterial({map:ita(29,40,60),roughness:.6}),X(RX/2),0,RY/2,G,0);f.rotation.x=-Math.PI/2;}
const naname=new THREE.Group();G.add(naname); // 横から見る時に消す、低い壁
{const w=(x0,y0,x1,y1,h,p=G)=>{hako([x0,y0,0,x1,y1,h],kabe,0,p);hako([x0,y0,h,x1,y1,h+.004],kiri,0,p,0)};
 w(-.10,0,0,RY+.1,HW,naname);w(RX,0,RX+.1,RY+.1,HW,naname);w(0,RY,RX,RY+.1,.12,naname);
 w(-1.0,-TW,DX0-.03,0,HW);w(DX1+.03,-TW,RX+1,0,HW,naname);
 for(const [a,b] of [[-1,DX0-.03],[DX1+.03,RX+1]])hako([a,-TW*.5-.001,HW,b,-TW*.5+.001,2.03],sukeru,0,naname,0);
 for(const a of [DX0-.03,DX1])hako([a,-TW-.012,0,a+.03,.012,2.03],ki,.004,a>1.5?naname:G);hako([DX0-.03,-TW-.012,2.0,DX1+.03,.012,2.04],ki,.004);hako([DX0,-TW,0,DX1,0,.004],ki,0)}
// 廊下（奥行きで動く）
const RO=new THREE.Group();G.add(RO);const yukaR=new THREE.MeshStandardMaterial({map:ita(27,38,50),roughness:.6}),soto=new THREE.MeshStandardMaterial({color:'#5d6270',roughness:.95});
const oni=tex(420,560,(g,w,h)=>{g.fillStyle='#fdfaf0';g.fillRect(0,0,w,h);const kure=(c,lw,f,n=3)=>{g.strokeStyle=g.fillStyle=c;g.lineWidth=lw;g.lineCap=g.lineJoin='round';for(let i=0;i<n;i++){g.save();g.translate(rn()*5-2.5,rn()*5-2.5);g.globalAlpha=.62;f();g.restore()}};
 for(let i=0;i<150;i++){const a=rn()*6.28,r=Math.sqrt(rn());const x=210+Math.cos(a)*r*128,y=310+Math.sin(a)*r*150;kure('#d8371c',13,()=>{g.beginPath();g.moveTo(x-22,y+14);g.lineTo(x+22,y-14);g.stroke()},1)}
 kure('#b3240f',8,()=>{g.beginPath();g.ellipse(210,310,138,160,0,0,7);g.stroke()});
 for(let i=0;i<34;i++){const t=i/33,x=74+t*272,y=208-Math.sin(t*Math.PI)*76;kure('#2b221d',8,()=>{g.beginPath();g.arc(x,y,15+rn()*9,0,6.4);g.stroke()},1)}
 for(const q of [-1,1]){kure('#e9b21f',9,()=>{g.beginPath();g.moveTo(210+q*98,150);g.lineTo(210+q*92,48);g.lineTo(210+q*44,122);g.closePath();g.fill();g.stroke()});kure('#fff',4,()=>{g.beginPath();g.ellipse(210+q*56,276,34,27,0,0,7);g.fill()},4);kure('#241c18',10,()=>{g.beginPath();g.arc(210+q*52,280,9,0,7);g.fill();g.beginPath();g.moveTo(210+q*98,214);g.lineTo(210+q*22,244);g.stroke()})}
 kure('#a01f0c',9,()=>{g.beginPath();g.arc(210,330,20,.2,2.9);g.stroke()});kure('#5a130a',8,()=>{g.beginPath();g.ellipse(210,392,74,32,0,0,7);g.fill()},4);for(const q of [-1,1])kure('#fffdf5',3,()=>{g.beginPath();g.moveTo(210+q*58,372);g.lineTo(210+q*34,366);g.lineTo(210+q*44,412);g.closePath();g.fill()},4)});
const onim=new THREE.MeshStandardMaterial({map:oni,roughness:.95,side:THREE.DoubleSide});
const mouf=nuno('#b8472c','#8d2f1c',5),moum=new THREE.MeshStandardMaterial({map:tex(256,256,(g,w,h)=>{g.fillStyle='#b9482d';g.fillRect(0,0,w,h);g.globalAlpha=.55;for(const [p,c,b] of [[20,'#f0d9b0',10],[44,'#7e2616',26],[128,'#f0d9b0',5],[170,'#2f3a5f',34]]){g.fillStyle=c;g.fillRect(p,0,b,h);g.fillRect(0,p,w,b)}g.globalAlpha=.16;for(let i=0;i<5200;i++){g.fillStyle=i%2?'#fff':'#3a0f06';g.fillRect(rn()*w,rn()*h,2,1)}},2,2),roughness:1,side:THREE.DoubleSide});
// ひだのある布。w=はば h=高さ
const nunoita=(w,h,f)=>{const g=new THREE.PlaneGeometry(w,h,90,24),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i)/h+.5;p.setZ(i,(.016*Math.sin(x*17+1)+.010*Math.sin(x*37))*(1-y*.6)*f+.02*f)}g.computeVertexNormals();return g};
const isu=(x,p)=>{const g=new THREE.Group();p.add(g);g.position.x=x;for(const a of [-.19,.19])for(const b of [.02,.40])add(rb(.035,b<.1?.84:.44,.035,.006),ki,a,b<.1?.42:.22,-b,g);add(rb(.42,.035,.42,.012),ki2,0,.45,-.21,g);for(const y of [.58,.72,.82])add(rb(.38,.05,.02,.006),ki2,0,y,-.02,g)};
function rouka(){while(RO.children.length){const c=RO.children.pop();c.traverse(o=>{if(o.geometry)o.geometry.dispose()})}
 const cd=OKU[st.o],out=cd>50,D=out?7:cd,f=add(new THREE.PlaneGeometry(out?16:RX+2,D+TW),out?soto:yukaR,X(RX/2),out?-.002:-.001,-(D+TW)/2,RO,0);f.rotation.x=-Math.PI/2;f.renderOrder=-1;const z=-TW-D;
 if(!out){add(rb(RX+2,2.2,.1,0),kabe,X(RX/2),1.1,z-.05,RO);add(rb(RX+2,.07,.012,0),M('#d9cdb8'),X(RX/2),.035,z+.006,RO,0);
  const e=(y,q)=>{const o=add(new THREE.PlaneGeometry(.30,.40),onim,0,y,z+q,RO,0);for(const a of [-1,1]){const t=add(new THREE.PlaneGeometry(.07,.028),new THREE.MeshStandardMaterial({color:'#8fc3cf',transparent:true,opacity:.85,roughness:.6}),a*.14,y+.195,z+q+.002,RO,0);t.rotation.z=-a*.7}return o};
  if(st.t===1){add(nunoita(1.4,1.4,1),moum,0,.70,z+.004,RO);add(rb(1.42,.035,.02,.006),ki,0,1.41,z+.02,RO);e(.98,.06)}
  else if(st.t===2){const g=new THREE.Group();RO.add(g);g.position.z=z+.45;isu(-.36,g);isu(.36,g);add(nunoita(1.4,.84,1),moum,0,.43,.012,g);const b=add(nunoita(1.4,.5,-1),moum,0,.60,-.045,g);b.rotation.x=0;add(rb(1.4,.012,.075,.005),moum,0,.852,-.016,g);e(.50,.505)}
  else e(1.05,.008)}
 else{add(rb(1.5,.012,1.15,.004),M('#a39f98',.95),0,.004,-TW-.6,RO,0);for(let i=0;i<5;i++){const q=add(new THREE.CylinderGeometry(.27,.29,.016,9),M('#9a9fa8',.95),(i%2?.22:-.18),.006,-1.62-i*.72,RO,0);q.rotation.y=i;q.scale.x=1.35}for(const q of [-1,1])add(rb(1.9,1.0,.10,.02),M('#7d7467',.95),q*1.72,.5,-4.9,RO);add(rb(.14,1.25,.16,.02),M('#8d8374',.95),-.70,.62,-4.9,RO);add(rb(.14,1.25,.16,.02),M('#8d8374',.95),.70,.62,-4.9,RO)}
 if(st.t===3){const t=add(new THREE.CapsuleGeometry(.048,DX1-DX0-.12,8,20),new THREE.MeshStandardMaterial({map:nuno('#e9eef2','#b9c9d6',3),roughness:1}),0,.048,-.05,RO);t.rotation.z=Math.PI/2}
 cam()}
// ---- 家具（計算の箱と同じ場所） ----
const kage=tex(128,128,(g,w)=>{const r=g.createRadialGradient(w/2,w/2,w*.12,w/2,w/2,w/2);r.addColorStop(0,'rgba(38,24,12,.62)');r.addColorStop(.62,'rgba(38,24,12,.30)');r.addColorStop(1,'rgba(38,24,12,0)');g.fillStyle=r;g.fillRect(0,0,w,w)});
{const {SX0,SX1,SY0,SY1,SL,TX0,TX1,TY0,TY1,TL,CX0,CX1,CY}=U,A=new THREE.MeshStandardMaterial({map:nuno('#3d6f73','#2c565a',8),roughness:.95}),A2=new THREE.MeshStandardMaterial({map:nuno('#4b8286','#37686c',8),roughness:.95}),m=(SY0+SY1)/2;
 hako([SX0+.02,SY0+.03,SL,SX1-.01,SY1-.03,.32],A,.02);for(const [a,b] of [[SY0,SY0+.14],[SY1-.14,SY1]])hako([SX0,a,SL,SX1,b,.60],A,.045);hako([SX1-.2,SY0+.08,SL,SX1,SY1-.08,.80],A,.05);
 for(const [a,b] of [[SY0+.143,m-.002],[m+.002,SY1-.143]]){hako([SX0-.005,a,.29,SX1-.16,b,.44],A2,.05);hako([SX1-.36,a+.01,.42,SX1-.15,b-.01,.78],A2,.06)}
 for(const x of [SX0+.04,SX1-.09])for(const y of [SY0+.04,SY1-.09])hako([x,y,0,x+.05,y+.05,SL+.01],ki,.004);
 hako([TX0,TY0,TL,TX1,TY1,.42],ki2,.008);for(let i=0;i<3;i++){const a=TY0+.015+i*.49;hako([TX1,a+.004,TL+.02,TX1+.012,a+.486,.40],M('#a97c4d',.62),.004)}for(const x of [TX0+.02,TX1-.06])for(const y of [TY0+.04,TY1-.08])hako([x,y,0,x+.04,y+.04,TL+.01],ki,.003);
 hako([.15,1.70,.42,.33,2.0,.435],M('#26262a',.5),.004);hako([.215,1.8,.42,.235,1.9,.52],M('#26262a',.5),0);hako([.20,1.3,.49,.245,2.4,1.11],M('#1d1d21',.35),.006);
 hako([.90,1.45,.36,1.40,2.35,.39],ki2,.008);for(const x of [.93,1.33])for(const y of [1.48,2.28])hako([x,y,0,x+.04,y+.04,.365],ki,.004);
 hako([.012,.10,0,.30,.80,1.0],M('#a97c4d',.7),.004);const cs=['#c84a32','#e2a63a','#3f6f8f','#efe6d6','#5b7f55','#8a4f7d'];for(const z of [.06,.38,.70]){hako([.03,.12,z,.302,.78,z+.27],M('#6b4a2d',.8),0);let y=.13;while(y<.74){const w=.018+rn()*.026,h=.17+rn()*.07;hako([.10,y,z,.306,y+w-.002,z+h],M(cs[Math.floor(rn()*6)]),0);y+=w}}
 const g=new THREE.PlaneGeometry(CX1-CX0,HW-.012,140,1),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,.022*Math.sin(p.getX(i)*68)+.008*Math.sin(p.getX(i)*23));g.computeVertexNormals();add(g,new THREE.MeshStandardMaterial({map:nuno('#c9b48a','#a8925f',5),roughness:.95,side:THREE.DoubleSide}),X((CX0+CX1)/2),.012+(HW-.012)/2,CY+.012,naname)}
// 豆の入った枡。投げる所に浮かべる
const masu=new THREE.Group();G.add(masu);{const m=M('#d9b27a',.65),a=.15;for(const q of [-1,1]){add(rb(a,.085,.014,.003),m,0,0,q*(a/2-.007),masu);add(rb(.014,.085,a,.003),m,q*(a/2-.007),0,0,masu)}add(rb(a,.012,a,0),m,0,-.036,0,masu);masu.position.set(0,1.12,1.06)}
// ねこ
const b64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer,cat=new THREE.Group();G.add(cat);
{const g=new THREE.BufferGeometry(),p=new Int16Array(b64(NK.P)),c=new Uint8Array(b64(NK.C)),f=new Float32Array(p.length),k=new Float32Array(c.length),q=new THREE.Color();for(let i=0;i<p.length;i++)f[i]=p[i]/20000;for(let i=0;i<c.length;i+=3){q.setRGB(c[i]/255,c[i+1]/255,c[i+2]/255,THREE.SRGBColorSpace);k[i]=q.r;k[i+1]=q.g;k[i+2]=q.b}
 g.setAttribute('position',new THREE.BufferAttribute(f,3));g.setAttribute('color',new THREE.BufferAttribute(k,3));g.setIndex(new THREE.BufferAttribute(new Uint16Array(b64(NK.I)),1));g.computeVertexNormals();
 const m=add(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95}),0,0,0,cat);m.scale.setScalar(1.35);const s=new THREE.Mesh(new THREE.PlaneGeometry(.82,.76),new THREE.MeshBasicMaterial({map:kage,transparent:true,depthWrite:false,opacity:.8}));s.rotation.x=-Math.PI/2;s.position.y=.004;s.renderOrder=2;cat.add(s);cat.ka=s}
const NE=new THREE.Vector3(X(.66),0,.74),SO=new THREE.Vector3(X(2.16),.445,1.52),hop={a:NE.clone(),b:NE.clone(),t:1};cat.position.copy(NE);cat.rotation.y=2.75;
const ugoku=to=>{if(hop.b.distanceTo(to)<.1)return;hop.a.copy(cat.position);hop.b.copy(to);hop.t=0};
// ---- 豆 ----
const N=100,BM=new THREE.InstancedMesh(new THREE.SphereGeometry(1,14,10),new THREE.MeshStandardMaterial({roughness:.5}),N);BM.castShadow=true;BM.receiveShadow=true;BM.frustumCulled=false;G.add(BM);
const c0=new THREE.Color('#9a560f'),c1=new THREE.Color('#e2330b'),m4=new THREE.Matrix4(),qq=new THREE.Quaternion(),v3=new THREE.Vector3(),s3=new THREE.Vector3(),ex=new THREE.Vector3(1,0,0),vv=new THREE.Vector3();let OOK=3.1;
// 道すじ
const LG=new THREE.Group();G.add(LG);LG.visible=false;const lr1=new THREE.LineBasicMaterial({color:'#f0481c',transparent:true,opacity:.75}),lr0=new THREE.LineBasicMaterial({color:'#8fb4e8',transparent:true,opacity:.55});
let B=[],H=null,t=0,hy=1,run=0,kazu=0,one=0,acc=0,first=[],michi=[];
function junbi(same){H=U.heya(OKU[st.o],st.t);if(!same||!first.length)first=U.hyaku(U.ransu(st.seed),TUYO[st.k],H,N);B=first.map(p=>({...p}));t=0;kazu=one=0;acc=0;michi=B.map(p=>[p.x,p.y,p.z]);LG.clear();hop.t<1||0;ugoku(NE);kaku()}
function susumu(dt){acc+=dt;let n=Math.floor(acc/DT);acc-=n*DT;n=Math.min(n,60);while(n--){t+=DT;for(let i=0;i<N;i++){const p=B[i];if(p.stop)continue;const k=p.kaeri;U.susumu(p,H);if(!k&&p.kaeri){kazu++;if(t<=1)one++}else if(k&&p.y<0&&!p.moto){p.moto=1}}if(Math.round(t/DT)%8===0)for(let i=0;i<N;i++){const p=B[i];if(!p.stop)michi[i].push(p.x,p.y,p.z)}}
 kazu=B.reduce((a,p)=>a+(p.kaeri&&p.y>0?1:0),0);for(const p of B)if(p.kaeri&&p.y>0&&p.z<.3&&hop.b===hop.b&&hop.t>=1&&hop.b.y<.1&&Math.hypot(p.x-.66,p.y-.74)<.30)ugoku(SO);
 if(B.every(p=>p.stop)||t>9){run=0;owari()}}
function kaku(){for(let i=0;i<N;i++){const p=B[i],r=OOK;v3.set(X(p.x),p.z+(r-1)*.0036,p.y);const sp=Math.hypot(p.vx,p.vy,p.vz);if(sp>.9&&!p.stop){qq.setFromUnitVectors(ex,vv.set(p.vx/sp,p.vz/sp,p.vy/sp));s3.set(p.a*r*(1+sp*.42),p.c*r*.92,p.b*r*.92)}else{qq.set(p.q1,p.q3,-p.q2,p.q0);s3.set(p.a*r,p.c*r,p.b*r)}m4.compose(v3,qq,s3);BM.setMatrixAt(i,m4);BM.setColorAt(i,p.kaeri&&p.y>0?c1:c0)}BM.instanceMatrix.needsUpdate=true;BM.instanceColor.needsUpdate=true;tag()}
function sen(){LG.clear();for(const k of [0,1]){const v=[];B.forEach((p,i)=>{if((p.kaeri&&p.y>0?1:0)!==k)return;const a=michi[i];for(let j=0;j+5<a.length;j+=3)v.push(X(a[j]),a[j+2]+.008,a[j+1],X(a[j+3]),a[j+5]+.008,a[j+4])});const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));const l=new THREE.LineSegments(g,k?lr1:lr0);l.frustumCulled=false;LG.add(l)}}
// ---- 見え方 ----
let yoko=0;function cam(){const a=V.clientWidth/V.clientHeight,fv=C.fov*rad/2,fh=Math.atan(Math.tan(fv)*a),cd=Math.min(OKU[st.o],2.6);naname.visible=!yoko;
 let r,d;if(yoko){O.target.set(0,.62,.35-cd/2);r=Math.max(.95/Math.tan(fv),(1.15+cd/2)/Math.tan(fh));d=new THREE.Vector3(1,.13,.0)}else{O.target.set(.02,.22,1.0-cd*.42);const w=2.05,h=1.62+cd*.30;r=Math.max(h/Math.tan(fv),w/Math.tan(fh))+.6;d=new THREE.Vector3(.17,.92,.92)}
 C.position.copy(O.target).addScaledVector(d.normalize(),r);C.updateProjectionMatrix();O.update()}
function size(){const w=V.clientWidth,h=V.clientHeight;R.setPixelRatio(Math.min(devicePixelRatio||1,2));R.setSize(w,h,false);C.aspect=w/h;C.updateProjectionMatrix();OOK=w<560?5.2:4.6;cam();if(B.length)kaku()}
function frame(dt){if(hop.t<1){hop.t=Math.min(1,hop.t+dt*2.1);const u=hop.t,e=u*u*(3-2*u);cat.position.lerpVectors(hop.a,hop.b,e);cat.position.y+=Math.sin(u*Math.PI)*.42;cat.ka.material.opacity=.8*(1-Math.sin(u*Math.PI)*.85)}
 const g=run&&t<.22?Math.min(1,t/.10):run&&t<.6?1-(t-.22)/.38:0;masu.rotation.x=-g*1.15;masu.position.z=1.06-g*.10;O.update();R.render(S,C)}
// ---- 文字と操作 ----
const NM=['そのまま','壁に毛布','いす2つに毛布','丸めたタオル'],TN=['弱く','ふつう','強く'],oku=c=>c>50?'外':String(Math.round(c*100)),hei=()=>HYOU[st.t][st.k][st.o];
const tag=()=>{$('tag').innerHTML=`帰ってきた豆<br><b>${kazu}</b>粒<small>${t.toFixed(1)}秒</small>`};
function owari(){kaku();const c=OKU[st.o];$('re').innerHTML=c>50?'外へ投げた豆は、<em>1粒も帰ってこない</em>':`戸を通った100粒のうち、<span><em>${kazu}粒</em>が部屋へ帰ってきた</span>`;if(yoko){sen();LG.visible=true}ui()}
function ui(){const h=hei(),c=OKU[st.o],m=HYOU[0][st.k][st.o];$('why').textContent=c>50?'玄関のドアやベランダから、外へ投げた時。道に落ちた豆は、ふんで転ぶ人がいるので拾うこと。':`同じ投げ方を200回くり返すと、平均は${Math.round(h)}粒。`+(st.t?`何もしない時の平均は${Math.round(m)}粒。`:`壁に毛布をかけると、平均${Math.round(HYOU[1][st.k][st.o])}粒。`);
 BA.forEach((b,i)=>{const x=HYOU[st.t][st.k][i];b.innerHTML=`${Math.round(x)}<i style="height:${Math.max(3,x/70*88)}px"></i>${oku(OKU[i])}`;b.classList.toggle('on',i===st.o);b.setAttribute('aria-pressed',String(i===st.o));b.setAttribute('aria-label',`${OKU[i]>50?'外へ投げる':'奥行き'+oku(OKU[i])+'cm'}。平均${Math.round(x)}粒`)});
 [...$('to').children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===st.t)));[...$('tu').children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===st.k)))}
const BA=OKU.map((_,i)=>{const b=document.createElement('button');b.type='button';b.onclick=()=>{st.o=i;kae()};$('ba').append(b);return b});
NM.forEach((n,i)=>{const b=document.createElement('button');b.textContent=n;b.onclick=()=>{st.t=i;kae()};$('to').append(b)});
TN.forEach((n,i)=>{const b=document.createElement('button');b.textContent=n;b.onclick=()=>{st.k=i;kae()};$('tu').append(b)});
function nageru(slow,same){if(!same)st.seed=1+Math.floor(Math.random()*1e9);LG.visible=false;hy=slow?.22:1;junbi(same);run=1;$('re').textContent='鬼は外！';ui()}
function kae(){rouka();first=[];nageru(0)}
$('go').onclick=()=>nageru(0);$('sl').onclick=()=>nageru(1,1);$('mi').onclick=()=>{yoko=1-yoko;$('mi').textContent=yoko?'上から見る':'横から見る';$('mi').setAttribute('aria-pressed',String(!!yoko));cam();if(yoko&&!run){sen();LG.visible=true}else LG.visible=false};
const T=window.T={st,oni,junbi,susumu,frame,size,kaku,sen,rouka,C,O,LG,U,cat,hop,masu,get B(){return B},get t(){return t},get kazu(){return kazu},set yoko(v){yoko=v},set run(v){run=v},set ook(v){OOK=v},cam,hold:false,ui};
rouka();st.seed=209;junbi();new ResizeObserver(size).observe(V);size();ui();$('re').textContent='「鬼は外！」を押すと、廊下へ100粒投げます';frame(1);
if(!matchMedia('(prefers-reduced-motion:reduce)').matches)setTimeout(()=>{if(!run&&t===0&&!T.hold){run=1}},1100);
let t0=performance.now();const tick=n=>{const dt=Math.min(.05,(n-t0)/1000);t0=n;if(!T.hold){if(run){susumu(dt*hy);kaku()}frame(dt)}requestAnimationFrame(tick)};requestAnimationFrame(tick);
