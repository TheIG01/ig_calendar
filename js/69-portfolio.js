/* v5.6 Агентство: «Портфель» (светофор по проектам), лимит часов 80/100%, утилизация недели,
   день «ревью клиентов» («кому написать»), регламенты (повторяющиеся пакеты задач с чек-листом),
   сводка проекта для клиента (копировать/CSV). Данные: S.set.rgl (регламенты), S.set.rvd (день ревью, 0=пн..6=вс),
   S.set.wcap (часов в неделю, по умолчанию 40), S.set.rgo (авто-создание регламентов, по умолчанию вкл).
   Миграции нет: все поля необязательные. Расчёты: shared/core.js (@@port). */
(()=>{
const $=id=>document.getElementById(id),V=id=>($(id)||{}).value||'',E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const H=m=>(m/60).toFixed(m%60?1:0).replace('.',',')+' ч',DN=['пн','вт','ср','чт','пт','сб','вс'],EV={w:'каждую неделю',m:'каждый месяц',q:'раз в квартал',y:'раз в год'};
const rvd=()=>S.set.rvd==null?4:+S.set.rvd,wcap=()=>+S.set.wcap||40,rgo=()=>(S.set.rgo??1)!=0;
const gp=p=>typeof projGoalPct=='function'?projGoalPct(p):(window.projGoalPct?window.projGoalPct(p):null);
const rows=()=>pgAll(S,today(),occ,dur,gp);
const LC={r:'#e5484d',y:'#f59e0b',g:'#16a34a',p:'#94a3b8'},LT={r:'Горит',y:'Внимание',g:'Норма',p:'Пауза'};
const dl=d=>d?(window.HUB&&HUB.dlb?HUB.dlb(d):d):'';
/* Часы недели по проектам и перегруз */
function week(){const w=wk(today()),pm={},days=[];let tot=0;for(let i=0;i<7;i++){const d=add(w,i);let dm=0;S.ev.forEach(e=>{if(e.kind=='habit'||e.ad)return;const o=occ(e,d);if(!o)return;const m=dur(o[0],o[1]);dm+=m;tot+=m;const k=e.proj||'';pm[k]=(pm[k]||0)+m});days.push(dm)}return{pm,tot,days,over:tot>wcap()*60,busy:days.map((m,i)=>m>600?DN[i]:'').filter(Boolean)}}
function sec(h,b){return `<div class="prt-s"><h4>${h}</h4>${b}</div>`}
function warn(r){return r.plan?(r.lim>=100?`<b style="color:#e5484d">лимит ${r.lim}%</b>`:r.lim>=80?`<b style="color:#d97706">лимит ${r.lim}%</b>`:`лимит ${r.lim}%`):'без лимита'}
function body(){
 const R=rows(),t=today(),W=week(),who=pgWho(S,t),isRv=new Date(t+'T00:00:00Z').getUTCDay()==(rvd()+1)%7;
 let h='';
 if(!R.length)return `<p class="xn">Проектов пока нет. Создайте проект во вкладке «Проекты», и здесь появится общая картина по всем клиентам.</p>`;
 const cnt={r:0,y:0,g:0,p:0};R.forEach(r=>cnt[r.l]++);
 h+=`<div class="xm2" style="margin-bottom:8px">${['r','y','g','p'].filter(k=>cnt[k]).map(k=>`<span><i class="prt-d" style="background:${LC[k]}"></i> ${LT[k]}: <b>${cnt[k]}</b></span>`).join('')}</div>`;
 if(who.length&&isRv)h+=`<div class="prt-rv"><b>Сегодня день ревью клиентов.</b> Кому написать: ${who.map(x=>E(x.cl)).join(', ')}.</div>`;
 h+=`<div class="prt-t">`+R.map(r=>`<div class="prt-r"><div class="prt-n"><i class="prt-d" style="background:${LC[r.l]}" title="${LT[r.l]}"></i><div><b>${E(r.t)}</b><small>${E(r.cl||'без клиента')} · ${E(r.why)}</small></div></div>`+
  `<div class="prt-c"><small>Ближайший шаг</small>${r.next?E(r.next.t)+' <small>'+dl(r.next.d)+'</small>':'<span style="color:var(--mut)">не задан</span>'}</div>`+
  `<div class="prt-c"><small>Месяц: факт / план</small><b>${H(r.mf)}</b> / ${H(r.mp)}<div class="xbar"><i style="width:${Math.min(100,r.plan?r.lim:0)}%;background:${r.lim>=100?'#e5484d':r.lim>=80?'#f59e0b':''}"></i></div><small>${warn(r)}</small></div>`+
  `<div class="prt-c"><small>Контакт</small>${r.nx?(r.nx<=t?'<b style="color:#e5484d">'+dl(r.nx)+' · пора</b>':dl(r.nx)):'не задан'}${r.gp==null?'':`<br><small>цели ${Math.round(r.gp)}%</small>`}</div>`+
  `<div class="prt-a"><button class="btn" data-prt="sum" data-id="${r.id}">Сводка клиенту</button></div></div>`).join('')+`</div>`;
 h+=sec('Утилизация недели',`<div class="xm2"><span>Всего <b>${H(W.tot)}</b> из ${wcap()} ч${W.over?' · <b style="color:#e5484d">перегруз</b>':''}</span>${W.busy.length?`<span>больше 10 ч в день: <b>${W.busy.join(', ')}</b></span>`:''}</div>`+
  Object.keys(W.pm).sort((a,b)=>W.pm[b]-W.pm[a]).slice(0,10).map(k=>{const p=PJ(k);return `<div class="xm2" style="margin-top:4px"><span style="min-width:40%">${E(p?p.t:'Без проекта')}</span><span><b>${H(W.pm[k])}</b> · ${W.tot?Math.round(W.pm[k]/W.tot*100):0}%</span></div>`}).join('')||'<p class="xn">На этой неделе ничего не запланировано.</p>');
 h+=sec('Кому написать',who.length?who.map(x=>`<div class="xm2"><span><b>${E(x.cl)}</b></span><span>${E(x.why)}</span></div>`).join(''):'<p class="xn">Все клиенты на связи, писать никому не нужно.</p>');
 h+=`<div class="xc2" style="margin-top:12px"><button class="btn" data-prt="rg">Регламенты</button><button class="btn" data-prt="csv">Таблица CSV</button><button class="btn" data-prt="set">Настроить</button></div>`;
 return h}
function open(){XT.show('Портфель проектов',body())}
/* Сводка проекта для клиента */
function sumTxt(id){const p=PJ(id);return p?pgRep(S,p,today(),occ,dur):''}
function copy(t){const ok=()=>toast('Скопировано',1);if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(ok,()=>XT.show('Сводка',`<textarea class="xin" rows="9" readonly>${E(t)}</textarea>`));else XT.show('Сводка',`<textarea class="xin" rows="9" readonly>${E(t)}</textarea>`)}
function csv(){const q=s=>'"'+String(s==null?'':s).replace(/"/g,'""')+'"',L=[['Проект','Клиент','Статус','Причина','Ближайший шаг','Дата шага','Факт, ч','План, ч','Лимит %','Следующий контакт','Цели %'].map(q).join(';')];rows().forEach(r=>L.push([r.t,r.cl,LT[r.l],r.why,r.next?r.next.t:'',r.next?r.next.d:'',(r.mf/60).toFixed(1),(r.mp/60).toFixed(1),r.plan?r.lim:'',r.nx,r.gp==null?'':Math.round(r.gp)].map(q).join(';')));
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+L.join('\r\n')],{type:'text/csv;charset=utf-8'}));a.download='portfolio-'+today()+'.csv';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)}
/* Регламенты */
const rgl=()=>{S.set.rgl=S.set.rgl||[];return S.set.rgl},rid=()=>Math.random().toString(36).slice(2,9);
const TPL=[{t:'Ежемесячный отчёт',ev:'m',day:1,list:['Собрать цифры за месяц','Написать выводы','Отправить клиенту','Согласовать план на месяц']},{t:'Продление договора',ev:'y',day:1,mo:1,list:['Проверить условия','Подготовить предложение','Обсудить с клиентом','Подписать']},{t:'Аудит проекта',ev:'q',day:5,list:['Проверить показатели','Найти точки роста','Обновить план работ','Показать клиенту']}];
function rgBody(){const L=rgl(),po=(S.proj||[]).filter(p=>!p.arch);
 return `<p class="xn">Регламент сам создаёт задачу с чек-листом в нужный день. Например, «ежемесячный отчёт» каждого 1-го числа.</p>`+
 (L.length?L.map((r,i)=>`<div class="xk" style="margin-bottom:8px"><div class="xtt"><b>${E(r.t)}</b><span style="color:var(--mut)">${EV[r.ev]||''}, ${r.day||1}-го${r.on===0?' · выкл':''}</span></div><div class="xm2"><span>${r.proj&&PJ(r.proj)?E(PJ(r.proj).t):'без проекта'}</span><span>пунктов: ${(r.list||[]).length}</span><span>последний раз: ${r.last?dl(r.last):'ещё не создавался'}</span></div><div class="xc2" style="margin-top:8px"><button class="btn" data-prt="rgnow" data-i="${i}">Создать сейчас</button><button class="btn" data-prt="rgon" data-i="${i}">${r.on===0?'Включить':'Выключить'}</button><button class="btn" data-prt="rgdel" data-i="${i}">Удалить</button></div></div>`).join(''):'<p class="xn">Регламентов пока нет. Добавьте типовые одной кнопкой или создайте свой.</p>')+
 `<div class="xn">Новый регламент</div><input id="rgt" class="xin" placeholder="Название, например: Ежемесячный отчёт" aria-label="Название регламента"><div class="xnr"><select id="rge" class="xin">${Object.keys(EV).map(k=>`<option value="${k}">${EV[k]}</option>`).join('')}</select><input id="rgd" class="xin" type="number" min="1" max="28" value="1" aria-label="Число месяца (для недели: день 1-7)"></div><select id="rgp" class="xin" style="margin-top:6px"><option value="">Без проекта</option>${po.map(p=>`<option value="${p.id}">${E(p.t)}</option>`).join('')}</select><textarea id="rgl" class="xin" rows="4" style="margin-top:6px" placeholder="Чек-лист: по пункту на строку"></textarea>`+
 `<div class="xc2" style="margin-top:12px"><button class="btn xpri" data-prt="rgadd">Добавить</button><button class="btn" data-prt="rgtpl">Типовые три</button><button class="btn" data-prt="back">Назад</button></div>`}
