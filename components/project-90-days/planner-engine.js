// Project 90 Days аппын үйлдэл: эх аппын логик (төлөвлөлт, мэдрэмж, дадал, тайлан, санхүү) хэвээр.
// Ялгаа: localStorage-ийн оронд host.onChange(S)-ээр хадгална (PlannerApp.tsx → IndexedDB → синк),
// ажил, гүйлгээ бүр тогтвортой ID-тай, элементүүдийг зөвхөн root дотроос хайна.
import { plannerMarkup } from './planner-markup';

export function mountPlanner(root, host) {
root.innerHTML = plannerMarkup;
// Товч дарахад бичиж байсан талбараас гарна (iPhone өөрөө гаргадаггүй): өдөр солиход бичвэр буруу өдөрт орохгүй
const leave=()=>{const a=document.activeElement;if(a&&root.contains(a)&&/^(INPUT|TEXTAREA)$/.test(a.tagName))a.blur()};
root.addEventListener("click",e=>{if(e.target.closest("button"))leave()},true);
const $=id=>root.querySelector('[id="'+id+'"]'), all=s=>root.querySelectorAll(s);
const blank=()=>({v:1,days:{},marks:{},habit:'',goal:{},weeks:{}});
let S=Object.assign(blank(),host.state);
const save=()=>host.onChange(S);
// Тогтвортой ID: синк давтагдахад бичлэг давхардахгүй; o = жагсаалтын дараалал
let lastO=0;
const stamped=x=>Object.assign(x,{id:crypto.randomUUID(),o:lastO=Math.max(Date.now(),lastO+1)});
const pad=n=>String(n).padStart(2,'0');
const iso=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const add=(d,n)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n);
const now=()=>add(new Date(),0);
const monday=d=>add(d,-((d.getDay()+6)%7));
const WD=['Ням','Даваа','Мягмар','Лхагва','Пүрэв','Баасан','Бямба'];
let day=now(), month, wk=monday(now());
month=new Date(now().getFullYear(),now().getMonth(),1);

// 3 хүртэл дадал; эхнийх нь хуучин S.habit, S.marks хэвээр
const HK=[['habit','marks'],['habit2','marks2'],['habit3','marks3']];
let sel=0;
const hname=n=>(S[HK[n][0]]||'').trim();
const hm=n=>S[HK[n][1]]||(S[HK[n][1]]={});
const used=()=>[0,1,2].filter(n=>n===0||hname(n));
// дадлын нэрээс icon сонгоно
const ICONS=[[/ус/i,'💧','#1f8fe0'],[/ном|унш/i,'📖','#9c5a3c'],[/алх|гүй/i,'🚶','#149d6a'],[/дасгал|йог|фитнесс|хэвлий/i,'💪','#e8930c'],[/унт|нойр/i,'🌙','#5563d6'],[/амьсга|бясалга/i,'🧘','#7a4fd0'],[/бич|тэмдэглэл/i,'✍️','#ce65ae'],[/хоол|жимс|ногоо/i,'🥗','#8bb030']];
const icon=n=>{const t=hname(n).toLowerCase().split(/[\s.,]+/);for(const [r,i,c] of ICONS)if(t.some(w=>new RegExp('^(?:'+r.source+')').test(w)))return[i,c];return[['⭐','🌸','🍀'][n],'#e5396b']};
function habitUI(){
  const u=used();if(!u.includes(sel))sel=0;
  const pick=$('hpick');pick.textContent='';pick.hidden=u.length<2;
  u.forEach(n=>{const b=document.createElement('button');b.textContent=icon(n)[0]+' '+(hname(n)||'1 дэх дадал');b.setAttribute('aria-pressed',n===sel);b.onclick=()=>{sel=n;render()};pick.append(b)});
}
// 7 хоногийн зорилго: «Өнөөдөр» табын алхамтай нэг өгөгдөл
const PC=['#1f8fe0','#e5396b','#149d6a','#e8930c','#7a4fd0','#9c5a3c','#5563d6'];
const dget=k=>S.days[k]||(S.days[k]={});
['Да','Мя','Лх','Пү','Ба','Бя','Ня'].forEach((n,i)=>{const r=document.createElement('div'),d=document.createElement('span'),m=document.createElement('small'),t=document.createElement('input'),b=document.createElement('button');
  r.className='prow';d.className='pday';d.style.background=PC[i];d.append(n,m);t.maxLength=40;t.setAttribute('aria-label',n+' гарагийн зорилго');t.placeholder='Зорилго';b.textContent='✓';b.setAttribute('aria-label',n+' гарагийн зорилго хийсэн');
  t.oninput=()=>{dget(iso(add(wk,i))).step=t.value;save()};
  b.onclick=()=>{const e=dget(iso(add(wk,i)));e.done=!e.done;save();render();renderMood();if(e.done)party(b)};
  r.append(d,t,b);$('plan').append(r)});
function planUI(){[...$('plan').children].forEach((r,i)=>{const d=add(wk,i),k=iso(d),e=S.days[k]||{},[h,t,b]=r.children;
  h.lastChild.textContent=d.getDate();r.classList.toggle('tod',k===iso(now()));if(document.activeElement!==t)t.value=e.step||'';
  b.setAttribute('aria-pressed',!!e.done);b.textContent=e.done?'🔥':'✓';b.disabled=k>iso(now())})}
// өнөөдрийн ажил: чухал, яаралтайгаар нь эрэмбэлнэ
const TDR=[['🔴','Чухал, яаралтай. Эхлээд хий'],['🟣','Чухал, яаралгүй. Цаг товло'],['🟠','Яаралтай, чухал бус. Товчхон хий эсвэл шилжүүл'],['⚪','Чухал, яаралтай аль нь ч бус. Хойшлуул эсвэл хас']];
const rank=t=>t.i?(t.u?0:1):(t.u?2:3);
const tdl=k=>(S.todos||(S.todos={}))[k]||[];
const tdset=(k,l)=>{(S.todos||(S.todos={}))[k]=l;save();renderTodo()};
function renderTodo(){
  const k=iso(day),box=$('tdlist');box.textContent='';
  [...tdl(k)].sort((a,b)=>(!!a.done-!!b.done)||rank(a)-rank(b)).forEach(t=>{
    const r=document.createElement('div'),x=document.createElement('div'),n=document.createElement('b'),m=document.createElement('small');
    const btn=(txt,label,fn,cls)=>{const b=document.createElement('button');b.textContent=txt;b.className=cls||'';b.title=label;b.setAttribute('aria-label',label+': '+t.t);b.onclick=fn;return b};
    r.className='td'+(t.done?' ok':'');n.textContent=t.t;m.textContent=TDR[rank(t)][0]+' '+TDR[rank(t)][1];x.append(n,m);
    const ok=btn('✓','Дууссан',()=>{t.done=!t.done;tdset(k,tdl(k));if(t.done)$('tdmsg').textContent='Нэг ажил дууслаа.'},'tdok');ok.setAttribute('aria-pressed',!!t.done);
    r.append(ok,x);
    if(!t.done){const past=k<iso(now()),to=past?iso(now()):iso(add(day,1)),where=past?'Өнөөдөр':'Маргааш';
      r.append(btn('→',where+' руу зөөх',()=>{(S.todos[to]||(S.todos[to]=[])).push(t);tdset(k,tdl(k).filter(v=>v!==t));$('tdmsg').textContent='«'+t.t+'» '+where.toLowerCase()+' руу шилжлээ.'}))}
    r.append(btn('✕','Устгах',()=>{tdset(k,tdl(k).filter(v=>v!==t));$('tdmsg').textContent='Устгалаа.'}));
    box.append(r)});
}
['tdimp','tdurg'].forEach(id=>$(id).onclick=()=>$(id).setAttribute('aria-pressed',$(id).getAttribute('aria-pressed')!=='true'));
function tdAdd(){const v=$('tdtext').value.trim();if(!v){$('tdmsg').textContent='Эхлээд ажлаа бичнэ үү.';$('tdtext').focus();return}
  const on=id=>$(id).getAttribute('aria-pressed')==='true',k=iso(day);
  const t=stamped({t:v,i:on('tdimp'),u:on('tdurg')});$('tdtext').value='';['tdimp','tdurg'].forEach(id=>$(id).setAttribute('aria-pressed',false));
  tdset(k,[...tdl(k),t]);$('tdmsg').textContent='Нэмлээ.'}
