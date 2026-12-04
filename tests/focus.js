// Тесты Фокуса дня. Тихо: только упавшие.
const fs=require('fs'),vm=require('vm'),path=require('path');let ok=0,bad=0;
const t=(n,f)=>{try{f();ok++}catch(e){bad++;console.log('✗',n,'—',e.message)}};
const eq=(a,b)=>{if(JSON.stringify(a)!==JSON.stringify(b))throw new Error('ждали '+JSON.stringify(b)+', получили '+JSON.stringify(a))};
const SH=fs.readFileSync(path.join(__dirname,'..','shared/core.js'),'utf8'),m=SH.match(/\/\/ @@focus\n([\s\S]*?)(?=\n\/\/ @@|\s*$)/)[1];
const c={};vm.createContext(c);vm.runInContext("const occ=(e,d)=>(!e.rep||e.rep.t=='none')?(d==e.date?[e.st,e.en]:0):[e.st,e.en];"+m+";Object.assign(this,{focLv,focGet,focSet,focToggle,focSuggest,focAccept,focDay,focStats,focCarry,focScore});",c);
const F=c,D='2026-12-04',tk=(id,x)=>({id,kind:'task',date:D,st:'10:00',en:'11:00',pri:0,done:{},rep:{t:'none'},...x});
const mk=()=>({ev:[tk('a',{pri:2}),tk('b'),tk('c'),tk('d'),tk('e'),tk('f'),tk('g')],set:{}});
t('уровни по умолчанию 3, свои до 4 и чистка',()=>{eq(F.focLv({}).length,3);const L=F.focLv({fl:[1,2,3,4,5,6].map(i=>({id:'x',t:'T'+i,n:99,c:'bad'}))});eq(L.length,4);eq(new Set(L.map(x=>x.id)).size,4);eq(L[0].n,9);eq(L[0].c,'#2f6bff')});
t('1 уровень: ничего не ломается',()=>{const S=mk();S.set.fl=[{id:'z',t:'Фокус',n:1,c:'#111111'}];F.focSet(S,D,'z',['a','b']);eq(F.focGet(S,D),{z:['a']});eq(F.focSuggest(S,D).z,[])});
t('лимит слотов и toggle',()=>{const S=mk();['a','b','c'].forEach(i=>F.focToggle(S,D,'m',i));eq(F.focToggle(S,D,'m','d'),'full');eq(F.focToggle(S,D,'m','a'),'off');eq(F.focGet(S,D).m,['b','c'])});
t('задача живёт только в одном уровне',()=>{const S=mk();F.focSet(S,D,'m',['a','b']);F.focSet(S,D,'i',['a']);eq(F.focGet(S,D).m,['b']);eq(F.focGet(S,D).i,['a'])});
t('автоподбор: приоритет и просрочка выше, всё размещается по слотам',()=>{const S=mk();S.ev.push(tk('old',{date:'2026-12-01',pri:1}));const g=F.focSuggest(S,D);eq(g.m.slice(0,2),['old','a']);eq(g.m.length,3);eq(new Set(Object.values(g).flat()).size,Object.values(g).flat().length);eq(g.s.length,0)});
t('«принять всё» заполняет и зеркалит в top',()=>{const S=mk();F.focAccept(S,D,F.focSuggest(S,D));eq(F.focGet(S,D).m.length,3);eq(S.top[D].length,3)});
t('старый S.top читается как первый уровень',()=>{const S=mk();S.top={[D]:['a','zzz']};eq(F.focGet(S,D).m,['a'])});
t('прогресс и серия',()=>{const S=mk();F.focSet(S,D,'m',['a','b']);S.ev[0].done[D]=1;eq(F.focDay(S,D).dn,1);eq(F.focStats(S,D).streak,0);S.ev[1].done[D]=1;eq(F.focStats(S,D).streak,1);const p='2026-12-03';S.ev.push(tk('p',{date:p,done:{[p]:1}}));F.focSet(S,p,'m',['p']);eq(F.focStats(S,D).streak,2);eq(F.focStats(S,D,7).pct,100)});
t('перенос незакрытого на завтра в фокус',()=>{const S=mk();F.focSet(S,D,'m',['a','b']);S.ev[0].done[D]=1;eq(F.focCarry(S,D),1);eq(S.ev[1].date,'2026-12-05');eq(F.focGet(S,'2026-12-05').m,['b'])});
t('удалённая задача пропадает из фокуса',()=>{const S=mk();F.focSet(S,D,'m',['a']);S.ev=S.ev.slice(1);eq(F.focGet(S,D).m,[])});
console.log(`focus: ${ok} ок, ${bad} ошибок`);process.exit(bad?1:0);
