/* v5.7 Автоплан, сон, спорт, часы под цель. Данные (все поля необязательные, миграции нет):
   S.slp{дата:{b,w}} сон; S.spt[{id,d,ex,sets:[[повт,вес]]}] тренировки; goal.wh часов в неделю;
   S.set: apf/ape (границы дня для автоплана, 09:00/19:00), apb (буфер, 10), slg (цель сна, мин, 450), slw (подъём), sll (подсказка за N мин), spn (тренировок в неделю, 3).
   Расчёты: shared/core.js (@@plan). */
(()=>{
const $=id=>document.getElementById(id),V=id=>($(id)||{}).value||'',E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const H=m=>Math.floor(m/60)+' ч '+(m%60)+' мин',cfg=()=>(S.set=S.set||{});
let cur=null,tab='plan';
const TABS=[['plan','Автоплан'],['sleep','Сон'],['sport','Спорт'],['goals','Цели']];
function nowMin(){const d=new Date();return d.getHours()*60+d.getMinutes()}
function plan(){const s=cfg();return apPlan(S,today(),occ,{now:nowMin(),buf:+s.apb||10,from:apT(s.apf||'00:00'),end:apT(s.ape||'23:59')})}
function pPlan(){cur=plan();const r=cur,A=cfg();
 let h=`<p class="xn">Расставляю задачи без времени в свободные окна: важное и долгое утром, лёгкое днём. Ваши встречи остаются на местах. Ничего не меняется, пока вы не нажмёте «Принять».</p>`;
 if(!r.items.length)h+=`<div class="xemp">${r.left.length?'Свободных окон на сегодня не осталось. Можно перенести задачи на завтра.':'Задач без времени нет. Добавьте задачу без времени, и я предложу, куда её поставить.'}</div>`;
 else h+=r.items.map(x=>`<div class="xk" style="margin-bottom:6px"><div class="xtt"><b>${x.sh}–${x.eh}</b><span>${E(x.t||'Без названия')}</span></div></div>`).join('')+(r.left.length?`<p class="xn">Не влезло: ${r.left.length}. Их можно отложить на завтра.</p>`:'')+`<div class="xc2" style="margin-top:10px"><button class="btn xpri" style="min-height:44px" data-wel="apply">Принять</button></div>`;
 h+=`<details style="margin-top:12px"><summary>Настроить день</summary><div class="xnr"><label>С <input id="wf" type="time" class="xin" value="${E(A.apf||'00:00')}"></label><label>До <input id="we" type="time" class="xin" value="${E(A.ape||'23:59')}"></label><label>Буфер, мин <input id="wb" type="number" min="0" max="60" class="xin" value="${+A.apb||10}"></label></div><button class="btn" data-wel="apset">Сохранить</button></details>`;return h}
function pSleep(){const t=today(),A=cfg(),st=slStat(S,t,7),hn=slHint(S),r=(S.slp||{})[t]||{};
 return `<p class="xn">Запишите, во сколько легли и встали. Покажу среднее за неделю и когда пора отбой.</p><div class="xnr"><label>Легли <input id="slb" type="time" class="xin" value="${E(r.b||'23:00')}"></label><label>Встали <input id="slw" type="time" class="xin" value="${E(r.w||A.slw||'07:00')}"></label></div><button class="btn xpri" style="min-height:44px" data-wel="slsave">Записать</button>`+
 `<div class="xm2" style="margin-top:10px"><span>За неделю в среднем: <b>${st.c?H(st.avg):'нет записей'}</b></span><span>цель: <b>${H(st.goal)}</b>${st.c?(st.diff<0?' · не хватает '+(-st.diff)+' мин':' · норма'):''}</span></div><div class="xm2"><span>Отбой: <b>${hn.bed}</b> · напомнить в <b>${hn.rem}</b></span></div>`+
 `<details style="margin-top:12px"><summary>Настроить сон</summary><div class="xnr"><label>Цель, часов <input id="slg" type="number" step="0.5" min="4" max="12" class="xin" value="${(st.goal/60)}"></label><label>Подъём <input id="slw2" type="time" class="xin" value="${E(A.slw||'07:00')}"></label><label>Подсказка за, мин <input id="sll" type="number" min="0" max="120" class="xin" value="${A.sll==null?30:+A.sll}"></label></div><button class="btn" data-wel="slset">Сохранить</button></details>`}
function pSport(){const t=today(),w=spWeek(S,t),R=spRec(S),L=(S.spt||[]).slice().sort((a,b)=>b.d.localeCompare(a.d)).slice(0,6);
 return `<p class="xn">Журнал тренировок: упражнение, повторы и вес. Рекорды считаются сами.</p><div class="xm2"><span>На этой неделе: <b>${w.n}</b> из ${w.q}${w.ok?' ✓':''}</span></div>`+
 `<div class="xnr"><input id="spx" class="xin" placeholder="Упражнение, например: Жим" aria-label="Упражнение"><input id="spr" type="number" min="1" class="xin" placeholder="Повторов" aria-label="Повторов"><input id="spw" type="number" min="0" step="0.5" class="xin" placeholder="Вес, кг" aria-label="Вес"></div><div class="xnr"><input id="spn" type="number" min="1" max="20" class="xin" placeholder="Подходов (1)" aria-label="Подходов"></div><button class="btn xpri" style="min-height:44px" data-wel="spadd">Записать</button>`+
 (window.NXU?NXU.spHtml():'')+(Object.keys(R).length?`<div class="xn" style="margin-top:10px">Рекорды</div>`+Object.values(R).map(r=>`<div class="xm2"><span><b>${E(r.ex)}</b>: ${r.w} кг</span><span>${E(r.wd)}</span></div>`).join(''):'')+
 (L.length?`<div class="xn" style="margin-top:10px">Последние</div>`+L.map(r=>`<div class="xm2"><span>${E(r.d)} · ${E(r.ex)}</span><span>${(r.sets||[]).map(x=>x[0]+'×'+x[1]).join(', ')}</span></div>`).join(''):`<div class="xemp">Записей пока нет. Добавьте первую тренировку.</div>`)+
 `<details style="margin-top:12px"><summary>Норма в неделю</summary><div class="xnr"><input id="spq" type="number" min="1" max="14" class="xin" value="${w.q}" aria-label="Тренировок в неделю"></div><button class="btn" data-wel="spset">Сохранить</button></details>`}
function pGoals(){const G=S.goals||[],R=glWeek(S,today(),occ,dur),M=Object.fromEntries(R.map(r=>[r.id,r]));
 if(!G.length)return `<div class="xemp">Целей пока нет. Создайте цель в этапе или во вкладке «Цели», и здесь можно задать часы в неделю.</div>`;
 return `<p class="xn">Сколько часов в неделю вы готовы отдавать цели. Считаю этапы, привязанные к цели. Пусто или 0 — без нормы.</p>`+G.map(g=>{const r=M[g.id];return `<div class="xk" style="margin-bottom:8px"><div class="xtt"><b>${E(g.t)}</b></div><div class="xnr"><input type="number" min="0" max="80" step="0.5" class="xin" data-whid="${E(g.id)}" value="${+g.wh||''}" placeholder="часов в неделю" aria-label="Часов в неделю для цели ${E(g.t)}"></div>`+(r?`<div class="xm2"><span>Неделя: <b>${H(r.fact)}</b> из ${H(r.plan)}</span>${r.lag?`<span style="color:#d97706">отстаёт, нужно ещё ${H(r.plan-r.fact)}</span>`:'<span>норма ✓</span>'}</div><div class="xbar"><i style="width:${Math.min(100,r.pct)}%"></i></div>`:'')+`</div>`}).join('')+`<button class="btn xpri" style="min-height:44px" data-wel="glsave">Сохранить</button>`}
function open(t){tab=t||tab;const P={plan:pPlan,sleep:pSleep,sport:pSport,goals:pGoals}[tab]();
 XT.show('Автоплан и здоровье',`<div class="xc2" style="margin-bottom:10px;flex-wrap:wrap">${TABS.map(x=>`<button class="btn${x[0]==tab?' xpri':''}" style="min-height:44px" data-wel="tab" data-t="${x[0]}">${x[1]}</button>`).join('')}</div>`+P)}
document.addEventListener('click',ev=>{const b=ev.target.closest&&ev.target.closest('[data-wel],[data-welopen]');if(!b)return;if(b.dataset.welopen!=null){open(b.dataset.welopen||'plan');return}const a=b.dataset.wel,A=cfg();
 if(a=='tab')open(b.dataset.t);
 else if(a=='apply'){if(!cur||!cur.items.length)return;snap();const n=apApply(S,today(),cur.items);save();render&&render();toast('Расставлено задач: '+n,1);open('plan')}
 else if(a=='apset'){snap();A.apf=V('wf')||'00:00';A.ape=V('we')||'23:59';A.apb=Math.min(60,Math.max(0,+V('wb')||0));save();open('plan')}
 else if(a=='slsave'){const bd=V('slb'),w=V('slw');if(!bd||!w){toast('Укажите оба времени');return}snap();S.slp=S.slp||{};S.slp[today()]={b:bd,w};save();toast('Записано: '+H(slMin(bd,w)),1);open('sleep')}
 else if(a=='slset'){snap();A.slg=Math.round(Math.min(12,Math.max(4,+V('slg')||7.5))*60);A.slw=V('slw2')||'07:00';A.sll=Math.min(120,Math.max(0,+V('sll')||0));save();open('sleep')}
 else if(a=='spadd'){const ex=V('spx').trim().slice(0,40),r=+V('spr'),w=+V('spw')||0,n=Math.min(20,Math.max(1,+V('spn')||1));if(!ex||!(r>0)){toast('Укажите упражнение и повторы');return}snap();const rec=spIsRec(S,ex,w);S.spt=S.spt||[];S.spt.push({id:uid(),d:today(),ex,sets:Array.from({length:n},()=>[r,w])});save();toast(rec?'🏆 Новый рекорд!':'Записано',1);open('sport')}
 else if(a=='spset'){snap();A.spn=Math.min(14,Math.max(1,+V('spq')||3));save();open('sport')}
 else if(a=='glsave'){snap();document.querySelectorAll('[data-whid]').forEach(i=>{const g=(S.goals||[]).find(x=>x.id==i.dataset.whid);if(!g)return;const v=Math.min(80,Math.max(0,+i.value||0));if(v)g.wh=v;else delete g.wh});save();toast('Сохранено',1);open('goals')}
});
/* Отбой: мягкая подсказка раз в день (на сайте, без push, чтобы не тратить лимиты) */
function bedHint(){try{const hn=slHint(S),d=new Date(),m=d.getHours()*60+d.getMinutes(),r=apT(hn.rem);if(!(S.slp&&Object.keys(S.slp).length))return;const k='wel_bed_'+today();if(sessionStorage[k])return;if(m>=r&&m<r+15){sessionStorage[k]=1;toast('Скоро отбой в '+hn.bed+'. Пора заканчивать день.')}}catch(_){}}
setInterval(bedHint,60000);
window.WEL={open,plan};
})();
