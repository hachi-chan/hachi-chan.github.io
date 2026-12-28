import * as THREE from 'three';
import {OrbitControls} from '../hajime/lib/jsm/controls/OrbitControls.js';
import {RoundedBoxGeometry} from '../hajime/lib/jsm/geometries/RoundedBoxGeometry.js';
import {TOWN,D,EYE,day,md,hiru,jikan,kikan} from './taiyo.js';
import * as NK from './neko.js';
const $=i=>document.getElementById(i),V=$('v'),st={town:'東京',k:4,n:day(3,1)};
const W=3.3,DP=4.3,H=2.45,WW=1.75,WH=2.05,rad=Math.PI/180;
// ---- 描く道具 ----
const R=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.12;V.prepend(R.domElement);
const S=new THREE.Scene(),C=new THREE.PerspectiveCamera(30,1,.1,80),O=new OrbitControls(C,R.domElement);
O.enablePan=false;O.enableZoom=false;O.enableDamping=true;O.dampingFactor=.1;O.minPolarAngle=.5;O.maxPolarAngle=1.42;O.minAzimuthAngle=-.02;O.maxAzimuthAngle=1.25;O.rotateSpeed=.6;
const hemi=new THREE.HemisphereLight(0xe6efff,0xb79a78,1.5);S.add(hemi);const fill=new THREE.DirectionalLight(0xfff2e2,.55);fill.position.set(3,4,5);S.add(fill);
const sun=new THREE.DirectionalLight(0xffe6b4,5.2);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0004;sun.shadow.normalBias=.012;sun.shadow.radius=2.2;{const c=sun.shadow.camera;c.left=-3.2;c.right=3.2;c.top=3.4;c.bottom=-3.4;c.near=1;c.far=70}S.add(sun,sun.target);
const bounce=new THREE.PointLight(0xffc98a,0,5,1.6);S.add(bounce);
const M=(c,r=.85,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:r,...o});
const G=new THREE.Group();S.add(G);
const add=(g,m,x=0,y=0,z=0,p=G,cs=1,rs=1)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=!!cs;o.receiveShadow=!!rs;p.add(o);return o};
const box=(w,h,d,r=.015)=>r?new RoundedBoxGeometry(w,h,d,3,Math.min(r,w/2.01,h/2.01,d/2.01)):new THREE.BoxGeometry(w,h,d);
const tex=(w,h,f,rx=1,ry=1)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=8;return t};
let sd=7;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;
const wood=tex(1024,1024,(g,w,h)=>{const n=11,b=w/n;for(let i=0;i<n;i++){let y=-rn()*h*.6;while(y<h){const L=h*(.45+rn()*.35),l=58+rn()*9;g.fillStyle=`hsl(${27+rn()*4},${40+rn()*8}%,${l}%)`;g.fillRect(i*b,y,b,L);for(let k=0;k<16;k++){g.strokeStyle=`rgba(96,56,24,${.05+rn()*.09})`;g.lineWidth=.6+rn()*1.6;const x=i*b+rn()*b;g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+rn()*8-4,y+L*.3,x+rn()*8-4,y+L*.7,x+rn()*6-3,y+L);g.stroke()}g.fillStyle='rgba(60,34,14,.5)';g.fillRect(i*b,y+L-1.6,b,1.6);y+=L}g.fillStyle='rgba(60,34,14,.42)';g.fillRect(i*b,0,1.5,h)}});
const nuno=(c1,c2)=>tex(128,128,(g,w,h)=>{g.fillStyle=c1;g.fillRect(0,0,w,h);for(let i=0;i<2600;i++){g.fillStyle=i%2?c2:'rgba(255,255,255,.10)';g.globalAlpha=.25;g.fillRect(rn()*w,rn()*h,2,1)}},6,6);
// ---- 部屋 ----
const kabe=M('#efe8da',.95),waku=M('#d8dade',.45,{metalness:.25}),kiri=new THREE.MeshBasicMaterial({color:'#6e5b4a'}),hid=new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false,side:THREE.DoubleSide});
{const f=add(new THREE.PlaneGeometry(W,DP),new THREE.MeshStandardMaterial({map:wood,roughness:.55}),0,0,0,G,0);f.rotation.x=-Math.PI/2;
 const s=new THREE.Shape([[-W/2,0],[W/2,0],[W/2,H],[-W/2,H]].map(p=>new THREE.Vector2(...p)));s.holes.push(new THREE.Path([[-WW/2,.02],[-WW/2,WH],[WW/2,WH],[WW/2,.02]].map(p=>new THREE.Vector2(...p))));
 const b=add(new THREE.ExtrudeGeometry(s,{depth:.12,bevelEnabled:false}),kabe,0,0,-DP/2-.12);
 const l=add(new THREE.PlaneGeometry(DP,H),kabe,-W/2,H/2,0,G,0);l.rotation.y=Math.PI/2;
 // 見えないけれど、日をさえぎる天井と壁
 const c=add(new THREE.PlaneGeometry(W+2,DP+1),hid,0,H,.38,G,1,0);c.rotation.x=Math.PI/2;for(const q of [-1,1]){const e=add(new THREE.PlaneGeometry(DP+1,H),hid,q*(W/2+.02),H/2,.3,G,1,0);e.rotation.y=Math.PI/2}
 const t=.1;for(const [w,h,d,x,y,z] of [[W+t*2,.05,.12,0,H+.025,-DP/2-.06],[t,.05,DP+t,-W/2-t/2,H+.025,0],[t,H+.1,.12,W/2+t/2,H/2,-DP/2-.06],[t,H+.1,t,-W/2-t/2,H/2,DP/2+t/2],[W+t*2,.14,t,0,-.07,DP/2+t/2],[t,.14,DP+t*2,W/2+t/2,-.07,0]])add(box(w,h,d,0),kiri,x,y,z,G,0,0);
 for(const [w,h,x,y] of [[WW,.05,0,.045],[WW,.05,0,WH-.02],[.05,WH,-WW/2+.025,WH/2],[.05,WH,WW/2-.025,WH/2],[.07,WH,.02,WH/2]])add(box(w,h,.06,.006),waku,x,y,-DP/2-.05);
 add(new THREE.PlaneGeometry(WW,WH),new THREE.MeshBasicMaterial({color:'#cfe6f5',transparent:true,opacity:.10,depthWrite:false}),0,WH/2,-DP/2-.08,G,0,0);
 add(box(WW+.7,.03,.03,.012),M('#5a3d28',.5),0,WH+.1,-DP/2+.09);
 const cu=new THREE.MeshStandardMaterial({color:'#7d5236',roughness:.95,side:THREE.DoubleSide});for(const q of [-1,1]){const g=new THREE.PlaneGeometry(.34,WH+.05,60,1),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,Math.sin((p.getX(i)/.34+.5)*Math.PI*2*5)*.035);g.computeVertexNormals();add(g,cu,q*(WW/2+.12),WH/2+.06,-DP/2+.09)}
 add(box(.05,.09,DP,.004),M('#e2d9c8',.8),-W/2+.012,.045,0,G,0);}
