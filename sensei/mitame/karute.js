/* 見た目の部品：術後の記録を、美容クリニックの「症例写真」の形にする（X・TikTok に出す絵）。flow.js の後に読むだけで、resultCard() と入れ替わる。中身（名前・記録・口コミ・こわした物）は、ゲームの物をそのまま使う */
(()=>{"use strict";
const MI='MITM,"Noto Serif CJK JP","Hiragino Mincho ProN",serif',GO='ZK,"Hiragino Sans","Noto Sans JP",sans-serif',YMF='YM,"Hiragino Maru Gothic ProN",sans-serif',CG='MITC,"Times New Roman",serif',KU="#4b3b38",US="#9c8580",BA="#b4867a",PK="#fbf0ef";
const base=(document.currentScript&&document.currentScript.src||"").replace(/[^/]*$/,"")||"mitame/";
const fs=[["MITM","min.woff2",{weight:"700"}],["MITC","cg.woff2",{style:"italic"}]].map(([n,f,o])=>{const q=new FontFace(n,`url(${base}${f})`,o);return q.load().then(q=>document.fonts.add(q)).catch(()=>0)});
(window.MITAME=window.MITAME||{}).jiYomi=Promise.all(fs);
function karute(){const W=1080,H=1350,c=document.createElement("canvas");c.width=W;c.height=H;const x=c.getContext("2d"),s=K.sp,J=K.J,st=K.st;
 const tx=(t,X,Y,f,cl=KU,al="left",ls=0)=>{x.font=f;x.fillStyle=cl;x.textAlign=al;x.textBaseline="alphabetic";if("letterSpacing"in x)x.letterSpacing=ls+"px";x.fillText(t,X,Y);const w=x.measureText(t).width;if("letterSpacing"in x)x.letterSpacing="0px";return w};
 const kin=(X0,X1)=>{const g=x.createLinearGradient(X0,0,X1,0);[[0,"#a8725f"],[.28,"#d9a994"],[.46,"#c08a78"],[.70,"#e6c0ae"],[1,"#a9735f"]].forEach(q=>g.addColorStop(...q));return g};
 x.fillStyle="#fff";x.fillRect(0,0,W,H);
 // ---- あたま
 x.save();x.strokeStyle=BA;x.lineWidth=2.4;for(const k of[0,1]){x.beginPath();x.ellipse(66+k*21,57,19,26,0,0,7);x.stroke()}x.restore();
 tx(CLINIC,124,70,`700 37px ${MI}`,KU,"left",3);
 x.fillStyle=BA;x.fillRect(W-238,30,194,52);tx("症例写真",W-141,67,`700 30px ${MI}`,"#fff","center",5);tx("Case No."+String(1000+(s.seed%8999)).slice(-4),W-262,67,`italic 33px ${CG}`,BA,"right");
 // ---- 写真 2 枚：すきま無く、横にならべる
 const Y0=112,PH=J.n2?628:668,HW=W/2,foto=(cv,X,k,oy)=>{x.save();x.beginPath();x.rect(X,Y0,HW,PH);x.clip();if(cv){const q=Math.max(HW/cv.width,PH/cv.height)*k,w=cv.width*q,h=cv.height*q;x.drawImage(cv,X+(HW-w)/2,Y0+(PH-h)*oy,w,h)}x.restore()};
 foto(G.shots.a,0,1.02,.4);foto(G.shots.b,HW,1.02,.4);
 x.fillStyle="#fff";x.fillRect(HW-3,Y0,6,PH);
 {const g=x.createLinearGradient(0,Y0,0,Y0+130);g.addColorStop(0,"rgba(60,40,38,.42)");g.addColorStop(1,"rgba(60,40,38,0)");x.fillStyle=g;x.fillRect(0,Y0,W,130);const g2=x.createLinearGradient(0,Y0+PH-118,0,Y0+PH);g2.addColorStop(0,"rgba(50,34,32,0)");g2.addColorStop(1,"rgba(50,34,32,.62)");x.fillStyle=g2;x.fillRect(0,Y0+PH-118,W,118)}
 tx("Before",26,Y0+72,`italic 78px ${CG}`,"#fff");tx("After",HW+28,Y0+72,`italic 78px ${CG}`,"#fff");
 tx(`${s.name}（${s.age}）`,26,Y0+PH-22,`700 27px ${GO}`,"#fff");if(s.day){const d=`${s.day}の患者さん`;x.font=`700 22px ${GO}`;const w=x.measureText(d).width;x.fillStyle="#cf2431";x.fillRect(26,Y0+PH-92,w+24,36);tx(d,38,Y0+PH-66,`700 22px ${GO}`,"#fff")}tx("※効果には、個人差があります",W-20,Y0+PH-22,`700 20px ${MI}`,"rgba(255,255,255,.94)","right",1);
 // まん中の矢じるし
 x.save();x.translate(HW,Y0+PH*.47);x.shadowColor="rgba(80,40,30,.35)";x.shadowBlur=16;x.fillStyle="#fff";x.beginPath();x.arc(0,0,47,0,7);x.fill();x.shadowColor="transparent";x.fillStyle=kin(-22,26);x.beginPath();x.moveTo(-13,-23);x.lineTo(25,0);x.lineTo(-13,23);x.closePath();x.fill();x.restore();
 // ---- できあがった顔の名前
 const nz=(t,mx)=>{x.font=`700 100px ${MI}`;return Math.min(mx,Math.floor(100*(W-110)/x.measureText(t).width))},kaku=(t,f,by)=>{x.font=`700 ${f}px ${MI}`;const w=x.measureText(t).width;x.fillStyle=kin(W/2-w/2,W/2+w/2);x.textAlign="center";x.textBaseline="alphabetic";x.fillText(t,W/2,by)};
 const n1=J.n2?J.n2[0]:"",n=J.n2?J.n2[1]:nm(J.n),f=nz(n,J.n2?98:112),f1=n1?nz(n1,54):0,up=n1?f1*1.12:0;tx("仕上がり",W/2,Y0+PH+38,`700 23px ${MI}`,BA,"center",9);if(n1)kaku(n1,f1,Y0+PH+52+f1*.88);kaku(n,f,Y0+PH+(n1?50:56)+up+f*.86);
 // ---- 表
 let y=Y0+PH+56+up+Math.max(f,84)*1.02+(n1?16:26);const sen=Y=>{x.fillStyle="#e6d3cd";x.fillRect(44,Y,W-88,1.6)},gyo=(a,b,o={})=>{sen(y);x.fillStyle=PK;x.fillRect(44,y+1.6,140,50);tx(a,114,y+35,`700 22px ${GO}`,US,"center",2);x.font=`700 ${o.f||26}px ${GO}`;let t=b;while(x.measureText(t).width>W-88-164&&t.length>4)t=t.slice(0,-2)+"…";tx(t,206,y+36,`700 ${o.f||26}px ${GO}`,KU);y+=51.6};
 const us=Object.keys(K.uses||{}).filter(k=>TOOLS[k]).sort((a,b)=>K.uses[b]-K.uses[a]).map(k=>TOOLS[k].n);gyo("施　術",us.length?us.slice(0,5).join("・")+(us.length>5?`　ほか${us.length-5}つ`:""):"なにも、していません");
 {const R=K.rec.filter(r=>r.k!=="bill").slice(0,3);sen(y);x.fillStyle=PK;x.fillRect(44,y+1.6,140,50);tx("計　測",114,y+35,`700 22px ${GO}`,US,"center",2);let X=206;for(const r of R){x.font=`700 20px ${GO}`;let nd=x.measureText(REC[r.k][0]+" ").width;x.font=`700 29px ${GO}`;nd+=x.measureText(fmt(r)).width+(r.nw?74:0);if(X+nd>W-40)continue;X+=tx(REC[r.k][0]+" ",X,y+35,`700 20px ${GO}`,US);X+=tx(fmt(r),X,y+37,`700 29px ${GO}`,KU)+8;if(r.nw){x.fillStyle="#cf2431";x.fillRect(X,y+13,66,27);tx("新記録",X+33,y+33,`700 18px ${GO}`,"#fff","center");X+=74}X+=16}y+=51.6}
 gyo("料　金",`¥${Math.round(K.bill).toLocaleString("en-US")}（税込）　保険は、使えません`);
 // ---- 口コミ
 sen(y);const V=K.rv;y+=40;tx("口コミ",50,y,`700 22px ${GO}`,US,"left",2);tx("★★★★★".slice(0,V.st),138,y+2,`30px ${GO}`,"#e8a33a");tx("★★★★★".slice(V.st),138+30*V.st,y+2,`30px ${GO}`,"#e9dcd6");
 const nf=["鼻が折れる",...(K.br&&K.br.lip?["くちびるが、やぶれる"]:[]),...(K.br&&K.br.skin?["こげる"]:[]),...(st&&st.jd?["あごが、はずれる"]:[]),...(()=>{const r=RN(s.seed+31),L=["犬に、ほえられる","母に、敬語で話される","顔認証が、通らない","証明写真が、毎回別人","鏡に、会釈する","子どもが、泣く","改札で、止められる","だれかに似ていると、言われる","くしゃみで、片目が開く","笑うと、耳が動く","同窓会で、名札を二度見される","自分の名前を、2回聞き返される"];L.sort(()=>r()-.5);return L})()].slice(0,4);
 x.font=`700 26px ${GO}`;x.fillStyle=KU;x.textAlign="left";const lh=36,mx=Math.max(1,Math.min(3,Math.floor((H-94-y-6)/lh)));{let l="";const o=[],w=W-100,t=V.t.join("");for(const ch of t){if(x.measureText(l+ch).width>w&&!"、。」）".includes(ch)){o.push(l);l=ch}else l+=ch}if(l)o.push(l);if(o.length>mx){o.length=mx;o[mx-1]=o[mx-1].slice(0,-1)+"…"}o.forEach((q,i)=>x.fillText(q,50,y+40+i*lh))}
 // ---- 小さい字
 x.fillStyle=PK;x.fillRect(0,H-86,W,86);tx("リスク・副作用："+nf.join("、")+"。",44,H-55,`700 19px ${GO}`,US);tx("※登場する人は、全員架空です。医療の説明ではありません",44,H-21,`700 16px ${MI}`,"#b39f99");tx(TITLE,W-44,H-17,`32px ${YMF}`,"#cf2431","right");
 // ---- 事故のはんこ
 if(st&&(K.br.nose||st.br>1)){const t=st.br>=4?"大事故":K.br.nose&&st.bent?"骨折":"事故あり";x.save();x.translate(W-128,Y0+PH-128);x.rotate(-.24);x.globalAlpha=.90;x.strokeStyle=x.fillStyle="#cf2431";x.lineWidth=8;const w=t.length*(t.length>3?47:60)+44;x.strokeRect(-w/2,-48,w,96);x.lineWidth=2.5;x.strokeRect(-w/2+9,-39,w-18,78);x.font=`700 ${t.length>3?46:60}px ${MI}`;x.textAlign="center";x.textBaseline="middle";x.fillText(t,0,3);x.globalCompositeOperation="destination-out";x.restore()}
 return c}
window.MITAME.karute=karute;try{resultCard=karute}catch(e){}
})();
