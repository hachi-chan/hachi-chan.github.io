// 写真のような部屋に置いただるま。形・色・部屋の光は、Blenderで計算して1度だけ書き出したもの。
// ここでは、その部屋の光を使って、指で回る立体をその場で描く。
import * as THREE from 'three';
const B=new URL('.',import.meta.url).href,TAU=Math.PI*2,rad=d=>d*Math.PI/180,clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),sst=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const G=await(await fetch(B+'kazu.json')).json();                       // 形の数字（網の数、まわりの割りふり）
const wrap=document.getElementById('w'),ita=document.getElementById('ita');
const r=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});r.toneMapping=THREE.NoToneMapping;r.outputColorSpace=THREE.LinearSRGBColorSpace;wrap.append(r.domElement);
const s=new THREE.Scene(),cam=new THREE.PerspectiveCamera(G.fov,1,.2,6);cam.position.set(G.loc[0],G.loc[2],-G.loc[1]);cam.lookAt(G.at[0],G.at[2],-G.at[1]);
const img=u=>new Promise((ok,ng)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=ng;i.src=B+u});
const lo=r.capabilities.maxTextureSize<8192||(navigator.deviceMemory||8)<4||(matchMedia('(pointer:coarse)').matches&&Math.min(screen.width,screen.height)<600);  // スマホでは、絵を半分の大きさにする（それでも画面より細かい）
const han=i=>{if(!lo||i.naturalWidth<=2048)return i;const c=document.createElement('canvas');c.width=i.naturalWidth/2;c.height=i.naturalHeight/2;const q=c.getContext('2d');q.imageSmoothingQuality='high';q.drawImage(i,0,0,c.width,c.height);return c};
const tex=async(u,srgb)=>{const t=new THREE.Texture(han(await img(u)));t.colorSpace=srgb?THREE.SRGBColorSpace:THREE.NoColorSpace;t.wrapS=THREE.RepeatWrapping;t.anisotropy=Math.min(8,r.capabilities.getMaxAnisotropy());t.needsUpdate=true;return t};
const px=async u=>{const i=await img(u),c=document.createElement('canvas');c.width=i.naturalWidth;c.height=i.naturalHeight;const q=c.getContext('2d',{willReadFrequently:true});q.drawImage(i,0,0);return q.getImageData(0,0,c.width,c.height)};
// ---- 部屋の光（パノラマ）
const [iro,hosen,orm,ev,lu,bin]=await Promise.all([tex('iro.webp',1),tex('hosen.webp'),tex('orm.webp'),px('hikari.webp'),px('lut.png'),fetch(B+'katachi.bin').then(x=>x.arrayBuffer())]);
{const w=ev.width,h=ev.height,a=new Uint16Array(w*h*4),hf=THREE.DataUtils.toHalfFloat,TB=Array.from({length:256},(_,i)=>hf(Math.min(6e4,Math.pow(i/255,4)*G.lmax))),one=hf(1);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=((h-1-y)*w+x)*4,o=(y*w+x)*4;for(let k=0;k<3;k++)a[o+k]=TB[ev.data[i+k]];a[o+3]=one}
 const t=new THREE.DataTexture(a,w,h,THREE.RGBAFormat,THREE.HalfFloatType);t.mapping=THREE.EquirectangularReflectionMapping;t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;const p=new THREE.PMREMGenerator(r);s.environment=p.fromEquirectangular(t).texture;t.dispose()}