// 壁の絵（日の出のもよう）
{const e=tex(300,400,(g,w,h)=>{g.fillStyle='#f6efe0';g.fillRect(0,0,w,h);g.fillStyle='#e58a3c';g.beginPath();g.arc(w/2,h*.47,72,0,7);g.fill();for(const [y,c] of [[.56,'#3f6f8f'],[.68,'#2f5571'],[.80,'#22405a']]){g.fillStyle=c;g.beginPath();g.moveTo(26,h*y);g.quadraticCurveTo(w*.3,h*(y-.07),w*.55,h*y);g.quadraticCurveTo(w*.8,h*(y+.06),w-26,h*(y-.02));g.lineTo(w-26,h-26);g.lineTo(26,h-26);g.fill()}}),f=add(box(.02,.72,.54,.006),M('#8a6340',.6),-W/2+.012,1.52,.72,G,0,1),q=add(new THREE.PlaneGeometry(.48,.64),new THREE.MeshStandardMaterial({map:e,roughness:.9}),-W/2+.024,1.52,.72,G,0,1);q.rotation.y=Math.PI/2}
// 家具
const kage=tex(128,128,(g,w)=>{const r=g.createRadialGradient(w/2,w/2,w*.12,w/2,w/2,w/2);r.addColorStop(0,'rgba(38,24,12,.62)');r.addColorStop(.62,'rgba(38,24,12,.30)');r.addColorStop(1,'rgba(38,24,12,0)');g.fillStyle=r;g.fillRect(0,0,w,w)}),blob=(x,z,w,d,y=.004,o=1)=>{const m=add(new THREE.PlaneGeometry(w,d),new THREE.MeshBasicMaterial({map:kage,transparent:true,depthWrite:false,opacity:o}),x,y,z,G,0,0);m.rotation.x=-Math.PI/2;m.renderOrder=1;return m};
{const ki=M('#a87a4c',.6),B=new THREE.Group();G.add(B);B.position.set(-W/2+.54,0,DP/2-1.1);blob(-W/2+.56,DP/2-1.08,1.5,2.5);
 add(box(1.0,.24,2.02),ki,0,.14,0,B);add(box(.96,.17,1.96,.07),M('#f6f1e7',.95),0,.34,0,B);
 const fu=new RoundedBoxGeometry(1.04,.12,1.36,8,.055),p=fu.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),y=p.getY(i);if(y>0)p.setY(i,y+.012*Math.sin(x*9+z*3)+.010*Math.sin(z*11-x*4))}fu.computeVertexNormals();
 add(fu,new THREE.MeshStandardMaterial({map:nuno('#3f618c','#2f4d74'),roughness:.95}),0,.455,-.30,B);add(box(.62,.12,.36,.06),M('#fffaf0',.95),0,.47,.72,B);
 const T=new THREE.Group();G.add(T);T.position.set(W/2-.34,0,.35);blob(W/2-.32,.35,.8,1.5);add(box(.36,.62,1.1),ki,0,.32,0,T);for(const y of [.2,.42])add(box(.02,.02,1.0,0),M('#6d4a2a'),-.175,y,0,T);
 const cs=['#c84a32','#e2a63a','#3f6f8f','#efe6d6','#5b7f55','#8a4f7d'];let z=-.46;for(let i=0;i<13;i++){const w=.025+rn()*.03,h=.13+rn()*.05;add(box(.02,h,w-.003,.002),M(cs[Math.floor(rn()*6)]),-.182,.215+h/2,z+w/2,T);z+=w+.002}
 add(new THREE.CylinderGeometry(.085,.065,.14,28),M('#c9764a',.8),0,.70,-.3,T);const ha=M('#4c7d44',.7,{side:THREE.DoubleSide});for(let i=0;i<17;i++){const g=new THREE.PlaneGeometry(.05,.34,1,8),p=g.attributes.position;for(let k=0;k<p.count;k++){const v=(p.getY(k)+.17)/.34;p.setXYZ(k,p.getX(k)*(1-v*.85),Math.sin(v*1.5)*.26,v*v*.2)}g.computeVertexNormals();const o=add(g,ha,0,.75,-.3,T);o.rotation.y=i*2.4;o.scale.setScalar(.75+rn()*.4)}
 const rg=add(new THREE.CylinderGeometry(.62,.62,.014,64),new THREE.MeshStandardMaterial({map:nuno('#d8cdb6','#c6b898'),roughness:1}),.42,.008,1.25,G,0);
 blob(.42,1.25,.95,.95,.018,.8);add(new THREE.CylinderGeometry(.34,.34,.03,48),ki,.42,.34,1.25);for(let i=0;i<3;i++){const a=i*2.09+.4,l=add(new THREE.CylinderGeometry(.014,.018,.33,14),ki,.42+Math.cos(a)*.24,.165,1.25+Math.sin(a)*.24);}
 add(new THREE.CylinderGeometry(.036,.031,.075,24),M('#f7f2e8',.4),.52,.393,1.2);}
