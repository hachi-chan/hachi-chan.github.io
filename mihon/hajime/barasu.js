// 見本の3Dを、部品にばらして見せる。見本のコードは変えず、開く時に外から足す
import * as THREE from 'three';
const s=window.__s,cam=window.__c,ctl=window.__o,N=window.__n||'';
const [HIRO,SUKI]={'7_heya':[1.25,1.05],'11_bara':[1.35,.95],'4_te':[1.35,1.1],'3_shiba':[1.7,1.42],'10_kyoryu':[1.6,1.3]}[N]||[1.6,1.2];
const KIRU={'12_banana':{cols:60,rows:140,n:13,flesh:'#f8efcd'},'14_ringo_wagiri':{cols:128,rows:150,n:8,flesh:'#fbf0cf',stack:.2}};
const V=()=>new THREE.Vector3();
// 輪切り: 輪をならべた面を、何枚かに分けて、切り口にふたをする
function kiru(m,q){
 const G=m.geometry,ura=G.index.getX(1)===G.index.getX(0)+1,P=G.attributes.position,C=G.attributes.color,NN=G.attributes.normal,W=q.cols+1,out=[],B=[0];
 if(q.stack){ // 高さでそろえて切る（りんご）。くぼみは、いちばん上と下の1枚に入れる
  let lo=0;for(let i=1;i<=q.rows;i++)if(P.getY(i*W)<P.getY(lo*W))lo=i;
  let hi=lo;for(let i=lo;i<=q.rows;i++)if(P.getY(i*W)>P.getY(hi*W))hi=i;
  const y0=P.getY(lo*W),y1=1.27;for(let k=1;k<q.n;k++){const y=y0+(y1-y0)*k/(q.n-1)*.98+.02;let b=lo;while(b<hi&&P.getY(b*W)<y)b++;B.push(b)}
 }else for(let k=1;k<q.n;k++)B.push(Math.round(q.rows*(.07+.86*(k-1)/(q.n-2))));
 B.push(q.rows);
 const fm=new THREE.MeshStandardMaterial({color:q.flesh,roughness:.75,side:THREE.DoubleSide});
 for(let k=0;k<q.n;k++){const a=B[k],b=B[k+1],p=[],c=[],n=[],I=[];
  for(let i=a;i<=b;i++)for(let j=0;j<W;j++){const v=i*W+j;p.push(P.getX(v),P.getY(v),P.getZ(v));c.push(C.getX(v),C.getY(v),C.getZ(v));n.push(NN.getX(v),NN.getY(v),NN.getZ(v))}
  for(let i=0;i<b-a;i++)for(let j=0;j<q.cols;j++){const u=i*W+j,w=u+W;ura?I.push(u,u+1,w,u+1,w+1,w):I.push(u,w,u+1,u+1,w,w+1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setIndex(I);
  const e=new THREE.Mesh(g,m.material);e.castShadow=e.receiveShadow=true;
  for(const i of [k>0?a:-1,k<q.n-1?b:-1])if(i>=0){const z=V(),r=[];for(let j=0;j<q.cols;j++){const v=V().fromBufferAttribute(P,i*W+j);r.push(v);z.add(v)}z.divideScalar(q.cols);
   const cp=[z.x,z.y,z.z];r.concat(r[0]).forEach(v=>cp.push(v.x,v.y,v.z));const ci=[];for(let j=1;j<=q.cols;j++)ci.push(0,j,j+1);const h=new THREE.BufferGeometry();h.setAttribute('position',new THREE.Float32BufferAttribute(cp,3));h.setIndex(ci);h.computeVertexNormals();
   const f=new THREE.Mesh(h,fm);f.userData.futa=1;f.receiveShadow=true;e.add(f)}
  m.parent.add(e);out.push(e)}
 m.visible=false;m.userData.nashi=1;return out}
const isGround=m=>{const t=m.geometry.type,p=m.geometry.parameters||{};return (t==='CircleGeometry'&&p.radius>3)||(t==='CylinderGeometry'&&p.radiusTop>3)||(N==='7_heya'&&m.parent===s)};
s.updateMatrixWorld(true);
const all=[];s.traverse(m=>{if(m.isMesh&&!isGround(m))all.push(m)});
let sl=[],q=KIRU[N];
if(q){const big=all.reduce((a,b)=>b.geometry.attributes.position.count>a.geometry.attributes.position.count?b:a);sl=kiru(big,q);all.splice(all.indexOf(big),1);s.updateMatrixWorld(true)}
const info=m=>{const b=new THREE.Box3().setFromObject(m),h=b.getSize(V()).multiplyScalar(.5);return {m,p:b.getCenter(V()),h,base:m.position.clone(),off:V()}};
const L=all.map(info),S=sl.map(info);
if(S.length){
 // 切った物は、ならびのまま間をあける。ほかの部品は、いちばん近い1枚についていく
 const c=V();S.forEach(a=>c.add(a.p));c.divideScalar(S.length);
 S.forEach((a,k)=>{if(q.stack)a.off.set(0,k*q.stack,0);else a.off.copy(a.p).sub(c).multiplyScalar(.62).setY((a.p.y-c.y)*.62+.42)});
 for(const a of L){let best=S[0],d=1e9;for(const e of S){const w=q.stack?(e===S[S.length-1]?0:1):e.p.distanceTo(a.p);if(w<d){d=w;best=e}}a.off.copy(best.off)}
}else{
 // ふつうの部品は、まん中から広げて、重ならなくなるまで押し合わせる
 const c=V();L.forEach(a=>c.add(a.p));c.divideScalar(L.length||1);
 const T=L.map((a,i)=>{const g=Math.cbrt(Math.max(1e-6,a.h.x*a.h.y*a.h.z)),t=a.p.clone().sub(c).multiplyScalar(HIRO).add(c);t.x+=1e-3*Math.sin(i*7.1);t.z+=1e-3*Math.cos(i*3.7);return {t,g:Math.max(g,.38*Math.max(a.h.x,a.h.y,a.h.z))*SUKI,h:a.h}});
 for(let n=0;n<200;n++){for(let i=0;i<T.length;i++)for(let j=i+1;j<T.length;j++){const a=T[i],b=T[j],v=b.t.clone().sub(a.t),d=v.length()||1e-4,w=a.g+b.g-d;if(w>0){v.multiplyScalar(w/d);const f=a.g/(a.g+b.g);b.t.addScaledVector(v,f*.5);a.t.addScaledVector(v,-(1-f)*.5)}}
  for(const a of T)if(a.t.y<a.h.y+.02)a.t.y=a.h.y+.02}
 L.forEach((a,i)=>a.off.copy(T[i].t).sub(a.p))}
// 広がった分だけ、カメラを引く
const maru=k=>{const b=new THREE.Box3();for(const a of [...L,...S]){const p=a.p.clone().addScaledVector(a.off,k);b.expandByPoint(p.clone().sub(a.h));b.expandByPoint(p.clone().add(a.h))}return b.getBoundingSphere(new THREE.Sphere())};
const m0=maru(0),m1=maru(1),FAR=N==='7_heya'?.12:Math.min(1.1,Math.max(0,m1.radius/m0.radius-1)),UP=N==='7_heya'?0:m1.center.y-m0.center.y;
let v0=0;const hiku=()=>{if(!cam||!ctl)return;const d=cam.position.clone().sub(ctl.target);ctl.maxDistance=60;ctl.target.y+=UP*(v-v0);cam.position.copy(ctl.target).addScaledVector(d,(1+FAR*v)/(1+FAR*v0));v0=v;ctl.update()};
let v=0;const Q=new THREE.Quaternion(),Z=V(),K=V();
const put=()=>{for(const a of [...L,...S]){const r=a.m.parent;r.updateWorldMatrix(true,false);r.matrixWorld.decompose(K,Q,Z);a.m.position.copy(a.off).multiplyScalar(v*(a.w??1)).applyQuaternion(Q.invert()).divide(Z).add(a.base)}};
const E=t=>t*t*(3-2*t);
const n=S.length||L.length,box=document.createElement('div');
box.innerHTML='<label for="brs">ばらす</label><input id="brs" type="range" min="0" max="100" value="0"><b>'+(S.length?'輪切り '+S.length+'枚':'部品 '+n+'個')+'</b>';
box.style.cssText='position:fixed;left:50%;top:12px;transform:translateX(-50%);display:flex;align-items:center;gap:10px;background:rgba(255,255,255,.92);border-radius:99px;padding:8px 16px;font:14px/1.4 "Hiragino Sans","Noto Sans JP",sans-serif;color:#26221c;white-space:nowrap;z-index:5';
const i=box.querySelector('input');i.style.cssText='width:min(38vw,190px);height:26px;margin:0;accent-color:#dc3a12';
i.oninput=()=>{v=E(i.value/100);put();hiku()};document.body.append(box);
window.BR={n,box,L,S,put,set(x){v=E(x);i.value=x*100;put();hiku()}};
let t0=0;(function loop(t){if(v>0)put();requestAnimationFrame(loop)})();
