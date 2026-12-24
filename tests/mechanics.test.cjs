const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const html=fs.readFileSync(path.join(__dirname,'../app/src/main/assets/index.html'),'utf8');
const script=html.match(/<script>([\s\S]*?)<\/script>/)[1];
function load(storage=new Map()){
 const noop=()=>{},grad=()=>({addColorStop:noop});
 const cx=new Proxy({createLinearGradient:grad,createRadialGradient:grad},{get:(t,p)=>t[p]??noop,set:(t,p,v)=>(t[p]=v,true)});
 const makeEl=()=>({hidden:true,innerHTML:'',textContent:'',style:{},dataset:{},children:[],classList:{add:noop,remove:noop,toggle:noop},parentElement:{setAttribute:noop},querySelector:()=>null,querySelectorAll:()=>[],setAttribute:noop,appendChild:noop,remove:noop,getBoundingClientRect:()=>({left:0,top:0,width:0,height:0,bottom:0}),getContext:()=>cx,toDataURL:()=>'',width:0,height:0});
 const elems=new Map();
 const document={getElementById:id=>{if(!elems.has(id))elems.set(id,makeEl());return elems.get(id)},createElement:makeEl,querySelector:()=>null,addEventListener:noop};
 const window={addEventListener:noop},localStorage={getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)};
 vm.runInContext(script,vm.createContext({document,window,localStorage,location:{search:'?test=1'},navigator:{},requestAnimationFrame:noop,performance:{now:()=>0},setTimeout:noop,clearTimeout:noop,console}));
 window.IPLIK_TEST.closeDialog();return window.IPLIK_TEST}
const settle=a=>{let k=0;while(a.step(0))if(++k>5000)throw Error('step stalled');a.checkStatus()};
function invariant(s){assert.equal(s.rack.concat(s.tray).reduce((a,o)=>a+o.n,0),s.left);assert.ok(s.tray.length<=s.maxSlots);assert.ok(s.rack.concat(s.tray).every(o=>o.n>0&&o.cap>=o.n));}
const api=load();
const counts=[];
for(let level=1;level<=40;level++){
 api.setScore(0);api.init(level);const order=api.solution();counts.push(order.length);
 for(const id of order){let s=api.state();invariant(s);assert.ok(s.fronts.includes(id),'çözüm makarası kuyruğun önünde değil: bölüm '+level);
  api.select(id);settle(api);assert.equal(api.state().isStuck,false,'çözüm yolu tıkandı: bölüm '+level)}
 const end=api.state();invariant(end);assert.equal(end.left,0,'bölüm '+level);assert.equal(end.isWon,true)}
// Yalnızca kuyruğun önü seçilebilir.
api.init(1);let s=api.state();const behind=s.rack.find(o=>!s.fronts.includes(o.id));api.select(behind.id);assert.equal(api.state().tray.length,0);
// Üçlü birleşme, geri alma ve ek yuva.
api.setScore(0);api.init(1);s=api.state();const c=s.rack.find(o=>s.rack.filter(p=>p.c===o.c).length>=3).c,same=s.rack.filter(o=>o.c===c).slice(0,3);same.forEach(o=>api.select(o.id,true));
let m=api.state();assert.equal(m.tray.length,1);assert.equal(m.tray[0].grade,2);assert.equal(m.tray[0].n,same.reduce((a,o)=>a+o.n,0));assert.equal(m.score,100);invariant(m);
api.undo();assert.equal(api.state().tray.length,2);assert.equal(api.state().score,0);invariant(api.state());api.extra();assert.equal(api.state().maxSlots,6);api.extra();assert.equal(api.state().maxSlots,6);api.undo();assert.equal(api.state().maxSlots,5);
// Tıkanma: açıkta olmayan beş farklı renk/seviye tezgâhı doldurur.
let locked=0;for(let l=1;l<=10;l++){api.init(l);s=api.state();const pick=[],n={};for(const o of s.rack)if(!s.exposed.includes(o.c)&&(n[o.c]||0)<2&&pick.length<5){n[o.c]=(n[o.c]||0)+1;pick.push(o)}if(pick.length<5)continue;pick.forEach(o=>api.select(o.id,true));assert.equal(api.state().isStuck,true);api.undo();assert.equal(api.state().isStuck,false);locked++}
assert.ok(locked>0);
// Kayıt geri yükleme.
const storage=new Map(),a1=load(storage);a1.init(2);const first=a1.state().fronts[0];a1.select(first);const a2=load(storage);assert.equal(a2.state().level,2);assert.equal(a2.state().tray.length,1);assert.equal(a2.state().tray[0].id,first);invariant(a2.state());
// Eski (1.0) kayıttan bölüm ve puan taşınır.
const old=load(new Map([['iplik-atolyesi-v1',JSON.stringify({level:4,score:900,levelStartScore:700})]]));assert.equal(old.state().level,4);assert.equal(old.state().score,700);
console.log('PASS: 40 bölüm çözüldü, kuyruk, birleşme, geri alma, ek yuva, tıkanma ve kayıt. Makara sayısı '+Math.min(...counts)+'-'+Math.max(...counts));
