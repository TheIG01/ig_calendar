// Бот: фокус дня. Тихий вывод.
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
await t('фокус без выбора: предложение подбирает задачи',async()=>{await reset();setNow(9,0);await hook('фокус');as(sent.some(x=>x.includes('Предлагаю')&&x.includes('Первая')),sent.join('|'))});
await t('фокус принять: сохраняется и показывается',async()=>{await reset();setNow(9,0);await hook('фокус принять');const S=await st();as(S.foc&&S.foc[D]&&S.foc[D].m.length==2,JSON.stringify(S.foc));as(sent.some(x=>x.includes('Фокус собран')))});
await t('фокус 1: номер из списка дня',async()=>{await reset();setNow(9,0);await hook('фокус 1');const S=await st();as(S.foc[D].m[0]=='a1',JSON.stringify(S.foc))});
await t('главное = фокус; прогресс 1/2 после готово',async()=>{await reset();setNow(9,0);setNow(10,40);await hook('фокус принять');await hook('готово 10:45');await hook('фокус');as(sent.some(x=>x.includes('Фокус дня')&&x.includes('1/2')),sent.join('|'))});
await t('пусто и без задач: тёплый ответ',async()=>{await reset();const S=await st();S.ev=[];await KV.put('state',JSON.stringify(S));setNow(9,0);await hook('фокус');as(sent.some(x=>x.includes('задач на сегодня нет')),sent.join('|'))});
fs.unlinkSync(tmp);console.log(`focbot: ${ok} ок, ${bad} ошибок`);process.exit(bad?1:0)})();
