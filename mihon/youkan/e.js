// ようかんの絵を描く所（WebGL2。外の部品は使っていない）。長さの1は 2.5cm（ようかんの半分）
export const LI=[[[-24.8,13.6,24.62],[0,0,.62],13,[1,.955,.89],.5,.42],[[-22,-24.8,28.62],[0,0,1.02],6,[1,.965,.92],.55,.45],[[34,-6,21.82],[0,0,1.02],1.6,[.82,.9,1],.7,.7],[[-13.6,-46,39.02],[0,0,1.02],7,[1,.97,.93],1.05,.6]].map(([p,a,w,c,x,y])=>{const f=nor(sub(a,p)),u=nor(cross(f,[0,0,1])),v=cross(u,f),r=w/(Math.PI*x*y);return{p,n:f,u,v,h:[x/.05,y/.05],r:c.map(k=>k*r)}});
export function sub(a,b){return[a[0]-b[0],a[1]-b[1],a[2]-b[2]]}
export function dot(a,b){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2]}
export function cross(a,b){return[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]}
export function nor(a){const l=Math.hypot(...a);return a.map(x=>x/l)}
const VS=`#version 300 es
void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,0,1);}`;
const FS=`#version 300 es
precision highp float;precision highp int;precision highp sampler3D;
out vec4 O;
uniform vec2 uR;uniform vec3 uC;uniform mat3 uM;uniform float uF;uniform int uAA;
uniform int uN;uniform vec4 uP[6];uniform float uK[6];uniform vec4 uQ;uniform int uCut;uniform vec3 uG,uO;uniform mat3 uH;uniform ivec2 uS;
uniform vec3 uE[14],uB[14];uniform mat3 uT;uniform float uYaw;uniform vec3 uPl;
uniform vec3 uLp[4],uLu[4],uLv[4],uLn[4],uLr[4];uniform vec2 uLh[4];
uniform sampler3D uNz,uLut;uniform sampler2D uSen,uKi;
const float PI=3.14159265;const vec3 SORA=vec3(.80,.88,1.)*.16;
vec4 nz(vec3 p){vec4 v=texture(uNz,p/16.);return vec4((v.xyz-.5)*3.,v.w);}
void hasami(vec3 o,vec3 d,int k,out float a,out float b){
  a=-1e4;b=1e4;if(k==1){o=uH*(o-uG);d=uH*d;}
  for(int i=0;i<uN;i++){float m=dot(uP[i].xyz,d),c=uP[i].w-dot(uP[i].xyz,o);if(m>1e-5)b=min(b,c/m);else if(m<-1e-5)a=max(a,c/m);else if(c<0.)b=min(b,-1e3);}
  if(uCut==1){float s=k==1?-1.:1.,m=s*dot(uQ.xyz,d),c=s*(uQ.w-dot(uQ.xyz,o));if(m>1e-5)b=min(b,c/m);else if(m<-1e-5)a=max(a,c/m);else if(c<0.)b=min(b,-1e3);}
}
vec4 kata(vec3 p,int k,out float kc){
  vec4 r=vec4(uP[0].xyz,dot(uP[0].xyz,p)-uP[0].w);
  for(int i=1;i<uN;i++){float b=dot(uP[i].xyz,p)-uP[i].w,h=clamp(.5+.5*(r.w-b)/uK[i],0.,1.);r=vec4(mix(uP[i].xyz,r.xyz,h),mix(b,r.w,h)+uK[i]*h*(1.-h));}
  vec3 q=uT*p;r.w+=.0055*(sin(2.3*q.x+1.)*sin(2.7*q.y+.4)+sin(3.1*q.z+2.*q.x));
  kc=0.;
  if(uCut==1){float s=k==1?-1.:1.,b=s*(dot(uQ.xyz,p)-uQ.w)+.002,h=clamp(.5+.5*(r.w-b)/.03,0.,1.);r=vec4(mix(s*uQ.xyz,r.xyz,h),mix(b,r.w,h)+.03*h*(1.-h));kc=1.-h;}
  return r;
}
float ataru(vec3 o,vec3 d,int k,out vec4 nd,out float kc){
  float a,b;hasami(o,d,k,a,b);if(b<max(a,0.))return -1.;
  if(k==1){o=uH*(o-uG);d=uH*d;}float t=max(a,0.);bool y=false;
  for(int i=0;i<18;i++){nd=kata(o+d*t,k,kc);if(nd.w<.0012){y=true;break;}t+=nd.w;if(t>b)return -1.;}
  if(!y&&nd.w>=.006)return -1.;if(k==1)nd.xyz=nd.xyz*uH;return t;
}
float fukasa(vec3 p,int k){
  if(k==1)p=uH*(p-uG);float m=1e3;for(int i=0;i<uN;i++)m=min(m,uP[i].w-dot(uP[i].xyz,p));if(uCut==1)m=min(m,(k==1?-1.:1.)*(uQ.w-dot(uQ.xyz,p)));return m;
}
float kage(vec3 o,vec3 l,float w){
  float s=1.;o.z+=.012;for(int k=0;k<2;k++){if(uS[k]==0)continue;vec3 c=(k==1?uG+vec3(0,0,1.05)*uH:vec3(0,0,1.05))-o;float t=dot(c,l);if(t<-1.9||length(c-l*t)>1.95+w*max(t,0.))continue;
    float a,b;hasami(o,l,k,a,b);if(b<-900.)continue;t=clamp(.5*(a+b),0.,1e3);if(b<0.)t=0.;float e=w*t+.018;s*=1.-smoothstep(-e,e,fukasa(o+l*t,k)-.012);}
  return s;
}
float cdf(float x){return 1./(1.+exp(-1.702*clamp(x,-20.,20.)));}
vec3 tsuya(vec3 p,vec3 r,float a){
  vec3 s=vec3(0);
  for(int i=0;i<4;i++){float m=dot(r,uLn[i]);if(m>-.03)continue;float t=dot(uLp[i]-p,uLn[i])/m;if(t<0.)continue;vec3 q=p+r*t-uLp[i];float x=dot(q,uLu[i]),y=dot(q,uLv[i]);vec2 h=uLh[i];
    float e=-t*a/m,f=(cdf((h.x-x)/e)-cdf((-h.x-x)/e))*(cdf((h.y-y)/e)-cdf((-h.y-y)/e));e*=3.2;f=.88*f+.12*(cdf((h.x-x)/e)-cdf((-h.x-x)/e))*(cdf((h.y-y)/e)-cdf((-h.y-y)/e));s+=uLr[i]*f;}
  return s;
}
vec3 hikari(vec3 p,vec3 n,bool yo){
  vec3 e=vec3(0);
  for(int i=0;i<4;i++){int N=3;float A=4.*uLh[i].x*uLh[i].y/float(N*N),f=0.,sp=uLh[i].x/float(N)/length(uLp[i]-p);
    for(int a=0;a<N;a++)for(int b=0;b<N;b++){vec2 q=(vec2(a,b)+.5)/float(N)*2.-1.;vec3 l=uLp[i]+uLu[i]*q.x*uLh[i].x+uLv[i]*q.y*uLh[i].y-p;float d2=dot(l,l);l/=sqrt(d2);float c=max(dot(n,l),0.)*max(-dot(uLn[i],l),0.)/d2*A;if(yo)c*=kage(p+uO,l,sp*1.7);f+=c;}
    e+=uLr[i]*f;}
  float ao=1.;
  if(yo){ao=0.;for(int i=0;i<6;i++){float t=float(i)*1.0472+.3;vec3 l=normalize(vec3(cos(t),sin(t),i%2==0?.55:1.3));ao+=kage(p+uO,l,.42);}ao=.12+.88*ao/6.;}
  return e+PI*SORA*(.5+.5*n.z)*ao;
}
vec3 yokan(vec3 p,vec3 v,vec4 nd,float kc,int k){
  vec3 L=k==1?uH*(p-uG):p,n=nd.xyz,nL=k==1?uH*n:n,q=uT*L,x=vec3(q.x*.8+q.y*.6,q.y*.8-q.x*.6,q.z)+q.yzx*.13;
  vec3 col=mix(vec3(.108,.034,.023),vec3(.185,.063,.043),kc);
  float a=nz(x*34.).w*.72+nz(x*61.+5.).w*.28,b=textureLod(uNz,(x*27.+3.3)/16.,0.).w,c=nz(x*1.75+1.).w;
  col=mix(col,vec3(.040,.012,.009),.16*smoothstep(.56,.76,a));col=mix(col,vec3(.42,.25,.17),.62*smoothstep(.915,.96,b));col=mix(col,vec3(.085,.026,.018),.22*smoothstep(.3,.7,c));
  // でこぼこ
  vec3 h=.0105*nz(x*3.).xyz+.0055*nz(x*12.).xyz;
  if(uCut==1){float s=k==1?-1.:1.;vec3 cn=s*uQ.xyz,dn=vec3(0,0,-1.)+cn.z*cn;dn=length(dn)<.05?vec3(1,0,0):normalize(dn);vec3 sd=cross(cn,dn);vec3 w=L;vec4 z1=nz(vec3(dot(w,dn)*.35,dot(w,sd)*10.7,3.)),z2=nz(vec3(dot(w,dn)*.7+4.,dot(w,sd)*23.,7.));h=(transpose(uT)*h)+kc*sd*(.012*z1.y+.011*z2.y);col*=1.+kc*.10*(z1.w-.5);}else h=transpose(uT)*h;
  if(k==1)h=h*uH;
  vec3 m=normalize(n-(h-n*dot(h,n)));
  // しみこんで出てくる光: 近い面ほど、よくまざる。赤がいちばん遠くまで
  vec3 E=vec3(0),W=vec3(0),B=vec3(0);float ws=0.;const vec3 SG=vec3(17.,34.,46.),TI=vec3(1.1,.36,.27);
  for(int i=0;i<uN;i++){float al=pow(max(dot(nL,uP[i].xyz),0.),6.);vec3 w=exp(-max(uP[i].w-dot(uP[i].xyz,L),0.)*SG);E+=al*uE[k*7+i];ws+=al;W+=(1.-min(al,1.))*w*max(uE[k*7+i]-2.3,0.);B+=al*uB[k*7+i];}
  if(uCut==1){float s=k==1?-1.:1.,al=pow(max(dot(nL,s*uQ.xyz),0.),6.);vec3 w=exp(-abs(uQ.w-dot(uQ.xyz,L))*SG);E+=al*uE[k*7+6];ws+=al;W+=(1.-min(al,1.))*w*max(uE[k*7+6]-2.3,0.);B+=al*uB[k*7+6];}
  E=E/max(ws,.05)+W*TI;B/=max(ws,.05);
  float nl=1.+.55*dot(m-n,vec3(-.62,-.1,.62));
  vec3 o=col*E*.62/PI*nl;
  // 表のつや
  float ru=mix(.05,.15,kc)*(.75+.5*nz(x*4.).w),nv=max(dot(m,-v),.02),F=.030+.97*pow(1.-nv,5.)*(1.-ru*2.);vec3 r=reflect(v,m);
  F=mix(.03,F,smoothstep(.0,.16,p.z));float dn=smoothstep(.16,-.10,r.z),t=p.z/max(-r.z,.05);vec3 en=mix(mix(vec3(.13,.14,.155),vec3(.034,.036,.034),smoothstep(-.1,.35,r.y)),(B*.85+.34)*mix(.45,1.,smoothstep(0.,1.,t)),dn);
  return o+F*(en+tsuya(p-uO,r,ru));
}
vec3 sen(vec2 p,float r,float bias){float a=atan(p.y,p.x)-uYaw,u=a/6.2831853;float v=(r-4.)/(6.048-4.);if(v<0.)return vec3(.80,.822,.815);
  float s=6.2831853*r,w=fwidth(p.x)+fwidth(p.y);float l=log2(max(w/s*2048.,.5))+bias;float x=textureLod(uSen,vec2(u,v),l).r;return mix(vec3(.80,.822,.815),vec3(.011,.042,.225),x);}
vec3 iro(vec3 o,vec3 d){
  float T=1e5;vec4 nd,md;float kc,mc;int K=-1;
  for(int k=0;k<2;k++){if(uS[k]==0)continue;float t=ataru(o,d,k,md,mc);if(t>0.&&t<T){T=t;nd=md;kc=mc;K=k;}}
  if(K>=0)return yokan(o+d*T,d,nd,kc,K);
  // 皿（かたまり2つの まん中が、皿のまん中）
  o-=uO;vec3 p=o-d*o.z/d.z;float r=length(p.xy);const float A0=4.28,B0=6.,ZF=.58,ZT=-.18;
  float te=(ZF-o.z)/d.z;vec2 e=(o+d*te).xy;float re=length(e);
  if(re<B0+.07){
    vec3 n=vec3(0,0,1);float bl=0.;
    if(r>A0){float t=te;for(int i=0;i<9;i++){p=o+d*t;r=length(p.xy);float z=ZF*pow(clamp((r-A0)/(B0-A0),0.,1.),1.75);t+=.8*(z-p.z)/d.z;}p=o+d*t;r=length(p.xy);float s=clamp((r-A0)/(B0-A0),0.,1.);n=normalize(vec3(-p.xy/r*ZF*1.75*pow(s,.75)/(B0-A0),1.));}
    bool fuchi=r>B0;if(fuchi)n=normalize(vec3(p.xy/r*smoothstep(0.,.07,r-B0)*1.6,1.));
    vec4 w=nz(vec3(p.xy*1.5,2.));n=normalize(n+vec3(w.xy*.006,0));
    float far=length(p-o)-length(o);vec3 c=fuchi?vec3(.80,.822,.815):sen(p.xy,r,clamp(abs(far)*.24-.2,0.,1.4));
    vec3 E=hikari(p,n,true)*1.06;vec3 v=reflect(d,n);float nv=max(dot(n,-d),0.),F=.045+.9*pow(1.-nv,5.);
    return c*E/PI*(1.-F)+F*(vec3(.10,.105,.11)+tsuya(p,v,.02));
  }
  // 机
  float t=(ZT-o.z)/d.z;p=o+d*t;if(t<0.||p.y>27.5)return vec3(.05,.055,.05)*.8;r=length(p.xy);
  vec2 uv=vec2((p.x*.025+.36)/.72,(p.y*.025+.34)/1.04);float w=(fwidth(p.x)+fwidth(p.y))*.5*.025/.72*768.;vec3 c=pow(textureLod(uKi,uv,log2(max(w,1.))+clamp(abs(length(p-o)-length(o))*.28,0.,3.)).rgb,vec3(2.2));
  vec3 n=vec3(0,0,1),E=vec3(0);for(int i=0;i<4;i++){vec3 l=uLp[i]-p;float d2=dot(l,l);l/=sqrt(d2);float s=smoothstep(5.6,6.6,length(p.xy+l.xy/l.z*.6));E+=uLr[i]*4.*uLh[i].x*uLh[i].y*max(l.z,0.)*max(-dot(uLn[i],l),0.)/d2*s;}
  E+=PI*SORA*smoothstep(5.2,7.4,r);vec3 v=reflect(d,n);float F=.04+.9*pow(1.-max(-d.z,0.),5.);
  return c*E*.72/PI+F*.55*(vec3(.09)+tsuya(p,v,.13));
}
vec3 some(vec3 c){vec3 q=clamp((log2(max(c,1e-5))+11.)/17.5,0.,1.);return texture(uLut,q*(31./32.)+.5/32.).rgb;}
void main(){
  vec3 s=vec3(0);int N=uAA;
  for(int a=0;a<N;a++)for(int b=0;b<N;b++){vec2 q=gl_FragCoord.xy-.5+(vec2(a,b)+.5)/float(N);vec2 x=(2.*q-uR)/uR.y;s+=some(iro(uC,normalize(uM*vec3(x,uF))));}
  s/=float(N*N);float d=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);O=vec4(s+(d-.5)/255.,1);
}`;
function zatsu(){ // なめらかな ゆれの立体の絵（64×64×64）。傾きと高さ
  let s=12345;const rnd=()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296},G=new Float32Array(4096);for(let i=0;i<4096;i++)G[i]=rnd();
  const N=64,o=new Uint8Array(N*N*N*4),q=[],e=[];for(let i=0;i<4;i++){const t=(i+.5)/4;q[i]=t*t*t*(t*(t*6-15)+10);e[i]=30*t*t*(t*(t-2)+1)}
  const g=(x,y,z)=>G[(x&15)+(y&15)*16+(z&15)*256];let k=0;
  for(let z=0;z<N;z++)for(let y=0;y<N;y++)for(let x=0;x<N;x++){const X=x>>2,Y=y>>2,Z=z>>2,u=q[x&3],v=q[y&3],w=q[z&3],a=g(X,Y,Z),b=g(X+1,Y,Z),c=g(X,Y+1,Z),d=g(X+1,Y+1,Z),f=g(X,Y,Z+1),h=g(X+1,Y,Z+1),i=g(X,Y+1,Z+1),j=g(X+1,Y+1,Z+1),L=(p,q,t)=>p+(q-p)*t;
    const x0=L(a,b,u),x1=L(c,d,u),x2=L(f,h,u),x3=L(i,j,u),y0=L(x0,x1,v),y1=L(x2,x3,v),val=L(y0,y1,w);
    const gx=L(L(b-a,d-c,v),L(h-f,j-i,v),w)*e[x&3],gy=L(x1-x0,x3-x2,w)*e[y&3],gz=(y1-y0)*e[z&3],C=t=>Math.max(0,Math.min(255,Math.round((t/3+.5)*255)));o[k++]=C(gx);o[k++]=C(gy);o[k++]=C(gz);o[k++]=Math.round(val*255)}
  return o}
