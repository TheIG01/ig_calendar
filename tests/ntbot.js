// Бот: уведомления (шаблоны, вкл/выкл, тест). Тихий вывод.
const fs=require('fs'),path=require('path'),kv=require('./kv');
(async()=>{let ok=0,bad=0;const t=async(n,f)=>{try{await f();ok++}catch(e){bad++;console.log('✗ focbot:',n,'—',e.message)}},as=(c,m)=>{if(!c)throw new Error(m||'assert')};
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
await t('тест утра: свой заголовок и кнопка фокуса',async()=>{await reset({nt:{day:{tpl:'Привет! {дата}, задач: {задач}'}}});setNow(9,0);await hook('тест утро');as(sent.some(x=>x.includes('Привет! 04.12.2026, задач: 2')),'заголовок: '+sent.join('|').slice(0,200))});
await t('без шаблона — стандартный заголовок',async()=>{await reset();setNow(9,0);await hook('тест утро');as(sent.some(x=>x.includes('Доброе утро')))});
await t('выкл/вкл уведомления сохраняется',async()=>{await reset();await hook('уведомление вечер выкл');as((await st()).set.nt.tomorrow.on===0);await hook('уведомления');as(sent.some(x=>x.includes('🔕 Подготовка ко сну')));await hook('уведомление вечер вкл');as((await st()).set.nt.tomorrow.on===1)});
await t('текст вечера и сброс',async()=>{await reset();await hook('текст вечера Спокойной ночи');as((await st()).set.nt.tomorrow.tpl=='Спокойной ночи');await hook('текст вечера сброс');as(!(await st()).set.nt.tomorrow.tpl)});
await t('cron: выключенная утренняя сводка не уходит',async()=>{await reset({nt:{day:{on:0}},dig:[{t:'09:00',k:'day'}]});setNow(9,1);sent.length=0;await W.scheduled({},env);as(!sent.some(x=>x.includes('Доброе утро')));await reset({dig:[{t:'09:00',k:'day'}]});await KV.delete('pause');setNow(9,1);sent.length=0;await W.scheduled({},env);as(sent.some(x=>x.includes('Доброе утро')),'вкл не уходит')});
await t('регистрация закрыта, когда аккаунт есть',async()=>{await KV.put('accs',JSON.stringify(['u1']));const r=await W.fetch(new Request('https://w.test/reg',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({login:'abc',pass:'123456',code:'pw'})}),env);as(r.status==403);await KV.delete('accs')});
console.log(`${ok} ок, ${bad} ошибок`);process.exit(bad?1:0)})();