$('tdadd').onclick=tdAdd;
$('tdtext').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)tdAdd()};
// зорилгод цаг блоклох
const BD=['Да','Мя','Лх','Пү','Ба','Бя','Ня'], BC=['MO','TU','WE','TH','FR','SA','SU'];
const blk=()=>S.block||{days:[],time:'07:00',min:30};
const dow=d=>(d.getDay()+6)%7;
const hm2=d=>pad(d.getHours())+':'+pad(d.getMinutes());
const at=(d,t)=>new Date(d.getFullYear(),d.getMonth(),d.getDate(),+t.slice(0,2),+t.slice(3,5));
const span=(d,b)=>{const a=at(d,b.time);return[a,new Date(a.getTime()+b.min*6e4)]};
const cst=d=>iso(d).replace(/-/g,'')+'T'+pad(d.getHours())+pad(d.getMinutes())+'00';
const goalName=()=>((S.goal||{}).want||'').trim().split('\n')[0].slice(0,80);
function blockEvent(){const b=blk();if(!b.days.length)return null;
  let d=now().getFullYear()<2027?new Date(2027,0,1):now();while(!b.days.includes(dow(d)))d=add(d,1);
  const[a,z]=span(d,b);return{a,z,title:'Зорилгын цаг'+(goalName()?': '+goalName():''),rule:'RRULE:FREQ=WEEKLY;BYDAY='+b.days.map(i=>BC[i]).join(',')+';UNTIL=20271231T235959'}}
function renderBlock(){
  const b=blk();[...$('bkdays').children].forEach((x,i)=>x.setAttribute('aria-pressed',b.days.includes(i)));
  if(document.activeElement!==$('bktime'))$('bktime').value=b.time;$('bkmin').value=b.min;
  const[a,z]=span(now(),b),range=hm2(a)+' - '+hm2(z);
  $('bksum').textContent=b.days.length?b.days.map(i=>BD[i]).join(', ')+' · '+range:'Өдрөө сонгоно уу.';
  const show=b.days.includes(dow(day));$('bktoday').hidden=!show;
  if(show)$('bktoday').textContent='⏰ '+range+' Зорилгын цаг'+(goalName()?': '+goalName():'');
}
const setBlock=o=>{S.block=Object.assign(blk(),o);save();renderBlock()};
BD.forEach((n,i)=>{const x=document.createElement('button');x.textContent=n;x.onclick=()=>{const c=blk().days;setBlock({days:c.includes(i)?c.filter(v=>v!==i):[...c,i].sort()})};$('bkdays').append(x)});
$('bktime').onchange=e=>{if(e.target.value)setBlock({time:e.target.value})};
$('bkmin').onchange=e=>setBlock({min:+e.target.value});
$('bkg').onclick=e=>{const v=blockEvent();if(!v){e.preventDefault();$('bkmsg').textContent='Эхлээд өдрөө сонгоно уу.';return}
  $('bkg').href='https://calendar.google.com/calendar/render?action=TEMPLATE&text='+encodeURIComponent(v.title)+'&dates='+cst(v.a)+'/'+cst(v.z)+'&recur='+encodeURIComponent(v.rule+'Z')};
$('bkics').onclick=()=>{const v=blockEvent();if(!v){$('bkmsg').textContent='Эхлээд өдрөө сонгоно уу.';return}
  const esc=t=>t.replace(/([\\;,])/g,'\\$1'),txt=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Energy//Change2027//MN','BEGIN:VEVENT','UID:change2027-block@energyacademy.mn',
    'DTSTAMP:'+new Date().toISOString().replace(/[-:]|\.\d+/g,''),'DTSTART:'+cst(v.a),'DTEND:'+cst(v.z),v.rule,'SUMMARY:'+esc(v.title),
    'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+esc(v.title),'TRIGGER:-PT10M','END:VALARM','END:VEVENT','END:VCALENDAR'].join('\r\n');
  const l=document.createElement('a');l.href=URL.createObjectURL(new Blob([txt],{type:'text/calendar'}));l.download='zorilgiin-tsag.ics';document.body.append(l);l.click();l.remove();
  $('bkmsg').textContent='Файл татагдсан бол нээгээд календарьт нэмнэ. Татагдаагүй бол Google календарийг сонгоорой.'};
function render(){
  renderBlock();
  renderTodo();
  planUI();
  const k=iso(day), e=S.days[k]||{};
  $('dlabel').textContent=pad(day.getMonth()+1)+'.'+pad(day.getDate())+' '+WD[day.getDay()];
  $('next').disabled=k>=iso(now());
  if(document.activeElement!==$('step')) $('step').value=e.step||'';
  $('done').setAttribute('aria-pressed',!!e.done);
  habitUI();
  const g=S.goal;
  $('ifcard').textContent=g.if&&g.then?'Хэрэв '+g.if+', тэгвэл би '+g.then+'.':'Зорилго хэсэгт "хэрэв, тэгвэл" төлөвлөгөөгөө бичвэл энд харагдана.';
  // month
  $('mlabel').textContent=month.getFullYear()+' оны '+(month.getMonth()+1)+' сар';
  const cal=$('cal');cal.textContent='';
  for(let i=0;i<(month.getDay()+6)%7;i++)cal.append(document.createElement('span'));
  const len=new Date(month.getFullYear(),month.getMonth()+1,0).getDate();
  for(let n=1;n<=len;n++){
    const key=iso(new Date(month.getFullYear(),month.getMonth(),n)),b=document.createElement('button');
    b.textContent=n;const dn=used().filter(n=>hm(n)[key]);if(dn.length){const x=document.createElement('span');x.textContent=dn.map(n=>icon(n)[0]).join('');b.append(x);b.classList.add('has');if(dn.length===used().length)b.classList.add('full')}if(S.days[key]&&S.days[key].done){const f=document.createElement('em');f.textContent='🔥';b.append(f)}b.setAttribute('aria-label',n+(S.days[key]&&S.days[key].done?', зорилго биелсэн':'')+(dn.length?': '+dn.map(hname).join(', '):''));if(key===iso(now()))b.classList.add('tod');b.setAttribute('aria-pressed',!!hm(sel)[key]);b.disabled=key>iso(now());
    b.onclick=()=>toggle(key,sel);cal.append(b);
  }
  // year
  const y=$('year');y.textContent='';let total=0;
  for(let i=0;i<4;i++){const s=document.createElement('span');y.append(s)} // 2027.01.01 is a Friday
  for(let d=new Date(2027,0,1);d.getFullYear()===2027;d=add(d,1)){
    const key=iso(d),lv=(used().some(n=>hm(n)[key])?1:0)+(S.days[key]&&S.days[key].done?1:0),i=document.createElement('i');
    if(lv){i.className=lv>1?'b':'a';total++} i.title=key;y.append(i);
  }
  $('count').textContent=total+' өдөр';
  // week
  const end=add(wk,6),f=d=>pad(d.getMonth()+1)+'.'+pad(d.getDate());
  $('wlabel').textContent=f(wk)+' оос '+f(end);
  let a=0,h=0;for(let i=0;i<7;i++){const key=iso(add(wk,i));if(S.days[key]&&S.days[key].done)a++;used().forEach(n=>{if(hm(n)[key])h++})}
  $('wsum').textContent='Энэ долоо хоногт алхам '+a+' удаа, дадал '+h+' удаа.';
  const w=S.weeks[iso(wk)]||{};
  all('[data-w]').forEach(t=>{if(document.activeElement!==t)t.value=w[t.dataset.w]||''});
  all('[data-g]').forEach(t=>{if(document.activeElement!==t)t.value=g[t.dataset.g]||''});
  ['habitName','habit2','habit3'].forEach((id,n)=>{if(document.activeElement!==$(id))$(id).value=S[HK[n][0]]||''});
}
function toggle(k,n){const m=hm(n);if(m[k])delete m[k];else m[k]=1;save();render()}
const entry=()=>S.days[iso(day)]||(S.days[iso(day)]={});
function party(el){if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;const r=el.getBoundingClientRect(),C=['#6c46a8','#ce65ae','#e8930c','#1f8fe0','#149d6a','#e5396b'];
  for(let i=0;i<28;i++){const d=document.createElement('i');d.className='conf';d.style.background=C[i%6];d.style.left=r.left+r.width/2+'px';d.style.top=r.top+'px';root.append(d);
    const x=(Math.random()-.5)*300,y=-60-Math.random()*150;d.animate([{transform:'translate(0,0)',opacity:1},{transform:`translate(${x*.7}px,${y}px) rotate(200deg)`,opacity:1,offset:.45},{transform:`translate(${x}px,${y+230}px) rotate(500deg)`,opacity:0}],{duration:1100,easing:'ease-out'}).onfinish=()=>d.remove()}}