// ねこ
const b64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer,cat=new THREE.Group();G.add(cat);
{const g=new THREE.BufferGeometry(),p=new Int16Array(b64(NK.P)),c=new Uint8Array(b64(NK.C)),f=new Float32Array(p.length),k=new Float32Array(c.length),q=new THREE.Color();for(let i=0;i<p.length;i++)f[i]=p[i]/20000;for(let i=0;i<c.length;i+=3){q.setRGB(c[i]/255,c[i+1]/255,c[i+2]/255,THREE.SRGBColorSpace);k[i]=q.r;k[i+1]=q.g;k[i+2]=q.b}
 g.setAttribute('position',new THREE.BufferAttribute(f,3));g.setAttribute('color',new THREE.BufferAttribute(k,3));g.setIndex(new THREE.BufferAttribute(new Uint16Array(b64(NK.I)),1));g.computeVertexNormals();
 const m=add(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95}),0,0,0,cat);m.scale.setScalar(1.52);const s=new THREE.Mesh(new THREE.PlaneGeometry(.92,.86),new THREE.MeshBasicMaterial({map:kage,transparent:true,depthWrite:false,opacity:.8}));s.rotation.x=-Math.PI/2;s.position.y=.004;s.renderOrder=2;cat.add(s);cat.ka=s}
