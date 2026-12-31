{
const $=s=>document.querySelector(s),main=$('#main');
const esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem('checklist-'+k))??d}catch{return d}};
const write=(k,v)=>{try{localStorage.setItem('checklist-'+k,JSON.stringify(v))}catch{}};
const WD='일월화수목금토';

// me: 이 기기의 연결 정보, data: 마지막으로 받은 내용, queue: 아직 서버에 못 보낸 체크
let me=read('me',DEMO?{token:'demo'}:null),data=read('data',null),queue=read('queue',{});
let view={name:me?.only?'day':'who',member:me?.only||0},pin='',admin=null,ver=0,offline=false,lastTap={},note='';
const today=()=>iso(new Date());
const FACES=[['bit','초록 옷 아이'],['on','줄무늬 옷 아이'],['girl','노란 옷 아이'],['baby','아기'],['mom','엄마'],['dad','아빠']];
const EASY={kid:['양치하기','책 읽기','숙제하기','장난감 정리하기','일찍 자기'],big:['운동하기','책 읽기','물 마시기','휴대폰 내려놓기']};
let draft=null;   // 새 가족을 만드는 중에 적은 내용

/* ---------- 규칙: 하루 10점, 평일만, 할 일이 없는 날은 빼기 ---------- */
const tasksOn=(m,d)=>data.tasks.filter(t=>t.member===m&&d>=t.start&&(!t.end||d<t.end));
const isDone=(t,d)=>!!data.checks[t.id+'|'+d];
const weekend=d=>[0,6].includes(day(d).getDay());
function dayScore(m,d){const l=tasksOn(m,d);return l.length?10*l.filter(t=>isDone(t,d)).length/l.length:null}
const monthDays=ym=>{const [y,m]=ym.split('-');return Array.from({length:new Date(y,m,0).getDate()},(_,i)=>`${ym}-${pad(i+1)}`)};
function monthScore(m,ym){
  const l=monthDays(ym).filter(d=>!weekend(d)&&d<today()).map(d=>dayScore(m,d)).filter(s=>s!==null);
  return l.length?l.reduce((a,b)=>a+b)/l.length:null;
}
const fmt=s=>s===null?'-':String(Math.round(s*10)/10);

/* ---------- 서버와 맞추기 ---------- */
const weekOf=d=>{const m=plus(d,-((day(d).getDay()+6)%7));return Array.from({length:7},(_,i)=>plus(m,i))};
function range(){
  const ds=[today(),...weekOf(today())];
  if(view.name==='month'){const l=monthDays(view.ym);return[l[0],l.at(-1)]}
  ds.sort();return[ds[0],ds.at(-1)];
}
async function pull(){
  if(!me)return;
  const [from,to]=range(),v=ver;
  let r;try{r=await rpc('cl_state',{p_token:me.token,p_from:from,p_to:to})}catch{offline=true;return draw()}
  offline=false;
  if(r.error==='token')return forget();
  if(r.error)return;
  if(v!==ver)return pull();            // 받는 사이에 누가 눌렀으면 옛 내용이므로 다시 받는다
  const checks={};
  for(const k in data?.checks||{}){const d=k.split('|')[1];if(d<from||d>to)checks[k]=1}
  r.checks.forEach(k=>checks[k]=1);
  data={...r,checks};
  for(const k in queue)queue[k]?data.checks[k]=1:delete data.checks[k];
  write('data',data);draw();
}
let sending=false;
async function push(){
  if(sending||!me)return;sending=true;
  try{
    for(let k;k=Object.keys(queue)[0];){
      const done=queue[k],[id,d]=k.split('|');
      const r=await rpc('cl_check',{p_token:me.token,p_task:+id,p_day:d,p_done:done});
      if(r.error==='token'){forget();break}
      if(queue[k]===done)delete queue[k];
      ver++;write('queue',queue);
      if(r.error)setTimeout(pull);
    }
    offline=false;
  }catch{offline=true}
  sending=false;status();
}
function forget(){me=null;data=null;queue={};pin='';admin=null;['me','data','queue'].forEach(k=>write(k,null));view={name:'start'};note='';draw()}

