'use strict';
// Eski WebView sürümleri için
if(window.CanvasRenderingContext2D&&!CanvasRenderingContext2D.prototype.roundRect)CanvasRenderingContext2D.prototype.roundRect=function(x,y,w,h){this.rect(x,y,w,h)};
/* ================= Ses, titreşim, çizim ve efektler ================= */
const $=id=>document.getElementById(id),now=()=>performance.now();
const shadeCache=new Map();
function shade(hex,k){const key=hex+k;let r=shadeCache.get(key);if(r)return r;const a=parseInt(hex.slice(1),16);r='#'+[a>>16,(a>>8)&255,a&255].map(t=>Math.max(0,Math.min(255,Math.round(k>1?t+(255-t)*(k-1):t*k))).toString(16).padStart(2,'0')).join('');shadeCache.set(key,r);return r}
const sfx=(()=>{let ac=null,out=null,lastTick=0,note=0;
 const ready=()=>{if(!P.ayar.ses)return false;if(!ac){const C=window.AudioContext||window.webkitAudioContext;if(!C)return false;ac=new C();out=ac.createDynamicsCompressor();const g=ac.createGain();g.gain.value=.5;out.connect(g);g.connect(ac.destination)}if(ac.state==='suspended')ac.resume();return true};
 const tone=(f,d,o={})=>{if(!ready())return;const t=ac.currentTime+(o.at||0),s=ac.createOscillator(),g=ac.createGain();s.type=o.type||'sine';s.frequency.setValueAtTime(f,t);if(o.to)s.frequency.exponentialRampToValueAtTime(o.to,t+d);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(o.v||.2,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(g);g.connect(out);s.start(t);s.stop(t+d+.02)};
 const scale=[523,587,659,784,880,1047,1175,1319];
 return{tap:()=>tone(520,.08,{to:760,v:.18}),pick:()=>{tone(330,.13,{to:720,v:.28});tone(990,.06,{at:.03,v:.06,type:'triangle'})},no:()=>tone(190,.16,{to:120,type:'triangle',v:.3}),undo:()=>tone(700,.18,{to:300,v:.2}),
 land:()=>tone(170,.11,{to:80,v:.4,type:'triangle'}),
 tick:t=>{if(t-lastTick<62)return;lastTick=t;note=(note+1)%4;tone(1500+note*130+Math.random()*60,.028,{v:.035,type:'triangle'})},
 done:k=>[0,2,4].forEach((s,i)=>tone(scale[Math.min(7,s+k)]*1.0,.24,{at:i*.07,v:.2,type:'triangle'})),
 merge:()=>[392,523,659,1047].forEach((f,i)=>tone(f,.32,{at:i*.055,v:.2,type:'triangle'})),
 star:i=>tone([784,988,1319][i]||988,.4,{v:.24,type:'triangle'}),
 zincir:()=>{[[1240,.34,.13],[2067,.4,.11],[3130,.3,.08],[4420,.2,.05]].forEach(([f,d,v])=>tone(f,d,{v,type:'triangle',to:f*.985}));[1,2,3,4].forEach(i=>{const f=1900+Math.random()*1500;tone(f,.14,{at:.05+i*.055,v:.07,type:'triangle'});tone(f*1.51,.1,{at:.05+i*.055,v:.04})});tone(150,.09,{to:70,v:.3,type:'square'})},
 buz:()=>[2100,2700,3300].forEach((f,i)=>tone(f,.12,{at:i*.03,v:.09,type:'triangle'})),coin:()=>[988,1319].forEach((f,i)=>tone(f,.2,{at:i*.07,v:.16,type:'square'})),
 win:()=>[523,659,784,1047,784,1047,1319].forEach((f,i)=>tone(f,.42,{at:i*.11,v:.22,type:'triangle'})),
 fail:()=>[392,330,262].forEach((f,i)=>tone(f,.3,{at:i*.14,v:.2,type:'triangle'})),
 pause:p=>{if(ac)p?ac.suspend():ac.resume()}}})();
function buzz(p){if(P.ayar.titresim)Platform.titre(p)}

/* ================= Örgü çizimi ================= */
let ST=14,SH=14,CW=1232,CH=1120;
const cv=$('loom'),ctx=cv.getContext('2d'),fab=document.createElement('canvas'),fc=fab.getContext('2d');
let off=new Float64Array(120),introT=0;
const stitchCache=new Map();
const canli=h=>{const q=rgb(h),m=q[0]*.3+q[1]*.59+q[2]*.11;return'#'+q.map(v=>Math.max(0,Math.min(255,Math.round((m+(v-m)*1.22)*1.05))).toString(16).padStart(2,'0')).join('')};
/* Tek ilmek: iki yana yatan bükümlü iplik, lif çizgileri ve kenar gölgesiyle. */
function stitch(c,st,v){const key=c+st+'_'+v;let q=stitchCache.get(key);if(q)return q;if(stitchCache.size>400)stitchCache.clear();c=shade(canli(c),[.96,1,1.05][v]);const k=st/28;q=document.createElement('canvas');q.width=st;q.height=Math.ceil(st+10*k);const p=q.getContext('2d');p.scale(k,k);
 p.fillStyle=shade(c,.6);p.fillRect(0,7,28,31);
 for(const s of[-1,1]){p.save();p.translate(14+s*6.6,18.500);p.rotate(s*.44);p.fillStyle=shade(c,.68);p.beginPath();p.ellipse(0,1.400,7.700,18,0,0,7);p.fill();
  const g=p.createLinearGradient(-7,0,7,0);g.addColorStop(0,shade(c,1.1));g.addColorStop(.34,shade(c,1.3));g.addColorStop(.62,c);g.addColorStop(1,shade(c,.78));p.fillStyle=g;p.beginPath();p.ellipse(0,0,6.700,17,0,0,7);p.fill();p.clip();
  p.lineWidth=1.500;for(let i=-3;i<5;i++){p.strokeStyle=shade(c,.66);p.globalAlpha=.24;p.beginPath();p.moveTo(-8,i*6+4);p.quadraticCurveTo(0,i*6+1,8,i*6-5);p.stroke();p.strokeStyle='#fff';p.globalAlpha=.12;p.beginPath();p.moveTo(-8,i*6+6);p.quadraticCurveTo(0,i*6+3,8,i*6-3);p.stroke()}p.restore()}
 // havlı lifler
 p.strokeStyle=shade(c,1.4);p.globalAlpha=.35;p.lineWidth=.8;for(let i=0;i<3;i++){const x=5+i*8+v*2,y=11+((i*7+v*5)%15);p.beginPath();p.moveTo(x,y);p.quadraticCurveTo(x+2,y-4,x+(i%2?5:-3),y-6);p.stroke()}
 stitchCache.set(key,q);return q}
const variant=(x,y)=>((x*7+y*13+((x*y)%5))%3);
function paint(g,M,st){const k=st/28;for(let x=0;x<M.W;x++)for(let y=0;y<M.H;y++)g.drawImage(stitch(M.palette[M.cells[x][y]],st,variant(x,y)),x*st,Math.round(y*st-7*k));
 // Kabartma: kahramanın kenarına ışık, arkasına gölge; kumaş kıvrımı
 const h=M.kahraman,is=(x,y)=>x>=0&&y>=0&&x<M.W&&y<M.H&&h[x][y];for(let x=0;x<M.W;x++)for(let y=0;y<M.H;y++){if(!h[x][y]){const a=is(x-1,y-1)||is(x,y-1)||is(x-1,y)?.26:is(x-2,y-2)||is(x-1,y-2)||is(x-2,y-1)?.13:0;if(a){g.fillStyle='rgba(14,16,50,'+a+')';g.fillRect(x*st,y*st,st,st)}}else if(!is(x-1,y)||!is(x,y-1)){g.fillStyle='rgba(255,255,255,.15)';g.fillRect(x*st,y*st,st,st)}}
 for(let i=0;i<6;i++){const w=M.W*st/6,q=g.createLinearGradient(i*w,0,(i+1)*w,0);q.addColorStop(0,'rgba(10,14,50,.07)');q.addColorStop(.5,'rgba(255,255,255,.07)');q.addColorStop(1,'rgba(10,14,50,.07)');g.fillStyle=q;g.fillRect(i*w,0,w,M.H*st)}}
function bake(){ST=SH=Math.floor(1232/L.W);CW=L.W*ST;CH=L.H*SH;if(cv.width!==CW||cv.height!==CH){cv.width=fab.width=CW;cv.height=fab.height=CH}fc.clearRect(0,0,CW,CH);paint(fc,L,ST)}
function snapFabric(){for(let x=0;x<L.W;x++)off[x]=L.H-1-S.heights[x]}
function kucukResim(M,st){const c=document.createElement('canvas');c.width=M.W*st;c.height=M.H*st;paint(c.getContext('2d'),M,st);return c.toDataURL('image/jpeg',.86)}
const albumOnbellek=new Map();
function albumResmi(i,cesit){const k=i+'_'+cesit;if(!albumOnbellek.has(k)){const g=desenIzgara(i,cesit,56,51,{fon:i+cesit*3,tur:cesit===2?'isin':'zemin',renk:10});albumOnbellek.set(k,kucukResim({W:56,H:51,cells:g.hucre,palette:g.palet,kahraman:g.kahraman},6))}return albumOnbellek.get(k)}
const easeBack=a=>1+2.4*(a-1)**3+1.4*(a-1)**2,easeOut=a=>1-(1-a)**3,clamp=(a,b=0,c=1)=>Math.max(b,Math.min(c,a));
function drawLoom(t,dt){const W=L.W;ctx.fillStyle='#2b3249';ctx.fillRect(0,0,CW,CH);const intro=t-introT,k=1-Math.exp(-dt/85),kay=x=>{if(intro>=1200)return 0;const a=clamp((intro-x*560/W)/560);return a?-(1-easeBack(a))*(CH+40):null};
 for(let x=0;x<W;x++){off[x]+=(L.H-1-S.heights[x]-off[x])*k;const top=off[x]*SH;if(top>=CH-1)continue;const dy=kay(x);if(dy===null)continue;if(top>2){ctx.fillStyle='#0d122455';ctx.fillRect(x*ST-3,top+dy+6,ST+9,CH-top)}}
 for(let x=0;x<W;x++){const top=off[x]*SH;if(top>=CH-1)continue;const dy=kay(x);if(dy===null)continue;ctx.drawImage(fab,x*ST,0,ST,CH-top,x*ST,top+dy,ST,CH-top)}
 // dolaşık iplik düğümleri
 if(intro>1100)for(const d of L.dugumler){let var_=false;for(let x=d.a;x<=d.b;x++)if(S.heights[x]>=d.y)var_=true;if(!var_)continue;for(const[f,c]of[[0,'#ffd84a'],[Math.PI,'#ff7d9c']])for(const[w,kk]of[[ST*1.5,.4],[ST*1.05,1],[ST*.32,1.5]]){ctx.strokeStyle=shade(c,kk);ctx.lineWidth=w;ctx.lineCap=ctx.lineJoin='round';ctx.beginPath();for(let x=d.a;x<=d.b;x++){const yy=(Math.min(d.y,S.heights[x])+off[x]+.5)*SH+Math.sin((x-d.a)*1.1+f)*ST*1.35;x===d.a?ctx.moveTo((x+.5)*ST,yy):ctx.lineTo((x+.5)*ST,yy)}ctx.stroke()}}
 let g=ctx.createLinearGradient(0,0,0,70);g.addColorStop(0,'#0d122470');g.addColorStop(1,'#0d122400');ctx.fillStyle=g;ctx.fillRect(0,0,CW,70);
 g=ctx.createLinearGradient(0,CH-34,0,CH);g.addColorStop(0,'#0d122400');g.addColorStop(1,'#0d122466');ctx.fillStyle=g;ctx.fillRect(0,CH-34,CW,34)}

/* ================= Makara çizimi (üstten 3D bakış) ================= */
const FLAT=.84;
/* Makara tasarımları: yalnızca flanş malzemesi değişir, ortadaki renk hep ipin rengidir. */
const MALZEME={klasik:c=>c,ahsap:()=>'#c98d52',celik:()=>'#aab6cc',mermer:()=>'#ece8f0',seker:()=>'#ff9dc8',neon:()=>'#2a2f5e',kristal:c=>shade(c,1.55),kraliyet:()=>'#8a4be0'};
const bicim=o=>({buyuk:o.grade>1,altin:!!o.altin,next:o.next?L.palette[o.next.c]:null,skin:P.secili.makara});
function disc(p,y,r,th,f,b){let g=p.createLinearGradient(-r,0,r,0);g.addColorStop(0,shade(f,.72));g.addColorStop(.24,shade(f,1.12));g.addColorStop(.5,shade(f,.9));g.addColorStop(1,shade(f,.46));p.fillStyle=g;p.beginPath();p.ellipse(0,y+th,r,r*FLAT,0,0,Math.PI);p.lineTo(-r,y);p.ellipse(0,y,r,r*FLAT,0,Math.PI,0,true);p.closePath();p.fill();
 g=p.createRadialGradient(-r*.42,y-r*.5,r*.08,0,y,r*1.25);g.addColorStop(0,shade(f,1.62));g.addColorStop(.42,shade(f,1.14));g.addColorStop(1,shade(f,.8));p.fillStyle=g;p.beginPath();p.ellipse(0,y,r,r*FLAT,0,0,7);p.fill();
 p.save();p.beginPath();p.ellipse(0,y,r,r*FLAT,0,0,7);p.clip();const s=b.skin;
 if(b.altin||b.buyuk){}else if(s==='ahsap'){p.strokeStyle='#8a5526';p.lineWidth=r*.035;p.globalAlpha=.55;for(let i=0;i<5;i++){p.beginPath();p.ellipse(r*.15,y-r*.1,r*(.68+i*.1),r*(.6+i*.09)*FLAT,.3,0,7);p.stroke()}}
 else if(s==='celik'){p.globalAlpha=.4;p.fillStyle='#fff';for(const a of[.4,2.1,3.7,5.2]){p.beginPath();p.moveTo(0,y);p.arc(0,y,r*1.2,a,a+.22);p.fill()}}
 else if(s==='mermer'){p.strokeStyle='#8d86a6';p.lineWidth=r*.04;p.globalAlpha=.55;for(let i=0;i<4;i++){p.beginPath();p.moveTo(-r,y-r+i*r*.55);p.bezierCurveTo(-r*.3,y-r*.6+i*r*.5,r*.1,y-r*1.1+i*r*.6,r,y-r*.5+i*r*.5);p.stroke()}}
 else if(s==='seker'){p.fillStyle='#fff';p.globalAlpha=.85;for(let i=0;i<7;i++){const a=i*.898;p.beginPath();p.moveTo(0,y);p.arc(0,y,r*1.2,a,a+.42);p.fill()}}
 else if(s==='neon'){p.strokeStyle='#6ff7ff';p.shadowColor='#6ff7ff';p.shadowBlur=r*.3;p.lineWidth=r*.07;p.beginPath();p.ellipse(0,y,r*.9,r*.9*FLAT,0,0,7);p.stroke()}
 else if(s==='kristal'){p.strokeStyle='#fff';p.lineWidth=r*.035;p.globalAlpha=.75;for(let i=0;i<8;i++){const a=i*.785;p.beginPath();p.moveTo(Math.cos(a)*r*.78,y+Math.sin(a)*r*.78*FLAT);p.lineTo(Math.cos(a+.39)*r,y+Math.sin(a+.39)*r*FLAT);p.lineTo(Math.cos(a+.785)*r*.78,y+Math.sin(a+.785)*r*.78*FLAT);p.stroke()}}
 else if(s==='kraliyet'){for(let i=0;i<8;i++){const a=i*.785+.2;p.fillStyle=i%2?'#ffd84a':'#7fe8ff';p.beginPath();p.ellipse(Math.cos(a)*r*.89,y+Math.sin(a)*r*.89*FLAT,r*.07,r*.06,0,0,7);p.fill()}}
 p.restore()}
function face(p,y,r,c,ph,b){const f=b.next;const yuz=(q,a0,a1)=>{p.fillStyle=shade(q,.72);p.beginPath();p.ellipse(0,y,r*.8,r*.8*FLAT,0,a0,a1);p.fill();const g=p.createRadialGradient(-r*.25,y-r*.35,r*.05,0,y,r*.85);g.addColorStop(0,shade(q,1.4));g.addColorStop(.6,shade(q,1.06));g.addColorStop(1,shade(q,.9));p.fillStyle=g;p.beginPath();p.ellipse(0,y+r*.05,r*.76,r*.75*FLAT,0,a0,a1);p.fill()};
 yuz(c,0,7);if(f){yuz(f,-.6,Math.PI-.6);p.strokeStyle='#fff';p.lineWidth=r*.06;p.beginPath();p.moveTo(Math.cos(-.6)*r*.76,y+Math.sin(-.6)*r*.76*FLAT);p.lineTo(-Math.cos(-.6)*r*.76,y-Math.sin(-.6)*r*.76*FLAT);p.stroke()}
 p.save();p.translate(0,y);p.scale(1,FLAT);p.rotate(ph);p.strokeStyle=shade(c,.64);p.lineWidth=r*.07;p.lineCap='round';p.setLineDash([r*.2,r*.21]);p.beginPath();p.arc(0,0,r*.62,0,7);p.stroke();p.setLineDash([]);p.restore();
 p.strokeStyle='#ffffffc8';p.lineWidth=r*.06;p.lineCap='round';p.beginPath();p.ellipse(0,y,r*.91,r*.91*FLAT,0,3.500,4.600);p.stroke()}
const flans=(c,b)=>b.altin?'#ffc21f':b.buyuk?'#eef2ff':(MALZEME[b.skin]||MALZEME.klasik)(c);
const VARS={skin:'klasik'};
function drawCap(p,x,y,s,c,b=VARS){p.save();p.translate(x,y);const r=s*.38;p.fillStyle='#10152a55';p.beginPath();p.ellipse(-s*.05,s*.19,r*1.03,r*.92,0,0,7);p.fill();disc(p,0,r,s*.13,flans(c,b),b);face(p,0,r,c,0,b);p.restore()}
function drawSpool(p,x,y,s,c,fill,ph,b=VARS,edge){p.save();p.translate(x,y);const r=s*.38,cy=-s*.17,by=s*.25,th=s*.075,f=flans(c,b);
 p.fillStyle='#10152a55';p.beginPath();p.ellipse(-s*.07,by+s*.16,r*1.06,r*.92,0,0,7);p.fill();
 if(edge){p.fillStyle='#10152a';for(const q of[cy,cy+th,by,by+th]){p.beginPath();p.ellipse(0,q,r+s*.03,r*FLAT+s*.03,0,0,7);p.fill()}}
 disc(p,by,r*.98,th,f,b);p.fillStyle='#10152a44';p.beginPath();p.ellipse(0,by,r*.8,r*.8*FLAT,0,0,7);p.fill();
 const w0=r*(.44+.52*fill),N=5,sp=(by-cy-th*.4)/N;
 for(let i=N-1;i>=0;i--){const q=b.next&&i>2?b.next:c,yy=cy+th*.6+i*sp,w=w0*(i===0||i===N-1?.97:1);p.fillStyle=shade(q,.46);p.beginPath();p.ellipse(0,yy+sp*.5,w,w*FLAT,0,0,7);p.fill();const g=p.createLinearGradient(-w,0,w,0);g.addColorStop(0,shade(q,.8));g.addColorStop(.3,shade(q,1.28));g.addColorStop(.6,q);g.addColorStop(1,shade(q,.6));p.fillStyle=g;p.beginPath();p.ellipse(0,yy+sp*.24,w*.99,w*FLAT*.98,0,0,7);p.fill();
  if(fill>.02){p.strokeStyle=shade(q,1.45);p.lineWidth=s*.013;p.lineCap='butt';p.globalAlpha=.65;p.setLineDash([s*.03,s*.045]);p.lineDashOffset=-ph*w+i*s*.03;p.beginPath();p.ellipse(0,yy+sp*.05,w*.97,w*FLAT*.98,0,.15,Math.PI-.15);p.stroke();p.setLineDash([]);p.globalAlpha=1}}
 p.fillStyle='#10152a40';p.beginPath();p.ellipse(0,cy+th*1.7,w0*.98,w0*FLAT*.96,0,0,7);p.fill();
 disc(p,cy,r,th,f,b);face(p,cy,r,c,ph,b);p.restore()}
/* Kuyruktaki engellerin çizimi */
function buzCiz(p,x,y,w,h){p.save();p.translate(x,y);const q=[[-w,-h*.7],[-w*.55,-h],[w*.5,-h*.95],[w,-h*.55],[w*.95,h*.6],[w*.5,h],[-w*.6,h*.95],[-w*.96,h*.5]];p.beginPath();q.forEach(([a,b],i)=>i?p.lineTo(a,b):p.moveTo(a,b));p.closePath();const g=p.createLinearGradient(-w,-h,w,h);g.addColorStop(0,'#f2fdffd8');g.addColorStop(.45,'#9adcf7a8');g.addColorStop(1,'#4fa8e0c0');p.fillStyle=g;p.fill();p.strokeStyle='#fff';p.lineWidth=2;p.stroke();p.globalAlpha=.75;p.lineWidth=1.500;p.beginPath();p.moveTo(-w*.55,-h);p.lineTo(-w*.3,-h*.4);p.lineTo(-w,-h*.1);p.moveTo(-w*.3,-h*.4);p.lineTo(w*.5,-h*.95);p.moveTo(w*.95,h*.6);p.lineTo(w*.45,h*.4);p.lineTo(w*.5,h);p.stroke();p.fillStyle='#fff';p.globalAlpha=.8;p.beginPath();p.moveTo(-w*.8,-h*.6);p.lineTo(-w*.5,-h*.8);p.lineTo(-w*.62,-h*.2);p.closePath();p.fill();p.restore()}
/* Tek zincir halkası: yan yana gelen halkalar sırayla önden (halka) ve yandan (ince) görünür. */
function halkaCiz(p,x,y,a,r,yan){p.save();p.translate(x,y);p.rotate(a);const w=yan?r*.98:r*1.12,h=yan?r*.2:r*.66,g=p.createLinearGradient(0,-h-r*.3,0,h+r*.3);g.addColorStop(0,'#ffffff');g.addColorStop(.28,'#dfe6f0');g.addColorStop(.52,'#8f9bb0');g.addColorStop(.74,'#c9d2e0');g.addColorStop(1,'#5d687e');
 p.lineCap='round';p.strokeStyle='#1a2036';p.lineWidth=r*.74;p.beginPath();p.ellipse(0,0,w,h,0,0,7);p.stroke();p.strokeStyle=g;p.lineWidth=r*.48;p.beginPath();p.ellipse(0,0,w,h,0,0,7);p.stroke();
 p.strokeStyle='#ffffffe0';p.lineWidth=r*.13;p.beginPath();p.ellipse(0,-r*.1,w,h,0,3.500,5.100);p.stroke();p.restore()}
/* Makaranın belini saran kısa zincir: bağlantı zinciri bunun uçlarından çıkar. Sayının altında kalır. (96x112 makara alanı) */
const BEL={on:[17,57,79,57,17],arka:[19,46,77,46,27]};
function belHalkalari(on){const[ax,ay,bx,by,s]=BEL[on?'on':'arka'];return egriHalkalar(ax,ay,(ax+bx)/2,(ay+by)/2+s,bx,by,8.600)}
/* Eğri boyunca eşit aralıklı halkalar: yol uzadıkça halka eklenir, kısaldıkça azalır. */
function egriHalkalar(ax,ay,mx,my,bx,by,ara,bas=1,son=1){const N=40,yol=[0],P0=[];for(let i=0;i<=N;i++){const t=i/N,u=1-t,x=u*u*ax+2*u*t*mx+t*t*bx,y=u*u*ay+2*u*t*my+t*t*by;P0.push([x,y]);if(i)yol.push(yol[i-1]+Math.hypot(x-P0[i-1][0],y-P0[i-1][1]))}
 const u=yol[N],n=Math.max(2,Math.round(u/ara)),c=[];for(let k=0,j=1;k<=n;k++){const f=k/n;if(f>bas&&f<son)continue;const d=u*f;while(j<N&&yol[j]<d)j++;const a=P0[j-1],b=P0[j],g=(d-yol[j-1])/((yol[j]-yol[j-1])||1);c.push([a[0]+(b[0]-a[0])*g,a[1]+(b[1]-a[1])*g,Math.atan2(b[1]-a[1],b[0]-a[0]),k%2===1])}return c}
const halkaResim=new Map();
/* Halkalar bir kez çizilip saklanır, zincir her karede bunlardan dizilir. */
function halkaBas(p,x,y,a,r,yan){const k=r+'_'+yan;let q=halkaResim.get(k);if(!q){q=document.createElement('canvas');q.width=q.height=Math.ceil(r*4*3);const h=q.getContext('2d');h.scale(3,3);halkaCiz(h,r*2,r*2,0,r,yan);halkaResim.set(k,q)}p.save();p.translate(x,y);p.rotate(a);p.drawImage(q,-r*2,-r*2,r*4,r*4);p.restore()}
function zincirDiz(p,H,r){p.save();p.globalAlpha=.34;p.strokeStyle='#0b1020';p.lineWidth=r*1.5;p.lineCap=p.lineJoin='round';p.setLineDash([]);p.beginPath();let once=null;for(const[x,y]of H){if(!once||Math.hypot(x-once[0],y-once[1])>r*4)p.moveTo(x-2,y+6);else p.lineTo(x-2,y+6);once=[x,y]}p.stroke();p.restore();for(const yan of[false,true])for(const h of H)if(h[3]===yan)halkaBas(p,h[0],h[1],h[2],r,yan)}
function zincirCiz(p,on,c){zincirDiz(p,belHalkalari(on),5.600);
 // bağlantı noktası: aynı gruptaki makaralarda aynı renk
 const x=on?76:75,y=on?90:70;p.fillStyle='#1a2036';p.beginPath();p.arc(x,y,9.500,0,7);p.fill();p.fillStyle='#fff';p.beginPath();p.arc(x,y,7.900,0,7);p.fill();const g=p.createRadialGradient(x-2,y-2.500,.5,x,y,6.500);g.addColorStop(0,shade(c,1.6));g.addColorStop(.5,c);g.addColorStop(1,shade(c,.72));p.fillStyle=g;p.beginPath();p.arc(x,y,6.200,0,7);p.fill()}
function kilitCiz(p,x,y,w,c){p.save();p.translate(x,y);for(const[l,k]of[[w*.44,'#1c2138'],[w*.24,'#dfe6f5']]){p.strokeStyle=k;p.lineWidth=l;p.beginPath();p.arc(0,-w*.35,w*.46,Math.PI,0);p.lineTo(w*.46,0);p.moveTo(-w*.46,-w*.35);p.lineTo(-w*.46,0);p.stroke()}p.fillStyle='#1c2138';p.beginPath();p.roundRect(-w*.86,-w*.3,w*1.72,w*1.36,w*.3);p.fill();const g=p.createLinearGradient(-w,0,w,w);g.addColorStop(0,shade(c,1.4));g.addColorStop(1,shade(c,.85));p.fillStyle=g;p.beginPath();p.roundRect(-w*.74,-w*.19,w*1.48,w*1.13,w*.22);p.fill();p.fillStyle='#1c2138';p.beginPath();p.arc(0,w*.24,w*.17,0,7);p.fill();p.fillRect(-w*.07,w*.24,w*.14,w*.4);p.restore()}
const ZINCIR_RENK=['#ff4f6d','#25c98f','#ffb01f','#5b7bff','#c45cf0','#2fc4e8'];
const zincirRengi=o=>ZINCIR_RENK[(Number(String(o.chainGroupId).split('-Z')[1])-1)%ZINCIR_RENK.length];
const zincirSprites=new Map();
function zincirSprite(on,c){const k=on+c;if(!zincirSprites.has(k)){const q=document.createElement('canvas');q.width=240;q.height=280;const p=q.getContext('2d');p.scale(2.5,2.5);zincirCiz(p,on,c);zincirSprites.set(k,q.toDataURL('image/png'))}return zincirSprites.get(k)}
const sprites=new Map();
function sprite(o,on,buz,kilit){const c=L.palette[o.c],b=bicim(o),giz=o.gizli&&!on,k=[c,b.buyuk,b.altin,b.next,b.skin,on,giz,buz,kilit!=null?L.palette[kilit]:''].join();if(!sprites.has(k)){if(sprites.size>260)sprites.clear();const q=document.createElement('canvas');q.width=240;q.height=280;const p=q.getContext('2d');p.scale(2.5,2.5);
  if(giz)drawCap(p,48,36,72,'#6f7896',{skin:'klasik'});else on?drawSpool(p,48,48,72,c,.1,0,b,true):drawCap(p,48,36,72,c,b);
  if(b.altin&&!giz){p.fillStyle='#fff6c0';for(const[x,y,r]of[[74,20,6],[24,56,4.500]]){p.beginPath();p.moveTo(x,y-r);p.quadraticCurveTo(x,y,x+r,y);p.quadraticCurveTo(x,y,x,y+r);p.quadraticCurveTo(x,y,x-r,y);p.quadraticCurveTo(x,y,x,y-r);p.fill()}}
  const cy=on?50:42;if(buz)buzCiz(p,48,cy,36,on?42:33);if(kilit!=null)kilitCiz(p,48,cy+4,19,L.palette[kilit]);
  sprites.set(k,q.toDataURL('image/png'))}return sprites.get(k)}

/* ================= Bağlantı zinciri =================
   Aynı chainGroupId taşıyan iki makarayı birbirine bağlar. Uçlar makaraları izler; ortası yay gibi sallanır.
   Kuyruktaki makaraların arkasında çizilir, sayıları kapatmaz. */
const Zincir=(()=>{const D=new Map();let el=null,iz='',son=[];
 const uc=(e,on,yon)=>{const r=e.getBoundingClientRect(),[ax,ay,bx,by]=BEL[on?'on':'arka'];return[r.left+r.width/2+((yon>0?bx:ax)-48),r.top+(yon>0?by:ay)]};
 function ciftler(){const g=new Map(),pos=[0,0,0,0];for(const o of R.rack){const on=pos[o.q]++===0;if(o.chainGroupId!=null){if(!g.has(o.chainGroupId))g.set(o.chainGroupId,[]);g.get(o.chainGroupId).push([o,on])}}return g}
 function hesapla(t,dt){const g=ciftler();for(const k of D.keys())if(!g.has(k))D.delete(k);son=[];
  for(const[k,v]of g){if(v.length<2)continue;const ea=rackEls.get(v[0][0].id),eb=rackEls.get(v[1][0].id);if(!ea||!eb)continue;let A=v[0],B=v[1],a=ea,b=eb;if(A[0].q>B[0].q){[A,B]=[B,A];[a,b]=[eb,ea]}
   const p=uc(a,A[1],1),q=uc(b,B[1],-1),u=Math.hypot(q[0]-p[0],q[1]-p[1]),hx=(p[0]+q[0])/2,hy=(p[1]+q[1])/2+Math.min(46,14+u*.13);let s=D.get(k);if(!s)D.set(k,s={x:hx,y:hy,vx:0,vy:0,t0:-1e9,tit:-1e9});
   const h=Math.min(.033,dt/1000);if(P.ayar.sade){s.x=hx;s.y=hy;s.vx=s.vy=0}else for(let i=0;i<2;i++){s.vx+=((hx-s.x)*150-s.vx*7)*h/2;s.vy+=((hy-s.y)*150-s.vy*7)*h/2;s.x+=s.vx*h/2;s.y+=s.vy*h/2}
   const z=(t-s.tit)/320,dy=z>=0&&z<1?Math.sin(z*38)*(1-z)*9:0,f=clamp((t-s.t0)/420)/2;if(t<s.t0)continue;son.push({k,H:egriHalkalar(p[0],p[1],s.x,s.y+dy,q[0],q[1],9,f<.5?f:1,f<.5?1-f:1),renk:zincirRengi(A[0])})}
  return son}
 function ciz(t,dt){if(!el){el=document.createElement('canvas');el.className='zkat';$('rack').insertBefore(el,$('rack').firstChild)}const L0=hesapla(t,dt),y=L0.map(z=>z.k+z.H.map(h=>(h[0]*2|0)+','+(h[1]*2|0)).join()).join(';')+vurgu;if(y===iz)return;iz=y;
  const r=$('rack').getBoundingClientRect(),d=Math.min(2,window.devicePixelRatio||1),w=Math.round(r.width*d),h=Math.round(r.height*d);if(el.width!==w||el.height!==h){el.width=w;el.height=h}const p=el.getContext('2d');p.setTransform(1,0,0,1,0,0);p.clearRect(0,0,w,h);p.setTransform(d,0,0,d,-r.left*d,-r.top*d);
  for(const z of L0){if(vurgu===z.k){p.save();p.globalAlpha=.75;p.strokeStyle=z.renk;p.lineWidth=17;p.lineCap=p.lineJoin='round';p.beginPath();z.H.forEach((q,i)=>i?p.lineTo(q[0],q[1]):p.moveTo(q[0],q[1]));p.stroke();p.restore()}zincirDiz(p,z.H,6)}}
 /* Ekranda o an görünen bütün halkalar (bağlantı + iki makaranın beli): kırılma animasyonu için */
 function halkalar(k,uyeler){const c=[...(son.find(z=>z.k===k)?.H||[])];for(const o of uyeler){const e=rackEls.get(o.id);if(!e)continue;const r=e.getBoundingClientRect();for(const h of belHalkalari(true))c.push([r.left+r.width/2-48+h[0],r.top+h[1],h[2],h[3]])}return c}
 return{ciz,halkalar,titret:k=>{const s=D.get(k);if(s)s.tit=now()},kur:(k,t)=>{D.delete(k);hesapla(now(),16);const s=D.get(k);if(s)s.t0=now()+t},sifirla:()=>{D.clear();iz='';son=[]},son:()=>son}})();

/* ================= Efekt katmanı ================= */
const fx=(()=>{const el=$('fx'),g=el.getContext('2d');let views=new Map(),keep=new Map(),ghosts=[],bits=[],slots=[],loom={left:0,top:0,width:1,height:1,bottom:1},scoreAt={x:0,y:0},vw=1,vh=1,dpr=1,combo=0,lastDone=0,serial=0,gained=0,gainT=0;
 const strands=Array.from({length:120},()=>({v:null,c:0,k:0,out:false}));
 const mid=r=>({x:r.left+r.width/2,y:r.top+r.height/2,h:r.height,w:r.width});
 function measure(){vw=window.innerWidth;vh=window.innerHeight;dpr=Math.min(2,window.devicePixelRatio||1);if(el.width!==Math.round(vw*dpr)||el.height!==Math.round(vh*dpr)){el.width=Math.round(vw*dpr);el.height=Math.round(vh*dpr)}
  slots=[...$('tray').children||[]].filter(e=>!e.dataset.kilit).map(e=>mid(e.getBoundingClientRect()));loom=$('loom').getBoundingClientRect();scoreAt=mid($('starIcon').getBoundingClientRect());
  S.tray.forEach((o,i)=>{const s=slots[i];if(s&&!views.has(o.id))views.set(o.id,mk(o,s.x,s.y))})}
 const mk=(o,x,y)=>({o,x,y,ph:0,fill:1-o.n/o.cap,land:0,pop:-1e4,pull:0});
 const size=o=>(slots[0]?slots[0].w*1.24:66)*(o.grade>1?1.2+.08*(o.grade-2):1);
 function rackPos(id){const b=document.querySelector('.spool[data-id="'+id+'"]');return b?{...mid(b.getBoundingClientRect())}:null}
 function launch(o,from){const v=mk(o,from?from.x:0,from?from.y:0);v.from=from;v.t0=now();v.land=from?v.t0+330:0;views.set(o.id,v)}
 const add=b=>{if(bits.length<(P.ayar.sade?60:340))bits.push(b)};
 function burst(x,y,c,n,o={}){if(P.ayar.sade)n=Math.ceil(n/4);for(let i=0;i<n;i++){const a=o.up?-Math.PI/2+(Math.random()-.5)*(o.spread||1.6):Math.random()*6.28,s=(o.speed||180)*(.35+Math.random()*.8);add({k:o.k||'dot',x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,g:o.g??420,c:Array.isArray(c)?c[i%c.length]:c,r:(o.r||4)*(.6+Math.random()*.7),t:0,d:(o.d||.6)*(.7+Math.random()*.6),a:Math.random()*6,va:(Math.random()-.5)*12})}}
 const ring=(x,y,c,r=70,d=.45)=>add({k:'ring',x,y,vx:0,vy:0,g:0,c,r,t:0,d,a:0,va:0});
 const text=(s,x,y,c='#fff',r=24,d=1,vy=-46)=>bits.push({k:'text',s,x:clamp(x,s.length*r*.27+10,vw-s.length*r*.27-10),y,vx:0,vy,g:0,c,r,t:0,d,a:0,va:0});
 function bump(){const b=$('score');b.classList.remove('bump');void b.offsetWidth;b.classList.add('bump')}
 function gain(n,t){gained+=n*10;sfx.tick(t);if(t-gainT>420){gainT=t;const act=S.tray.filter(o=>views.get(o.id)?.pull>.5),c=act.length?shade(L.palette[act[Math.floor(Math.random()*act.length)].c],1.45):'#ffe7a0';text('+'+gained.toLocaleString('tr-TR'),scoreAt.x+30+Math.random()*70,loom.top+62+Math.random()*24,c,17,.75,-52);gained=0;bump();
   if(Math.random()<.6&&strands.some(s=>s.k>.5&&!s.out)){const xs=strands.map((s,x)=>s.k>.5&&!s.out?x:-1).filter(x=>x>=0),x=xs[Math.floor(Math.random()*xs.length)];burst(loom.left+(x+.5)/L.W*loom.width,loom.bottom,shade(L.palette[strands[x].c],1.3),4,{speed:60,g:160,r:2.6,d:.6})}}}
 function done(o,j){const v=views.get(o.id);views.delete(o.id);if(!v)return;const t=now();combo=t-lastDone<2600?combo+1:0;lastDone=t;v.fill=1;v.gone=true;ghosts.push({v,k:'done',t0:t,x:v.x,y:v.y,c:L.palette[o.c],b:bicim(o),s:size(o)});
  const c=L.palette[o.c];burst(v.x,v.y,[c,shade(c,1.4),'#fff'],16,{k:'star',speed:230,r:7,d:.7});ring(v.x,v.y,'#fff',58);text(['Güzel!','Süper!','Harika!','Muhteşem!','Efsane!'][Math.min(4,combo)],v.x,v.y-46,'#ffe04a',24+Math.min(4,combo)*2);sfx.done(Math.min(3,combo));buzz(22);if(o.altin){text('+'+AYAR.altin.altinMakara+' altın',v.x,v.y-74,'#ffd84a',20,1.3);burst(v.x,v.y,['#ffd84a','#fff3b0','#f0a81c'],22,{k:'star',speed:300,r:8,d:.9})}}
 function merge(gs,made,first){const t=now(),s=slots[first]||{x:0,y:0};let start=t;gs.forEach(o=>{const v=views.get(o.id);if(!v)return;keep.set(o.id,v);views.delete(o.id);v.gone=true;start=Math.max(start,v.land||0)});
  gs.forEach(o=>{const f=keep.get(o.id);if(f)ghosts.push({v:f,k:'merge',t0:t,land:start,end:start+300,x:f.x,y:f.y,to:s,c:L.palette[o.c],b:bicim(o),s:size(o)})});
  const v=mk(made,s.x,s.y);v.land=start+300;v.hide=start+290;v.boom=true;views.set(made.id,v)}
 function boom(v){const c=L.palette[v.o.c];ring(v.x,v.y,'#fff',95);ring(v.x,v.y,shade(c,1.3),70,.6);burst(v.x,v.y,[c,'#ffe04a','#fff'],28,{k:'star',speed:320,r:9,d:.8});text('Birleşti! +100',v.x,v.y-56,'#ffe04a',23,1.2);sfx.merge();buzz([20,30,35]);if(!P.ayar.sade){const f=$('frame');f.classList.remove('shake');void f.offsetWidth;f.classList.add('shake')}}
 function firework(x,y,c){ring(x,y,c,110,.6);burst(x,y,[c,'#fff6c8',shade(c,1.4)],P.ayar.sade?8:46,{k:'spark',speed:330,g:150,r:3.6,d:1.05})}
 function win(){strands.forEach(s=>{s.v=null;s.k=0});el.classList.add('top');sfx.win();buzz([30,50,30,50,80]);const id=++serial,cols=[...L.palette,'#ffe04a','#fff'];
  for(let i=0;i<9;i++)setTimeout(()=>{if(id!==serial||!R.bitti)return;firework(vw*(i%2?.12+Math.random()*.25:.63+Math.random()*.25),vh*(.1+Math.random()*.3),['#ffd84a','#ff7a5c','#5fe3c8','#7fb7ff'][i%4]);burst(vw*(i%2?.1:.9),vh*.62,cols,16,{k:'conf',up:1,speed:760,g:640,r:7,d:2,spread:.9})},i*330)}
 function reset(){views=new Map();keep=new Map();ghosts=[];bits=[];combo=0;gained=0;serial++;el.classList.remove('top');strands.forEach(s=>{s.k=0;s.v=null})}
 function outline(s,x,y,r,c='#fff'){g.font='800 '+r+'px "Baloo 2",system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=r*.3;g.strokeStyle='#141a30';g.strokeText(s,x,y);g.fillStyle=c;g.fillText(s,x,y)}
 function starPath(r){g.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,q=i%2?r*.46:r;g.lineTo(Math.cos(a)*q,Math.sin(a)*q)}g.closePath()}
 /* İp demeti: açıkta olan her sütundan makaraya bir ip iner; yan yana ipler kumaş gibi görünür. */
 function threads(t,dt){const byColor=new Map();S.tray.forEach(o=>{const v=views.get(o.id);if(!v||t<v.land)return;if(!byColor.has(o.c))byColor.set(o.c,[]);byColor.get(o.c).push(v)});
  const groups=new Map(),cw=loom.width/L.W,y0=loom.bottom-1;
  for(let x=0;x<L.W;x++){const s=strands[x],h=S.heights[x],c=h>=0&&sutunAcik(L,S.heights,x)?L.cells[x][h]:-1,list=byColor.get(c),want=list?list[Math.floor(x*list.length/L.W)]:null;
   if(want){if(s.v!==want){if(s.k>0&&!s.out&&s.c===c&&s.v)s.v=want;else{s.v=want;s.c=c;s.k=.12;s.out=false}}else if(s.out){s.out=false}s.k=Math.min(1,s.k+dt/150)}
   else if(s.v){if(!s.out){s.out=true}s.k-=dt/190;if(s.k<=0){s.k=0;s.v=null;s.out=false}}
   if(s.v&&s.k>0){const key=s.v;let q=groups.get(key);if(!q)groups.set(key,q={c:s.c,xs:[]});q.c=s.out?q.c:s.c;q.xs.push(x)}}
  for(const[v,q]of groups){const n=q.xs.length,c=L.palette[q.c],R=size(v.o)*.36,ey=v.y-R*.55,path=new Path2D(),H0=ey-y0,spread=Math.min(1,.18+n/26);
   v.want=true;
   q.xs.forEach((x,i)=>{const s=strands[x],px=loom.left+(x+.5)*cw,ex=v.x+(n>1?(i/(n-1)*2-1):0)*R*.8*spread,w=P.ayar.sade?0:Math.sin(t/110+x*.23)*3.2;
    let a=[px,y0],b=[px+w*.4,y0+H0*.5],d=[ex+(px-ex)*.42+w,y0+H0*.42+Math.min(26,Math.abs(px-ex)*.12)],e=[ex,ey];const L=(m,o,k)=>[m[0]+(o[0]-m[0])*k,m[1]+(o[1]-m[1])*k];
    if(s.k<1){const k=s.out?1-s.k:s.k,ab=L(a,b,k),bd=L(b,d,k),de=L(d,e,k),abd=L(ab,bd,k),bde=L(bd,de,k),m=L(abd,bde,k);if(s.out){a=m;b=bde;d=de}else{b=ab;d=abd;e=m}}
    path.moveTo(a[0],a[1]);path.bezierCurveTo(b[0],b[1],d[0],d[1],e[0],e[1])});
   const lw=n<4?Math.max(cw,3.400):cw;g.lineCap='round';g.lineJoin='round';
   g.save();g.translate(3,7);g.strokeStyle='#10152a30';g.lineWidth=lw*1.3;g.stroke(path);g.restore();
   g.strokeStyle=shade(c,.6);g.lineWidth=lw*1.28;g.stroke(path);g.strokeStyle=c;g.lineWidth=lw*.86;g.stroke(path);
   g.lineCap='butt';g.setLineDash([2.600,2.600]);g.lineDashOffset=-t/14;g.strokeStyle=shade(c,1.36);g.lineWidth=lw*.4;g.stroke(path);g.setLineDash([])}}
 function draw(t,dt){g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,vw,vh);const d=dt/1000;
  S.tray.forEach((o,i)=>{const v=views.get(o.id),p=slots[i];if(!v||!p)return;v.want=false;
   if(t<v.land&&v.from){const a=clamp((t-v.t0)/(v.land-v.t0)),e=easeOut(a);v.x=v.from.x+(p.x-v.from.x)*e;v.y=v.from.y+(p.y-v.from.y)*e-Math.sin(a*Math.PI)*26;v.air=Math.sin(a*Math.PI)}
   else{if(v.from){v.from=null;v.air=0;v.pop=t;v.x=p.x;v.y=p.y;sfx.land();burst(p.x,p.y+16,'#d7def2',8,{speed:120,g:60,r:3,d:.4})}const k=1-Math.exp(-dt/60);v.x+=(p.x-v.x)*k;v.y+=(p.y-v.y)*k}
   if(v.boom&&t>=v.hide){v.boom=false;v.pop=t;boom(v)}
   v.fill+=(1-o.n/o.cap-v.fill)*(1-Math.exp(-dt/90));keep.set(o.id,v)});
  if(keep.size>16)for(const k of keep.keys())if(!S.tray.some(o=>o.id===k)){keep.delete(k);if(keep.size<=16)break}
  threads(t,dt);
  S.tray.forEach(o=>{const v=views.get(o.id);if(!v||(v.hide&&t<v.hide))return;const act=v.want;v.pull+=((act?1:0)-v.pull)*(1-Math.exp(-dt/80));v.ph+=d*9*v.pull;
   const s=size(o),a=clamp((t-v.pop)/300),b=a<1?Math.sin(a*Math.PI*2.500)*(1-a)*.24:0,w=P.ayar.sade?0:Math.sin(t/44)*.022*v.pull,z=1+(v.air||0)*.25;
   g.save();g.translate(v.x,v.y-s*.1);g.scale(z*(1+b+w),z*(1-b-w));drawSpool(g,0,0,s,L.palette[o.c],clamp(v.fill),v.ph,bicim(o));g.restore();
   outline(o.n,v.x,v.y-s*.27*z,Math.round(s*(o.n>999?.23:.27)))});
  ghosts=ghosts.filter(q=>{if(q.k==='merge'){const a=clamp((t-q.land)/(q.end-q.land));if(t>=q.end)return false;let x=q.x,y=q.y;if(q.v.from&&t<q.land){const b=clamp((t-q.v.t0)/(q.land-q.v.t0));x=q.v.from.x+(q.to.x-q.v.from.x)*b*.85;y=q.v.from.y+(q.to.y-q.v.from.y)*b*.85;q.x=x;q.y=y}const e=a*a;x+=(q.to.x-x)*e;y+=(q.to.y-y)*e-Math.sin(a*Math.PI)*30;drawSpool(g,x,y-q.s*.1,q.s,q.c,clamp(q.v.fill),q.v.ph,q.b);return true}
   const a=(t-q.t0)/760;if(a>=1){bump();burst(scoreAt.x,scoreAt.y,'#ffe04a',6,{k:'star',speed:110,r:6,d:.4});return false}
   const h=clamp(a/.34),e=clamp((a-.34)/.66),m=e*e*(3-2*e),x=q.x+(scoreAt.x-q.x)*m-Math.sin(m*Math.PI)*50,y=q.y+(scoreAt.y-q.y)*m-Math.sin(h*Math.PI/2)*16*(1-m);if(e>0&&!P.ayar.sade)add({k:'star',x,y,vx:(Math.random()-.5)*50,vy:40,g:80,c:shade(q.c,1.3),r:5,t:0,d:.4,a:0,va:5});
   g.save();g.translate(x,y);g.rotate(m*5);const z=(1+Math.sin(h*Math.PI)*.22)*(1-m*.72);g.scale(z,z);drawSpool(g,0,0,q.s,q.c,1,q.v.ph+a*8,q.b);g.restore();return true});
  bits=bits.filter(p=>{p.t+=d;if(p.t>=p.d)return false;const a=p.t/p.d;p.vy+=p.g*d;if(p.k==='conf'){p.vx*=.985;p.vy=Math.min(p.vy,190)}if(p.k==='spark'){p.vx*=.965;p.vy*=.975}p.x+=p.vx*d;p.y+=p.vy*d;p.a+=p.va*d;
   if(p.k==='text'){const z=a<.2?easeBack(a/.2):1;g.globalAlpha=a>.7?(1-a)/.3:1;g.save();g.translate(p.x,p.y);g.scale(z,z);outline(p.s,0,0,p.r,p.c);g.restore()}
   else if(p.k==='halka'){g.globalAlpha=a>.7?(1-a)/.3:1;if(p.yarim){g.save();g.translate(p.x,p.y);g.rotate(p.a);g.beginPath();g.rect(-20,-20,20,40);g.clip();halkaCiz(g,0,0,0,p.r,false);g.restore()}else halkaCiz(g,p.x,p.y,p.a,p.r,p.yan)}
   else if(p.k==='ring'){g.globalAlpha=(1-a)*.85;g.strokeStyle=p.c;g.lineWidth=9*(1-a)+1;g.beginPath();g.arc(p.x,p.y,p.r*easeOut(a),0,7);g.stroke()}
   else if(p.k==='spark'){g.globalAlpha=1-a*a;g.strokeStyle=p.c;g.lineWidth=p.r*(1-a*.6);g.lineCap='round';g.beginPath();g.moveTo(p.x,p.y);g.lineTo(p.x-p.vx*.05,p.y-p.vy*.05);g.stroke()}
   else{g.globalAlpha=a>.6?(1-a)/.4:1;g.fillStyle=p.c;g.save();g.translate(p.x,p.y);g.rotate(p.a);if(p.k==='star'){starPath(p.r*(1-a*.6));g.fill()}else if(p.k==='conf'){g.scale(1,Math.cos(p.a*1.7));g.fillRect(-p.r*.6,-p.r,p.r*1.2,p.r*2)}else{g.beginPath();g.arc(0,0,p.r*(1-a*.5),0,7);g.fill()}g.restore()}
   g.globalAlpha=1;return true})}
 /* Zincir kırılması: her halka bulunduğu yerden kopar, bir kısmı ortadan ayrılır, düşerek kaybolur. H: ekran konumlu halkalar */
 const zincirKir=(H,c)=>{const cx=H.reduce((s,h)=>s+h[0],0)/(H.length||1);H.forEach(([x,y,a,yan],i)=>{if(P.ayar.sade&&i%3)return;const par=!yan&&i%3===0;for(let k=0;k<(par?2:1);k++)bits.push({k:'halka',yarim:par,yan,x,y,vx:(x-cx)*.9+(Math.random()-.5)*230+(k?45:0),vy:-90-Math.random()*190,g:980,c,r:5.800,t:0,d:.75+Math.random()*.4,a:a+k*Math.PI,va:(Math.random()-.5)*22});if(i%5===0)burst(x,y,['#ffffff','#ffe9a8','#cfd8e8'],4,{k:'spark',speed:240,g:300,r:2.4,d:.32})});sfx.zincir();buzz([18,22,30])};
 const buzKir=id=>{const p=rackPos(id);if(p){burst(p.x,p.y,['#d8f5ff','#8fdcff','#fff'],20,{k:'star',speed:240,r:7,d:.7});sfx.buz()}};
 return{yer:id=>{const v=views.get(id)||keep.get(id);return v?{x:v.x,y:v.y}:null},rackUst:()=>$('rack').getBoundingClientRect().top,zincirKir,buzKir,burst,scoreAt:()=>scoreAt,measure,rackPos,launch,gain,done,merge,win,reset,draw,busy:o=>{const v=views.get(o.id);return!!v&&now()<v.land}}
})();

