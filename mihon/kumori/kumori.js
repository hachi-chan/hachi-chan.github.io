// くもった窓。絵は3枚だけ: 外（soto）、外をぼかした物、内側（uchi、外は透明）。指のあと（M）の所だけ、くもりを取る
const $=i=>document.getElementById(i),v=$('v'),o=$('o'),gl=v.getContext('webgl',{antialias:false,alpha:false});
const KA={s:{w:1080,h:1080,u:'uchi_s.webp',o:0},h:{w:1181,h:1260,u:'uchi_h.webp',o:488}};
const JI=['寒中お見舞い 申し上げます','寒中お伺い 申し上げます','寒いね 元気？',''],JN=['寒中お見舞い','寒中お伺い（目上の人へ）','寒いね 元気？','自分の指で書く'];
const BU={'返事が遅れた人へ':'年賀状をありがとうございました。\nごあいさつが遅くなり、申しわけありません。\n本年もよろしくお願いいたします。','喪中の人へ':'寒さのきびしい日が続きます。\nお変わりなくお過ごしでしょうか。\nどうぞ、お体を大切になさってください。','自分が喪中だった':'喪中のため、年始のごあいさつを控えました。\nお知らせが遅くなり、申しわけありません。\n本年もよろしくお願いいたします。'};
let ka='s',K=KA.s,ji=JI[0],G=[],L=[],D=[],now=0,t0=0,yogore=1,foto=null,oto=null,owari=true,iki=0;
const M=document.createElement('canvas'),m=M.getContext('2d'),F='"Yomogi","Hiragino Maru Gothic ProN","Yu Gothic",sans-serif';
const img=s=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=s});
// ---- 描く式
const VS='attribute vec2 a;varying vec2 p;void main(){p=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}';
const FS=`precision highp float;varying vec2 p;uniform sampler2D S,B,M,U;uniform vec2 R;uniform float T,W;
float h(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
float k(vec2 q){return texture2D(M,q).r;}
void main(){vec2 e=1./R;float w=k(p)*.25+(k(p+vec2(e.x*2.,0.))+k(p-vec2(e.x*2.,0.))+k(p+vec2(0.,e.y*2.))+k(p-vec2(0.,e.y*2.)))*.125+(k(p+e*2.)+k(p-e*2.)+k(p+vec2(e.x,-e.y)*2.)+k(p+vec2(-e.x,e.y)*2.))*.0625;
vec2 g=vec2(k(p+vec2(e.x*5.,0.))-k(p-vec2(e.x*5.,0.)),k(p+vec2(0.,e.y*5.))-k(p-vec2(0.,e.y*5.)));
vec3 c=texture2D(S,p+g*.020).rgb;float n=0.;
for(int i=0;i<4;i++){float f=float(i),z=9.+f*7.;vec2 q=p*vec2(R.x/R.y,1.)*z;q.y-=T*(1.5-f*.12);q.x+=sin(T*.5+f*2.1+q.y*.35)*.35;vec2 d=floor(q);float r=h(d+f*17.3);vec2 c0=vec2(h(d+3.1),h(d+7.7))*.6+.2;n+=step(.52,r)*smoothstep(.105-.012*f,.035,length(fract(q)-c0))*(1.-.16*f);}
c=mix(c,vec3(.97,.98,1.),min(1.,n)*.80*W);
vec3 b=texture2D(B,p).rgb*.28;for(int i=0;i<8;i++){float a=float(i)*.7854;b+=texture2D(B,p+vec2(cos(a),sin(a))*.028).rgb*.09;}
vec2 y=p*R/5.;vec2 yd=floor(y);float s=h(yd),dr=smoothstep(.5,.1,length(fract(y)-.5+.18*(vec2(h(yd+1.7),h(yd+5.3))-.5)))*step(.35,s);
vec3 f=mix(b,vec3(.82,.865,.93),.56);f*=.985+.020*h(floor(p*R/1.5))+dr*.030*(s-.35);f+=vec3(.10,.055,.015)*smoothstep(.75,0.,length((p-vec2(.10,.12))*vec2(1.,1.3)));
float a=smoothstep(.30,.60,w);vec3 x=mix(f,c,a);
float rim=smoothstep(.03,.36,w)*(1.-smoothstep(.58,.97,w)),li=dot(g/(length(g)+.0001),vec2(-.42,-.91));x+=rim*li*vec3(.17,.18,.20);
vec4 u=texture2D(U,p);gl_FragColor=vec4(mix(x,u.rgb,u.a),1.);}`;
const mk=(t,s)=>{const q=gl.createShader(t);gl.shaderSource(q,s);gl.compileShader(q);if(!gl.getShaderParameter(q,gl.COMPILE_STATUS))throw gl.getShaderInfoLog(q);return q};
const P=gl.createProgram();gl.attachShader(P,mk(gl.VERTEX_SHADER,VS));gl.attachShader(P,mk(gl.FRAGMENT_SHADER,FS));gl.linkProgram(P);gl.useProgram(P);
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const A=gl.getAttribLocation(P,'a');gl.enableVertexAttribArray(A);gl.vertexAttribPointer(A,2,gl.FLOAT,false,0,0);
const u=n=>gl.getUniformLocation(P,n),TX=['S','B','M','U'].map((n,i)=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);for(const[a,b]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,a,b);gl.uniform1i(u(n),i);return t});
const ire=(i,s)=>{gl.activeTexture(gl.TEXTURE0+i);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,s)};
// ---- 外の絵: 画面いっぱいに切りぬき、小さくして、ぼけの元にする
async function soto(){const i=foto||(oto=oto||await img('soto.jpg')),iw=i.width,ih=i.height,s=Math.max(K.w/iw,K.h/ih),c=document.createElement('canvas');c.width=K.w;c.height=K.h;const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(i,(K.w-iw*s)/2,(K.h-ih*s)/2,iw*s,ih*s);ire(0,c);
 let a=c;for(const w of [270,68,34]){const d=document.createElement('canvas');d.width=w;d.height=Math.round(w*K.h/K.w);const q=d.getContext('2d');q.imageSmoothingQuality='high';q.drawImage(a,0,0,d.width,d.height);a=d}ire(1,a)}