// ---- 向かいの建物 ----
const TATE=new THREE.Group();S.add(TATE);{const m=M('#c9b7a0',.95),b=add(new THREE.BoxGeometry(1,1,1),m,0,0,0,TATE,1,0);TATE.b=b;TATE.w=[];const gl=M('#54708c',.25,{metalness:.1}),fr=M('#f3f0ea',.6);for(let j=0;j<9;j++)for(let i=-3;i<=3;i++){const g=new THREE.Group();add(new THREE.BoxGeometry(1.16,1.26,.05),fr,0,0,0,g,0,0);add(new THREE.BoxGeometry(1.0,1.1,.06),gl,0,0,.01,g,0,0);add(new THREE.BoxGeometry(.05,1.1,.08),fr,0,0,.01,g,0,0);g.userData={i,j};TATE.add(g);TATE.w.push(g)}
 TATE.r=add(new THREE.BoxGeometry(1,.16,.3),M('#8b7a68'),0,0,0,TATE,1,0)}
{const g=add(new THREE.PlaneGeometry(17,D+5),new THREE.MeshBasicMaterial({color:'#d9d1c0',transparent:true,depthWrite:false,alphaMap:tex(256,64,(g,w,h)=>{const q=g.createLinearGradient(0,0,w,0);q.addColorStop(0,'#000');q.addColorStop(.2,'#fff');q.addColorStop(.8,'#fff');q.addColorStop(1,'#000');g.fillStyle=q;g.fillRect(0,0,w,h);const v=g.createLinearGradient(0,h*.55,0,h);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'#000');g.fillStyle=v;g.fillRect(0,0,w,h)})}),0,-2.9,-DP/2-D/2+1.2,TATE,0,0);g.rotation.x=-Math.PI/2;g.renderOrder=-2;const l=add(new THREE.PlaneGeometry(17,.12),new THREE.MeshBasicMaterial({color:'#f4f0e6'}),0,-2.88,-DP/2-D+1.5,TATE,0,0);l.rotation.x=-Math.PI/2;l.scale.x=.6}
// 道の木。葉の色と量で、季節が分かる（日をさえぎる計算には入れない）
const KI=new THREE.Group(),LN=900,LF=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.098,0),new THREE.MeshStandardMaterial({roughness:.9,flatShading:true}),LN);{TATE.add(KI);KI.position.set(2.95,-2.9,-DP/2-2.5);const b=M('#6b5140',.95),sg=(a,z,r1,r2)=>{const v=z.clone().sub(a),o=add(new THREE.CylinderGeometry(r2,r1,v.length(),7),b,0,0,0,KI,0,0);o.position.copy(a).addScaledVector(v,.5);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize())},v=(...q)=>new THREE.Vector3(...q);sg(v(0,0,0),v(.04,2.0,0),.12,.085);LF.pt=[];
 for(let i=0;i<9;i++){const a=i*2.4,k=.62+rn()*.35,p=v(.04,1.55+rn()*.5,0),q=v(Math.cos(a)*k,2.7+rn()*.75,Math.sin(a)*k);sg(p,q,.05,.022);for(let j=0;j<3;j++){const e=q.clone().add(v(rn()-.5,.15+rn()*.5,rn()-.5).multiplyScalar(.8));sg(p.clone().lerp(q,.55+rn()*.45),e,.018,.008);LF.pt.push(e)}LF.pt.push(q)}
 LF.dat=[...Array(LN)].map(()=>{const c=LF.pt[Math.floor(rn()*LF.pt.length)],o=v(rn()-.5,rn()-.5,rn()-.5).multiplyScalar(.95).add(c);return {p:o,s:.6+rn()*.75,k:rn(),t:rn(),e:new THREE.Euler(rn()*6,rn()*6,0)}});LF.frustumCulled=false;KI.add(LF)}
