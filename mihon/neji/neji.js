// 指で回せるネジ。長さの1は1mm。y が上。ネジは上から、手前半分を切ったナットへ入っていく。
// 形は katachi.js。まわりの部屋と光は、Blenderで計算して書き出したもの（Claude作）
import * as THREE from 'three';
import {PI,T30,P,H,L,R2,SUKIMA,B,KATA,wb,wn,bolt,nut as nutK} from './katachi.js';
THREE.ColorManagement.enabled=false;
const $=i=>document.getElementById(i),S={d:.05,t:0,kata:'m6'};
const C0=1,HM=H-C0;      // 0回転の時、ネジの先は山1つぶんナットに入っている（先は面とりで細く、そこはまだ当たらない）。HM＝はしまで入る回転の数
const asobi=()=>S.kata==='m6'?SUKIMA*T30:.319*T30;      // 軸の向きの遊び
const tomaru=()=>S.d<1e-6?99:asobi()/S.d;           // 止まる回転の数
// ---- 場面。背景は、Blenderで写した机と方眼紙の絵。その上に、ネジの影の絵を回転の数に合わせて重ねる
const R=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:!!window.__still});R.setPixelRatio(Math.min(devicePixelRatio,2.5));R.toneMapping=THREE.NoToneMapping;R.outputColorSpace=THREE.LinearSRGBColorSpace;$('d').prepend(R.domElement);
const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(30,1,1,200),mati=[];
const tx=n=>{let t;mati.push(new Promise(ok=>{t=new THREE.TextureLoader().load('t/'+n,()=>ok(),undefined,()=>ok())}));t.colorSpace=THREE.NoColorSpace;t.generateMipmaps=false;t.minFilter=THREE.LinearFilter;return t};
const yomu=async u=>{const i=await new Promise((ok,ng)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=ng;i.src='t/'+u}),c=document.createElement('canvas');c.width=i.naturalWidth;c.height=i.naturalHeight;const q=c.getContext('2d',{willReadFrequently:true});q.drawImage(i,0,0);return q.getImageData(0,0,c.width,c.height)};
const LMAX=19.1875,[ev,lu]=await Promise.all([yomu("hikari.webp"),yomu("lut.png")]);
{const w=ev.width,h=ev.height,a=new Uint16Array(w*h*4),hf=THREE.DataUtils.toHalfFloat,TB=Array.from({length:256},(_,i)=>hf(Math.min(6e4,Math.pow(i/255,4)*LMAX))),one=hf(1);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=((h-1-y)*w+x)*4,o=(y*w+x)*4;for(let k=0;k<3;k++)a[o+k]=TB[ev.data[i+k]];a[o+3]=one}
 const t=new THREE.DataTexture(a,w,h,THREE.RGBAFormat,THREE.HalfFloatType);t.mapping=THREE.EquirectangularReflectionMapping;t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;const p=new THREE.PMREMGenerator(R);sc.environment=p.fromEquirectangular(t).texture;t.dispose()}
const N=lu.height,L3=new Uint8Array(N*N*N*4);for(let b=0;b<N;b++)for(let g=0;g<N;g++)for(let x=0;x<N;x++){const i=((N-1-g)*lu.width+b*N+x)*4,o=(b*N*N+g*N+x)*4;L3.set(lu.data.subarray(i,i+4),o)}
const lut=new THREE.Data3DTexture(L3,N,N,N);lut.format=THREE.RGBAFormat;lut.minFilter=lut.magFilter=THREE.LinearFilter;lut.unpackAlignment=1;lut.needsUpdate=true;
const uT={value:0},uTip={value:9},uD_={value:0};
const ita=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{uI:{value:tx('ita.webp')},uK:{value:tx('kage.webp')},uT},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,1.,1.);}',fragmentShader:`varying vec2 v;uniform sampler2D uI,uK;uniform float uT;vec3 kg(float i){return texture2D(uK,vec2((clamp(v.x,.003,.997)+i)/5.,v.y)).rgb;}
void main(){float q=clamp(uT/1.25,0.,3.999),i=floor(q);gl_FragColor=vec4(texture2D(uI,v).rgb*mix(kg(i),kg(i+1.),q-i),1.);}`}));ita.frustumCulled=false;ita.renderOrder=-9;sc.add(ita);
// ---- 金属。部屋の光のうつりこみに、すきまの暗さ・となりの金属の色・けずったあとのすじを足す
function kinzoku(shin){const m=new THREE.MeshStandardMaterial({color:new THREE.Color(...(shin?[.86,.60,.255]:[.70,.715,.74])),metalness:1,roughness:.21});m.onBeforeCompile=h=>{Object.assign(h.uniforms,{uLut:{value:lut},uTip,uT});
 h.vertexShader=h.vertexShader.replace('#include <common>','#include <common>\nattribute float aK;varying float vK;varying vec3 vO,vW;').replace('#include <begin_vertex>','#include <begin_vertex>\nvK=aK;vO=position;vW=(modelMatrix*vec4(position,1.)).xyz;');
 h.fragmentShader=h.fragmentShader.replace('#include <common>',`#include <common>
