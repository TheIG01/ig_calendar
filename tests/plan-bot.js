// Бот: «спланируй день», «принять план», «сон». Тихо.
const fs=require('fs'),path=require('path'),kv=require('./kv');
(async()=>{let ok=0,bad=0;const t=async(n,f)=>{try{await f();ok++}catch(e){bad++;console.log('✗ plan-bot:',n,'—',e.message)}},as=(c,m)=>{if(!c)throw new Error(m||'assert')};
const tmp=path.join(require('os').tmpdir(),'igpb_'+process.pid+'.mjs');fs.writeFileSync(tmp,fs.readFileSync(path.join(__dirname,'..','worker.js'),'utf8'));
const W=(await import(tmp)).default,KV=kv(),env={CAL:KV,BOT_TOKEN:'x',PASSWORD:'pw',WEBHOOK_SECRET:'sec'},sent=[];
global.fetch=async(u,o)=>{if(String(u).includes('api.telegram.org')){const b=JSON.parse(o.body);sent.push(b.text||'');return{json:async()=>({ok:true,result:{message_id:1}})}}return{ok:true,json:async()=>({})}};
const D='2026-12-04',setNow=(h,m)=>{Date.now=()=>Date.parse(`${D}T${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:00Z`)};
const mkS=()=>({u:1,v:99,goals:[],cats:{},set:{tz:0},ev:[{id:'m',kind:'event',title:'Созвон',date:D,st:'11:00',en:'12:00',rep:{t:'none',n:1}},{id:'t1',kind:'task',title:'Отчёт',date:D,st:'00:00',en:'00:00',ad:1,pri:3,est:90,rep:{t:'none',n:1},done:{}},{id:'t2',kind:'task',title:'Письмо',date:D,st:'00:00',en:'00:00',ad:1,est:20,rep:{t:'none',n:1},done:{}}]});
const st=async()=>JSON.parse(await KV.get('state')),reset=async()=>{await KV.put('chat','777');await KV.put('state',JSON.stringify(mkS()))};
const hook=async text=>{sent.length=0;await W.fetch(new Request('https://w.test/tg',{method:'POST',headers:{'content-type':'application/json','x-telegram-bot-api-secret-token':'sec'},body:JSON.stringify({update_id:Math.random()*1e9|0,message:{text,chat:{id:777},message_id:5}})}),env)};
await t('спланируй: предложение не меняет задачи',async()=>{await reset();setNow(8,0);await hook('спланируй день');as(sent.some(x=>x.includes('Предложение')&&x.includes('Отчёт')),sent.join('|').slice(0,200));const S=await st();as(S.ev.find(e=>e.id=='t1').ad==1,'изменило до принятия');as(S.ap&&S.ap.items.length==2)});
await t('принять план: время проставлено, встреча цела',async()=>{await hook('принять план');const S=await st(),a=S.ev.find(e=>e.id=='t1');as(!a.ad&&a.st&&a.en!=a.st,JSON.stringify(a));as(S.ev.find(e=>e.id=='m').st=='11:00');as(!S.ap)});
await t('принять без предложения — ничего',async()=>{await reset();await hook('принять план');as(!sent.some(x=>x.includes('Готово, расставил')))});
await t('нет задач: понятный ответ',async()=>{await KV.put('state',JSON.stringify({...mkS(),ev:[]}));setNow(8,0);await hook('автоплан');as(sent.some(x=>x.includes('нет')))});
await t('сон: запись и среднее',async()=>{await reset();await hook('сон 23:30-07:00');as(sent.some(x=>x.includes('7 ч 30 мин')),sent.join('|'));as((await st()).slp[D].b=='23:30');await hook('сон');as(sent.some(x=>x.includes('среднем 7 ч 30')),sent.join('|'))});
await t('cron: напоминание в день ревью, один раз',async()=>{await KV.put('chat','777');await KV.put('state',JSON.stringify({...mkS(),proj:[{id:'p1',t:'Сайт',cl:'Acme'}]}));await KV.delete('pause');setNow(10,1);sent.length=0;await W.scheduled({},env);as(sent.some(x=>x.includes('День ревью')&&x.includes('Acme')),sent.join('|').slice(0,200));sent.length=0;setNow(10,2);await W.scheduled({},env);as(!sent.some(x=>x.includes('День ревью')),'повтор')});
console.log(`${ok} ок, ${bad} ошибок`);process.exit(bad?1:0)})();