const KIS=[[1,0,'#e9a9bd'],[78,0,'#e9a9bd'],[92,1,'#f3b9ca'],[102,.95,'#f3b9ca'],[118,.9,'#a9cf7c'],[150,1.05,'#6fa552'],[262,1.05,'#5f9346'],[300,1,'#d9a03a'],[322,.9,'#cf6a2c'],[342,0,'#b85a2a'],[366,0,'#b85a2a']];
function ki(n){let i=0;while(i<KIS.length-2&&n>=KIS[i+1][0])i++;const [a,sa,ca]=KIS[i],[b,sb,cb]=KIS[i+1],t=(n-a)/(b-a),w=sa+(sb-sa)*t,m=new THREE.Matrix4(),q=new THREE.Quaternion(),c0=new THREE.Color(ca).lerp(new THREE.Color(cb),t),c=new THREE.Color(),z=new THREE.Vector3();LF.visible=w>.01;LF.dat.forEach((d,j)=>{const e=Math.max(0,Math.min(1,(w-d.t*.75)/.25))*d.s;m.compose(d.p,q.setFromEuler(d.e),z.setScalar(Math.max(.0001,e)));LF.setMatrixAt(j,m);LF.setColorAt(j,c.copy(c0).multiplyScalar(.82+d.k*.32))});LF.instanceMatrix.needsUpdate=true;if(LF.instanceColor)LF.instanceColor.needsUpdate=true}
function tate(k){const h=EYE+D*Math.tan(Math.min(k*10,80)*rad),z=-DP/2-D,w=17,bt=-2.9;TATE.b.scale.set(w,h-bt,5);TATE.b.position.set(0,(h+bt)/2,z-2.5);TATE.r.scale.set(w+.1,1,1);TATE.r.position.set(0,h-.08,z+.0);for(const g of TATE.w){const {i,j}=g.userData,y=h-1.35-j*2.75;g.position.set(i*2.35+.4,y,z+.03);g.visible=y>bt}return h}
// ---- 光のすじ ----
const BG=new THREE.BufferGeometry();BG.setAttribute('position',new THREE.BufferAttribute(new Float32Array(16*3),3));BG.setAttribute('al',new THREE.BufferAttribute(new Float32Array(16),1));
const beam=new THREE.Mesh(BG,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{o:{value:1}},vertexShader:'attribute float al;varying float a;void main(){a=al;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float a;uniform float o;void main(){gl_FragColor=vec4(1.,.86,.52,a*o);}'}));beam.frustumCulled=false;beam.renderOrder=4;S.add(beam);BG.setIndex([0,1,5,0,5,4, 1,2,6,1,6,5, 2,3,7,2,7,6, 3,0,4,3,4,7, 8,9,13,8,13,12, 9,10,14,9,14,13, 10,11,15,10,15,14, 11,8,12,11,12,15]);
// 昼の日が、床のどこに届くか。窓の下の端 y0 と上の端 y1 のあいだだけ、日が通る
function hi(alt,h){const t=Math.tan(alt*rad),y0=Math.max(.05,h-D*t),y1=WH-.03;if(y1-y0<.02)return null;return {y0,y1,z0:-DP/2+y0/t,z1:-DP/2+y1/t,t}}
let P=null,aim=new THREE.Vector3(),hop={a:new THREE.Vector3(),b:new THREE.Vector3(),t:1};
const NE=new THREE.Vector3(-W/2+.56,.515,DP/2-1.45);
function state(jump){const alt=hiru(st.town,st.n),h=tate(st.k);P=hi(alt,h);
 sun.position.set(0,Math.sin(alt*rad)*34,-Math.cos(alt*rad)*34).add(sun.target.position.set(0,.6,-.6));sun.intensity=P?5.4:5.4;
 const a=P?Math.min(1,(P.z1-P.z0)/.42):0;st.li=a;
 if(P){const p=BG.attributes.position,q=BG.attributes.al,x=WW/2-.05,z=-DP/2,t=P.t,L=6.4;const w=[[-x,P.y0],[x,P.y0],[x,P.y1],[-x,P.y1]];w.forEach(([X,Y],i)=>{p.setXYZ(i,X,Y,z);p.setXYZ(i+4,X,.006,z+Y/t);p.setXYZ(i+8,X,Y,z);p.setXYZ(i+12,X,Y+t*L,z-L);q.setX(i,.20);q.setX(i+4,.05);q.setX(i+8,.20);q.setX(i+12,0)});p.needsUpdate=q.needsUpdate=true}
 beam.visible=!!P;ki(st.n);
 const ok=P&&P.z1-P.z0>.42;const to=ok?new THREE.Vector3(.12,0,Math.max(-DP/2+.36,Math.min((P.z0+P.z1)/2,DP/2-1.9))):NE;st.ok=ok;
 if(jump){hop.t=1;cat.position.copy(to);hop.b.copy(to)}else if(hop.b.distanceTo(to)>.34||(hop.b.y>.3)!==(to.y>.3)){hop.a.copy(cat.position);hop.b.copy(to);hop.t=0}else if(hop.t>=1){hop.b.copy(to)}
 ui()}