// ---- 指のあと
function kaku(){const s=.5;m.setTransform(1,0,0,1,0,0);m.fillStyle='#000';m.fillRect(0,0,M.width,M.height);m.setTransform(s,0,0,s,0,0);m.fillStyle=m.strokeStyle='#fff';m.lineCap=m.lineJoin='round';m.textBaseline='middle';m.textAlign='center';owari=true;
 for(const g of G){const p=(now-t0-g.t)/.17;if(p<1)owari=false;if(p<=0)continue;m.save();if(p<1){m.beginPath();m.rect(g.x-g.z*.6,g.y-g.z*.6,g.z*1.2,g.z*1.2*p);m.clip()}m.font=g.z+'px '+F;m.lineWidth=g.z*futo(g.c);m.strokeText(g.c,g.x,g.y);m.fillText(g.c,g.x,g.y);m.restore()}
 for(const l of L){m.lineWidth=l.w;m.beginPath();l.p.forEach((q,i)=>i?m.lineTo(q[0],q[1]):m.moveTo(q[0],q[1]));if(l.p.length<2)m.lineTo(l.p[0][0]+.1,l.p[0][1]);m.stroke()}
 for(const d of D){m.lineWidth=d.w;m.beginPath();m.moveTo(d.x,d.y);for(let y=d.y;y<d.y+d.l;y+=9)m.lineTo(d.x+Math.sin(y*.045+d.s)*1.8,y);const x=d.x+Math.sin((d.y+d.l)*.045+d.s)*1.8;m.lineTo(x,d.y+d.l);m.stroke();m.beginPath();m.arc(x,d.y+d.l,d.w*.78,0,7);m.fill()}
 if(iki>0){m.setTransform(1,0,0,1,0,0);m.fillStyle='rgba(0,0,0,'+iki+')';m.fillRect(0,0,M.width,M.height)}ire(2,M)}
