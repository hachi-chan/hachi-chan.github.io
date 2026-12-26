/* 水がとまるまで　水に映っている扉だけが、開いている */
'use strict'; (() => {
const $ = s => document.querySelector(s), cv = $('#c'), st = $('#st'), elA = $('#a'), elS = $('#s'), elO = $('#oto'), elM = $('#mic'), elW = $('#mw'), elH = $('#hk');
const rnd = Math.random, PI = Math.PI, cl = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, ez = x => x * x * (3 - 2 * x);
const PC = !!window.matchMedia && matchMedia('(pointer: fine)').matches && !matchMedia('(any-pointer: coarse)').matches, TEST = /test/.test(location.hash), FAST = TEST && /fast/.test(location.hash) ? .15 : 1, wait = ms => new Promise(r => setTimeout(r, ms * FAST)), now = () => performance.now();
const KEY = 'mizu2', KAKUNIN = 0; /* 確認用：どの時間からでも始められる。外に出す時は 0 にする */ let sv = { loop: 0, asa: 0 }; try { sv = Object.assign(sv, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(sv)); } catch (e) {} };

/* ───────── 音：全部、本物の録音（切り出し表は oto.js、録った人の一覧は oto-credits.md）。部屋の響きも、本物の建物で測った物 */
let AC = null, OUT = null, WET = null, on = true, humG = null, denG = null, lapG = null, lapF = null, akG = null, akF = null;
const OT = window.OTO, RW = {}, BF = {}, LA = {}; for (const k of ['mijikai', 'hibiki', 'heya', 'denki', 'nami', 'hiku', 'asa']) RW[k] = fetch(`e/o_${k}.mp3`, { priority: 'low' }).then(r => r.ok ? r.arrayBuffer() : null).catch(() => null);
function initA() {
  if (AC) { if (AC.state !== 'running') AC.resume(); return; }
  try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
  const cp = AC.createDynamicsCompressor(); cp.threshold.value = -16; cp.ratio.value = 5; cp.attack.value = .002; cp.release.value = .2; OUT = AC.createGain(); OUT.gain.value = on ? 1 : 0; OUT.connect(cp); { const g = AC.createGain(); g.gain.value = .62; cp.connect(g); g.connect(AC.destination); }
  const G_ = (v, to) => { const g = AC.createGain(); g.gain.value = v; g.connect(to); return g; };
  WET = G_(1, OUT); WET.disconnect(); humG = G_(0, OUT); humG.gain.setTargetAtTime(1, AC.currentTime, 1.2); denG = G_(.055, humG); const heG = G_(.15, humG); lapG = G_(0, OUT); lapG.connect(G_(.4, WET)); lapF = AC.createBiquadFilter(); lapF.type = 'lowpass'; lapF.frequency.value = 900; lapF.connect(lapG); akG = G_(0, OUT); akG.connect(G_(.5, WET)); akF = AC.createBiquadFilter(); akF.type = 'lowpass'; akF.frequency.value = 170; akF.connect(akG);
  const lo = (k, to) => { const q = AC.createBufferSource(), [x, y] = OT.lp['o_' + k]; q.buffer = BF[k]; q.loop = true; q.loopStart = x; q.loopEnd = y; q.connect(to); q.start(0, x); };
  const de = (k, f) => RW[k].then(b => b && AC.decodeAudioData(b)).then(b => { if (b) { BF[k] = b; f && f(); } }).catch(() => {});
  de('mijikai'); de('asa'); de('hibiki', () => { const c = AC.createConvolver(); c.buffer = BF.hibiki; WET.connect(c); c.connect(OUT); }); de('heya', () => lo('heya', heG)); de('denki', () => lo('denki', denG)); de('nami', () => lo('nami', lapF)); de('hiku', () => lo('hiku', akF));
}
/* n=名前 v=大きさ px=左右 wet=響き dry=じかの音 at=何秒後 k=速さ（高さ） lp=遠い時のこもり */
function pl(n, v = 1, { px = 0, wet = .5, dry = 1, at = 0, k = 1, lp = 0 } = {}) {
  if (!AC || !BF.mijikai) return; const L_ = OT.t[n]; let i = rnd() * L_.length | 0; if (L_.length > 1 && i === LA[n]) i = (i + 1) % L_.length; LA[n] = i;
  const t = AC.currentTime + at, q = AC.createBufferSource(), g = AC.createGain(); q.buffer = BF.mijikai; q.playbackRate.value = k; g.gain.value = v * OT.g; let o = q; if (lp) { const f = AC.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lp; o.connect(f); o = f; } o.connect(g); o = g;
  if (px && AC.createStereoPanner) { const p = AC.createStereoPanner(); p.pan.value = cl(px, -1, 1); g.connect(p); o = p; }
  const d = AC.createGain(), w = AC.createGain(); d.gain.value = dry; w.gain.value = wet; o.connect(d); d.connect(OUT); o.connect(w); w.connect(WET); q.start(t, L_[i][0], L_[i][1]);
}
const se = {
  chapun: (px = 0, k = 1, v = 1) => pl('chapun', 1.25 * v, { px, k: k * (.94 + rnd() * .12), wet: .55 }),
  shizuku: (px = 0, v = 1) => pl('shizuku', .6 * v, { px, k: .85 + rnd() * .3, wet: 1.5, dry: .7 }),
  batan: (px = 0, v = 1, far = 0) => pl('batan', .62 * v, { px, k: .9 + rnd() * .06, wet: .8, dry: 1 - far, lp: far > .5 ? 1500 : 0 }),
  kii: (px = 0, v = 1) => pl('kii', 2.6 * v, { px, k: .78 + rnd() * .2, wet: 1.0, dry: .4 }),
  hadashi: (px = 0, v = 1) => pl('hadashi', 1.15 * v, { px, k: .93 + rnd() * .12, wet: .8, dry: .65 }),
  ashi: (n = 5, px = 0) => { for (let i = 0; i < n; i++) pl('hadashi', .5 + .55 * i / n, { at: i * .43 + rnd() * .03, px, k: .9 + rnd() * .12, wet: 1, dry: .5 }); },
  kutsu: (px = 0, v = 1) => { pl('kutsu', .46 * v, { px, k: .94 + rnd() * .1, wet: .8, dry: .65 }); if (rnd() < .45) se.kagi(px, .4 * v, 2); },
  kagi: (px = 0, v = 1, n = 5) => { for (let i = 0; i < Math.ceil(n / 2); i++) pl('kagi', 2.2 * v * (1 - i * .15), { at: i * .13 + rnd() * .03, px, k: .9 + rnd() * .2, wet: .8, dry: .6 }); },
  kachi: (px = 0) => pl('kachi', .75, { px, wet: .5 }),
  iki: (px = 0, v = 1) => pl('iki', 1.1 * v, { px, k: .9, wet: .6, dry: .8 }),
  don: (px = 0, v = 1) => pl('don', .55 * v, { px, k: .9, wet: .9, dry: .45, lp: 2600 }),
  kon: (v = 1, wet = .8) => pl('kon', .9 * v, { wet: wet * .7, k: .95 + rnd() * .1 }),
  jiji: () => { [0, .07, .22, .27, .6].forEach(at => pl('jiji', 1.3, { at, wet: .4 })); if (denG) { const t = AC.currentTime, g = denG.gain; g.cancelScheduledValues(t);[[0, .02], [.07, .5], [.12, .02], [.22, .45], [.27, .02], [.6, .4], [.66, .055]].forEach(([a, v]) => g.setTargetAtTime(v, t + a, .006)); } },
  hibiki: () => { if (!AC || !BF.hiku) return; const t = AC.currentTime, q = AC.createBufferSource(), g = AC.createGain(); q.buffer = BF.hiku; q.playbackRate.value = .7; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.85, t + .5); g.gain.setTargetAtTime(0, t + 1.6, .7); q.connect(g); g.connect(OUT); { const w = AC.createGain(); w.gain.value = .8; g.connect(w); w.connect(WET); } q.start(t, 2 + rnd() * 4, 5); },
  tori: () => { if (!AC || !BF.asa) return; const q = AC.createBufferSource(), g = AC.createGain(); q.buffer = BF.asa; g.gain.value = .8; q.connect(g); g.connect(OUT); q.start(AC.currentTime + .2); }
};
elO.onclick = () => { initA(); on = !on; if (OUT) OUT.gain.setTargetAtTime(on ? 1 : 0, AC.currentTime, .05); elO.textContent = on ? '音　入' : '音　切'; };

