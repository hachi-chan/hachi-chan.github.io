// 見本のページから、もとになった記事（note）へ行く1行。読みこむだけで、外へは何も送らない。
// 記事が出る前のページでは、出る日時をすぎるまで表示しない。
(()=>{
const N='https://note.com/eight_note3208/n/';
const K={
 akeome:['nf8beeb7dceba','この絵ができるまで','2026-12-31T19:00'],
 daruma:['nbe536fcbba42','赤い玉から、このだるまになるまで','2027-01-01T12:00','footer'],
 katachi:['nbe536fcbba42','この方法で、だるまを作った話','2027-01-01T12:00'],
 tsumiki:['ne40b68edc293','おとなの方へ: 積み木のプリントの使い方','2026-12-29T07:00','#g .w'],
 nurie:['n718158fb5403','塗り絵のPDFと、作った話','2026-12-30T15:00'],
 hajime:['n9743974be2b9','はじめての3Dは、なぜ柴犬がいいか','2026-12-29T06:00'],
 heya:['nc1db117d51a5','写真4枚から、部屋を残した話','2026-12-29T00:00','footer'],
 hayasa:['n9a0edcca739d','「なんか変」なCMを、直した話','2026-12-30T18:00'],
 suido:['n33e0804a0bfe','水道は何度で凍るか、調べた話','2026-12-29T00:00'],
 hatsuyume:['nae5eb7ed2504','宝船の絵と、初夢の話','2027-01-02T20:00'],
 escalator:['n8df3e82caae0','2列で立つと早いのか、試した話','2027-01-03T13:00'],
 youkan:['n253b3fe25ecb','四角いようかんから、六角形が出るわけ','2027-01-03T19:00'],
 netsu:['nb187d50fa627','窓に断熱シートを貼る前に読む話','2027-01-05T14:00'],
 kumori:['nce72eaa4628c','寒中見舞いの画像と、作った話','2027-01-08T10:00'],
 hiatari:['n8c48f1ee2244','内見の日当たりを、こぶしで測る話','2027-01-08T14:00','footer.w'],
 shugo:['n47dbfd420bab','端の人の顔が、太って写るわけ','2027-01-09T14:00','.w'],
 neji:['n95c6e6b56789','大河の主人公が持ち帰った、ネジの話','2027-01-10T13:00'],
 ten:['n2fdffee6fd0e','点つなぎを作った話と、作る手順','2027-01-02T08:30'],
 mame:['n29607ce04ff8','豆まきの片づけを、楽にする話','2027-01-30T10:00','footer.w']
};
const n=location.pathname.replace(/index\.html$/,'').split('/').filter(Boolean).pop(),k=K[n];
if(!k||Date.now()<Date.parse(k[2]+':00+09:00'))return;
const go=()=>{const t=document.querySelector(k[3]||'main');if(!t||document.getElementById('kiji'))return;
const p=document.createElement('p'),a=document.createElement('a');p.id='kiji';
p.style.cssText='width:100%;flex:none;margin:12px 0 4px;font-size:13px;line-height:1.7;text-align:center;letter-spacing:0';
a.href=N+k[0];a.textContent=k[1]+'（note）';a.style.cssText='color:inherit;text-decoration:underline;text-underline-offset:4px;padding:6px 4px';
p.append(a);t.append(p)};
document.readyState==='complete'?go():addEventListener('load',()=>setTimeout(go,60));
})();
