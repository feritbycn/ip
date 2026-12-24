'use strict';
/* ================= Desen çizim dili =================
   Desenler hazır resim değildir: elips, çokgen ve çizgilerle tarif edilir, sonra ilmek ızgarasına aktarılır.
   Koordinatlar: x -1.1..1.1, y -1..1 (y aşağı). Tüm karakterler bu oyuna özgüdür. */
const MUREKKEP='#262247',KREM='#fff3df',PEMBE='#ff7d9c';
class Cizim{constructor(k){this.k=k;this.s=[];this.sx=1}
 pick(...a){return a[this.k%a.length]}
 e(c,x,y,rx,ry=rx,rot=0){this.s.push({t:0,c,x:x*this.sx,y,rx,ry,cs:Math.cos(rot*this.sx),sn:Math.sin(rot*this.sx)});return this}
 p(c,...q){const v=[];for(let i=0;i<q.length;i+=2)v.push([q[i]*this.sx,q[i+1]]);this.s.push({t:1,c,v});return this}
 l(c,x1,y1,x2,y2,w){this.s.push({t:2,c,a:[x1*this.sx,y1],b:[x2*this.sx,y2],w});return this}
 r(c,x,y,w,h){return this.p(c,x-w,y-h,x+w,y-h,x+w,y+h,x-w,y+h)}
 rr(c,x,y,w,h,q){this.r(c,x,y,w-q,h);this.r(c,x,y,w,h-q);for(const a of[-1,1])for(const b of[-1,1])this.e(c,x+a*(w-q),y+b*(h-q),q);return this}
 star(c,x,y,r,n=5,k=.46,rot=0){const q=[];for(let i=0;i<n*2;i++){const a=rot-Math.PI/2+i*Math.PI/n,d=i%2?r*k:r;q.push(x+Math.cos(a)*d,y+Math.sin(a)*d)}return this.p(c,...q)}
 m(f){f(this);this.sx=-1;f(this);this.sx=1;return this}
 goz(x,y,r){return this.m(d=>d.e(MUREKKEP,x,y,r,r*1.15).e(KREM,x-.3*r,y-.4*r,r*.4))}
 gozB(x,y,r){return this.m(d=>d.e(KREM,x,y,r,r*1.1).e(MUREKKEP,x-r*.15,y+r*.1,r*.58,r*.68).e(KREM,x-r*.3,y-r*.2,r*.22))}
 gulus(x,y,w,c=MUREKKEP){for(let i=-4;i<4;i++){const f=a=>[x+a/4*w,y-(a/4)**2*w*.55+w*.3],p=f(i),q=f(i+1);this.l(c,p[0],p[1],q[0],q[1],.024)}return this}
 yanak(x,y,r=.1){return this.m(d=>d.e(PEMBE,x,y,r,r*.68))}}
function hangi(s,x,y){if(s.t===0){const dx=x-s.x,dy=y-s.y,a=(dx*s.cs+dy*s.sn)/s.rx,b=(-dx*s.sn+dy*s.cs)/s.ry;return a*a+b*b<1}
 if(s.t===1){let q=false;const v=s.v;for(let i=0,j=v.length-1;i<v.length;j=i++){const[xi,yi]=v[i],[xj,yj]=v[j];if(yi>y!==yj>y&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)q=!q}return q}
 const dx=s.b[0]-s.a[0],dy=s.b[1]-s.a[1],k=Math.max(0,Math.min(1,((x-s.a[0])*dx+(y-s.a[1])*dy)/(dx*dx+dy*dy||1)));return(x-s.a[0]-k*dx)**2+(y-s.a[1]-k*dy)**2<s.w*s.w}