// ---- 色の仕上げ（背景の絵と、同じフィルムにする表）
const N=lu.height,L3=new Uint8Array(N*N*N*4);for(let b=0;b<N;b++)for(let g=0;g<N;g++)for(let x=0;x<N;x++){const i=((N-1-g)*lu.width+b*N+x)*4,o=(b*N*N+g*N+x)*4;L3.set(lu.data.subarray(i,i+4),o)}
const lut=new THREE.Data3DTexture(L3,N,N,N);lut.format=THREE.RGBAFormat;lut.minFilter=lut.magFilter=THREE.LinearFilter;lut.unpackAlignment=1;lut.needsUpdate=true;
// ---- 形
const nu=G.nu,nv=G.nv,Q=new Int16Array(bin),V=(nu+1)*(nv+1),P=new Float32Array(V*3),U=new Float32Array(V*2),I=new Uint32Array(nu*nv*6),K=.24/300/100;
for(let i=0;i<V;i++){P[i*3]=Q[i*3]*K;P[i*3+1]=Q[i*3+1]*K;P[i*3+2]=-Q[i*3+2]*K;U[i*2]=(i%(nu+1))/nu;U[i*2+1]=Math.floor(i/(nu+1))/nv}
for(let j=0,k=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+nu+1;I.set([a,a+1,b+1,a,b+1,b],k);k+=6}
const ge=new THREE.BufferGeometry();ge.setAttribute('position',new THREE.BufferAttribute(P,3));ge.setAttribute('uv',new THREE.BufferAttribute(U,2));ge.setIndex(new THREE.BufferAttribute(I,1));ge.computeVertexNormals();
{const n=ge.attributes.normal;for(let j=0;j<=nv;j++){const a=j*(nu+1),b=a+nu,x=n.getX(a)+n.getX(b),y=n.getY(a)+n.getY(b),z=n.getZ(a)+n.getZ(b),l=Math.hypot(x,y,z)||1;n.setXYZ(a,x/l,y/l,z/l);n.setXYZ(b,x/l,y/l,z/l)}}
// まわりの角度 θ と u、道のり s と v の行き来
const lerpT=(X,Y,x)=>{let a=0,b=X.length-1;while(b-a>1){const m=(a+b)>>1;X[m]<=x?a=m:b=m}return Y[a]+(Y[b]-Y[a])*(x-X[a])/(X[b]-X[a]||1)};
const uT=t=>lerpT(G.th,G.u,t),tU=u=>lerpT(G.u,G.th,u),vZ=z=>lerpT(G.z,G.v,z);
// ---- あとから描く物: 願いごとの金の字、目の墨。1枚ずつ小さい絵にして、色の計算の中で重ねる
const cvs=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const q=c.getContext('2d');q.fillStyle='#000';q.fillRect(0,0,w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.NoColorSpace;t.anisotropy=8;return{c,q,t}};
const TXW=512,TXH=1240,tx=[cvs(TXW,TXH),cvs(TXW,TXH)],ey=[cvs(384,384),cvs(384,384)];
const rc=(t,dt,z0,z1)=>new THREE.Vector4(uT(rad(t-dt)),vZ(z0),uT(rad(t+dt))-uT(rad(t-dt)),vZ(z1)-vZ(z0));
const TZ0=78,TZ1=222,TT=70.5,TD=13,ET=rad(16.55),EZ=193,ED=9.6;
const RT=[rc(TT,TD,TZ0,TZ1),rc(-TT,TD,TZ0,TZ1)],RE=[rc(-16.55,ED,EZ-22,EZ+22),rc(16.55,ED,EZ-22,EZ+22)];
const uni={uT0:{value:tx[0].t},uT1:{value:tx[1].t},uE0:{value:ey[0].t},uE1:{value:ey[1].t},uR:{value:[...RT,...RE]},uLut:{value:lut},uAb:{value:new THREE.Vector2(-11,6.5)},uTone:{value:1}};
const m=new THREE.MeshPhysicalMaterial({map:iro,normalMap:hosen,roughnessMap:orm,metalnessMap:orm,aoMap:orm,roughness:1,metalness:1,clearcoat:.35,clearcoatRoughness:.1,envMapIntensity:1});
m.onBeforeCompile=h=>{Object.assign(h.uniforms,uni);h.fragmentShader=h.fragmentShader
.replace('#include <common>',`#include <common>
uniform sampler2D uT0,uT1,uE0,uE1;uniform vec4 uR[4];uniform mediump sampler3D uLut;uniform vec2 uAb;uniform float uTone;
vec3 gGo=vec3(0.);float gSu=0.;
vec2 pk(sampler2D t,vec4 R,vec2 v){vec2 q=(v-R.xy)/R.zw;vec4 c=texture2D(t,q);vec2 e=step(vec2(0.),q)*step(q,vec2(1.));return c.rg*e.x*e.y;}
vec3 film(vec3 c){float n=float(textureSize(uLut,0).x);vec3 x=clamp((log2(max(c,vec3(1e-6)))-uAb.x)/(uAb.y-uAb.x),0.,1.);return texture(uLut,x*(n-1.)/n+.5/n).rgb;}`)
.replace('#include <map_fragment>',`#include <map_fragment>
{vec2 a=pk(uT0,uR[0],vMapUv)+pk(uT1,uR[1],vMapUv);gGo=vec3(a.r,a.g,0.);gSu=pk(uE0,uR[2],vMapUv).r+pk(uE1,uR[3],vMapUv).r;
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.66,.455,.140)*(.84+.32*gGo.g),gGo.r);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.006,.0055,.0055),gSu);
diffuseColor.rgb*=1.-.22*smoothstep(.30,.80,(diffuseColor.r-max(diffuseColor.g,diffuseColor.b))/max(diffuseColor.r,.001));}`)
.replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
roughnessFactor=mix(mix(roughnessFactor,.36+.12*(.5-gGo.g),gGo.r),.62,gSu);`)
.replace('#include <metalnessmap_fragment>',`#include <metalnessmap_fragment>
metalnessFactor=mix(mix(metalnessFactor,.62,gGo.r),0.,gSu);`)
.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
{float hh=gGo.r*(.8+.35*gGo.g)*.00011+gSu*.00008;vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1);vec3 gr=sign(dt)*(dFdx(hh)*r1+dFdy(hh)*r2);normal=normalize(abs(dt)*normal-gr);}`)
.replace('#include <clearcoat_normal_fragment_maps>','#include <clearcoat_normal_fragment_maps>\nclearcoatNormal=normal;')
.replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.clearcoat*=smoothstep(.30,.80,(diffuseColor.r-max(diffuseColor.g,diffuseColor.b))/max(diffuseColor.r,.001))*(1.-smoothstep(.05,.4,metalnessFactor));')
.replace('#include <opaque_fragment>','#include <opaque_fragment>\ngl_FragColor.rgb=uTone>.5?film(gl_FragColor.rgb):gl_FragColor.rgb;')};
m.clearcoatMap=null;
const dar=new THREE.Mesh(ge,m),tilt=new THREE.Group();tilt.add(dar);s.add(tilt);
// ---- 筆のかすれ（細かい毛のすじ）
const kas=(()=>{const c=document.createElement('canvas');c.width=TXW;c.height=TXH;const q=c.getContext('2d'),d=q.createImageData(TXW,TXH);let sd=7;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;const n1=Array.from({length:160},rn),n2=Array.from({length:4096},rn),bl=Array.from({length:12*30},rn);
 const lin=(A,x)=>{const i=Math.floor(x),f=x-i;return A[i%A.length]*(1-f)+A[(i+1)%A.length]*f};for(let y=0;y<TXH;y++)for(let x=0;x<TXW;x++){const a=x/TXW*11,b=y/TXH*28,i=Math.floor(a),j=Math.floor(b),f=a-i,g=b-j,B=(bl[j*12+i]*(1-f)+bl[j*12+(i+1)%12]*f)*(1-g)+(bl[(j+1)*12+i]*(1-f)+bl[(j+1)*12+(i+1)%12]*f)*g;const k=x*.55+y*.36,t=.6*lin(n2,k*.36)+.4*lin(n2,k*.9+900),h=sst(.60,.95,B)*.62,o=sst(h-.05,h+.06,t);const p=(y*TXW+x)*4;d.data[p]=255*o;d.data[p+1]=255*t;d.data[p+2]=0;d.data[p+3]=255}q.putImageData(d,0,0);return c})();