varying float vK;varying vec3 vO,vW;uniform mediump sampler3D uLut;uniform float uTip,uT;
vec3 film(vec3 c){float n=float(textureSize(uLut,0).x);vec3 x=clamp((log2(max(c,vec3(1e-6)))+11.)/17.5,0.,1.);return texture(uLut,x*(n-1.)/n+.5/n).rgb;}
float h3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
bool ks(float k){return abs(vK-k)<.5;}const float LL=${L.toFixed(3)};float gAo=1.;vec3 gT=vec3(1.);float gP=0.;
float deko(){float r=length(vO.xz),w=n3(vO*vec3(1.7))*.006;${shin?`
 if(ks(3.)){float a=length(vO.xy+vec2(15.,5.));w+=.0052*n3(vec3(a*6.5,atan(vO.y+5.,vO.x+15.)*3.,.5))+.0022*n3(vec3(a*17.,atan(vO.y+5.,vO.x+15.)*5.,2.5));}
 else if(ks(2.))w+=.0030*n3(vec3(r*8.,vO.x*.3,vO.z*.3));else if(ks(4.))w+=.002*n3(vec3(vO.y*14.,vO.x*1.2,vO.z*1.2));`:`
 if(ks(1.))w+=.0030*n3(vec3(vO.x*1.1,vO.y*9.,vO.z*1.1))+.0016*n3(vO*vec3(3.,21.,3.));else if(ks(2.))w+=.0030*n3(vec3(r*8.,vO.x*.3,vO.z*.3));else w+=.0014*n3(vec3(r*24.,vO.x*1.3,vO.z*1.3+vO.y*.2));`}return w;}`)
 .replace('#include <map_fragment>',`#include <map_fragment>
{float r=length(vO.xz);${shin?`
 float ov=smoothstep(uTip-.5,uTip+.4,vW.y);
 if(ks(4.)){float d=clamp((r-2.46)/.54,0.,1.);gAo=mix(.50-.33*d,.13-.07*d,ov);gT=mix(vec3(1.),vec3(.95,.60,.28),.75);}
 else if(ks(3.)){float a=abs(vO.x);gAo=mix(1.,.72,ov*(1.-smoothstep(2.6,3.9,a)));gAo*=mix(.55,1.,smoothstep(0.,.9,vO.y));}
 else if(ks(2.)){gAo=mix(1.,.45,(1.-smoothstep(2.7,4.2,r))*ov);}`:`
 float inn=1.-smoothstep(4.6,5.3,vW.y);
 if(ks(0.)||r<2.95&&vO.y<LL+.05){float v=smoothstep(2.36,2.86,r);gAo=mix(.40,1.,v)*mix(.45,1.,smoothstep(0.,1.5,LL-vO.y));vec3 nw=inverseTransformDirection(normalize(vNormal),viewMatrix);float s=smoothstep(.25,.95,abs(nw.x));gAo*=mix(1.,.55,inn*s);gT=mix(vec3(1.),vec3(.96,.72,.40),inn*(.18+.62*s));gAo*=mix(1.,.6,smoothstep(.2,-1.,nw.y)*inn);}
 else if(vO.y>LL+.2){float a=atan(vO.z,vO.x);gP=1.-smoothstep(.40,.43,abs(vO.x-.35+.07*sin(vO.z*3.+vO.y*2.)+.10*(n3(vO*vec3(4.))-.5)));gP*=smoothstep(3.0,3.06,vO.z)*smoothstep(LL+.95,LL+1.0,vO.y+.35*n3(vO*vec3(0.,0.,7.)))*smoothstep(.10,.16,n3(vO*vec3(16.,2.,3.)));}`}
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.012,.075,.36),gP);}`)
 .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(.205+.055*smoothstep(.25,.80,n3(vO*.7+3.)*.55+n3(vO*2.3)*.3+n3(vO*6.)*.15)'+(shin?'+.06*float(ks(3.))':'')+',.1,.6);roughnessFactor=mix(roughnessFactor,.46,gP);').replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor=1.-gP;')
 .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
{float hh=deko(),fw=length(fwidth(vO));hh*=1.-smoothstep(.05,.14,fw);vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1);vec3 gr=sign(dt)*(dFdx(hh)*r1+dFdy(hh)*r2);normal=normalize(abs(dt)*normal-gr);}`)
 .replace('#include <lights_fragment_maps>','irradiance+=getIBLIrradiance(geometryNormal)*gAo;radiance+=getIBLRadiance(geometryViewDir,geometryNormal,material.roughness)*gAo*gT;')
 .replace('#include <opaque_fragment>','#include <opaque_fragment>\ngl_FragColor.rgb=film(gl_FragColor.rgb);')};m.customProgramCacheKey=()=>shin?'shin':'tetsu';return m}
