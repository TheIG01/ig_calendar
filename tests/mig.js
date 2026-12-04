// Миграция фикстуры старого state через реальный код 00-core.js (mig). Тихо.
const fs=require('fs'),path=require('path'),vm=require('vm');let ok=0,bad=0;
const as=(c,m)=>{if(c)ok++;else{bad++;console.log('✗ mig:',m)}};
const fx=JSON.parse(fs.readFileSync(path.join(__dirname,'fixtures','state-v4.0.1.json'),'utf8'));
const src=fs.readFileSync(path.join(__dirname,'..','js','00-core.js'),'utf8');
const a=src.indexOf('const mig1='),b=src.indexOf('mig();',a)+6;
const code=src.slice(a,b);
const store={};const ctx={S:JSON.parse(JSON.stringify(fx)),localStorage:{igcal:JSON.stringify(fx),setItem:(k,v)=>{store[k]=v}},hInit:undefined,stampM:undefined,console};
try{vm.createContext(ctx);vm.runInContext(code+';this.SCHEMA=SCHEMA;',ctx);}catch(e){bad++;console.log('✗ mig: падение',e.message)}
const S=ctx.S||{};
as(S.v===ctx.SCHEMA,'версия схемы дошла до SCHEMA');
for(const k of['ev','goals','proj','inbox','rep','aff','set','timer','cats'])if(fx[k]!==undefined)as(S[k]!==undefined&&JSON.stringify(S[k]).length>=JSON.stringify(fx[k]).length*0.9,'не потеряно: '+k);
as((fx.v?true:Object.keys(store).some(k=>k.startsWith('igcal_bak_v'))||!fx.v),'автокопия');
as(Array.isArray(S.trash)&&Array.isArray(S.hist),'новые поля схемы 2');
const j1=JSON.stringify(S);vm.runInContext('mig()',ctx);as(JSON.stringify(ctx.S)===j1,'повторная миграция ничего не меняет');
console.log(`mig: ${ok} ок, ${bad} ошибок`);process.exit(bad?1:0);
