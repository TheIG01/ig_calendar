// v5.8: типы уведомлений и бот. Тихо.
const fs=require('fs'),path=require('path'),kv=require('./kv');
(async()=>{let ok=0,bad=0;const t=async(n,f)=>{try{await f();ok++}catch(e){bad++;console.log('✗ nx:',n,'—',e.message)}},as=(c,m)=>{if(!c)throw new Error(m||'assert')};
const tmp=path.join(require('os').tmpdir(),'ignx_'+process.pid+'.mjs');fs.writeFileSync(tmp,fs.readFileSync(path.join(__dirname,'..','worker.js'),'utf8'));
const W=(await import(tmp)).default,KV=kv(),env={CAL:KV,BOT_TOKEN:'x',PASSWORD:'pw',WEBHOOK_SECRET:'sec'},sent=[];
global.fetch=async(u,o)=>{if(String(u).includes('api.telegram.org')){const b=JSON.parse(o.body);sent.push(b.text||'');return{json:async()=>({ok:true,result:{message_id:1}})}}return{ok:true,json:async()=>({})}};
const D='2026-12-04',setNow=(h,m)=>{Date.now=()=>Date.parse(`${D}T${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:00Z`)};
const mkS=x=>({u:1,v:99,goals:[],cats:{},set:{tz:0,...x},ev:[{id:'h1',kind:'habit',title:'Зарядка',date:D,st:'00:00',en:'00:00',ad:1,rep:{t:'daily',n:1},done:{}}]});
const put=async S=>{await KV.put('chat','777');await KV.put('state',JSON.stringify(S))};
const tick=async()=>{sent.length=0;await W.scheduled({},env,{waitUntil(){}})};
await t('привычки вечером в 20:00',async()=>{await put(mkS());setNow(20,1);await tick();as(sent.some(x=>x.includes('Привычки на сегодня')&&x.includes('Зарядка')),JSON.stringify(sent))});
await t('привычки выключены',async()=>{await KV.delete('nh'+D);await put(mkS({nx:{hab:{on:0}}}));setNow(20,1);await tick();as(!sent.some(x=>x.includes('Привычки на сегодня')))});
await t('своё время привычек',async()=>{await KV.delete('nh'+D);await put(mkS({nx:{hab:{t:'18:30'}}}));setNow(20,1);await tick();as(!sent.length||!sent.some(x=>x.includes('Привычки')));setNow(18,31);await tick();as(sent.some(x=>x.includes('Привычки')))});
await t('итог дня: напомнить, если пусто',async()=>{await put(mkS());setNow(21,1);await tick();as(sent.some(x=>x.includes('Итог дня')))});
await t('итог дня: заполнен — молчим',async()=>{await KV.delete('nr'+D);const S=mkS();S.eve={[D]:{a:'ok'}};await put(S);setNow(21,1);await tick();as(!sent.some(x=>x.includes('Итог дня')))});
await t('привычка отмечена — не напоминаем',async()=>{await KV.delete('nh'+D);const S=mkS();S.ev[0].done={[D]:1};await put(S);setNow(20,1);await tick();as(!sent.some(x=>x.includes('Привычки на сегодня')))});
await t('план спорта в боте',async()=>{await put(mkS({spp:['Грудь','','Ноги','','','','']}));sent.length=0;await W.fetch(new Request('https://w.test/tg',{method:'POST',headers:{'content-type':'application/json','x-telegram-bot-api-secret-token':'sec'},body:JSON.stringify({update_id:7,message:{text:'план спорта',chat:{id:777},message_id:5}})}),env);as(sent.some(x=>x.includes('Пн: Грудь')&&x.includes('Вт: отдых')))});
console.log(bad?`nx: ${ok} ок, ${bad} ошибок`:`nx: ${ok} ок`);process.exit(bad?1:0)})();