/* ───────── 絵 */
const gl = cv.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' });
const VS = `#version 300 es
in vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`, FS = `#version 300 es
precision highp float;
uniform vec2 uRes;uniform vec3 uV;uniform sampler2D tA,tB,tR,tS,tT,tH,tP,tQ,tF;uniform float uWd;uniform vec3 uLt;uniform sampler2D tO,tZ;uniform vec4 uFg[4],uFc[4],uFd[4],uAg[3],uAc[3],uAd[3],uSh[6],uJ,uTe[5],uZb,uZr;uniform vec2 uFr[4],uAr[3],uJo,uZa;uniform float uSy[6],uDa,uHi,uPu;
uniform float uOr;uniform float uT,uDim,uRa,uRb,uRot,uSide,uMir,uE,uDay,uFl,uBk,uTa,uNoK;uniform vec2 uClk,uFp;uniform vec3 uInk;out vec4 oC;
const float F=1272.,YW=1275.;
float hs(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
vec3 ln(vec3 c){return c*(c*(c*.305306+.682171)+.012523);}
float sg(vec2 p,vec2 a,vec2 b,float w){vec2 d=b-a,q=p-a;float h=clamp(dot(q,d)/dot(d,d),0.,1.);return smoothstep(w+.8,w-.8,length(q-d*h));}
float hand(vec2 p,vec2 c){if(distance(p,c)>30.)return 0.;vec2 m=vec2(-sin(uClk.y),-cos(uClk.y)),h=vec2(-sin(uClk.x),-cos(uClk.x));return max(sg(p,c-m*4.,c+m*20.,.9),sg(p,c-h*3.,c+h*13.,1.6));}
float cau(vec2 p,float t){vec2 q=p*.0105,a=vec2(sin(q.y*2.1+t)+sin(q.x*1.3-q.y*2.7+t*1.3),cos(q.x*2.3-t*.9)+sin(q.y*1.7+q.x*2.9-t*1.1));a+=.55*vec2(sin(q.y*5.3-t*1.7+a.x),cos(q.x*4.9+t*1.5+a.y));float k=1.-abs(sin(q.x*3.4+a.x*1.5+t*.7)*.5+sin(q.y*3.7+a.y*1.5-t*.6)*.5);return pow(k,6.);}
vec3 dayc(vec3 c,vec2 p,float yb){if(uDay<=0.)return c;float s=cau(p*vec2(.52,.66)+vec2(30.,0.),uT*.6);float x=p.x+yb*.42,b=smoothstep(330.,372.,x)*smoothstep(700.,650.,x)+smoothstep(790.,832.,x)*smoothstep(1130.,1080.,x);b*=smoothstep(-30.,40.,yb);return c*mix(vec3(1.),vec3(1.10,1.03,.92),uDay)*(1.+uDay*(b*vec3(1.05,.86,.58)+s*vec3(.62,.58,.48)*smoothstep(900.,60.,yb)));}
float sd(float x){return uWd*smoothstep(498.,592.,abs(x-540.)*1.);}
float bars(vec2 p,float ez,float f){float X=(p.x-540.)/F*11.15+4.24,Z=(1170.-p.y)/F*11.15+ez-f;if(Z>1.09)return 0.;float v=abs(fract(X/.12+.5)-.5)*.12,w=abs(fract(X/1.35+.5)-.5)*1.35;return .92*max(max(smoothstep(.0115,.004,v),smoothstep(.024,.013,w)),max(smoothstep(.031,.019,abs(Z-1.05)),smoothstep(.019,.008,abs(Z-.10))));}
vec4 oyo(vec2 p,int i){vec4 G=uAg[i],C=uAc[i],D=uAd[i];vec2 q=(p-G.xy)/G.z;float h=-q.y;if(abs(q.x)>.74||h<-.03||h>1.95||p.x<D.x||p.x>D.y||p.y<D.z||p.y>D.w)return vec4(0.);vec4 t=textureLod(tO,vec2((C.x+.5+q.x*C.z/1.5)/8.,(C.y+(1.96-h)/2.)/2.),0.);if(uAr[i].x>.5)t.a*=1.-bars(p,.9,uAr[i].y);t.a*=G.w;t.rgb=ln(t.rgb)*C.w*uDim*max(uDa,smoothstep(.80,.97,t.g)*.5);return t;}
float tegata(vec2 p,vec4 T){vec2 d=p-T.xy;if(T.w<=0.||dot(d,d)>1500.)return 0.;float cs=cos(T.z),sn=sin(T.z);d=mat2(cs,-sn,sn,cs)*d;float m=sg(d,vec2(-4.,5.),vec2(4.,6.),8.5);for(int j=0;j<4;j++){float a=(float(j)-1.5);m=max(m,sg(d,vec2(a*4.9,-3.),vec2(a*7.6,-20.+abs(a-.3)*2.6),2.25));}m=max(m,sg(d,vec2(8.,4.),vec2(17.,-5.),2.6));return m*T.w*(.62+.38*hs(floor(p*.7)));}
vec3 LA(vec2 p){float gp=0.;if(uJ.y>uJ.x&&p.x>uJ.x&&p.x<uJ.y&&p.y>uJ.z&&p.y<uJ.w){float k=(p.x-uJ.x)/(uJ.y-uJ.x);gp=step(1.-uJo.y/(uJ.y-uJ.x),k);p.x-=uJo.x;}vec2 u=(p+vec2(60.,20.))/vec2(1200.,1350.);vec3 c=ln(texture(tA,u).rgb);float w=sd(p.x);if(w>0.||(uWd>.5&&p.y>1325.))c=mix(c,ln(texture(tP,(p+vec2(1200.,20.))/vec2(3480.,1580.)).rgb),p.y>1325.?1.:w);c=mix(c,vec3(.02,.03,.033),hand(p,vec2(396.9,528.7)));c*=1.-.93*gp;float tg=0.;for(int i=0;i<5;i++)tg=max(tg,tegata(p,uTe[i]));c*=1.-.55*tg;c*=uDim*uDa;float yb=YW-p.y;c*=1.+min(uE*9.,1.)*(cau(p,uT*1.3)-.13)*.55*exp(-max(yb,0.)/420.);c=dayc(c,p,yb);if(uRa>0.)c+=ln(texture(tS,u).rgb)*uRa*(1.-w);for(int i=0;i<3;i++)if(uAg[i].w>0.){vec4 t=oyo(p,i);c=mix(c,t.rgb,t.a);}if(uHi>0.)c+=uHi*uDim*(.10+c*.5)*vec3(.92,1.,.97)*(cau(p*vec2(.62,.8)+vec2(uT*14.,0.),uT*1.7)*2.3+.12);return c;}
float fig(vec2 p,int i){vec4 G=uFg[i],C=uFc[i],D=uFd[i];vec2 q=(p-G.xy)/G.z;float h=-q.y;if(abs(q.x)>.74||h<-.03||h>1.95||p.x<D.x||p.x>D.y||p.y<D.z||p.y>D.w)return 0.;float a=textureLod(tF,vec2((C.x+.5+q.x*C.z/1.5)/8.,(C.y+(1.96-h)/2.)/4.),0.).r;if(uFr[i].x>.5)a*=1.-bars(p,-.9,uFr[i].y);return a*G.w;}
vec3 LB(vec2 p){vec2 u=(p+vec2(90.,300.))/vec2(1260.,1410.);vec3 c=ln(texture(tB,u).rgb);float w=sd(p.x);if(w>0.)c=mix(c,ln(texture(tQ,(p+vec2(1200.,300.))/vec2(3480.,1410.)).rgb),w);c=mix(c,vec3(.02,.03,.033),hand(p,vec2(396.9,337.9)));c*=uDim;c=dayc(c,p,1065.-p.y);vec3 r=ln(texture(tR,u).rgb)*(1.-w);{float k=0.;for(int i=0;i<4;i++)if(uFg[i].w>0.)k=max(k,fig(p,i));c*=1.-.988*k;r*=1.-k;}c+=mix(r,r.rrr*vec3(1.1,.98,.80)*1.3,uDay)*uRb;if(uTa>0.&&p.y>215.&&p.y<345.&&p.x>0.&&p.x<1080.)c=mix(c,uInk,texture(tT,vec2(p.x/1080.,(p.y-215.)/130.)).r*uTa);
 if(uLt.z>0.){vec2 d=p-uLt.xy;float q=dot(d,d);c+=vec3(1.,.97,.88)*uLt.z*(5.*exp(-q/64.)+.60*exp(-q/1300.)+.075*exp(-q/24000.));}
 if(uFl>0.){vec2 d=(p-uFp)*vec2(1.,.8);float g=uFl*uFl;c+=vec3(1.,.99,.93)*(g*7.*exp(-dot(d,d)/(9000.+g*260000.))+g*g*1.4);}return c;}
vec4 bi(vec2 u){vec2 s=vec2(96.,120.),x=u*s-.5,f=fract(x);x-=f;vec4 c=vec4(x.x-.5,x.x+1.5,x.y-.5,x.y+1.5);vec2 f2=f*f,f3=f2*f,w0=(1.-3.*f+3.*f2-f3)/6.,w1=(4.-6.*f2+3.*f3)/6.,w2=(1.+3.*f+3.*f2-3.*f3)/6.,w3=f3/6.;vec4 S=vec4(w0.x+w1.x,w2.x+w3.x,w0.y+w1.y,w2.y+w3.y),o=c+vec4(w1.x,w3.x,w1.y,w3.y)/S;float sx=S.x/(S.x+S.y),sy=S.z/(S.z+S.w);
 return mix(mix(texture(tH,vec2(o.y,o.w)/s+vec2(0.)),texture(tH,vec2(o.x,o.w)/s),sx),mix(texture(tH,vec2(o.y,o.z)/s),texture(tH,vec2(o.x,o.z)/s),sx),sy);}
vec3 water(vec2 q,float hz,vec2 fr){
 float e=(q.y-hz)/F,t=.9/e,dx=(q.x-540.)/F,X=dx*t;vec4 h=bi(vec2((X+4.32)/8.64,(t-.155)/10.80));
 float vr=sqrt(max(h.b,0.)),far=smoothstep(1.5,9.,t);vec2 g=h.rg*mix(1.,.55,far);
 vec2 w=vec2(X,t)*7.;g+=vr*.42*vec2(sin(w.x*2.1+w.y*1.3+uT*3.1)+sin(w.y*3.7-w.x*1.1-uT*4.3)*.7,sin(w.y*2.7-uT*3.7+w.x*.8)+sin(w.x*3.1+w.y*1.9+uT*4.9)*.7)*(1.-far*.5);
 vec3 c=vec3(0.);float vv=vr*(.35+1.1*far)+.0004;vec3 d=vec3(dx,1.,-e);
 for(int i=0;i<6;i++){float j=(float(i)+hs(fr+float(i)*3.1+fract(uT)*17.))/6.-.5;vec2 k=g+vec2(j*.5*(mod(float(i),2.)*2.-1.),j*1.7)*vv;vec3 n=normalize(vec3(-k,1.));vec3 R=d-2.*dot(d,n)*n;R.y=max(R.y,.22);vec2 o=F*vec2(R.x/R.y-dx,R.z/R.y-e)*(1.-t/12.4);o=o/(1.+length(o)/900.);
  if(hz>1000.)c+=LB(vec2(q.x+o.x,2340.-q.y-o.y));else c+=LA(vec2(1080.-q.x-o.x,2340.-q.y-o.y));}
 c/=6.;float fz=mix(.66,.93,smoothstep(2.6,9.5,t));vec2 fl=vec2(X+dx*.8-g.x*1.6,t+.8-g.y*1.6);vec2 gr=abs(fract(fl/.5+.5)-.5)*.5;float tl=smoothstep(.020*t*.5+.006,.004,min(gr.x,gr.y));
 vec3 bed=vec3(.020,.040,.043)*(1.-.55*tl)*uDim*smoothstep(7.,1.2,t);bed+=uDay*vec3(.07,.19,.20)*(.6+cau(fl*95.,uT*.8)*.9)*smoothstep(9.,1.,t)*(1.-.4*tl);
 float gt=max(dot(c,vec3(.3,.6,.1))-.55,0.);return c*fz*vec3(.86,.955,.97)+gt*gt*vr*9.+bed;}
void main(){vec2 fr=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y),fv=uOr<1.?fr:uOr<2.?vec2(uRes.y-fr.y,fr.x):uOr<3.?uRes-fr:vec2(fr.y,uRes.x-fr.x),p=(fv-uV.yz)/uV.x-vec2(540.,1170.);float cs=cos(uRot),sn=sin(uRot);p=mat2(cs,-sn,sn,cs)*p+vec2(540.,1170.);vec2 q=p;if(uMir>.5)q.x=1080.-q.x;vec3 c;
 vec3 c1=vec3(0.);bool up=q.y<YW||abs(q.x-540.)*.9>4.3*(q.y-1170.);if(uSide<1.){if(up)c=LA(q);else c=water(q,1170.,fr);c*=1.-.55*exp(-abs(q.y-YW)/3.)*step(YW-1.,q.y);}
 if(uSide>0.){if(!up)c1=LB(vec2(q.x,2340.-q.y));else if(q.y>=YW)c1=LA(q)*vec3(.80,.888,.902);else c1=water(vec2(1080.-q.x,2340.-q.y),960.,fr);}c=uSide<=0.?c:uSide>=1.?c1:mix(c,c1,uSide);
 for(int i=0;i<6;i++){vec4 s=uSh[i];if(s.w<=0.)continue;vec2 e=vec2(s.z,s.z*1.14),d=(p-s.xy)/e;float r=dot(d,d);if(r<1.){float z=sqrt(1.-r);vec2 o=vec2(540.,700.)-d*(1.25-.45*z)*vec2(440.,470.);vec3 k=LA(clamp(o,vec2(30.,150.),vec2(1050.,1236.)));k=k*(.42+.72*z)+vec3(.9,1.,1.)*uDim*(1.9*smoothstep(.24,.05,length((d-vec2(-.36,-.44))*vec2(1.,1.5)))+.55*smoothstep(.17,.0,abs(sqrt(r)-.80))*smoothstep(.15,.95,d.y));c=mix(c,k,smoothstep(1.,.88,r)*s.w);}
  vec2 g=(p-vec2(s.x,2.*uSy[i]-s.y))/(e*vec2(1.,1.35));float q2=dot(g,g);if(q2<1.&&p.y>YW)c=mix(c,vec3(.46,.55,.55)*uDim,.5*smoothstep(1.,.1,q2)*s.w);}
 if(uZa.x>0.&&p.x>uZb.x&&p.x<uZb.z&&p.y>uZb.y&&p.y<uZb.w){vec4 t=textureLod(tZ,mix(uZr.xy,uZr.zw,(p-uZb.xy)/(uZb.zw-uZb.xy)),0.);float v=(p.y-uZb.y)/(uZb.w-uZb.y);c=mix(c,ln(t.rgb)*1.15,t.a*uZa.x);}
 float ed=uWd>.5?smoothstep(-900.,-1190.,p.x)+smoothstep(1980.,2270.,p.x):smoothstep(-52.,-150.,p.x)+smoothstep(1132.,1230.,p.x);c*=1.-min(ed,1.);
 c*=1.-uZa.y*uZa.x*smoothstep(880.,1290.,p.y);vec2 vg=(fr/uRes-.5);c*=1.-dot(vg,vg)*.42;c*=1.-uPu*smoothstep(.10,.52,dot(vg,vg)*1.05)*vec3(.78,1.,1.);c*=1.-uBk;c=mix(c,.8+.2*(1.-exp(-(c-.8)/.2)),step(.8,c));c=pow(max(c,0.),vec3(1./2.2));oC=vec4(c+(hs(fr+fract(uT)*61.)-.5)*.022,1.);}`;
let pr = null, U = {}; const T = {};
function shader(ty, s) { const o = gl.createShader(ty); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; }
function initGL() {
  pr = gl.createProgram(); gl.attachShader(pr, shader(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, shader(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr)); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const a = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  for (const n of 'uRes uV uT uDim uRa uRb uRot uSide uMir uE uDay uFl uFp uBk uTa uInk uClk uWd uOr uFg uFc uFd uFr uAg uAc uAd uAr uSh uSy uJ uJo uTe uZa uZb uZr uDa uHi uPu uLt tA tB tR tS tT tH tP tQ tF tO tZ'.split(' ')) U[n] = gl.getUniformLocation(pr, n); 'ABRSTHPQFOZ'.split('').forEach((k, i) => gl.uniform1i(U['t' + k], i));
  T.H = gl.createTexture(); gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, T.H); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, NX, NY, 0, gl.RGBA, gl.FLOAT, null); par(gl.LINEAR);
}
function par(m) { gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, m); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); }
function up(k, im) { const i = 'ABRSTHPQFOZ'.indexOf(k); if (!T[k]) T[k] = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, T[k]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); if ('TFOZ'.includes(k)) par(gl.LINEAR); else { gl.generateMipmap(gl.TEXTURE_2D); par(gl.LINEAR_MIPMAP_LINEAR); } }

/* 画面の大きさ。1080×2340 の紙の、まん中に目の高さ */
let sc = 1, ox = 0, oy = 0, dpr = 1, dq = 2, wide = 0, wl = null, a0 = -1, rel = 0;
/* ひっくり返す時だけ、絵をスマホの体に固定する（画面の自動回転に、ついていかない） */
const ang = () => { const o = screen.orientation, a = o && o.angle !== undefined ? o.angle : window.orientation || 0; return (a + 360) % 360; }, kotei = v => { a0 = v ? ang() : -1; size(); };
function size() { rel = a0 < 0 ? 0 : (ang() - a0 + 360) % 360; const yoko = rel % 180 > 0, w = yoko ? innerHeight : innerWidth, h = yoko ? innerWidth : innerHeight; sc = Math.min(w / 1080, h / 1900); ox = (w - 1080 * sc) / 2; oy = (h - 2340 * sc) / 2; dpr = Math.min(window.devicePixelRatio || 1, dq); cv.width = Math.round(innerWidth * dpr); cv.height = Math.round(innerHeight * dpr); gl.viewport(0, 0, cv.width, cv.height); place(); if (w / sc > 1190 && !wl) wl = Promise.all([load('e/AW.webp'), load('e/BW.webp')]).then(([a, b]) => { up('P', a); up('Q', b); wide = 1; }, () => { wl = null; }); }
function place() { const W = innerWidth, H = innerHeight; st.style.transform = (rel === 90 ? `matrix(0,-1,1,0,0,${H}) ` : rel === 270 ? `matrix(0,1,-1,0,${W},0) ` : rel ? `matrix(-1,0,0,-1,${W},${H}) ` : '') + `translate(${ox}px,${oy}px) scale(${sc}) translate(540px,1170px) rotate(${X.rot}rad) translate(-540px,-1170px)`; }

