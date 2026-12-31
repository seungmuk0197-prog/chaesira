// 웹 보기 전용 허브. data.json(암호문)을 6자리 PIN 으로 풀어 보여 준다. 저장·전송은 없다.
'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)], m=$('#m');
const h=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const link=(u,t)=>/^https?:/.test(u||'')?`<a href="${h(u)}" target="_blank" rel="noopener noreferrer">${t}</a>`:'';
const today=()=>new Date(Date.now()+324e5).toISOString().slice(0,10);
const utc=d=>Date.parse(d+'T00:00:00Z');
const dday=d=>{const n=Math.round((utc(d)-utc(today()))/864e5);return n===0?'D-DAY':n>0?'D-'+n:'마감'};
const orgKey=s=>String(s).replace(/\(\s*(주|게시)\s*\)|㈜|주식회사|극단|\s/g,'').toLowerCase();

const HUBS=[['cal','캐스팅 달력'],['grants','제작지원 · 극본 · 소설 · 수필 공모'],['companies','업체 DB'],['src','확인처 목록'],['support','지원 관리'],['report','리포트']];
let D=null, tab='cal', month=today().slice(0,7), day='', wCat='전체', wSkip=false, gKind='전체', per='week', co='', sf={d:'전체',r:'전체',s:'전체',q:''};
const casting=()=>D.notices.filter(n=>n.source_type==='auto_casting');

const b64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function unlock(pin){
  const e=await (await fetch('data.json?t='+Date.now(),{cache:'no-store'})).json();
  const base=await crypto.subtle.importKey('raw',new TextEncoder().encode(pin),'PBKDF2',false,['deriveKey']);
  const key=await crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:b64(e.salt),iterations:e.iter},base,{name:'AES-GCM',length:256},false,['decrypt']);
  return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:b64(e.iv)},key,b64(e.ct))));
}

// 배너: PC 앱(hub.js)과 같은 모양. 아이콘은 PC 앱이 쓰는 Lucide 0.468.0(ISC) 그림
const LU={'drama':'<path d="M10 11h.01"/><path d="M14 6h.01"/><path d="M18 6h.01"/><path d="M6.5 13.1h.01"/><path d="M22 5c0 9-4 12-6 12s-6-3-6-12c0-2 2-3 6-3s6 1 6 3"/><path d="M17.4 9.9c-.8.8-2 .8-2.8 0"/><path d="M10.1 7.1C9 7.2 7.7 7.7 6 8.6c-3.5 2-4.7 3.9-3.7 5.6 4.5 7.8 9.5 8.4 11.2 7.4.9-.5 1.9-2.1 1.9-4.7"/><path d="M9.1 16.5c.3-1.1 1.4-1.7 2.4-1.4"/>','music':'<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>','users':'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>','building-2':'<path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z"/><path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"/><path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2"/><path d="M10 6h4"/><path d="M10 10h4"/><path d="M10 14h4"/><path d="M10 18h4"/>','clapperboard':'<path d="M20.2 6 3 11l-.9-2.4c-.3-1.1.3-2.2 1.3-2.5l13.5-4c1.1-.3 2.2.3 2.5 1.3Z"/><path d="m6.2 5.3 3.1 3.9"/><path d="m12.4 3.4 3.1 4"/><path d="M3 11h18v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/>','lightbulb':'<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/>','pen-line':'<path d="M12 20h9"/><path d="M16.376 3.622a1 1 0 0 1 3.002 3.002L7.368 18.635a2 2 0 0 1-.855.506l-2.872.838a.5.5 0 0 1-.62-.62l.838-2.872a2 2 0 0 1 .506-.854z"/>','pin':'<path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/>','smartphone':'<rect width="14" height="20" x="5" y="2" rx="2" ry="2"/><path d="M12 18h.01"/>'};
const svg=k=>`<svg class="lucide" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${LU[k]}</svg>`;
const EMO={'연극':svg('drama'),'뮤지컬':svg('music'),'단원':svg('users'),'기획사':svg('building-2'),'매체':svg('clapperboard'),'제작지원':svg('lightbulb'),'극본공모':svg('pen-line'),'웹소설공모':svg('smartphone'),'소설공모':'📖','수필공모':'🖋️','종합공모':'📚'};
const banner=n=>`<a class="ban" style="--h:${+n.banner_hue||0}" ${/^https?:/.test(n.url)?`href="${h(n.url)}" target="_blank" rel="noopener noreferrer"`:''} title="원문 보기"><span><b>${h(n.banner_name||n.title)}</b><small>${h(n.category)}</small></span>${/^(https:|data:image\/)/.test(n.img||'')?`<img src="${h(n.img)}" alt="" loading="lazy" referrerpolicy="no-referrer">`:''}</a>`;
// 그림을 못 불러오면 지워서 아래의 기본 배너가 보이게 한다(CSP 때문에 onerror 속성은 쓸 수 없다)
document.addEventListener('error',e=>{if(e.target.matches?.('.ban img'))e.target.remove()},true);

