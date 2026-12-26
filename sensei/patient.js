"use strict";
/* 患者さん：痛がる・こわがる・目で追う・しゃべる・泣く・汗をかく */
const EX={
 pain:{browDown:.95,browInnerUp:.38,noseSneer:.85,cheekSquint:.95,eyeSquint:.6,mouthStretch:.8,mouthUpperUp:.72,mouthLowerDown:.8,jawOpen:.10},
 scream:{browDown:.45,browInnerUp:.85,noseSneer:.55,cheekSquint:.8,eyeSquint:.3,mouthStretch:.55,mouthUpperUp:.75,mouthLowerDown:.85,jawOpen:.78},
 fear:{browInnerUp:.85,browOuterUp:.35,eyeWide:.95,mouthStretch:.42,mouthLowerDown:.30,jawOpen:.07,noseSneer:.10},
 dis:{browDown:.6,noseSneer:1,mouthUpperUp:.72,mouthFrown:.55,cheekSquint:.4,mouthShrugLower:.4},
 cry:{browInnerUp:1,mouthFrown:.95,mouthShrugLower:.75,cheekSquint:.45,eyeSquint:.45,mouthStretch:.3,browDown:.15},
 joy:{mouthSmile:.95,cheekSquint:.65,cheekRaiser:.6,mouthUpperUp:.25,browOuterUp:.15,jawOpen:.05},
 awe:{browOuterUp:.8,browInnerUp:.6,eyeWide:.75,jawOpen:.30,mouthFunnel:.15},
 stiff:{mouthSmile:.72,mouthUpperUp:.22,mouthLowerDown:.12,mouthDimple:.3},
 teeth:{mouthStretch:.75,mouthUpperUp:.95,mouthLowerDown:.95,jawOpen:.05,mouthSmile:.12},
 sulk:{mouthFrown:.45,browDown:.25,mouthShrugLower:.35}
},TWO=new Set(["browDown","browInnerUp","browOuterUp","noseSneer","cheekSquint","cheekRaiser","eyeSquint","eyeWide","mouthStretch","mouthUpperUp","mouthLowerDown","mouthFrown","mouthSmile","mouthDimple","mouthPress"]);
const VIS={a:{jawOpen:.52,mouthLowerDown:.35},i:{mouthStretch:.55,jawOpen:.10,mouthLowerDown:.35,mouthUpperUp:.18},u:{mouthPucker:.75,jawOpen:.10},e:{mouthStretch:.35,jawOpen:.28,mouthLowerDown:.35},o:{mouthFunnel:.70,jawOpen:.26},n:{mouthClose:.0,mouthPress:.35}};
const vowel=c=>{const r=["あかさたなはまやらわがざだばぱぁゃアカサタナハマヤラワガザダバパァャ","いきしちにひみりぎじぢびぴぃイキシチニヒミリギジヂビピィ","うくすつぬふむゆるぐずづぶぷぅゅウクスツヌフムユルグズヅブプゥュ","えけせてねへめれげぜでべぺぇエケセテネヘメレゲゼデベペェ","おこそとのほもよろをごぞどぼぽぉょオコソトノホモヨロヲゴゾドボポォョ"];for(let i=0;i<5;i++)if(r[i].includes(c))return"aiueo"[i];if("んンっッ".includes(c))return"n";if("、。…？！　 「」『』（）".includes(c))return"";if(c==="ー"||c==="～")return"-";return"aiueo"[c.charCodeAt(0)%5]};
const TEARP=s=>[[.5+s*.150,.698],[.5+s*.160,.665],[.5+s*.176,.60],[.5+s*.182,.53],[.5+s*.172,.45],[.5+s*.150,.37],[.5+s*.120,.29]];
class Patient{
  constructor(F,S){this.F=F;this.S=S;this.reset()}
  reset(){Object.assign(this,{t:0,m:{pain:0,scream:0,fear:0,dis:0,cry:0,joy:0,awe:0,stiff:0,teeth:0,sulk:0},g:{},hold:{},ps:0,bl:[0,0],blT:1.5,blA:0,shut:[0,0],shutT:[0,0],gz:[[0,0],[0,0]],look:null,cam:[0,20,640],sac:[0,0],sacT:0,numb:0,botox:0,tremor:0,tearQ:0,drops:[],sweat:0,flush:0,rx:0,ry:0,rz:0,vx:0,vy:0,vz:0,ax:0,ay:0,az:0,away:[0,0],sp:null,rest:{},br:0,ouch:0,dead:0,follow:1,swell:0,still:0,open:0,lidMin:[0,0],lidMax:[1,1],add:null,sleep:0,slp:0,q:1});for(const k in this.m)this.g[k]=0;this.S.drops.fill(0)}
  // 痛みを足す。side: 画面の右(+1)/左(-1)
  hurt(a,side=0){this.g.pain=min(1,max(this.g.pain,a));this.ouch=max(this.ouch,a);this.ps=side;this.tearQ+=a*a*.34;const k=a*(1-this.still);this.vx+=(Math.random()-.35)*k*1.6;this.vy+=(side?-side:(Math.random()<.5?-1:1))*k*1.7;this.vz+=(Math.random()-.5)*k*1.4;if(this.onHurt)this.onHurt(a)}
  feel(k,a){this.g[k]=max(this.g[k],a)}
  say(txt,rate=9){this.sp={c:[...txt].map(vowel),i:0,t:0,rate}}
  update(dt,tool){const F=this.F,S=this.S,u=S.u,t=this.t+=dt,m=this.m,g=this.g,H=this.hold,R=Math.random;
    // 気持ちは、上がるのは速く、下がるのはゆっくり
    for(const k in m){const tg=max(g[k],H[k]||0),sp=tg>m[k]?(k==="pain"||k==="scream"?26:7):(k==="pain"?3.4:2.6);m[k]+=(tg-m[k])*(1-exp(-dt*sp));g[k]*=exp(-dt*(k==="pain"?1.5:k==="scream"?1.8:.9));if(g[k]<.004)g[k]=0}
    const P=clamp(m.pain+m.scream*.8),bx=1-this.botox;this.ps*=exp(-dt*1.2);
    const w={};const add=(o,a,sd=0)=>{if(a<.004)return;for(const k in o){if(TWO.has(k)){w[k+"_L"]=(w[k+"_L"]||0)+o[k]*a*(1+.45*sd);w[k+"_R"]=(w[k+"_R"]||0)+o[k]*a*(1-.45*sd)}else w[k]=(w[k]||0)+o[k]*a}};
    for(const k in EX)add(EX[k],k==="pain"?m.pain*(1-m.scream*.7):k==="fear"?m.fear*(1-P*.85):k==="teeth"?m.teeth:m[k]*(1-P*.7),k==="pain"?this.ps:0);add(this.rest,1-P*.5);this.slp+=((this.sleep?1:0)-this.slp)*(1-exp(-dt*2.2));if(this.slp>.01){for(const k in w)w[k]*=1-this.slp;add({jawOpen:.16+.05*sin(t*1.5),mouthFrown:.25},this.slp);if(this.hold.teeth)add(EX.teeth,1)}
    // しゃべる
    if(this.sp){const s=this.sp;s.t+=dt*s.rate;const i=floor(s.t);if(i>=s.c.length)this.sp=null;else{const c=s.c[i],f=s.t-i;let v=c==="-"?s.pv:c;s.pv=v;if(v&&VIS[v])add(VIS[v],(.55+.45*sin(f*PI))*(1-m.teeth*.8)*(1-P*.3)*(1-this.numb*.35))}}
    if(this.numb){w.mouthFrown_L=(w.mouthFrown_L||0)+.55*this.numb;w.mouthLowerDown_L=(w.mouthLowerDown_L||0)+.35*this.numb;for(const k of["mouthSmile_L","mouthStretch_L","mouthUpperUp_L"])if(w[k])w[k]*=1-.7*this.numb}
    const tr=(this.tremor+P*.35)*.10,n1=sin(t*31)+sin(t*47.3),n2=sin(t*37.7)+sin(t*53.1);for(const k of["mouthStretch_L","mouthStretch_R","mouthLowerDown_L","browInnerUp_R"])w[k]=(w[k]||0)+tr*n1;w.mouthShrugLower=(w.mouthShrugLower||0)+tr*n2*.8;
    if(this.add)for(const k in this.add)w[k]=(w[k]||0)+this.add[k];for(const k in w){if(k.startsWith("brow"))w[k]*=bx;w[k]=k==="jawLeft"?clamp(w[k],-1,1):clamp(w[k],0,k==="jawOpen"?.85:1)}
    // まばたき
    this.blT-=dt;if(this.blT<0){this.blT=1.4+R()*3.2*(1-m.fear*.6);this.blA=1}this.blA=max(0,this.blA-dt*6.5);const bk=this.blA>0?sin(min(1,(1-this.blA)*1.0)*PI):0;
    const pe=clamp(F.par.eye),rb=lerp(.13,.02,pe);for(let i=0;i<2;i++){const sd=i?-1:1;let c=(rb+m.pain*(.56+.20*this.ps*sd)+max(0,m.pain-.72)*1.25+m.scream*.85+m.joy*.28+m.cry*.30)*(1-(this.open||0))-m.fear*.12*(1-P);const tg=min(this.lidMax[i],max(this.lidMin[i],this.shut[i],c,bk*(1-m.fear*.35),this.slp*.97));this.shutT[i]+=(tg-this.shutT[i])*(1-exp(-dt*(tg>this.shutT[i]?30:13)));this.bl[i]=clamp(this.shutT[i]+((tg>.3&&tg<.96)?tr*n1*.35:0),0,.985)}
    // 目の向き：道具か、カメラか。ときどき目が泳ぐ
    this.sacT-=dt;if(this.sacT<0){this.sacT=.35+R()*1.5;const a=this.look?.9:3.2;this.sac=[(R()-.5)*a*(1+m.fear),(R()-.5)*a*.6]}
    const iM=m4.inv(S.M),T=m4.pt(iM,this.look||this.cam);for(let i=0;i<2;i++){const e=F.ER[i],d=[T[0]-e[0],T[1]-e[1],T[2]-e[2]-6],sd=i?-1:1;let y=atan2(d[0],max(8,d[2]))*180/PI+this.sac[0],p=atan2(d[1],max(8,hypot(d[0],d[2])))*180/PI+this.sac[1];if(this.gaze){y=this.gaze[0];p=this.gaze[1]}y=clamp(y*sd,-27,17)*sd;p=clamp(p,-13,11);const k=1-exp(-dt*(this.look?16:11));this.gz[i][0]+=(y-this.gz[i][0])*k;this.gz[i][1]+=(p-this.gz[i][1])*k}
    // 頭：呼吸・逃げる・ふるえる（ばね）
    this.br+=dt*(1.5+P*5+m.fear*3);const br=sin(this.br),aw=1-this.still;if(tool&&aw){const f=(.35+m.fear*.9+m.pain*.6)*this.follow;this.away[0]+=((-clamp(tool[0]/70,-1,1)*3.2*f)-this.away[0])*(1-exp(-dt*3.5));this.away[1]+=((clamp((tool[1]-20)/80,-1,1)*1.6*f)-this.away[1])*(1-exp(-dt*3.5))}else{this.away[0]*=exp(-dt*3);this.away[1]*=exp(-dt*3)}
    const K=130,Dm=11,st=(a,v,g_)=>{const f=(g_-a)*K-v*Dm;v+=f*dt;return[a+v*dt,v]};[this.ax,this.vx]=st(this.ax,this.vx*1,(this.rx+this.away[1]+this.slp*(5+2*sin(t*1.5)))*PI/180);[this.ay,this.vy]=st(this.ay,this.vy,(this.ry+this.away[0])*PI/180);[this.az,this.vz]=st(this.az,this.vz,(this.rz+this.slp*5)*PI/180);
    const q=P*.0075*aw+this.tremor*.003;S.M=m4.rot(this.ax*.06*0+clamp(this.ax,-.16,.16)+br*.0035+q*sin(t*41),clamp(this.ay,-.22,.22)+q*sin(t*37+1),clamp(this.az,-.16,.16)+q*.7*sin(t*33+2),[0,-78,-6]);
    // 汗・なみだ・赤み
    this.sweat=clamp(this.sweat+dt*(P*.10+m.fear*.05-.006));u.sweat=this.sweat*(1-u.clean*.9);u.flush=clamp(m.pain*.55+m.scream*.7+m.cry*.45+m.dis*.2)*(1-u.clean*.45);u.pale=m.fear*.55*(1-P);u.pup+=((lerp(1.65,2.35,m.fear)-P*.25)-u.pup)*(1-exp(-dt*4));
    if(this.tearQ>.05){const a=min(this.tearQ,dt*.55);this.tearQ-=a;u.tear=min(1.15,u.tear+a)}else u.tear=max(m.cry*.5,u.tear-dt*.035);u.red=clamp(u.red+dt*(u.tear>.5?.06:-.012),0,.85);
    if(u.tear>.82&&this.drops.length<4&&!(this.drops.some(d=>d.t<.55))){const s=(this.drops.length+(R()<.5?1:0))%2?1:-1;this.drops.push({s,t:0,v:.42+R()*.25,r:.0052+R()*.0016,ho:R()*.012});u.tear-=.30}
    this.drops=this.drops.filter(d=>{d.t+=dt*d.v*(.35+1.1*ss(.05,.3,d.t))*(1+.5*sin(t*3+d.ho*900));return d.t<1});S.drops.fill(0);this.drops.forEach((d,i)=>{const p=TEARP(d.s),x=min(p.length-1.001,d.t*(p.length-1)),j=floor(x),f=x-j,uv=[lerp(p[j][0],p[j+1][0],f)+d.s*d.ho,lerp(p[j][1],p[j+1][1],f)],r=d.r*ss(0,.06,d.t)*(1-.5*d.t);S.drops.set([uv[0],uv[1],r,2.1],i*4);S.brush(uv,1.15,1,.72,.6)});
    // 力の入ったしわ
    const k=S.wk,W=(a,b)=>max(w[a]||0,w[b]||w[a]||0);k[0]=clamp((W("browInnerUp_L","browInnerUp_R")*.85+W("browOuterUp_L","browOuterUp_R")*.6))*bx*(1-.85*clamp(F.par.top));k[1]=clamp(W("browDown_L","browDown_R")*1.05)*bx;k[2]=clamp(W("noseSneer_L","noseSneer_R")*.95)*(1-.7*clamp(F.par.nose));const cs=i=>clamp((w["cheekSquint_"+"LR"[i]]||0)*.75+max(0,this.bl[i]-.72)*1.6)*(1-.55*pe);k[3]=cs(0);k[4]=cs(1);k[5]=clamp(W("mouthUpperUp_L","mouthUpperUp_R")*.75+W("mouthStretch_L","mouthStretch_R")*.45+W("mouthSmile_L","mouthSmile_R")*.65)*(1-.6*clamp(F.par.cheek));k[6]=clamp((w.mouthShrugLower||0)*.8+P*.55)*(1-.7*clamp(F.par.chin));
    this.w=w;return w}
}