const KATEGORI={hayvan:'Sevimli Hayvanlar',kahraman:'Süper Kahramanlar',cizgi:'Çizgi Karakterler',robot:'Robotlar',dino:'Dinozorlar',araba:'Arabalar',ucak:'Uçaklar',uzay:'Uzay',prenses:'Prensesler',ejder:'Ejderhalar',korsan:'Korsanlar',yiyecek:'Meyveler ve Yiyecekler',doga:'Doğa Manzaraları',fantastik:'Fantastik Yaratıklar'};
/* [kimlik, ad, kategori, kolay mı, çizim] */
const DESENLER=[
['kopek','Pofuduk Köpek','hayvan',1,d=>{const a=d.pick('#d98a45','#8a94b8','#f2c14e'),b=d.pick('#8a4a26','#4f587f','#b87a22');
 d.e(a,0,.72,.5,.42).m(q=>q.e(b,.62,-.02,.2,.46,-.25)).e(a,0,-.02,.62,.58).e(KREM,0,.24,.33,.27).e(KREM,.27,-.14,.19,.23).goz(.25,-.1,.085).e(MUREKKEP,0,.13,.12,.085).gulus(0,.27,.15).e(PEMBE,0,.44,.08,.1).p(d.pick('#e5484d','#3fae5a','#2f8fd8'),-.42,.56,.42,.56,.36,.7,-.36,.7).e('#ffd84f',0,.7,.1)}],
['panda','Bambu Panda','hayvan',1,d=>{const k='#3a3d5c',g=d.pick('#4fbf62','#ff8fa9','#59b8ec');
 d.e(k,0,.8,.52,.4).e(KREM,0,.85,.32,.34).m(q=>q.e(k,.48,-.52,.2)).e(KREM,0,-.05,.66,.58).m(q=>q.e(k,.27,-.05,.17,.21,.5)).m(q=>q.e(KREM,.25,-.08,.075).e(MUREKKEP,.24,-.07,.045)).e(k,0,.15,.08,.055).gulus(0,.23,.13).yanak(.44,.2).l(g,.5,.95,.72,.1,.055).p(g,.7,.2,.95,-.05,.98,.1).p(g,.68,.3,.42,.12,.45,.3)}],
['tilki','Kızıl Tilki','hayvan',0,d=>{const a=d.pick('#f0702c','#7f8fc4','#ef9fb8'),b=d.pick('#7a3420','#3f4877','#a34d72');
 d.e(a,.62,.6,.26,.42,.5).e(KREM,.78,.3,.14,.17,.5).e(a,0,.78,.4,.4).e(KREM,0,.82,.2,.32).m(q=>q.p(a,.12,-.42,.62,-.92,.68,-.1).p(b,.32,-.44,.56,-.74,.58,-.3)).p(a,-.7,-.12,-.3,-.5,.3,-.5,.7,-.12,.0,.52).e(a,0,-.14,.62,.4).p(KREM,-.68,-.02,-.2,.05,0,.32,.2,.05,.68,-.02,.12,.48,-.12,.48).goz(.27,-.08,.08).e(MUREKKEP,0,.4,.1,.075)}],
['baykus','Bilge Baykuş','hayvan',0,d=>{const a=d.pick('#8b5e3c','#5d6fb3','#b06ac2'),b=d.pick('#d9a066','#a9b8ee','#e6b5ee');
 d.m(q=>q.p(a,.14,-.55,.58,-.92,.6,-.3)).e(a,0,.08,.66,.78).e(b,0,.42,.42,.42);for(let y=0;y<3;y++)for(let x=-1;x<=1;x++)d.e(a,x*.2+(y%2)*.1-.05,.3+y*.17,.045,.06);
 d.m(q=>q.e(a,.62,.2,.16,.46,-.2)).m(q=>q.e(b,.27,-.26,.31)).gozB(.26,-.26,.22).p('#ffb02e',-.1,-.14,.1,-.14,0,.1).m(q=>q.e('#ffb02e',.2,.86,.13,.06))}],
['tavsan','Ponpon Tavşan','hayvan',1,d=>{const a=d.pick('#fff3df','#c9b6ef','#f7c9a0');
 d.m(q=>q.e(a,.26,-.62,.15,.4,.18).e(PEMBE,.26,-.6,.07,.28,.18)).e(a,0,.8,.44,.38).e(a,0,.08,.56,.5).goz(.23,.02,.085).e(PEMBE,0,.18,.075,.05).gulus(0,.25,.12).yanak(.38,.2).p('#ff9a3d',.34,.58,.62,.5,.5,.98).p('#4fbf62',.4,.56,.42,.36,.5,.5,.6,.34,.6,.54)}],
['simsek','Kaptan Şimşek','kahraman',0,d=>{const a=d.pick('#e23c4c','#3b62d6','#24a37a'),b=d.pick('#2d4db0','#f0a21c','#7a3fc0'),t='#f4bd92';
 d.p(b,-.34,.2,.34,.2,.95,1,-.95,1).p(a,-.42,.3,.42,.3,.5,1,-.5,1).e(t,0,-.2,.46,.5).p('#5a3020',-.5,-.3,-.44,-.68,-.1,-.88,.32,-.82,.52,-.5,.48,-.24,.3,-.48,-.2,-.42).p(a,-.5,-.32,.5,-.32,.46,-.02,.14,-.02,0,-.12,-.14,-.02,-.46,-.02).m(q=>q.e(KREM,.22,-.18,.12,.09).e(MUREKKEP,.2,-.18,.05,.07)).gulus(0,.08,.15).p('#ffd433',.06,.38,-.2,.7,-.02,.7,-.1,.96,.2,.62,.02,.62,.14,.38)}],
['yildizkiz','Yıldız Kız','kahraman',0,d=>{const h=d.pick('#7c3f9e','#d9552b','#2a6f9e'),a=d.pick('#ff5f96','#26b3a6','#8c5be8'),t='#eab088';
 d.e(h,0,-.12,.68,.68).p(h,-.66,-.1,.66,-.1,.78,.6,-.78,.6).p(a,-.4,.34,.4,.34,.62,1,-.62,1).m(q=>q.p('#ffd433',.36,.34,.58,.34,.8,1,.58,1)).e(t,0,-.04,.45,.46).p(h,-.48,-.1,-.4,-.5,.4,-.5,.48,-.1,.2,-.32,-.05,-.18).p(a,-.46,-.12,.46,-.12,.4,.1,0,.03,-.4,.1).m(q=>q.e(KREM,.2,-.03,.1,.08).e(MUREKKEP,.19,-.03,.045,.065)).gulus(0,.17,.11).star('#ffd433',0,-.56,.18).star(KREM,0,.68,.2)}],
['robokalkan','Demir Kalkan','kahraman',0,d=>{const a=d.pick('#3c7fd9','#d94848','#3a9e58'),b='#c4cfe2',c='#8290b4';
 d.p(c,-.6,.35,.6,.35,.7,1,-.7,1).p(a,-.38,.4,.38,.4,.3,1,-.3,1).rr(b,0,-.2,.5,.56,.2).p(a,-.1,-.78,.1,-.78,.08,-.3,-.08,-.3).p(c,-.4,-.32,.4,-.32,.4,-.06,-.4,-.06).p('#6ff0ff',-.34,-.27,-.06,-.22,-.06,-.12,-.34,-.12).p('#6ff0ff',.34,-.27,.06,-.22,.06,-.12,.34,-.12).r(c,0,.16,.2,.03).m(q=>q.e(a,.54,-.2,.1,.2)).star('#ffd433',0,.68,.2,6,.55)}],
['puskul','Püskül Canavar','cizgi',1,d=>{const a=d.pick('#35b8d4','#9a62e0','#7ccc4a'),b=d.pick('#1e7f9e','#6a37b0','#46932a');
 d.star(a,0,.12,.86,16,.84).m(q=>q.l(b,.3,-.6,.42,-.88,.05).e('#ffd433',.44,-.88,.1)).e(KREM,0,-.1,.32,.34).e(MUREKKEP,.0,-.06,.17,.2).e(KREM,-.07,-.15,.07).p(MUREKKEP,-.4,.34,.4,.34,.2,.6,-.2,.6).p(KREM,-.3,.34,-.12,.34,-.2,.46).p(KREM,.3,.34,.12,.34,.2,.46).m(q=>q.e(b,.34,.92,.2,.1)).yanak(.55,.2)}],
['bulut','Pamuk Bulutçuk','cizgi',1,d=>{const a=d.pick('#ffffff','#ffd6e6','#cfe6ff'),b=d.pick('#b9d6f2','#ff9dbd','#7fb0ef');
 d.e(b,-.48,.2,.36,.3).e(b,.5,.2,.36,.3).e(b,0,.22,.5,.34).e(a,-.46,.1,.36,.32).e(a,.48,.08,.36,.34).e(a,-.12,-.22,.44,.42).e(a,.24,-.14,.36,.36).e(a,0,.12,.52,.32).goz(.22,-.02,.09).gulus(0,.12,.15).yanak(.42,.13).l('#59b8ec',-.4,.62,-.46,.8,.05).l('#59b8ec',0,.66,-.06,.86,.05).l('#59b8ec',.4,.62,.34,.8,.05)}],
['alev','Kıvılcım','cizgi',0,d=>{const a=d.pick('#f2572c','#3f7be8','#a94fe0'),b=d.pick('#ff9f2e','#5fc3f5','#e07fef'),c=d.pick('#ffe066','#d5f6ff','#ffe0fb');
 d.p(a,-.58,.3,-.62,-.1,-.36,-.44,-.32,-.12,-.12,-.5,.02,-.96,.24,-.55,.36,-.2,.5,-.46,.62,0,.6,.34).e(a,0,.36,.6,.52).p(b,-.36,.2,-.2,-.16,.02,-.5,.22,-.1,.38,.2).e(b,0,.42,.44,.4).e(c,0,.56,.28,.26).goz(.2,.3,.09).gulus(0,.46,.13).m(q=>q.l(a,.56,.36,.84,.16,.07)).m(q=>q.e(MUREKKEP,.24,.92,.15,.07))}],
['bipbop','Bip-Bop Robot','robot',1,d=>{const a=d.pick('#5fc4d8','#f0a63c','#b58ae8'),b='#5b678f';
 d.l(b,0,-.62,0,-.84,.035).e('#ff5a5a',0,-.88,.09).rr(a,0,-.28,.52,.38,.14).m(q=>q.e(b,.58,-.28,.1,.17)).rr('#22305c',0,-.28,.4,.24,.1).m(q=>q.e('#8dffb0',.18,-.32,.085,.1)).gulus(0,-.2,.12,'#8dffb0').rr(a,0,.45,.42,.32,.1).rr(KREM,0,.42,.26,.15,.05).e('#ff5a5a',-.13,.42,.055).e('#ffd433',0,.42,.055).e('#4fbf62',.13,.42,.055).m(q=>q.l(b,.44,.3,.7,.52,.06).e(a,.74,.58,.12).l(b,.2,.76,.2,.86,.07).rr(b,.24,.92,.18,.07,.04))}],
['teneke','Teneke Usta','robot',0,d=>{const a='#b7c2d8',b='#77839f',c=d.pick('#e5673a','#3a8ee5','#45b36b');
 d.p(a,-.34,-.5,.34,-.5,.42,.04,-.42,.04).p(c,-.36,-.52,0,-.92,.36,-.52).gozB(.17,-.24,.13).r(b,0,-.04,.18,.035).p(a,-.5,.1,.5,.1,.4,.72,-.4,.72).e(KREM,0,.38,.21).l(c,0,.38,.1,.27,.03).e(b,0,.38,.04).m(q=>q.e(c,.54,.18,.13).l(b,.58,.22,.78,.46,.055).e(b,.82,.52,.11).e(q.k?a:a,.86,.48,.05).l(b,.2,.72,.2,.88,.06).r(c,.24,.93,.17,.06))}],
['rex','Minik Rex','dino',0,d=>{const a=d.pick('#58b84c','#ef7f45','#4c9ee0'),b=d.pick('#2f7f34','#ab4322','#2a62a8'),c=d.pick('#d8f0a0','#ffdf9e','#cfeaff');
 d.p(a,.1,.3,.95,.72,.98,.88,.2,.9).e(a,.08,.5,.44,.46).e(c,-.08,.56,.27,.38).rr(a,-.2,-.38,.58,.4,.22).e(a,-.5,-.2,.32,.24).e(b,.08,-.76,.09).e(b,.3,-.6,.1).e(b,.42,-.34,.1).e(b,.48,-.04,.1).e(b,.6,.26,.1).e(KREM,-.12,-.46,.15,.17).e(MUREKKEP,-.15,-.44,.085,.11).e(MUREKKEP,-.7,-.3,.04).p(MUREKKEP,-.78,-.12,-.2,-.12,-.3,.03,-.66,.03).p(KREM,-.7,-.12,-.58,-.12,-.64,-.03).p(KREM,-.5,-.12,-.38,-.12,-.44,-.03).l(a,-.26,.3,-.5,.36,.06).e(a,-.18,.92,.2,.1).e(a,.26,.92,.2,.1)}],
['trike','Üç Boynuz','dino',0,d=>{const a=d.pick('#4fb0a5','#c07ae0','#e89a3c'),b=d.pick('#f07f4f','#ffd166','#7a4fc0'),c=d.pick('#277a72','#7f3fa6','#a85f14');
 d.star(b,0,-.12,.86,11,.88).e(c,0,-.1,.66,.62).e(a,0,.12,.52,.5).e(a,0,.42,.3,.32).m(q=>q.p(KREM,.16,-.2,.4,-.74,.42,-.14)).p(KREM,-.1,.26,.1,.26,0,-.04).goz(.27,.06,.09).m(q=>q.e(c,.1,.42,.035)).gulus(0,.52,.15).yanak(.38,.28,.08)}],
['uzunboyun','Uzun Boyun','dino',1,d=>{const a=d.pick('#6f9be8','#62bf6c','#f08fae'),b=d.pick('#3e63b0','#33843f','#b9527a');
 d.p(a,.3,.3,.98,.62,1,.76,.3,.72).l(a,-.38,-.58,-.3,.3,.19).e(a,.12,.45,.52,.36).e(a,-.5,-.66,.32,.22).e(b,.02,.2,.09).e(b,.22,.14,.09).e(b,.42,.24,.09).e(b,-.22,-.1,.07).e(b,-.26,-.34,.07).e(MUREKKEP,-.5,-.7,.07,.085).e(KREM,-.525,-.73,.026).l(MUREKKEP,-.74,-.56,-.58,-.53,.02).e(PEMBE,-.38,-.58,.07,.05).r(a,-.2,.8,.11,.16).r(a,.12,.8,.11,.16).r(a,.42,.8,.11,.16).l('#3f9e4b',-.98,-.3,-.72,-.52,.04).e('#3f9e4b',-.92,-.42,.12,.07,.6)}],
['yaris','Rüzgâr Yarışçı','araba',0,d=>{const a=d.pick('#e93b3b','#2f8ae0','#ffb71c'),b=d.pick('#a51f2c','#1c559c','#c97a08');
 d.p(b,.66,-.12,.98,-.32,1.02,-.2,.86,.1).p(a,-1,.28,-.92,.06,-.44,-.06,-.2,-.38,.34,-.4,.62,-.08,.94,.02,1,.36,-.98,.4).p('#bdeaff',-.32,-.06,-.14,-.3,.06,-.31,.06,-.06).p('#bdeaff',.13,-.06,.13,-.31,.3,-.31,.48,-.06).p(KREM,-.96,.14,.98,.14,1,.24,-.98,.24).e(KREM,.1,.14,.17).l(MUREKKEP,.06,.08,.12,.04,.025).l(MUREKKEP,.12,.04,.12,.24,.025).e('#ffe066',-.9,.12,.07,.05).m(q=>q.e(MUREKKEP,.56,.42,.23).e('#c4cfe2',.56,.42,.12).e(MUREKKEP,.56,.42,.045))}],
['minibus','Gezgin Minibüs','araba',1,d=>{const a=d.pick('#35b3a6','#ff8a4c','#7a8ff0');
 d.rr(KREM,0,-.26,.82,.42,.2).rr(a,0,.16,.86,.32,.12).p(a,-.84,.0,-.3,-.02,-.0,.3,-.84,.3).r('#8fdcff',-.55,-.3,.2,.17).r('#8fdcff',-.08,-.3,.2,.17).r('#8fdcff',.4,-.3,.2,.17).rr('#b0713a',.05,-.76,.42,.09,.04).rr('#e5484d',-.12,-.9,.16,.08,.03).e('#ffe066',-.8,.16,.07).m(q=>q.e(MUREKKEP,.5,.48,.22).e(KREM,.5,.48,.11))}],
['kamyon','Dev Kamyon','araba',0,d=>{const a=d.pick('#ffc02e','#59b84f','#ef6a5a'),b=d.pick('#d98a12','#2f8030','#b03a3a');
 d.p(b,-.28,-.5,.98,-.62,.86,.12,-.14,.16).p(a,-.18,-.4,.86,-.5,.76,.04,-.08,.06).e('#a86c3c',.3,-.6,.42,.2).e('#c98d57',.12,-.66,.2,.13).rr(a,-.62,-.12,.32,.38,.08).r('#9fe2ff',-.68,-.24,.18,.15).r('#5b678f',0,.3,.94,.08).e('#fff6b0',-.9,.12,.05,.07).e(MUREKKEP,-.56,.5,.3).e('#c4cfe2',-.56,.5,.14).e(MUREKKEP,.5,.5,.3).e('#c4cfe2',.5,.5,.14)}],
['pervane','Cesur Pırpır','ucak',0,d=>{const a=d.pick('#e94f4f','#ffb71c','#4cb879'),b=d.pick('#fff3df','#3f6fd0','#fff3df');
 d.p(a,.55,-.02,.92,-.5,1.05,-.44,.9,.1).p(a,-.7,-.18,.1,-.24,.95,-.06,.95,.08,.1,.3,-.6,.26).e(a,-.6,.04,.26,.23).rr(b,-.05,-.52,.5,.07,.05).l(MUREKKEP,-.3,-.48,-.3,-.1,.025).l(MUREKKEP,.2,-.48,.2,-.1,.025).rr(b,-.02,.22,.58,.08,.06).p('#a5e6ff',-.18,-.22,-.02,-.4,.18,-.22).e('#5b678f',-.86,.03,.09,.13).e(KREM,-.9,-.24,.05,.24).e(KREM,-.9,.3,.05,.24).e(MUREKKEP,-.12,.52,.12).e(MUREKKEP,.2,.52,.12).e(MUREKKEP,-.62,-.04,.05,.065).gulus(-.62,.1,.09)}],
['jet','Yıldırım Jet','ucak',0,d=>{const a=d.pick('#8fa3cc','#f07f3c','#5fc2a8'),b=d.pick('#5468a3','#b34d1a','#2e8570'),c=d.pick('#ff5757','#ffe066','#ff7d9c');
 d.p(b,-.14,.44,-.5,.86,-.1,.76).p(b,.14,.44,.5,.86,.1,.76).p(b,0,-.2,.98,.44,.96,.6,0,.38,-.96,.6,-.98,.44).p(c,.62,.34,.98,.44,.96,.6,.62,.5).p(c,-.62,.34,-.98,.44,-.96,.6,-.62,.5).p(a,0,-.96,.17,-.5,.2,.62,-.2,.62,-.17,-.5).e('#a5ecff',0,-.36,.09,.22).p('#ff9f2e',-.13,.64,.13,.64,0,.98).p('#ffe066',-.06,.64,.06,.64,0,.82).star(KREM,0,.2,.12)}],
['helikopter','Vızvız Helikopter','ucak',1,d=>{const a=d.pick('#4f8fe8','#f0b429','#ec6a9c'),b=d.pick('#2a5cae','#b87a0a','#a93468');
 d.l(b,.2,0,.92,-.14,.085).p(b,.8,-.1,.98,-.44,1.04,-.1).e(KREM,.94,-.14,.05,.18).e(a,-.16,.08,.58,.42).p('#b5ecff',-.72,.04,-.56,-.22,-.26,-.3,-.26,.08).e(KREM,.16,-.02,.13).l(MUREKKEP,-.12,-.34,-.12,-.56,.045).rr(KREM,-.12,-.6,.84,.05,.04).l(MUREKKEP,-.36,.5,-.4,.68,.03).l(MUREKKEP,.1,.5,.14,.68,.03).rr(MUREKKEP,-.12,.72,.56,.04,.035).gulus(-.42,.24,.13)}],
['astronot','Küçük Astronot','uzay',0,d=>{const a=d.pick('#ff8a3c','#4c9ef0','#e36bc0'),s='#e8eefa',g='#a9b6d4';
 d.rr(g,0,.52,.52,.36,.12).p(s,-.42,.3,.42,.3,.4,1,-.4,1).m(q=>q.l(s,.42,.42,.72,.7,.13).e(a,.78,.76,.12)).e(s,0,-.24,.62,.6).e(a,0,-.24,.54,.5).e('#24336b',0,-.22,.48,.44).e('#f7c79d',0,-.14,.36,.33).p('#7a4526',-.36,-.2,-.24,-.46,.24,-.46,.36,-.2,.05,-.32).goz(.14,-.12,.06).gulus(0,.0,.1).e(KREM,-.3,-.42,.07,.12,.7).rr(g,0,.6,.2,.13,.04).e('#ff5a5a',-.08,.6,.04).e('#4fbf62',.08,.6,.04)}],
['uzayli','Komşu Uzaylı','uzay',1,d=>{const a=d.pick('#7ddb5f','#f58ad0','#59d6cf'),b=d.pick('#3f9a35','#a94488','#238a8a');
 d.m(q=>q.l(b,.2,-.5,.36,-.82,.035).e('#ffd433',.38,-.84,.085)).e(a,0,.78,.3,.34).p(a,-.62,-.24,.62,-.24,.2,.5,-.2,.5).e(a,0,-.24,.63,.44).m(q=>q.e(MUREKKEP,.27,-.14,.17,.24,.5).e(KREM,.24,-.24,.055)).gulus(0,.18,.1).e('#ffd433',0,.8,.1).m(q=>q.l(a,.26,.66,.56,.42,.055).e(a,.6,.36,.08)).yanak(.46,.1,.07)}],
['roket','Yıldız Roketi','uzay',1,d=>{const a=d.pick('#e94f5c','#6a63e8','#27a98f');
 d.p('#ff9f2e',-.2,.56,.2,.56,.12,.8,0,1,-.12,.8).p('#ffe066',-.09,.56,.09,.56,0,.8).m(q=>q.p(a,.24,.12,.6,.62,.24,.52)).e(KREM,0,-.06,.32,.72).r(KREM,0,.4,.28,.16).p(a,-.29,-.4,0,-.98,.29,-.4).e(a,0,-.42,.29,.1).e(a,0,-.06,.2).e('#8fe2ff',0,-.06,.13).r('#5b678f',0,.55,.22,.05).star('#ffd433',0,.33,.11)}],
['prenses','Prenses İnci','prenses',0,d=>{const a=d.pick('#f06aa8','#7d6ae8','#33b5a0'),h=d.pick('#8a4b2a','#2f2a3e','#e0a83c'),t=d.pick('#f7c79d','#c88a5e','#f7c79d');
 d.e(h,0,.02,.6,.74).p(a,-.26,.42,.26,.42,.8,1,-.8,1).m(q=>q.e(a,.36,.5,.17,.13)).e(t,0,-.04,.42,.45).r(t,0,.42,.1,.08).p(h,-.44,-.04,-.36,-.42,0,-.54,.36,-.42,.44,-.04,.16,-.3,-.16,-.3).goz(.17,0,.075).gulus(0,.18,.1).yanak(.28,.15,.07).p('#ffd433',-.32,-.46,-.38,-.84,-.16,-.64,0,-.94,.16,-.64,.38,-.84,.32,-.46).e('#ff5a7a',0,-.58,.06).m(q=>q.e('#5fd0f0',.2,-.55,.04)).e('#ffffff',0,.6,.06)}],
['kar','Kar Prensesi','prenses',0,d=>{const a=d.pick('#f08fa8','#b59af0','#8fe0cf'),h=d.pick('#3f3a6b','#d97b4a','#9a5a34'),b=d.pick('#c04a72','#6b4fc0','#2f9a88');
 d.e(h,0,-.16,.56,.6).m(q=>q.e(h,.58,-.28,.2).e(b,.45,-.24,.06)).p(a,-.26,.4,.26,.4,.72,1,-.72,1).p(b,-.36,.4,.36,.4,.28,.56,-.28,.56).e('#f9d0ad',0,-.06,.41,.43).p(h,-.44,-.06,-.34,-.46,.3,-.5,.44,-.06,.1,-.34).goz(.16,-.02,.075).gulus(0,.15,.1).yanak(.27,.12,.07).p(b,-.36,-.46,0,-.9,.36,-.46,0,-.56).star(KREM,0,-.62,.13,6,.4).star(KREM,0,.78,.14,6,.4)}],
['ejder','Alev Ejderha','ejder',0,d=>{const a=d.pick('#d9413f','#3f9b52','#5f5fd6'),b=d.pick('#ffb347','#d8e86a','#f29adf'),c=d.pick('#8a1f33','#1f5f3a','#34348f');
 d.m(q=>q.p(c,.3,.1,.62,-.7,1.06,-.3,.98,.42,.8,.18,.66,.5,.54,.24)).e(a,0,.6,.42,.44).e(b,0,.66,.24,.36).m(q=>q.p(b,.2,-.5,.42,-.94,.44,-.38)).e(a,0,-.2,.5,.42).e(a,0,.06,.34,.24).m(q=>q.e(c,.12,.04,.04)).gozB(.24,-.22,.14).m(q=>q.l(c,.1,-.42,.38,-.36,.03)).gulus(0,.14,.17).p(c,-.08,-.6,0,-.84,.08,-.6).m(q=>q.e(a,.28,.94,.18,.09))}],
['yavruejder','Yumurta Ejderi','ejder',1,d=>{const a=d.pick('#6fcf7a','#f79ac0','#7cc3f5'),b=d.pick('#2f8f4f','#c04f86','#3470b8');
 d.m(q=>q.p(b,.4,-.2,.92,-.5,.84,.06)).e(a,0,-.1,.52,.5).m(q=>q.e('#ffd98a',.24,-.62,.07,.15,.3)).star(b,0,-.62,.12,3,.5).goz(.22,-.12,.1).gulus(0,.06,.14).yanak(.38,.04).p(KREM,-.62,.28,-.42,.12,-.22,.3,0,.12,.22,.3,.42,.12,.62,.28,.5,.5,-.5,.5).e(KREM,0,.48,.6,.46).e('#ffb347',-.26,.58,.1).e(b,.2,.72,.1).e('#ffb347',.32,.44,.07).e(b,-.04,.42,.06)}],
['korsan','Kaptan Kancasız','korsan',0,d=>{const h=d.pick('#2f3560','#8a2f3c','#1f5f5a'),s=d.pick('#d06a2c','#4a3428','#8a8fa8'),t='#f4bd92';
 d.p(h,-.5,.5,.5,.5,.72,1,-.72,1).p(KREM,-.2,.5,.2,.5,.12,1,-.12,1).e(t,0,-.02,.48,.48).e(s,0,.32,.46,.36).e(t,0,.1,.4,.24).e(PEMBE,0,.12,.09,.075).l(MUREKKEP,-.12,.3,.12,.3,.03).m(q=>q.e(s,.13,.23,.15,.055,.2)).e(MUREKKEP,-.19,-.03,.13,.12).l(MUREKKEP,-.5,-.2,.42,-.06,.025).e(MUREKKEP,.19,-.02,.07,.085).e(KREM,.165,-.05,.026).p(h,-.86,-.26,-.6,-.62,-.24,-.86,.24,-.86,.6,-.62,.86,-.26,.4,-.36,-.4,-.36).l('#ffd433',-.8,-.27,0,-.39,.03).l('#ffd433',.8,-.27,0,-.39,.03).star(KREM,0,-.6,.15)}],
['korsangemi','Korsan Gemisi','korsan',0,d=>{const a=d.pick('#9a5a30','#6b4a8a','#3f6b8a'),b=d.pick('#5e3218','#3f2a5a','#24455e'),s=d.pick('#e5484d','#fff3df','#ffb71c');
 d.l(b,0,-.92,0,.3,.035).l(b,-.5,-.6,-.5,.3,.03).p(s,-.3,-.74,.42,-.74,.5,-.34,.36,.04,-.36,.04,-.24,-.34).star(s===KREM?MUREKKEP:KREM,.07,-.35,.17).p(s,-.8,-.48,-.44,-.48,-.38,-.04,-.84,-.04).p(MUREKKEP,.02,-.96,.4,-.88,.02,-.78).p(a,-.96,.08,-.7,.24,.62,.24,.98,-.02,.76,.7,-.62,.7).p(b,-.8,.42,.86,.42,.82,.52,-.75,.52).e('#ffd433',-.4,.33,.065).e('#ffd433',0,.33,.065).e('#ffd433',.4,.33,.065)}],
['cilek','Gülen Çilek','yiyecek',1,d=>{const a=d.pick('#f03a4f','#ff8fb0','#b43fd0');
 d.p(a,-.7,-.1,.7,-.1,.4,.62,0,.94,-.4,.62).e(a,-.33,-.14,.38,.36).e(a,.33,-.14,.38,.36).e(a,0,.3,.52,.56).p('#3fae52',0,-.3,-.5,-.36,-.3,-.54,-.36,-.76,-.08,-.62,0,-.94,.08,-.62,.36,-.76,.3,-.54,.5,-.36);for(const[x,y]of[[-.42,.04],[.42,.04],[-.26,.5],[.26,.5],[0,.7],[0,-.1],[-.5,-.2],[.5,-.2]])d.e('#ffe58a',x,y,.035,.055);
 d.goz(.2,.14,.085).gulus(0,.28,.13).yanak(.36,.27,.08)}],
['karpuz','Karpuz Dilimi','yiyecek',1,d=>{const a=d.pick('#f4485c','#ffc83d','#ff8a5c');
 d.p('#2f9a4a',-.98,-.3,.98,-.3,.7,.42,0,.78,-.7,.42).e('#2f9a4a',0,-.28,.96,.98).p(KREM,-.84,-.3,.84,-.3,.6,.32,0,.62,-.6,.32).e(KREM,0,-.28,.84,.84).p(a,-.76,-.3,.76,-.3,.52,.28,0,.52,-.52,.28).e(a,0,-.28,.75,.74);d.s.push({t:1,c:null,v:[[-1.2,-1.1],[1.2,-1.1],[1.2,-.36],[-1.2,-.36]]});for(const[x,y]of[[-.5,-.16],[.5,-.16],[-.34,.18],[.34,.18],[0,.34],[0,-.24]])d.e(MUREKKEP,x,y,.04,.065);d.goz(.2,-.06,.075).gulus(0,.06,.12)}],
['donut','Şekerli Donut','yiyecek',1,d=>{const a=d.pick('#ff86b4','#7a4a2c','#7fd8c8');
 d.e('#e0a05a',0,.06,.82,.78).star(a,0,0,.8,10,.9).e(a,0,0,.7,.66).e('#c98544',0,.02,.3,.28);d.s.push({t:0,c:null,x:0,y:.04,rx:.24,ry:.22,cs:1,sn:0});[['#ffe066',-.5,-.2,.6],['#5fd0f0',-.3,-.46,1.4],['#ffffff',.05,-.5,.2],['#ffe066',.36,-.4,-.7],['#5fd0f0',.55,-.08,1.2],['#ffffff',.48,.3,.4],['#ffe066',.16,.5,1.5],['#5fd0f0',-.24,.46,.3],['#ffffff',-.52,.18,1.1]].forEach(([c,x,y,r])=>d.l(c,x-Math.cos(r)*.05,y-Math.sin(r)*.05,x+Math.cos(r)*.05,y+Math.sin(r)*.05,.036))}],
['dondurma','Üç Top Dondurma','yiyecek',0,d=>{const a=d.pick('#ff9dbd','#8fdc9a','#c49af0'),b=d.pick('#fff0c0','#ff9f5c','#fff0c0'),c=d.pick('#8a5230','#f0567a','#5fc4e8');
 d.p('#e0a255',-.42,.16,.42,.16,0,.98).l('#b87a34',-.26,.2,.1,.72,.02).l('#b87a34',.02,.2,.2,.46,.02).l('#b87a34',.26,.2,-.1,.72,.02).l('#b87a34',-.02,.2,-.2,.46,.02).e(a,-.3,-.04,.34,.32).e(b,.3,-.04,.34,.32).e(c,0,-.44,.38,.36).p(c,-.36,-.4,-.24,-.02,-.12,-.18,.02,.06,.14,-.16,.26,-.04,.36,-.4).e('#e5304a',.02,-.84,.11).l('#3f9e4b',.04,-.92,.14,-.98,.02).goz(.15,-.46,.07).gulus(0,-.34,.1)}],
['dag','Dağ Gölü','doga',1,d=>{const sky=d.pick('#8fd4f5','#ffc48a','#3c4a94'),m=d.pick('#7a88b8','#a86a8f','#5a66a8'),l=d.pick('#3f9ad0','#d9768a','#2a3478');d.bg=1;
 d.r(sky,0,0,1.2,1.1).e(d.pick('#ffe066','#fff0b0','#f5f0c0'),.62,-.62,.17).p(m,-1.2,.3,-.62,-.5,-.1,.2,.3,-.72,1.2,.3).p('#ffffff',-.62,-.5,-.42,-.23,-.56,-.3,-.66,-.18,-.78,-.28).p('#ffffff',.3,-.72,.52,-.46,.38,-.52,.26,-.36,.12,-.42).r(l,0,.6,1.2,.35).e(d.pick('#a5e0f5','#ffc0b0','#5a70c0'),.1,.5,.4,.05).e(d.pick('#a5e0f5','#ffc0b0','#5a70c0'),-.3,.68,.3,.04);for(const x of[-.95,-.74,.72,.94])d.p('#2f7a4a',x-.16,.42,x,-.1,x+.16,.42).p('#2f7a4a',x-.12,.12,x,-.26,x+.12,.12);d.r('#4fae58',0,.99,1.2,.14)}],
['ada','Palmiye Adası','doga',0,d=>{const s=d.pick('#ffb36b','#7fd4f0','#4a3f8f'),w=d.pick('#2f8fb8','#2fb0c0','#2a2f78');d.bg=1;
 d.r(s,0,0,1.2,1.1).e(d.pick('#fff0a0','#ffe066','#fff3df'),-.5,-.1,.32).r(w,0,.62,1.2,.5).e(d.pick('#ffd98a','#a5ecf2','#6a6fc8'),-.5,.3,.3,.035).e(d.pick('#ffd98a','#a5ecf2','#6a6fc8'),-.5,.44,.2,.03).e('#f2d08a',.34,.62,.62,.2).l('#8a5630',.42,.5,.28,-.34,.06);const g='#2f9a50';d.e(g,.02,-.34,.32,.1,.35).e(g,.56,-.32,.32,.1,-.35).e(g,.06,-.56,.28,.1,-.45).e(g,.5,-.58,.28,.1,.5).e(g,.28,-.7,.1,.24).e('#6a3a1c',.24,-.32,.07).e('#6a3a1c',.36,-.3,.07).e('#e5484d',.72,.56,.1)}],
['tekboynuz','Pembe Tekboynuz','fantastik',0,d=>{const a=KREM,h=d.pick('#ff7fb5','#6fa8f5','#ffb347'),j=d.pick('#9a7af0','#5fdcc8','#f0607a');
 d.p(a,-.1,.2,.5,.0,.72,1,-.4,1).e(h,.5,-.02,.24,.5,.3).e(j,.64,.4,.17,.42,.1).e(a,0,-.16,.46,.42).e(a,-.36,.12,.34,.25,-.2).p(a,.16,-.44,.34,-.84,.46,-.38).p(PEMBE,.24,-.5,.34,-.72,.39,-.44).p('#ffd433',-.16,-.5,.0,-1,.1,-.5).l('#d98a12',-.1,-.66,.06,-.72,.02).e(h,.02,-.48,.2,.15,.3).e(j,-.16,-.42,.13,.1,.2).e(MUREKKEP,-.06,-.1,.08,.11).e(KREM,-.09,-.15,.032).e(PEMBE,.1,.12,.1,.07).e(PEMBE,-.58,.12,.035).l(MUREKKEP,-.5,.26,-.32,.24,.02)}],
['denizkizi','Mercan Denizkızı','fantastik',0,d=>{const h=d.pick('#3f8fe0','#8a4b2a','#4fbf9a'),q0=d.pick('#f0785a','#6f7fe8','#e06ab0'),t=d.pick('#f7c79d','#c88a5e','#f7c79d'),q1=d.pick('#ffd98a','#a5e6ff','#ffd0e8');
 d.e(h,-.1,-.32,.52,.5).e(h,-.42,.06,.2,.42,.2).e(t,-.06,-.28,.34,.35).e(t,-.02,.24,.21,.26).l(t,-.18,.14,-.44,.38,.06).l(t,.14,.14,.4,-.02,.06).rr(q1,-.02,.2,.2,.1,.05).e(q0,.06,.56,.27,.26).e(q0,.34,.72,.24,.17,.3).p(q0,.4,.66,.68,.3,1.0,.24,.78,.5,1.02,.7,.6,.72).e(q1,.0,.52,.05).e(q1,.14,.52,.05).e(q1,.07,.64,.05).e(q1,.22,.68,.05).p(h,-.42,-.24,-.34,-.6,.2,-.6,.3,-.24,.06,-.44).e(MUREKKEP,-.18,-.24,.055,.07).e(MUREKKEP,.08,-.24,.055,.07).gulus(-.05,-.14,.08).e(PEMBE,-.27,-.15,.05,.035).e(PEMBE,.17,-.15,.05,.035).star('#ffd433',.2,-.62,.12)}],
['anka','Anka Kuşu','fantastik',0,d=>{const a=d.pick('#ef4f2c','#3f7ff0','#c04fe0'),b=d.pick('#ff9f2e','#5fd0f5','#ff8fd0'),c=d.pick('#ffe066','#d5fbff','#ffe0f5');
 d.p(b,-.1,.4,-.4,.98,-.12,.84,0,1,.12,.84,.4,.98,.1,.4).p(c,-.05,.4,-.14,.8,0,.9,.14,.8,.05,.4).m(q=>q.p(a,.16,.3,.6,.4,.5,.22,.86,.16,.7,.02,1.04,-.16,.8,-.24,1.06,-.62,.62,-.46,.24,-.1).p(b,.2,.16,.5,.2,.66,-.04,.84,-.34,.5,-.24,.22,-.02).p(c,.22,.08,.44,.06,.6,-.18,.28,-.02)).e(a,0,.16,.27,.38).e(c,0,.24,.15,.24).e(a,0,-.36,.28,.27).p(b,-.12,-.56,-.2,-.88,-.04,-.7,0,-1,.06,-.7,.22,-.88,.12,-.56).goz(.12,-.38,.06).p('#ffc02e',-.08,-.28,.08,-.28,0,-.12)}]
];
const eskiPalet=[
 ['#2f3f9e','#9a83f5','#ffd84f','#179a96','#7bdc84'],
 ['#ffb04f','#ffe795','#f2664a','#1fa75e','#0f7480','#93e368'],
 ['#29a9e3','#a2ecf3','#fff1c9','#ff6554','#1d4fa6','#ffb02a'],
 ['#2b4199','#40b8ea','#fff0cd','#f2503a','#ff9f87','#8c7df2'],
 ['#3b9fdc','#aeeac4','#ffd444','#ff8a2a','#d9481f','#2f9560'],
 ['#2a3a87','#93baff','#ffc344','#ff5e88','#5be0ba','#fff1b9','#7d47cd'],
 ['#5cc9fb','#f7faff','#ff4a61','#ffd136','#a5612f','#49c566'],
 ['#ffc3d8','#8f9dc6','#3c3a66','#fff4e2','#ff6f98','#35b9ae'],
 ['#93e6d6','#f2364e','#fff5e0','#ffd8a0','#3fb05c','#7c4230'],
 ['#1b9fdc','#ff8627','#fff5e4','#27357a','#ffd888','#2dc489']
];
const eskiKahraman=[[],[3,4,5],[2,3,5],[2,3,4],[2,3,4],[2,3,4],[2,3,4],[1,2,3,4],[1,2,3,5],[1,2,3]];
function eskiDesen(n,u,v){
 const A=1.1,x=Math.floor(u*80),y=Math.floor(v*72);
 const circ=(cx,cy,r)=>((u-cx)*A)**2+(v-cy)**2<r*r;
 const el=(cx,cy,rx,ry)=>((u-cx)*A/rx)**2+((v-cy)/ry)**2<1;
 const tri=(cx,cy,w,h)=>v>cy&&v<cy+h&&Math.abs(u-cx)<w*((v-cy)/h);
 let c=0;
 switch(n){
 case 0:
   c=v<.55?0:3;
   if(circ(.72,.23,.15)&&!circ(.665,.19,.12))c=2;
   if(v>.49+.12*Math.sin(u*7.1)+.09*Math.cos(u*13))c=1;
   if(v>.66+.09*Math.sin(u*9.5+1))c=3;
   if(v>.79+.06*Math.cos(u*9+1))c=4;
   if(v<.42&&((x>>1)*17+(y>>1)*11)%97===0)c=2;
   break;
 case 1:
   c=v<.48?0:1;
   if(circ(.22,.22,.16))c=1;
   if(v>.58+.06*Math.sin(u*10))c=2;
   if(v>.80+.07*Math.cos(u*12))c=0;
   if((u>.43&&u<.53&&v>.25&&v<.83)||(u>.32&&u<.48&&v>.44&&v<.53)||(u>.29&&u<.35&&v>.34&&v<.53)||(u>.49&&u<.67&&v>.57&&v<.65)||(u>.62&&u<.68&&v>.43&&v<.65))c=3;
   if(u>.46&&u<.50&&v>.28&&v<.82)c=5;
   if(u>.73&&u<.83&&v>.70&&v<.83)c=4;
   if(v>.68&&v<.74&&Math.abs(u-.78)<.03)c=5;
   break;
 case 2:
   c=v<.56?1:0;
   if(circ(.18,.19,.11))c=2;
   if(v>.7+.025*Math.sin(u*30))c=4;
   if(v>.89+.025*Math.sin(u*30+1))c=0;
   if(v>.24&&v<.65&&u>.48&&u<.50)c=4;
   if(v>.12&&v<.62&&u<.48&&u>.48-(v-.12)*.62)c=2;
   if(v>.2&&v<.61&&u>.51&&u<.51+(v-.2)*.62)c=3;
   if(v>.64&&v<.76&&Math.abs(u-.5)<.31-(v-.64)*1.2)c=5;
   break;
 case 3:
   c=v<.61?0:1;
   if(circ(.18,.18,.105))c=2;
   if(v>.62+.075*Math.cos(u*15))c=5;
   if(v>.81+.04*Math.cos(u*17))c=1;
   if(v>.35&&v<.77&&Math.abs(u-.61)<.065+(v-.35)*.08)c=(Math.floor(v*13)%2===0)?2:3;
   if(v>.29&&v<.37&&Math.abs(u-.61)<.10)c=4;
   if(tri(.61,.19,.115,.10))c=3;
   if(v>.31&&v<.35&&Math.abs(u-.61)<.05)c=2;
   break;
 case 4:
   c=v<.7?1:0;
   if(v>.76+.05*Math.cos(u*11))c=5;
   if(circ(.14,.2,.1))c=2;
   {const k=(u-.52)*A;
   if(el(.52,.56,.42,.3))c=3;
   if(c===3&&(Math.abs(Math.abs(k)-.13*Math.sqrt(Math.max(0,1-((v-.56)/.3)**2)))<.016||Math.abs(Math.abs(k)-.29*Math.sqrt(Math.max(0,1-((v-.56)/.3)**2)))<.016))c=4;
   if(v>.12&&v<.31&&Math.abs(k-(.31-v)*.3)<.045)c=5;
   if(el(.65,.22,.11,.055))c=5;}
   for(const[a,b,q]of[[.86,.18,4],[.93,.42,3],[.07,.5,4],[.33,.13,3]])if(Math.abs((u-a)*A)+Math.abs(v-b)*.8<.05)c=q;
   break;
 case 5:
   c=v<.65?0:6;
   if(circ(.49,.43,.27))c=3;
   if(circ(.49,.43,.24)&&Math.floor((v+u*.23)*11)%3===0)c=4;
   {const dx=(u-.49)*A,dy=v-.43,g=.3,a=dx*Math.cos(g)-dy*Math.sin(g),b=dx*Math.sin(g)+dy*Math.cos(g),o=(a/.5)**2+(b/.13)**2,i=(a/.42)**2+(b/.065)**2;if(o<1&&i>1&&!(b<0&&circ(.49,.43,.27)))c=2;}
   if(circ(.85,.16,.075))c=5;
   if(v<.63&&((x>>1)*7+(y>>1)*11)%73===0&&!circ(.49,.43,.28))c=1;
   if(v>.83+.055*Math.cos(u*10))c=1;
   break;
 case 6:
   if(el(.14,.24,.13,.05)||el(.19,.2,.08,.06)||el(.87,.44,.14,.05)||el(.83,.4,.08,.06))c=1;
   if(v>.86+.05*Math.sin(u*8))c=5;
   {const k=(u-.5)*A,r=.31;
   if(k*k+(v-.35)**2<r*r||(v>.35&&v<.64&&Math.abs(k)<.31-(v-.35)*.78)){const w=Math.sqrt(Math.max(.02,1-((v-.35)/.36)**2));const q=Math.abs(k)/(r*w);c=q<.24?3:q<.62?2:3;if(q>=.62&&q<2)c=q>.86?2:3;}
   if(v>=.64&&v<.7&&(Math.abs(Math.abs(k)-.075)<.016))c=4;
   if(v>=.7&&v<.81&&Math.abs(k)<.09)c=4;}
   break;
 case 7:
   if(v>.8)c=5;
   {const k=(u-.5)*A;
   if(el(.5,.82,.33,.24)&&v<.93)c=1;
   if(el(.5,.86,.17,.17)&&v<.93)c=3;
   const ear=s=>{const d=Math.abs(k-s*.23);return v>.09&&v<.36&&d<(v-.09)*.55};
   const ear2=s=>{const d=Math.abs(k-s*.23);return v>.17&&v<.34&&d<(v-.17)*.45};
   if(ear(1)||ear(-1))c=1;if(ear2(1)||ear2(-1))c=4;
   if(el(.5,.45,.36,.25))c=1;
   if(v<.33&&v>.2&&(Math.abs(k)<.022||Math.abs(Math.abs(k)-.09)<.022)&&el(.5,.45,.36,.25))c=2;
   if(el(.5,.555,.16,.105))c=3;
   const e=Math.abs(Math.abs(k)-.185);if(Math.abs(v-(.46-e*e*9+.02))<.024&&e<.075)c=2;
   if(el(.5,.51,.045,.03))c=4;
   if(v>.54&&v<.6&&Math.abs(k)<.016)c=2;
   if(el(.27,.555,.05,.035)||el(.73,.555,.05,.035))c=4;}
   break;
 case 8:
   if(circ(.13,.16,.085)||el(.86,.2,.12,.05))c=2;
   if(v>.8+.04*Math.sin(u*11))c=4;
   {const k=(u-.5)*A;
   if(v>.5&&v<.88&&Math.abs(k)<.17+.05*((v-.66)/.2)**2)c=3;
   if(el(.5,.5,.45,.37)&&v<.54)c=1;
   if(c===1&&(el(.5,.27,.09,.08)||el(.3,.4,.07,.065)||el(.7,.4,.07,.065)||el(.44,.47,.045,.035)||el(.6,.49,.045,.035)))c=2;
   if(v>=.54&&v<.575&&Math.abs(k)<.36)c=2;
   if((el(.5,.72,.07,.09)||(v>.72&&v<.88&&Math.abs(k)<.07)))c=5;}
   break;
 case 9:
   if(v>.86+.03*Math.sin(u*12))c=4;
   if(v>.5&&v<.9&&(Math.abs(u-.1-.02*Math.sin(v*26))<.022||Math.abs(u-.17-.02*Math.sin(v*24+2))<.022&&v>.62||Math.abs(u-.93-.02*Math.sin(v*25+1))<.022))c=5;
   {const k=(u-.47)*A;
   if(k>.27&&k<.5&&Math.abs(v-.45)<(k-.22)*.85)c=1;
   if(k>.41&&k<.5&&Math.abs(v-.45)<(k-.22)*.85)c=2;
   if(v>.13&&v<.3&&Math.abs(k-.02)<.05+(v-.13)*.8)c=1;
   if(el(.47,.45,.34,.24))c=1;
   if(el(.47,.45,.34,.24)&&(Math.abs(k+.07+(v-.45)**2*1.2)<.036||Math.abs(k-.15+(v-.45)**2*1.2)<.034))c=2;
   if(el(.29,.4,.062,.062))c=2;if(el(.285,.405,.034,.036))c=3;
   if(el(.52,.5,.055,.05))c=4;}
   if(circ(.1,.22,.035)||circ(.15,.12,.025)||circ(.06,.34,.022))c=2;
   break;
 } return c;
}
const eskiKimlik=[['ay','Ay Işığı','doga'],['col','Çöl Bahçesi','doga'],['yelkenli','Yelkenli','doga'],['fener','Deniz Feneri','doga'],['kabak','Sonbahar Kabağı','yiyecek'],['gezegen','Halkalı Gezegen','uzay'],['balon','Uçan Balon','ucak'],['kedi','Uykucu Kedi','hayvan'],['mantar','Mantar Evi','doga'],['balik','Neşeli Balık','hayvan']];
eskiKimlik.forEach(([id,ad,kat],i)=>DESENLER.push([id,ad,kat,[0,2,6,8].includes(i)?1:0,i]));
const DESEN_BY_ID=new Map(DESENLER.map((d,i)=>[d[0],i]));