// こみ入った漢字ほど、細く書く
const FU={};function futo(c){if(FU[c]!=null)return FU[c];const q=document.createElement('canvas');q.width=q.height=64;const x=q.getContext('2d',{willReadFrequently:true});x.font='56px '+F;x.textAlign='center';x.textBaseline='middle';x.fillText(c,32,32);const d=x.getImageData(0,0,64,64).data;let n=0;for(let i=3;i<d.length;i+=4)n+=d[i];return FU[c]=Math.max(.004,Math.min(.060,.105-n/255/4096*.42))}
const tare=(x,y,mx)=>D.push({x,y,l:0,m:Math.min(mx||999,40+Math.random()*K.h*.15),v:26+Math.random()*50,w:6+Math.random()*3.4,s:Math.random()*6,k:Math.random()*1.2});
// 書いた字: 1字ずつ。長ければ2行に
function narabe(){G=[];D=[];let t=.35;const oku=(s,cx,y,z)=>{m.setTransform(1,0,0,1,0,0);m.font=z+'px '+F;let w=[...s].map(c=>m.measureText(c).width*1.03),x=cx-w.reduce((a,b)=>a+b,0)/2;[...s].forEach((c,i)=>{if(c.trim()){G.push({c,x:x+w[i]/2,y:y+(Math.random()-.5)*z*.05,z:z*(.97+Math.random()*.06),t});t+=.13;G[G.length-1].d=dan}x+=w[i]});dan++};let dan=0;
 const q=ji?ji.split(/[ 　]+/):[],n=Math.max(1,...q.map(s=>[...s].length)),z=Math.min(K.w*.80/n/1.03,K.h*.17);q.forEach((s,i)=>oku(s,K.w*.5,K.h*(q.length>1?.205+i*.175:.30),z));
 const na=$('na').value.trim();if(na)oku(na,K.w*.265,K.h*(ka=='s'?.625:.615),Math.min(K.h*.088,K.w*.36/[...na].length/1.03));t0=now;kakiowari=false;yogore=1}
let kakiowari=false;
function sotokara(){// 字の下のはしから、しずくを数本
 const d=m.getImageData(0,0,M.width,M.height).data,W=M.width;const e=G.filter(g=>g.z>40).sort(()=>Math.random()-.5).slice(0,Math.min(5,Math.ceil(G.length*.4)));for(const g of e){let b=null;const x0=Math.max(1,(g.x-g.z*.4)*.5|0),x1=Math.min(W-2,(g.x+g.z*.4)*.5|0),y1=Math.min(M.height-1,(g.y+g.z*.55)*.5|0);for(let y=y1;y>(g.y*.5|0)&&!b;y--)for(let x=x0;x<x1;x++)if(d[(y*W+x)*4]>200){b=[x*2+4,y*2];break}if(b)tare(...b,g.d==0&&G.some(q=>q.d==1&&q.y<K.h*.5)?K.h*(.018+Math.random()*.022):0)}}
