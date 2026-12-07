// ОБЩЕЕ ЯДРО сайта и бота. Правьте ТОЛЬКО здесь, затем: node tools/build.js
// @@occ
const occ=(e,d)=>{const r=e.rep||{t:'none'},n=r.n||1;if(d<e.date||(r.end&&d>r.end))return 0;if(e.ex&&e.ex.includes(d))return 0;const a=P(e.date),b=P(d),T=[e.st,e.en];
if(r.t=='none')return d==e.date?T:0;
if(r.t=='daily')return Math.round((b-a)/864e5)%n?0:T;
if(r.t=='weekly'){const w=b.getUTCDay(),ds=r.sched?Object.keys(r.sched).map(Number):r.days?.length?r.days:[a.getUTCDay()];return ds.includes(w)&&!(Math.round((P(wk(d))-P(wk(e.date)))/6048e5)%n)?(r.sched?.[w]||T):0}
if(r.t=='monthly'){if(((b.getUTCFullYear()-a.getUTCFullYear())*12+b.getUTCMonth()-a.getUTCMonth())%n)return 0;if(!r.mo)return b.getUTCDate()==a.getUTCDate()?T:0;const o=r.mo,y=b.getUTCFullYear(),m=b.getUTCMonth(),dt=b.getUTCDate(),L=new Date(Date.UTC(y,m+1,0)).getUTCDate();if(o.wd==8){if(o.ord!=-1)return 0;let x=L;while([0,6].includes(new Date(Date.UTC(y,m,x)).getUTCDay()))x--;return dt==x?T:0}return b.getUTCDay()==o.wd&&(o.ord==-1?dt+7>L:Math.ceil(dt/7)==o.ord)?T:0}
return b.getUTCDate()==a.getUTCDate()&&b.getUTCMonth()==a.getUTCMonth()&&!((b.getUTCFullYear()-a.getUTCFullYear())%n)?T:0};
// @@parse
const WA_='(?:понедельник\\S*|вторник\\S*|сред\\S*|четверг\\S*|пятниц\\S*|суббот\\S*|воскресень\\S*|пн|вт|ср|чт|пт|сб|вс)(?=[\\s,.!?])',WN_=s=>({во:0,вс:0,по:1,пн:1,вт:2,ср:3,че:4,чт:4,пя:5,пт:5,су:6,сб:6})[s.slice(0,2).toLowerCase()],MI_=['янв','фев','мар','апр','мая','июн','июл','авг','сен','окт','ноя','дек'];
function parse(t,today,now){let d=today,st='09:00',du=60,x=' '+t.replace(/[,;]/g,' ')+' ',hd=0,ht=0,e2=null,r,rp=null,ad=0;
const T=(a,b)=>pad(+a)+':'+pad(+(b||0)),R=(re,f)=>{if(rp)return;const m=x.match(re);if(m){rp=f(m);x=x.replace(m[0],' ');hd=1}};
if(r=x.match(/\s(?:весь\s+день|важная\s+дата|без\s+времени)/i)){ad=1;x=x.replace(r[0],' ')}
x=x.replace(/\sсейчас\s*[-–—]\s*(\d{1,2})(?:[:.\s]?(\d{2}))?(?=\s)/i,(m,a,b)=>{const tn=now.getUTCHours()*60+now.getUTCMinutes();return +a<24&&+(b||0)<60?(hd=1,' '+pad(Math.floor(tn/60))+':'+pad(tn%60)+'-'+pad(+a)+':'+pad(+(b||0))+' '):m});
x=x.replace(/(?<![\d:.])(\d{1,2})[:\s]?(\d{2})\s*[-–—]\s*(\d{1,2})[:\s]?(\d{2})(?![\d:.])/g,(m,a,b,c,d)=>+a<24&&+b<60&&+c<24&&+d<60?pad(+a)+':'+pad(+b)+'-'+pad(+c)+':'+pad(+d):m);
R(/\s(?:кажд\S+\s+)?последн\S*\s+рабоч\S*\s+день(?:\s+месяц\S*)?/i,()=>({t:'monthly',mo:{ord:-1,wd:8}}));
R(new RegExp('\\sкажд\\S+\\s+(\\d|перв\\S*|втор\\S*|трет\\S*|четв\\S*|пят\\S*|последн\\S*)[-\\s]?(?:й|го|я|е|ый|ая|ое|ий)?\\s+('+WA_+')','i'),m=>({t:'monthly',mo:{ord:/^\d/.test(m[1])?+m[1]:/^перв/i.test(m[1])?1:/^втор/i.test(m[1])?2:/^трет/i.test(m[1])?3:/^четв/i.test(m[1])?4:/^пят/i.test(m[1])?5:-1,wd:WN_(m[2])}}));
R(/\s(?:кажд\S+\s+день|ежедневно)/i,()=>({t:'daily'}));
R(/\s(?:по\s+будням|в\s+будни|кажд\S+\s+будн\S+(?:\s+день)?)/i,()=>({t:'weekly',days:[1,2,3,4,5]}));
R(/\s(?:по\s+выходным|кажд\S+\s+выходн\S*)/i,()=>({t:'weekly',days:[6,0]}));
R(new RegExp('\\sкажд\\S+\\s+('+WA_+')','i'),m=>({t:'weekly',days:[WN_(m[1])]}));
R(new RegExp('\\sпо\\s+((?:'+WA_+'[\\s,и]*)+)','i'),m=>({t:'weekly',days:[...new Set((m[1].match(/[а-я]+/gi)||[]).filter(w=>w!='и').map(w=>WN_(w)))].filter(v=>v!=null)}));
R(/\sкажд\S+\s+(\d+)\s*(дн|недел|месяц)\S*/i,m=>({t:/^дн/i.test(m[2])?'daily':/^н/i.test(m[2])?'weekly':'monthly',n:+m[1],days:[]}));
R(/\sкажд\S+\s+недел\S*/i,()=>({t:'weekly',days:[]}));
R(/\sкажд\S+\s+месяц\S*/i,()=>({t:'monthly'}));
R(/\s(?:кажд\S+\s+год\S*|ежегодно)/i,()=>({t:'yearly'}));
if(r=x.match(/(?:\s(?:в|с))?\s*(\d{1,2}):(\d{2})\s*[-–]\s*(\d{1,2}):(\d{2})/)||x.match(/\sс\s+(\d{1,2})(?::(\d{2}))?\s+до\s+(\d{1,2})(?::(\d{2}))?/)){st=T(r[1],r[2]);e2=T(r[3],r[4]);x=x.replace(r[0],' ');ht=1}
else if(r=x.match(/через\s+(\d+)\s*(мин|час)\S*/i)){const n=+r[1]*(/^ч/i.test(r[2])?60:1),tt=now.getUTCHours()*60+now.getUTCMinutes()+n;st=hm(tt%1440);if(tt>=1440)d=add(d,1);ht=hd=1;x=x.replace(r[0],' ')}
else if(r=x.match(/(?:\s(?:в|к))?\s+(\d{1,2}):(\d{2})/)){st=T(r[1],r[2]);ht=1;x=x.replace(r[0],' ')}
else if(r=x.match(/\s(?:в|к)\s+(\d{1,2})(?=\s)/)){st=T(r[1]);ht=1;x=x.replace(r[0],' ')}
else if(r=x.match(/\sв\s+полдень/i)){st='12:00';ht=1;x=x.replace(r[0],' ')}
if(!ht&&(r=x.match(/\s(утром|днём|днем|вечером|ночью)(?=[\s.!?])/i))){st={утром:'09:00',днём:'13:00',днем:'13:00',вечером:'19:00',ночью:'23:00'}[r[1].toLowerCase()];ht=1;x=x.replace(r[0],' ')}
if(r=x.match(/на\s+(\d+(?:[.,]\d+)?)\s*(ч|мин)\S*/i)){const v=parseFloat(r[1].replace(',','.'));du=/^ч/i.test(r[2])?v*60:v;x=x.replace(r[0],' ')}
if(rp&&rp.days&&rp.days.length){let i=0;while(i<7&&!rp.days.includes(P(add(today,i)).getUTCDay()))i++;d=add(today,i)}
else if(/послезавтра/i.test(x)){d=add(today,2);hd=1;x=x.replace(/послезавтра/i,' ')}
else if(r=x.match(/завтр\S*/i)){d=add(today,1);hd=1;x=x.replace(r[0],' ')}
else if(/сегодня/i.test(x)){hd=1;x=x.replace(/сегодня/i,' ')}
else if(r=x.match(/через\s+(\d+)\s*(дн|недел)\S*/i)){d=add(today,+r[1]*(/^н/i.test(r[2])?7:1));hd=1;x=x.replace(r[0],' ')}
else if(r=x.match(new RegExp('\\s(?:в|во|на)\\s+('+WA_+')','i'))){d=add(today,(WN_(r[1])-P(today).getUTCDay()+7)%7||7);hd=1;x=x.replace(r[0],' ')}
else if(r=x.match(/\sна\s+выходных/i)){d=add(today,(6-P(today).getUTCDay()+7)%7);hd=1;x=x.replace(r[0],' ')}
else if(r=x.match(new RegExp('(\\d{1,2})\\s+('+MI_.join('|')+')\\S*','i'))){const y=+today.slice(0,4),mi=MI_.indexOf(r[2].toLowerCase().slice(0,3)==='мая'?'мая':r[2].toLowerCase().slice(0,3));let c=`${y}-${pad(mi+1)}-${pad(r[1])}`;if(c<today)c=`${y+1}-${pad(mi+1)}-${pad(r[1])}`;d=c;hd=1;x=x.replace(r[0],' ')}
else if(r=x.match(/(\d{1,2})\.(\d{1,2})(?:\.(\d{2,4}))?/)){const y=r[3]?(+r[3]<100?2000+ +r[3]:+r[3]):+today.slice(0,4);let c=`${y}-${pad(r[2])}-${pad(r[1])}`;if(!r[3]&&c<today)c=`${y+1}-${pad(r[2])}-${pad(r[1])}`;d=c;hd=1;x=x.replace(r[0],' ')}
else if(r=x.match(/(\d{1,2})\s+числа/i)){let y=+today.slice(0,4),m=+today.slice(5,7),c=`${y}-${pad(m)}-${pad(r[1])}`;if(c<today){m++;if(m>12){m=1;y++}c=`${y}-${pad(m)}-${pad(r[1])}`}d=c;hd=1;x=x.replace(r[0],' ')}
let ti=x.replace(/\s+/g,' ').trim().replace(/^(?:(?:в|во|на|с|по|к|и)\s+)+/i,'').replace(/(?:\s+(?:в|во|на|с|по|к|и))+$/i,'');ti=ti.charAt(0).toUpperCase()+ti.slice(1);
const en=e2||hm(Math.min(1439,tm(st)+du));let rep=null;if(rp){rep={t:rp.t,n:rp.n||1};if(rp.mo)rep.mo=rp.mo;if(rp.t=='weekly'){const ds=rp.days&&rp.days.length?rp.days:[P(d).getUTCDay()];rep.sched=Object.fromEntries(ds.map(w=>[w,[st,en]]))}}
return{date:d,st:ad?'00:00':st,en:ad?'00:00':en,title:ti,hd,ht,rep,ad}}