function rasgele(seed){let z=seed|0;return()=>{z=(z+0x6D2B79F5)|0;let t=Math.imul(z^z>>>15,1|z);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const rgb=h=>{const a=parseInt(h.slice(1),16);return[a>>16,a>>8&255,a&255]};
const uzak=(a,b)=>{const p=rgb(a),q=rgb(b),m=(p[0]+q[0])/2;return Math.sqrt((2+m/256)*(p[0]-q[0])**2+4*(p[1]-q[1])**2+(2+(255-m)/256)*(p[2]-q[2])**2)};
/* Arka plan takımları: [ana, ikinci, üçüncü, zemin] */
const FONLAR=[['#8fd6f5','#bfe9fb','#ffffff','#5fbf62'],['#ffc0d6','#ffdbe8','#ff8fb3','#7fd0b8'],['#c7b6f5','#e0d5fd','#9a83e0','#6f8fe0'],['#ffd98a','#ffecb8','#f7b04a','#e58a4a'],['#a8e6cf','#cdf5e4','#63c79f','#3f9a78'],['#33407f','#4a5aa8','#ffe28a','#5a3f94'],['#ffb48f','#ffd3bb','#f0835a','#8a5a9a'],['#7ac7d6','#a5e0ea','#4a9ab5','#f0cf8a']];
const FON_TUR=['sade','zemin','isin','puan','cizgi','kare','dalga','gece'];
/* n: seviye basamağı (0-5) → arka plan karmaşıklığı ve renk üst sınırı */
function desenIzgara(i,k,W,H,{fon=0,tur='zemin',renk=99}={}){
 const D=DESENLER[i],cek=D[4],F=FONLAR[fon%FONLAR.length],g=Array.from({length:W},()=>Array(H).fill(null)),kahraman=Array.from({length:W},()=>new Uint8Array(H));
 let sekil=[],manzara=false,kucuk=null;
 if(typeof cek==='number'){const pal=eskiPalet[cek],her=eskiKahraman[cek];const tint=k%3;for(let x=0;x<W;x++)for(let y=0;y<H;y++){const c=eskiDesen(cek,(x+.5)/W,(y+.5)/H);g[x][y]=pal[c];kahraman[x][y]=her.includes(c)?1:0}
  if(tint)for(let x=0;x<W;x++)for(let y=0;y<H;y++)if(!kahraman[x][y]){const ci=pal.indexOf(g[x][y]);g[x][y]=[['#4a2f7f','#f08fb0','#ffe28a','#7f4fb0','#c98be0','#5a9ad0','#6a3f9a'],['#1f5f6f','#7fd6c0','#fff0b0','#2f8f7f','#b8e07a','#f0b07a','#3f6fa0']][tint-1][ci]||g[x][y]}}
 else{const d=new Cizim(k);cek(d);sekil=d.s;manzara=!!d.bg;
  for(let x=0;x<W;x++)for(let y=0;y<H;y++){const X=((x+.5)/W*2-1)*1.1,Y=((y+.5)/H*2-1);
   if(!manzara){const cx=X,cy=Y+.05,r=Math.hypot(cx,cy);let c=F[0];
    if(tur==='zemin')c=Y>.72+.05*Math.sin(X*4)?F[3]:F[0];
    else if(tur==='isin')c=Math.floor((Math.atan2(cy,cx)+Math.PI)/(Math.PI/8))%2?F[1]:F[0];
    else if(tur==='puan')c=Math.hypot(((X+9)%.5)-.25,((Y+9+(Math.floor((X+9)/.5)%2)*.25)%.5)-.25)<.09?F[2]:F[0];
    else if(tur==='cizgi')c=Math.floor((X+Y+9)/.24)%3===0?F[2]:Math.floor((X+Y+9)/.24)%3===1?F[1]:F[0];
    else if(tur==='kare')c=(Math.floor((X+9)/.28)+Math.floor((Y+9)/.28))%2?F[1]:F[0];
    else if(tur==='dalga')c=[F[0],F[1],F[2]][Math.floor((Y+9+.07*Math.sin(X*7))/.3)%3];
    else if(tur==='gece')c=r>1.02?F[3]:r>.86?F[1]:F[0];
    g[x][y]=c}
   const f=g[x][y];for(const s of sekil)if(hangi(s,X,Y)){if(s.c===null){g[x][y]=f;kahraman[x][y]=0}else{g[x][y]=s.c;kahraman[x][y]=manzara?0:1}}}}
 const is=(x,y)=>x>=0&&y>=0&&x<W&&y<H&&kahraman[x][y],kontur=[];
 for(let x=0;x<W;x++)for(let y=0;y<H;y++)if(!kahraman[x][y]&&(is(x-1,y)||is(x+1,y)||is(x,y-1)||is(x,y+1)))kontur.push([x,y]);
 kontur.forEach(([x,y])=>g[x][y]=MUREKKEP);
 // Renk sayısını sınırla: birbirine yakın ya da çok az kullanılan renkler birleştirilir.
 const say=new Map();for(const s of g)for(const c of s)say.set(c,(say.get(c)||0)+1);
 for(;;){const cs=[...say.keys()];let en=null,ev=1e9;for(let a=0;a<cs.length;a++)for(let b=0;b<cs.length;b++)if(a!==b&&cs[a]!==MUREKKEP&&!(cs[a]===KREM&&say.get(KREM)>W*H*.006)){const v=uzak(cs[a],cs[b])*Math.pow(say.get(cs[a]),.42);if(v<ev){ev=v;en=[cs[a],cs[b]]}}
  if(!en)break;const sart=cs.length>renk||uzak(en[0],en[1])<48||say.get(en[0])<W*H*.0035;if(!sart)break;
  const[a,b]=en;say.set(b,say.get(b)+say.get(a));say.delete(a);for(const s of g)for(let y=0;y<H;y++)if(s[y]===a)s[y]=b}
 const palet=[...say.keys()],ix=new Map(palet.map((c,i)=>[c,i]));
 return{palet,hucre:g.map(s=>s.map(c=>ix.get(c))),kahraman}}
function renkAdi(h){const[r,g,b]=rgb(h).map(v=>v/255),mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn,l=(mx+mn)/2;if(l>.92)return'Beyaz';if(l<.24)return'Koyu mor';if(d<.09)return'Gri';let u=mx===r?((g-b)/d+6)%6:mx===g?(b-r)/d+2:(r-g)/d+4;u*=60;const a=l<.38?'Koyu ':l>.76?'Açık ':'';return a+(u<14||u>=346?'kırmızı':u<40?(l<.42?'kahverengi':'turuncu'):u<66?'sarı':u<160?'yeşil':u<195?'turkuaz':u<250?'mavi':u<295?'mor':'pembe')}
