/* v5.3 «Сегодня» и Фокус дня. Расчёт в shared/core.js (foc*). Настройки S.set: fl уровни, fcc поздравления (вкл), fcs подсказка утром (вкл). */
(()=>{
const sv=()=>S.set||{},id2=i=>S.ev.find(v=>v.id==i),ttl=i=>{const e=id2(i);return (e&&e.title)||'Без названия'};
const hm=x=>{x=Math.max(0,Math.round(x));const h=Math.floor(x/60),m=x%60;return (h?h+' ч':'')+(h&&m?' ':'')+(m||!h?m+' мин':'')};
const nowM=()=>{const n=tzNow();return n.getUTCHours()*60+n.getUTCMinutes()};
const rd=()=>{try{return(window.RISK&&RISK.ids&&RISK.ids())||[]}catch(_){return[]}};
function rows(d){return evs(d).filter(e=>e.kind!='habit'&&!e.ad&&e.st&&e.en&&tm(e.en)>tm(e.st)&&!(e.done&&e.done[d])).sort((a,b)=>tm(a.st)-tm(b.st))}
function day(d){const m=nowM(),R=rows(d),end=+sv().rfend||1380,rem=Math.max(0,end-m),plan=R.reduce((a,e)=>a+(tm(e.en)>m?tm(e.en)-Math.max(tm(e.st),m):0),0);
 return{now:R.find(e=>tm(e.st)<=m&&m<tm(e.en)),next:R.find(e=>tm(e.st)>m),rem,plan,free:rem-plan,m}}
function item(i,l,d){const e=id2(i),dn=focDone(e,d);return `<div class="fci ${dn?'dn':''}" style="--c:${l.c}"><button type="button" class="fcck" data-act="fc-done" data-id="${esc(i)}" aria-pressed="${dn}" aria-label="${dn?'Снять отметку':'Отметить выполненным'}">${dn?'✓':''}</button><span class="fct" data-act="fc-open" data-id="${esc(i)}">${esc(ttl(i))}</span><button type="button" class="fcx" data-act="fc-rm" data-id="${esc(i)}" data-l="${esc(l.id)}" aria-label="Убрать из фокуса">✕</button></div>`}
window.vFocus=function(){try{
 const d=today(),r=focDay(S,d),sg=focSuggest(S,d,{risk:rd()}),any=Object.values(sg).flat().length,x=day(d),st=focStats(S,d,7),h=tzNow().getUTCHours(),ev=h>=18||(r.tot&&r.dn==r.tot);
 let o='<section class="fcw" aria-label="Фокус дня">';
 // сейчас / дальше
 o+=`<div class="fcn"><div class="fcnn"><small>Сейчас</small><b>${x.now?esc(x.now.title||'Без названия'):'Свободное окно'}</b><span>${x.now?x.now.st+'–'+x.now.en:(x.next?'до '+x.next.st:'встреч больше нет')}</span></div><div class="fcnn"><small>Дальше</small><b>${x.next?esc(x.next.title||'Без названия'):'—'}</b><span>${x.next?'в '+x.next.st:'можно выдохнуть'}</span></div></div>`;
 o+=`<div class="fcl ${x.free<0?'bad':x.free<60?'warn':''}">До отбоя ${hm(x.rem)} · запланировано ${hm(x.plan)} · ${x.free<0?'перегруз на '+hm(-x.free)+': что-то лучше перенести':'свободно '+hm(x.free)}</div>`;
 o+=`<div class="fcq"><button type="button" data-act="fc-fin" ${(x.now||x.next)?'':'disabled'}>✓ Готово</button><button type="button" data-act="fc-shift">⏱ Сдвинуть</button><button type="button" data-act="fc-timer" ${(x.now||x.next)?'':'disabled'}>▶ Таймер</button><button type="button" data-welopen="plan">✨ Автоплан</button></div>`;
 // фокус
 o+=`<div class="fch"><b>★ Фокус дня</b><span>${r.tot?r.dn+'/'+r.tot:''}${st.streak?' · серия '+st.streak+' дн.':''}</span></div>`;
 if(!r.tot){o+=any&&sv().fcs!==0?`<div class="fcp"><b>Выберите фокус на сегодня</b><p>Подобрал по срокам, приоритету и просрочкам. Принять всё или выбрать самому.</p>${focLv(S.set).filter(l=>sg[l.id]&&sg[l.id].length).map(l=>`<div class="fcg" style="--c:${l.c}"><small>${esc(l.t)}</small>${sg[l.id].map(i=>`<div class="fcs"><span>${esc(ttl(i))}</span><button type="button" data-act="fc-add" data-id="${esc(i)}" data-l="${esc(l.id)}">＋</button></div>`).join('')}</div>`).join('')}<button type="button" class="xpri" data-act="fc-all" style="min-height:44px">Принять всё</button></div>`:'<div class="fce">Фокус пока пуст. Добавьте задачу на сегодня, и я предложу, с чего начать.</div>'}
 else{o+=r.lv.map((l,i)=>(l.ids.length||i==0)?`<div class="fcg" style="--c:${l.c}"><small>${esc(l.t)} · ${l.dn}/${l.ids.length}${l.n?' из '+l.n:''}</small>${l.ids.map(i2=>item(i2,l,d)).join('')}${(!l.n||l.ids.length<l.n)?`<button type="button" class="fcpl" data-act="fc-pick" data-l="${esc(l.id)}">＋ Добавить</button>`:''}</div>`:'').join('');
  if(any&&sv().fcs!==0)o+=`<button type="button" class="fcpl" data-act="fc-all">＋ Дополнить подсказками</button>`}
 if(r.tot&&ev){const cl=r.dn==r.tot;o+=`<div class="fce ev">${cl?'🎉 Фокус закрыт '+r.dn+'/'+r.tot+(st.streak?' · серия '+st.streak+' дн.':''):'Итог дня: '+r.dn+'/'+r.tot+'. Незакрытое можно взять на завтра одним нажатием.'}${cl?'':'<br><button type="button" class="xpri" data-act="fc-carry" style="min-height:44px;margin-top:8px">Перенести на завтра</button>'}</div>`}
 if(st.tot)o+=`<div class="fcl">Неделя: закрыто ${st.pct}% · лучшая серия ${st.best} дн.</div>`;
 return o+'</section>'}catch(e){return ''}};
const rf=()=>{render();window.XP&&XP.rf&&XP.rf()};
async function pick(l){const d=today(),g=focGet(S,d),lv=focLv(S.set).find(z=>z.id==l),used=new Set(Object.values(g).flat()),C=S.ev.filter(e=>e.kind=='task'&&!used.has(e.id)&&!focDone(e,d)&&((e.date==d&&occ(e,d))||(e.date<d&&e.date>=fcAdd(d,-14)&&(!e.rep||e.rep.t=='none')))).sort((a,b)=>focScore(b,d)-focScore(a,d)).slice(0,6);
 if(!C.length){toast('Подходящих задач нет: добавьте задачу на сегодня');return}
 const v=await ui.choose('Добавить в «'+(lv?lv.t:'фокус')+'»','Выберите задачу:',[...C.map(e=>({t:(e.title||'Без названия').slice(0,40),v:e.id})),{t:'Отмена',v:null}]);if(!v)return;snap();if(focToggle(S,d,l,v)=='full')toast('Все места заняты');save();rf()}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-act^="fc-"]');if(!b)return;const a=b.dataset.act,d=today(),i=b.dataset.id,l=b.dataset.l;
 if(a=='fc-done'){const was=focDone(id2(i),d);tdone(e,i,d);setTimeout(()=>{rf();const r=focDay(S,d);if(!was&&r.tot&&r.dn==r.tot&&sv().fcc!==0)toast('🎉 Фокус дня закрыт! Так держать')},120);return}
 if(a=='fc-open'){window.XP&&XP.ed&&XP.ed(i);return}
 if(a=='fc-rm'){snap();const c=focGet(S,d);focSet(S,d,l,(c[l]||[]).filter(z=>z!=i));save();rf();return}
 if(a=='fc-add'){snap();focToggle(S,d,l,i);save();rf();return}
 if(a=='fc-all'){snap();focAccept(S,d,focSuggest(S,d,{risk:rd()}));save();rf();toast('Фокус собран');return}
 if(a=='fc-pick'){pick(l);return}
 if(a=='fc-carry'){snap();const n=focCarry(S,d);save();rf();toast('Перенёс на завтра: '+n);return}
 if(a=='fc-fin'){const x=day(d),t=x.now||x.next;if(t)tdone(e,t.id,d);return}
 if(a=='fc-shift'){window.RF&&RF.shift&&RF.shift();return}
 if(a=='fc-timer'){const x=day(d),t=x.now||x.next;if(t&&window.XF)XF.task(t.id);return}});