/* ───────── 水：小さな波の計算。たて120×よこ96のます */
const NX = 96, NY = 120, W = NX + 2, D = .09, X0 = -4.32, Y0 = .155, N_ = W * (NY + 2), Hh = new Float32Array(N_), Vv = new Float32Array(N_), En = new Float32Array(NX * NY), Tx = new Float32Array(NX * NY * 4), C2 = (2.15 / D) ** 2;
const wa = { E: 0, damp: .52, still: 0 };
let simA = 0; const HS = 1 / 120; /* 1回の幅を、いつも同じにする（こまの速さがゆれても、波がふくらんでいかないように） */
function sim(dt) {
  simA = Math.min(simA + dt, .05); const n = simA / HS | 0, h = HS, kd = wa.damp + wa.still * 5; simA -= n * HS; for (let k = 0; k < n; k++) {
    for (let i = 1; i <= NX; i++) { Hh[i] = Hh[i + W]; Hh[(NY + 1) * W + i] = Hh[NY * W + i]; } for (let j = 0; j <= NY + 1; j++) { Hh[j * W] = Hh[j * W + 1]; Hh[j * W + NX + 1] = Hh[j * W + NX]; }
    for (let j = 1; j <= NY; j++) { let p = j * W + 1; for (let i = 0; i < NX; i++, p++) { const l = Hh[p - 1] + Hh[p + 1] + Hh[p - W] + Hh[p + W] - 4 * Hh[p]; Vv[p] += (C2 * l - kd * Vv[p]) * h; } }
    const q = 1 - .35 * h; for (let p = W; p < N_ - W; p++) Hh[p] = (Hh[p] + Vv[p] * h) * q;
  }
  let s = 0; const a = Math.min(1, dt * 9), i2 = .5 / D; for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const p = (j + 1) * W + i + 1, gx = (Hh[p + 1] - Hh[p - 1]) * i2, gy = (Hh[p + W] - Hh[p - W]) * i2, g = gx * gx + gy * gy, k = j * NX + i; En[k] += (g - En[k]) * a; s += g; Tx[k * 4] = gx; Tx[k * 4 + 1] = gy; Tx[k * 4 + 2] = En[k]; }
  wa.E = Math.sqrt(s / (NX * NY)); if (!(wa.E < 30)) { Hh.fill(0); Vv.fill(0); En.fill(0); Tx.fill(0); wa.E = 0; } gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, T.H); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, NX, NY, gl.RGBA, gl.FLOAT, Tx);
}
function yura(x, y, a, r = .17) { if (X.kara === 1) { wa.E = Math.hypot(wa.E, a * .06); return; } const R = r * 3 / D | 0, ci = (x - X0) / D, cj = (y - Y0) / D; for (let j = Math.max(0, cj - R | 0); j <= Math.min(NY - 1, cj + R + 1); j++) for (let i = Math.max(0, ci - R | 0); i <= Math.min(NX - 1, ci + R + 1); i++) { const d = ((i - ci) ** 2 + (j - cj) ** 2) * D * D / (r * r); Vv[(j + 1) * W + i + 1] -= a * (1 - d) * Math.exp(-d) * 9; } }
function zenbu(a) { for (let k = 0; k < 16; k++) yura(-4 + rnd() * 8, .8 + rnd() * 9.8, a * (.4 + rnd() * .8) * (rnd() < .5 ? 1 : -1), .24 + rnd() * .3); }
const calm = async (th = .0030, mx = 12000) => { const t0 = now(), run = G.run; while (wa.E > th && now() - t0 < mx * FAST) { await wait(120); if (run !== G.run) return; } };

/* ───────── 動く物 */
const X = { da: 1, hi: 0, dA: 0, dB: 0, za: 0, zf: 0, zb: [0, 0, 1, 1], zr: [0, 0, 1, 1], yu: 0, t: 0, dim: 1, ra: 0, rb: 0, rot: 0, side: 0, sd: 0, mir: 0, day: 0, fl: 0, fp: [540, 900], bk: 1, ta: 0, ch: 9, cm: 0, pul: 0 };
const an = []; function go(o, k, to, ms, e = ez) { ms *= FAST; return new Promise(r => { for (let i = an.length; i--;) if (an[i].o === o && an[i].k === k) { an[i].r(); an.splice(i, 1); } an.push({ o, k, a: o[k], to, t: 0, ms: Math.max(1, ms), e, r }); }); }
let last = 0, slow = 0, blink = 0;
function draw(t) { requestAnimationFrame(draw); if (document.hidden) { last = t; return; } let dt = Math.min(.05, (t - last) / 1000); if (!last) dt = .016; last = t; step(dt); if (dt > .034) slow++; else slow = Math.max(0, slow - .5); if (slow > 45 && dq > .8) { dq = dq > 1.6 ? 1.5 : dq > 1.2 ? 1.1 : .8; slow = 0; size(); } }
function step(dt) {
  X.t += dt; for (let i = an.length; i--;) { const a = an[i]; a.t += dt * 1000; const k = cl(a.t / a.ms); a.o[a.k] = a.a + (a.to - a.a) * a.e(k); if (k >= 1) { an.splice(i, 1); a.r(); } }
  yoru(dt); if (X.dB) { X.dB = 0; X.kara === 1 || mukou(!X.mir); } if (X.dA) { X.dA = 0; X.kara === 1 || uwa(); } col_(); if (X.kara !== 1) sim(Math.min(dt, .034)); else simK(dt); if (X.rot !== X.r0) { X.r0 = X.rot; place(); } if (!T.A || !T.B) return;
  if (AC && lapG) { const e = cl(wa.E * 6); lapG.gain.setTargetAtTime(e * .95 * (1 - wa.still), AC.currentTime, .12); lapF.frequency.setTargetAtTime(700 + e * 6500, AC.currentTime, .2); }
  if (X.dim < .9 && X.dim > .1 && rnd() < dt * .5) blink = .12 + rnd() * .2; blink = Math.max(0, blink - dt); const dim = X.dim * (blink > 0 ? (Math.sin(X.t * 70) > 0 ? .55 : 1) : 1) * (1 + .004 * Math.sin(X.t * 40));
  const pu = 1 + .16 * Math.sin(X.t * (2.2 + X.pul * 6)) * (.35 + X.pul * .65); gl.uniform2f(U.uRes, cv.width, cv.height); X.yu = Math.max(0, X.yu - dt * 4.2); { const y = X.yu * X.yu * 5.5; gl.uniform3f(U.uV, sc * dpr, ox * dpr + y * Math.sin(X.t * 83) * sc * dpr, oy * dpr + y * Math.cos(X.t * 97) * sc * dpr); } gl.uniform1f(U.uT, X.t % 1000); gl.uniform1f(U.uWd, wide); gl.uniform1f(U.uOr, rel / 90); gl.uniform1f(U.uDim, dim * 1.2); gl.uniform1f(U.uRa, X.ra * pu); gl.uniform1f(U.uRb, X.rb * pu); gl.uniform1f(U.uRot, X.rot); gl.uniform1f(U.uSide, X.sd); gl.uniform1f(U.uMir, X.mir); gl.uniform1f(U.uE, wa.E); gl.uniform1f(U.uDay, X.day); gl.uniform1f(U.uFl, X.fl); gl.uniform2f(U.uFp, X.fp[0], X.fp[1]); gl.uniform1f(U.uBk, X.bk); gl.uniform1f(U.uTa, X.ta * .9); const ik = X.dim > .55 ? [.012, .022, .026] : [.62, .70, .71]; gl.uniform3f(U.uInk, ik[0], ik[1], ik[2]); const h = (X.ch + X.cm / 60) / 12 * 2 * PI, m = X.cm / 60 * 2 * PI; gl.uniform2f(U.uClk, h, m); kageU(dt); if (X.kara) return;
  okuru(); gl.drawArrays(gl.TRIANGLES, 0, 3);
}

/* ───────── 人影。r=階 x=横(m) Y=奥行き(m) c=形の番号 w=歩いている in=扉の中(番号) lt=懐中電灯 */
const FLZ = [.30, 2.70, 5.10], nf = () => ({ a: 0, to: 0, r: 0, x: 0, Y: 11.55, c: 0, f: 1, in: 0, lt: 0, lto: 0, w: 0, tx: 0, v: .8, st: 0, sw: 0, me: null }), fg = nf(), FB = [fg, nf(), nf(), nf()], FA = [nf(), nf(), nf()]; const LP = { 2: [-.140, 1.214], 3: [-.176, 1.066], 4: [-.184, 1.086] };
const bu = n => ({ g: new Float32Array(n * 4), c: new Float32Array(n * 4), d: new Float32Array(n * 4), r: new Float32Array(n * 2) }), UB = bu(4), UA = bu(3), uSH = new Float32Array(24), uSY = new Float32Array(6), uTE = new Float32Array(20);
function ugoku(f, j, up, U_, dt) { /* up＝こちら側（上）の、泳ぐ人 */
  f.a += (f.to - f.a) * Math.min(1, dt * 9); f.lt += (f.lto - f.lt) * Math.min(1, dt * 14); if (f.a < .01 && !f.to) { f.a = 0; f.lt = 0; f.w = 0; }
  let c = f.c, row_ = up ? 0 : X.mir ? 2 : 0, fl = f.f; if (f.w) { const d = Math.sign(f.tx - f.x), s0 = f.st; f.x += d * f.v * dt; f.st += f.v * dt / (up ? .115 : X.mir ? .13 : .19); f.f = d; fl = up ? -d : d; if ((s0 / 4 | 0) !== (f.st / 4 | 0)) (up || X.mir ? se.hadashi : se.kutsu)(f.x / 5); c = f.st % 8 | 0; row_++; if ((f.tx - f.x) * d <= 0) { f.x = f.tx; f.w = 0; } }
  const ez = up ? -.9 : .9, k = 1272 / f.Y, x = 540 + k * f.x, yy = 1170 - k * (FLZ[f.r] + ez), ye = 1170 - 1272 / (f.r ? 11.1 : 10.9) * (FLZ[f.r] + ez); U_.g.set([x, yy, k, f.a], j * 4); U_.c.set([c, row_, fl, up ? (f.in ? [1.5, 1.9, 1.7][f.c === 1 ? 1 : f.c === 2 ? 2 : 0] : 1.1) : 0], j * 4); if (f.in) { const cx = CX[col(f.in)]; U_.d.set([540 + 106 * (cx - .49), 540 + 106 * (cx + .49), 1170 - 106 * (FLZ[f.r] + 2.0 + ez), ye], j * 4); } else U_.d.set([-4000, 5000, -4000, ye], j * 4); U_.r.set([f.r && !f.in ? 1 : 0, FLZ[f.r]], j * 2);
  f.sw += dt; if (up) return null; const L = LP[c], q = f.w && !X.mir ? [.42 * f.f, 1.07] : L ? [L[0] * f.f, L[1]] : [0, 1.1]; return [x + q[0] * k, yy - q[1] * k, f.lt * f.a * (.72 + .28 * Math.sin(f.sw * 1.7) ** 2) * (f.w ? .5 : 1)];
}
function kageU(dt) { let m = [0, 0, 0]; FB.forEach((f, j) => { const l = ugoku(f, j, 0, UB, dt); if (l && l[2] > m[2]) m = l; }); FA.forEach((f, j) => ugoku(f, j, 1, UA, dt)); X.lt = m; for (const t of TE) t[3] = Math.max(0, t[3] - dt * .16); }
function okuru() {
  gl.uniform4fv(U.uFg, UB.g); gl.uniform4fv(U.uFc, UB.c); gl.uniform4fv(U.uFd, UB.d); gl.uniform2fv(U.uFr, UB.r); gl.uniform4fv(U.uAg, UA.g); gl.uniform4fv(U.uAc, UA.c); gl.uniform4fv(U.uAd, UA.d); gl.uniform2fv(U.uAr, UA.r); gl.uniform3f(U.uLt, X.lt[0], X.lt[1], X.lt[2]);
  uSH.fill(0); let i = 0; if (Y.on || X.za) for (const e of Y.E) if (e.k === 'D' && i < 6) { uSH.set([e.x, e.y, e.r, cl(e.a)], i * 4); uSY[i++] = e.yh; } gl.uniform4fv(U.uSh, uSH); gl.uniform1fv(U.uSy, uSY); TE.forEach((t, j) => uTE.set(t, j * 4)); gl.uniform4fv(U.uTe, uTE);
  const h = Y.on && Y.E.find(e => e.k === 'H'); if (h) { const x = dx(h.n), y = dyA(h.n), am = h.am_ || 0, w = Math.sin(X.t * 47) * am; gl.uniform4f(U.uJ, x - 53, x + 53, y - 212, y); gl.uniform2f(U.uJo, w * 3.4, Math.max(0, w) * 6.5); } else gl.uniform4f(U.uJ, 0, 0, 0, 0);
  gl.uniform1f(U.uDa, X.da * (X.da < .9 && X.da > .1 ? .75 + .25 * Math.sin(X.t * 90) : 1)); gl.uniform1f(U.uHi, X.hi); gl.uniform1f(U.uPu, Y.on ? Math.max(0, Y.dan - .5) * 1.5 * (.62 + .38 * Math.sin(X.t * (5 + 7 * cl(Y.dan)))) : 0); gl.uniform2f(U.uZa, X.za, X.zf); gl.uniform4f(U.uZb, ...X.zb); gl.uniform4f(U.uZr, ...X.zr);
}
const simK = dt => { wa.E = Math.max(0, wa.E * Math.exp(-dt * (wa.damp * .48 + .2))); };
const tatsu = (n, Y, c, lt = 0) => { Object.assign(fg, { r: row(n), x: CX[col(n)], Y, c, in: n, f: col(n) === 2 ? -1 : 1, w: 0, to: 1 }); fg.lto = lt; }, kieru = () => { fg.to = 0; fg.lto = 0; };
/* ろうかへ出て、はしまで歩いて、いなくなる */
async function aruku() { const d = fg.x > .1 ? 1 : fg.x < -.1 ? -1 : rnd() < .5 ? -1 : 1; Object.assign(fg, { in: 0, Y: 11.55, w: 1, tx: d * 4.0, v: X.mir ? 1.15 : 1.75, st: 0, to: 1 }); fg.lto = X.mir ? 0 : .5; const t0 = now(); while (fg.w && now() - t0 < 5200 * FAST) await wait(60); kieru(); }

