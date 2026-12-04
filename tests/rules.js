// Бот: уведомления (шаблоны, вкл/выкл, тест). Тихий вывод.
const fs=require('fs'),path=require('path'),kv=require('./kv');
(async()=>{let ok=0,bad=0;const t=async(n,f)=>{try{await f();ok++}catch(e){bad++;console.log('✗ rules:',n,'—',e.message)}},as=(c,m)=>{if(!c)throw new Error(m||'assert')};
const tmp=path.join(require('os').tmpdir(),'igr_'+process.pid+'.mjs');fs.writeFileSync(tmp,fs.readFileSync(path.join(__dirname,'..','worker.js'),'utf8'));
const W=(await import(tmp)).default,KV=kv(),env={CAL:KV,BOT_TOKEN:'x',PASSWORD:'pw',WEBHOOK_SECRET:'sec'},sent=[];
global.fetch=async(u,o)=>{if(String(u).includes('api.telegram.org')){const b=JSON.parse(o.body);sent.push(b.text||'');return{json:async()=>({ok:true,result:{message_id:1}})}}return{ok:true,json:async()=>({})}};
const D='2026-12-04',setNow=(h,m)=>{Date.now=()=>Date.parse(`${D}T${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:00Z`)};
const mkS=(extra)=>({u:1,v:99,goals:[],cats:{},set:{tz:0,...extra},ev:[
{id:'a1',kind:'task',title:'Первая',date:D,st:'10:30',en:'11:00',rep:{t:'none',n:1}},
{id:'a2',kind:'task',title:'Вторая',date:D,st:'11:00',en:'11:30',rep:{t:'none',n:1}},
{id:'a3',kind:'event',title:'Созвон',date:D,st:'11:40',en:'12:00',rep:{t:'none',n:1}}]});
const hook=async text=>{sent.length=0;await W.fetch(new Request('https://w.test/tg',{method:'POST',headers:{'content-type':'application/json','x-telegram-bot-api-secret-token':'sec'},body:JSON.stringify({update_id:Math.random()*1e9|0,message:{text,chat:{id:777},message_id:5}})}),env)};
const st=async()=>JSON.parse(await KV.get('state')),reset=async x=>{await KV.put('chat','777');await KV.put('state',JSON.stringify(mkS(x)));await KV.delete('rfp')};
await t('правило: добавить, список, выкл, удалить',async()=>{await reset();await hook('правило 14:00 выпить воды');let r=(await st()).set.rules;as(r.length==1&&r[0].t=='14:00'&&r[0].text=='выпить воды');await hook('правила');as(sent.some(x=>x.includes('выпить воды')));await hook('правило 1 выкл');as((await st()).set.rules[0].on===0);await hook('правило 1 удалить');as((await st()).set.rules.length==0)});
await t('cron: правило в своё время, один раз',async()=>{await reset({rules:[{id:'r1',on:1,k:'at',t:'14:00',days:[0,1,2,3,4,5,6],text:'Вода {задач}'}]});setNow(14,1);sent.length=0;await W.scheduled({},env);as(sent.some(x=>x.includes('Вода 3')||x.includes('Вода 2')));sent.length=0;setNow(14,2);await W.scheduled({},env);as(!sent.some(x=>x.includes('Вода')))});
await t('правило «нет фокуса»: молчит, если фокус есть',async()=>{await reset({rules:[{id:'r2',on:1,k:'nofocus',t:'10:00',days:[0,1,2,3,4,5,6],text:''}]});setNow(10,1);sent.length=0;await W.scheduled({},env);as(sent.some(x=>x.includes('Фокус не выбран')));})
await t('правило не идёт в тихие часы и в выкл',async()=>{await reset({qf:'13:00',qt:'15:00',rules:[{id:'r3',on:1,k:'at',t:'14:00',days:[0,1,2,3,4,5,6],text:'X1'},{id:'r4',on:0,k:'at',t:'09:00',days:[0,1,2,3,4,5,6],text:'X2'}]});setNow(14,1);sent.length=0;await W.scheduled({},env);as(!sent.some(x=>x.includes('X1')));setNow(9,1);await W.scheduled({},env);as(!sent.some(x=>x.includes('X2')))});
await t('тихие часы командой',async()=>{await reset();await hook('тихие часы 22-8');let s=(await st()).set;as(s.qf=='22:00'&&s.qt=='08:00'&&s.qoff===0);await hook('тихие часы выкл');as((await st()).set.qoff===1)});
await t('тест с сайта: ntTest уходит один раз',async()=>{await reset({ntTest:{id:'z1',k:'day',at:Date.parse(D+'T09:00:00Z')}});setNow(9,2);sent.length=0;await W.scheduled({},env);as(sent.some(x=>x.includes('Тест')));sent.length=0;await W.scheduled({},env);as(!sent.some(x=>x.includes('Тест')))});
await t('аффирмации: импорт и экспорт',async()=>{await reset();await hook('аффирмации импорт Я спокоен\n\nЯ успеваю');as((await st()).aff.items.length==2);await hook('аффирмации экспорт');as(sent.some(x=>x.includes('Я успеваю')))});
console.log(`${ok} ок, ${bad} ошибок`);process.exit(bad?1:0)})();