$('step').oninput=e=>{entry().step=e.target.value;save()};
$('done').onclick=()=>{const e=entry();e.done=!e.done;save();render();if(e.done)party($('done'))};
['habitName','habit2','habit3'].forEach((id,n)=>$(id).oninput=e=>{S[HK[n][0]]=e.target.value;save();render()});
all('[data-g]').forEach(t=>t.oninput=()=>{S.goal[t.dataset.g]=t.value;save();render()});
all('[data-w]').forEach(t=>t.oninput=()=>{(S.weeks[iso(wk)]||(S.weeks[iso(wk)]={}))[t.dataset.w]=t.value;save()});
all('[data-shift]').forEach(b=>b.onclick=()=>{day=add(day,+b.dataset.shift);render()});
all('[data-month]').forEach(b=>b.onclick=()=>{month=new Date(month.getFullYear(),month.getMonth()+ +b.dataset.month,1);render()});
all('[data-week]').forEach(b=>b.onclick=()=>{wk=add(wk,7*b.dataset.week);render()});
all('[data-tab]').forEach(b=>b.onclick=()=>{all('[data-tab]').forEach(x=>x.setAttribute('aria-pressed',x===b));all('section').forEach(s=>s.hidden=s.id!==b.dataset.tab);render();scrollTo(0,0)});
$('copy').onclick=async()=>{const t=JSON.stringify(S);$('backup').value=t;try{await navigator.clipboard.writeText(t);$('msg').textContent='Хуулагдлаа. Өөр газар буулгаж хадгална уу.'}catch(e){$('backup').select();$('msg').textContent='Талбар дахь бичвэрийг гараар хуулна уу.'}};
let armed=false;
$('restore').onclick=()=>{let d;try{d=JSON.parse($('backup').value);if(!d||d.v!==1)throw 0;d=host.sanitize(d)}catch(e){$('msg').textContent='Хуулбар танигдсангүй.';return}
  if(!armed){armed=true;$('msg').textContent='Бүх төхөөрөмж дээрх одоогийн тэмдэглэл солигдоно. Зөвшөөрвөл Сэргээх товчийг дахин дарна уу.';return}
  armed=false;S=Object.assign(blank(),d);save();render();$('msg').textContent='Сэргээлээ.'};
// санхүү
const CATS=[['food','Хүнс','#149d6a'],['eat','Гадуур хоол','#e8930c'],['car','Унаа','#1f8fe0'],['fuel','Шатахуун','#0f9a9a'],['power','Цахилгаан','#d4ac0d'],['water','Ус','#38b6e8'],['heat','Дулаан','#e2622b'],['phone','Утас','#5563d6'],['child','Хүүхэд','#8bb030'],['edu','Сургалт','#9c5a3c'],['other','Бусад','#e5396b']];
const ALL=[...CATS,['save','Хуримтлал','#7a4fd0'],['in','Орлого','#ce65ae']];
let fin=new Date(now().getFullYear(),now().getMonth(),1), coins=0, icoins=0;
const money=()=>{const m=S.money||(S.money={});m.tx=m.tx||[];m.plan=m.plan||{};return m};
const num=v=>Number(String(v).replace(/\D/g,''))||0;
const fmt=n=>(n<0?'−':'')+String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g,",")+'₮';
const mkey=()=>iso(fin).slice(0,7);
const sum=(list,c)=>list.reduce((a,t)=>a+(t.c===c?Number(t.a)||0:0),0);
function drawJar(id,n,old,color){
  let h=`<path d="M45 8h70v18q30 10 30 36v100q0 20-20 20H35q-20 0-20-20V62q0-26 30-36z" fill="var(--card)" stroke="${color}" stroke-width="5" stroke-linejoin="round"/>`;
  for(let i=0;i<n;i++){const x=38+(i%4)*28+(Math.floor(i/4)%2)*5,y=164-Math.floor(i/4)*23;
    h+=`<g class="${i>=old?'coin':''}"><circle cx="${x}" cy="${y}" r="13" fill="#f2c94c" stroke="#a8791a" stroke-width="3"/><text x="${x}" y="${y+5}" text-anchor="middle" font-size="14" font-weight="900" fill="#7a5508">₮</text></g>`}
  $(id).innerHTML=h;return n}
function renderMoney(){
  const m=money(),list=m.tx.filter(t=>t.m===mkey()),inc=sum(list,'in'),sv=sum(list,'save'),spent=CATS.reduce((a,c)=>a+sum(list,c[0]),0);
  $('flabel').textContent=fin.getFullYear()+' оны '+(fin.getMonth()+1)+' сар';
  const prev=m.tx.reduce((a,t)=>t.m<mkey()?a+(t.c==='in'?1:-1)*(Number(t.a)||0):a,0);
  $('left').textContent=fmt(prev+inc-spent-sv);
  $('flow').textContent=(prev?'Өмнөх сараас '+fmt(prev)+', ':'')+'Орлого '+fmt(inc)+', зардал '+fmt(spent)+', хуримтлал '+fmt(sv);
  CATS.forEach(([k,name])=>{const used=sum(list,k),plan=m.plan[k]||0;
    $('u_'+k).textContent=fmt(used)+(plan?' / '+fmt(plan):'')+(plan&&used>plan?' (хэтэрсэн)':'');
    $('b_'+k).style.width=(plan?Math.min(100,used/plan*100):0)+'%';
    if(document.activeElement!==$('p_'+k))$('p_'+k).value=plan||''});
  const total=sum(m.tx,'save'),goal=m.goal||0;
  if(document.activeElement!==$('sgoal'))$('sgoal').value=goal||'';
  $('saved').innerHTML='Нийт '+fmt(total)+(goal?'<br>зорилгын '+Math.floor(total/goal*100)+'%':'');
  const avail=prev+inc,left=avail-spent-sv;
  $('itext').innerHTML='Орлого '+fmt(inc)+'<br>үлдсэн '+fmt(left);
  coins=drawJar('jar',!total?0:goal?Math.max(1,Math.min(20,Math.round(total/goal*20))):Math.min(20,list.length),coins,'var(--on)');
  icoins=drawJar('ijar',avail>0&&left>0?Math.max(1,Math.min(20,Math.round(left/avail*20))):0,icoins,'#ce65ae');
}
ALL.forEach(([k,name,color])=>{const b=document.createElement('button'),d=document.createElement('span');d.className='dot';b.style.setProperty('--k',color);b.append(d,name);
  b.onclick=()=>{const a=num($('amt').value);if(!a){$('last').textContent='Эхлээд дүнгээ бичнэ үү.';$('amt').focus();return}
    money().tx.push(stamped({m:mkey(),c:k,a}));save();$('amt').value='';$('last').textContent=name+' '+fmt(a)+' нэмэгдлээ.';renderMoney();if(k==='save')party(b)};$('chips').append(b)});
