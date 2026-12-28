// 豆1粒ずつを、少しつぶれた玉として、飛ぶ・はねる・すべる・転がる・止まるまで追う計算。
// 長さはm、時間は秒。x=左右、y=戸から部屋の奥へ（廊下はマイナス）、z=高さ。豆どうしのぶつかり合いは入れていない。
export const TW=.10,DX0=.97,DX1=1.75,RX=2.7,RY=3.6,RZ=2.4,DT=.001;
const FLOOR=0,WALL=1,WOOD=2,SOFT=3,CLOTH=5;
// 材質ごと: はね返り、すべりにくさ、転がりにくさ（大豆の実験の数字を参考に決めた）
const E=[.6,.6,.6,.15,.2,.05],MU=[.33,.33,.33,.6,.6,.5],MR=[.03,.03,.03,.3,.3,.3];
// 部屋の物は、ぜんぶ箱。[x0,y0,z0,x1,y1,z1,材質]
export const SX0=1.87,SX1=2.67,SY0=1.05,SY1=2.65,SL=.12,TX0=.05,TX1=.45,TY0=1.10,TY1=2.60,TL=.10,CX0=.35,CX1=2.35,CY=3.50;
export function heya(cd,tome){const B=[],b=(...a)=>B.push(a);
 b(SX0,SY0,SL,SX1,SY1,.42,SOFT);b(SX1-.22,SY0,.42,SX1,SY1,.80,SOFT);b(SX0,SY0,.42,SX1,SY0+.14,.60,SOFT);b(SX0,SY1-.14,.42,SX1,SY1,.60,SOFT);
 for(const x of [SX0+.04,SX1-.09])for(const y of [SY0+.04,SY1-.09])b(x,y,0,x+.05,y+.05,SL,WOOD);
 b(TX0,TY0,TL,TX1,TY1,.42,WOOD);b(.20,1.30,.48,.25,2.40,1.10,WOOD);b(.15,1.75,.42,.33,1.95,.48,WOOD);
 for(const x of [TX0+.02,TX1-.06])for(const y of [TY0+.04,TY1-.08])b(x,y,0,x+.04,y+.04,TL,WOOD);
 b(.90,1.45,.36,1.40,2.35,.39,WOOD);for(const x of [.93,1.33])for(const y of [1.48,2.28])b(x,y,0,x+.04,y+.04,.36,WOOD);
 b(.012,.10,0,.30,.80,1.50,WOOD);b(CX0,CY,.012,CX1,CY+.025,2.0,CLOTH);
 b(-9,-TW,0,DX0,0,2.4,WALL);b(DX1,-TW,0,12,0,2.4,WALL);b(DX0,-TW,2.0,DX1,0,2.4,WALL);
 if(tome===1)b(1.36-.7,-TW-cd,0,1.36+.7,-TW-cd+.015,1.4,CLOTH);          // 壁に毛布
 if(tome===2)b(1.36-.7,-TW-cd+.45,0,1.36+.7,-TW-cd+.465,.85,CLOTH);      // いすの背に毛布
 if(tome===3)b(DX0,-.09,0,DX1,-.01,.10,CLOTH);                            // 戸の所に、丸めたタオル
 return {cd,B}}