function egaku(){gl.viewport(0,0,v.width,v.height);gl.uniform2f(u('R'),K.w,K.h);gl.uniform1f(u('T'),now);gl.uniform1f(u('W'),1);gl.drawArrays(gl.TRIANGLES,0,3)}
let mae=0;function koma(ms){const q=Math.min(.05,(ms-mae)/1000||0);mae=ms;if(!window.__still){now+=q;susumu(q)}requestAnimationFrame(koma)}
function susumu(q,nd){let u2=!owari;for(const d of D){if(d.l<d.m&&(d.k-=q)<0&&d.y+d.l<K.h*.80){d.l+=d.v*q;if(Math.random()<.006)d.k=.3+Math.random()*.8;u2=true}}if(iki>0){iki+=q*1.7;u2=true;if(iki>=1){iki=0;G=[];L=[];D=[];ji='';erabu()}}if(u2||yogore){yogore=0;kaku();if(owari&&!kakiowari){kakiowari=true;if(G.length)sotokara()}}if(!nd)egaku()}
window.K2={susumu:s=>{const n=Math.round(s*30);for(let i=0;i<n;i++){now+=1/30;susumu(1/30,i<n-1)}},L,get s(){return{now,G,L,D}},tare,set(k,x){if(k=='L'){L=x;yogore=1}}};
// ---- 指
const iti=e=>{const r=v.getBoundingClientRect();return[(e.clientX-r.left)/r.width*K.w,(e.clientY-r.top)/r.height*K.h]};let ima=null;
v.addEventListener('pointerdown',e=>{v.setPointerCapture(e.pointerId);ima={w:K.w*(e.pointerType=='touch'?.026:.020),p:[iti(e)]};L.push(ima);yogore=1});
v.addEventListener('pointermove',e=>{if(!ima)return;for(const q of (e.getCoalescedEvents?e.getCoalescedEvents():[e]))ima.p.push(iti(q));yogore=1});
const age=()=>{if(!ima)return;const b=ima.p.reduce((a,c)=>c[1]>a[1]?c:a);if(Math.random()<.75&&D.length<26)tare(b[0],b[1]);ima=null};v.addEventListener('pointerup',age);v.addEventListener('pointercancel',age);
// ---- はがきの下の文
async function obi(){obi2();if(!K.o)return;const q=$('bu').value;await document.fonts.load('600 40px "Klee One"',q).catch(()=>{});if(q==$('bu').value)obi2()}
function obi2(){o.style.display=K.o?'block':'none';if(!K.o)return;o.width=K.w;o.height=K.o;const c=o.getContext('2d');c.fillStyle='#fdfcf8';c.fillRect(0,0,K.w,K.o);const g=$('bu').value.split('\n').slice(0,6);let z=44;c.fillStyle='#2b2622';c.textBaseline='middle';do{z--;c.font='600 '+z+'px "Klee One","Hiragino Mincho ProN",serif'}while(z>22&&(Math.max(...g.map(q=>c.measureText(q).width))>K.w-190||g.length*z*1.85>K.o-60));const y=K.o/2-(g.length-1)*z*.925;g.forEach((q,i)=>c.fillText(q,96,y+i*z*1.85))}
// ---- 選ぶ
const os=(b,s)=>b.setAttribute('aria-pressed',String(s));
function erabu(){document.querySelectorAll('#k button').forEach(b=>os(b,b.dataset.k==ka));document.querySelectorAll('#t button').forEach(b=>os(b,b.dataset.j==ji));document.querySelectorAll('#d button').forEach(b=>os(b,BU[b.textContent]==$('bu').value));$('hb').hidden=!K.o}
async function kata(k){const f=ka==k&&v.width==KA[k].w,r=KA[k].w/K.w,r2=KA[k].h/K.h;ka=k;K=KA[k];if(!f){L.forEach(l=>{l.w*=r;l.p=l.p.map(q=>[q[0]*r,q[1]*r2])});v.width=K.w;v.height=K.h;M.width=K.w/2|0;M.height=K.h/2|0}erabu();obi();K.i=K.i||await img(K.u);ire(3,K.i);await soto();await document.fonts.load('100px Yomogi',ji+$('na').value).catch(()=>{});narabe()}
JI.forEach((j,i)=>{const b=document.createElement('button');b.type='button';b.textContent=JN[i];b.dataset.j=j;b.onclick=async()=>{ji=j;if(!j)L=[];erabu();await document.fonts.load('100px Yomogi',j).catch(()=>{});narabe()};$('t').append(b)});
Object.keys(BU).forEach(k=>{const b=document.createElement('button');b.type='button';b.textContent=k;b.onclick=()=>{$('bu').value=BU[k];erabu();obi()};$('d').append(b)});
document.querySelectorAll('#k button').forEach(b=>b.onclick=()=>kata(b.dataset.k));$('ha').onclick=()=>{iki=.02;yogore=1};$('bu').value=Object.values(BU)[0];$('bu').oninput=()=>{erabu();obi()};
let T1;$('na').oninput=()=>{clearTimeout(T1);T1=setTimeout(async()=>{await document.fonts.load('100px Yomogi',$('na').value).catch(()=>{});narabe()},350)};
$('ph').onchange=async e=>{const f=e.target.files[0];if(!f)return;const r=URL.createObjectURL(f);try{foto=await img(r);await soto();$('ma').hidden=false}catch(x){$('n2').textContent='この写真は開けませんでした。JPEGかPNGでためしてください。'}};$('ma').onclick=async()=>{foto=null;$('ph').value='';await soto();$('ma').hidden=true};
async function matome(){await obi();const c=document.createElement('canvas');c.width=K.w;c.height=K.h+K.o;const x=c.getContext('2d');egaku();x.drawImage(v,0,0);if(K.o)x.drawImage(o,0,K.h);return new Promise(r=>c.toBlob(r,'image/jpeg',.93))}window.matome=matome;
$('b').onclick=async()=>{const b=await matome(),n=ka=='h'?'kanchu_hagaki.jpg':'kanchu_line.jpg',f=new File([b],n,{type:'image/jpeg'});if(navigator.canShare&&navigator.canShare({files:[f]})&&matchMedia('(pointer:coarse)').matches){try{await navigator.share({files:[f]});return}catch(e){if(e.name=='AbortError')return}}const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=n;document.body.append(a);a.click();a.remove();$('n2').textContent='保存しました（'+n+'）。'};
kata('s').then(()=>{window.__ready=1;requestAnimationFrame(koma)});document.fonts.ready.then(obi);
