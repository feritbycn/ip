// Bölüm düzenlerini hedef zorluğa göre seçer. Kullanım: node araclar/zorluk-uret.cjs BAŞ SON > çıktı.json
// Desen, mekanik ya da motor değişirse yeniden çalıştırılıp zorluk.js güncellenmelidir.
const q=require('../tests/ortak.cjs').saf(),[a,b]=process.argv.slice(2).map(Number);const S=[];
for(let n=a;n<=b;n++)S.push(q(`(()=>{const h=hedefOran(${n}),yuva=BASAMAK[basamakNo(${n})].yuva;let en=[9,0,0];for(let t=0;t<(${n}<=15?120:48);t++){const L=bolumKur(${n},t);if(!dogrula(L,L.rack,yuva))continue;let o=gecmeOrani(L,12);if(Math.abs(o-h)>en[0]+.12)continue;o=(o*12+gecmeOrani(L,28,12)*28)/40;const f=Math.abs(o-h)+(L.rack.length>62?.2:0)+(L.rack.filter(x=>x.n<12).length>4?.04:0);if(f<en[0])en=[f,t,o];if(f<.045)break}return JSON.stringify([en[1],Math.round(en[2]*100)])})()`));
console.log('['+S.join(',')+']');