/* ---------- 체크: 한 번 누르면 한 번만 바뀐다 ---------- */
function tap(id){
  const k=id+'|'+view.date,now=performance.now();
  if(view.date>today()||now-(lastTap[k]??-1e9)<700)return;   // 빠르게 두 번 눌러도 한 번으로 친다
  lastTap[k]=now;
  const done=!data.checks[k];
  if(done)data.checks[k]=1;else delete data.checks[k];
  queue[k]=done;ver++;write('data',data);write('queue',queue);draw();push();
}

/* ---------- 화면 ---------- */
const img=(m,act)=>`<img src="img/${esc(m.face)}${act?'-act':''}.webp" alt="" width="400" height="600">`;
const back=(to,t)=>`<button class="link" data-go="${to}">${t}</button>`;
const faces=(id,on)=>`<div class="faces" role="radiogroup" aria-label="캐릭터">${FACES.map(([f,t])=>`<label class="${f}"><input type="radio" name="f${id}" value="${f}" aria-label="${t}" ${f===on?'checked':''}><span class="face">${img({face:f})}</span></label>`).join('')}</div>`;
const easy=m=>{const l=tasksOn(m.id,today()).map(t=>t.title),e=EASY[/dad|mom/.test(m.face)?'big':'kid'].filter(t=>!l.includes(t));return l.length<3&&e.length?`<div class="easy"><span>눌러서 넣기</span>${e.map(t=>`<button type="button" class="btn line2" data-easy="${m.id}">${t}</button>`).join('')}</div>`:''};
const label=d=>`${+d.slice(5,7)}월 ${+d.slice(8)}일 ${WD[day(d).getDay()]}요일`;
const screens={
  start:()=>`<div class="hello"><div class="crew">${['bit','mom','girl','dad','on'].map(f=>img({face:f},f==='bit')).join('')}</div>
    <div class="card"><h1>우리 가족 체크리스트</h1><p>아이와 부모가 태블릿에서 할 일을 누르면 체크되고, 하루 10점 만점으로 점수가 나와요. 회원 가입은 없어요.</p>
    <button class="btn" data-go="new">새 가족 만들기</button><button class="btn line2" data-go="join">가족 코드로 연결하기</button></div></div>`,
  join:()=>`<form class="card" id="join"><h1>가족 코드로 연결하기</h1><p>이 기기를 우리 가족과 연결해요. 처음 한 번만 하면 돼요.</p>
    <label>가족 코드<input id="code" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="12" value="${esc(view.code||'')}" required></label>
    <label>이 기기 이름 (안 적어도 돼요)<input id="device" autocomplete="off" maxlength="20" placeholder="거실 태블릿"></label>
    <p class="err" role="alert">${note}</p><button class="btn">연결하기</button><button type="button" class="link" data-go="start">돌아가기</button></form>`,
  new:()=>`<form class="card wide" id="new"><h1>새 가족 만들기</h1><p>보호자가 만들어 주세요. 이름은 실명 말고 별명으로 적어 주세요.</p>
    <ul>${draft.members.map((m,i)=>`<li><label>별명<input id="m${i}" data-m="${i}" autocomplete="off" maxlength="12" value="${esc(m.name)}" required></label>${faces(i,m.face)}${draft.members.length>1?`<button type="button" class="link del" data-drop="${i}">빼기</button>`:''}</li>`).join('')}</ul>
    ${draft.members.length<8?'<button type="button" class="btn line2" data-more>가족 더하기</button>':''}
    <label>부모 화면 비밀번호 (숫자 4자리)<input id="newp" type="password" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" autocomplete="off" required></label>
    <p class="soft">별명과 캐릭터, 할 일, 체크 기록, 비밀번호, 기기 이름과 접속 시각을 저장해요. 부모 화면에서 언제든 모두 지울 수 있어요. <a href="${DEMO?'https://dadaiclass.com/privacy.html':'../privacy.html'}" target="_blank" rel="noopener">개인정보처리방침</a></p>
    <label class="agree"><input type="checkbox" id="agree" required>보호자이고, 위 내용을 저장하는 데 동의해요</label>
    <p class="err" role="alert">${note}</p><button class="btn">가족 만들기</button><button type="button" class="link" data-go="start">돌아가기</button></form>`,
  code:()=>`<div class="card"><h1>우리 가족 코드예요</h1><p class="big">${esc(view.code)}</p><p>아이 태블릿에서는 아래 링크를 열거나 이 코드를 넣으면 연결돼요. 코드를 아는 사람은 우리 가족 기록을 볼 수 있으니 가족에게만 알려 주세요.</p>
    <button class="btn line2" data-copy="${esc(view.code)}">연결 링크 복사하기</button><button class="btn" data-start>할 일 넣으러 가기</button></div>`,
  who(){
    return `<div class="top"><h1>오늘 누가 체크할까요?</h1><p>${label(today())}</p></div>
    <div class="line n${data.members.length}">${data.members.map(m=>{const l=tasksOn(m.id,today()),n=l.filter(t=>isDone(t,today())).length,all=l.length&&n===l.length;
      return `<button data-who="${m.id}">${img(m,all)}<b>${esc(m.name)}</b><span class="${all?'hl':''}">${!l.length?'할 일 없음':all?'다 했어요':`${l.length}개 중 ${n}개`}</span></button>`}).join('')}</div>
    <div class="foot"><button class="btn line2" data-go="month">이번 달 점수</button>${back('pin','부모 화면')}</div>`},
  day(){
    const m=data.members.find(x=>x.id===view.member);if(!m){view={name:'who'};return screens.who()}
    const d=view.date,l=tasksOn(m.id,d),n=l.filter(t=>isDone(t,d)).length,all=l.length>0&&n===l.length;
    return `<div class="day"><div class="side">${me.only?'':back('who','다른 사람')}<div class="pic">${img(m,all)}</div>
      <p class="score"><b>${fmt(dayScore(m.id,d))}</b> / 10점</p>${weekend(d)?'<p class="soft">주말은 월 점수에 안 들어가요</p>':''}</div>
    <div class="do"><h1>${esc(m.name)}<small>${label(d)}</small></h1>
      <div class="week" role="group" aria-label="이번 주">${weekOf(today()).map(x=>{const s=dayScore(m.id,x);
        return `<button data-day="${x}" aria-pressed="${x===d}" ${x>today()?'disabled':''} aria-label="${label(x)}${s===10?' 다 했어요':''}">${WD[day(x).getDay()]}<b>${+x.slice(8)}</b><i class="${s===10?'full':''}"></i></button>`}).join('')}</div>
      <ul>${l.map(t=>`<li><button class="task" data-task="${t.id}" aria-pressed="${isDone(t,d)}"><svg viewBox="0 0 40 40" aria-hidden="true"><path d="M8 21l9 9L33 8"/></svg><span>${esc(t.title)}</span><em>${isDone(t,d)?'완료':'미완료'}</em></button></li>`).join('')||'<li class="soft">이날은 할 일이 없어요. 부모 화면에서 넣을 수 있어요.</li>'}</ul>
      <p class="yay" role="status">${all?'오늘 할 일 끝! 수고했어요':''}</p></div></div>
      ${me.only?`<div class="foot"><button class="btn line2" data-go="month">이번 달 점수</button>${back('pin','부모 화면')}</div>`:''}`.replace('오늘 할 일 끝',d===today()?'오늘 할 일 끝':'이날 할 일 끝')},
  month(){
    const ym=view.ym,ds=monthDays(ym).filter(d=>!weekend(d)),[y,mo]=ym.split('-');
    return `<div class="top">${back('home','돌아가기')}<div class="mon"><button data-mon="-1" aria-label="지난달">‹</button><h1>${y}년 ${+mo}월</h1><button data-mon="1" aria-label="다음 달" ${ym>=today().slice(0,7)?'disabled':''}>›</button></div>
      <p>평일만, 어제까지 계산해요. 하루 10점 만점이에요.</p></div>
    ${data.members.map(m=>{const s=monthScore(m.id,ym);
      return `<section class="m"><div class="face ${esc(m.face)}">${img(m)}</div><h2>${esc(m.name)}</h2><p class="score"><b>${fmt(s)}</b>점</p>
      <div class="cells">${ds.map(d=>{const v=d>today()?null:dayScore(m.id,d);return `<span style="--v:${v===null?0:Math.round(v*10)}%" class="${v===null?'no':''}" title="${label(d)}"><small>${+d.slice(8)}</small>${v===null?'':Math.round(v)}</span>`}).join('')}</div></section>`}).join('')}`},
  pin:()=>`<form class="card" id="pin"><h1>부모 화면</h1><p>${data.needPin?'처음이라 비밀번호를 정해요. 숫자 4자리로 넣어 주세요.':'비밀번호 숫자 4자리를 넣어 주세요.'}</p>
    <label>비밀번호<input id="num" type="password" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" autocomplete="off" required></label>
    <p class="err" role="alert">${note}</p><button class="btn">들어가기</button>${back('home','돌아가기')}</form>`,
  admin(){
    return `<div class="top">${back('home','체크 화면으로')}<h1>부모 화면</h1><p class="err" role="alert">${note}</p></div>
    ${data.members.map(m=>`<section class="set"><form data-name="${m.id}"><label>이름<input id="n${m.id}" maxlength="12" value="${esc(m.name)}" required></label><button class="btn line2">이름 저장</button>${data.members.length>1?`<button type="button" class="link del" data-out="${m.id}">${view.sure==='m'+m.id?'기록까지 지우기':'빼기'}</button>`:''}</form>
      <ul>${tasksOn(m.id,today()).map(t=>`<li><form data-title="${t.id}"><input id="t${t.id}" aria-label="할 일" maxlength="40" value="${esc(t.title)}" required><button class="link">고치기</button><button type="button" class="link del" data-end="${t.id}">${view.sure===t.id?'정말 지우기':'지우기'}</button></form></li>`).join('')}</ul>
      <form data-add="${m.id}"><input id="a${m.id}" aria-label="새 할 일" maxlength="40" placeholder="새 할 일" required><button class="btn">넣기</button></form>${easy(m)}</section>`).join('')}
    ${data.members.length<8?`<section class="set"><h2>가족 더하기</h2><form id="plus"><label>별명<input id="pn" maxlength="12" autocomplete="off" required></label><button class="btn">더하기</button></form>${faces('p','bit')}</section>`:''}
    <section class="set"><h2>이 기기</h2><label>누가 쓰는 기기인가요?<select id="only"><option value="">온 가족이 같이 써요</option>${data.members.map(m=>`<option value="${m.id}" ${me.only===m.id?'selected':''}>${esc(m.name)} 전용이에요</option>`).join('')}</select></label></section>
    <section class="set"><h2>연결된 기기</h2><p>가족 코드 <b class="code">${esc(admin.code)}</b></p>${DEMO?'':`<button class="btn line2" data-copy="${esc(admin.code)}">연결 링크 복사하기</button>`}<ul>${admin.devices.map(d=>`<li><span>${esc(d.name)}${d.me?' (이 기기)':''}<small>마지막 접속 ${label(d.seen)}</small></span>${d.me?'':`<button class="link del" data-off="${d.id}">${view.sure==='d'+d.id?'정말 끊기':'연결 끊기'}</button>`}</li>`).join('')}</ul></section>
    <section class="set"><form id="newpin"><label>새 비밀번호<input id="np" type="password" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" autocomplete="off" required></label><button class="btn line2">바꾸기</button></form></section>
    <section class="set"><h2>그만 쓰기</h2><p>가족, 할 일, 체크 기록, 연결된 기기를 모두 지워요. 되돌릴 수 없어요.</p><button class="link del" data-gone>${view.sure==='gone'?'정말 모두 지우기':'우리 가족 기록 모두 지우기'}</button></section>`}
};
function status(){
  const n=Object.keys(queue).length;
  $('#net').textContent=DEMO?'시안이에요. 이 기기에만 저장되고, 지난 기록은 예시예요.':offline?(n?`인터넷이 끊겼어요. 체크 ${n}개는 연결되면 저장돼요.`:'인터넷이 끊겼어요. 마지막으로 받은 내용이에요.'):'';
}
let shown='';
function draw(){
  if(!me){if(!['new','join'].includes(view.name))view={name:'start'}}
  else if(view.name==='code');
  else if(!data){main.innerHTML=`<p class="wait">${offline?'인터넷에 연결되지 않았어요. 연결되면 바로 열려요.':'불러오는 중이에요'}</p>`;return}
  if(view.name==='day'&&!view.date)view.date=today();
  const html=screens[view.name](),key=view.name+(view.member||'');
  const el=document.activeElement,typing=key===shown&&el.matches?.('input,select')&&main.contains(el);
  if(key===shown&&(html===draw.last||(typing&&!draw.force)))return status();   // 글을 쓰는 중에는 화면을 바꾸지 않는다
  const f=key===shown&&['data-task','data-day','data-mon'].map(a=>el.hasAttribute?.(a)&&`[${a}="${el.getAttribute(a)}"]`).find(Boolean);
  main.innerHTML=draw.last=html;main.className=view.name;
  if(f)$(f)?.focus({preventScroll:true});
  if(key!==shown){scrollTo(0,0);shown=key}
  draw.force=false;status();
}
function go(name){
  note='';
  if(['start','join','new'].includes(name)){if(name==='new')draft??={members:[{name:'',face:'bit'},{name:'',face:'on'}]};view={name};return draw()}
  if(name==='home')name=me.only?'day':'who';
  if(name!=='admin'){pin='';admin=null}
  view={name,member:name==='day'?me.only:0,ym:today().slice(0,7)};draw();pull();
}

