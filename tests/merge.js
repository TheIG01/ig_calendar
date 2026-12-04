// Фиксируем текущее поведение mergeS (js/04-merge.js): два устройства
const fs=require('fs'),vm=require('vm'),path=require('path');let ok=0,bad=0;const t=(n,f)=>{try{f();ok++}catch(e){bad++;console.log('✗ merge:',n,'—',e.message)}},as=(c,m)=>{if(!c)throw new Error(m||'assert')};
const c={S:{ev:[],set:{}}};vm.createContext(c);vm.runInContext(fs.readFileSync(path.join(__dirname,'..','js','04-merge.js'),'utf8')+';this.mergeS=mergeS',c);
const A=(o={})=>({u:100,ev:[{id:'x',title:'A',_m:10},{id:'y',title:'Y',_m:10}],goals:[],proj:[],tpl:[],inbox:[],cats:{},del:{},...o});
t('разные этапы: объединяются',()=>{const a=A({u:200,ev:[{id:'x',title:'A',_m:10},{id:'n1',title:'N1',_m:200}]}),b=A({u:150,ev:[{id:'x',title:'A',_m:10},{id:'n2',title:'N2',_m:150}]});const r=c.mergeS(a,b);as(['x','n1','n2'].every(i=>r.ev.some(e=>e.id==i))&&r.ev.length==3)});
t('один этап: побеждает свежее _m',()=>{const a=A({u:200,ev:[{id:'x',title:'Старое',_m:20}]}),b=A({u:150,ev:[{id:'x',title:'Новое',_m:120}]});as(c.mergeS(a,b).ev.find(e=>e.id=='x').title=='Новое')});
t('удаление на одном устройстве сохраняется',()=>{const a=A({u:200,ev:[],del:{evx:150}}),b=A({u:100});const r=c.mergeS(a,b);as(!r.ev.some(e=>e.id=='x'))});
t('u = максимум из двух',()=>{as(c.mergeS(A({u:5}),A({u:9})).u==9)});
t('пустой вход не падает',()=>{as(c.mergeS(null,A()).ev.length==2)});
t('дневник и cats сливаются',()=>{const r=c.mergeS(A({u:2,rep:{a:'1'},cats:{К1:'#fff'}}),A({u:1,rep:{b:'2'},cats:{К2:'#000'}}));as(r.rep.a&&r.rep.b&&r.cats.К1&&r.cats.К2)});
t('set: ключи с двух устройств объединяются, новое устройство главнее',()=>{const a=A({u:200,set:{tz:3,qf:'22:00'}}),b=A({u:150,set:{tz:5,drem:5}});const r=c.mergeS(a,b);as(r.set.tz==3&&r.set.qf=='22:00'&&r.set.drem==5)});
t('aff и notif объединяются по ключам',()=>{const a=A({u:200,aff:{a:1},notif:{x:1}}),b=A({u:150,aff:{b:2},notif:{y:2}});const r=c.mergeS(a,b);as(r.aff.a==1&&r.aff.b==2&&r.notif.x==1&&r.notif.y==2)});
t('timer: берётся у более нового устройства',()=>{const a=A({u:200,timer:null}),b=A({u:150,timer:{t0:1}});as(!c.mergeS(a,b).timer)});
t('rep: записи дневника разных дней не теряются',()=>{const a=A({u:200,rep:{'2026-12-01':'a'}}),b=A({u:150,rep:{'2026-12-02':'b'}});const r=c.mergeS(a,b);as(r.rep['2026-12-01']=='a'&&r.rep['2026-12-02']=='b')});
t('правка одного и удаление другого: правка новее удаления выживает',()=>{const a=A({u:200,ev:[{id:'x',title:'Правка',_m:180},{id:'y',title:'Y',_m:10}]}),b=A({u:150,ev:[{id:'y',title:'Y',_m:10}],del:{evx:120}});const r=c.mergeS(a,b);as(r.ev.some(e=>e.id=='x'))});
t('правка старее удаления: удаляется',()=>{const a=A({u:200,ev:[{id:'x',title:'П',_m:100},{id:'y',title:'Y',_m:10}]}),b=A({u:150,ev:[{id:'y',title:'Y',_m:10}],del:{evx:130}});as(!c.mergeS(a,b).ev.some(e=>e.id=='x'))});
t('идемпотентность: merge(a,merge(a,b)) = merge(a,b)',()=>{const a=A({u:200,set:{tz:3}}),b=A({u:150,set:{drem:5},ev:[{id:'n',title:'N',_m:150}]});const m=c.mergeS(a,b);as(JSON.stringify(c.mergeS(a,m))==JSON.stringify(m))});

console.log(`merge: ${ok} ок, ${bad} ошибок`);process.exit(bad?1:0);