/* ───────── 扉。1〜9。むこうの絵(B)と、赤い光(R)を、その時の開き方で作り直す */
const IM = {}, load = s => IM[s] || (IM[s] = new Promise((ok, ng) => { const i = new Image(); i.onload = () => (i.decode ? i.decode() : Promise.resolve()).then(() => ok(i), () => ok(i)); i.onerror = () => { delete IM[s]; ng(new Error(s)); }; i.src = s; }));
const CX = [-2.7, 0, 2.7], FL = [.30, 2.70, 5.10], col = n => 2 - (n - 1) % 3, row = n => (n - 1) / 3 | 0, dx = n => Math.round(540 + 106 * CX[col(n)]), dyB = n => Math.round(1170 - 106 * (FL[row(n)] + .9)), dyA = n => Math.round(1170 - 106 * (FL[row(n)] - .9));
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }, cB = mk(1260, 1410), cR = mk(1260, 1410), cT = mk(1080, 130), cA = mk(1200, 1350), cS = mk(1200, 1350); let op = {}; const im = {};
const cell = (n, s) => ((n - 1) * 2 + (s === 's' ? 1 : 0));
function mukou(hana = true) {
  const g = cB.getContext('2d'), r = cR.getContext('2d'); g.globalCompositeOperation = 'source-over'; g.drawImage(im.B, 0, 0); if (hana) g.drawImage(im.hana, 0, 0, 128, 136, 90 + 573, 300 + 908, 128, 136);
  r.globalCompositeOperation = 'source-over'; r.fillStyle = '#000'; r.fillRect(0, 0, 1260, 1410); r.globalCompositeOperation = 'lighter'; r.imageSmoothingQuality = 'high';
  for (const n in op) { const k = cell(+n, op[n]), a = k % 6, b = k / 6 | 0, x = 90 + dx(+n) - 100, y = 300 + dyB(+n) + 28 - 272; g.drawImage(im.cw, a * 200, b * 272, 200, 272, x, y, 200, 272); r.drawImage(im.gr, a * 315, b * 352, 315, 352, 0, 0, 1260, 1410); r.drawImage(im.cr, a * 200, b * 272, 200, 272, x, y, 200, 272); }
  up('B', cB); up('R', cR);
}
function kochira({ hana = false, open = false } = {}) {
  const g = cA.getContext('2d'); g.drawImage(im.A, 0, 0); if (hana) g.drawImage(im.hana, 128, 0, 128, 136, 60 + 573, 20 + 1113, 128, 136); if (open) g.drawImage(im.a2, 0, 0, 200, 272, 60 + dx(2) - 100, 20 + dyA(2) + 28 - 272, 200, 272); up('A', cA);
  const r = cS.getContext('2d'); r.fillStyle = '#000'; r.globalCompositeOperation = 'source-over'; r.fillRect(0, 0, 1200, 1350); if (open) { r.globalCompositeOperation = 'lighter'; r.imageSmoothingQuality = 'high'; r.drawImage(im.a2, 0, 272, 300, 338, 0, 0, 1200, 1350); r.drawImage(im.a2, 200, 0, 200, 272, 60 + dx(2) - 100, 20 + dyA(2) + 28 - 272, 200, 272); } up('S', cS);
}
const oa = {}; function uwa() { const g = cA.getContext('2d'); g.drawImage(im.A, 0, 0); for (const n in oa) { const k = cell(+n, oa[n]), a = k % 6, b = k / 6 | 0; g.drawImage(im.aw, a * 200, b * 272, 200, 272, 60 + dx(+n) - 100, 20 + dyA(+n) + 28 - 272, 200, 272); } up('A', cA); }
const hitB = q => { for (let n = 1; n < 10; n++) { const y0 = 1170 + 106 * (FL[row(n)] + .9), y1 = y0 + 212; if (Math.abs(q[0] - dx(n)) < 96 && q[1] > y0 - 34 && q[1] < y1 + 24) return n; } return 0; }, hitA = q => { for (let n = 1; n < 10; n++) { const y = dyA(n); if (Math.abs(q[0] - dx(n)) < 90 && q[1] < y + 24 && q[1] > y - 236) return n; } return 0; };

/* ───────── 字。こちらの字は、上。むこうの字は、水の中で、さかさま */
let wr = 0; async function say(t = '', { c = '', sp = 70 } = {}) { const id = ++wr; if (elA.textContent) { elA.classList.add('x'); await wait(420); if (id !== wr) return; } elA.className = c; elA.textContent = ''; const L = []; for (const l of t.split('\n')) { if (L.length) elA.appendChild(document.createElement('br')); for (const ch of l) { const s = document.createElement('span'); s.textContent = ch; elA.appendChild(s); L.push(s); } } for (const s of L) { if (id !== wr) return; s.className = 'o'; await wait(sp); } }
const sub = t => { if (t) elS.textContent = t; elS.style.opacity = t ? .85 : 0; };
let kr = 0; async function koe(t = '', { z = 43, sp = 85, hold = 0 } = {}) {
  const id = ++kr, g = cT.getContext('2d'); if (X.ta > 0) { await go(X, 'ta', 0, 500); if (id !== kr) return; } if (!t) return; const L = t.split('\n'), N = t.replace('\n', '').length; X.ta = 1;
  for (let k = 1; k <= N; k++) { if (id !== kr) return; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#000'; g.fillRect(0, 0, 1080, 130); if (!X.mir) g.setTransform(-1, 0, 0, 1, 1080, 0); g.fillStyle = '#fff'; g.font = `${z}px Min`; g.textBaseline = 'middle'; g.textAlign = 'left'; let c = 0; L.forEach((l, i) => { const w = z * 1.09, x0 = 540 - l.length * w / 2, y = L.length > 1 ? 36 + i * 56 : 66; for (let j = 0; j < l.length; j++) { if (c++ < k) g.fillText(l[j], x0 + j * w, y); } }); up('T', cT); await wait(sp); }
  if (hold) { await wait(hold); if (id === kr) koe(''); }
}
const KJ = '〇一二三四五六七八九'; const kan = n => { if (n < 10) return KJ[n]; if (n < 100) return (n >= 20 ? KJ[n / 10 | 0] : '') + '十' + (n % 10 ? KJ[n % 10] : ''); return n < 1000 ? (n >= 200 ? KJ[n / 100 | 0] : '') + '百' + (n % 100 ? kan(n % 100) : '') : String(n); };
let ck = null; const col_ = () => { const k = X.dim * X.da > .55 && X.bk < .5; if (k === ck) return; ck = k; st.style.setProperty('--k', k ? '#1d2b30' : '#c9d6d8'); st.style.setProperty('--g', k ? 'rgba(214,232,234,.75)' : 'rgba(6,12,14,.85)'); };

/* ───────── さわる */
const G = { run: 0, md: '', tap: 0, mi: 0, si: 0, lv: 0, iu: 0, pause: 0 }; let tapH = null;
const toQ = (cx, cy) => { if (rel) [cx, cy] = rel === 90 ? [innerHeight - cy, cx] : rel === 270 ? [cy, innerWidth - cx] : [innerWidth - cx, innerHeight - cy]; let x = (cx - ox) / sc - 540, y = (cy - oy) / sc - 1170; const c = Math.cos(X.rot), s = Math.sin(X.rot); [x, y] = [x * c + y * s, -x * s + y * c]; return [X.mir ? 540 - x : 540 + x, 1170 + y]; };
const plane = q => { const e = X.side ? (2340 - q[1] - 960) / 1272 : (q[1] - 1170) / 1272, t = Math.min(10.7, .9 / Math.max(e, .02)); return [((X.side ? 1080 - q[0] : q[0]) - 540) / 1272 * t, t]; };
const inW = q => X.side ? q[1] < 1268 : q[1] > 1282;
function sawaru(q, k = 1) { const [x, y] = plane(q); yura(x, y, .15 * k * (1 + y * .11), .15 + y * .026); const px = (q[0] - 540) / 620 * (X.mir ? -1 : 1); se.chapun(px, 1.15 - y * .03, 1 - y * .045); }
for (const k of ['pointerup', 'pointercancel']) addEventListener(k, e => hanasu(e.pointerId));
addEventListener('pointerdown', e => { if (e.target.closest && e.target.closest('button,section')) return; initA(); const q = toQ(e.clientX, e.clientY); if (Y.on) return osu(q, e.pointerId); if (inW(q)) { sawaru(q); if (G.md === 'play') G.tap++; } if (tapH) tapH(q); });
document.addEventListener('visibilitychange', () => { if (AC) document.hidden ? AC.suspend() : AC.resume(); });

/* 声でゆらす（マイクが使えない所では、ボタンを出さない） */
let mic = null; { const fp = document.permissionsPolicy || document.featurePolicy; if (window.top !== window.self || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || (fp && fp.allowsFeature && !fp.allowsFeature('microphone'))) elM.style.display = 'none'; } elM.onclick = async () => { initA(); if (mic) { mic.s.getTracks().forEach(t => t.stop()); clearInterval(mic.i); mic = null; elM.textContent = '声でゆらす　切'; return; } try { const s = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: false, autoGainControl: false } }), a = AC.createAnalyser(), b = new Float32Array(1024); a.fftSize = 1024; AC.createMediaStreamSource(s).connect(a); const i = setInterval(() => { a.getFloatTimeDomainData(b); let e = 0; for (const v of b) e += v * v; e = Math.sqrt(e / 1024); if (e > .035 && !wa.still) { const k = cl((e - .03) * 9, 0, 1); yura(-3.4 + rnd() * 6.8, 1.2 + rnd() * 3.4, .05 * k + .015, .2 + rnd() * .15); } }, 90); mic = { s, i }; elM.textContent = '声でゆらす　入'; } catch (e) { elM.textContent = 'ここでは、声は使えません'; setTimeout(() => { if (!mic) elM.textContent = '声でゆらす　切'; }, 2600); } };
const akari = v => { X.dim > v + .1 && se.jiji(); return go(X, 'dim', v, 900); };

/* ───────── いつも見える物：何時まで来たか・水の音・きまり */
const elT = $('#tk'), elN = $('#nz'), elK = $('#ki'), elB = $('#kb'), elR = $('#mk');
const ban = (i, n) => { elT.classList.toggle('o', i >= 0); [...elT.querySelectorAll('b')].forEach((b, k) => b.className = k < i ? 'd' : k === i ? 'n' : ''); elB.style.display = i >= 0 ? '' : 'none'; elM.style.visibility = i >= 0 ? '' : 'hidden'; if (i < 0) elN.className = ''; };
const mizuoto = k => { elN.className = k < 0 ? '' : 'o'; [...elN.querySelectorAll('b')].forEach((b, j) => b.className = j < k ? 'd' : ''); };
const wakka = n => { if (!n) { elR.className = ''; return; } elR.style.left = (X.mir ? 1080 - dx(n) : dx(n)) + 'px'; elR.style.top = 1170 + 106 * (FL[row(n)] + 1.9) + 'px'; elR.className = 'o'; };
let kiOff = null; function kimari() { return new Promise(r => { G.pause = 1; const kn = X.mir ? 0 : sv.ki || 0; elK.querySelectorAll('li[data-n]').forEach(l => l.style.display = +l.dataset.n <= kn ? 'flex' : 'none'); const kc = (X.mir ? 'r ' : '') + (kn ? 'm ' : ''); elK.className = kc; void elK.offsetWidth; elK.className = kc + 'o'; se.kon(.7); kiOff = () => { kiOff = null; elK.className = kc; se.kachi(); G.pause = 0; r(); }; }); }
elK.onclick = e => { e.stopPropagation(); initA(); if (kiOff) kiOff(); }; elK.addEventListener('pointerdown', e => e.stopPropagation()); elB.onclick = () => { initA(); if (kiOff) kiOff(); else kimari(); };

/* ───────── 進み方。T＝1階ぶん下りてくるまでの秒 */
const LV = [{ f: [2], s: 'w', T: 28 }, { f: [1], s: 'w', T: 24 }, { f: [2], s: 's', T: 24 }, { f: [0], s: 'w', T: 20 }, { f: [2, 1], s: 's', T: 30 }, { f: [1], s: 's', T: 24, d: 1 }, { f: [2], s: 's', T: 24, dim: .40 }, { f: [0], s: 's', T: 24, dim: .045 }];
const K0 = ['風か', '開けたはずなのに', 'また、閉まった', 'だれか、いるのか', '水がゆれている', '鍵は、かけていない', 'そこに、いるんだろ', '閉めないでくれ'], K1 = ['まって', 'つめたい', 'ここだよ', '泳ぎたかっただけ', '花、ありがとう', '閉めないで', '水がとまるまで', 'まっていて'];
const Q0 = ['下から、聞こえた', '水のほうだ', '見にいく'], Q1 = ['きこえる？', 'もうすこし', 'まっていてくれるの'];
const HR = ['二十一時', '二十二時', '二十三時', '零時', '一時', '二時', '三時', '四時', '五時']; let lastN = 0;
const pickN = f => { const L = [1, 2, 3].map(k => f * 3 + k).filter(n => n !== lastN && !op[n]); return lastN = L[rnd() * L.length | 0]; };
const aka = v => { go(X, 'rb', v, v ? 700 : 90); if (akG) akG.gain.setTargetAtTime(v ? .34 : 0, AC.currentTime, v ? .5 : .05); };
async function akeru(L) { op = {}; L.forEach(([n, s]) => op[n] = s); X.rb = 0; mukou(!X.mir); L.forEach(([n]) => se.kii((dx(n) - 540) / 500 * (X.mir ? -1 : 1), .8)); aka(1); }
function shimeru(n) { delete op[n]; const px = (dx(n) - 540) / 500 * (X.mir ? -1 : 1), ita = fg.to && fg.in === n && fg.Y < 13; if (fg.in === n) { fg.to = fg.lto = 0; fg.a = 0; fg.lt = 0; } se.batan(px, 1, .35); if (ita) setTimeout(() => se.don(px, .8), 900); mukou(!X.mir); if (!Object.keys(op).length) { X.rb = 0; aka(0); } for (let k = 0; k < 5; k++) yura(CX[col(n)] * .8 + (rnd() - .5), 10.2 - rnd() * 1.4, .30, .3); }
const tokei = h => { sub(HR[Math.min(8, h)]); go(X, 'cm', X.cm + 60, 1500).then(() => { X.ch = (9 + h) % 12; X.cm = 0; }); setTimeout(() => sub(''), 3600); };
const iu = (t, ms = 3400) => { const id = ++G.iu; sub(t); setTimeout(() => { if (id === G.iu) sub(''); }, ms * FAST); };