// @@reflow
const rfT=s=>{const a=String(s||'0:0').split(':');return(+a[0]||0)*60+(+a[1]||0)},rfS=m=>pad(Math.floor(m/60)%24)+':'+pad(m%60);
const rfList=(evs,d,o)=>{o=o||{};const L=[];for(const e of evs||[]){if(e.kind=='habit'||e.ad||!e.st||!e.en||(e.tags&&e.tags.includes('таймер')))continue;const t=occ(e,d);if(!t)continue;const s=rfT(t[0]),en=rfT(t[1]);if(en<=s)continue;const rp=!!(e.rep&&e.rep.t&&e.rep.t!='none');L.push({id:e.id,s,e:en,fix:!!(e.fix||e.pin||rp||(e.kind!='task'&&!o.evFloat)),done:!!(e.done&&e.done[d]),pri:e.pri||0,rp})}return L};
const reflow=(L,o)=>{o=o||{};const buf=+o.buf||0,end=o.end==null?1380:o.end,by=+o.by||0,fr=+o.from||0,it=L.filter(x=>!x.done||x.id===o.id).map(x=>({...x,d:x.e-x.s})).sort((a,b)=>a.s-b.s||a.e-b.e),ci=o.id==null?-1:it.findIndex(x=>x.id===o.id),Z={moves:[],conf:[],tom:[]};
if(o.id!=null&&ci<0)return Z;const C=ci>=0?it[ci]:null,late=C?o.at>C.e:by>0;if(!late&&!(C&&o.early))return Z;const cur0=C?o.at+buf:0;
const run=drop=>{let dl=C?o.at-C.e:by,cur=cur0,po=C?C.e:0,pend=[],cf=[],segs=[],stop=false,mv=[];const chk=lim=>{const bad=pend.filter(x=>x.ne>lim);if(bad.length){bad.forEach(x=>cf.push(x.id));segs.push({p:pend.slice(),lim})}pend=[]};
it.forEach((x,i)=>{if(drop.has(x.id)||x===C)return;const act=C?i>ci:x.e>fr;if(!act||stop)return;
if(x.fix){chk(x.s);cur=Math.max(cur,x.e+buf);po=x.e;if(C){if(late)dl=0;else stop=true}return}
const ns=Math.max(x.s+dl,cur);
x.ns=ns;x.ne=ns+x.d;cur=x.ne+buf;po=x.e;pend.push(x);if(ns!=x.s||x.d!=x.e-x.s)mv.push({id:x.id,s:ns,e:x.ne})});
chk(end);return{mv,cf,segs}};
const drop=new Set(),tom=[];let r=run(drop);
if(r.cf.length&&o.fit=='squeeze')for(let k=0;k<4&&r.cf.length;k++){let ch=0;r.segs.forEach(g=>{const n=g.p.length,need=g.p.reduce((a,x)=>a+x.d,0)+buf*(n-1),av=g.lim-g.p[0].ns;if(av<need&&av/need>=.5){const q=av/need;g.p.forEach(x=>{x.d=Math.max(5,Math.floor(x.d*q))});ch=1}});if(!ch)break;r=run(drop)}
if(r.cf.length&&o.fit=='tomorrow')for(let k=0;k<it.length&&r.cf.length;k++){const c=r.segs[0].p.slice().sort((a,b)=>a.pri-b.pri||b.s-a.s)[0];if(!c)break;drop.add(c.id);tom.push(c.id);r=run(drop)}
return{moves:r.mv,conf:[...new Set(r.cf)],tom}};

