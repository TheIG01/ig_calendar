/* v5.8: типы уведомлений со своим временем (S.set.nx), план спорта на неделю (S.set.spp: 7 строк, пн–вс) */
(()=>{
const E=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ROWS=[['hab','Привычки','Вечером напомню, какие привычки ещё не отмечены',1],['rit','Итог дня','Напомню записать итог дня, если он пустой',1],['rev','Ревью клиентов','В день ревью: кому написать',1],['bed','Отбой','За время до отбоя (см. «Сон»)',0],['end','Конец задачи (бот)','«Не отметили?» в Telegram, когда время этапа вышло',0],['miss','Не отметили? (браузер)','Уведомление в браузере через 5 минут после конца задачи',0]];
const DR=[[0,'без напоминаний'],[5,'за 5 мин'],[10,'за 10 мин'],[15,'за 15 мин'],[30,'за 30 мин'],[60,'за 1 час']];
function html(set){set=set||{};const dr=set.drem!=null?set.drem:15;
 const rows=ROWS.map(([k,t,h,tm])=>{const c=nxCfg(set,k);return `<div class="srow" style="display:block"><label class="xl" style="min-height:44px"><input type="checkbox" data-nx="${k}" data-f="on" ${c.on?'checked':''}> <b>${t}</b></label><small style="color:var(--mut)">${h}</small>${tm?`<div style="margin-top:4px"><input type="time" data-nx="${k}" data-f="t" value="${E(c.t)}" aria-label="Время: ${t}" style="min-height:44px"></div>`:''}</div>`}).join('');
 return `<div class="card" id="nxbox"><h3>Типы уведомлений</h3><div class="srow" style="display:block"><b>Подготовка к этапу</b><div style="margin-top:4px"><select data-nx="prep" data-f="m" aria-label="Подготовка к этапу" style="min-height:44px">${DR.map(([v,l])=>`<option value="${v}" ${v==dr?'selected':''}>${l}</option>`).join('')}</select></div></div>${rows}</div>`}
const DN=['Пн','Вт','Ср','Чт','Пт','Сб','Вс'];
function spHtml(){const p=(S.set&&S.set.spp)||[];return `<div class="xn" style="margin-top:10px">План недели</div>`+DN.map((n,i)=>`<div class="xm2"><span>${n}</span><input class="xin" data-spp="${i}" value="${E(p[i]||'')}" placeholder="Отдых" maxlength="40" aria-label="План: ${n}" style="min-height:44px"></div>`).join('')}
document.addEventListener('change',e=>{const t=e.target;if(!t.closest||typeof S=='undefined')return;
 const x=t.closest('[data-nx]');if(x){S.set=S.set||{};const k=x.dataset.nx,f=x.dataset.f;if(k=='prep'){S.set.drem=+x.value}else{S.set.nx=S.set.nx||{};const o=S.set.nx[k]=S.set.nx[k]||{};if(f=='on')o.on=x.checked?1:0;else if(/^\d{1,2}:\d{2}$/.test(x.value))o.t=x.value}if(typeof save=='function')save();return}
 const s=t.closest('[data-spp]');if(s){S.set=S.set||{};const p=S.set.spp=(S.set.spp||[]).slice(0,7);while(p.length<7)p.push('');p[+s.dataset.spp]=s.value.trim().slice(0,40);S.set.spp=p;if(typeof save=='function')save()}});
const wait=()=>{if(window.NC){const h0=NC.html;NC.html=(a,b,c)=>h0(a,b,c)+html(a)}else setTimeout(wait,50)};wait();
window.NXU={html,spHtml};
})();