async function level(i, run) {
  const v = LV[i], me = X.mir; G.lv = i; ban(i); if (v.dim !== undefined) akari(v.dim); else if (X.dim < 1 && i < 6) akari(1); let f = v.f.slice(), T = v.T, taps = G.tap, app = 0, oto = 0, st = -1, an_ = 0; const mk_ = () => f.map(q => [pickN(q), v.s]); mizuoto(me || !i ? -1 : 0); await wait(i ? 1500 : 300); if (run !== G.run) return; await akeru(mk_()); let t0 = now(), dn = now(), tp = 0, busy = false; X.pul = 0;
  const S_ = me ? [.20, .50, .80] : [.22, .50, .76], px_ = n => (dx(n) - 540) / 500 * (me ? -1 : 1), aite = () => +Object.keys(op).sort((a, b) => row(+a) - row(+b))[0] || 0;
  return new Promise(done => {
    const end = r => { if (!done) return; const d = done; done = null; tapH = null; clearInterval(iv); X.pul = 0; wakka(0); if (r !== 'bad' && r !== 'asa') kieru(); d(r); };
    const iv = setInterval(() => {
      if (run !== G.run) return end('x'); if (G.pause) { t0 += 150; dn += 150; return; } if (busy) return; const a = (now() - t0) / (T * 1000 * FAST), quiet = G.tap === taps; if (v.d && now() - dn > 5200 * FAST) { dn = now(); const x = -3 + rnd() * 6; yura(x, 1.4 + rnd() * 5, .06, .13); se.shizuku(x / 4); }
      const n = aite(), k = a > S_[2] ? 2 : a > S_[1] ? 1 : a > S_[0] ? 0 : -1; if (n && (k !== st || n !== an_)) { const up_ = k > st; st = k; an_ = n;
        if (k >= 0) { if (op[n] === 's') { op[n] = 'w'; mukou(!me); se.kii(px_(n), .5); } if (k === 0) { tatsu(n, 14.1, 0); if (up_) (me ? se.hadashi : se.kutsu)(px_(n), .35); } else if (k === 1) { tatsu(n, 12.35, 1); if (up_) { (me ? se.hadashi : se.kutsu)(px_(n), .6); se.iki(px_(n)); if (!me) se.kagi(px_(n), .8); if (!me && !G.m1) { G.m1 = 1; say('だれか、いる。').then(() => wait(2600)).then(() => { if (elA.textContent === 'だれか、いる。') say(''); }); } } } else { tatsu(n, 12.2, me ? 3 : 2, me ? 0 : 1); if (up_) { if (!me) se.kachi(px_(n)); else se.iki(px_(n), 1.4); if (!me && !G.m2) { G.m2 = 1; iu('出てくる。扉を、閉めて', 3800); } } } } }
      if (i === 0 && !me && a > .11 && !G.si) wakka(n); X.pul = cl(a); if (akF && AC) akF.frequency.setTargetAtTime(170 + 260 * cl(a), AC.currentTime, .3); if (a > (me && quiet ? .86 : 1)) chika('toki');
    }, 150);
    async function chika(why) {
      busy = true; wakka(0); G.why = why; const low = Math.min(...f), n = aite(); if (low <= 0) { if (me) { if (G.tap === taps) return end('asa'); taps = G.tap; t0 = now(); busy = false; st = -1; return; } return end('bad'); }
      if (why === 'oto') { if (op[n] === 's') { op[n] = 'w'; mukou(); } tatsu(n, 12.2, 2, 1); se.kachi(px_(n)); await wait(700); if (run !== G.run) return end('x'); }
      Object.assign(fg, { in: 0, Y: 11.55, c: me ? 2 : 3 }); fg.lto = me ? 0 : 1; (me ? se.hadashi : se.kutsu)(px_(n)); koe((me ? Q1 : Q0)[Math.min(2, app + (2 - low))], { hold: 2600 }); app++; await wait(1500); if (run !== G.run) return end('x'); if (AC && !me) se.kagi(px_(n), .9); await aruku(); if (run !== G.run) return end('x'); op = {}; mukou(!me); aka(0); se.batan(px_(n), .6, .6); await wait(500); if (run !== G.run) return end('x');
      iu(`${['一', '二', '三'][low - 1]}階まで、${me ? 'きた' : '下りてきた'}`); f = [low - 1]; await akeru(mk_()); t0 = now(); T = Math.max(14, T * .85); oto = 0; st = -1; if (!me && i) mizuoto(0); X.pul = 0; busy = false;
    }
    tapH = async q => {
      if (busy || G.pause) return; if (!inW(q)) { const n = hitA(q); if (n) { se.kon(); if (i < 2 && !G.kn) { G.kn = 1; iu('こちらは、閉まっている。さわるのは、水の中', 3400); } } return; }
      const n = hitB(q); if (n && op[n]) { shimeru(n); st = -1; if (!Object.keys(op).length) return end('ok'); return; } if (me || !Object.keys(op).length) return; if (!i) { if (now() - tp > 2600) { tp = now(); iu('さわるのは、赤い扉', 2600); } return; }
      oto++; mizuoto(oto); if (!G.m3) { G.m3 = 1; iu('水の音。三回で、気づかれる', 3600); } if (oto >= 3) chika('oto');
    };
  });
}
/* ═════════ 夜（一回目）。一時間が、ひとかたまり。上でも下でも、起きた事に手で答える ═════════
   できごと E の種類：W＝水の中の赤い扉　U＝上の黒い扉　D＝しずく　F＝こちらを照らす光　L＝明かりが消える　H＝ゆれる扉　C＝時計がとまる */
const Y = { on: 0, i: 0, t: 0, ck: 0, len: 1, E: [], Q: [], P: [], oto: 0, ot: 0, ok: null, slow: 1, dan: 0, tk: 0, g: {}, naze: '', all: 0 }, HOLD = new Map();
/* 時間ごとの強さ。W＝水の扉が開いてから人が出てくるまでの秒、U＝上の扉、dp＝波の静まる速さ、g＝つぎのかたまりまでの秒 */
const TSU = [{ W: 30, U: 24, dp: .62 }, { W: 10.5, U: 8.6, dp: .72, g: 4.4 }, { W: 8.4, U: 6.9, dp: .78, g: 3.5 }, { W: 7.7, U: 6.3, dp: .84, g: 3.2 }, { W: 7.4, U: 6.1, dp: .9, g: 3.2 }, { W: 7.2, U: 6.0, dp: .95, g: 3.4 }, { W: 7.0, U: 5.9, dp: 1.0, g: 3.4 }, { W: 6.3, U: 5.4, dp: 1.05, g: 2.7 }];
/* かたまり（秒, 種類, 引数）。W・U の引数は階（0＝1階、9＝おまかせ）、D は数。q＝重さ */
const KATA = {
  ue: [[0, 'U', 9]], sita: [[0, 'W', 9]], jouge: [[0, 'W', 9], [.7, 'U', 9]], uesita: [[0, 'U', 9], [1.1, 'W', 9]], ni: [[0, 'W', 2], [.5, 'W', 1]], uni: [[0, 'U', 2], [.6, 'U', 1]],
  ame: [[0, 'D', 3], [.8, 'W', 9]], ame2: [[0, 'D', 5], [1.4, 'U', 9]], ooame: [[0, 'D', 4], [2.2, 'D', 4], [2.8, 'W', 9]],
  hikari: [[0, 'F']], wana: [[0, 'W', 9], [.9, 'F']], wana2: [[0, 'U', 9], [.6, 'W', 9], [1.5, 'F']],
  yami: [[0, 'L'], [1., 'U', 9]], yami2: [[0, 'L'], [.5, 'U', 0], [1.4, 'D', 3]], yami3: [[0, 'L'], [.6, 'U', 9], [1.2, 'W', 9]],
  osae: [[0, 'H', 9], [1.4, 'W', 9]], osae2: [[0, 'H', 9], [1., 'D', 3], [2.2, 'U', 9]], osae3: [[0, 'H', 0], [.8, 'W', 0]],
  tokei: [[0, 'C'], [1., 'U', 9], [1.8, 'W', 9]], tokei2: [[0, 'C'], [.6, 'D', 3], [1.8, 'U', 9]],
  sita0: [[0, 'W', 0], [1.2, 'U', 9]], sita1: [[0, 'W', 0], [.4, 'W', 1], [1.8, 'D', 3]], san: [[0, 'W', 2], [.5, 'U', 1], [1.1, 'W', 0]], san2: [[0, 'U', 2], [.5, 'W', 1], [1.0, 'U', 0]], zenbu: [[0, 'N']]
};
/* 時間ごとの組み立て。a＝新しい事を教える始まり（_ は、片づくまで待つ）、k＝かたまりの数、p＝その時間に出るかたまり、z＝終わりのひと山 */
const JI = [
  { a: [[.3, 'W', 2], '_', [.2, 'W', 1], '_', [.2, 'W', 2]], k: 0, p: [] },
  { a: [[.5, 'U', 1], '_', [.3, 'W', 2], [4.2, 'U', 2], '_'], k: 4, p: ['sita', 'ue', 'uesita', 'jouge', 'uni'], z: 'jouge' },
  { a: [[.5, 'D', 1], [3.2, 'D', 2], '_', [.2, 'W', 2]], k: 5, p: ['ame', 'jouge', 'ame2', 'uni', 'ni'], z: 'ame2' },
  { a: [[.8, 'F'], '_', [.2, 'U', 1]], k: 6, p: ['wana', 'ame', 'jouge', 'ni', 'ame2', 'uesita', 'san', 'sita0'], m: ['wana'], z: 'wana2' },
  { a: [[.6, 'L'], [2.2, 'U', 2], '_'], k: 6, p: ['yami', 'yami3', 'ame2', 'wana', 'ni', 'san', 'sita0', 'sita1'], m: ['yami2'], z: 'yami3' },
  { a: [[.6, 'H', 1], '_', [.2, 'W', 1]], k: 7, p: ['osae', 'osae2', 'yami', 'wana', 'san', 'ooame', 'sita0'], m: ['osae'], z: 'osae2' },
  { a: [[.6, 'C'], '_', [.2, 'U', 9]], k: 8, p: ['tokei', 'tokei2', 'osae2', 'yami2', 'wana2', 'san', 'san2', 'ooame'], m: ['tokei'], z: 'san2' },
  { a: [[.4, 'W', 1], [.9, 'U', 2]], k: 10, p: ['tokei', 'osae2', 'osae3', 'yami2', 'yami3', 'wana2', 'san', 'san2', 'ooame', 'sita1', 'sita0'], z: 'zenbu' }];