const card=n=>`<div class="nrow">${banner(n)}
  <div class="meta">${n.deadline_date?`<span class="badge d">${dday(n.deadline_date)}</span><span>${h(n.deadline_date)}</span>`:`<span class="badge">${n.source_type==='auto_casting'?'상시':'날짜 미확인'}</span>`}<span class="badge">${h(n.category)}</span>${n.auto?'<span class="badge">자동</span>':''}${n.flags.year_estimated?'<span class="badge w">연도 추정</span>':''}${n.flags.needs_check?'<span class="badge w">원문 확인</span>':''}</div>
  <div class="ttl"><span class="org">${n.organization?`<a href="#" data-co="${h(n.organization)}">${h(n.organization)}</a> · `:''}${h(n.country)}</span><b>${h(n.title)}</b></div>
  <div class="acts">${link(n.url,'원문')}${n.others.map((u,i)=>link(u,'원문 '+(i+2))).join('')}</div></div>`;

const nav=()=>{const [y,mo]=month.split('-').map(Number);return `<button data-mv="-1" aria-label="이전 달">◀</button><b>${y}년 ${mo}월</b><button data-mv="1" aria-label="다음 달">▶</button>`};
function grid(itemsFor){
  const [y,mo]=month.split('-').map(Number), first=new Date(Date.UTC(y,mo-1,1)).getUTCDay(), days=new Date(Date.UTC(y,mo,0)).getUTCDate();
  const cells=Array(first).fill('').concat([...Array(days)].map((_,i)=>`${month}-${String(i+1).padStart(2,'0')}`));
  return `<div class="cal">${['일','월','화','수','목','금','토'].map(d=>`<b>${d}</b>`).join('')}${cells.map(d=>{const l=d?itemsFor(d):[];
    return `<div class="cell ${d===today()?'today':''}">${d?+d.slice(8):''}${l.slice(0,2).map(x=>`<div class="t ${x.alt?'alt':''}" data-day="${d}">${h(x.title)}</div>`).join('')}${l.length>2?`<div class="more" data-day="${d}">+${l.length-2}건</div>`:''}</div>`}).join('')}</div>`;
}
const picked=list=>{const l=list.filter(n=>n.deadline_date===day||n.start_date===day);
  return day&&day.startsWith(month)?`<div class="card" id="picked" style="margin-top:12px"><div class="row"><b>${h(day)} · ${l.length}건</b><button class="s" data-day="">닫기</button></div>${l.map(card).join('')||'<p class="mut">일정이 없습니다.</p>'}</div>`:''};