function keep(){draft.members=draft.members.map((_,i)=>({name:$('#m'+i).value.trim(),face:main.querySelector(`[name=f${i}]:checked`).value}))}

/* ---------- 부모 화면에서 저장하기 ---------- */
const WHY={pin:'비밀번호가 달라요.',locked:'5번 틀려서 10분 동안 잠겼어요.',code:'가족 코드가 달라요. 다시 확인해 주세요.',text:'글자 수를 확인해 주세요.',nopin:'비밀번호를 먼저 정해 주세요.',busy:'오늘은 새 가족이 너무 많이 만들어졌어요. 내일 다시 해 주세요.',full:'더 넣을 수 없어요.',last:'가족이 한 명은 있어야 해요.'};
async function ask(action,p={},code=pin){
  let r;try{r=await rpc('cl_admin',{p_token:me.token,p_pin:code,p_action:action,p})}catch{r={error:'net'}}
  if(r.error==='token'){forget();return null}
  note=r.error?WHY[r.error]||(r.error==='net'?'인터넷에 연결되지 않아 저장하지 못했어요.':'저장하지 못했어요. 다시 해 주세요.'):'';
  if(r.error){const e=$('.err');if(e)e.textContent=note;return null}
  return r;
}
async function change(action,p){
  if(!await ask(action,p))return;
  if(action==='pin')pin=p.text;
  const o=await ask('open');if(o)admin=o;
  view.sure=0;ver++;document.activeElement?.blur();draw.force=true;await pull();
  if(action==='pin'||action.endsWith('name')){const e=$('.err');if(e){e.textContent='저장했어요.'}}
}
main.addEventListener('submit',async e=>{
  e.preventDefault();const f=e.target,v=i=>f.querySelector(i||'input').value.trim(),b=f.querySelector('button');
  if(b.disabled)return;b.disabled=true;
  try{
    if(f.id==='new'){
      keep();const code=v('#newp');if(!/^\d{4}$/.test(code))return;
      let r;try{r=await rpc('cl_create',{p_name:'처음 만든 기기',p_pin:code,p_members:JSON.stringify(draft.members)})}catch{r={error:'net'}}
      if(r.error){f.querySelector('.err').textContent=WHY[r.error]||'인터넷에 연결되지 않았어요.';return}
      me={token:r.token};write('me',me);pin=code;draft=null;view={name:'code',code:r.code};draw();pull();
    }else if(f.id==='plus')await change('member_add',{text:v(),face:main.querySelector('[name=fp]:checked').value});
    else if(f.id==='join'){
      let r;try{r=await rpc('cl_join',{p_code:v('#code'),p_name:v('#device')})}catch{r={error:'net'}}
      if(r.error){f.querySelector('.err').textContent=WHY[r.error]||'인터넷에 연결되지 않았어요.';return}
      me={token:r.token};write('me',me);await pull();go(r.needPin?'pin':'who');
    }else if(f.id==='pin'){
      const code=v();if(!/^\d{4}$/.test(code))return;
      if(data.needPin){if(!await ask('first_pin',{},code))return;data.needPin=false}
      const r=await ask('open',{},code);if(!r){f.querySelector('input').value='';return}
      pin=code;admin=r;view={name:'admin'};draw();
    }else if(f.id==='newpin')await change('pin',{text:v()});
    else if(f.dataset.name)await change('member_name',{id:+f.dataset.name,text:v()});
    else if(f.dataset.title)await change('task_name',{id:+f.dataset.title,text:v()});
    else if(f.dataset.add)await change('task_add',{id:+f.dataset.add,text:v()});
  }finally{b.disabled=false}
});
main.addEventListener('change',e=>{if(e.target.id==='only'){me.only=+e.target.value||0;write('me',me);note='';$('.err').textContent='이 기기 설정을 저장했어요.'}});
main.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||b.disabled)return;const d=b.dataset;
  if(d.task)tap(+d.task);
  else if(d.day){view.date=d.day;draw()}
  else if(d.who){view={name:'day',member:+d.who,date:today()};draw()}
  else if(d.go){if(view.name==='new')keep();go(d.go)}
  else if('more'in d){keep();draft.members.push({name:'',face:FACES[draft.members.length%6][0]});draw.force=true;draw();$('#m'+(draft.members.length-1)).focus()}
  else if(d.drop){keep();draft.members.splice(+d.drop,1);draw.force=true;draw()}
  else if(d.copy)navigator.clipboard.writeText(location.href.split('#')[0]+'#'+d.copy).then(()=>b.textContent='복사했어요',()=>b.textContent='복사가 안 돼요. 적어 두세요');
  else if(d.easy)change('task_add',{id:+d.easy,text:b.textContent});
  else if('start'in d)ask('open').then(r=>{if(!data)return;if(r){admin=r;view={name:'admin'};draw()}else go('pin')});
  else if(d.out){const id='m'+d.out;if(view.sure===id){if(me.only===+d.out){me.only=0;write('me',me)}change('member_off',{id:+d.out})}else{view.sure=id;b.textContent='기록까지 지우기'}}
  else if('gone'in d){if(view.sure==='gone')ask('family_off').then(r=>r&&forget());else{view.sure='gone';b.textContent='정말 모두 지우기'}}
  else if(d.mon){const [y,m]=view.ym.split('-').map(Number),x=new Date(y,m-1+ +d.mon,1);view.ym=iso(x).slice(0,7);draw();pull()}
  else if(d.end){const id=+d.end;if(view.sure===id)change('task_end',{id});else{view.sure=id;b.textContent='정말 지우기'}}
  else if(d.off){const id='d'+d.off;if(view.sure===id)change('device_off',{id:+d.off});else{view.sure=id;b.textContent='정말 끊기'}}
});

/* ---------- 켜질 때, 다시 볼 때, 20초마다 맞추기 ---------- */
let seenDay=today();
async function sync(){
  if(seenDay!==today()){seenDay=today();if(view.date)view.date=seenDay}   // 밤새 켜 둬도 아침에는 새 날짜
  await push();if(!sending)pull();
}
addEventListener('online',sync);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync()});
setInterval(()=>{if(!document.hidden)sync()},20000);
if(/^#[0-9a-z]{8}$/i.test(location.hash)){   // 연결 링크로 열면 코드를 미리 채운다
  if(!me)view={name:'join',code:location.hash.slice(1).toUpperCase()};
  history.replaceState(null,'',location.pathname);
}
draw();sync();
if(!DEMO&&'serviceWorker'in navigator)navigator.serviceWorker.register('sw.js');
}