const mazeru = a => { a = a.slice(); for (let i = a.length; i-- > 1;) { const j = rnd() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]]; } return a; };
function kumu(i) { /* この時間の、できごとの列を作る。毎回ちがう */
  const J = i < 8 ? JI[i] : JI[7], v = tsuyo(i), L = []; let t = 0; for (const e of J.a) if (e === '_') { L.push('_'); t = 0; } else L.push([t = e[0], e[1], e[2]]); if (!J.k && !J.z) return L; let p = mazeru(J.p).slice(0, J.k); if (J.m) for (const m of J.m) if (!p.includes(m)) p[0] = m; p = mazeru(p); if (i > 7) p.push(...mazeru(J.p).slice(0, 2)); t += 3.6;
  p.forEach((n, j) => { for (const e of KATA[n]) L.push([t + e[0], e[1], e[2]]); t += v.g * (1 - .10 * j / p.length) + rnd() * .5; if (j === (p.length / 2 | 0)) t += 1.6; }); if (J.z && i < 8) { t += J.z === 'zenbu' ? 2.6 : .4; for (const e of KATA[J.z]) L.push([t + e[0], e[1], e[2]]); } return L;
}
const tsuyo = i => i < 8 ? TSU[i] : { W: Math.max(5.6, 9.4 - (i - 7) * .55), U: Math.max(4.8, 7.8 - (i - 7) * .5), dp: 1.35, g: Math.max(3.6, 5.8 - (i - 7) * .4) };
const panS = (x, m) => (x - 540) / 520 * (m ? -1 : 1), aku = (t, r) => Y.E.filter(e => (e.k === 'W' || e.k === 'U' || e.k === 'H') && (r === undefined || row(e.n) === r)).map(e => e.n);
function erabu(r, sm) { /* 階 r の、まだ使っていない扉。近くの扉と、続けて同じ所は、さける */
  const us = aku(); let F = r === 9 || r === undefined ? mazeru([2, 2, 1, 1, Y.i > 1 ? 0 : 2, Y.i > 3 ? 0 : 1]) : [r, 1, 2, 0]; for (const f of F) { const L = [1, 2, 3].map(k => f * 3 + k).filter(n => !us.includes(n) && n !== lastN); if (L.length) return lastN = L[rnd() * L.length | 0]; } return 0;
}
const slot = (A, a, b) => { for (let k = a; k <= b; k++) if (!A[k].me) return A[k]; return null; };
function dasu(k, a, o = {}) { /* できごとを、起こす */
  const v = tsuyo(Y.i); let e = null;
  if (k === 'W' || k === 'U') { const n = o.n || erabu(a); if (!n) return null; e = { k, n, T: (o.T || v[k]) * (.94 + rnd() * .12), t: o.t || 0, st: -2, f: null }; const m = k === 'W' ? op : oa; m[n] = o.t ? 'w' : 's'; if (k === 'W') { X.dB = 1; se.kii(panS(dx(n)), .75); aka(1); } else { X.dA = 1; pl('kii', 2.4, { px: panS(dx(n)), k: 1.06 + rnd() * .14, wet: .7, dry: .8 }); } Y.E.push(e); oshie(k, e); return e; }
  if (k === 'D') { for (let i = 0; i < a; i++) Y.P.push([Y.t + i * (.42 + rnd() * .2), () => shizuku(a === 1 ? 3.1 : 2.05 + rnd() * .35)]); oshie('D', { x: 540, y: 700 }); return 1; }
  if (k === 'F') { if (Y.E.some(q => q.k === 'H' || q.k === 'F')) { Y.P.push([Y.t + 1.2, () => dasu('F')]); return null; } const r = rnd() < .5 ? 1 : 2, x = (rnd() * 2 - 1) * 2.4; e = { k, t: 0, ph: 0, x, r }; const f = FB[3]; Object.assign(f, { r, x, Y: 11.55, c: 2, in: 0, f: x > 0 ? 1 : -1, w: 0, a: 0, to: 1, lt: 0, lto: 1, me: e }); e.f = f; const kk = 1272 / 11.55; X.fp = [540 + kk * (x + LP[2][0] * f.f), 1170 - kk * (FLZ[r] + .9) - LP[2][1] * kk]; se.kutsu(x / 3, .9); setTimeout(() => se.kachi(x / 3), 260 * FAST); go(X, 'fl', .30, 900); Y.E.push(e); oshie('F', e); return e; }
  if (k === 'L') { if (Y.E.some(q => q.k === 'L')) return null; e = { k, n: 3, t: 0 }; se.jiji(); go(X, 'da', .5, 90).then(() => go(X, 'da', .9, 90)).then(() => go(X, 'da', .025, 200)); Y.E.push(e); oshie('L', e); return e; }
  if (k === 'H') { if (Y.E.some(q => q.k === 'H' || q.k === 'F')) { Y.P.push([Y.t + 1.2, () => dasu('H', a)]); return null; } const n = erabu(a); if (!n) return null; e = { k, n, t: 0, T: 5.6, h: 0, need: 1.7, sn: 0 }; Y.E.push(e); oshie('H', e); return e; }
  if (k === 'C') { if (Y.E.some(q => q.k === 'C')) return null; e = { k, t: 0, nx: 4.6, m: X.cm }; Y.E.push(e); oshie('C', e); return e; }
  if (k === 'N') { /* 終わりのひと山：水の中の扉が、ぜんぶ開く */ Y.all = 1; Y.E.filter(q => q.k === 'W').forEach(q => { q.t = 0; q.T = 60; }); go(X, 'dim', .42, 500); se.jiji(); se.hibiki(); mazeru([1, 2, 3, 4, 5, 6, 7, 8, 9]).forEach((n, j) => { if (op[n]) return; Y.P.push([Y.t + .25 + j * .13, () => { if (oa[n]) shimeU(n, 1); dasu('W', 0, { n, T: 17, t: 17 * .24 }); }]); }); iu('ぜんぶ、開いた', 2600); return 1; }
}
function shizuku(Tf) { const z = 2.3 + rnd() * 2.0, xx = (rnd() * 2 - 1) * Math.min(1.35, 420 / 1272 * z), y0 = Math.max(-60, -oy / sc - 40); Y.E.push({ k: 'D', X: xx, z, x: 540 + 1272 * xx / z, y0, yh: 1170 + 1272 * .9 / z, y: y0, t: 0, Tf, r: 25 + 14 / z, a: 1 }); }
/* はじめて出た時だけ、さわる所に白い輪を出す */
const OSHI = { W: '赤い扉を、さわる', U: '上の扉も、さわって閉める', D: 'しずくは、落ちる前にさわる', F: '手を、はなして', L: '天井の明かりを、三回さわる', H: '長く、おさえる', C: '時計を、さわる' };
function oshie(k, e) { if (Y.g[k] || !G.shin) { if (k === 'F') iu(OSHI.F, 1900); if (k === 'C') iu('時計が、とまった', 1700); return; } Y.g[k] = 1; iu(OSHI[k], k === 'F' ? 3600 : 3400); const p = k === 'W' ? [dx(e.n), 1170 + 106 * (FL[row(e.n)] + 1.9)] : k === 'U' || k === 'H' ? [dx(e.n), dyA(e.n) - 106] : k === 'L' ? [540, 300] : k === 'C' ? [397, 529] : null; if (p) { wa_(p); e.wa = 1; } }
const wa_ = p => { if (!p) { elR.className = ''; return; } elR.style.left = p[0] + 'px'; elR.style.top = p[1] + 'px'; elR.className = 'o'; };
/* 片づけ */
const elO2 = $('#osa'); let osN = -1; const osae_ = e => { const p = e ? Math.round(cl(e.h / e.need) * 100) : -1; if (p === osN) return; osN = p; if (!e) { elO2.style.opacity = 0; return; } elO2.style.left = dx(e.n) + 'px'; elO2.style.top = dyA(e.n) - 106 + 'px'; elO2.style.setProperty('--p', p); elO2.style.opacity = 1; };
function kesu(e) { if (e.k === 'H') osae_(0); const i = Y.E.indexOf(e); if (i >= 0) Y.E.splice(i, 1); if (e.wa) wa_(0); if (e.f && e.f.me === e) { e.f.me = null; } }
const denai = f => { if (f) { f.to = f.lto = 0; f.a = 0; f.lt = 0; f.w = 0; } };
function shimeW(n) { const e = Y.E.find(q => q.k === 'W' && q.n === n); delete op[n]; X.dB = 1; if (e) { if (e.st === 2) setTimeout(() => se.don(panS(dx(n)), .8), 700 * FAST); denai(e.f); kesu(e); } se.batan(panS(dx(n)), 1, .35); X.yu = Math.max(X.yu, .55); if (!Object.keys(op).length) { X.rb = 0; aka(0); } const q = .42; for (let k = 0; k < 5; k++) yura(CX[col(n)] * .8 + (rnd() - .5), 10.2 - rnd() * 1.4, q, .3); }
function shimeU(n, z) { const e = Y.E.find(q => q.k === 'U' && q.n === n); delete oa[n]; X.dA = 1; if (e) { if (e.st === 2 && !z) setTimeout(() => se.don(panS(dx(n)), 1), 520 * FAST); denai(e.f); kesu(e); } if (!z) { pl('batan', .78, { px: panS(dx(n)), k: 1 + rnd() * .08, wet: .7 }); X.yu = 1; } }
function oto(p = 0) { if (Y.all || !Y.i) return; Y.oto++; Y.ot = 0; mizuoto(Y.oto); if (!Y.g.oto) { Y.g.oto = 1; iu('音を、立てた。三回で、気づかれる', 3200); } if (Y.oto >= 3) kizuku('oto'); }
/* 気づかれた：一階の赤い扉が、いきなり開く */
function kizuku(w) { Y.oto = 0; setTimeout(() => { if (Y.on) mizuoto(0); }, 700 * FAST); se.kagi(0, 1.2); se.hibiki(); iu(w === 'oto' ? '気づかれた。一階に、いる' : '見られた。一階に、いる', 2600); let e = Y.E.find(q => q.k === 'W' && row(q.n) === 0); if (e) e.t = Math.max(e.t, e.T * .60); else e = dasu('W', 0, { T: 8.5, t: 8.5 * .36 }); if (e) e.why = w; }
/* 時間ぎれ：出てくる。1階なら、つかまる */
function deru(e) {
  const r = row(e.n), W_ = e.k === 'W'; if (r === 0) return owaru(W_ ? (e.why || 'toki') : 'ue', e); const f = e.f, n = e.n, p = panS(dx(n)); if (f) { Object.assign(f, { in: 0, Y: 11.55, w: 1, tx: (f.x > .1 ? 1 : f.x < -.1 ? -1 : rnd() < .5 ? -1 : 1) * 4.0, v: W_ ? 2.5 : 1.7, st: 0, to: 1, lto: W_ ? .5 : 0 }); f.me = 'aruku'; setTimeout(() => { f.to = f.lto = 0; f.me = null; }, 1900 * FAST); } e.f = null; kesu(e); const m = W_ ? op : oa; delete m[n]; W_ ? X.dB = 1 : X.dA = 1; if (W_ && !Object.keys(op).length) { X.rb = 0; aka(0); } se.batan(p, .7, .5); (W_ ? se.kutsu : se.hadashi)(p, 1); iu(`${W_ ? '水の中：' : '上：'}${['一', '二', '三'][r - 1]}階まで、下りてきた`, 2600);
  Y.P.push([Y.t + 1.7, () => dasu(e.k, r - 1, { T: tsuyo(Y.i)[e.k] * .66 })]);
}
function owaru(w, e) { if (!Y.on) return; Y.on = 0; Y.naze = w; Y.saigo = e; HOLD.clear(); wa_(0); osae_(0); const d = Y.ok; Y.ok = null; d && d(w); }
/* 毎コマ */
function yoru(dt) {
  if (!Y.on || G.pause) return; const lit = Y.E.find(e => e.k === 'F'); Y.slow = lit ? .3 : 1; Y.t += dt; let tome = 0;
  for (let i = Y.P.length; i--;) if (Y.t >= Y.P[i][0]) { const [, f] = Y.P[i]; Y.P.splice(i, 1); f(); if (!Y.on) return; }
  while (Y.Q.length) { const q = Y.Q[0]; if (q === '_') { if (Y.E.length || Y.P.length || (Y.i ? wa.E > .03 : wa.E > .012)) { Y.mt = 0; break; } Y.mt = (Y.mt || 0) + dt; if (Y.mt < .5) break; Y.mt = 0; Y.Q.shift(); Y.t0 = Y.t; continue; } if (Y.t - Y.t0 < q[0]) break; Y.Q.shift(); dasu(q[1], q[2]); }
  let dan = 0, li = null;
  for (const e of Y.E.slice()) {
    if (e.k === 'W' || e.k === 'U') {
      e.t += dt * Y.slow * (e.wa && Y.i === 0 ? .35 : e.wa ? .6 : 1) * (e.k === 'U' && X.da < .5 && Y.i > 4 ? 1.25 : 1); const a = e.t / e.T, k = a > .76 ? 2 : a > .5 ? 1 : a > .22 ? 0 : -1; dan = Math.max(dan, a * (row(e.n) ? .8 : 1)); if (k !== e.st) { const up_ = k > e.st; e.st = k; if (k >= 0) { const W_ = e.k === 'W', m = W_ ? op : oa, p = panS(dx(e.n)); if (m[e.n] === 's') { m[e.n] = 'w'; W_ ? X.dB = 1 : X.dA = 1; se.kii(p, .45); } if (!e.f) { e.f = W_ ? slot(FB, 0, 2) : slot(FA, 0, 2); if (e.f) e.f.me = e; } const f = e.f; if (f) { Object.assign(f, { r: row(e.n), x: CX[col(e.n)], Y: W_ ? [14.1, 12.35, 12.2][k] : [14.1, 12.75, 12.15][k], c: W_ ? [0, 1, 2][k] : [e.n % 2 ? 0 : 4, 1, 2][k], in: e.n, f: W_ ? (col(e.n) === 2 ? -1 : 1) : (col(e.n) === 2 ? -1 : 1), w: 0, to: 1 }); f.lto = W_ && k ? 1 : 0; if (k === 0) f.a = 0; } if (up_) { if (k === 1) (W_ ? se.kutsu : se.hadashi)(p, .6); if (k === 2) W_ ? (se.kachi(p), se.kagi(p, .7)) : se.iki(p, 1.5); } } }
      if (a >= 1) { deru(e); if (!Y.on) return; }
    } else if (e.k === 'D') {
      if (e.tora) { e.a -= dt * 7; e.r += dt * 60; if (e.a <= 0) kesu(e); continue; } e.t += dt; const u = e.t / e.Tf; e.y = e.y0 + (e.yh - e.y0) * (.45 * u + .55 * u * u); if (u >= 1) { kesu(e); yura(e.X, e.z, .48, .22); yura(e.X, e.z, -.20, .36); se.chapun(panS(e.x), 1.05, .95); }
    } else if (e.k === 'F') {
      e.t += dt; X.fp[0] += Math.sin(e.t * 2.1) * 60 * dt; if (!e.ph && e.t > 1.3) { e.ph = 1; go(X, 'fl', .52, 260); go(X, 'hi', .62, 260); se.kagi(e.x / 3, .5); } if (e.ph && e.t > 1.3 + e.D_ || e.ph && e.D_ === undefined && e.t > 3.5) { go(X, 'fl', 0, 380); go(X, 'hi', 0, 420); if (e.f) { e.f.to = e.f.lto = 0; } se.kachi(e.x / 3); kesu(e); Y.g.F2 = 1; }
    } else if (e.k === 'H') {
      const id = [...HOLD.values()].includes(e); if (id) { e.h += dt; li = 1 - e.h / e.need; } else { e.t += dt; e.h = Math.max(0, e.h - dt * .25); li = 1; } if (Y.t > e.sn) { e.sn = Y.t + (id ? .42 : .50); pl('gata', (id ? .8 : 1.25) * (.8 + .3 * rnd()), { px: panS(dx(e.n)), k: .92 + rnd() * .16, wet: .7 }); e.am = 1; yura(CX[col(e.n)], 9.6, .02, .3); } osae_(id ? e : 0); e.am = Math.max(0, (e.am || 0) - dt * 2.4); e.am_ = e.am * (.35 + .65 * li); dan = Math.max(dan, e.t / e.T * .8);
      if (e.h >= e.need) { se.kachi(panS(dx(e.n))); for (const [q, v] of HOLD) if (v === e) HOLD.delete(q); kesu(e); } else if (e.t > e.T) { const n = e.n; for (const [q, v] of HOLD) if (v === e) HOLD.delete(q); kesu(e); const T = Math.max(6.4, tsuyo(Y.i).U); dasu('U', 0, { n, T, t: T * .40 }); se.batan(panS(dx(n)), 1); }
    } else if (e.k === 'C') { tome = 1; e.t += dt; if (e.t > e.nx) { e.nx += 4.2; dasu(rnd() < .5 ? 'W' : 'U', 9); } }
  }
  if (Y.oto) { Y.ot += dt; if (Y.ot > 9) { Y.ot = 0; Y.oto--; mizuoto(Y.oto); } }
  /* 時計：できごとの残りに合わせて進む。時計がとまっている間は、進まない */
  const nk = Y.Q.filter(q => q !== '_').length, ya = Y.n0 ? 1 - nk / Y.n0 : 1, nokori = Y.Q.length || Y.E.length || Y.P.length; if (!tome) { Y.ck = nokori ? Math.min(Math.max(Y.ck + dt / Y.nagasa * (Y.ck < ya * .8 - .1 ? 1.8 : 1), 0), .97, ya * .9 + .10) : Math.min(1, Y.ck + dt * .45); Y.tk += dt; if (Y.tk > 1) { Y.tk -= 1; pl('toke', .55, { px: -.25, wet: .7, dry: .6 }); } } X.cm = Y.ck * 60 + (tome ? Math.sin(X.t * 31) * .5 * (Math.sin(X.t * 5) > .2 ? 1 : 0) : 0);
  Y.dan += (dan - Y.dan) * Math.min(1, dt * 3); X.pul = cl(Y.dan); if (akG && AC) { akF.frequency.setTargetAtTime(170 + 260 * cl(Y.dan), AC.currentTime, .3); akG.gain.setTargetAtTime(Y.E.length ? .16 + .30 * cl(Y.dan) : 0, AC.currentTime, .4); }
  if (!nokori && Y.ck > .985) owaru('ok');
}
/* さわった時 */
function osu(q, id) {
  if (!Y.on || G.pause) return; const lit = Y.E.find(e => e.k === 'F' && e.ph); if (lit) { if (!lit.mi) { lit.mi = 1; if (inW(q)) sawaru(q, .7); else se.kon(1.1); lit.D_ = lit.t - 1.3 + .15; kizuku('hikari'); } return; }
  let b = null, bd = 128; for (const e of Y.E) if (e.k === 'D' && !e.tora) { const d = Math.hypot(q[0] - e.x, (q[1] - e.y) * .8); if (d < bd) { bd = d; b = e; } } if (b) { b.tora = 1; Y.toru = (Y.toru || 0) + 1; pl('shizuku', 1.5, { px: panS(b.x), k: 1.25 + rnd() * .3, wet: .8 }); return; }
  if (inW(q)) { sawaru(q, 1.25); G.tap++; const n = hitB(q); if (n && op[n]) return shimeW(n); if (Y.i === 0) { iu('さわるのは、赤い扉', 2200); return; } return oto(); }
  tega(q); const c = Y.E.find(e => e.k === 'C'); if (c && Math.abs(q[0] - 397) < 78 && Math.abs(q[1] - 529) < 86) { pl('toke', 1.6, { px: -.25 }); se.kachi(-.25); kesu(c); return; } const l = Y.E.find(e => e.k === 'L'); if (l && q[1] < 474) { l.n--; if (l.n > 0) { pl('jiji', 1.5, { wet: .4 }); iu(l.n === 2 ? 'あと二回' : 'あと一回', 900); X.da = .75; go(X, 'da', .025, 260); } else { se.jiji(); X.da = .4; go(X, 'da', 1, 260); kesu(l); } return; }
  const n = hitA(q), h = Y.E.find(e => e.k === 'H' && e.n === n); if (h) { HOLD.set(id, h); pl('kon', .8, { wet: .4 }); return; } if (n && oa[n]) return shimeU(n); if (n) { se.kon(); if (Y.i) { if (!Y.g.tat) { Y.g.tat = 1; iu('閉まっている扉は、たたかない', 2600); Y.oto++; mizuoto(Y.oto); Y.ot = 0; if (Y.oto >= 3) kizuku('oto'); } else oto(); } else iu('こちらは、閉まっている。さわるのは、水の中', 3000); }
}
const hanasu = id => HOLD.delete(id), TE = Array.from({ length: 5 }, () => [0, 0, 0, 0]); let teI = 0; const tega = q => { if (q[1] > 470) TE[teI++ % 5] = [q[0], q[1], (rnd() - .5) * .9, 1]; };
/* 一時間 */
function ichiji(i, run) {
  return new Promise(ok => { for (const f of [...FB, ...FA]) { f.me = null; if (f !== fg || 1) { f.to = f.lto = 0; f.a = f.lt = 0; f.w = 0; } } op = {}; for (const k in oa) delete oa[k]; X.dA = X.dB = 1; X.rb = 0; aka(0); X.fl = X.hi = 0; X.da = 1; HOLD.clear(); Object.assign(Y, { on: 1, i, t: 0, t0: 0, ck: 0, E: [], P: [], Q: kumu(i), oto: 0, ot: 0, all: 0, mt: 0, dan: 0, naze: '', ok }); Y.n0 = Y.Q.filter(q => q !== '_').length; { let n = 6, m = 0; for (const q of Y.Q) if (q === '_') { n += m + 5; m = 0; } else m = Math.max(m, q[0]); Y.nagasa = n + m; } wa.damp = tsuyo(i).dp; mizuoto(i ? 0 : -1); X.cm = 0; });
}
/* ───────── 一回目の夜の流れ */
const elN2 = $('#nw'), elTz = $('#tz'), elTw = $('#tw'), elTe = $('#te'), PUN = ['', '十分', '二十分', '半', '四十分', '五十分'];
const nanji = (i, c) => `${HR[Math.min(8, i)] || kan(21 + i - 24) + '時'}${PUN[Math.min(5, c * 6 | 0)]}`, HRE = i => i < 9 ? HR[i] : kan(i - 3) + '時';
const NAZE = { toki: '水の中の扉を、閉めなかった', ue: '上の扉を、閉めなかった', oto: '音を、三回立てた', hikari: '光が当たっている時に、さわった' };
/* 新しいきまりの板。はじめての時だけ */
let nwOff = null; const ita = i => new Promise(r => { elN2.className = 'k' + i; void elN2.offsetWidth; elN2.className = 'k' + i + ' o'; se.kon(.7); nwOff = () => { nwOff = null; elN2.className = 'k' + i; se.kachi(); r(); }; });
elN2.onclick = e => { e.stopPropagation(); initA(); if (nwOff) nwOff(); };
async function yasou(from = 0) {
  const run = ++G.run; G.md = 'play'; Y.g = {}; G.mu = from >= 8; if (!from) { G.tap = 0; G.mi = 0; } X.side = X.sd = 0; X.fl = X.hi = 0; X.day = 0; X.za = 0; X.da = 1; X.dim = 1; wa.still = 0; X.ch = (9 + from) % 12; X.cm = 0; if (!from && !sv.ki1) { await wait(400); await kimari(); if (run !== G.run) return; sv.ki1 = 1; save(); }
  return tsugi(from, run, 1);
}
async function tsugi(from, run, hajime) {
  for (let i = from; ; i++) {
    G.lv = i; if (i < 8 || G.mu) ban(Math.min(i, 8)); if (i < 8 && !G.mu) { sv.h = Math.max(sv.h || 0, i); save(); } X.ch = (9 + i) % 12; X.cm = 0; const dm = i < 6 ? 1 : i === 6 ? .86 : .76; if (X.dim !== dm) { X.dim > dm + .1 && se.jiji(); go(X, 'dim', dm, 700); }
    G.shin = (sv.kc || 0) <= i; if (i > 0 && (sv.ki || 0) < Math.min(6, i)) { await calm(.02, 2500); if (run !== G.run) return; for (let j = (sv.ki || 0) + 1; j <= Math.min(6, i); j++) { await ita(j); if (run !== G.run) return; sv.ki = j; save(); } }
    iu(HRE(i), 1900); if (i === 0) say('水の中の、赤い扉を\nさわって、閉めて。').then(() => wait(4200)).then(() => { if (run === G.run && elA.textContent.startsWith('水の中')) say(''); }); await wait(hajime ? 500 : 900); hajime = 0; if (run !== G.run) return;
    const r = await ichiji(i, run); if (run !== G.run) return; if (r !== 'ok') return dame(i, r); mizuoto(-1); if (akG && AC) akG.gain.setTargetAtTime(0, AC.currentTime, .3); X.pul = 0; if (!G.mu) { sv.kc = Math.max(sv.kc || 0, i + 1); save(); } ban(Math.min(8, i + 1)); if (elA.textContent) say('');
    X.ch = (10 + i) % 12; X.cm = 0; pl('toke', 1.8, { wet: 1.2 }); iu(HRE(i + 1), 2600); if (i === 7 && !G.mu) return owari1(run); if (i < 8) setTimeout(() => { if (run === G.run) koe(K0[i], { hold: 2300 }); }, 500 * FAST); await wait(i ? 3300 : 2600); if (run !== G.run) return;
  }
}
/* つかまった。二回目からは、短く */
async function dame(i, w) {
  const run = ++G.run, k = w === 'ue' ? 'ue' : 'mi', mj = !(G.mt || (G.mt = {}))[k]; G.mt[k] = 1; G.md = 'bad'; tapH = null; G.mi++; const pun = i * 60 + Math.min(59, Y.ck * 60 | 0); sv.kai = (sv.kai || 0) + 1; const saiko = !G.mu && pun > (sv.pun || 0); if (saiko) sv.pun = pun; if (G.mu) sv.mu = Math.max(sv.mu || 0, pun); save(); ban(-1); mizuoto(-1); sub(''); say(''); go(X, 'da', X.da, 1); X.hi = 0; if (akG && AC) akG.gain.setTargetAtTime(0, AC.currentTime, .1);
  if (k === 'ue') await semaru(run, mj); else await mitsukaru(run, mj); if (run !== G.run) return; aka(0); op = {}; for (const n in oa) delete oa[n]; X.dA = X.dB = 1; for (const f of [...FB, ...FA]) { denai(f); f.me = null; } Y.E = []; X.fl = X.hi = 0; X.za = 0; koe('');
  say(nanji(i, Y.ck) + '\n' + (k === 'ue' ? 'つかまった。' : '見つかった。')); sub(NAZE[w] || ''); elTe.textContent = G.mu ? `いちばん長く　${nanji(sv.mu / 60 | 0, sv.mu % 60 / 60)}` : `${kan(sv.kai)}回目の夜　／　さわると、${HRE(i)}から`; elTe.className = 'o'; await wait(mj ? 700 : 350); await tapWait(); if (run !== G.run) return; elTe.className = ''; sub(''); say(''); X.dim = X.dim < .3 ? .6 : X.dim; X.da = 1; go(X, 'bk', 0, 500); zenbu(.02); ban(Math.min(8, i)); G.md = 'play'; const r2 = ++G.run; return tsugi(G.mu ? 8 : i, r2, 1);
}
/* 水の中の、見回りの人に見つかる */
async function mitsukaru(run, mj) {
  for (const f of FB) denai(f); Object.assign(fg, { r: 0, x: 0, in: 0, Y: mj ? 11.35 : 11.05, c: mj ? 3 : 4, f: 1, w: 0, to: 1, a: mj ? 0 : 1 }); const e = Y.saigo; if (e && e.n) fg.x = CX[col(e.n)] * .75; fg.lto = 1; se.kutsu(0); X.da = 1; if (mj) { await wait(380); se.kutsu(0); koe('だれか、いるのか'); await wait(760); fg.Y = 11.05; fg.c = 4; se.kutsu(0); se.kagi(0, 1); }
  const k = 1272 / fg.Y; X.fp = [540 + k * fg.x + LP[4][0] * k * fg.f, 1170 - k * (1.2 + LP[4][1])]; if (mj) { zenbu(.02); await wait(620); } se.hibiki(); go(X, 'fl', .5, mj ? 500 : 180); await wait(mj ? 460 : 170); go(X, 'fl', 1.5, mj ? 900 : 420, x => x * x * x); await wait(mj ? 800 : 380); await go(X, 'bk', 1, mj ? 600 : 260);
}
/* こちら側の、泳ぐ人につかまる：明かりが消えて、つくたびに、近い */
const SE = [[8.2, .75, 1.96, -.04, 426, 996, 240, 320], [4.8, .75, 1.96, -.04, 0, 996, 420, 560], [1.12, .62, 2.02, .92, 0, 0, 1116, 990]];
const utsu = (j, dy = 0) => { const [y, hw, t, b, u, v, w, h] = SE[j], k = 1272 / y; X.zb = [540 - hw * k, 1170 - k * (t - .9) + dy, 540 + hw * k, 1170 - k * (b - .9) + dy]; X.zr = [u / 1116, v / 1560, (u + w) / 1116, (v + h) / 1560]; X.zf = j === 2 ? 1 : 0; };
async function semaru(run, mj) {
  const kurai = async ms => { X.za = 0; X.da = .02; X.dim = .12; await wait(ms); }, tsuku = async (j, ms) => { utsu(j); X.za = 1; X.dim = 1; X.da = .85; se.jiji(); await wait(ms); }; for (const f of FA) denai(f); for (const n in oa) delete oa[n]; X.dA = 1; se.jiji(); aka(0);
  if (mj) { await kurai(620); se.hadashi(0, 1); await wait(260); if (run !== G.run) return; await tsuku(0, 210); await kurai(360); se.hadashi(0, 1.2); await wait(230); se.hadashi(0, 1.3); await wait(120); if (run !== G.run) return; await tsuku(1, 190); await kurai(430); se.iki(0, 1.8); await wait(300); if (run !== G.run) return; } else await kurai(170);
  say('かわって', { sp: 60 }); utsu(2, 210); X.za = 1; X.dim = .30; X.da = .22; se.jiji(); se.hibiki(); const t0 = now(); while (now() - t0 < (mj ? 760 : 420) * FAST) { X.da = rnd() < .22 ? .03 : .24; X.za = X.da < .1 ? .25 : 1; X.zb = X.zb.map((v, q) => v + (q % 2 ? 1.3 : (q ? 1 : -1) * 1.6)); await wait(45); } X.bk = 1; X.za = 0; await wait(120);
}
async function play(from = 0) {
  if (!X.mir) return yasou(from); const run = ++G.run; G.md = 'play'; if (!from) { G.tap = 0; G.mi = 0; G.si = 0; G.kn = G.m1 = G.m2 = G.m3 = 0; } X.side = X.sd = 0; X.fl = 0; X.day = 0; wa.still = 0; kieru(); X.ch = (9 + from) % 12; X.cm = 0; const kk = X.mir ? 'ki2' : 'ki1'; if (!from && (!sv[kk] || TEST && G.kiT)) { await wait(500); await kimari(); if (run !== G.run) return; sv[kk] = 1; save(); }
  iu(HR[from], 3000); if (!from) level0(run);
  for (let i = from; i < 8; i++) {
    const r = await level(i, run); if (run !== G.run) return; if (r === 'bad') return bad(i); if (r === 'asa') return asa(run); G.si += LV[i].f.length; ban(i + 1); mizuoto(-1); tokei(i + 1); if (i === 0) say(X.mir ? '閉めた。' : '閉めた。\n水がとまるまで、待つ。').then(() => wait(3400)).then(() => { if (run === G.run && G.lv < 2 && elA.textContent.startsWith('閉めた')) say(''); }); else if (i === 1 && elA.textContent) say('');
    setTimeout(() => { if (run === G.run) koe((X.mir ? K1 : K0)[i], { hold: i === 7 ? 3200 : 3000 }); }, 1500 * FAST);
  }
  return X.mir ? owari2(run) : owari1(run);
}
async function level0(run) { await wait(1400); if (run !== G.run || G.lv || G.si) return; await say(X.mir ? '水に映っている扉だけが、\n開いている。' : '水の中の、赤い扉を\nさわって、閉めて。'); await wait(5200); if (run !== G.run || G.lv || G.si) return; if (elA.textContent.startsWith('水')) say(''); }