function calendar(){
  const all=casting(), list=all.filter(n=>(wCat==='전체'||n.category===wCat)&&!(wSkip&&n.flags.needs_check));
  const weeks={};
  list.filter(n=>n.deadline_date>=today()).sort((a,b)=>a.deadline_date.localeCompare(b.deadline_date)).forEach(n=>{const d=new Date(utc(n.deadline_date));d.setUTCDate(d.getUTCDate()-(d.getUTCDay()+6)%7);(weeks[d.toISOString().slice(0,10)]??=[]).push(n)});
  const md=s=>`${+s.slice(5,7)}/${+s.slice(8)}`, open=list.filter(n=>!n.deadline_date);
  return `<div class="row">${nav()}</div>${grid(d=>all.filter(n=>n.deadline_date===d))}${picked(all)}
    <h3>주간 배우 모집 <span class="mut">오늘 이후 · 중복 병합됨</span></h3>
    <div class="row filters">${['전체','연극','뮤지컬','단원','매체'].map(c=>`<button class="s ${wCat===c?'on':''}" data-wc="${c}">${c}</button>`).join('')}<label class="c"><input type="checkbox" id="wskip" ${wSkip?'checked':''}> 원문 확인 필요 제외</label><span class="mut">${list.filter(n=>!n.deadline_date||n.deadline_date>=today()).length}건</span></div>
    ${Object.entries(weeks).map(([w,l],i)=>{const end=new Date(utc(w)+6*864e5).toISOString().slice(0,10);return `<details ${i<2?'open':''}><summary><b>${md(w)} ~ ${md(end)}</b> · ${l.length}건</summary>${l.map(card).join('')}</details>`}).join('')}
    <details><summary><b>상시 모집</b> · ${open.length}건</summary>${open.map(card).join('')}</details>`;
}
function grants(){
  const all=D.notices.filter(n=>n.source_type!=='auto_casting'), list=all.filter(n=>gKind==='전체'||n.category===gKind);
  const block=(region,name)=>{const dated=list.filter(n=>n.region===region&&n.deadline_date).sort((a,b)=>a.deadline_date.localeCompare(b.deadline_date)), nodate=list.filter(n=>n.region===region&&!n.deadline_date);
    const inMonth=dated.filter(n=>n.deadline_date.startsWith(month)||(n.start_date||'').startsWith(month)), rest=dated.filter(n=>!inMonth.includes(n)&&n.deadline_date>=today());
    return `<h3>${name} <span class="mut">${+month.slice(5)}월 ${inMonth.length}건 · 접수 중·예정 ${dated.filter(n=>n.deadline_date>=today()).length}건</span></h3>
    ${grid(d=>dated.filter(n=>n.deadline_date===d||n.start_date===d).map(n=>({title:(n.deadline_date===d?'마감 ':'시작 ')+n.title,alt:n.deadline_date!==d})))}
    ${inMonth.map(card).join('')||'<p class="mut">이 달에는 일정이 없습니다.</p>'}
    ${rest.length?`<details><summary><b>다른 달 접수 중·예정 ${rest.length}건</b></summary>${rest.map(card).join('')}</details>`:''}
    ${nodate.length?`<details><summary><b>마감일 미확인 ${nodate.length}건</b></summary>${nodate.map(card).join('')}</details>`:''}`};
  return `<div class="row">${nav()}</div><div class="row filters">${['전체','극본공모','소설공모','수필공모','웹소설공모','종합공모','제작지원'].map(k=>`<button class="s ${gKind===k?'on':''}" data-gk="${k}">${k}</button>`).join('')}</div>${picked(list)}${block('KR','국내')}${block('GLOBAL','해외')}`;
}
function companies(){
  const posts=casting().filter(n=>n.organization), names=[...new Set(posts.map(n=>n.organization))].sort((a,b)=>a.localeCompare(b,'ko'));
  const info=n=>D.companies.find(c=>orgKey(c.name)===orgKey(n));
  if(!co)return `<h3>업체 ${names.length}곳 <span class="mut">★ 는 소개 있음</span></h3><input class="w" id="cq" placeholder="업체 이름 찾기"><div class="grid">${names.map(n=>`<div class="card co" data-co="${h(n)}" tabindex="0" role="button"><a href="#" data-co="${h(n)}">${h(n)}</a><div><span class="badge">공고 ${posts.filter(e=>e.organization===n).length}건</span> ${info(n)?'<span class="badge d">★ 소개 있음</span>':''}</div></div>`).join('')}</div>`;
  const c=info(co), list=posts.filter(n=>n.organization===co);
  return `<button data-back>← 업체 목록</button><h2>${h(co)}</h2>`+(c?`<p class="mut">${h(c.kind)} · ${h(c.country)}</p><p>${h(c.intro)}</p>${c.works?`<p><b>주요 작품·활동</b><br>${h(c.works)}</p>`:''}<p class="mut">출처: ${c.sources.map(u=>link(u,h(new URL(u).hostname))).join(' · ')}</p>`:'<p class="mut">확인된 소개 자료가 없습니다. 공고 원문을 확인하세요.</p>')+
    `<h3>모집 공고</h3>${list.map(card).join('')||'<p class="mut">공고가 없습니다.</p>'}`;
}
const ST={auto:['자동 수집','d'],readable:['열람 가능(수동 확인)',''],blocked:['직접 확인','w']};
const srcList=()=>{const q=sf.q.trim().toLowerCase(), list=D.sources.filter(x=>(sf.d==='전체'||x.domain===sf.d)&&(sf.r==='전체'||x.region===sf.r)&&(sf.s==='전체'||ST[x.status]?.[0]===sf.s)&&(!q||(x.name+x.category+x.country).toLowerCase().includes(q)));
  return `<p class="mut">${list.length} / ${D.sources.length}곳</p>`+list.map(x=>`<div class="srow"><div><b>${h(x.name)}</b><div class="mut">${h(x.domain)} · ${h(x.category)} · ${h(x.region)}${x.region==='국외'?' ('+h(x.country)+')':''}</div></div>
    <div class="mut">${h(x.reason)}${x.cycle?`<br>주기: ${h(x.cycle)}`:''}</div><div class="acts"><span class="badge ${ST[x.status]?.[1]||''}">${ST[x.status]?.[0]||''}</span>${link(x.url,'공식 링크')}</div></div>`).join('')};