// ---- 見え方 ----
function cam(){const a=V.clientWidth/V.clientHeight,fv=C.fov*rad/2,fh=Math.atan(Math.tan(fv)*a),d=2.62/Math.sin(Math.min(fv,fh*1.02));O.target.set(-.02,.98,-.12);const v=C.position.clone().sub(O.target);if(!cam.on){v.set(Math.sin(.50)*Math.cos(.44),Math.sin(.44),Math.cos(.50)*Math.cos(.44));cam.on=1}v.setLength(d);C.position.copy(O.target).add(v);O.update()}
function size(){const w=V.clientWidth,h=V.clientHeight;R.setPixelRatio(Math.min(devicePixelRatio||1,2));R.setSize(w,h,false);C.aspect=w/h;C.updateProjectionMatrix();cam()}
let ls=0;function frame(dt){ls+=(st.li-ls)*Math.min(1,dt*5);hemi.intensity=1.25+ls*.75;fill.intensity=.35+ls*.45;bounce.intensity=ls*3.2;if(P)bounce.position.set(0,.5,(P.z0+P.z1)/2);beam.material.uniforms.o.value=1;
 if(hop.t<1){hop.t=Math.min(1,hop.t+dt*1.7);const t=hop.t,e=t*t*(3-2*t);cat.position.lerpVectors(hop.a,hop.b,e);cat.position.y+=Math.sin(t*Math.PI)*.34;cat.ka.material.opacity=.8*(1-Math.sin(t*Math.PI)*.8)}else{cat.position.lerp(hop.b,Math.min(1,dt*3));cat.ka.material.opacity=.8}
 const ry=st.ok?-.05:.55;cat.rotation.y+=(Math.PI+ry-cat.rotation.y)*Math.min(1,dt*4);O.update();R.render(S,C)}