CATS.forEach(([k,name,color])=>{const d=document.createElement('div');d.className='cat';d.style.setProperty('--k',color);
  d.innerHTML=`<div class="row"><b>${name}</b><span id="u_${k}"></span></div><div class="bar"><i id="b_${k}"></i></div><input id="p_${k}" inputmode="numeric" placeholder="Төсөв ₮" aria-label="${name} төсөв">`;
  $('cats').append(d);$('p_'+k).oninput=e=>{money().plan[k]=num(e.target.value);save();renderMoney()}});
$('sadd').onclick=()=>{const a=num($('samt').value);if(!a){$('smsg').textContent='Эхлээд хийх дүнгээ бичнэ үү.';$('samt').focus();return}
  money().tx.push(stamped({m:mkey(),c:'save',a}));save();$('samt').value='';$('smsg').textContent=fmt(a)+' саванд орлоо. Буруу бол дээрх «Сүүлийнхийг устгах» товчийг дарна.';renderMoney();party($('sadd'))};
$('iadd').onclick=()=>{const a=num($('iamt').value);if(!a){$('smsg').textContent='Эхлээд орлогын дүнгээ бичнэ үү.';$('iamt').focus();return}
  money().tx.push(stamped({m:mkey(),c:'in',a}));save();$('iamt').value='';$('smsg').textContent=fmt(a)+' орлого нэмэгдлээ. Буруу бол «Сүүлийнхийг устгах» дарна.';renderMoney()};
$('sgoal').oninput=e=>{money().goal=num(e.target.value);save();renderMoney()};
$('undo').onclick=()=>{const t=money().tx,i=t.map(x=>x.m).lastIndexOf(mkey());if(i<0){$('last').textContent='Устгах зүйл алга.';return}
  const x=t.splice(i,1)[0];save();$('last').textContent=(ALL.find(c=>c[0]===x.c)||['',''])[1]+' '+fmt(Number(x.a)||0)+' устгагдлаа.';renderMoney()};
all('[data-fin]').forEach(b=>b.onclick=()=>{fin=new Date(fin.getFullYear(),fin.getMonth()+ +b.dataset.fin,1);coins=icoins=0;renderMoney()});
all('[data-tab]').forEach(b=>b.addEventListener('click',()=>{if(b.dataset.tab==='money'){coins=icoins=0;renderMoney()}}));
$('restore').addEventListener('click',renderMoney);
renderMoney();
// сэтгэл хөдлөл ба өөртөө тусламж
const MOODS=[['calm','😌','Тайван','Энэ тайван мөчийг анзаарлаа.','Юу энэ тайвшралыг өгснийг нэг үгээр тэмдэглэ.'],
 ['happy','😊','Баяртай','Баяраа мэдэрч байгаа нь сайхан.','Баярласан зүйлээ нэг хүнтэй хуваалц.'],
 ['hope','🤩','Урам зоригтой','Урам орсон байна.','Энэ эрчээр хийх нэг жижиг алхмаа доор бич.'],
 ['tired','😮‍💨','Ядарсан','Ядарсан үедээ амрах нь зүгээр.','Өнөөдрийн алхмаа хамгийн жижиг болго. 10 минут амрах ч алхам мөн.'],
 ['worry','😟','Түгшсэн','Түгшиж байна гэдгээ анзаарлаа.','Яг одоо танд амралт хэрэгтэй байж магадгүй. Өөрийгөө хайрласан нэг жижиг зүйл хийгээрэй: гурван удаа тайван амьсгалах ч болно. Итгэдэг хүнтэйгээ ярилцах нь бас сайхан.'],
 ['sad','😢','Гунигтай','Гуниг мэдрэх нь хүний л зүйл.','Яг одоо танд амрах, өөрийгөө энхрийлэх цаг хэрэгтэй байж магадгүй. Дуртай нэг зүйлээ өөртөө зориулаарай. Итгэдэг хүнтэйгээ ярилцвал сэтгэл хөнгөрч болно.'],
 ['angry','😠','Уурласан','Уур хүрч байгааг анзаарлаа.','Хариу хэлэхийн өмнө түр азнаж, юу чухал байгааг асуу.'],
 ['unsure','😶','Мэдэхгүй','Нэрлэж чадахгүй байсан ч болно.','Биеийн хаана юу мэдрэгдэж байгааг зүгээр л ажигла.']];