function sources(){
  const opt=(k,l)=>`<select data-sf="${k}">${l.map(v=>`<option ${sf[k]===v?'selected':''}>${v}</option>`).join('')}</select>`;
  return `<h3>확인처 목록</h3><div class="row filters">${opt('d',['전체','공모','캐스팅'])}${opt('r',['전체','국내','국외'])}${opt('s',['전체','자동 수집','열람 가능(수동 확인)','직접 확인'])}<input id="sq" placeholder="이름·분류 찾기" value="${h(sf.q)}"></div><div id="sl">${srcList()}</div>`;
}

// 지원 관리·리포트(보기 전용). PC 앱의 칸 구성과 같다.
const COLS=[['준비(초안)',['준비','발송 예약','발송 실패']],['발송 완료',['발송됨']],['결과 대기',['결과 대기','열람·회신']],['1차 합격/면접',['오디션 일정']],['최종/보관',['합격','불합격','보류']]];
const OLD='<p class="card">지원 현황이 담기지 않은 게시본입니다. PC 앱을 껐다 켠 뒤 [허브만 다시 게시]를 눌러 주세요.</p>';
function support(){
  if(!D.support)return OLD;
  const rows=D.support.rows;
  return `<h3>지원 관리 <span class="mut">전체 ${rows.length}건</span></h3>${rows.length?'':'<p class="mut">아직 지원 건이 없습니다.</p>'}
    <div class="kanban">${COLS.map(([name,st])=>{const l=rows.filter(x=>st.includes(x.status));return `<div class="col"><b>${name}</b><span class="n">${l.length}</span>${l.map(x=>`<div class="kc"><b>${h(x.company)}</b>${x.title?`<div>${h(x.title)}</div>`:''}<div class="mut">지원 ${h(x.applied||'-')} · 마감 ${h(x.due||'-')}</div><span class="badge">${h(x.status)}</span></div>`).join('')}</div>`}).join('')}</div>`;
}
const iso=t=>new Date(t).toISOString().slice(0,10);
function span(kind,back){ // 오늘 기준 back 번째 이전 일·주·월의 [시작, 끝]
  const t=utc(today()), d=new Date(t);
  if(kind==='day'){const x=iso(t-back*864e5);return [x,x]}
  if(kind==='week'){const a=t-((d.getUTCDay()+6)%7+7*back)*864e5;return [iso(a),iso(a+6*864e5)]}
  return [iso(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()-back,1)),iso(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()-back+1,0))];
}
function report(){
  if(!D.support)return OLD;
  const S=D.support, within=([a,b])=>x=>x>=a&&x<=b;
  const apps=(list,r)=>list.filter(dates=>dates.some(within(r))).length;
  const due=r=>D.notices.filter(n=>within(r)(n.deadline_date)).length;
  const now=span(per,0), prev=span(per,1), label={day:'오늘',week:'이번 주',month:'이번 달'}[per], before={day:'어제',week:'지난 주',month:'지난 달'}[per];
  const kpi=[[`${label} 마감 공고`,due(now),`${before} ${due(prev)}`],[`${label} 지원 완료`,apps(S.sent,now),`${before} ${apps(S.sent,prev)}`],
    ['결과 대기 (현재)',S.rows.filter(a=>['발송됨','결과 대기','열람·회신'].includes(a.status)).length,'지금 기준'],[`${label} 합격/면접`,apps(S.passed,now),`${before} ${apps(S.passed,prev)}`]];
  const count=COLS.flatMap(c=>c[1]).map(s=>[s,S.rows.filter(a=>a.status===s).length]);
  return `<div class="row filters">${[['day','일간'],['week','주간'],['month','월간']].map(([k,n])=>`<button class="s ${per===k?'on':''}" data-p="${k}">${n}</button>`).join('')}<span class="mut">${now[0]} ~ ${now[1]}</span></div>
    <div class="kpi">${kpi.map(([n,v,c])=>`<div class="card">${n}<b>${v}</b><small>${c}</small></div>`).join('')}</div>
    <h3>상태별 <span class="mut">전체 ${S.rows.length}건</span></h3><div class="card"><table>${count.map(([s,c])=>`<tr><td>${s}</td><td class="r">${c}건</td></tr>`).join('')}</table></div>
    <h3>주간 현황 <span class="mut">지난 2주 ~ 앞으로 3주 (월요일 시작)</span></h3><div class="card"><table><tr><th>주</th><th class="r">마감 공고</th><th class="r">지원</th><th class="r">합격/면접</th></tr>${[2,1,0,-1,-2,-3].map(i=>{const r=span('week',i);return `<tr><td>${+r[0].slice(5,7)}/${+r[0].slice(8)}~${i===0?' (이번 주)':''}</td><td class="r">${due(r)}</td><td class="r">${apps(S.sent,r)}</td><td class="r">${apps(S.passed,r)}</td></tr>`}).join('')}</table></div>`;
}