function mk(r,d){if(S.ev.some(e=>e.rg==r.id&&e.date==d))return 0;S.ev.push(rgTask(r,d,uid()));return 1}
/* Автосоздание: один раз при старте и раз в день; запись в KV одним пакетом */
function auto(){if(!rgo()||!S.set||!Array.isArray(S.set.rgl)||!S.set.rgl.length)return;const D=rgDue(S,today());if(!D.length)return;snap();let n=0;D.forEach(x=>{n+=mk(x.r,x.d);x.r.last=x.d});save();render&&render();toast('Регламенты: создано задач '+n,1)}
function setBody(){return `<div class="xn">День «ревью клиентов» (кому написать)</div><select id="prd" class="xin">${DN.map((n,i)=>`<option value="${i}"${i==rvd()?' selected':''}>${n}</option>`).join('')}</select><div class="xn">Норма часов в неделю (для перегруза)</div><input id="prw" class="xin" type="number" min="5" max="100" value="${wcap()}"><label class="srow" style="min-height:44px"><input type="checkbox" id="pra"${rgo()?' checked':''}> Создавать задачи по регламентам автоматически</label><div class="xc2" style="margin-top:12px"><button class="btn xpri" data-prt="setsave">Сохранить</button><button class="btn" data-prt="back">Назад</button></div>`}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-prt],[data-prtopen]');if(!b)return;if(b.dataset.prtopen!=null){open();return}const a=b.dataset.prt,i=+b.dataset.i;S.set=S.set||{};
 if(a=='sum'){const t=sumTxt(b.dataset.id);XT.show('Сводка для клиента',`<textarea id="prtx" class="xin" rows="9" readonly>${E(t)}</textarea><div class="xc2" style="margin-top:12px"><button class="btn xpri" data-prt="cp">Копировать</button><button class="btn" data-prt="back">Назад</button></div>`)}
 else if(a=='cp')copy(V('prtx'));else if(a=='back')open();else if(a=='csv')csv();
 else if(a=='rg')XT.show('Регламенты',rgBody());else if(a=='set')XT.show('Настройки портфеля',setBody());
 else if(a=='setsave'){snap();S.set.rvd=+V('prd');S.set.wcap=Math.min(100,Math.max(5,+V('prw')||40));S.set.rgo=$('pra').checked?1:0;save();toast('Сохранено',1);open()}
 else if(a=='rgadd'){const t=V('rgt').trim().slice(0,80);if(!t){$('rgt').focus();return}snap();rgl().push({id:rid(),on:1,t,ev:V('rge'),day:Math.min(28,Math.max(1,+V('rgd')||1)),mo:1,proj:V('rgp'),list:V('rgl').split('\n').map(x=>x.trim()).filter(Boolean).slice(0,30),last:''});save();XT.show('Регламенты',rgBody())}
 else if(a=='rgtpl'){snap();TPL.forEach(x=>{if(!rgl().some(r=>r.t==x.t))rgl().push({id:rid(),on:1,proj:'',last:'',...x})});save();XT.show('Регламенты',rgBody())}
 else if(a=='rgnow'){const r=rgl()[i];if(!r)return;snap();const n=mk(r,today());if(n){r.last=today();save();render&&render()}toast(n?'Задача создана':'На сегодня уже создана',1)}
 else if(a=='rgon'){const r=rgl()[i];if(r){snap();r.on=r.on===0?1:0;save();XT.show('Регламенты',rgBody())}}
 else if(a=='rgdel'){const r=rgl()[i];if(!r)return;ui.confirm('Удалить регламент «'+r.t+'»?\nУже созданные задачи останутся.','Удалить').then(ok=>{if(ok){snap();rgl().splice(i,1);save();XT.show('Регламенты',rgBody())}})}
});
/* Предупреждения 80/100% по лимиту: один раз за сессию на проект и уровень */
function limWarn(){let k;try{k=JSON.parse(sessionStorage.prtw||'{}')}catch(_){k={}}const out=[];rows().forEach(r=>{const lv=r.lim>=100?100:r.lim>=80?80:0;if(lv&&k[r.id]!=lv){k[r.id]=lv;out.push(E(r.t)+' — '+r.lim+'%')}});if(out.length){try{sessionStorage.prtw=JSON.stringify(k)}catch(_){}toast('Лимит часов: '+out.slice(0,3).join('; '),1)}}
const a0=window.agyHTML;
window.agyHTML=function(){return (HUB.st.arch?'':`<div class="xc2" style="margin-bottom:10px"><button class="btn xpri" data-prtopen="1" style="min-height:44px">Портфель проектов</button></div>`)+(a0?a0():'')};
window.PORT={open,auto,rows,limWarn};
setTimeout(()=>{try{if((S.proj||[]).length){auto();limWarn()}}catch(e){console.warn('port',e)}},2500);
})();