let negai='家内安全',nen='二〇二七年';
function ji(o,t){const q=o.q;q.globalCompositeOperation='source-over';q.fillStyle='#000';q.fillRect(0,0,TXW,TXH);const L=[...t].slice(0,8),n=L.length;if(n){const z=Math.min(TXH*.985/n,TXW*.52);q.fillStyle=q.strokeStyle='#fff';q.lineJoin='round';q.lineWidth=z*.030;q.textAlign='center';q.textBaseline='middle';q.font=Math.round(z*1.02)+'px Fude,"Hiragino Mincho ProN","Yu Mincho",serif';L.forEach((c,i)=>{q.save();q.translate(TXW/2,(TXH-n*z)*.30+(i+.5)*z);if('ー〜…―－'.includes(c))q.rotate(Math.PI/2);if('、。'.includes(c))q.translate(z*.55,-z*.55);q.fillText(c,0,z*.03);q.strokeText(c,0,z*.03);q.restore()});q.globalCompositeOperation='multiply';q.drawImage(kas,0,0)}q.globalCompositeOperation='source-over';o.t.needsUpdate=true;need=1}
// ---- 目を入れる。まん中から、筆をくるりと回す
const eye=[0,0],ep=[0,0];
function sumi(i,p){const {q,t}=ey[i],W=384;q.fillStyle='#000';q.fillRect(0,0,W,W);if(p>0){const k=W/2,sc=W/44;let sd=31+i*7;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;const T=2.35*TAU*p,R0=6.9*sc;q.save();q.translate(k+(i?.3:-.4)*sc,k+.3*sc);
  // 筆の点を、うずまきに置いていく。まん中まで黒くうまる
  const st=.03;for(let a=0;a<T;a+=st){const f=a/(2.35*TAU),R=R0*Math.pow(f,.55),x=Math.cos(a+.6)*R,y=Math.sin(a+.6)*R*1.03,w=(3.2+.9*Math.sin(f*2.8)+.18*Math.sin(a*3.1))*sc;q.fillStyle='#fff';q.beginPath();q.arc(x,y,w,0,TAU);q.fill()}
  if(p>=.9){const a0=T+.6;q.lineCap='round';for(let j=0;j<13;j++){const f=(j-6)/6,R=R0+(1.2+f*2.6)*sc,l=.12+.26*rn()*(1-Math.abs(f)*.5);q.strokeStyle='#fff';q.lineWidth=(.20+.26*rn())*sc;q.beginPath();q.arc(0,0,R,a0-.12,a0+l);q.stroke()}} // 終わりだけ、毛が分かれる
q.restore()}t.needsUpdate=true;need=1}
// ---- 向き・拡大・ゆれ
let yaw=rad(G.yaw),vy=0,z=1,cx=0,cy=0,need=1,W=1,H=1,tl=[0,0],tv=[0,0],anim=[];const S0=Math.tan(rad(G.fov/2));
function view(c,w,h,Z,X,Y){// 背景の正方形の絵が、画面をちょうどおおう大きさ
 const k=Math.max(w,h);c.fov=G.fov;c.aspect=1;c.setViewOffset(k,k,(k-w)/2+X*k+(w-w/Z)/2,(k-h)/2+Y*k+(h-h/Z)/2,w/Z,h/Z)}
