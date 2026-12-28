// 部屋の熱の逃げ方。いちばん単純な式: 逃げる熱(W) ＝ U値 × 面積 × 温度差。換気は 0.34 × 1時間に入れかわる回数 × 体積 × 温度差
export const H=2.4,TANKA=31,COP={air:3.5,heater:1};
export const TYPE={naka:{n:'マンションの中の部屋',big:1,small:0},kado:{n:'マンションの角部屋',big:1,small:1},ie1:{n:'一戸建ての1階',big:2,small:1},ie2:{n:'一戸建ての2階',big:1,small:1}};
export const GLASS={1:{n:'1枚ガラス',u:6.51,g:6.0,f:7.35},2:{n:'2枚ガラス',u:4.65,g:3.3,f:7.35},3:{n:'内窓つき',u:2.91,g:2.7,f:2.9}};
export const RC=[0,.03,.10],RS=.10,RI=.11;
const U={wall:{m:[1.2,.75],i:[1.3,.53]},ceil:{naka:[0,0],kado:[0,0],ie1:[.18,.12],ie2:[1.2,.24]},floor:{naka:[0,0],kado:[0,0],ie1:[.91,.34],ie2:[.2,.2]},ach:{m:[.5,.5],i:[1,.5]}};
export const BIG=[1.7,2.0],SMALL=[1.7,1.1];
export function dims(jo){const a=jo*1.62,w=Math.sqrt(a*.7);return {a,w,d:a/w}}
export function calc(s){const {a,w,d}=dims(s.jo),k=s.type[0]==='i'?'i':'m',y=s.year,A=s.big*BIG[0]*BIG[1]+s.small*SMALL[0]*SMALL[1];
 const uw=1/(1/GLASS[s.glass].u+RC[s.cur]+(s.sheet?RS:0)),len=s.type==='naka'?w:w+d;
 const p={win:uw*A,wall:U.wall[k][y]*Math.max(0,len*H-A),ceil:U.ceil[s.type][y]*a,floor:U.floor[s.type][y]*a,air:.34*U.ach[k][y]*a*H};
 const K=Object.values(p).reduce((x,z)=>x+z,0),dT=Math.max(0,s.ti-s.to),W=K*dT,f=dT*s.h/1000/COP[s.dan]*TANKA*30,yen={};for(const q in p)yen[q]=p[q]*f;
 const ts=(u,r)=>s.ti-dT*RI/(1/u+(r||0));
 return {p,K,dT,W,yen,total:K*f,uw,A,t:{win:s.ti-uw*RI*dT,glass:ts(GLASS[s.glass].g,s.sheet?RS:0),frame:ts(GLASS[s.glass].f),cur:s.ti-uw*RI*dT,wall:s.ti-U.wall[k][y]*RI*dT,ceil:s.ti-U.ceil[s.type][y]*RI*dT,floor:s.ti-U.floor[s.type][y]*RI*dT}}}
// 明細: 増えた分を、使う物の時間に直す
export const MONO=[['電気ヒーター',1200],['エアコンの暖房',500],['浴室の乾燥',1250],['スチーム式の加湿器',400],['電気カーペット',500],['こたつ',200]];
export const fue=(d0,k0,d1,k1)=>k1/d1-k0/d0;