const WORDS=["Өнөөдөр багахан зүйл амжуулсан ч таны үнэ цэн буурахгүй.", "Та өөрт тохирсон хэмнэлээр, яаралгүй урагшилж болно.", "Хайртай найздаа хэлэх байсан урмын үгээ өнөөдөр өөртөө хэлээрэй.", "Амрах цаг бол таны өөртөө өгч буй халамж юм.", "Хэрэв тухтай байвал нэг удаа арай удаанаар амьсгалаа гаргаад, өөртөө түр завсарлага өгөөрэй.", "Өчигдрийн алдаанаасаа суралцаад, өнөөдөр өөртөө арай зөөлөн хандаж болно.", "Таны хийсэн жижиг алхам ч хүссэн амьдрал руу тань ойртуулж байна.", "Ямар ч мэдрэмж төрсөн, өөрийгөө буруутгалгүй анзаарч болно.", "Та бүхнийг ганцаараа үүрэх албагүй; түшиг болох хүнээс дэмжлэг авч болно.", "Тусламж хүсэх нь өөрийн хэрэгцээг хүндэтгэж буй зоригтой алхам.", "Өсөлт удаан мэт санагдсан ч таны хичээл зүтгэл үнэ цэнтэй хэвээр.", "Өнөөдөр өөрийнхөө нэг сайн талыг анзаарч, өөртөө урмын үг хэлээрэй.", "Та хичээж байна; үр дүн нь хараахан харагдахгүй байсан ч энэ нь үнэ цэнтэй.", "Сэтгэл таагүй байсан ч та хайр, халамж хүртэх эрхтэй.", "Ядарсан бол тухтай сууж, биеэ амраах хэдэн хором өөртөө өгөөрэй.", "Өнөөдрийн жижигхэн сайхан мөчийг анзаарвал, түүнийг мэдрээрэй.", "Хэрэгтэй үедээ «үгүй» гэж хэлэх нь өөрийн цаг, хүчийг хайрлаж буй хэрэг.", "Алдсан газраасаа өөрийгөө зэмлэлгүй, дахин эхэлж болно.", "Таны амьдрал өөрийн гэсэн хэмнэлтэй, бусдыг гүйцэх гэж яарах шаардлагагүй.", "Өнөөдөр өөрийн хүч, хэрэгцээг анзаарч, түүндээ тохирсон хэмнэлийг сонгоорой.", "Аяга бүлээн цайгаа уух зуураа шийдэх зүйлсээ түр хойш тавьж болно.", "Өнөөдөр хийж чадсан нэг зүйлээ санаж, өөрийн хичээл зүтгэлийг үнэлээрэй.", "Айдас байгаа ч өөрт боломжтой, аюулгүй санагдах жижиг алхмыг сонгож болно.", "Өөртөө зөөлөн хандахыг яг энэ мөчөөс эхэлж болно.", "Хариулт хараахан олдоогүй бол бодож, мэдэрч, тодруулах хугацааг өөртөө өгөөрэй.", "Өөрчлөлт заримдаа өөрийн хэрэгцээг анзаарсан чимээгүй мөчөөс эхэлдэг.", "Гунигтай байвал өөрийгөө бүү зэмлээрэй, гуниглах үедээ ч та халамж хүртэх эрхтэй.", "Танд дулаан мэдрэмж өгсөн хүнд баярласнаа өөрийн үгээр хэлж болно.", "Бие тань амрах, хөдлөх эсвэл тухлахын алийг хүсэж байгааг зөөлөн анзаараарай.", "Та төгс байж л хайрлуулах ёстой хүн биш, байгаагаараа үнэ цэнтэй.", "Шинэ өглөө бүхнийг өөрчлөх албагүй, өөрт хэрэгтэй нэг зүйлээс эхэлж болно.", "Таны мэдрэмж сонсогдож, хүндлэгдэх үнэ цэнтэй.", "Хийх зүйл олон байвал одоо амжуулж болох нэгийг нь сонгоход болно.", "Тухтай санагдвал мөр, эрүүнийхээ чангарлыг анзаарч, бага зэрэг суллаарай.", "Үнэндээ амьдралын жижиг мэт зүйлс ч асар их хүч ордог, үүнийг үнэлээрэй.", "Та хүнд өдрүүдийг туулж ирсэн, энэ удаа өөрт хэрэгтэй дэмжлэгийг авч болно.", "Сонирхлыг тань татсан жижиг зүйлд хэдэн минут зориулах эрх танд бий.", "Өөрөөсөө «Надад яг одоо юу хэрэгтэй байна вэ?» гэж халамжтайгаар асуугаарай.", "Бусдын амжилт таныг яарахыг шаардахгүй, өөрийн замд өгөх хугацаа танд бий.", "Боломж гарвал тэнгэр, орчныг харах хором өөртөө бэлэглээрэй.", "Та дэмжлэг авахын тулд туйлдталаа хүлээх албагүй.", "Өөрийгөө шүүмжилсэн бодол төрлөө гээд тэр нь таны тухай бүх үнэнийг хэлэхгүй.", "Тавгүй мэдрэмж төрвөл учрыг нь шууд олох гэж шахалгүй, өөртөө зав өгч болно.", "Итгэдэг хүндээ сэтгэлээ хуваалцахад ачаа тань бага ч болов хөнгөрч магадгүй.", "Өнөөдөр өөртөө таатай жижигхэн зүйл бэлэглээрэй; баярлахад том шалтгаан хэрэггүй.", "Түр зогсож амрахыг төлөвлөгөөнийхөө нэг хэсэг болгож болно.", "Бүх зүйл бүрэн тодорхой болоогүй ч өөрт тохирох жижиг эхлэлийг хийж болно.", "Дуртай аялгуугаа сонсож, тэр хэдэн хормыг өөртөө зориулаарай.", "Өөрт боломжтой жижиг амлалтаа биелүүлэх бүрдээ өөртөө итгэх итгэлээ тэтгээрэй.", "Та байгаа газраасаа, одоо байгаа боломждоо тулгуурлан эхэлж болно.", "«Надад хэцүү байна» гэж хэлэхэд болно; мэдрэмжээ нуух албагүй.", "Хэн нэгний инээмсэглэл танд дулаан санагдвал, тэр мөчийг хүлээн аваарай.", "Хүсвэл орчныхоо нэг жижиг хэсгийг эмхлээд, өөртөө тухтай зай гаргаарай.", "Өсөж, суралцсан зүйлсээ та тэр бүр анзаарахгүй байж болно; өөртөө үнэлэх зав өгөөрэй.", "Утсаа түр тавиад, эргэн тойрноосоо нүдэнд дулаахан нэг зүйлийг анзаараарай.", "Уур хүрсэн үед шууд хариулах албагүй; түр азнаж, бэлэн болохоороо ярьж болно.", "Гунигт заавал тайлбар олох хэрэггүй; тэр үед өөртөө зөөлөн хандахад болно.", "Өөрийгөө дүгнэхээсээ өмнө юу туулж, юунд ядарснаа анзаараарай.", "Бүх хариултыг мэдэхгүй ч асууж, суралцангаа урагшилж болно.", "Ус уух, тухтай суух зэрэг энгийн халамжаас өөртөө анхаарах цаг эхэлж болно.", "Өнөөдөр танд хамгийн хэрэгтэй зүйл амрах эсвэл дотнын хүнтэй ярилцах ч байж болно.", "Дэргэд нь өөрөөрөө байж чаддаг хүнтэйгээ холбогдох зав гаргаарай.", "Амжаагүй зүйлсээ тоолохын өмнө хийж бүтээсэн зүйлдээ анхаарал өгөөрэй.", "Тайвшралын богинохон мөч ч үнэ цэнтэй; Өөртөө тайвшрал олгоорой.", "Өөрийгөө уучлахад хугацаа хэрэгтэй байж болно; энэ замд ч өөртөө зөөлөн хандаарай.", "Та бусдад өгдөг шигээ халамж, дэмжлэгийг өөрөө ч хүлээн авч болно.", "Боломжтой бол хоол, цайгаа яаралгүй идэж, амтыг нь мэдрэх зав өөртөө өгөөрэй.", "Шинэ зүйл эхэндээ эвгүй санагдаж болно; дасах хугацааг өөртөө өгөөрэй.", "Таны бодол, хэрэгцээ сонсогдох үнэ цэнтэй.", "Боломжтой, тухтай байвал гадаа хэдэн алхам алхаж, өөртөө завсарлага өгөөрэй.", "Өнөөдөр бүхнийг төгс хийх гэж өөрийгөө шахалгүй, боломжийнхоо хэрээр хийгээрэй.", "Нэг хэцүү мөчийн дараа ч тухлах, дэмжлэг авах орон зай танд бий.", "Жижиг мэт санагдсан ч таны хүсэл анхаарал, цаг хүртэх үнэ цэнтэй.", "Зарим зүйлд хугацаа хэрэгтэй; өөрийгөө яаравчлуулахгүй байж болно.", "Өнөөдөр нэг зүйлийг үр дүнгийн төлөө бус, өөрт таатай санагддаг учраас хийгээрэй.", "Санаа зовж байгаа зүйлээ зэмлэлгүй анзаараад, юунд дэмжлэг хэрэгтэйгээ асуугаарай.", "Бүгдийг шийдэхийн оронд өөрийн нөлөөлж чадах нэг жижиг зүйлээс эхлээрэй.", "Өөрийгөө бусадтай харьцуулахын оронд туулж ирсэн зам, өнөөдрийн хэрэгцээгээ анзаараарай.", "Хайртай хүндээ хэлэх дулаахан үгийг өөртөө ч хэлж болно.", "Яаралтай биш ажлыг маргааш үлдээгээд, өнөөдөр амрах зай гаргаж болно.", "Унтахын өмнө сэтгэлд дулаан үлдсэн нэг мөчөө санаж болно; заавал онцгой байх хэрэггүй.", "Нам гүм байх хэрэгцээгээ хүндэтгэж, өөртөө чимээгүйхэн зав гаргаж болно.", "Өөрийгөө буруутгах асуултын оронд «Би эндээс юу ойлгож болох вэ?» гэж асуугаарай.", "Туулж ирсэн замаа эргэн дүгнэж, өөрийн хичээл зүтгэлд талархаарай.", "Ямар хүн, газар, үйлдэл таны сэтгэлийг дулаацуулдгийг анзаараарай.", "Тухтай байвал амьсгалаа хүчлэхгүй ажиглаж, мөрөө зөөлөн суллаарай.", "Нөхцөл өөрчлөгдөхөд төлөвлөгөөгөө өөртөө тохируулан шинэчилж болно.", "Үргэлж хүчтэй байх шаардлагагүй; амрах, дэмжлэг авах эрх танд бий.", "«Одоохондоо чадахгүй байна» гэдэг нь суралцах хугацаа, дэмжлэг хэрэгтэйг хэлж болно.", "Өөрт тухтай орчин бүрдүүлэх нэг жижиг өөрчлөлт хийгээд үзээрэй.", "Өнөөдөр хэн нэгнийг яаралгүй сонсохдоо өөрөө ч ингэж сонсогдох эрхтэйгээ санаарай.", "Хэн ч анзаараагүй байсан ч таны хичээл зүтгэл үнэ цэнтэй хэвээр.", "Өөрийгөө яаравчлуулж байгаагаа анзаарвал «Би өөрийн хэмнэлээр явж болно» гэж хэлээрэй.", "Хүлээлт биелээгүйд харамсаж болно; дараагийн шийдвэрээ гаргахаас өмнө өөртөө хугацаа өгөөрэй.", "Инээд хүргэсэн жижигхэн мөч таарвал өөртөө баярлах зай өгөөрэй.", "Хариулт олоогүй байсан ч амарч болно; бүхнийг өнөөдөр шийдэх шаардлагагүй.", "Таны цаг, хүч, хувийн орон зай хүндлэгдэх ёстой.", "Багахан ахицаа ч анзаарч, өөртөө баяр хүргээрэй.", "Нарны гэрэл туссан тухтай газар байвал хэдэн хором саатаж болно.", "Бүх замаа урьдчилан мэдэх шаардлагагүй; дараагийн боломжтой алхмаа сонгоход болно.", "Танд дэмжлэг болдог хүмүүсээ санаад, хэрэгтэй бол хэн нэгэнд нь хандаарай.", "Сэтгэл тань ч бас анхаарал, халамж хэрэгтэй; өөрийгөө сонсох зав гаргаарай.", "Өнөөдөр нэг ажлыг хойшлуулах эсвэл хуваалцах нь ачааг тань хөнгөлөх эсэхийг бодоорой.", "Алдаагаа засахдаа ч өөртөө эелдэг хандаж болно.", "Түр завсарласан ч үргэлжлүүлэх боломж тань хэвээр; бэлэн болох хугацааг өөртөө өгөөрэй.", "Та амьдралаа өөрийн сонголт, өөрийн хэмнэлээр бүтээж байна.", "Өнөөдөр юунд «Би чадлаараа хичээсэн» гэж өөртөө хэлмээр байна вэ?", "Тасалдсан дадлаа өөрийгөө зэмлэлгүй, өнөөдрөөс бага багаар сэргээж болно.", "Таатай үнэр, амт эсвэл дууг анзаарч, тэр мөчөөс багахан таашаал аваарай.", "Өөрийгөө таних нь процесс; өдөр бүр шинэ зүйл ойлгож болно.", "Сайхан өдөр тохиовол баярлах мэдрэмжээ багасгахгүйгээр хүлээн аваарай.", "Хүнд өдөр хийх зүйлээ цөөлж, өөрт хэрэгтэй халамжид зай гаргаарай.", "«Надад одоо … хэрэгтэй байна» гэж хэрэгцээгээ энгийн үгээр илэрхийлж болно.", "Өмнөх сонголт тань тохирохоо больсон бол боломжоо дахин харж, өөрөөр сонгож болно.", "Тухтай санагдвал өөрийгөө зөөлөн тэврээд, «Би халамж хүртэх эрхтэй» гэж хэлээрэй.", "Нам гүм хоромд юу ч бүтээх шаардлагагүй; зүгээр л амарч болно.", "Өдрөө дуусгахдаа «Өнөөдөр чадлаараа хичээлээ, өөртөө баярлалаа» гэж хэлээрэй.", "Өнөөдрийг энд хүрээд өндөрлөж болно; амраад, маргааш боломжийнхоо хэрээр үргэлжлүүлээрэй."];
function renderMood(){
  $('word').textContent=WORDS[((Math.floor(Date.UTC(day.getFullYear(),day.getMonth(),day.getDate())/864e5)-Date.UTC(2027,0,1)/864e5)%WORDS.length+WORDS.length)%WORDS.length];
  const e=S.days[iso(day)]||{},m=MOODS.find(x=>x[0]===e.mood);
  all('#moods button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===e.mood));
  $('care').hidden=!m;if(m){$('caret').textContent=m[3];$('carea').textContent=m[4]}
  if(document.activeElement!==$('mnote'))$('mnote').value=e.note||'';
  all('.thx').forEach((x,i)=>{if(document.activeElement!==x)x.value=(e.thanks||[])[i]||''});
  const w=$('wpic'),days=[0,1,2,3,4,5,6].map(i=>iso(add(wk,i)));w.textContent='';
  const row=(name,cells,total)=>{const h=document.createElement('div'),g=document.createElement('div');h.className='wh';g.className='wm';
    const a=document.createElement('b'),c=document.createElement('small');a.textContent=name;c.textContent=total;h.append(a,c);
    cells.forEach(([txt,label])=>{const x=document.createElement('div');x.textContent=txt;if(label)x.title=label;g.append(x)});w.append(h,g)};
  const el=(tag,cls,text,to=w)=>{const x=document.createElement(tag);x.className=cls;x.textContent=text;to.append(x);return x};
  const g=days.map(k=>!!(S.days[k]||{}).done),md=days.map(k=>MOODS.find(v=>v[0]===(S.days[k]||{}).mood));
  const habits=used().filter(n=>hname(n)).map(n=>[n,days.filter(k=>hm(n)[k]).length]);
  const short=d=>pad(d.getMonth()+1)+'.'+pad(d.getDate());
  el('small','wd',short(wk)+' - '+short(add(wk,6)));
  const kp=el('div','kpis','');
  [[g.filter(Boolean).length+'/7','Зорилго биелсэн өдөр'],[habits.reduce((t,h)=>t+h[1],0),'Дадал хийсэн удаа'],[md.filter(Boolean).length+'/7','Мэдрэмж тэмдэглэсэн']].forEach(([v,t])=>{const c=el('div','','',kp);el('strong','',v,c);el('small','',t,c)});
  const head=el('div','wm','');['Да','Мя','Лх','Пү','Ба','Бя','Ня'].forEach(n=>el('small','',n,head));
  row('Зорилго',g.map(v=>[v?'🔥':'·']),'');
  row('Сэтгэл хөдлөл',md.map(x=>x?[x[1],x[2]]:['·']),'');
  habits.forEach(([n,c])=>{const h=el('div','wh','');el('b','',icon(n)[0]+' '+hname(n),h);el('small','',c+' / 7',h);el('i','',' ',el('div','wbar','')).style.width=c/7*100+'%'});
  const wd=S.weeks[iso(wk)]||{};
  [['win','Юу болж байна вэ?'],['block','Юу саад болсон бэ?'],['next','Дараагийн нэг алхам']].forEach(([k,t])=>{if(!wd[k])return;const p=el('div','wtxt','');el('b','',t,p);el('div','',wd[k],p)});
}
MOODS.forEach(([k,em,name])=>{const b=document.createElement('button'),i=document.createElement('span');i.textContent=em;i.setAttribute('aria-hidden','true');b.append(i,name);b.dataset.m=k;
  b.onclick=()=>{const e=entry();if(e.mood===k)delete e.mood;else e.mood=k;save();renderMood()};$('moods').append(b)});
$('mnote').oninput=e=>{entry().note=e.target.value;save()};
all('.thx').forEach((x,i)=>x.oninput=()=>{const e=entry(),t=e.thanks||(e.thanks=['','','']);t[i]=x.value;save()});
all('[data-shift],[data-week],[data-tab],#restore').forEach(b=>b.addEventListener('click',renderMood));
all('[data-w]').forEach(t=>t.addEventListener('input',renderMood));
renderMood();
// долоо хоногийн тайлан
function report(){
  const names=['Даваа','Мягмар','Лхагва','Пүрэв','Баасан','Бямба','Ням'],md=d=>pad(d.getMonth()+1)+'.'+pad(d.getDate());
  const days=[0,1,2,3,4,5,6].map(i=>iso(add(wk,i))),mood=$('rmood').checked;
  const habits=used().filter(n=>hname(n)).map(n=>[n,days.filter(k=>hm(n)[k]).length]);
  const bar=c=>'■'.repeat(c)+'□'.repeat(7-c)+'  '+c+'/7';
  const out=['МИНИЙ ДОЛОО ХОНОГ  '+md(wk)+' - '+md(add(wk,6)),'','НИЙТ ДҮН','Зорилго  '+bar(days.filter(k=>(S.days[k]||{}).done).length),...habits.map(([n,c])=>icon(n)[0]+' '+hname(n)+'  '+bar(c)),'','ӨДРҮҮД'];
  let empty=[];
  days.forEach((k,i)=>{const e=S.days[k]||{},p=[],m=MOODS.find(x=>x[0]===e.mood),h=habits.filter(([n])=>hm(n)[k]).map(([n])=>icon(n)[0]).join('');
    if(e.step||e.done)p.push((e.done?'🔥 ':'○ ')+(e.step||'Зорилго биелсэн'));
    if(h)p.push('Дадал: '+h);
    if(mood&&m)p.push('Мэдрэмж: '+m[1]+' '+m[2]);
    if(mood&&e.note)p.push('Тэмдэглэл: '+e.note);
    if(mood)(e.thanks||[]).filter(v=>v&&v.trim()).forEach(v=>p.push('🙏 '+v.trim()));
    if(p.length)out.push('',names[i]+' '+md(add(wk,i)),...p.map(x=>'  '+x));else empty.push(names[i])});
  if(empty.length)out.push('','Бичлэггүй: '+empty.join(', '));
  const w=S.weeks[iso(wk)]||{};
  [['win','ЮУ БОЛЖ БАЙНА ВЭ'],['block','ЮУ СААД БОЛСОН БЭ'],['next','ДАРААГИЙН АЛХАМ']].forEach(([k,t])=>{if(w[k])out.push('',t,w[k])});
  return out.join('\n');
}
$('remail').value=S.email||'';
$('remail').oninput=e=>{S.email=e.target.value.trim();save()};
$('rsend').onclick=()=>{$('rsend').href='mailto:'+encodeURIComponent($('remail').value.trim()).replace('%40','@')+'?subject='+encodeURIComponent('Миний долоо хоногийн тайлан')+'&body='+encodeURIComponent(report().replace(/\n/g,'\r\n'))};
$('rcopy').onclick=async()=>{const t=report();try{await navigator.clipboard.writeText(t);$('rmsg').textContent='Хуулагдлаа. Имэйлдээ буулгаж илгээнэ үү.'}catch(e){$('backup').value=t;$('backup').closest('details').open=true;$('backup').select();$('rmsg').textContent='Доорх талбараас гараар хуулна уу.'}};
// өдөр бүрийн сануулга
const RT='Өөрчлөлт 2027: өнөөдрийн алхмаа тэмдэглэх цаг';
function stamp(){const t=($('rtime').value||'20:00').replace(':','')+'00',n=now(),d=n.getFullYear()<2027?new Date(2027,0,1):n;return iso(d).replace(/-/g,'')+'T'+t}
$('gcal').onclick=()=>{const a=stamp();$('gcal').href='https://calendar.google.com/calendar/render?action=TEMPLATE&text='+encodeURIComponent(RT)+'&dates='+a+'/'+a+'&recur='+encodeURIComponent('RRULE:FREQ=DAILY;UNTIL=20271231T235959Z')};
$('ics').onclick=()=>{const a=stamp(),txt=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Energy//Change2027//MN','BEGIN:VEVENT','UID:change2027-daily@energyacademy.mn',
  'DTSTAMP:'+new Date().toISOString().replace(/[-:]|\.\d+/g,''),'DTSTART:'+a,'DURATION:PT5M','RRULE:FREQ=DAILY;UNTIL=20271231T235959','SUMMARY:'+RT,
  'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+RT,'TRIGGER:PT0M','END:VALARM','END:VEVENT','END:VCALENDAR'].join('\r\n');
  const l=document.createElement('a');l.href=URL.createObjectURL(new Blob([txt],{type:'text/calendar'}));l.download='oorchlolt-2027.ics';document.body.append(l);l.click();l.remove();
  $('imsg').textContent='Файл татагдсан бол нээгээд календарьт нэмнэ. Татагдаагүй бол Google календарийг сонгоорой.'};
// эхний удаагийн 3 алхам
const TOUR=[['Өнөөдрийн нэг зорилго','Жижиг байх тусмаа сайн. Дараа нь өөрчилж болно.','Жишээ: 10 минут алхана','Дараах'],
 ['Нэг дадал нэмээрэй','Эхлээд ганцхан дадал хангалттай.','Жишээ: Ус уух','Дараах'],
 ['Хийсэн бол дараарай','«Өнөөдөр» таб дээр зорилгынхоо «Хийсэн» товчийг, «Дадал» таб дээр хийсэн өдрөө дарна. Долоо хоногийн тайлан өөрөө бүрдэнэ.','','Эхлэх']];
let ti=0;
function tour(){const[h,p,ph,btn]=TOUR[ti],inp=$('tinput');$('tstep').textContent=(ti+1)+' / 3';$('ttitle').textContent=h;$('ttext').textContent=p;$('tnext').textContent=btn;
  inp.hidden=ti===2;inp.placeholder=ph;inp.value=ti===0?((S.days[iso(now())]||{}).step||''):ti===1?S.habit:'';$('tour').hidden=false;(ti===2?$('tnext'):inp).focus()}
const tourEnd=()=>{$('tour').hidden=true;S.seen=1;save();day=now();render();renderMood()};
$('tnext').onclick=()=>{const v=$('tinput').value.trim();if(v&&ti===0){const k=iso(now());(S.days[k]||(S.days[k]={})).step=v}if(v&&ti===1)S.habit=v;save();if(ti<2){ti++;tour()}else tourEnd()};
$('tskip').onclick=tourEnd;
$('again').onclick=()=>{ti=0;tour()};
// сар, улирал, жилийн нэгдсэн тайлан
let per='w', poff=0;
function range(off){const t=now(),y=t.getFullYear(),m=t.getMonth();
  if(per==='m')return[new Date(y,m+off,1),new Date(y,m+off+1,0)];
  if(per==='q'){const q=Math.floor(m/3)*3+off*3;return[new Date(y,q,1),new Date(y,q+3,0)]}
  return[new Date(y+off,0,1),new Date(y+off,11,31)]}
const plab=a=>per==='m'?a.getFullYear()+' оны '+(a.getMonth()+1)+' сар':per==='q'?a.getFullYear()+' оны '+(Math.floor(a.getMonth()/3)+1)+' улирал':a.getFullYear()+' он';
const keys=(a,b,max)=>{const o=[];for(let d=a;d<=b&&o.length<max;d=add(d,1))o.push(iso(d));return o};
function stats(ks,a,b){
  const goal=ks.filter(k=>(S.days[k]||{}).done).length;
  const habits=used().filter(n=>hname(n)).map(n=>[icon(n)[0]+' '+hname(n),ks.filter(k=>hm(n)[k]).length]);
  const moods=MOODS.map(v=>[v[1]+' '+v[2],ks.filter(k=>(S.days[k]||{}).mood===v[0]).length]).filter(v=>v[1]).sort((x,y)=>y[1]-x[1]);
  const td=ks.flatMap(k=>tdl(k));
  const thx=ks.filter(k=>((S.days[k]||{}).thanks||[]).some(v=>v&&v.trim())).length;
  const from=iso(a).slice(0,7),to=iso(b).slice(0,7),tx=money().tx.filter(t=>t.m>=from&&t.m<=to);
  return{goal,thx,habits,moods,done:td.filter(t=>t.done).length,left:td.filter(t=>t.i&&!t.done).map(t=>t.t),
    inc:sum(tx,'in'),spent:CATS.reduce((v,c)=>v+sum(tx,c[0]),0),saved:sum(tx,'save')}}
function sections(withMood){
  const[a,b]=range(poff),today=now(),ks=keys(a,b<today?b:today,400),n=ks.length;
  const[pa,pb]=range(poff-1),c=stats(ks,a,b),p=stats(keys(pa,pb,n),pa,pb);
  const diff=(x,y)=>x===y?'өөрчлөлтгүй':(x>y?'▲ ':'▼ ')+Math.abs(x-y);
  const out=[['Зорилго',[['Биелсэн өдөр',c.goal+' / '+n],['Өмнөх үетэй харьцуулахад',diff(c.goal,p.goal)]]]];
  out.push(['Дадал',c.habits.length?c.habits.map(([name,v],i)=>[name,v+' / '+n+' ('+diff(v,p.habits[i][1])+')']):[['Дадал нэмээгүй байна','']]]);
  if(withMood)out.push(['Сэтгэл хөдлөл',c.moods.length?c.moods.map(([name,v])=>[name,v+' өдөр']):[['Тэмдэглээгүй','']]]);
  out.push(['Талархал',[['Талархал бичсэн өдөр',c.thx+' / '+n+' ('+diff(c.thx,p.thx)+')']]]);
  out.push(['Ажил',[['Дууссан ажил',c.done+' ('+diff(c.done,p.done)+')'],['Үлдсэн чухал ажил',String(c.left.length)],...c.left.slice(0,5).map(t=>['• '+t,''])]]);
  out.push(['Санхүү',[['Орлого',fmt(c.inc)],['Зардал',fmt(c.spent)],['Хуримтлал',fmt(c.saved)],['Өмнөх үеийн нийт зардал',fmt(p.spent)]]]);
  return{a,n,out}}
const pkey=a=>per+'-'+iso(a);
function renderPeriod(){
  const w=per==='w';$('wkview').hidden=!w;$('pview').hidden=w;
  all('[data-per]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.per===per));
  if(w)return;
  const{a,n,out}=sections(true),box=$('pbody');box.textContent='';
  $('plabel').textContent=plab(a);$('pnext').disabled=poff>=0;
  $('pnote').textContent=n?n+' хоногийн дүн. Өмнөх үеийн мөн тооны хоногтой харьцуулав.':'Энэ үе хараахан эхлээгүй.';
  out.forEach(([title,rows])=>{const h=document.createElement('h3');h.textContent=title;box.append(h);
    rows.forEach(([l,v])=>{const r=document.createElement('div'),x=document.createElement('span'),y=document.createElement('b');r.className='pr';x.textContent=l;y.textContent=v;r.append(x,y);box.append(r)})});
  const rv=(S.reviews||{})[pkey(a)]||{};
  [['pkeep','keep'],['pchange','change']].forEach(([id,k])=>{if(document.activeElement!==$(id))$(id).value=rv[k]||''});
}
[['pkeep','keep'],['pchange','change']].forEach(([id,k])=>$(id).oninput=e=>{const key=pkey(range(poff)[0]),r=S.reviews||(S.reviews={});(r[key]||(r[key]={}))[k]=e.target.value;save()});
all('[data-per]').forEach(b=>b.onclick=()=>{per=b.dataset.per;poff=0;$('pmsg').textContent='';renderPeriod()});
$('pprev').onclick=()=>{poff--;renderPeriod()};
$('pnext').onclick=()=>{poff++;renderPeriod()};
function ptext(){const{a,out}=sections($('pmood').checked),o=['МИНИЙ ТАЙЛАН  '+plab(a)];
  out.forEach(([title,rows])=>o.push('',title.toUpperCase(),...rows.map(([l,v])=>v?l+': '+v:l)));
  const rv=(S.reviews||{})[pkey(a)]||{};
  [['keep','ЮУГ ҮРГЭЛЖЛҮҮЛЭХ ВЭ'],['change','ЮУГ ӨӨРЧЛӨХ ВЭ']].forEach(([k,t])=>{if(rv[k])o.push('',t,rv[k])});
  return o.join('\n')}
$('psend').onclick=()=>{$('psend').href='mailto:'+encodeURIComponent((S.email||'').trim()).replace('%40','@')+'?subject='+encodeURIComponent('Миний тайлан: '+plab(range(poff)[0]))+'&body='+encodeURIComponent(ptext().replace(/\n/g,'\r\n'))};
$('pcopy').onclick=async()=>{const t=ptext();try{await navigator.clipboard.writeText(t);$('pmsg').textContent='Хуулагдлаа.'}catch(e){$('backup').value=t;$('backup').closest('details').open=true;$('backup').select();$('pmsg').textContent='Доорх талбараас гараар хуулна уу.'}};
all('[data-tab],#restore').forEach(b=>b.addEventListener('click',renderPeriod));
const refresh=()=>{render();renderMoney();renderMood();renderPeriod();if(document.activeElement!==$('remail'))$('remail').value=S.email||''};
render();
if(!S.seen&&!S.habit&&!Object.keys(S.days).length)tour();
let today=iso(now());
return {
  /** Синк эсвэл зөрчил шийдсэний дараах шинэ төлөв. Бичиж байгаа талбарт хүрэхгүй. */
  setState(next){S=Object.assign(blank(),next);refresh()},
  /** Апп дахин нээгдэхэд өдөр солигдсон бол шинэ өнөөдөр рүү шилжинэ */
  resume(){const t=iso(now());if(t===today)return;leave();today=t;day=now();wk=monday(now());month=new Date(now().getFullYear(),now().getMonth(),1);fin=new Date(month);refresh()}
};
}