// @@focus
const FC_DEF=[{id:'m',t:'Главное',n:3,c:'#2f6bff'},{id:'i',t:'Важное',n:5,c:'#f59e0b'},{id:'s',t:'Если успею',n:0,c:'#94a3b8'}],
fcAdd=(d,n)=>{const x=new Date(d+'T00:00:00Z');x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10)},
focLv=set=>{let L=set&&set.fl;if(!Array.isArray(L)||!L.length)return FC_DEF.map(x=>({...x}));const u=new Set();return L.slice(0,4).map((x,i)=>{let id=String(x&&x.id||'l'+i);while(u.has(id))id+='x';u.add(id);return{id,t:String(x&&x.t||'Уровень '+(i+1)).slice(0,24),n:Math.max(0,Math.min(9,Math.floor(+(x&&x.n))||0)),c:/^#[0-9a-f]{6}$/i.test(x&&x.c)?x.c:'#2f6bff'}})},
focDone=(e,d)=>!!(e&&e.done&&(e.done[d]||((!e.rep||e.rep.t=='none')&&e.date&&e.done[e.date]))),
focGet=(S,d)=>{const L=focLv(S.set),M=new Set((S.ev||[]).map(e=>e.id)),F=(S.foc&&S.foc[d])||{},R={};L.forEach((l,i)=>{let a=F[l.id];if(!a&&i==0&&S.top&&S.top[d])a=S.top[d];R[l.id]=(a||[]).filter(x=>M.has(x))});return R},
focSet=(S,d,lid,ids)=>{const L=focLv(S.set),l=L.find(x=>x.id==lid);if(!l)return false;const cur=focGet(S,d);ids=[...new Set(ids)];if(l.n)ids=ids.slice(0,l.n);L.forEach(x=>{cur[x.id]=x.id==lid?ids:cur[x.id].filter(i=>!ids.includes(i))});S.foc=S.foc||{};S.foc[d]=cur;S.top=S.top||{};S.top[d]=cur[L[0].id].slice();Object.keys(S.foc).forEach(k=>{if(k<fcAdd(d,-60))delete S.foc[k]});return true},
focToggle=(S,d,lid,id)=>{const cur=focGet(S,d),a=cur[lid]||[],l=focLv(S.set).find(x=>x.id==lid);if(!l)return 'no';if(a.includes(id))return focSet(S,d,lid,a.filter(x=>x!=id)),'off';if(l.n&&a.length>=l.n)return 'full';return focSet(S,d,lid,a.concat(id)),'on'},
focScore=(e,d,o)=>{o=o||{};let s=(e.pri||0)*3;const dl=e.dl||e.due||'',od=e.date&&e.date<d&&(!e.rep||e.rep.t=='none')?Math.round((new Date(d)-new Date(e.date))/864e5):0;s+=Math.min(od,10)*2;if(dl){const k=Math.round((new Date(dl)-new Date(d))/864e5);if(k<=0)s+=9;else if(k<=2)s+=6;else if(k<=7)s+=2}if(e.date==d)s+=2;if(e.goal)s+=2;if(e.proj&&o.risk&&o.risk.includes(e.proj))s+=4;return s},
focSuggest=(S,d,o)=>{const L=focLv(S.set),cur=focGet(S,d),used=new Set(Object.values(cur).flat()),C=S.ev.filter(e=>e.kind=='task'&&!used.has(e.id)&&!focDone(e,d)&&((e.date==d&&occ(e,d))||(e.date<d&&e.date>=fcAdd(d,-14)&&(!e.rep||e.rep.t=='none')))).map(e=>({e,s:focScore(e,d,o)})).sort((a,b)=>b.s-a.s||(a.e.st||'').localeCompare(b.e.st||'')),R={};let k=0;L.forEach(l=>{const room=l.n?l.n-cur[l.id].length:0;R[l.id]=C.slice(k,k+Math.max(0,room)).map(x=>x.e.id);k+=R[l.id].length});return R},
focAccept=(S,d,sg)=>{focLv(S.set).forEach(l=>{const a=(sg||{})[l.id]||[];if(a.length)focSet(S,d,l.id,focGet(S,d)[l.id].concat(a))});return focGet(S,d)},
focDay=(S,d)=>{const L=focLv(S.set),g=focGet(S,d),ev=new Map(S.ev.map(e=>[e.id,e])),r={tot:0,dn:0,lv:[]};L.forEach(l=>{const a=g[l.id],n=a.filter(i=>focDone(ev.get(i),d)).length;r.tot+=a.length;r.dn+=n;r.lv.push({id:l.id,t:l.t,c:l.c,n:l.n,ids:a,dn:n})});r.first=r.lv[0];return r},
focStats=(S,d,days)=>{days=days||7;let tot=0,dn=0,streak=0,run=0,best=0,live=true;for(let i=0;i<days;i++){const x=focDay(S,fcAdd(d,-i));tot+=x.tot;dn+=x.dn}for(let i=0;i<60;i++){const f=focDay(S,fcAdd(d,-i)).first,ok=f.ids.length>0&&f.dn==f.ids.length;if(ok){run++;if(live)streak=run}else{if(i==0)continue;live=false;run=0}best=Math.max(best,run)}return{tot,dn,pct:tot?Math.round(dn/tot*100):0,streak,best}},
focCarry=(S,d)=>{const t=fcAdd(d,1),g=focGet(S,d),ev=new Map(S.ev.map(e=>[e.id,e])),L=focLv(S.set);let c=0;L.forEach(l=>{const mv=g[l.id].filter(i=>{const e=ev.get(i);return e&&!focDone(e,d)});mv.forEach(i=>{const e=ev.get(i);if(e&&e.kind=='task'&&(!e.rep||e.rep.t=='none')&&e.date<=d){e.date=t;c++}});if(mv.length){const nx=focGet(S,t)[l.id]||[];focSet(S,t,l.id,nx.concat(mv))}});return c};
// @@port
const pgAdd=(d,n)=>{const x=new Date(d+'T00:00:00Z');x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10)},
pgOpenTasks=(S,p,t)=>(S.ev||[]).filter(e=>e.proj==p.id&&e.kind=='task'&&(!e.rep||e.rep.t=='none')&&!(e.done&&e.done[e.date])&&e.status!='idea'),
pgMonthMin=(S,p,t,occ,dur)=>{const m0=t.slice(0,8)+'01',y=+t.slice(0,4),mo=+t.slice(5,7),e=new Date(Date.UTC(y,mo,0)).toISOString().slice(0,10);let f=0,pl=0;for(let d=m0;d<=e;d=pgAdd(d,1))(S.ev||[]).forEach(v=>{if(v.proj!=p.id||v.kind=='habit'||v.ad)return;const o=occ(v,d);if(!o)return;const m=dur(o[0],o[1]);pl+=m;if(d<t||(v.done&&v.done[d]))f+=m});return{f,pl}},
pgLast=(S,ids,t)=>{let last='';(S.ev||[]).forEach(e=>{if(!ids.has(e.proj)||!e.done)return;Object.keys(e.done).forEach(d=>{if(e.done[d]&&d<=t&&d>last)last=d})});return last},
pgRow=(S,p,t,occ,dur,gp)=>{const op=pgOpenTasks(S,p,t),od=op.filter(e=>e.date<t),nx=op.filter(e=>e.date>=t).sort((a,b)=>a.date.localeCompare(b.date)||String(a.st).localeCompare(String(b.st)))[0]||od[0]||null,mm=pgMonthMin(S,p,t,occ,dur),lim=+p.plan?Math.round(mm.pl/((+p.plan)*60)*100):0,due=!!p.nx&&p.nx<=t;let l='g',why='всё в порядке';if(p.ps){l='p';why='на паузе'}else if(od.length){l='r';why='просрочено: '+od.length}else if(lim>=100){l='r';why='лимит часов исчерпан'}else if(due){l='y';why='пора написать клиенту'}else if(lim>=80){l='y';why='лимит часов '+lim+'%'}else if(!nx){l='y';why='нет ближайшего шага'}return{id:p.id,t:p.t,c:p.c,cl:p.cl||'',l,why,od:od.length,next:nx?{t:nx.title||'Без названия',d:nx.date}:null,mf:mm.f,mp:mm.pl,plan:+p.plan||0,lim,nx:p.nx||'',gp:gp==null?null:gp}},
pgLight=r=>({r:3,y:2,g:1,p:0})[r.l],
pgAll=(S,t,occ,dur,gp)=>(S.proj||[]).filter(p=>!p.arch).map(p=>pgRow(S,p,t,occ,dur,gp?gp(p):null)).sort((a,b)=>pgLight(b)-pgLight(a)||a.t.localeCompare(b.t,'ru')),
pgWho=(S,t,days)=>{days=days||14;const G={};(S.proj||[]).filter(p=>!p.arch&&p.cl&&!p.ps).forEach(p=>(G[p.cl]=G[p.cl]||[]).push(p));return Object.keys(G).map(n=>{const ids=new Set(G[n].map(p=>p.id)),last=pgLast(S,ids,t),nx=G[n].map(p=>p.nx).filter(Boolean).sort()[0]||'',ago=last?Math.round((Date.parse(t)-Date.parse(last))/864e5):null,why=nx&&nx<=t?'назначено на '+nx:ago==null?'контактов ещё не было':ago>=days?ago+' дн. без контакта':'';return{cl:n,last,nx,ago,why}}).filter(x=>x.why).sort((a,b)=>(b.ago==null?999:b.ago)-(a.ago==null?999:a.ago))},
pgRep=(S,p,t,occ,dur)=>{const mm=pgMonthMin(S,p,t,occ,dur),h=m=>(m/60).toFixed(m%60?1:0).replace('.',',')+' ч',dn=[],nx=[];(S.ev||[]).forEach(e=>{if(e.proj!=p.id||e.kind!='task'||(e.rep&&e.rep.t!='none'))return;const d=e.done&&e.done[e.date];if(d&&e.date>=t.slice(0,8)+'01')dn.push(e.title||'Без названия');else if(!d&&e.status!='idea')nx.push([e.date,e.title||'Без названия'])});nx.sort();return[p.t+(p.cl?' ('+p.cl+')':''),'Часы за месяц: отработано '+h(mm.f)+(p.plan?' из '+p.plan+' ч':'')+(mm.pl>mm.f?', запланировано ещё '+h(mm.pl-mm.f):''),'Сделано: '+(dn.length?dn.slice(0,12).join('; '):'пока ничего'),'Дальше: '+(nx.length?nx.slice(0,8).map(x=>x[1]).join('; '):'новых задач нет')].join('\n')},
rgDue=(S,t)=>((S.set&&S.set.rgl)||[]).filter(r=>r&&r.on!==0&&r.t&&r.ev&&(r.ev=='w'||r.ev=='m'||r.ev=='q'||r.ev=='y')).map(r=>{const dm=Math.min(28,Math.max(1,+r.day||1)),y=+t.slice(0,4),mo=+t.slice(5,7);let d;if(r.ev=='w'){const dw=(new Date(t+'T00:00:00Z').getUTCDay()+6)%7,s=pgAdd(t,-dw);d=pgAdd(s,Math.min(6,Math.max(1,dm)-1))}else{const per=r.ev=='m'?1:r.ev=='q'?3:12,k=Math.floor((mo-1)/per)*per+1,mm=r.ev=='m'?mo:k+(r.ev=='y'?Math.min(11,Math.max(0,+r.mo-1||0)):0);d=y+'-'+String(mm).padStart(2,'0')+'-'+String(dm).padStart(2,'0')}return{r,d}}).filter(x=>x.d<=t&&(!x.r.last||x.r.last<x.d)),
rgTask=(r,d,uid)=>({id:uid,kind:'task',title:r.t,date:d,st:'00:00',en:'00:00',ad:1,pri:+r.pri||2,cat:'Агентство',proj:r.proj||'',rep:{t:'none',n:1},done:{},note:(r.list||[]).map(x=>'☐ '+x).join('\n'),rg:r.id})

// @@plan
const apT=s=>{const a=String(s||'0:0').split(':');return(+a[0]||0)*60+(+a[1]||0)},apS=m=>String(Math.floor(m/60)%24).padStart(2,'0')+':'+String(m%60).padStart(2,'0'),
apAdd=(d,n)=>{const x=new Date(d+'T00:00:00Z');x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10)},
apNoTime=e=>!!e.ad||((!e.st||e.st=='00:00')&&(!e.en||e.en=='00:00')),
apBusy=(S,d,occ)=>{const L=[];(S.ev||[]).forEach(e=>{if(e.kind=='habit'||(e.kind=='task'&&apNoTime(e))||e.ad||!e.st||!e.en)return;const t=occ(e,d);if(!t)return;const s=apT(t[0]);let en=apT(t[1]);if(en<=s)en=1440;L.push([s,en])});return L.sort((a,b)=>a[0]-b[0])},
apTasks=(S,d)=>{const dn=e=>!!(e.done&&e.done[e.date]),dep=e=>{const t=e.dep&&(S.ev||[]).find(v=>v.id==e.dep);return!!(t&&!dn(t))};return(S.ev||[]).filter(e=>e.kind=='task'&&(!e.rep||e.rep.t=='none')&&e.status!='idea'&&!dn(e)&&apNoTime(e)&&e.date&&e.date<=d&&e.date>=apAdd(d,-14)&&!dep(e))},
apPlan=(S,d,occ,o)=>{o=o||{};const from=o.from==null?540:o.from,end=o.end==null?1140:o.end,buf=o.buf==null?10:o.buf,def=o.def||30,cut=o.cut==null?780:o.cut,lo=Math.max(from,o.now==null?0:o.now);
const B=apBusy(S,d,occ),W=[];let cur=lo;B.forEach(b=>{const s=b[0]-buf;if(s-cur>=5)W.push([cur,Math.min(s,end)]);cur=Math.max(cur,b[1]+buf)});if(end-cur>=5)W.push([cur,end]);
const W2=W.filter(w=>w[1]-w[0]>=5);
const sc=e=>typeof focScore=='function'?focScore(e,d):(e.pri||0)*3,L=apTasks(S,d).map(e=>{const du=Math.max(5,Math.min(240,Math.round(+e.est||+e.dur||def)));return{e,du,sc:sc(e),deep:(e.pri||0)>=2||du>=60}}).sort((a,b)=>b.sc-a.sc||b.du-a.du),items=[],left=[];
L.forEach(x=>{const st=(w,lt)=>lt?Math.max(w[0],cut):w[0],ok=(w,lt)=>w[1]-st(w,lt)>=x.du,pi=(lt)=>{const a=W2.findIndex(w=>(lt?w[1]>cut:w[0]<cut)&&ok(w,lt));return a>=0?a:W2.findIndex(w=>ok(w,false))};
 const lt=!x.deep,i=pi(lt);if(i<0){left.push(x.e.id);return}const w=W2[i],s=st(w,lt&&w[1]>cut&&ok(w,true));items.push({id:x.e.id,t:x.e.title||'',s,e:s+x.du,sh:apS(s),eh:apS(s+x.du)});W2.splice(i,1,...[[w[0],s],[s+x.du+buf,w[1]]].filter(q=>q[1]-q[0]>=5))});
items.sort((a,b)=>a.s-b.s);const free=W2.reduce((a,w)=>a+Math.max(0,w[1]-w[0]),0);return{items,left,free,d}},
apApply=(S,d,items)=>{let n=0;(items||[]).forEach(x=>{const e=(S.ev||[]).find(v=>v.id==x.id);if(!e)return;e.date=d;e.st=apS(x.s);e.en=apS(x.e);delete e.ad;n++});return n},
// Привычки: минимум «хоть 2 минуты» (e.mn текст, e.mdn{дата}), заморозка серии (e.fz{дата}, 2 за 30 дней), серия без обнуления
hbFzLeft=(e,t,mx)=>{mx=mx==null?2:mx;let c=0;for(let i=0;i<30;i++)if(e.fz&&e.fz[apAdd(t,-i)])c++;return Math.max(0,mx-c)},
hbFreeze=(e,d,t,mx)=>{if(!e||(e.done&&e.done[d])||(e.fz&&e.fz[d])||hbFzLeft(e,t,mx)<=0)return false;e.fz=e.fz||{};e.fz[d]=1;return true},
hbMin=(e,d)=>{if(!e)return false;e.done=e.done||{};e.mdn=e.mdn||{};e.done[d]=1;e.mdn[d]=1;if(e.fz)delete e.fz[d];return true},
hbStreak=(e,t,occ)=>{let n=0,fz=0,mn=0,d=t;const ok=x=>!!(e.done&&e.done[x]),zz=x=>!!(e.fz&&e.fz[x]);if(!ok(d)&&!zz(d))d=apAdd(d,-1);for(let i=0;i<400;i++,d=apAdd(d,-1)){if(!occ(e,d))continue;if(ok(d)){n++;if(e.mdn&&e.mdn[d])mn++}else if(zz(d))fz++;else break}return{n,fz,mn}},
// Сон: S.slp{дата_подъёма:{b,w}}, цель S.set.slg (мин, по умолчанию 450), подъём S.set.slw, подсказка за S.set.sll мин
slMin=(b,w)=>{let m=apT(w)-apT(b);if(m<=0)m+=1440;return m},
slStat=(S,t,n)=>{n=n||7;let sum=0,c=0;const goal=+(S.set&&S.set.slg)||450;for(let i=0;i<n;i++){const r=S.slp&&S.slp[apAdd(t,-i)];if(r&&r.b&&r.w){sum+=slMin(r.b,r.w);c++}}const avg=c?Math.round(sum/c):0;return{avg,c,goal,diff:c?avg-goal:0}},
slHint=S=>{const st=S.set||{},w=st.slw||'07:00',g=+st.slg||450,l=st.sll==null?30:+st.sll;let b=(apT(w)-g)%1440;if(b<0)b+=1440;let r=(b-l)%1440;if(r<0)r+=1440;return{bed:apS(b),rem:apS(r),w}},
// Спорт: S.spt[{id,d,ex,sets:[[повт,вес]]}], норма тренировок в неделю S.set.spn (по умолчанию 3)
spRec=S=>{const R={};(S.spt||[]).forEach(r=>{const k=String(r.ex||'').trim().toLowerCase();if(!k)return;const m=Math.max(0,...(r.sets||[]).map(x=>+x[1]||0)),v=(r.sets||[]).reduce((a,x)=>a+(+x[0]||0)*(+x[1]||0),0),c=R[k]||(R[k]={ex:r.ex,w:0,wd:'',v:0,vd:''});if(m>c.w){c.w=m;c.wd=r.d}if(v>c.v){c.v=v;c.vd=r.d}});return R},
spIsRec=(S,ex,w)=>{const c=spRec(S)[String(ex||'').trim().toLowerCase()];return!!(+w>0&&(!c||+w>c.w))},
spWeek=(S,t)=>{const a=(()=>{const x=new Date(t+'T00:00:00Z'),w=(x.getUTCDay()+6)%7;return apAdd(t,-w)})(),z=apAdd(a,6),D=new Set((S.spt||[]).filter(r=>r.d>=a&&r.d<=z).map(r=>r.d));const q=Math.max(1,+(S.set&&S.set.spn)||3);return{n:D.size,q,ok:D.size>=q}},
// Цели: недельные часы под цель g.wh; «отстаёт, нужно X ч в неделю» до срока g.dl
glWeek=(S,t,occ,dur)=>{const a=(()=>{const x=new Date(t+'T00:00:00Z'),w=(x.getUTCDay()+6)%7;return apAdd(t,-w)})();return(S.goals||[]).filter(g=>+g.wh>0).map(g=>{let m=0;for(let i=0;i<7;i++){const d=apAdd(a,i);(S.ev||[]).forEach(e=>{if(e.kind=='habit'||e.ad)return;const ids=[e.goal].concat(e.gx||[]);if(!ids.includes(g.id))return;const o=occ(e,d);if(o)m+=dur(o[0],o[1])})}const need=Math.round(+g.wh*60),lag=m<need;let ex='';if(g.dl&&g.dl>t){const wk=Math.max(1,Math.ceil((new Date(g.dl)-new Date(t))/6048e5));if(+g.pt>0)ex=Math.round(Math.max(0,+g.pt-(+g.dn||0))/wk*10)/10}return{id:g.id,t:g.t,plan:need,fact:m,lag,pct:need?Math.round(m/need*100):0,wk:ex}})},
apTxt=(r)=>r.items.length?r.items.map(x=>x.sh+'–'+x.eh+' '+x.t).join('\n')+(r.left.length?'\nНе влезло: '+r.left.length:''):''

// @@nx
const NXD={hab:{on:1,t:'20:00'},rit:{on:1,t:'21:00'},rev:{on:1,t:'10:00'},bed:{on:1},end:{on:1},miss:{on:1}},
nxCfg=(set,k)=>{const o=(set&&set.nx&&set.nx[k])||{},d=NXD[k]||{};return{on:o.on===0?0:1,t:/^\d{1,2}:\d{2}$/.test(o.t||'')?o.t:d.t}},
nxIn=(m,t)=>{const x=apT(t);return m>=x&&m<x+5},
nxHab=(S,d,occ)=>(S.ev||[]).filter(e=>e.kind=='habit'&&occ(e,d)&&!(e.done&&e.done[d])&&!(e.mdn&&e.mdn[d])&&!(e.fz&&e.fz[d])),
nxRit=(S,d)=>{const e=(S.eve||{})[d];return!(e&&['a','b','c'].some(k=>String(e[k]||'').trim()))},
nxBed=(S,m)=>{if(!nxCfg(S.set,'bed').on||!S.slp||!Object.keys(S.slp).length)return null;const h=slHint(S);return nxIn(m,h.rem)?h:null},
nxMiss=(S,d,m,occ)=>(S.ev||[]).filter(e=>{if(e.kind!='task'||e.ad||!e.st||!e.en||(e.done&&e.done[d])||(e.tags&&e.tags.includes('таймер')))return false;const t=occ(e,d);if(!t||!t[1])return false;const a=apT(t[0]),b=apT(t[1]);return b>a&&m>=b+5&&m<b+10});
