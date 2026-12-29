// ネジ（M6、長さ8mm）とナットの形。長さの1は1mm。y が上。ページと、Blenderでの撮影の、両方で同じ物を使う
export const PI=Math.PI,T30=Math.tan(PI/6),P=1,H=5,L=6.5;     // 山の間隔、ナットの高さ、ネジの長さ
export const R2=2.6752,SUKIMA=.157;                          // 有効径の半分、直径のすきま（6g と 6H のまん中）
export const B={R:2.93,r:2.36,p:R2-SUKIMA/2};                // ネジ: 山の先、谷、有効径の半分
export const KATA={m6:{R:3,r:2.4585,p:R2,w:P/4},inch:{R:3.175,r:2.5585,p:2.7557,w:1.27/4}}; // ナットの溝
export const wb=r=>P/4+(B.p-r)*T30, wn=(r,K)=>K.w+(K.p-r)*T30;
const S=5,RO=.3,D6=PI/3,dC=(S-RO)/Math.cos(PI/6),F0=Math.atan((S-RO)*Math.tan(PI/6)/S),CC=4.8;       // 六角: 平らな面までの長さ、角の丸み、面とりの始まり
// 六角の、角度 th での半径と、面の向き
export function hexa(th){const k=Math.floor(th/D6),m=(k+.5)*D6,f=th-m,s=Math.sign(f)||1,a=Math.abs(f);if(a<=F0)return [S/Math.cos(f),m];const psi=PI/6-a,r=dC*Math.cos(psi)+Math.sqrt(Math.max(0,RO*RO-(dC*Math.sin(psi))**2)),cx=dC*Math.cos(m+s*PI/6),cy=dC*Math.sin(m+s*PI/6);return [r,Math.atan2(r*Math.sin(th)-cy,r*Math.cos(th)-cx)]}
export function kakudo(a,b){const o=new Set([a,b]);for(let k=Math.floor(a/D6)-1;k<=Math.ceil(b/D6);k++){const m=(k+.5)*D6;for(let i=0;i<=18;i++)o.add(m-F0+2*F0*i/18);for(let i=1;i<8;i++){o.add(m+F0+(PI/6-F0)*i/8);o.add(m-F0-(PI/6-F0)*i/8)}}return [...o].filter(x=>x>=a-1e-9&&x<=b+1e-9).sort((x,y)=>x-y).filter((x,i,q)=>!i||x-q[i-1]>1e-7)}
// 山ひとつぶんの断面。角を少し丸める。[高さ, 半径, 外向き r, 外向き y] の列
function yama(C,pitch,q){const n=C.length,at=i=>{const k=Math.floor(i/n);return [C[i-k*n][0]+k*pitch,C[i-k*n][1]]},o=[];for(let i=0;i<=n;i++){const a=at(i-1),b=at(i),c=at(i+1),u=[b[0]-a[0],b[1]-a[1]],v=[c[0]-b[0],c[1]-b[1]],lu=Math.hypot(...u),lv=Math.hypot(...v),w=Math.min(q[i%n],lu*.48,lv*.48);for(let k=0;k<=5;k++){const t=k/5,A=(1-t)**2,M=2*t*(1-t),Z=t*t,p=[b[0]-u[0]/lu*w,b[1]-u[1]/lu*w],r=[b[0]+v[0]/lv*w,b[1]+v[1]/lv*w],d=[(1-t)*(b[0]-p[0])+t*(r[0]-b[0]),(1-t)*(b[1]-p[1])+t*(r[1]-b[1])],l=Math.hypot(...d);o.push([A*p[0]+M*b[0]+Z*r[0],A*p[1]+M*b[1]+Z*r[1],d[0]/l,-d[1]/l])}}
 const z0=o[0][0],F=o.filter(x=>x[0]<=z0+pitch+1e-9),G=[F[0]];for(let i=1;i<F.length;i++){const a=F[i-1],b=F[i],m=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.05);for(let j=1;j<=m;j++)G.push(a.map((v,q)=>v+(b[q]-v)*j/m))}return G}    // 長い面は、こまかく分ける（端の面取りと、なめらかにつながる）
