// 太陽の高さと、日がさす時間。日付ごとの太陽のかたむきは、スペンサーの式
const D2=Math.PI/180;
export const TOWN={札幌:43.06,仙台:38.27,東京:35.68,名古屋:35.18,大阪:34.69,広島:34.39,福岡:33.59,那覇:26.21};
export const D=6.7,EYE=1.5;                                 // 向かいの建物までの距離と、目の高さ（m）
export const day=(m,d)=>Math.round((Date.UTC(2027,m-1,d)-Date.UTC(2027,0,1))/864e5)+1;
export const md=n=>{const t=new Date(Date.UTC(2027,0,1)+(((n-1)%365+365)%365)*864e5);return [t.getUTCMonth()+1,t.getUTCDate()]};
export function seki(n){const g=2*Math.PI*(n-1)/365;return (.006918-.399912*Math.cos(g)+.070257*Math.sin(g)-.006758*Math.cos(2*g)+.000907*Math.sin(2*g)-.002697*Math.cos(3*g)+.00148*Math.sin(3*g))/D2}
export const hiru=(town,n)=>90-TOWN[town]+seki(n);          // 昼（太陽が真南に来る時）の高さ（度）
// 真南の窓。向かいの屋根が、目の高さから見上げて kobu×10度。建物は横にずっと続くとする
export function jikan(town,n,kobu){const la=TOWN[town]*D2,de=seki(n)*D2,lim=Math.tan(Math.min(kobu*10,89)*D2);let c=0;
 for(let i=0;i<1440;i+=2){const h=(i/60-12)*15*D2,a=Math.asin(Math.sin(la)*Math.sin(de)+Math.cos(la)*Math.cos(de)*Math.cos(h));if(a<2*D2)continue;
  const z=Math.atan2(Math.sin(h),Math.cos(h)*Math.sin(la)-Math.tan(de)*Math.cos(la)),q=Math.cos(z);if(q<=.05)continue;if(Math.tan(a)/q>lim)c+=2}return c}
// 昼の日が入らない時期（はじめの日、終わりの日、日数）
export function kikan(town,kobu){const s=day(7,1),q=[];for(let i=0;i<365;i++)if(hiru(town,s+i)<=kobu*10)q.push(s+i);return q.length?{a:md(q[0]),b:md(q[q.length-1]),n:q.length}:null}