export const ransu=s=>{let a=s|0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const nor=r=>Math.sqrt(-2*Math.log(r()||1e-9))*Math.cos(6.283185307*r());
// 1粒を作って、戸の1m手前から廊下へ投げる
export function nageru(r,v0){const k=1+.05*nor(r),z=.0039,N=()=>nor(r),rad=Math.PI/180;let a=z*1.05*k*(1+.02*N()),b=z*.97*k*(1+.02*N()),c=z*.86*k*(1+.03*N());if(b>a)[a,b]=[b,a];
 const q=[N(),N(),N(),N()],l=Math.hypot(...q),az=(270+10*N())*rad,el=(5+10*N())*rad,v=v0*(1+.15*N());
 return {x:1.36+.04*N(),y:1+.04*N(),z:1.2+.05*N(),vx:v*Math.cos(el)*Math.cos(az),vy:v*Math.cos(el)*Math.sin(az),vz:v*Math.sin(el),wx:20*N(),wy:20*N(),wz:20*N(),
  q0:q[0]/l,q1:q[1]/l,q2:q[2]/l,q3:q[3]/l,a,b,c,ix:5/(b*b+c*c),iy:5/(a*a+c*c),iz:5/(a*a+b*b),stop:0,still:0,t:0,deta:0,kaeri:0}}
const R=new Float64Array(9),V=new Float64Array(3);
function muki(p){const w=p.q0,x=p.q1,y=p.q2,z=p.q3;R[0]=1-2*(y*y+z*z);R[1]=2*(x*y+w*z);R[2]=2*(x*z-w*y);R[3]=2*(x*y-w*z);R[4]=1-2*(x*x+z*z);R[5]=2*(y*z+w*x);R[6]=2*(x*z+w*y);R[7]=2*(y*z-w*x);R[8]=1-2*(x*x+y*y)}
const haba=(p,nx,ny,nz)=>{const a=p.a*(nx*R[0]+ny*R[1]+nz*R[2]),b=p.b*(nx*R[3]+ny*R[4]+nz*R[5]),c=p.c*(nx*R[6]+ny*R[7]+nz*R[8]);return Math.sqrt(a*a+b*b+c*c)};
function hineri(p,x,y,z){const a=(x*R[0]+y*R[1]+z*R[2])*p.ix,b=(x*R[3]+y*R[4]+z*R[5])*p.iy,c=(x*R[6]+y*R[7]+z*R[8])*p.iz;V[0]=R[0]*a+R[3]*b+R[6]*c;V[1]=R[1]*a+R[4]*b+R[7]*c;V[2]=R[2]*a+R[5]*b+R[8]*c}
// 面に当たった時。n=面から豆への向き、pen=めりこんだ深さ、m=材質
function ataru(p,nx,ny,nz,pen,m){
 const n1=nx*R[0]+ny*R[1]+nz*R[2],n2=nx*R[3]+ny*R[4]+nz*R[5],n3=nx*R[6]+ny*R[7]+nz*R[8],a2=p.a*p.a*n1,b2=p.b*p.b*n2,c2=p.c*p.c*n3,h=-1/Math.sqrt(a2*n1+b2*n2+c2*n3);
 const rx=(R[0]*a2+R[3]*b2+R[6]*c2)*h,ry=(R[1]*a2+R[4]*b2+R[7]*c2)*h,rz=(R[2]*a2+R[5]*b2+R[8]*c2)*h;
 const ux=p.vx+p.wy*rz-p.wz*ry,uy=p.vy+p.wz*rx-p.wx*rz,uz=p.vz+p.wx*ry-p.wy*rx,un=ux*nx+uy*ny+uz*nz;
 p.x+=nx*pen;p.y+=ny*pen;p.z+=nz*pen;if(un>=0)return;
 const e=-un>.06?E[m]:0;let t1x,t1y,t1z;if(Math.abs(nx)<.9){t1x=0;t1y=nz;t1z=-ny}else{t1x=-nz;t1y=0;t1z=nx}let l=1/Math.hypot(t1x,t1y,t1z);t1x*=l;t1y*=l;t1z*=l;
 const t2x=ny*t1z-nz*t1y,t2y=nz*t1x-nx*t1z,t2z=nx*t1y-ny*t1x,ax=[[nx,ny,nz],[t1x,t1y,t1z],[t2x,t2y,t2z]],K=[[0,0,0],[0,0,0],[0,0,0]];
 for(let i=0;i<3;i++){const [X,Y,Z]=ax[i];hineri(p,ry*Z-rz*Y,rz*X-rx*Z,rx*Y-ry*X);const dx=X+V[1]*rz-V[2]*ry,dy=Y+V[2]*rx-V[0]*rz,dz=Z+V[0]*ry-V[1]*rx;for(let j=0;j<3;j++)K[j][i]=dx*ax[j][0]+dy*ax[j][1]+dz*ax[j][2]}
 const u1=ux*t1x+uy*t1y+uz*t1z,u2=ux*t2x+uy*t2y+uz*t2z,B0=-(1+e)*un;
 const [[k0,k1,k2],[k3,k4,k5],[k6,k7,k8]]=K,D=k0*(k4*k8-k5*k7)-k1*(k3*k8-k5*k6)+k2*(k3*k7-k4*k6),b1=-u1,b2_=-u2;
 let j0=(B0*(k4*k8-k5*k7)-k1*(b1*k8-k5*b2_)+k2*(b1*k7-k4*b2_))/D,j1=(k0*(b1*k8-k5*b2_)-B0*(k3*k8-k5*k6)+k2*(k3*b2_-b1*k6))/D,j2=(k0*(k4*b2_-b1*k7)-k1*(k3*b2_-b1*k6)+B0*(k3*k7-k4*k6))/D;
 const jt=Math.hypot(j1,j2);if(j0<0||jt>MU[m]*j0){const ut=Math.hypot(u1,u2);let d1=0,d2=0;if(ut>1e-9){d1=-u1/ut;d2=-u2/ut}else if(jt>0){d1=j1/jt;d2=j2/jt}let k=k0+MU[m]*(k1*d1+k2*d2);if(k<1e-9)k=k0;j0=B0/k;j1=MU[m]*j0*d1;j2=MU[m]*j0*d2}
 const Px=nx*j0+t1x*j1+t2x*j2,Py=ny*j0+t1y*j1+t2y*j2,Pz=nz*j0+t1z*j1+t2z*j2;p.vx+=Px;p.vy+=Py;p.vz+=Pz;hineri(p,ry*Pz-rz*Py,rz*Px-rx*Pz,rx*Py-ry*Px);p.wx+=V[0];p.wy+=V[1];p.wz+=V[2];
 const wl=Math.hypot(p.wx,p.wy,p.wz);if(wl>1e-9&&j0>0){const g=-MR[m]*j0*Math.hypot(rx,ry,rz)/wl;hineri(p,p.wx*g,p.wy*g,p.wz*g);const k=-(V[0]*p.wx+V[1]*p.wy+V[2]*p.wz)/wl;if(k>=wl)p.wx=p.wy=p.wz=0;else{p.wx+=V[0];p.wy+=V[1];p.wz+=V[2]}}}
// 0.001秒ぶん進める
export function susumu(p,H){const {cd,B}=H,dt=DT,G=9.81,kd=G/100,s=Math.hypot(p.vx,p.vy,p.vz);
 p.vx-=kd*s*p.vx*dt;p.vy-=kd*s*p.vy*dt;p.vz-=(G+kd*s*p.vz)*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;
 {const w=p.q0,x=p.q1,y=p.q2,z=p.q3,h=.5*dt,a=w-h*(p.wx*x+p.wy*y+p.wz*z),b=x+h*(p.wx*w+p.wy*z-p.wz*y),c=y+h*(p.wy*w+p.wz*x-p.wx*z),d=z+h*(p.wz*w+p.wx*y-p.wy*x),l=1/Math.sqrt(a*a+b*b+c*c+d*d);p.q0=a*l;p.q1=b*l;p.q2=c*l;p.q3=d*l}
 muki(p);const r=p.a,soto=p.y<-TW/2;let h;
 if(p.z<r){h=haba(p,0,0,1);if(p.z<h)ataru(p,0,0,1,h-p.z,FLOOR)}
 if(p.z>RZ-r){h=haba(p,0,0,1);if(p.z>RZ-h)ataru(p,0,0,-1,h-(RZ-p.z),WALL)}
 if(!soto){if(p.x<r){h=haba(p,1,0,0);if(p.x<h)ataru(p,1,0,0,h-p.x,WALL)}if(p.x>RX-r){h=haba(p,1,0,0);if(p.x>RX-h)ataru(p,-1,0,0,h-(RX-p.x),WALL)}if(p.y>RY-r){h=haba(p,0,1,0);if(p.y>RY-h)ataru(p,0,-1,0,h-(RY-p.y),WALL)}}
 else if(cd<50&&p.y<-TW-cd+r){h=haba(p,0,1,0);if(p.y<-TW-cd+h)ataru(p,0,1,0,-TW-cd+h-p.y,WALL)}
 for(let i=0;i<B.length;i++){const b=B[i];if(p.x<b[0]-r||p.x>b[3]+r||p.y<b[1]-r||p.y>b[4]+r||p.z<b[2]-r||p.z>b[5]+r)continue;
  const cx=Math.min(Math.max(p.x,b[0]),b[3]),cy=Math.min(Math.max(p.y,b[1]),b[4]),cz=Math.min(Math.max(p.z,b[2]),b[5]),dx=p.x-cx,dy=p.y-cy,dz=p.z-cz,l=Math.hypot(dx,dy,dz);
  if(l>1e-12){const nx=dx/l,ny=dy/l,nz=dz/l;h=haba(p,nx,ny,nz);if(l<h)ataru(p,nx,ny,nz,h-l,b[6])}
  else{const g=[p.x-b[0],b[3]-p.x,p.y-b[1],b[4]-p.y,p.z-b[2],b[5]-p.z];let k=0;for(let j=1;j<6;j++)if(g[j]<g[k])k=j;const nx=k===0?-1:k===1?1:0,ny=k===2?-1:k===3?1:0,nz=k===4?-1:k===5?1:0;h=haba(p,nx,ny,nz);ataru(p,nx,ny,nz,h+g[k],b[6])}}
 const ek=p.vx*p.vx+p.vy*p.vy+p.vz*p.vz+p.a*p.a*(p.wx*p.wx+p.wy*p.wy+p.wz*p.wz);if(ek<1.2e-4)p.still+=dt;else p.still=0;if(p.still>.25)p.stop=1;p.t+=dt;
 if(!p.deta&&p.y<-TW)p.deta=p.t;if(p.deta&&!p.kaeri&&p.y>0)p.kaeri=p.t}
// 戸を通る豆だけを、100粒えらぶ（横の壁に当たった粒は数えない）
export function hyaku(r,v0,H,n=100){const L=[];while(L.length<n){const p=nageru(r,v0),q={...p};while(!q.deta&&q.t<1.2&&!(q.z<.05&&q.y>0))susumu(q,H);if(q.deta)L.push(p)}return L}
