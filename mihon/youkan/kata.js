// 形と、切り口の計算（3つの点を通る面で切る）。もとの点の名前は 上の面がABCD、下の面がEFGH
import{sub,dot,cross,nor}from'./e.js?v=3';
export const SH={'立方体':[{A:[0,0,1],B:[1,0,1],C:[1,1,1],D:[0,1,1],E:[0,0,0],F:[1,0,0],G:[1,1,0],H:[0,1,0]},['ABCD','EFGH','ABFE','BCGF','CDHG','DAEH']],
'三角柱':[{A:[.5,0,.95],B:[0,0,.08],C:[1,0,.08],D:[.5,1.1,.95],E:[0,1.1,.08],F:[1,1.1,.08]},['ABC','DEF','ABED','BCFE','CADF']],
'四角すい':[{O:[.5,.5,1.05],A:[0,0,0],B:[1,0,0],C:[1,1,0],D:[0,1,0]},['ABCD','OAB','OBC','OCD','ODA']]};
export const MEI={3:'三角形',4:'四角形',5:'五角形',6:'六角形'};
const Z=1e-7;
export function kata(k){
  const [V0,FA]=SH[k],L=Object.values(V0),m=[0,1,2].map(i=>L.reduce((s,p)=>s+p[i],0)/L.length),z0=Math.min(...L.map(p=>p[2])),V={};
  for(const a in V0)V[a]=[(V0[a][0]-m[0])*2,(V0[a][1]-m[1])*2,(V0[a][2]-z0)*2];
  let ED=[];for(const f of FA)[...f].forEach((a,i)=>{const e=[a,f[(i+1)%f.length]].sort((x,y)=>x==='O'?-1:y==='O'?1:x<y?-1:1).join('');if(!ED.includes(e))ED.push(e)});if(k==='立方体')ED=['AB','BC','CD','DA','EF','FG','GH','HE','AE','BF','CG','DH'];
  const PT={};for(const a in V)PT[a]=V[a];for(const e of ED)PT[e]=V[e[0]].map((x,i)=>(x+V[e[1]][i])/2);
  const mid=[0,1,2].map(i=>Object.values(V).reduce((s,p)=>s+p[i],0)/L.length);
  const PL=FA.map(f=>{const o=V[f[0]];let n=nor(cross(sub(V[f[1]],o),sub(V[f[2]],o)));if(dot(n,sub(o,mid))<0)n=n.map(x=>-x);return[...n,dot(n,o)]});
  return{k,V,FA,ED,PT,mid,PL};
}
const hei=O=>[0,1,2].map(i=>O.reduce((t,p)=>t+p[i],0)/O.length);
function nokori(L,n,d,s){ // 1つの面の、切ったあとに のこる所
  const O=[];for(let i=0;i<L.length;i++){const p=L[i],q=L[(i+1)%L.length],a=s*(dot(n,p)-d),b=s*(dot(n,q)-d);if(a>=-Z)O.push(p);if((a>Z&&b<-Z)||(a<-Z&&b>Z))O.push(p.map((x,j)=>x+(q[j]-x)*a/(a-b)))}
  return O.length>2&&O.some(p=>s*(dot(n,p)-d)>1e-5)?O:null}
export function omosa(K,X){ // 切り取った かたまりの、重さのまん中と、下にして置いても倒れない面
  const{V,FA,PL}=K,{n,d,P}=X,M=FA.map(f=>nokori([...f].map(x=>V[x]),n,d,1)),zen=[...M.filter(O=>O),P],ten=zen.flat(),o=hei(ten),c=[0,0,0];let w=0;
  for(const O of zen)for(let i=1;i<O.length-1;i++){const v=Math.abs(dot(sub(O[0],o),cross(sub(O[i],o),sub(O[i+1],o))));w+=v;for(let t=0;t<3;t++)c[t]+=v*(O[0][t]+O[i][t]+O[i+1][t]+o[t])/4}
  for(let t=0;t<3;t++)c[t]/=w;
  const dai=M.map((O,i)=>{if(!O)return null;const m=PL[i].slice(0,3),h=PL[i][3]-dot(m,c),q=c.map((x,t)=>x+m[t]*h),g=hei(O);let e=1e9;O.forEach((a,j)=>{const b=O[(j+1)%O.length];let u=cross(sub(b,a),m);const l=Math.hypot(...u);if(l<1e-6)return;u=u.map(x=>x/l);if(dot(u,sub(a,g))<0)u=u.map(x=>-x);e=Math.min(e,dot(u,sub(a,q)))});return{i,m,w:e/h}});
  return{c,ten,dai}}
export function kiru(K,n,d){ // 面 n・p=d で切る。n は上向き（上の かたまりが どける方）
  const{V,FA,ED}=K,P=[],add=p=>{if(!P.some(q=>Math.hypot(...sub(p,q))<1e-5))P.push(p)};
  for(const e of ED){const p=V[e[0]],q=V[e[1]],s=dot(n,p)-d,t=dot(n,q)-d;if(Math.abs(s)<Z)add(p);if(Math.abs(t)<Z)add(q);if(s*t<0&&Math.abs(s)>Z&&Math.abs(t)>Z)add(p.map((x,i)=>x+(q[i]-x)*s/(s-t)))}
  if(P.length<3)return null;
  const g=[0,1,2].map(i=>P.reduce((s,p)=>s+p[i],0)/P.length),u=nor(sub(P[0],g)),w=cross(n,u);
  P.sort((p,q)=>Math.atan2(dot(sub(p,g),w),dot(sub(p,g),u))-Math.atan2(dot(sub(q,g),w),dot(sub(q,g),u)));
  const on=(f,p)=>{const o=V[f[0]],m=cross(sub(V[f[1]],o),sub(V[f[2]],o));return Math.abs(dot(m,sub(p,o)))<1e-5};
  if(FA.some(f=>P.every(p=>on(f,p))))return null;
  const men=P.map((p,i)=>{const q=P[(i+1)%P.length];return FA.findIndex(f=>on(f,p)&&on(f,q))});
  // かたまりごとの、面のまん中（光の計算に使う）
  const cen=[-1,1].map(s=>{const c=FA.map(f=>{const O=nokori([...f].map(x=>V[x]),n,d,s);return O&&hei(O)});c[6]=g;return c});
  return{n,d,P,men,g,cen};
}
export function men3(a,b,c){ // 3点を通る面。上向きにそろえる
  let n=cross(sub(b,a),sub(c,a));if(Math.hypot(...n)<1e-6)return null;n=nor(n);
  if(n[2]<-1e-6||(Math.abs(n[2])<=1e-6&&(n[1]>1e-6||(Math.abs(n[1])<=1e-6&&n[0]<0))))n=n.map(x=>-x);
  return{n,d:dot(n,a)};
}