/* 見つかった */
async function bad(i) {
  const run = ++G.run, why = G.why; G.md = 'bad'; tapH = null; G.mi++; ban(-1); const n = +Object.keys(op)[0] || pickN(0); if (!op[n]) { op = {}; op[n] = 'w'; mukou(); } else if (op[n] === 's') { op[n] = 'w'; mukou(); } if (!fg.to || fg.in !== n) tatsu(n, 12.2, 2, 1); await wait(why === 'oto' ? 900 : 300); if (run !== G.run) return; Object.assign(fg, { in: 0, Y: 11.35, c: 3, r: 0 }); se.kutsu(0); await wait(420); se.kutsu(0); koe('だれか、いるのか'); await wait(900); fg.Y = 11.05; fg.c = 4; se.kutsu(0); se.kagi(0, 1); const k = 1272 / fg.Y; X.fp = [540 + k * fg.x + LP[4][0] * k * fg.f, 1170 - k * (1.2 + LP[4][1])]; zenbu(.02); await wait(1100); se.hibiki(); go(X, 'fl', .5, 700); await wait(700); go(X, 'fl', 1.5, 1300, x => x * x * x); await wait(1100); say('見つかった。'); await wait(1500); await go(X, 'bk', 1, 900); koe(''); aka(0); op = {}; mukou(); X.fl = 0; kieru(); fg.a = 0; sub(why === 'oto' ? '水の音を、三回 立てた' : '開けたままで、一階まで 下りてきた'); await wait(3400); if (run !== G.run) return; say(`${HR[i]}から、もう一度`); sub('さわると、はじまる'); await tapWait(); if (run !== G.run) return; sub(''); say(''); X.dim = 1; go(X, 'bk', 0, 900); zenbu(.03); return play(i);
}
const tapWait = () => new Promise(r => { tapH = () => { tapH = null; r(); }; });
const shizuka = () => { wa.still = 1; if (humG) humG.gain.setTargetAtTime(0, AC.currentTime, .25); };

