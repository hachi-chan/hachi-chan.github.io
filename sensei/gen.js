"use strict";
/* 患者さんを、毎回つくる：6人の顔を場所ごとに混ぜて、クセを足す */
const RN=seed=>{let z=(abs(floor(seed))%2147483645)+1;const f=()=>(z=(z*16807)%2147483647)/2147483647;f();f();f();f.i=n=>floor(f()*n);f.r=(a,b)=>a+(b-a)*f();f.p=a=>a[floor(f()*a.length)];return f};
const SRC={m:["m1","m2","m3"],f:["f1","f2","f3"]};
/* 肌の絵を混ぜる */
const MSV=`in vec2 a2;in vec4 a0;out vec4 W;void main(){W=a0;gl_Position=vec4(a2/32767.*2.-1.,0.,1.);}`,MSF=`in vec4 W;out vec4 o;void main(){o=W;}`;
const MXV=`in vec2 a0;out vec2 T;void main(){T=a0*.5+.5;gl_Position=vec4(a0,0.,1.);}`,MXF=`in vec2 T;uniform sampler2D t0,t1,t2,m0,m1;uniform float w0[7],w1[7],w2[7];uniform vec3 g0,g1,g2;out vec4 o;
void main(){vec4 a=texture(m0,T),b=texture(m1,T);float r[7]=float[7](a.x,a.y,a.z,a.w,b.x,b.y,b.z);float A=0.,B=0.,C=0.,s=1e-4;for(int i=0;i<7;i++){A+=r[i]*w0[i];B+=r[i]*w1[i];C+=r[i]*w2[i];}s+=A+B+C;o=vec4((texture(t0,T).rgb*g0*A+texture(t1,T).rgb*g1*B+texture(t2,T).rgb*g2*C)/s,1.);if(A+B+C<.01)o=vec4(texture(t0,T).rgb*g0,1.);}`;
Object.assign(Stage.prototype,{
  mixInit(){if(this.mk0)return;const g=this.g,F=this.face,d=F.d,n=F.NU,W=d.RW,rw=new Float32Array(n*7);for(let j=0,k=0;j<n;j++)for(let e=k+d.Sn[j];k<e;k++){const i=d.Sc[k],t=F.Sv[k];if(i<NF)for(let r=0;r<7;r++)rw[j*7+r]+=t*W[r*NF+i]/255}F.rwU=rw;this.prog("msk",MSV,MSF);this.prog("mix",MXV,MXF);const S=512,vis=F.NR,q=[0,4].map(o=>{const a=new Uint8Array(vis*4);for(let i=0;i<vis;i++){const p=d.wid[i]*7;for(let c=0;c<4;c++)a[i*4+c]=o+c<7?clamp(rw[p+o+c])*255:0}return a}),mk=a=>{const f=this.fbo(S,S),v=this.vao([[this.buf(a),0,4,g.UNSIGNED_BYTE,true,4,0],[this.b2,2,2,g.UNSIGNED_SHORT,false,8,0]],this.ix),u=this.use("msk");g.bindFramebuffer(g.FRAMEBUFFER,f.f);g.viewport(0,0,S,S);g.disable(g.DEPTH_TEST);g.disable(g.BLEND);g.disable(g.CULL_FACE);g.bindVertexArray(v);g.drawElements(g.TRIANGLES,F.nFront,g.UNSIGNED_SHORT,0);g.bindFramebuffer(g.FRAMEBUFFER,null);return f};this.mk0=mk(q[0]);this.mk1=mk(q[1])},
  /* tx: 3枚の絵, sel: 場所ごとに何番の絵か, gain: 色合わせ */
  mixTex(tx,sel,gain,srgb){const g=this.g,W=1024,t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);const L=Math.log2(W)+1;g.texStorage2D(g.TEXTURE_2D,L,srgb?g.SRGB8_ALPHA8:g.RGBA8,W,W);const f=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,f);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,t,0);g.viewport(0,0,W,W);g.disable(g.DEPTH_TEST);g.disable(g.BLEND);const u=this.use("mix");tx.forEach((x,i)=>this.bind(u,"t"+i,i,x));this.bind(u,"m0",3,this.mk0.t);this.bind(u,"m1",4,this.mk1.t);for(let i=0;i<3;i++){g.uniform1fv(u["w"+i],Float32Array.from(sel,q=>q===i?1:0));g.uniform3f(u["g"+i],...(gain?gain[i]:[1,1,1]))}g.bindVertexArray(this.qb);g.drawArrays(g.TRIANGLE_STRIP,0,4);g.bindFramebuffer(g.FRAMEBUFFER,null);g.deleteFramebuffer(f);g.bindTexture(g.TEXTURE_2D,t);g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);if(this.aniso)g.texParameterf(g.TEXTURE_2D,this.aniso.TEXTURE_MAX_ANISOTROPY_EXT,min(srgb?4:2,g.getParameter(this.aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));return t}
});
/* クセ：顔ぜんたいの形を変える。p は基準の顔での場所、返すのは動く量（mm） */
const QUIRK={
 long:{n:"馬づら",f:(x,y,z,a)=>[0,-a*13*ss(38,-70,y)*ss(-190,-110,y),0]},
 short:{n:"つぶれた顔",f:(x,y,z,a)=>[0,a*11*ss(38,-70,y)*ss(-190,-110,y),0]},
 wide:{n:"横長の顔",f:(x,y,z,a)=>[x*.15*a*ss(-120,-60,y),0,0]},
 thin:{n:"細長い顔",f:(x,y,z,a)=>[-x*.13*a*ss(-120,-60,y),0,0]},
 ear:{n:"大きい耳",f:(x,y,z,a)=>{const e=exp(-(((y-12)/36)**2+((z+8)/34)**2))*ss(60,72,abs(x));return[sgn(x)*16*a*e,(y-8)*.42*a*e,7*a*e]}},
 slant:{n:"ななめの顔",f:(x,y,z,a)=>{const t=ss(40,-60,y)*ss(-150,-90,y);return[a*9*t,0,0]}},
 lop:{n:"左右ちがう顔",f:(x,y,z,a)=>{const h=Math.tanh(x/26);return[0,h*6*a*exp(-(((y+10)/62)**2)),0]}},
 beak:{n:"前に出た顔",f:(x,y,z,a)=>[0,0,a*13*exp(-((x/34)**2+((y+24)/34)**2))]},
 dish:{n:"しゃもじ顔",f:(x,y,z,a)=>[0,0,-a*9*exp(-((x/40)**2+((y+4)/40)**2))]},
 jowl:{n:"たれたほほ",f:(x,y,z,a)=>{const e=exp(-(((abs(x)-52)/22)**2+((y+46)/26)**2));return[sgn(x)*7*a*e,-9*a*e,5*a*e]}},
 brow:{n:"出たおでこ",f:(x,y,z,a)=>[0,0,a*11*exp(-((x/46)**2+((y-78)/24)**2))]},
 apple:{n:"出たほほ骨",f:(x,y,z,a)=>{const e=exp(-(((abs(x)-45)/14)**2+((y-6)/13)**2));return[sgn(x)*8*a*e,2*a*e,9*a*e]}}
};
/* 患者さん1人の設計図 */
function mkSpec(seed,o={}){const r=RN(seed),g=o.g||(r()<.52?"m":"f"),all=[...SRC.m,...SRC.f],own=SRC[g],two=[r.p(own),r.p(own)],odd=r()<.55?r.p(all):r.p(own),src={},amt={};if(two[0]===two[1])two[1]=own[(own.indexOf(two[0])+1+r.i(2))%3];const pool=[...new Set([two[0],two[1],odd])];
  for(const k of RK){src[k]=r()<.55?two[0]:pool[r.i(pool.length)];amt[k]=k==="eye"?r.r(.85,1.12):r.r(.8,1.28)}/* 長い顔（m2, f3）と短い顔は、鼻・口・えら・あごを混ぜると皮が折れこむので、そろえる */const dr=k=>k==="m2"||k==="f3",lo=["jaw","chin","mouth","nose"],lc=dr(src.jaw),cd=pool.filter(k=>dr(k)===lc);for(const k of lo)if(dr(src[k])!==lc)src[k]=cd[r.i(cd.length)];if(src.mouth[0]!==g)amt.mouth=1;
  const qk=Object.keys(QUIRK),q={},n=1+(r()<.6?1:0)+(r()<.25?1:0);for(let i=0;i<n;i++){const k=r.p(qk);if((k==="long"&&q.short)||(k==="short"&&q.long)||(k==="wide"&&q.thin)||(k==="thin"&&q.wide)||(k==="beak"&&q.dish)||(k==="dish"&&q.beak))continue;q[k]=(k==="slant"||k==="lop"?(r()<.5?-1:1):1)*r.r(.6,1.25)}
  const tone=[1,1,1].map(()=>r.r(.94,1.06)),dk=r.r(.72,1.10),nat=[[[.005,.005,.006],[.035,.03,.028],[.20,.18,.17]],[[.012,.007,.005],[.075,.045,.028],[.34,.24,.17]],[[.05,.045,.045],[.22,.21,.21],[.62,.60,.60]],[[.05,.02,.07],[.24,.12,.30],[.70,.52,.76]],[[.06,.018,.008],[.30,.11,.045],[.78,.45,.26]]],age=g==="m"?r.i(48)+20:r.i(48)+20;
  const wk=WISH.filter(w=>!w.x&&(w.id!=="any"||r()<.5)),w=o.wish?WISH.find(x=>x.id===o.wish):r.p(wk),tk=Object.keys(TRAITS);
  return{seed,g,src,amt,q,tone:tone.map(x=>x*dk),hair:src.top[0]===g?src.top:two[0],hc:nat[age>58&&r()<.7?2:r()<.55?0:r()<.6?1:r()<.7?3:4],bald:g==="m"&&r()<.16,name:o.name||r.p(NAMES)+"さん",age,job:r.p(JOBS),tr:o.tr||r.p(tk),wish:w.id,f0:g==="m"?r.r(88,150):r.r(165,240),k:g==="m"?r.r(.90,1.08):r.r(1.02,1.18),oil:r.r(.3,1),lim:Array.from({length:10},()=>r())}}