const geo=M=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(M.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(M.n,3));g.setAttribute('aK',new THREE.Float32BufferAttribute(M.k,1));g.setIndex(M.i);return g};
const tetsu=kinzoku(0),shin=kinzoku(1),neji=new THREE.Group(),nat=new THREE.Group(),aka=new THREE.Group();sc.add(neji,nat,aka);neji.add(new THREE.Mesh(geo(bolt()),tetsu));
const hikaru=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const q=c.getContext('2d'),g=q.createRadialGradient(32,32,2,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.45,'rgba(255,255,255,.38)');g.addColorStop(1,'rgba(255,255,255,0)');q.fillStyle=g;q.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})();
function nut(){for(const m of [...nat.children]){m.geometry.dispose();nat.remove(m)}for(const m of [...aka.children]){m.geometry.dispose();m.material.dispose();aka.remove(m)}
 const K=KATA[S.kata],pn=P+S.d,[M]=nutK(S.d,S.kata);nat.add(new THREE.Mesh(geo(M),shin));
 for(const [th,sx] of [[0,1],[1,-1]])for(let j=-1;j<=6;j++)for(const f of [-1,1]){const yc=H-pn*j+(th?pn/2:0),a=[K.r-.02,yc+f*wn(K.r,K)],b=[K.R+.01,yc+f*wn(K.R,K)],d=.21*f;if(Math.min(a[1],b[1])<.05||Math.max(a[1],b[1])>H-.02)continue;
  const p=[sx*a[0],a[1],.045,sx*b[0],b[1],.045,sx*a[0],a[1]+d,.045,sx*b[0],b[1]+d,.045],q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(p,3));q.setIndex([0,1,2,2,1,3]);const m=new THREE.Mesh(q,new THREE.MeshBasicMaterial({color:'#ff2a08',transparent:true,opacity:0,side:THREE.DoubleSide,depthTest:false}));m.renderOrder=5;m.userData={s:H-yc,f,k:1};const gl=new THREE.Mesh(new THREE.PlaneGeometry(2.1,2.1),new THREE.MeshBasicMaterial({color:'#ff3a10',map:hikaru,transparent:true,opacity:0,depthTest:false}));gl.position.set(sx*(a[0]+b[0])/2,(a[1]+b[1])/2,.1);gl.renderOrder=4;gl.userData={s:H-yc,f,k:.62};aka.add(m,gl)}}
// s の深さ（入口から何mm）での、上下のすきま。0なら、ぶつかっている
const tomatta=()=>S.t>=tomaru()-1e-6;
const suki=(s,f)=>{const e=Math.min(S.t,HM);return s<-.3||s>e+(tomatta()?.62:.3)?9:asobi()/2-f*(s-e/2)*S.d};