// ---- 文字と操作 ----
const BA=[...Array(12)].map((_,i)=>{const b=document.createElement('button');b.type='button';b.onclick=()=>{stop();st.n=day(i+1,15);state()};$('ba').append(b);return b});
for(const t in TOWN){const b=document.createElement('button');b.textContent=t;b.onclick=()=>{st.town=t;state()};$('to').append(b)}
const han=x=>x<1?`${Math.round(x*60)}分`:`${Math.floor(x+.001)}時間${Math.round((x%1)*2)===1?'半':''}`,K=k=>String(k);
const jp=n=>{const [m,d]=md(n);return `${m}月${d}日`};
let bk='';function ui(){const j=Math.round(jikan(st.town,st.n,st.k)/60*2)/2,[m,d]=md(st.n);$('tag').innerHTML=`${jp(st.n)}${m===12&&d===22?'（冬至）':''}の昼<small>${j?`この日、日がさすのは${han(j)}`:P?'この日は、細い日なたが少しだけ':'この日、日はささない'}</small>`;$('ku').textContent=K(st.k);$('dy').value=st.n;
 const q=kikan(st.town,st.k);$('re').innerHTML=!q?'冬至の昼も、<em>日が入る</em>':q.n>=364?'1年じゅう、昼の日が<em>入らない</em>':`昼の日が<em>入らない</em>のは、<br><span>${q.a[0]}月${q.a[1]}日ごろ〜${q.b[0]}月${q.b[1]}日ごろ</span>`;
 const al=hiru(st.town,st.n),A=(al/10).toFixed(1);$('why').textContent=`${jp(st.n)}の昼の太陽の高さは、こぶしで${A}。屋根は${K(st.k)}なので、${al>st.k*10?'屋根の上に出る。':'屋根にかくれる。'}`;
 const key=st.town+st.k;if(key!==bk){bk=key;BA.forEach((b,i)=>{const x=jikan(st.town,day(i+1,15),st.k)/60,yo=hiru(st.town,day(i+1,15))<=st.k*10;b.className=yo?'y':'';b.innerHTML=`${x<.05?'0':x.toFixed(x<9.95?0:0)}<i style="height:${Math.max(3,x/12*104)}px"></i>${i+1}月`;b.setAttribute('aria-label',`${i+1}月 ${han(x)}`)});document.querySelectorAll('#to button').forEach(b=>b.setAttribute('aria-pressed',String(b.textContent===st.town)))}
 BA.forEach((b,i)=>b.classList.toggle('on',i+1===m))}
$('mi').onclick=()=>{st.k=Math.max(1,st.k-.5);state()};$('pl').onclick=()=>{st.k=Math.min(8,st.k+.5);state()};$('dy').oninput=e=>{stop();st.n=+e.target.value;state()};
let run=0;const stop=()=>{run=0;$('go').textContent='▶ 1年を回す'};$('go').onclick=()=>{if(run)stop();else{run=1;$('go').textContent='■ 止める'}};
const T=window.T={st,state,frame,size,C,O,hold:false,go(m,d){st.n=day(m,d);state(true)}};
new ResizeObserver(size).observe(V);size();state(true);frame(1);
let t0=performance.now(),acc=0;const tick=t=>{const dt=Math.min(.05,(t-t0)/1000);t0=t;if(!T.hold){if(run){acc+=dt*26;if(acc>=1){st.n=(st.n-1+Math.floor(acc))%365+1;acc%=1;state()}}frame(dt)}requestAnimationFrame(tick)};requestAnimationFrame(tick);
