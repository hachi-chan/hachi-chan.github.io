/* 見た目の部品：題の画面。肉でできた題字を出し、読みこみの間もさわって遊べる。game.js の後に読む（dai.js が先）。題の文を患者の頭に書くのはやめて、題字の下に、鼻の曲がった患者さんを置く */
(()=>{"use strict";
const T_=document.getElementById("title"),B=document.createElement("div");B.id="daiB";T_.prepend(B);T_.classList.add("yomi");
const oto=k=>{try{A.init();if(k==="boki"){A.crack(.9);if(typeof buzz==="function")buzz(30)}else if(k==="poyon")A.boing();else if(k==="me")A.squish(.35);else if(k==="hana"){A.squish(.6);A.honk&&A.honk()}else A.squish(.5)}catch(e){}};
const D=MITAME.dai(B,{base:"mitame/",sawaru:oto});window.MITAME.daiE=D;
const t0=title;title=async function(){await t0();S.inkClear();const w=S.w/S.h>.75;cam(w?{t:[0,8,50],r:112,oy:.10,pit:.04}:{t:[0,6,50],r:137,oy:-.128,pit:.05},9);G.cam=JSON.parse(JSON.stringify(G.cT));requestAnimationFrame(()=>requestAnimationFrame(()=>T_.classList.remove("yomi")))};
})();