export async function hajime(cv,B){
  const g=cv.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance'});if(!g)return null;
  const im=u=>fetch(B+u).then(r=>{if(!r.ok)throw u;return r.blob()}).then(b=>createImageBitmap(b,{colorSpaceConversion:'none',premultiplyAlpha:'none'}));
  const [lu,se,ki]=await Promise.all([im('lut.png'),im('sen.png'),im('ki.webp')]);
  const sh=(t,s)=>{const x=g.createShader(t);g.shaderSource(x,s);g.compileShader(x);return x},pr=g.createProgram(),v=sh(g.VERTEX_SHADER,VS),f=sh(g.FRAGMENT_SHADER,FS);g.attachShader(pr,v);g.attachShader(pr,f);g.linkProgram(pr);
  if(!g.getProgramParameter(pr,g.LINK_STATUS))throw new Error(g.getShaderInfoLog(f)||g.getProgramInfoLog(pr)||'link');
  g.useProgram(pr);g.bindVertexArray(g.createVertexArray());const U={},u=n=>n in U?U[n]:(U[n]=g.getUniformLocation(pr,n));
  g.pixelStorei(g.UNPACK_ALIGNMENT,1);g.pixelStorei(g.UNPACK_COLORSPACE_CONVERSION_WEBGL,g.NONE);
  const par=(t,a,b,c)=>{g.texParameteri(t,g.TEXTURE_MIN_FILTER,a);g.texParameteri(t,g.TEXTURE_MAG_FILTER,g.LINEAR);for(const w of [g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T,g.TEXTURE_WRAP_R])if(t===g.TEXTURE_3D||w!==g.TEXTURE_WRAP_R)g.texParameteri(t,w,w===g.TEXTURE_WRAP_S?b:c)};
  g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_3D,g.createTexture());g.texImage3D(g.TEXTURE_3D,0,g.RGBA8,64,64,64,0,g.RGBA,g.UNSIGNED_BYTE,zatsu());g.generateMipmap(g.TEXTURE_3D);par(g.TEXTURE_3D,g.LINEAR_MIPMAP_LINEAR,g.REPEAT,g.REPEAT);
  const c=document.createElement('canvas');c.width=1024;c.height=32;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(lu,0,0);const d=x.getImageData(0,0,1024,32).data,l=new Uint8Array(32*32*32*4);
  for(let b=0;b<32;b++)for(let y=0;y<32;y++)for(let r=0;r<32;r++){const s=((31-y)*1024+b*32+r)*4,t=(b*1024+y*32+r)*4;l[t]=d[s];l[t+1]=d[s+1];l[t+2]=d[s+2];l[t+3]=255}
  g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_3D,g.createTexture());g.texImage3D(g.TEXTURE_3D,0,g.RGBA8,32,32,32,0,g.RGBA,g.UNSIGNED_BYTE,l);par(g.TEXTURE_3D,g.LINEAR,g.CLAMP_TO_EDGE,g.CLAMP_TO_EDGE);
  g.activeTexture(g.TEXTURE2);g.bindTexture(g.TEXTURE_2D,g.createTexture());g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,se);g.generateMipmap(g.TEXTURE_2D);par(g.TEXTURE_2D,g.LINEAR_MIPMAP_LINEAR,g.REPEAT,g.CLAMP_TO_EDGE);
  g.activeTexture(g.TEXTURE3);g.bindTexture(g.TEXTURE_2D,g.createTexture());g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,true);const kc=document.createElement('canvas');kc.width=ki.width;kc.height=ki.height;kc.getContext('2d').drawImage(ki,0,0);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,kc);g.generateMipmap(g.TEXTURE_2D);par(g.TEXTURE_2D,g.LINEAR_MIPMAP_LINEAR,g.CLAMP_TO_EDGE,g.CLAMP_TO_EDGE);
  g.uniform1i(u('uNz'),0);g.uniform1i(u('uLut'),1);g.uniform1i(u('uSen'),2);g.uniform1i(u('uKi'),3);
  LI.forEach((L,i)=>{g.uniform3fv(u(`uLp[${i}]`),L.p);g.uniform3fv(u(`uLu[${i}]`),L.u);g.uniform3fv(u(`uLv[${i}]`),L.v);g.uniform3fv(u(`uLn[${i}]`),L.n);g.uniform3fv(u(`uLr[${i}]`),L.r);g.uniform2fv(u(`uLh[${i}]`),L.h)});
  // 面ごとの明るさ（光・空・皿の照り返し。もう1つの かたまりの かげも）
  const SO=[.8,.88,1].map(x=>x*.16);
  const hits=(o,d,S,k)=>{let a=0,b=1e4;const q=k?S.H.map(r=>dot(r,sub(o,S.G))):o;if(k)d=S.H.map(r=>dot(r,d));const T=[...S.P,...(S.Q?[k?S.Q.map(x=>-x):S.Q]:[])];for(const[x,y,z,w]of T){const m=x*d[0]+y*d[1]+z*d[2],c=w-x*q[0]-y*q[1]-z*q[2];if(m>1e-6)b=Math.min(b,c/m);else if(m<-1e-6)a=Math.max(a,c/m);else if(c<0)return false}return b>a+1e-4};
  const E=(p,n,S,not)=>{const e=[0,0,0];for(const L of LI){const A=4*L.h[0]*L.h[1]/9;for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const q=[0,1,2].map(t=>L.p[t]+S.O[t]+L.u[t]*i*.667*L.h[0]+L.v[t]*j*.667*L.h[1]-p[t]),r=Math.hypot(...q),l=q.map(x=>x/r),c=Math.max(0,dot(n,l))*Math.max(0,-dot(L.n,l))/r/r*A;if(!c)continue;let s=1;for(let k=0;k<2;k++)if(S.S[k]&&k!==not&&hits(p,l,S,k))s=0;for(let t=0;t<3;t++)e[t]+=L.r[t]*c*s}}return e};
  const me=(S,k,n,c)=>{const e=E(c,n,S,k),sk=.5+.5*n[2],dn=1-sk;let bb=[0,0,0];for(let t=0;t<3;t++)e[t]+=Math.PI*SO[t]*sk;
    if(dn>.02){let s=[0,0,0],w=0;const az=Math.atan2(n[1],n[0]),h=Math.hypot(n[0],n[1]);for(const d of [.35,1.1,2.4])for(const a of [-.8,0,.8]){const q=[c[0]+Math.cos(az+a)*d*h,c[1]+Math.sin(az+a)*d*h,.001],v=E(q,[0,0,1],S,-1);for(let t=0;t<3;t++)s[t]+=v[t];w++}bb=s.map((x,t)=>(x/w+Math.PI*SO[t]*.6)*.81/Math.PI);for(let t=0;t<3;t++)e[t]+=bb[t]*Math.PI*dn*.92}return[e,bb]};
  const oku=(i,[e,b])=>{g.uniform3fv(u(`uE[${i}]`),e);g.uniform3fv(u(`uB[${i}]`),b)};
  return{g,E,kaku(S){ // S: {W,Ht,C,M,F,AA,P,K,Q,G,H,O,S,T,yaw,cen} 2つめの かたまり: もとの場所 = H×(いまの場所−G)
    g.viewport(0,0,S.W,S.Ht);g.uniform2f(u('uR'),S.W,S.Ht);g.uniform3fv(u('uC'),S.C);g.uniformMatrix3fv(u('uM'),false,S.M.flat());g.uniform1f(u('uF'),S.F);g.uniform1i(u('uAA'),S.AA);
    g.uniform1i(u('uN'),S.P.length);S.P.forEach((p,i)=>{g.uniform4fv(u(`uP[${i}]`),p);g.uniform1f(u(`uK[${i}]`),S.K[i])});g.uniform1i(u('uCut'),S.Q?1:0);g.uniform4fv(u('uQ'),S.Q||[0,0,1,9]);g.uniform3fv(u('uG'),S.G);g.uniform3fv(u('uO'),S.O);g.uniformMatrix3fv(u('uH'),false,[0,1,2].flatMap(i=>S.H.map(r=>r[i])));g.uniform2iv(u('uS'),S.S);g.uniformMatrix3fv(u('uT'),false,S.T.flat());g.uniform1f(u('uYaw'),S.yaw);
    const so=v=>[0,1,2].map(i=>S.H.reduce((t,r,j)=>t+r[i]*v[j],0)),oki=c=>so(c).map((x,t)=>x+S.G[t]),b=E([0,0,0],[0,0,1],{...S,S:[0,0]},-1);g.uniform3fv(u('uPl'),b.map((x,t)=>(x+Math.PI*SO[t])*.81/Math.PI));
    for(let k=0;k<2;k++){if(!S.S[k])continue;S.P.forEach((p,i)=>{const c=S.cen[k][i];oku(k*7+i,c?me(S,k,k?so(p.slice(0,3)):p.slice(0,3),k?oki(c):c):[[0,0,0],[0,0,0]])});if(S.Q){const m=S.Q.slice(0,3),n=k?so(m.map(x=>-x)):m,c=S.cen[k][6];oku(k*7+6,me(S,k,n,(k?oki(c):c).map((x,t)=>x+n[t]*.02)))}}
    g.drawArrays(g.TRIANGLES,0,3)}}}