let yure=0;
function put(){const e=Math.min(S.t,HM);neji.position.y=H-(S.t+C0)*P-(e/2)*S.d;neji.rotation.y=-2*PI*S.t;neji.rotation.z=yure;uT.value=S.t+C0;uTip.value=neji.position.y;
 const X=tomatta();for(const m of aka.children){const g=suki(m.userData.s,m.userData.f);m.material.opacity=(g<.012&&X?1:g<.03?.30:0)*m.userData.k;m.visible=m.material.opacity>0}
 const owari=!X&&S.t>=HM-1e-6;$('t').textContent=S.t.toFixed(1);$('m').textContent=X?'ここで止まった':owari?'はしまで入った':'回る';$('m').className=X?'x':'';
 const f=x=>x.toFixed(2),tm=Math.min(S.t,HM)*S.d;$('o').textContent=X?`${(tomaru()).toFixed(1)}回転で止まりました。1回転ごとに ${f(S.d)}mm ずつ、ずれがたまって、すきまの ${f(asobi())}mm を使いきったからです。`:owari?`${HM}回転で、ナットのはしまで入りました。ずれは全部で ${f(tm)}mm。すきまの ${f(asobi())}mm より小さいので、通りぬけます。`:S.t<.05?(S.d<1e-6?'ナットの山は、ネジとぴったり同じ間隔です。':`ナットの山は、ネジより1つにつき ${f(S.d)}mm 広くしてあります。`)+'右に置いた黒い線が、髪の毛1本です。':`ずれは、いま ${f(tm)}mm。すきまは ${f(asobi())}mm です。`;zu();draw()}
function size(){const w=$('d').clientWidth;R.setSize(w,w,false);cam.aspect=1;cam.position.set(0,13,36);cam.lookAt(0,7.6,0);cam.updateProjectionMatrix()}
const draw=()=>R.render(sc,cam);

// ---- 切った図（横に寝かせて、入口が左）
function zu(){const c=$('k'),w=c.clientWidth||340,h=w*.5,dp=Math.min(devicePixelRatio,2);if(c.width!==Math.round(w*dp)){c.width=Math.round(w*dp);c.height=Math.round(h*dp)}const x=c.getContext('2d');x.setTransform(dp,0,0,dp,0,0);x.clearRect(0,0,w,h);
 const q=w/6.1,ox=q*.62,yr=r=>h*.27+(3.05-r)*q,K=KATA[S.kata],pn=P+S.d,e=Math.min(S.t,HM),sh=(e/2)*S.d;
 // ナット（上）
 x.fillStyle='#e8b64f';x.beginPath();x.moveTo(ox,h*.06);x.lineTo(ox,yr(K.r));for(let j=0;j<=6;j++){const s0=j*pn;for(const [d,r] of [[-wn(K.r,K),K.r],[-wn(K.R,K),K.R],[wn(K.R,K),K.R],[wn(K.r,K),K.r]]){const s=s0+d;if(s<0||s>H){if(s<0&&s0+wn(K.r,K)>0){const rr=Math.min(K.R,Math.max(K.r,K.p-(Math.abs(0-s0)-K.w)/T30));x.lineTo(ox,yr(rr))}continue}x.lineTo(ox+s*q,yr(r))}}x.lineTo(ox+H*q,yr(K.r));x.lineTo(ox+H*q,h*.06);x.closePath();x.fill();
 // ネジ（下）。先が右へ進む
 const tip=S.t+C0+sh,by=yr(1.55);x.save();x.beginPath();x.rect(0,0,ox+Math.max(-.6,Math.min(tip,5.6))*q,h);x.clip();x.fillStyle='#8f9aa4';x.beginPath();x.moveTo(-5,by);const js=Math.ceil(tip)+2,f0=((S.t%1)+1)%1;x.lineTo(-5,yr(B.r));for(let j=-3;j<=8;j++){const s0=j+sh;for(const [d,r] of [[-wb(B.r),B.r],[-wb(B.R),B.R],[wb(B.R),B.R],[wb(B.r),B.r]])x.lineTo(ox+(s0+d)*q,yr(r))}x.lineTo(w+5,by);x.closePath();x.fill();x.restore();
 // ぶつかる所
 for(let j=0;j<=5;j++)for(const f of [-1,1]){const s0=j*pn,g=suki(s0,-f);if(g>.03||s0>H)continue;const a=s0+f*wn(K.r,K),b=s0+f*wn(K.R,K);if(a<0||a>H)continue;x.strokeStyle=g<.012&&tomatta()?'#ff2a00':'rgba(255,42,0,.35)';x.lineWidth=5;x.lineCap='round';x.beginPath();x.moveTo(ox+a*q,yr(K.r));x.lineTo(ox+b*q,yr(K.R));x.stroke()}
 x.fillStyle='#26221c';x.font=`700 ${Math.round(w*.036)}px "Hiragino Sans","Noto Sans JP",sans-serif`;x.textBaseline='middle';x.fillText('ナット',ox+q*.12,h*.135);x.fillStyle='#fff';if(tip>1.2)x.fillText('ネジ',ox+q*.12,yr(1.95));
 // 髪の毛の太さ（同じ大きさの図で）
 const hy=h*.885;x.fillStyle='#26221c';x.fillRect(ox,hy-h*.07,.10*q,h*.14);x.font=`${Math.round(w*.034)}px "Hiragino Sans","Noto Sans JP",sans-serif`;x.fillText('この線が、髪の毛1本の太さ（約0.1mm）',ox+q*.24,hy+1)}

