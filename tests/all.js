// Общий прогон: node tests/all.js. Тихо: итог и только упавшие строки.
const{spawnSync}=require('child_process'),path=require('path');let fail=0,lines=[];
for(const f of['run.js','proj-goals.js','merge.js','mig.js','worker.js','reflow.js','rfbot.js','focus.js','focbot.js','ntbot.js','rules.js','portfolio.js','plan.js','plan-bot.js','nx.js']){const r=spawnSync(process.execPath,[path.join(__dirname,f)],{encoding:'utf8'}),o=(r.stdout||'')+(r.stderr||'');if(r.status)fail++;lines.push(...o.split('\n').filter(l=>l.startsWith('✗')||/Error/.test(l)))}
console.log(fail?`ПАДАЕТ: ${fail} набор(ов)`:'ВСЕ ТЕСТЫ ОК');lines.slice(0,20).forEach(l=>console.log(l));process.exit(fail?1:0);