/* 一回目の終わり */
async function owari1(run) {
  G.md = 'end'; await wait(3600); akari(.92); await wait(1200); await calm(.004); if (run !== G.run) return; await say('五時。\n見つからなかった。'); await wait(2800); ban(-1); shizuka(); koe('水がとまった。'); await wait(2600); say('むこうの字が、読めない。'); await wait(3000); kotei(1); say(PC ? '画面を、\nひっくり返して。' : 'スマホを、\nひっくり返して。'); elW.classList.add('o'); let t = 0; while (t < 5600 && !X.rot) { await wait(200); t += 200; } if (X.rot) await wait(1500);
  say(''); koe(''); await wait(900); kochira({ open: true }); X.ra = 0; se.kii(0, 1.1); go(X, 'ra', 1, 900); if (akG) akG.gain.setTargetAtTime(.42, AC.currentTime, .5); go(X, 'sd', 1, 2200); X.side = 1; wa.still = 0; Object.assign(fg, { r: 0, x: 1.72, Y: 11.3, c: 6, in: 0, f: 1, w: 0, a: 0, to: 1 }); fg.lto = 0; await wait(1100); koe('水に映っている扉だけが、\n開いている。'); let ok = false; const hit = new Promise(r => { tapH = q => { if (inW(q) && hitA(q) === 2) { ok = true; tapH = null; r(); } }; }); (async () => { await wait(5200); if (!ok) koe('水にさわって、閉めて。'); await wait(14000); if (!ok) { elW.classList.add('o'); koe('水にさわって、\n二番の扉を、閉めて。'); } })(); await hit; if (run !== G.run) return;
  elW.classList.remove('o'); se.batan(0, 1.25, 0); X.ra = 0; kochira(); if (akG) akG.gain.setTargetAtTime(0, AC.currentTime, .05); for (let k = 0; k < 8; k++) yura((rnd() - .5) * 2, 9.4 - rnd() * 2, .2, .34); await wait(1700); fg.c = 0; koe('これで、朝まで開かない。'); await wait(2600); se.jiji(); go(X, 'dim', .30, 1600); aruku(); await wait(3000); koe(''); await go(X, 'dim', .05, 1700); await wait(900); say('あけて'); for (let i = 0; i < 3; i++) { se.kon(1.3, 1.2); yura(0, 9.8, .08, .3); await wait(430); } await wait(2300); await go(X, 'bk', 1, 1100); sv.loop = 1; sv.h = 0; sv.clr = 1; save(); return kekka('水の中にいたのは、\nあなたでした。', '一回目　おわり。　つぎは、むこうの人になる');
}
/* 二回目：全部閉めた時 */
async function owari2(run) { G.md = 'end'; await wait(3600); await akari(1); await calm(.004); if (run !== G.run) return; await say('ぜんぶ、閉めた。'); await wait(2400); ban(-1); shizuka(); await say('水の中は、\nしずかになった。'); await wait(2600); koe('水がとまるまで、\nまっていて'); await wait(4200); await go(X, 'bk', 1, 1800); return kekka('閉めなかったら、\nどうなっていた。', '二回目　おわり。　もう一度、選べる'); }
/* 朝：さわらずに、待った時 */
async function asa(run) {
  G.md = 'end'; tapH = null; ban(-1); shizuka(); Object.assign(fg, { r: 0, in: 0, Y: 11.3, c: 0, w: 0, to: 1 }); koe('ありがとう'); if (akG) akG.gain.setTargetAtTime(0, AC.currentTime, 1.5); await wait(3400); say('水がとまった。'); await wait(3200); sv.asa = 1; X.pul = 0; se.tori(); X.dim < 1 && go(X, 'dim', 1, 5000); go(X, 'day', 1, 7000); wa.still = 0; if (humG) humG.gain.setTargetAtTime(.25, AC.currentTime, 2); await wait(1200); say(''); koe(''); X.ch = 6; X.cm = 0; for (let k = 0; k < 22; k++) { yura(-3.6 + rnd() * 7.2, 1 + rnd() * 9, .028, .22 + rnd() * .2); await wait(330); } col_(); koe('おはよう。'); await wait(1300); say('おはよう。'); kochira(); aruku(); for (let k = 0; k < 26; k++) { yura(-3.6 + rnd() * 7.2, 1 + rnd() * 9, .024, .22 + rnd() * .2); await wait(230); } await go(X, 'bk', 1, 2600); sv.loop = 0; save(); return kekka('水から、出られた。', '朝　おわり');
}
async function kekka(a, b) { const run = ++G.run; koe(''); aka(0); ban(-1); kieru(); fg.a = 0; X.day = 0; X.rot = 0; elW.classList.remove('o'); X.ra = 0; op = {}; say(a); sub(b); await wait(4200); sub(`水をゆらした回数　${kan(G.tap)}` + (G.mi ? `　見つかった回数　${kan(G.mi)}` : '')); await wait(1200); await tapWait(); if (run !== G.run) return; sub(''); say(''); await wait(700); return title(); }
elW.onclick = () => { elW.classList.remove('o'); go(X, 'rot', X.rot ? 0 : PI, 1700); };

async function title() {
  if (a0 >= 0) kotei(0); const run = ++G.run; G.md = 'title'; tapH = null; G.pause = 0; Y.on = 0; Y.E = []; X.da = 1; X.hi = 0; X.za = 0; elTe.className = ''; for (const f of [...FB, ...FA]) { denai(f); f.me = null; } wa.damp = .52; ban(-1); kieru(); fg.a = 0; wakka(0); elH.className = ''; X.mir = sv.loop === 1 ? 1 : 0; X.side = X.sd = 0; X.dim = 1; X.fl = 0; X.day = 0; X.ra = X.rb = 0; wa.still = 0; Hh.fill(0); Vv.fill(0); op = {}; mukou(!X.mir); kochira({ hana: !!X.mir }); X.ch = 9; X.cm = 0; if (humG) humG.gain.setTargetAtTime(1, AC.currentTime, 1); X.bk = 1; go(X, 'bk', 0, 1800); if (!G.ready) { G.ready = 1; $('#yo').style.opacity = 0; setTimeout(() => $('#yo').remove(), 1400); }
  say('水がとまるまで', { c: 't', sp: 120 }); koe('水がとまるまで', { z: 88, sp: 120 }); await wait(1900); elH.className = 'o'; const h0 = X.mir ? 0 : Math.min(7, sv.h || 0); elH.firstChild.textContent = X.mir ? 'こんどは、見回りの人になる。\n閉めるか、待つか。' : h0 ? `いちばん長く　${nanji(sv.pun / 60 | 0, sv.pun % 60 / 60)}\n${kan(sv.kai || 0)}回　つかまった` : '水に映った扉だけが、開く。\n閉めないと、出てくる。'; elH.lastChild.textContent = h0 ? `水に、さわると　${HR[h0]}から` : '水に、さわると　はじまる'; elTz.textContent = '時をえらぶ'; elTz.className = !X.mir && (KAKUNIN || h0) ? 'o' : ''; const from = await new Promise(r => { const mado = q => { if (inW(q)) { tapH = null; r(h0); } }; tapH = mado; elTz.onclick = () => { initA(); se.kon(.7); tapH = null; const D = elTw.querySelector('div'); D.textContent = ''; for (let i = 0; i < 9; i++) { if (i > (sv.h || 0) && i < 8 && !KAKUNIN || i === 8 && !sv.clr && !KAKUNIN) continue; const k = document.createElement('button'); k.type = 'button'; k.textContent = i < 8 ? HR[i] : '朝が来ない夜'; k.className = i === 8 ? 'w' : i < (sv.kc || 0) ? 'd' : ''; k.onclick = () => { se.kachi(); elTw.className = ''; elTw.onclick = null; r(i); }; D.appendChild(k); } elTw.className = 'o'; setTimeout(() => { tapH = q => { elTw.className = ''; tapH = null; setTimeout(() => { tapH = mado; }, 350); }; }, 350); }; }); elTz.className = ''; if (run !== G.run) return; elH.className = ''; say(''); setTimeout(() => koe(''), 1200 * FAST); await wait(X.mir ? 1500 : 900); if (run === G.run) play(from);
}
const KE = ['A', 'B', 'cw', 'cr', 'gr', 'a2', 'hana', 'kage', 'aw', 'oy', 'se'];
async function main() {
  if (!gl) { $('#yo').textContent = 'この画面では、水をはれませんでした'; return; } try { initGL(); } catch (e) { $('#yo').textContent = 'この画面では、水をはれませんでした'; console.error(e); return; } size(); addEventListener('resize', size); addEventListener('orientationchange', () => { size(); setTimeout(size, 120); setTimeout(size, 500); }); cv.addEventListener('webglcontextlost', e => e.preventDefault()); cv.addEventListener('webglcontextrestored', () => location.reload());
  try { const L = await Promise.all(KE.map(k => load(`e/${k}.webp`))); KE.forEach((k, i) => im[k] = L[i]); up('F', im.kage); up('O', im.oy); up('Z', im.se); try { await document.fonts.load('40px Min', '水'); } catch (e) {} { const g = cT.getContext('2d'); g.fillRect(0, 0, 1080, 130); up('T', cT); } requestAnimationFrame(draw); await title(); } catch (e) { if (!G.ready) $('#yo').textContent = '読みこめませんでした。もう一度、開いてください'; console.error(e); }
}
if (TEST) window.__s = { Y, FA, FB, oa, dasu, osu, hanasu, ichiji, yoru, kumu, tsugi, dame, semaru, mitsukaru, utsu, uwa, ita, TSU, JI, KATA, HOLD, calm, se, aka, akeru, shimeru, shizuka, sub, cA, cB, fg, kimari, X, G, wa, sv: () => sv, setSv: o => { Object.assign(sv, o); save(); }, op: () => op, title, play, bad, owari1, owari2, asa, step, yura, zenbu, LV, qB: n => [X.mir ? 1080 - dx(n) : dx(n), 1170 + 106 * (FL[row(n)] + 1.9)], qA: n => [X.mir ? 1080 - dx(n) : dx(n), dyA(n) - 106], scr: q => [ox + q[0] * sc, oy + q[1] * sc], koe, say, kochira, mukou, setOp: o => { op = o; }, go };
main();
})();
