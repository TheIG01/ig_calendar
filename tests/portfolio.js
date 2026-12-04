// Портфель, регламенты, команды бота (v5.6). Тихо.
const fs=require('fs'),path=require('path'),kv=require('./kv');
const core=fs.readFileSync(path.join(__dirname,'..','shared','core.js'),'utf8').split('// @@port\n')[1];
const{pgAll,pgRow,pgWho,pgRep,rgDue,rgTask}=new Function(core+';return{pgAll,pgRow,pgWho,pgRep,rgDue,rgTask}')();
(async()=>{let ok=0,bad=0;const t=async(n,f)=>{try{await f();ok++}catch(e){bad++;console.log('✗ portfolio:',n,'—',e.message)}},as=(c,m)=>{if(!c)throw new Error(m||'assert')};
const tmp=path.join(require('os').tmpdir(),'igp_'+process.pid+'.mjs');fs.writeFileSync(tmp,fs.readFileSync(path.join(__dirname,'..','worker.js'),'utf8'));
const W=(await import(tmp)).default,KV=kv(),env={CAL:KV,BOT_TOKEN:'x',PASSWORD:'pw',WEBHOOK_SECRET:'sec'},sent=[];
global.fetch=async(u,o)=>{if(String(u).includes('api.telegram.org')){const b=JSON.parse(o.body);sent.push(b.text||'');return{json:async()=>({ok:true,result:{message_id:1}})}}return{ok:true,json:async()=>({})}};
const D='2026-12-04',occ=(e,d)=>e.date==d?[e.st,e.en]:0,dur=(a,b)=>{const m=x=>+x.slice(0,2)*60+ +x.slice(3,5);return m(b)-m(a)};
const mk=()=>({u:1,v:99,goals:[],cats:{},set:{tz:0},proj:[{id:'p1',t:'ДомНОВ',cl:'Иван',plan:2,c:'#2f6bff'},{id:'p2',t:'Сайт',cl:'Ольга',nx:'2026-12-01'},{id:'p3',t:'Пауза',ps:1}],ev:[
{id:'a',kind:'task',title:'Смета',date:'2026-12-02',st:'10:00',en:'11:00',proj:'p1',rep:{t:'none',n:1},done:{}},
{id:'b',kind:'task',title:'Отчёт',date:D,st:'10:00',en:'12:00',proj:'p1',rep:{t:'none',n:1},done:{}},
{id:'c',kind:'task',title:'Дизайн',date:'2026-12-10',st:'10:00',en:'11:00',proj:'p2',rep:{t:'none',n:1},done:{'2026-12-10':1}}]});
const hook=async text=>{sent.length=0;await W.fetch(new Request('https://w.test/tg',{method:'POST',headers:{'content-type':'application/json','x-telegram-bot-api-secret-token':'sec'},body:JSON.stringify({message:{chat:{id:777},from:{id:777},text}})}),env)};
await t('светофор: просрочка красная, пауза серая, контакт жёлтый',()=>{const R=pgAll(mk(),D,occ,dur,null),m=Object.fromEntries(R.map(r=>[r.id,r.l]));as(m.p1=='r'&&m.p2=='y'&&m.p3=='p',JSON.stringify(m))});
await t('лимит часов: 3 ч при плане 2 ч = 150%',()=>{const r=pgRow(mk(),mk().proj[0],D,occ,dur,null);as(r.lim==150&&r.plan==2,r.lim)});
await t('кому написать: просроченная дата контакта, без пауз',()=>{const X=pgWho(mk(),D);as(X.some(x=>x.cl=='Ольга'),'нет Ольги');as(!X.some(x=>x.cl==''),'пауза попала')});
await t('регламент: срок наступил один раз, после last молчит',()=>{const S=mk();S.set.rgl=[{id:'r1',on:1,t:'Отчёт',ev:'m',day:1,list:['а','б'],last:''}];let d=rgDue(S,D);as(d.length==1&&d[0].d=='2026-12-01',JSON.stringify(d));S.set.rgl[0].last=d[0].d;as(rgDue(S,D).length==0);const k=rgTask(S.set.rgl[0],'2026-12-01','u1');as(k.note=='☐ а\n☐ б'&&k.kind=='task'&&k.rg=='r1')});
await t('регламент: выкл и будущий день не срабатывают',()=>{const S=mk();S.set.rgl=[{id:'r1',on:0,t:'X',ev:'m',day:1},{id:'r2',on:1,t:'Y',ev:'m',day:20}];as(rgDue(S,D).length==0)});
await t('регламент: квартал и неделя',()=>{const S=mk();S.set.rgl=[{id:'q',on:1,t:'А',ev:'q',day:5,last:''},{id:'w',on:1,t:'Н',ev:'w',day:1,last:''}];const d=rgDue(S,D).map(x=>x.r.id+x.d).join();as(d.includes('q2026-10-05')&&d.includes('w2026-11-30'),d)});
await t('сводка клиенту: часы, сделано, дальше',()=>{const S=mk(),x=pgRep(S,S.proj[1],D,occ,dur);as(/Сайт/.test(x)&&/Сделано: Дизайн/.test(x)&&/Дальше:/.test(x),x)});
await t('бот: проекты, проект X, клиенты без контакта',async()=>{await KV.put('chat','777');await KV.put('state',JSON.stringify(mk()));await hook('проекты');as(/Портфель/.test(sent.join())&&/ДомНОВ/.test(sent.join()),sent.join());await hook('проект сайт');as(/Сделано: Дизайн/.test(sent.join()),sent.join());await hook('клиенты без контакта');as(/Ольга/.test(sent.join()),sent.join())});
console.log(`${ok} ок, ${bad} ошибок`);process.exit(bad?1:0)})();
