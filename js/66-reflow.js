/* v5.2 «Живой день»: каскадный сдвиг. Расчёт в shared/core.js (reflow, rfList), здесь только экран.
   Настройки S.set: rf ask|auto|off (по умолчанию ask), rfb буфер мин, rfe события тоже плавающие, rfn напоминание «не отметили?». */
(()=>{
const set=()=>S.set||{},mode=()=>set().rf||'auto',O=x=>({buf:+set().rfb||0,end:+set().rfend||1380,...x}),L=d=>rfList(S.ev,d,{evFloat:set().rfe!==0}),T=i=>{const e=S.ev.find(v=>v.id==i);return (e&&e.title)||'Без названия'};
function sum(r){return (r.moves.length?'Сдвину '+r.moves.length+': '+r.moves.slice(0,3).map(m=>T(m.id)+' → '+rfS(m.s)).join(', ')+(r.moves.length>3?'…':''):'')+(r.tom.length?'\nНа завтра: '+r.tom.map(T).join(', '):'')}
function apply(d,r,extra){snap();if(extra&&extra.en){const c=S.ev.find(v=>v.id==extra.id);if(c)c.en=extra.en}r.moves.forEach(m=>{const e=S.ev.find(v=>v.id==m.id);if(e){e.st=rfS(m.s);e.en=rfS(m.e)}});r.tom.forEach(i=>{const e=S.ev.find(v=>v.id==i);if(e)e.date=add(d,1)});save();render();toast(r.moves.length||r.tom.length?'Сдвинул день':'Всё на месте')}
async function go(d,o,extra){const r=reflow(L(d),O(o));if(!r.moves.length&&!r.conf.length)return false;
 if(r.conf.length){const v=await ui.choose('Хвост дня не помещается','Дальше этапы упираются в закреплённое время или в отбой. Что сделать?',[{t:'Сжать этапы',v:'squeeze',pri:1},{t:'Перенести менее важное на завтра',v:'tomorrow'},{t:'Оставить как есть',v:'keep'},{t:'Не сдвигать',v:null}]);if(!v)return true;const r2=reflow(L(d),O({...o,fit:v}));apply(d,r2,extra);return true}
 if(mode()=='auto'||extra&&mode()!='ask'){apply(d,r,extra);return true}
 const v=await ui.choose('Сдвинуть остаток дня?',sum(r).replace(/&amp;/g,'&'),[{t:'Сдвинуть',v:1,pri:1},{t:'Не сейчас',v:0}]);if(v)apply(d,r,extra);return true}
const RF=window.RF={
 async after(id,d){if(mode()=='off')return;const it=L(d).find(x=>x.id==id);if(!it)return;const at=nowMin();
  if(at>it.e&&await go(d,{id,at}))return;
  if(at<it.e&&set().rfe2!==0){const r=reflow(L(d),O({id,at,early:true}));if(r.moves.length){const v=mode()=='auto'?1:await ui.choose('Освободилось время','Вы закончили раньше. Подвинуть следующие этапы на '+(it.e-at)+' мин раньше?',[{t:'Сдвинуть раньше',v:1,pri:1},{t:'Оставить',v:0}]);if(v)apply(d,r)}}},
 async plus(id,m){const d=today(),it=L(d).find(x=>x.id==id);if(!it)return;m=m||15;await go(d,{id,at:it.e+m},{id,en:rfS(it.e+m)})},
 async stage(id){const d=today(),it=L(d).find(x=>x.id==id);if(!it){toast('Этот этап сегодня не найден');return}const by=await ui.choose('Сдвинуть этап','Этот этап и следующие за ним сдвинутся на:',[{t:'10 минут',v:10},{t:'15 минут',v:15,pri:1},{t:'30 минут',v:30},{t:'1 час',v:60},{t:'Отмена',v:null}]);if(!by)return;if(await go(d,{by,from:it.s})){try{dlg.close()}catch(e){}}else toast('Сдвигать нечего')},
 async shift(by){const d=today();if(by==null)by=await ui.choose('Сдвинуть день','На сколько минут сдвинуть всё, что ещё не закончено?',[{t:'10 минут',v:10},{t:'15 минут',v:15,pri:1},{t:'30 минут',v:30},{t:'1 час',v:60},{t:'Отмена',v:null}]);if(!by)return;if(!await go(d,{by,from:nowMin()}))toast('Сдвигать пока нечего')}};
const t0=window.tdone;window.tdone=function(ev,id,d){const o=S.ev.find(v=>v.id==id),was=!!(o&&o.done&&o.done[d]);t0.apply(this,arguments);if(!was&&d==today()&&o&&o.kind=='task'&&o.st&&!o.ad)setTimeout(()=>RF.after(id,d),450)};
/* Закрепление времени в окне этапа */
const h0=window.dHTML;if(h0)window.dHTML=function(){const h=h0.apply(this,arguments);return h+(dd&&dd.kind!='habit'&&!dd.ad&&dd.st&&dd.date==today()&&!(dd.done&&dd.done[dd.date])?`<div class="bar"><button type="button" data-rfx="stage" style="min-height:44px">⏱ Сдвинуть этап и следующие…</button></div>`:'')+(dd&&dd.kind!='habit'&&!dd.ad?`<label class="xl" style="min-height:44px"><input type="checkbox" data-rfx="fix" ${dd.fix?'checked':''}> 📌 Время закреплено: не двигать при сдвиге дня</label>`:'')};
/* Настройки */
const card=()=>{const s=set(),m=mode(),rd=(v,t)=>`<label class="xl" style="min-height:44px"><input type="radio" name="rfm" data-rfx="mode" value="${v}" ${m==v?'checked':''}> ${t}</label>`,cb=(k,on,t)=>`<label class="xl" style="min-height:44px"><input type="checkbox" data-rfx="${k}" ${on?'checked':''}> ${t}</label>`;
 return `<div class="card" id="rfc"><h3>Живой день</h3><div class="xn">Закончили задачу или таймер позже/раньше — следующие этапы сдвигаются на столько же, паузы между ними сохраняются (0 мин остаётся 0). Встречи и закреплённое 📌 не двигаются.</div>${rd('auto','Сдвигать сами (по умолчанию), отмена — Ctrl+Z')}${rd('ask','Спрашивать каждый раз')}${rd('off','Выключено')}
 <div class="srow"><span>Пауза между этапами</span><select data-rfx="buf" aria-label="Пауза между этапами">${[0,5,10,15].map(v=>`<option value="${v}" ${(+s.rfb||0)==v?'selected':''}>${v?v+' мин':'нет'}</option>`).join('')}</select></div>
 ${cb('rfe',s.rfe!==0,'Обычные события тоже двигаются (закрепите нужные значком 📌)')}${cb('rfn',s.rfn!==0,'Напоминать «Не отметили?», когда время этапа вышло')}${cb('rfe2',s.rfe2!==0,'Предлагать подтянуть следующие этапы, если закончили раньше')}
 <div class="bar"><button type="button" data-rfx="shift" style="min-height:44px">⏱ Сдвинуть день…</button></div></div>`};
const v0=window.vAbout;if(v0)window.vAbout=function(){return v0.apply(this,arguments)+card()};
document.addEventListener('change',e=>{const b=e.target.closest&&e.target.closest('[data-rfx]');if(!b)return;const k=b.dataset.rfx;if(k=='fix'&&dd){if(b.checked)dd.fix=1;else delete dd.fix;return}
 if(k=='mode')S.set.rf=b.value;else if(k=='buf')S.set.rfb=+b.value;else if(k=='rfe'||k=='rfe2'||k=='rfn')S.set[k]=b.checked?1:0;else return;if(k=='rfe')S.set.rfe=b.checked?1:0;save();toast('Сохранено',1)});
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button[data-rfx="shift"]');if(b)RF.shift();const q=e.target.closest&&e.target.closest('button[data-rfx="stage"]');if(q&&dd)RF.stage(dd.id)});
})();