function fit(){W=wrap.clientWidth;H=wrap.clientHeight;r.setPixelRatio(Math.min(devicePixelRatio,2));r.setSize(W,H);need=1}
function draw(){const k=Math.max(W,H);const mx=(1-1/z)/2*W/k,my=(1-1/z)/2*H/k;cx=clamp(cx,-mx,mx);cy=clamp(cy,-my,my);view(cam,W,H,z,cx,cy);const a=k*z,l=W/2-(.5+cx)*a,t=H/2-(.5+cy)*a;ita.style.cssText=`width:${a}px;height:${a}px;transform:translate(${l}px,${t}px)`;dar.rotation.y=yaw;const b=.070,x=tl[0],y=tl[1];tilt.rotation.set(x,0,y);tilt.position.y=b*Math.hypot(Math.sin(x),Math.sin(y))*.55;r.render(s,cam)}
const pt=new Map();let mv=0,lx=0,lt=0,pd=0,dn=null;const el=r.domElement,ray=new THREE.Raycaster();el.style.touchAction='none';
el.addEventListener('pointerdown',e=>{el.setPointerCapture(e.pointerId);pt.set(e.pointerId,[e.clientX,e.clientY]);mv=0;vy=0;lx=e.clientX;lt=performance.now();dn=[e.clientX,e.clientY];pd=0});
el.addEventListener('pointermove',e=>{if(!pt.has(e.pointerId))return;const o=pt.get(e.pointerId),n=[e.clientX,e.clientY];if(pt.size===1){const dx=n[0]-o[0],dy=n[1]-o[1],g=2.6/Math.min(W,H)/Math.sqrt(z);yaw+=dx*g;mv+=Math.hypot(dx,dy);const t=performance.now(),dt=Math.max(8,t-lt);vy=vy*.6+.4*dx*g/dt*16.7;lt=t;if(z>1)cy-=dy/Math.max(W,H)/z}pt.set(e.pointerId,n);if(pt.size===2){const [a,b]=[...pt.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pd)z=clamp(z*d/pd,1,3.4);pd=d;mv=99}need=1});
const up=e=>{if(!pt.has(e.pointerId))return;pt.delete(e.pointerId);pd=0;if(e.type==='pointerup'&&mv<7&&dn)osu(e.clientX,e.clientY);if(performance.now()-lt>90)vy=0;need=1};el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
el.addEventListener('wheel',e=>{e.preventDefault();z=clamp(z*Math.exp(-e.deltaY*.0014),1,3.4);need=1},{passive:false});
function osu(x,y){const b=el.getBoundingClientRect();ray.setFromCamera(new THREE.Vector2((x-b.left)/b.width*2-1,1-(y-b.top)/b.height*2),cam);const h=ray.intersectObject(dar)[0];if(!h)return;const t=tU(h.uv.x),v=h.uv.y,vz=vZ(EZ);for(let i=0;i<2;i++){const c=i?ET:-ET;if(Math.hypot((t-c)*132,(v-vz)*G.sm)<24){me(i);return}}
 const p=h.point,k=clamp((p.y-.03)/.2,.1,1);tv[1]+=(p.x>0?1:-1)*.016*k*Math.min(1,Math.abs(p.x)/.06+.2);tv[0]-=.020*k;need=1}