// настройки
const lvc=()=>{const L=focLv(S.set);return `<div class="card" id="fcset"><h3>Фокус дня</h3><p class="xn">Уровни фокуса: от 1 до 4. «Места» — сколько задач помещается (0 = без ограничения).</p>${L.map((l,i)=>`<div class="srow fcrow"><input data-fcs="t" data-i="${i}" value="${esc(l.t)}" maxlength="24" aria-label="Название уровня ${i+1}" style="min-height:44px"><input data-fcs="n" data-i="${i}" type="number" min="0" max="9" value="${l.n}" aria-label="Места" style="width:64px;min-height:44px"><input data-fcs="c" data-i="${i}" type="color" value="${l.c}" aria-label="Цвет" style="width:48px;min-height:44px">${L.length>1?`<button type="button" data-fcs="del" data-i="${i}" aria-label="Удалить уровень" style="min-height:44px;min-width:44px">✕</button>`:''}</div>`).join('')}<div class="bar">${L.length<4?'<button type="button" data-fcs="add" style="min-height:44px">＋ Уровень</button>':''}<button type="button" data-fcs="reset" style="min-height:44px">Сбросить</button></div><label class="xl" style="min-height:44px"><input type="checkbox" data-fcs="fcc" ${sv().fcc!==0?'checked':''}> Поздравлять, когда фокус закрыт</label><label class="xl" style="min-height:44px"><input type="checkbox" data-fcs="fcs" ${sv().fcs!==0?'checked':''}> Подсказывать фокус утром</label></div>`};
const set=f=>{S.set=S.set||{};f(S.set)};
document.addEventListener('change',e=>{const b=e.target.closest&&e.target.closest('[data-fcs]');if(!b)return;const k=b.dataset.fcs,i=+b.dataset.i;
 if(k=='fcc'||k=='fcs'){set(s=>{if(b.checked)delete s[k];else s[k]=0});save();return}
 if(k=='t'||k=='n'||k=='c'){const L=focLv(S.set);L[i][k]=k=='n'?Math.max(0,Math.min(9,+b.value||0)):b.value;set(s=>s.fl=L);save()}});
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button[data-fcs]');if(!b)return;const k=b.dataset.fcs,i=+b.dataset.i,L=focLv(S.set);
 if(k=='add'&&L.length<4){L.push({id:'l'+Date.now().toString(36),t:'Уровень '+(L.length+1),n:3,c:'#10b981'});set(s=>s.fl=L)}
 else if(k=='del'&&L.length>1){L.splice(i,1);set(s=>s.fl=L)}
 else if(k=='reset'){set(s=>delete s.fl)}else return;save();render()});
const v0=window.vAbout;if(v0)window.vAbout=function(){return v0.apply(this,arguments)+lvc()};
})();
