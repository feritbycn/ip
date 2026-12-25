// Bölüm düzenlerini hedef zorluğa göre seçer. Kullanım: node araclar/zorluk-uret.cjs 6,8,11 > çıktı.json   ya da   ... 1-300
// Desen, mekanik ya da motor değişirse etkilenen bölümler için yeniden çalıştırılıp zorluk.js güncellenmelidir.
const q=require('../tests/ortak.cjs').saf();const N=process.argv[2].split(',').flatMap(s=>{const[a,b=a]=s.split('-').map(Number);return Array.from({length:b-a+1},(_,i)=>a+i)});const S=[];
for(const n of N)S.push([n,...JSON.parse(q(`(()=>{const h=hedefOran(${n}),yuva=BASAMAK[basamakNo(${n})].yuva;let en=[9,0,0];for(let t=0;t<120;t++){const L=bolumKur(${n},t);if(!dogrula(L,L.rack,yuva))continue;let o=gecmeOrani(L,10);if(Math.abs(o-h)>en[0]+.12)continue;o=(o*10+gecmeOrani(L,26,10)*26)/36;const f=Math.abs(o-h)+(L.rack.length>62?.2:0);if(f<en[0])en=[f,t,o];if(f<(t<40?.045:.08))break}return JSON.stringify([en[1],Math.round(en[2]*100)])})()`))]);
console.log(JSON.stringify(S));
