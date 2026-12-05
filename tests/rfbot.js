// Бот: «готово 11:11», «сдвинь день», кнопки «не отметили?». Тихий вывод.
const fs=require('fs'),path=require('path'),kv=require('./kv');
(async()=>{let ok=0,bad=0;const t=async(n,f)=>{try{await f();ok++}catch(e){bad++;console.log('✗ rfbot:',n,'—',e.message)}},as=(c,m)=>{if(!c)throw new Error(m||'assert')};
const tmp=path.join(require('os').tmpdir(),'igr_'+process.pid+'.mjs');fs.writeFileSync(tmp,fs.readFileSync(path.join(__dirname,'..','worker.js'),'utf8'));
const W=(await import(tmp)).default,KV=kv(),env={CAL:KV,BOT_TOKEN:'x',PASSWORD:'pw',WEBHOOK_SECRET:'sec'},sent=[];
global.fetch=async(u,o)=>{if(String(u).includes('api.telegram.org')){const b=JSON.parse(o.body);sent.push(b.text||'');return{json:async()=>({ok:true,result:{message_id:1}})}}return{ok:true,json:async()=>({})}};
const D='2026-12-04',setNow=(h,m)=>{Date.now=()=>Date.parse(`${D}T${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:00Z`)};
const mkS=(extra)=>({u:1,v:99,goals:[],cats:{},set:{tz:0,rfe:0,...extra},ev:[
{id:'a1',kind:'task',title:'Первая',date:D,st:'10:30',en:'11:00',rep:{t:'none',n:1}},
{id:'a2',kind:'task',title:'Вторая',date:D,st:'11:00',en:'11:30',rep:{t:'none',n:1}},
{id:'a3',kind:'event',title:'Созвон',date:D,st:'11:40',en:'12:00',rep:{t:'none',n:1}}]});
const hook=async text=>{sent.length=0;await W.fetch(new Request('https://w.test/tg',{method:'POST',headers:{'content-type':'application/json','x-telegram-bot-api-secret-token':'sec'},body:JSON.stringify({update_id:Math.random()*1e9|0,message:{text,chat:{id:777},message_id:5}})}),env)};
const st=async()=>JSON.parse(await KV.get('state')),reset=async x=>{await KV.put('chat','777');await KV.put('state',JSON.stringify(mkS(x)));await KV.delete('rfp')};
await t('готово 11:11: следующая сдвинулась, конфликт с созвоном предложен',async()=>{await reset();setNow(11,11);await hook('готово 11:11');as(sent.some(x=>x.includes('не помещается')),sent.join('|'));const S=await st();as(S.ev[0].done&&S.ev[0].done[D],'не отмечена')});
await t('«сжать» применяет и убирает наложение',async()=>{await hook('rf сжать');const S=await st();const e=S.ev[1];as(e.st=='11:11'&&e.en=='11:40',e.st+'-'+e.en)});
await t('без конфликта сразу применяется',async()=>{await reset();const S0=await st();S0.ev.pop();await KV.put('state',JSON.stringify(S0));setNow(11,11);await hook('готово 11:11');const S=await st();as(S.ev[1].st=='11:11'&&S.ev[1].en=='11:41',S.ev[1].st+'-'+S.ev[1].en)});
await t('«сдвинь день на 15 мин»: идущая и будущие +15',async()=>{await reset();const S0=await st();S0.ev.pop();await KV.put('state',JSON.stringify(S0));setNow(10,40);await hook('сдвинь день на 15 мин');const S=await st();as(S.ev[0].st=='10:45'&&S.ev[1].st=='11:15',S.ev[0].st+' '+S.ev[1].st)});
await t('режим «выкл»: команда не двигает',async()=>{await reset({rf:'off'});setNow(11,11);await hook('готово 11:11');const S=await st();as(S.ev[1].st=='11:00'&&sent.some(x=>x.includes('выключен')))});
await t('cron: «не отметили?» один раз и только для незавершённой задачи',async()=>{await reset();setNow(11,0);sent.length=0;await W.scheduled({},env);as(sent.some(x=>x.includes('Время этапа «Первая»')),sent.join('|'));const n=sent.length;sent.length=0;await W.scheduled({},env);as(!sent.some(x=>x.includes('Время этапа «Первая»')),'повтор')});
await t('rf+ : +15 мин продлевает и двигает следующую',async()=>{await reset();const S0=await st();S0.ev.pop();await KV.put('state',JSON.stringify(S0));setNow(11,0);await hook('rf+ a1');const S=await st();as(S.ev[0].en=='11:15'&&S.ev[1].st=='11:15',S.ev[0].en+' '+S.ev[1].st)});
fs.unlinkSync(tmp);console.log(`rfbot: ${ok} ок, ${bad} ошибок`);process.exit(bad?1:0)})();