/* 設計図から、顔のデータを混ぜて作る */
function mixPerson(sp){const D=F.d,g=sp.g,T=D["T"+g],W=D.RW,dat=k=>DATA[k][1],meta=k=>DATA[k][0],out=new Float32Array(NM*3),V=F.VS;const g0=sp.src;
  for(let i=0;i<NM;i++){let x=0,y=0,z=0,s=0;if(i<NF){for(let r=0;r<7;r++){const w=W[r*NF+i];if(w<3)continue;const k=RK[r],d=dat(g0[k]).D,a=sp.amt[k]*w;x+=d[i]*a;y+=d[NM+i]*a;z+=d[2*NM+i]*a;s+=w}if(s>0){x/=s;y/=s;z/=s}}else{const d=dat(g0.mouth).D;x=d[i];y=d[NM+i];z=d[2*NM+i]}out[i]=x;out[NM+i]=y;out[2*NM+i]=z}
  const ap=(x,y,z)=>{const o=[0,0,0];for(const k in sp.q){const m=QUIRK[k].f(x,y,z,sp.q[k]);o[0]+=m[0];o[1]+=m[1];o[2]+=m[2]}return o};for(let i=0;i<NM;i++){const m=ap(V[i*3],V[i*3+1],V[i*3+2]);out[i]+=m[0]*200;out[NM+i]+=m[1]*200;out[2*NM+i]+=m[2]*200}
  const ek=g0.eye,Tec=F.m["ec"+g],Tke=F.m["ke"+g],tg=ek[0],a=sp.amt.eye,ec=[0,1].map(i=>{const b=F.m["ec"+tg][i],c=meta(ek).ec[i],m=ap(...ECS[i]);return[0,1,2].map(q=>Tec[i][q]+(c[q]-b[q])*a+m[q])}),ke=Tke+(meta(ek).ke-F.m["ke"+tg])*a;
  S.mixInit();const n=F.NU,rw=F.rwU,A=new Uint8Array(n);for(let j=0;j<n;j++){let s=0,t=1e-4;for(let r=0;r<7;r++){const w=rw[j*7+r];if(w>.01){s+=w*dat(g0[RK[r]]).A[j];t+=w}}A[j]=t>.2?s/t:dat(g0.top).A[j]}
  return[{g,ec,ke,tm:meta(g0.cheek).tm},{D:out,A}]}
