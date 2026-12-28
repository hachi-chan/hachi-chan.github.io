// 積み木の問題を作る。先に数を決めて、あとから絵にする
export const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
// 段の決まり: n 板の1辺、m いちばん高い所、t 全部の数、k 外から1面も見えない積み木の数、f てっぺんが、少なくともどれだけ見えていてほしいか
export const LV={1:{n:3,m:2,t:[5,10],k:[0,2],f:.9},2:{n:3,m:3,t:[10,17],k:[2,5],f:.55},3:{n:4,m:4,t:[20,34],k:[6,14],f:.35}};
// 見る向き: AZ 横の角度（45だと左右が同じ幅）、EL 見下ろす角度。絵と、見えるかどうかの計算で、同じ向きを使う
export const AZ=42*Math.PI/180,EL=38*Math.PI/180;const DX=Math.sin(AZ),DZ=Math.cos(AZ),DY=Math.tan(EL);
// 点から目のほうへ進んだ時、手前に積み木があるか
const blocked=(h,n,x,y,z)=>{for(let t=.01;t<n*3;t+=.03){const i=Math.floor(x+t*DX),k=Math.floor(z+t*DZ);if(i>=n||k>=n)return false;if(y+t*DY<h[i][k]-1e-6)return true}return false};
// 列のてっぺん（高さ0なら板）が、どのくらい見えるか（0〜1）
const G=[.1,.3,.5,.7,.9];
export const topSeen=(h,n,i,k)=>{let c=0;for(const a of G)for(const b of G)c+=!blocked(h,n,i+a,h[i][k]+1e-4,k+b);return c/25};
// 積み木1つが、上・左・右の面で、何点見えるか（0なら、まったく見えない）
const cubeDots=(h,n,i,j,k)=>{const P=[];for(const a of G)for(const b of G){if(j===h[i][k]-1)P.push([i+a,j+1.0001,k+b]);if(!(i+1<n&&h[i+1][k]>j))P.push([i+1.0001,j+a,k+b]);if(!(k+1<n&&h[i][k+1]>j))P.push([i+a,j+b,k+1.0001])}return P.filter(p=>!blocked(h,n,...p)).length};
const cubeSeen=(...a)=>cubeDots(...a)>0;
// ほんの少しだけ見える、まぎらわしい積み木が無いか
const clear=h=>{const n=h.length;return h.every((r,i)=>r.every((v,k)=>{for(let j=0;j<v;j++){const d=cubeDots(h,n,i,j,k);if(d>0&&d<4)return false}return true}))};
// 最初の向きから、まったく見えない積み木（右手前,高さ,左手前 の番号）
export const hiddenSet=h=>{const n=h.length,S=new Set();h.forEach((r,i)=>r.forEach((v,k)=>{for(let j=0;j<v;j++)if(!cubeSeen(h,n,i,j,k))S.add(i+','+j+','+k)}));return S};
export function info(h){const n=h.length;let total=0,hidden=0;const layers=[];h.forEach((r,i)=>r.forEach((v,k)=>{total+=v;for(let j=0;j<v;j++){layers[j]=(layers[j]||0)+1;if(!cubeSeen(h,n,i,j,k))hidden++}}));return{n,h,total,hidden,layers}}
// 答えが1つに決まる形か: どの列も、てっぺんか板が見えていること
export const fair=(h,part)=>h.every((r,i)=>r.every((v,k)=>topSeen(h,h.length,i,k)>=part));
const joined=h=>{const n=h.length,S=[];h.forEach((r,i)=>r.forEach((v,k)=>v&&S.push(i*n+k)));const q=[S[0]],seen=new Set(q);while(q.length){const c=q.pop(),i=c/n|0,k=c%n;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const x=i+a,z=k+b,d=x*n+z;if(x>=0&&z>=0&&x<n&&z<n&&h[x][z]&&!seen.has(d)){seen.add(d);q.push(d)}}}return seen.size===S.length};
export function make(seed,lv){const c=LV[lv],r=rng(seed*7919+lv*104729);for(let a=0;a<60000;a++){const h=Array.from({length:c.n},(_,i)=>Array.from({length:c.n},(_,k)=>{const back=1-(i+k)/(2*c.n-2);return Math.max(0,Math.min(c.m,Math.round(back*c.m*1.15+(r()-.5)*c.m*1.25)))}));
 if(!h.flat().includes(c.m)||!joined(h)||!fair(h,c.f)||!clear(h))continue;const o=info(h);if(o.total<c.t[0]||o.total>c.t[1]||o.hidden<c.k[0]||o.hidden>c.k[1])continue;return o}throw new Error('作れない '+seed+' '+lv)}
// プリント用の線の絵（SVG）
export function svg(o,{w=300,color=true,board=true,num=false}={}){const {h,n}=o,P=(x,y,z)=>[x*DZ-z*DX,(x*DX+z*DZ)*Math.sin(EL)-y*Math.cos(EL)];const F=color?['#fbeccb','#eccd97','#d5ab6c']:['#fff','#e4e4e4','#c4c4c4'];let s='';const pl=(p,f,st='#4a3a26',sw=.035)=>'<polygon points="'+p.map(q=>P(...q).map(v=>v.toFixed(3)).join(',')).join(' ')+'" fill="'+f+'" stroke="'+st+'" stroke-width="'+sw+'" stroke-linejoin="round"/>';
 if(board)for(let i=0;i<n;i++)for(let k=0;k<n;k++)s+=pl([[i,0,k],[i+1,0,k],[i+1,0,k+1],[i,0,k+1]],'#f4f4f0','#a9a69c',.025);
 for(let d=0;d<=2*n-2;d++)for(let i=0;i<n;i++){const k=d-i;if(k<0||k>=n)continue;for(let j=0;j<h[i][k];j++){s+=pl([[i,j+1,k],[i+1,j+1,k],[i+1,j+1,k+1],[i,j+1,k+1]],F[0])+pl([[i,j,k+1],[i+1,j,k+1],[i+1,j+1,k+1],[i,j+1,k+1]],F[1])+pl([[i+1,j,k],[i+1,j,k+1],[i+1,j+1,k+1],[i+1,j+1,k]],F[2])}}
 if(num)for(let i=0;i<n;i++)for(let k=0;k<n;k++)if(h[i][k]){const [cx,cy]=P(i+.5,h[i][k],k+.5);s+='<text x="'+cx.toFixed(3)+'" y="'+(cy+.19).toFixed(3)+'" font-size=".56" font-weight="900" text-anchor="middle" fill="#c0341a">'+h[i][k]+'</text>'}
 const top=Math.min(0,...h.flatMap((r,i)=>r.map((v,k)=>P(i,v,k)[1])))-.06,x0=P(0,0,n)[0]-.06,x1=P(n,0,0)[0]+.06,y1=P(n,0,n)[1]+.06;return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+[x0,top,x1-x0,y1-top].map(v=>v.toFixed(3)).join(' ')+'" width="'+w+'">'+s+'</svg>'}
// 配っているプリント3枚の問題（種の番号）。別のプリントは、番号から種を作る
export const SHEET={1:[22,1,9,12,5,18],2:[3,8,13,17,14,16],3:[14,9,2,15,24,10]};
export const sheet=(no,lv)=>{if(!no)return SHEET[lv].map(s=>make(s,lv));const S=[],K=new Set();for(let i=0;S.length<6&&i<40;i++){const o=make(1000+no*40+i,lv),k=o.h.join('/');if(!K.has(k)){K.add(k);S.push(o)}}return S.sort((a,b)=>a.total-b.total)};