function me(i,quick){const to=eye[i]?0:1;eye[i]=to;const t0=performance.now();if(quick||!to){ep[i]=to;sumi(i,to)}else anim[i]=n=>{const p=clamp((n-t0)/950,0,1);sumi(i,p<1?p*.97:1);if(p>=1)anim[i]=0;return p<1};parent!==window&&parent.postMessage({me:[...eye]},'*')}
function tick(n){for(let i=0;i<2;i++)if(anim[i]){anim[i](n);need=1}
 if(!pt.size&&Math.abs(vy)>1e-4){yaw+=vy;vy*=.955;need=1}
 for(let i=0;i<2;i++){tv[i]+=-tl[i]*.024;tv[i]*=.958;tl[i]=clamp(tl[i]+tv[i],-.075,.075)}if(Math.abs(tl[0])+Math.abs(tl[1])+Math.abs(tv[0])+Math.abs(tv[1])>2e-4)need=1;else tl=[0,0],tv=[0,0];
 if(need){need=0;draw()}if(!window.__still)requestAnimationFrame(tick)}
// ---- 絵にして保存
function hozon(w=1080,h=1350,Z=1.16){const c=document.createElement('canvas');c.width=w;c.height=h;const q=c.getContext('2d'),k=Math.max(w,h)*Z;q.imageSmoothingQuality='high';q.drawImage(ita,w/2-k/2,h/2-k/2+h*.012,k,k);const pr=r.getPixelRatio();r.setPixelRatio(1);r.setSize(w,h,false);view(cam,w,h,Z,0,-.012*h/Math.max(w,h)/Z);r.render(s,cam);q.drawImage(el,0,0);r.setPixelRatio(pr);r.setSize(W,H);need=1;draw();return c.toDataURL('image/jpeg',.93)}
// ---- 字
const ff=new FontFace('Fude',`url(${B}fude_s.woff2)`),f2=new FontFace('Fude',`url(${B}fude.woff2)`);let full=0;const oku=new Set('家内安全二〇二七年福入無病息災合格祈願商売繁盛毎日よく寝る');
async function wish(t){negai=t;if([...t].some(c=>!oku.has(c))&&!full){full=1;f2.load().then(f=>{document.fonts.add(f);ji(tx[0],negai)}).catch(()=>{full=0})}ji(tx[0],t)}
addEventListener('message',e=>{const d=e.data||{};if(typeof d.wish==='string')wish([...d.wish].slice(0,8).join(''));if(d.save)parent.postMessage({jpg:hozon()},'*')});
try{document.fonts.add(await ff.load())}catch(_){}
addEventListener('resize',fit);fit();ji(tx[1],nen);await wish(negai);sumi(0,0);sumi(1,0);draw();document.body.classList.add('ok');parent!==window&&parent.postMessage({ok:1},'*');
window.T={lo,set(o){if('yaw'in o)yaw=rad(o.yaw);if('z'in o)z=o.z;if('cx'in o)cx=o.cx;if('cy'in o)cy=o.cy;if('wish'in o)wish(o.wish);if('me'in o)o.me.forEach((p,i)=>{eye[i]=p>=1?1:0;sumi(i,p)});if('tl'in o)tl=o.tl;draw()},hozon,m,s,cam,r,uni};
if(!window.__still)requestAnimationFrame(tick);