function draw(){
  m.innerHTML=`<div class="sub">${HUBS.map(([k,n])=>`<button class="${tab===k?'on':''}" data-tab="${k}">${n}</button>`).join('')}</div>
    <p class="mut">보기 전용 · 게시 ${h(D.made)} · 마지막 공고 갱신 ${h(D.collected||'없음')} · 날짜와 조건은 반드시 원문에서 확인하세요.</p>${({cal:calendar,grants,companies,src:sources,support,report})[tab]()}`;
}
document.addEventListener('click',e=>{
  if(!D)return;
  const t=e.target.closest('[data-tab],[data-mv],[data-day],[data-wc],[data-gk],[data-co],[data-p],[data-back]'); if(!t)return;
  e.preventDefault(); const d=t.dataset;
  if(d.tab){tab=d.tab;co='';day=''}
  else if(d.mv){const [y,mo]=month.split('-').map(Number);month=new Date(Date.UTC(y,mo-1+ +d.mv,1)).toISOString().slice(0,7);day=''}
  else if('day' in d)day=d.day;
  else if(d.wc)wCat=d.wc;
  else if(d.p)per=d.p;
  else if(d.gk){gKind=d.gk;day=''}
  else if(d.co!==undefined){co=d.co;tab='companies';scrollTo(0,0)}
  else co='';
  draw(); if(d.day)$('#picked')?.scrollIntoView({block:'nearest'});
});
document.addEventListener('change',e=>{
  if(!D)return;
  if(e.target.id==='wskip'){wSkip=e.target.checked;draw()}
  else if(e.target.dataset.sf){sf[e.target.dataset.sf]=e.target.value;$('#sl').innerHTML=srcList()}
});
document.addEventListener('input',e=>{
  if(!D)return;
  if(e.target.id==='sq'){sf.q=e.target.value;$('#sl').innerHTML=srcList()}
  else if(e.target.id==='cq'){const q=e.target.value.toLowerCase();$$('.card.co').forEach(c=>c.hidden=!c.dataset.co.toLowerCase().includes(q))}
});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches?.('.card.co'))e.target.click()});

$('#gate').onsubmit=async e=>{
  e.preventDefault(); const pin=$('#pin').value, btn=$('#gate button');
  if(!/^[0-9]{6}$/.test(pin)){$('#msg').textContent='숫자 6자리를 넣어 주세요.';return}
  if(!window.crypto?.subtle){$('#msg').textContent='https 주소의 최신 브라우저에서 열어 주세요.';return}
  btn.disabled=true; $('#msg').textContent='확인 중…';
  try{D=await unlock(pin);$('#pin').value='';$('#lock').hidden=false;draw()}
  catch(err){$('#msg').textContent=err.name==='OperationError'?'비밀번호가 맞지 않습니다.':'자료를 불러오지 못했습니다. 잠시 뒤 다시 해 주세요.';btn.disabled=false;$('#pin').select()}
};
$('#lock').onclick=()=>location.reload();
const theme=t=>{document.documentElement.dataset.theme=t;localStorage.hubTheme=t};
theme(localStorage.hubTheme||'dark');
$('#thm').onclick=()=>theme(localStorage.hubTheme==='light'?'dark':'light');