class Ami{constructor(){this.p=[];this.n=[];this.k=[];this.i=[]}
 grid(nu,nv,f,kind){const b=this.p.length/3;for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const q=f(i,j);this.p.push(q[0],q[1],q[2]);this.n.push(q[3],q[4],q[5]);this.k.push(kind)}const p=this.p,n=this.n,san=(a,b,c)=>{const e=k=>p[b*3+k]-p[a*3+k],f=k=>p[c*3+k]-p[a*3+k],x=e(1)*f(2)-e(2)*f(1),y=e(2)*f(0)-e(0)*f(2),z=e(0)*f(1)-e(1)*f(0);if(x*x+y*y+z*z<1e-16)return;const d=[a,b,c].reduce((s,q)=>s+x*n[q*3]+y*n[q*3+1]+z*n[q*3+2],0);d<0?this.i.push(a,c,b):this.i.push(a,b,c)};for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=b+j*(nu+1)+i,c=a+nu+1;san(a,a+1,c);san(a+1,c+1,c)}return this}}
// らせんの面
function rasen(M,C,pitch,q,th0,th1,lo,hi,y0,uti,cone,kind){const pr=yama(C,pitch,q),n=pr.length,z0=pr[0][0],s=uti?-1:1;
 const at=(th,y)=>{let u=(y-y0-pitch*th/(2*PI)-z0)/pitch;u=(u-Math.floor(u))*pitch+z0;let a=0,b=n-1;while(b-a>1){const m=(a+b)>>1;pr[m][0]<=u?a=m:b=m}const A=pr[a],Z=pr[b],t=Z[0]-A[0]<1e-9?0:Math.min(1,(u-A[0])/(Z[0]-A[0])),e=[A[1]+(Z[1]-A[1])*t,s*(A[2]+(Z[2]-A[2])*t),s*(A[3]+(Z[3]-A[3])*t)];const c=cone&&cone(y);return c&&(uti?e[0]<c[0]:e[0]>c[0])?c:e};
 const seg=Math.round((th1-th0)/(2*PI)*108),j0=Math.floor((lo-y0-z0)/pitch-th1/(2*PI))-1,j1=Math.ceil((hi-y0-z0)/pitch-th0/(2*PI))+1;
 for(let j=j0;j<=j1;j++){const a=y0+pitch*(j+th0/(2*PI))+z0,b=y0+pitch*(j+th1/(2*PI))+z0+pitch;if(b<lo||a>hi)continue;
  M.grid(seg,n-1,(i,k)=>{const th=th0+(th1-th0)*i/seg,co=Math.cos(th),si=-Math.sin(th);let y=y0+pitch*(j+th/(2*PI))+pr[k][0],e=[pr[k][1],s*pr[k][2],s*pr[k][3]];if(y<lo||y>hi){y=Math.min(hi,Math.max(lo,y));e=at(th,y)}else if(cone){const c=cone(y);if(c&&(uti?e[0]<c[0]:e[0]>c[0]))e=c}const nt=-pitch/(2*PI*e[0])*e[2];return [e[0]*co,y,e[0]*si,e[1]*co-nt*Math.sin(th),e[2],e[1]*si-nt*co]},kind,uti)}
 return at}