// ---- 動かす
function mawasu(d){const m=tomaru(),lim=Math.min(m,HM),n=S.t+d;if(n>=lim&&d>0){if(S.t<lim){bure();navigator.vibrate?.(m<=HM?35:12)}S.t=lim}else S.t=Math.max(0,n);put()}
let bt=0;function bure(){if(matchMedia('(prefers-reduced-motion:reduce)').matches||window.__still)return;const s=performance.now();cancelAnimationFrame(bt);(function f(){const u=(performance.now()-s)/260;yure=u<1?.012*Math.sin(u*28)*(1-u):0;neji.rotation.z=yure;draw();if(u<1)bt=requestAnimationFrame(f)})()}
let px=null,vv=0,tl=0,kr=0;const D=R.domElement,KAI=300;     // 1回転＝300pxぶん、なでる
const nare=()=>{$('h').className='y';cancelAnimationFrame(kr);vv=0};
D.addEventListener('pointerdown',e=>{nare();px=e.clientX;tl=e.timeStamp;D.setPointerCapture(e.pointerId);D.style.cursor='grabbing'});
D.addEventListener('pointermove',e=>{if(px===null)return;const d=(px-e.clientX)/KAI,dt=Math.max(4,e.timeStamp-tl);px=e.clientX;tl=e.timeStamp;vv=.6*vv+.4*d/dt;mawasu(d)});
D.addEventListener('pointerup',e=>{px=null;D.style.cursor='';if(e.timeStamp-tl>60||Math.abs(vv)<2e-4||matchMedia('(prefers-reduced-motion:reduce)').matches)return;let l=performance.now();(function f(){const n=performance.now(),dt=Math.min(50,n-l);l=n;if(dt)mawasu(vv*dt);vv*=Math.exp(-dt/220);if(Math.abs(vv)>8e-5&&S.t>0&&S.t<Math.min(tomaru(),HM)-1e-6)kr=requestAnimationFrame(f)})()});
D.addEventListener('pointercancel',()=>{px=null;D.style.cursor=''});
let hold=0;function loop(l){if(!hold)return;const n=performance.now();mawasu(Math.min(60,n-l)/1000*.9);requestAnimationFrame(()=>loop(n))}
const G=$('g');G.addEventListener('pointerdown',e=>{e.preventDefault();nare();hold=1;loop(performance.now())});for(const n of ['pointerup','pointerleave','pointercancel'])G.addEventListener(n,()=>hold=0);G.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();mawasu(.1)}});G.oncontextmenu=e=>e.preventDefault();
$('z').onclick=()=>{nare();S.t=0;put()};
const Q=[['ぴったり',0],['0.01mm',.01],['0.05mm',.05],['髪の毛1本 0.10mm',.10],['カメラの三脚用のナット',.27]];
for(const [n,d] of Q){const b=document.createElement('button');b.textContent=n;b.onclick=()=>zure(d);b.dataset.d=d;$('q').append(b)}
function zure(d){cancelAnimationFrame(kr);S.d=d;S.kata=d>.2?'inch':'m6';S.t=0;$('s').value=Math.min(.1,d);$('sv').textContent=d.toFixed(2)+'mm';for(const b of $('q').children)b.ariaPressed=String(Math.abs(+b.dataset.d-d)<1e-6);nut();put()}
$('s').oninput=()=>zure(+$('s').value);
await Promise.all(mati);
addEventListener('resize',()=>{size();put()});size();zure(.05);
window.T={S,put,zure,mawasu,cam,draw,R,sc,neji,nat,aka,set(o){if(o.d!==undefined)zure(o.d);if(o.t!==undefined)S.t=Math.min(o.t,tomaru());if(o.c){cam.position.set(...o.c[0]);cam.lookAt(...o.c[1]);cam.fov=o.c[2]||30;cam.updateProjectionMatrix()}put()}};
