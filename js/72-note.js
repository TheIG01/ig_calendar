// v6.4: «Заметка» за любой день. Пишет в дневник дня (S.rep) и отправляет в Google Docs в режиме «добавить»: дата-заголовок не дублируется.
(()=>{const q=s=>document.querySelector(s);
window.NoteDay={open(d){d=d||(typeof cur!='undefined'?cur:today());
 XT.show('📝 Заметка',`<label class="xl2">Дата<input type="date" id="ndd" value="${d}"></label><label class="xl2">Заметка<textarea id="ndt" rows="6" placeholder="Что важно записать за этот день?"></textarea></label><button class="xpri" data-nd="s">Сохранить</button><button data-nd="x">Отмена</button>`);
 setTimeout(()=>{const t=q('#ndt');t&&t.focus()},50)},
save(){const d=(q('#ndd')||{}).value,t=((q('#ndt')||{}).value||'').trim();if(!d||!t)return toast('Введите текст заметки',1);
 S.rep=S.rep||{};S.rep[d]=(S.rep[d]?S.rep[d]+'\n':'')+t;save();const u=S.set&&S.set.gdoc;XT.close();render();
 if(!u)return toast('Записано в дневник. Ссылка Apps Script не указана',1);
 fetch(u,{method:'POST',mode:'no-cors',headers:{'content-type':'text/plain'},body:JSON.stringify({h:RH(d),t,m:'append'})}).then(()=>toast('Заметка в дневнике и Google Docs',1),()=>toast('В дневник записано, в Google Docs не ушло',1))}};
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-nd]');if(!b)return;b.dataset.nd=='s'?NoteDay.save():XT.close()});
})();