const wa=(M,T,f,kind,ura)=>M.grid(T.length-1,1,(i,j)=>{const th=T[i],[r,y,nr,ny,na]=f(th,j),c=Math.cos(th),s=-Math.sin(th),a=na===undefined?th:na;return [r*c,y,r*s,nr*Math.cos(a),ny,-nr*Math.sin(a)]},kind,ura);
// ネジ。先のまん中が原点。頭は y=L から
export function bolt(){const M=new Ami(),C30=Math.cos(PI/6),T=kakudo(0,2*PI),K=4,Y0=L+.3,Y1=L+K;
 const at=rasen(M,[[-wb(B.r),B.r],[-wb(B.R),B.R],[wb(B.R),B.R],[wb(B.r),B.r]],P,[.1,.045,.045,.1],0,2*PI,0,L-.75,0,false,y=>y<.75?[2.28+y*1.05,.69,-.72]:y>L-1.35?[2.93-(y-L+1.35)*.75,.8,.6]:null,0);
 wa(M,T,(th,j)=>j?[2.2,0,0,-1]:[.001,0,0,-1],2,1);wa(M,T,(th,j)=>j?[at(th,0)[0],0,.69,-.72]:[2.2,0,0,-1],2,1);
 wa(M,T,(th,j)=>[j?2.72:2.48,L-.75+j*.75,.98,.2],1);wa(M,T,(th,j)=>j?[4.42,L,0,-1]:[2.7,L,0,-1],2,1);wa(M,T,(th,j)=>[4.45,L+j*.3,1,0],1);
 wa(M,T,(th,j)=>j?[hexa(th)[0],Y0,0,-1]:[4.45,Y0,0,-1],2,1);
 for(let q=0;q<6;q++)wa(M,T,(th,j)=>{const [r,a]=hexa(th),e=Math.max(0,(r-4.7)*T30);return [r,Y0+(Y1-e-Y0)*(q+j)/6,1,0,a]},1);
 wa(M,T,(th,j)=>{const [r]=hexa(th);return j?[4.7,Y1,.5,C30]:[r,Y1-Math.max(0,(r-4.7)*T30),.5,C30]},1);
 for(let q=0;q<5;q++)wa(M,T,(th,j)=>[4.7*(1-(q+j)/5)+.001,Y1,0,1],1);return M}
// ナット（うしろ半分だけ）。d は山の間隔のずれ
export function nut(d,kata='m6'){const M=new Ami(),K=KATA[kata],pn=P+d,C30=Math.cos(PI/6),T=kakudo(0,PI),EP=.05;
 const men=y=>{const a=Math.min(y,H-y);return a<.22?[K.r+.22-a,-.707,y>H/2?.707:-.707]:null};
 const at=rasen(M,[[-wn(K.r,K),K.r],[-wn(K.R,K),K.R],[wn(K.R,K),K.R],[wn(K.r,K),K.r]],pn,[.04,.03,.03,.04],EP/2.7,PI-EP/2.7,0,H,H,true,men,4);
 for(const [y,s] of [[H,1],[0,-1]]){for(let q=0;q<4;q++)wa(M,T,(th,j)=>{const a=at(th,y)[0];return [a+(CC-a)*(q+j)/4,y,0,s]},2,s<0);wa(M,T,(th,j)=>{const [r]=hexa(th);return j?[Math.max(r,CC),y-s*Math.max(0,r-CC)*T30,.5,s*C30]:[CC,y,.5,s*C30]},2,s<0)}
 for(let q=0;q<6;q++)wa(M,T,(th,j)=>{const [r,a]=hexa(th),e=Math.max(0,r-CC)*T30;return [r,e+(H-2*e)*(q+j)/6,1,0,a]},5);
 const N=520,h=hexa(0)[0];for(const th of [0,PI]){const sx=th?-1:1,x=j=>{const y=H*j/N;return at(th,y)[0]};
  M.grid(1,N,(i,j)=>{const y=H*j/N,a=x(j)+EP,b=Math.min(h,CC+Math.min(y,H-y)/T30);return [sx*(i?b:a),y,0,0,0,1]},3,sx<0);
  M.grid(3,N,(i,j)=>{const y=H*j/N,t=i/3,e=at(th?PI-EP/2.7:EP/2.7,y),k=t*PI/2,c=Math.cos(k),s=Math.sin(k);const n=[sx*e[1]*c,e[2]*c,s],l=Math.hypot(...n)||1;return [sx*(e[0]+EP*(1-c)),y,-EP*(1-s),n[0]/l,n[1]/l,n[2]/l]},3,sx>0)}
 return [M,at]}
