(function(){
'use strict';
var INTERVALS=[0,1,3,7,14,30];
var BASE='https://openstax.org/books/writing-guide/pages/1-unit-introduction';
var KEY='wgstudy.v1';
var $=function(s,el){return (el||document).querySelector(s)};
var esc=function(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
var shuffle=function(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var t=a[i];a[i]=a[j];a[j]=t}return a};
var pct=function(x){return Math.round(x*100)};
var app=$('#app');
WG.chapters.sort(function(a,b){return a.id-b.id});
var CH={};WG.chapters.forEach(function(c){CH[c.id]=c});
var EI=WG.edit.items,TAGS=WG.edit.tags;

function def(){return {cards:{},qlog:[],jol:[],recall:[],rlog:[],read:{},days:[],wrong:{},gw:{},dir:'t2d',last:null,lang:'ko'}}
function load(){try{var o=JSON.parse(localStorage.getItem(KEY)||'{}');var d=def();for(var k in d){if(o[k]!==undefined)d[k]=o[k]}return d}catch(e){return def()}}
var S=load();
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}

function isEn(){return S.lang==='en'}
function T(ko,en){return isEn()?en:ko}
function L(x){return Array.isArray(x)?(isEn()?x[1]:x[0]):x}
function conf(){return {1:{l:T('찍었다','Guessing'),p:.33},2:{l:T('반반','Unsure'),p:.66},3:{l:T('확신','Sure'),p:.95}}}
function jolL(){return {1:{l:T('모르겠다','No idea'),p:.2},2:{l:T('애매하다','Not sure'),p:.55},3:{l:T('알겠다','I know it'),p:.9}}}
function cTitle(c){return isEn()?c.en:c.ko}
function cOther(c){return isEn()?c.ko:c.en}
function chTitle(id){return 'Ch.'+id+' '+cTitle(CH[id])}
function tagName(t){return L(TAGS[t])}
function ex(s){return '<code class="fm">'+esc(s)+'</code>'}

function dayStr(d){d=d||new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function touch(){var t=dayStr();if(S.days.indexOf(t)<0)S.days.push(t);save()}
function streak(){var n=0,d=new Date();if(S.days.indexOf(dayStr(d))<0)d.setDate(d.getDate()-1);while(S.days.indexOf(dayStr(d))>=0){n++;d.setDate(d.getDate()-1)}return n}
function dueTs(days){var d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()+days);return d.getTime()}
function words(s){var m=String(s).trim().match(/\S+/g);return m?m.length:0}

/* cards */
var _cards=null;
function allCards(){
if(_cards)return _cards;_cards=[];
WG.chapters.forEach(function(c){
c.terms.forEach(function(t,i){_cards.push({id:c.id+':t:'+i,ch:c.id,k:'t',i:i})});
if(c.edit)_cards.push({id:c.id+':e:0',ch:c.id,k:'e',i:0});
});return _cards;
}
function cardText(c){
var ch=CH[c.ch];
if(c.k==='t'){var t=ch.terms[c.i];return {a:t[1],sub:t[0],b:isEn()?t[3]:t[2],m:false}}
var e=ch.edit;return {a:L([e[0],e[1]]),sub:'',b:L([e[2],e[3]])+'  ▸ '+e[4],m:false};
}
function isDue(c){var s=S.cards[c.id];return !!s&&s.due<=Date.now()}
function isNew(c){return !S.cards[c.id]}
function deckCards(scope){
var a=allCards();
if(scope==='all')return a;
if(scope==='due')return a.filter(isDue);
if(scope==='rule')return a.filter(function(c){return c.k==='e'});
return a.filter(function(c){return String(c.ch)===String(scope)});
}
function chMastery(id){
var cs=deckCards(id);if(!cs.length)return 0;
return cs.filter(function(c){var s=S.cards[c.id];return s&&s.box>=3}).length/cs.length;
}

function applyChrome(){
var nav={home:['홈','Home'],learn:['교재','Textbook'],cards:['카드','Cards'],edit:['문장교정','Edit lab'],read:['독해','Reading'],quiz:['퀴즈','Quiz'],write:['작문랩','Writing lab'],mnem:['암기법','Mnemonics'],stats:['내 기록','My stats']};
document.querySelectorAll('#nav a').forEach(function(a){var n=nav[a.dataset.p];if(n)a.textContent=T(n[0],n[1])});
document.documentElement.lang=isEn()?'en':'ko';
document.title=T('영어 읽기·작문 메타인지 스터디 · OpenStax Writing Guide','English Reading & Writing Metacognition Study · OpenStax Writing Guide');
var lb=$('#lang');lb.textContent=isEn()?'한국어':'EN';lb.title=isEn()?'한국어로 보기':'Switch to English';
$('#foot').innerHTML=isEn()
?'<p>Adapted from <a href="'+BASE+'" target="_blank" rel="noopener">OpenStax <em>Writing Guide with Handbook</em></a> by Michelle Bachelor Robinson, Maria Jerskey, Toby Fulwiler, et al., licensed under <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>. Changes were made: original summaries, checklists, practice items, and reading passages in Korean and English. This is not an official OpenStax product and is not endorsed by OpenStax. Access the original for free at openstax.org.</p>'
:'<p><a href="'+BASE+'" target="_blank" rel="noopener">OpenStax <em>Writing Guide with Handbook</em></a>(Michelle Bachelor Robinson, Maria Jerskey, Toby Fulwiler 외, <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>)의 구조를 따라 직접 요약·재구성했습니다(변경 사항: 한국어·영어 요약, 체크리스트, 연습 문항, 독해 지문 신규 작성). OpenStax의 공식 제품이 아니며 보증을 받지 않았습니다. 원문은 openstax.org에서 무료로 볼 수 있습니다.</p>';
}

var CS=null,QS=null,RS=null,ES=null,WS=null;
function route(){
var p=(location.hash||'#/home').split('/');var page=p[1]||'home',arg=p[2];
applyChrome();
document.querySelectorAll('#nav a').forEach(function(a){a.classList.toggle('on',a.dataset.p===page)});
var f={home:home,learn:learn,cards:cards,edit:edit,read:read,quiz:quiz,write:write,mnem:mnem,stats:stats}[page]||home;
f(arg);
}
window.addEventListener('hashchange',function(){CS=null;QS=null;RS=null;ES=null;WS=null;route();window.scrollTo(0,0)});
function go(h){if(location.hash===h)route();else location.hash=h}

function pr(t,d){return '<div class="card"><b>'+t+'</b><div class="small">'+d+'</div></div>'}
function home(){
var cs=allCards(),due=cs.filter(isDue).length,nw=cs.filter(isNew).length;
var read=Object.keys(S.read).length,qn=S.qlog.length;
var last=S.last&&CH[S.last]?'<a class="btn" href="#/learn/'+S.last+'">'+T('이어서: ','Continue: ')+esc(chTitle(S.last))+'</a>':'';
app.innerHTML='<h1>'+T('읽기와 쓰기는 근육입니다: 꺼내 쓰며 키웁니다','Reading and writing are muscles: build them by using them')+'</h1>'+
'<p class="sub">'+T('OpenStax <em>Writing Guide with Handbook</em>의 20개 장과 핸드북을 <b>개념 → 예문 → 직접 쓰기 → 점검</b> 순서로 공부합니다. 핵심은 “이해한 것 같다”와 “실제로 쓸 수 있다”의 차이를 줄이는 것입니다.','Study the 20 chapters and Handbook of OpenStax <em>Writing Guide with Handbook</em> as concept, example, writing, then checking. The goal is to close the gap between feeling you understand and actually being able to write.')+'</p>'+
'<div class="grid">'+
'<div class="card stat"><div class="big">'+due+'</div>'+T('오늘 복습할 카드','Cards due today')+'</div>'+
'<div class="card stat"><div class="big">'+streak()+T('일',' d')+'</div>'+T('연속 학습','Day streak')+'</div>'+
'<div class="card stat"><div class="big">'+read+'/'+WG.chapters.length+'</div>'+T('읽은 챕터','Chapters read')+'</div>'+
'<div class="card stat"><div class="big">'+qn+'</div>'+T('푼 문항 수','Items answered')+'</div></div>'+
'<h2>'+T('오늘의 추천 루틴 (약 30분)','Suggested routine today (about 30 min)')+'</h2><div class="card"><ol style="margin:0;padding-left:20px">'+
'<li>'+T('<b>복습 카드</b> — 용어와 규칙을 먼저 떠올립니다. ','<b>Review cards</b>: recall terms and rules first. ')+'<a href="#/cards">'+T('카드 시작 ('+due+'장 대기, 새 카드 '+nw+'장)','Start cards ('+due+' due, '+nw+' new)')+'</a></li>'+
'<li>'+T('<b>독해</b> — 지문을 읽고 읽기 속도(WPM)와 이해도를 함께 잽니다. ','<b>Reading</b>: measure speed (WPM) and comprehension together. ')+'<a href="#/read">'+T('독해','Reading')+'</a></li>'+
'<li>'+T('<b>문장교정</b> — 확신도를 걸고 문법 오류를 찾습니다. ','<b>Edit lab</b>: find grammar errors with a confidence rating. ')+'<a href="#/edit">'+T('문장교정','Edit lab')+'</a></li>'+
'<li>'+T('<b>작문랩</b> — 짧게 직접 쓰고 체크리스트로 채점합니다. ','<b>Writing lab</b>: write a short piece and score it with a checklist. ')+'<a href="#/write">'+T('작문랩','Writing lab')+'</a></li>'+
'<li>'+T('<b>내 기록</b> — 확신했는데 틀린 유형을 내일 다시. ','<b>Stats</b>: redo tomorrow what you were sure about but missed. ')+'<a href="#/stats">'+T('내 기록','My stats')+'</a></li></ol>'+
'<div class="row" style="margin-top:10px">'+last+'</div></div>'+
'<h2>'+T('이 앱이 쓰는 학습 원리','Learning principles used here')+'</h2><div class="grid">'+
pr(T('🎯 인출 연습','🎯 Retrieval practice'),T('규칙은 보는 것보다 떠올리는 것이 오래 갑니다.','Recalling a rule beats rereading it.'))+
pr(T('⏱ 속도와 이해 함께','⏱ Speed and understanding'),T('WPM만 올리면 이해가 떨어집니다. 속도와 정답률을 같이 봅니다.','Raising WPM alone hurts comprehension, so both are tracked.'))+
pr(T('📆 간격 반복','📆 Spaced repetition'),T('1·3·7·14·30일 간격으로 카드가 다시 나타납니다.','Cards return after 1, 3, 7, 14, and 30 days.'))+
pr(T('🧭 확신도 보정','🧭 Confidence calibration'),T('정답과 확신도를 함께 기록해 과신을 찾아냅니다.','Rate confidence with each answer to catch overconfidence.'))+
pr(T('✍️ 쓰기 전 예측','✍️ Predict before writing'),T('내가 쓸 점수를 예측하고 실제 채점과 비교합니다.','Predict your own score, then compare with the checklist result.'))+
pr(T('🔀 섞어 풀기','🔀 Interleaving'),T('여러 오류 유형을 섞어 스스로 진단하게 합니다.','Mixed error types make you diagnose before fixing.'))+
'</div>';
}

function learn(arg){
if(arg&&CH[arg])return chapter(+arg);
var q=(S._q||'');
app.innerHTML='<h1>'+T('교재 — 챕터별 학습','Textbook: chapter by chapter')+'</h1><p class="sub">'+T('각 챕터: <b>한 줄 직관 → 장르 체크리스트 → 쓰기 과정 → 편집 포인트 → 용어 → 기억술</b>. 본문과 예시 글은 OpenStax 원문에서 이어 읽으세요.','Each chapter: <b>intuition, genre checklist, writing process, editing focus, terms, mnemonic</b>. Continue with the full text and sample readings at OpenStax.')+'</p>'+
'<input type="search" id="q" placeholder="'+T('용어 검색 (예: thesis, ethos, 쉼표)','Search terms (e.g. thesis, ethos, comma)')+'" value="'+esc(q)+'"><div id="res"></div><div id="list"></div>';
var render=function(){
var v=$('#q').value.trim().toLowerCase();S._q=v;var out='';
if(v){
var hits=[];WG.chapters.forEach(function(c){c.terms.forEach(function(t){if(t.join(' ').toLowerCase().indexOf(v)>=0)hits.push([c,t])})});
out='<div class="card"><b>'+T('검색 결과 '+hits.length+'건',hits.length+' results')+'</b>'+hits.slice(0,40).map(function(x){return '<div style="margin-top:8px"><b>'+esc(x[1][1])+'</b> <span class="small">'+esc(x[1][0])+'</span> <span class="pill b">Ch.'+x[0].id+'</span><div class="small">'+esc(isEn()?x[1][3]:x[1][2])+'</div></div>'}).join('')+'</div>';
}
$('#res').innerHTML=out;
var l='<div class="grid">';
WG.chapters.forEach(function(c){
var m=chMastery(c.id);
l+='<a class="card" style="text-decoration:none;color:inherit" href="#/learn/'+c.id+'"><div class="row"><span class="pill">Ch.'+c.id+'</span>'+(S.read[c.id]?'<span class="pill g">'+T('읽음','Read')+'</span>':'')+'</div><div style="font-weight:700;margin:6px 0 2px">'+esc(cTitle(c))+'</div><div class="small">'+esc(cOther(c))+'</div><div class="bar g" style="margin-top:8px"><i style="width:'+pct(m)+'%"></i></div><div class="small">'+T('카드 숙달 ','Card mastery ')+pct(m)+'%</div></a>';
});
$('#list').innerHTML=l+'</div>';
};
$('#q').addEventListener('input',render);render();
}
function chapter(id){
var c=CH[id];S.last=id;save();
var prev=CH[id-1],next=CH[id+1];
var h='<div class="row"><a class="btn sm" href="#/learn">'+T('← 목차','← Contents')+'</a>'+(prev?'<a class="btn sm" href="#/learn/'+(id-1)+'">'+T('이전','Prev')+'</a>':'')+(next?'<a class="btn sm" href="#/learn/'+(id+1)+'">'+T('다음','Next')+'</a>':'')+'</div>'+
'<h1>Ch.'+c.id+' '+esc(cTitle(c))+'</h1><p class="sub">'+esc(cOther(c))+' · '+esc(c.full)+'</p>'+
'<div class="callout pri"><b>'+T('먼저 직관 한 줄','Intuition first')+'</b><br>'+esc(L(c.hook))+'</div>'+
'<div class="callout warn"><b>'+T('읽기 전에 30초:','30 seconds before reading:')+'</b> '+T('이 장의 제목만 보고 이 글쓰기에서 중요한 것 3가지를 먼저 예상해 보세요. 틀려도 괜찮습니다.','From the title alone, guess three things that matter in this kind of writing. Being wrong is fine.')+'</div>'+
'<h2>'+T('장르 체크리스트','Genre checklist')+'</h2><div class="card"><ul class="pts">'+c.feat.map(function(f){return '<li>'+esc(L(f))+'</li>'}).join('')+'</ul></div>'+
'<h2>'+T('쓰기 과정','Writing process')+'</h2><div class="card"><ol class="pts">'+c.proc.map(function(f){return '<li>'+esc(L(f))+'</li>'}).join('')+'</ol></div>';
if(c.edit)h+='<h2>'+T('편집 포인트: ','Editing focus: ')+esc(L([c.edit[0],c.edit[1]]))+'</h2><div class="card">'+esc(L([c.edit[2],c.edit[3]]))+'<div style="margin-top:8px">'+ex(c.edit[4])+'</div></div>';
h+='<h2>'+T('핵심 용어','Key terms')+' ('+c.terms.length+')</h2><div class="card"><table><tr><th style="width:36%">'+T('용어','Term')+'</th><th>'+T('뜻','Meaning')+'</th></tr>'+c.terms.map(function(t){return '<tr><td><b>'+esc(t[1])+'</b><div class="small">'+esc(t[0])+'</div></td><td>'+esc(isEn()?t[3]:t[2])+'</td></tr>'}).join('')+'</table></div>';
h+='<h2>'+T('기억술','Mnemonic')+'</h2>'+c.mn.map(function(m){return '<div class="callout ok"><b>'+esc(isEn()?m[1]:m[0])+'</b><br>'+esc(isEn()?m[3]:m[2])+'</div>'}).join('');
h+='<h2>'+T('연습 쓰기 과제','Practice prompt')+'</h2><div class="card">'+esc(L(c.prompt))+'</div>';
h+='<h2>'+T('이제 꺼내 보기','Now retrieve it')+'</h2><div class="row">'+
'<button class="btn pri" data-act="goCards" data-v="'+id+'">'+T('이 챕터 카드','This chapter\'s cards')+'</button>'+
'<button class="btn pri" data-act="goQuiz" data-v="'+id+'">'+T('이 챕터 퀴즈','Quiz this chapter')+'</button>'+
'<button class="btn" data-act="goWrite" data-v="'+id+'">'+T('작문랩','Writing lab')+'</button>'+
'<button class="btn ok" data-act="markRead" data-v="'+id+'">'+(S.read[id]?T('읽음 표시 해제','Unmark as read'):T('읽음 표시','Mark as read'))+'</button>'+
'<a class="btn" target="_blank" rel="noopener" href="'+BASE+'">'+T('OpenStax 원문 ↗','OpenStax original ↗')+'</a></div>';
app.innerHTML=h;
}

function cards(arg){
if(!CS){
var scope=arg||S._scope||'due';
var a=allCards(),due=a.filter(isDue).length,nw=a.filter(isNew).length;
var opts='<option value="due">'+T('오늘 복습할 카드 (전체)','Cards due today (all)')+'</option><option value="all">'+T('전체 덱','Whole deck')+'</option><option value="rule">'+T('편집 규칙만','Editing rules only')+'</option>';
WG.chapters.forEach(function(c){opts+='<option value="'+c.id+'">'+esc(chTitle(c.id))+'</option>'});
app.innerHTML='<h1>'+T('플래시카드 — 간격 반복 + 예측','Flashcards: spaced repetition + prediction')+'</h1>'+
'<p class="sub">'+T('카드를 보고 <b>먼저 떠올린 뒤</b> “알겠다/애매/모르겠다”를 예측하세요. 답을 확인한 다음 실제 결과를 고르면 예측과 실제의 차이가 기록됩니다.','Look at a card, <b>recall first</b>, then predict how well you know it. Then check and pick the real result; the gap is recorded.')+'</p>'+
'<div class="card"><div class="row"><label>'+T('덱','Deck')+' <select id="scope">'+opts+'</select></label>'+
'<label>'+T('방향','Direction')+' <select id="dir"><option value="t2d">'+T('영어 용어 → 뜻','English term → meaning')+'</option><option value="d2t">'+T('뜻 → 영어 용어','Meaning → English term')+'</option></select></label>'+
'<label class="row"><input type="checkbox" id="cram"> '+T('예정 아닌 카드도 포함(벼락치기)','Include cards not due (cramming)')+'</label></div>'+
'<p class="small">'+T('전체 대기 '+due+'장 · 아직 안 본 카드 '+nw+'장 (한 세션에 새 카드 최대 10장)',due+' due · '+nw+' unseen (max 10 new per session)')+'</p>'+
'<button class="btn pri" data-act="startCards">'+T('시작','Start')+'</button></div>';
$('#scope').value=scope;$('#dir').value=S.dir||'t2d';return;
}
if(CS.i>=CS.q.length)return cardsDone();
var c=CS.q[CS.i],tx=cardText(c),t2d=(S.dir||'t2d')==='t2d';
var fr=t2d?{s:tx.a,sub:tx.sub}:{s:tx.b,sub:''},bk=t2d?tx.b:tx.a;
var h='<div class="row"><span class="pill">'+(CS.i+1)+' / '+CS.q.length+'</span><span class="pill b">'+esc(chTitle(c.ch))+'</span><button class="btn sm" data-act="endCards">'+T('그만하기','Stop')+'</button></div>'+
'<div class="bar" style="margin:8px 0"><i style="width:'+pct(CS.i/CS.q.length)+'%"></i></div>'+
'<div class="card flash"><div>'+esc(fr.s)+(fr.sub?'<div class="small" style="font-weight:400">'+esc(fr.sub)+'</div>':'')+'</div>'+(CS.step==='grade'?'<div class="back">'+esc(bk)+'</div>':'')+'</div>';
if(CS.step==='pred'){
h+='<p class="sub" style="text-align:center">'+T('답을 소리 내어 말하거나 머릿속으로 완성한 뒤, <b>얼마나 알 것 같은지</b> 고르세요.','Say or form the answer first, then pick <b>how well you think you know it</b>.')+'</p><div class="row" style="justify-content:center">'+
'<button class="btn" data-act="pred" data-v="3" data-key="1">😀 '+jolL()[3].l+' <span class="kbd">[1]</span></button>'+
'<button class="btn" data-act="pred" data-v="2" data-key="2">🤔 '+jolL()[2].l+' <span class="kbd">[2]</span></button>'+
'<button class="btn" data-act="pred" data-v="1" data-key="3">😵 '+jolL()[1].l+' <span class="kbd">[3]</span></button></div>';
}else{
h+='<p class="sub" style="text-align:center">'+T('예측: ','Prediction: ')+'<b>'+jolL()[CS.pred].l+'</b>. '+T('실제로는 어땠나요? (정직하게!)','How did it really go? (Be honest!)')+'</p><div class="row" style="justify-content:center">'+
'<button class="btn ok" data-act="grade" data-v="right" data-key="1">✅ '+T('맞았다','Got it')+' <span class="kbd">[1]</span></button>'+
'<button class="btn" data-act="grade" data-v="hard" data-key="2">😐 '+T('겨우/부분','Barely / partly')+' <span class="kbd">[2]</span></button>'+
'<button class="btn bad" data-act="grade" data-v="wrong" data-key="3">❌ '+T('틀렸다','Missed')+' <span class="kbd">[3]</span></button></div>';
}
app.innerHTML=h;
}
function cardsDone(){
var r=CS.res,n=r.length,ok=r.filter(function(x){return x.g==='right'}).length;
var over=r.filter(function(x){return x.pred===3&&x.g==='wrong'}).length;
var under=r.filter(function(x){return x.pred===1&&x.g==='right'}).length;
app.innerHTML='<h1>'+T('세션 완료 🎉','Session complete 🎉')+'</h1><div class="grid"><div class="card stat"><div class="big">'+n+'</div>'+T('본 카드','Cards seen')+'</div><div class="card stat"><div class="big">'+(n?pct(ok/n):0)+'%</div>'+T('한 번에 맞춤','Right first time')+'</div><div class="card stat"><div class="big">'+over+'</div>'+T('착각(알겠다→틀림)','Illusions (knew it, missed)')+'</div><div class="card stat"><div class="big">'+under+'</div>'+T('겸손(모르겠다→맞음)','Underrated (no idea, got it)')+'</div></div>'+
'<div class="callout '+(over>0?'warn':'ok')+'">'+(over>0?T('<b>착각 '+over+'건:</b> “알겠다”고 느꼈지만 틀린 카드는 내일 다시 나옵니다.','<b>'+over+' illusion(s):</b> cards you felt sure about but missed return tomorrow.'):T('<b>예측이 잘 맞았습니다.</b>','<b>Your predictions were accurate.</b>'))+'</div>'+
'<div class="row"><a class="btn pri" href="#/cards" data-act="again">'+T('다시 설정','Set up again')+'</a><a class="btn" href="#/stats">'+T('내 기록','My stats')+'</a></div>';
CS=null;
}

function calibRows(log,levels){
return [1,2,3].map(function(k){
var xs=log.filter(function(e){return e.c===k});
var ok=xs.filter(function(e){return e.ok}).length;
return {label:levels[k].l,exp:levels[k].p,act:xs.length?ok/xs.length:null,n:xs.length};
});
}
function calibHtml(rows){
return '<div class="cal">'+rows.map(function(r){
return '<div>'+esc(r.label)+'</div><div class="b2"><i style="width:'+pct(r.exp)+'%"></i><u style="width:'+(r.act==null?0:pct(r.act))+'%"></u></div><div class="small">'+(r.act==null?'—':pct(r.act)+'%')+' <span class="kbd">n='+r.n+'</span></div>';
}).join('')+'</div><div class="small"><span class="key" style="background:var(--mute)"></span>'+T('내가 말한 확신 수준','Confidence you stated')+' &nbsp; <span class="key" style="background:var(--pri)"></span>'+T('실제 정답률 (아래 막대가 위 막대보다 짧으면 과신)','Actual accuracy (lower bar shorter than upper = overconfident)')+'</div>';
}
function feedback(ok,cf){
if(ok&&cf===3)return ['ok',T('확신 + 정답. 잘 알고 있습니다.','Sure and correct. You know this well.')];
if(ok&&cf===1)return ['warn',T('찍었는데 맞았습니다. 근거를 다시 확인하세요.','A lucky guess? Re-check your reasoning.')];
if(ok)return ['ok',T('정답입니다. 확신이 조금 부족했으니 이유를 말로 설명해 보세요.','Correct. Confidence was low, so explain why aloud.')];
if(cf===3)return ['bad',T('확신했는데 틀렸습니다 — 가장 위험한 “착각”입니다. 약점으로 우선 저장했습니다.','Sure but wrong: the most dangerous illusion. Saved as a priority weak spot.')];
if(cf===2)return ['warn',T('반반이었는데 틀렸습니다. 어디서 헷갈렸는지 짚어 보세요.','Unsure and missed it. Pin down what confused you.')];
return ['',T('모르는 부분을 정확히 알았습니다. 이것도 메타인지입니다.','You correctly knew you did not know. That is metacognition too.')];
}
function resultsHtml(r,title,listFn,again){
var CF=conf(),n=r.length,ok=r.filter(function(x){return x.ok}).length,bad=r.filter(function(x){return !x.ok&&x.c===3});
var avgc=r.reduce(function(s,x){return s+CF[x.c].p},0)/n,gap=avgc-ok/n;
var h='<h1>'+title+'</h1><div class="grid"><div class="card stat"><div class="big">'+ok+' / '+n+'</div>'+T('정답','Correct')+'</div><div class="card stat"><div class="big">'+(gap>0?'+':'')+pct(gap)+T('%p','pp')+'</div>'+T('보정 오차','Calibration gap')+'<div class="small">'+T('+면 과신, −면 과소평가','+ overconfident, − underconfident')+'</div></div><div class="card stat"><div class="big">'+bad.length+'</div>'+T('확신 오답(착각)','Sure but wrong')+'</div></div>'+
'<h2>'+T('확신도별 실제 정답률','Actual accuracy by confidence')+'</h2><div class="card">'+calibHtml(calibRows(r,CF))+'</div>';
if(bad.length)h+='<h2>'+T('착각 노트 (확신했는데 틀림)','Illusion notes (sure but wrong)')+'</h2>'+bad.map(listFn).join('');
else h+='<div class="callout ok">'+T('확신 오답이 없습니다.','No sure-but-wrong answers.')+'</div>';
return {h:h,again:again};
}
function finishHtml(o,extra){return o.h+(extra||'')+'<div class="row" style="margin-top:12px"><a class="btn pri" href="'+o.again+'" data-act="again">'+T('다시','Again')+'</a><a class="btn" href="#/stats">'+T('내 기록','My stats')+'</a></div>'}

/* shared MC renderer */
function mcCard(head,qtext,sentence,options,sel,right,done,cf,why,nextLabel,nextAct,confAct){
var CF=conf(),h=head+'<div class="card"><b>'+esc(qtext)+'</b>'+(sentence?'<div class="prob">'+esc(sentence)+'</div>':'')+'<div class="opts">';
options.forEach(function(o,i){
var cls='opt';
if(done){if(i===right)cls+=' right';else if(i===sel)cls+=' wrong'}else if(i===sel)cls+=' sel';
h+='<button class="'+cls+'" data-act="pick" data-v="'+i+'"'+(done?' disabled':'')+'>'+esc(o)+'</button>';
});
h+='</div>';
if(!done){
h+='<p class="small">'+T('① 답을 고르고 ② 확신도를 눌러 제출','① Choose an answer, ② press a confidence level to submit')+'</p><div class="row">'+
[1,2,3].map(function(k){return '<button class="btn" data-act="'+confAct+'" data-v="'+k+'" '+(sel==null?'disabled':'')+'>'+['🎲','🤷','🎯'][k-1]+' '+CF[k].l+'</button>'}).join('')+'</div>';
}else{
var ok=sel===right,msg=feedback(ok,cf);
h+='<div class="callout '+msg[0]+'"><b>'+(ok?T('정답','Correct'):T('오답','Incorrect'))+'</b> · '+msg[1]+'</div><div class="callout"><b>'+T('해설','Why')+'</b> '+esc(why)+'</div><button class="btn pri" data-act="'+nextAct+'">'+nextLabel+'</button>';
}
return h+'</div>';
}
function logAns(id,k,ch,ok,c,wkey){
S.qlog.push({id:id,k:k,ch:ch,ok:ok,c:c,t:Date.now()});if(S.qlog.length>3000)S.qlog.shift();
var tab=k==='q'?S.wrong:S.gw,key=k==='q'?id:wkey;
if(!ok)tab[key]=(tab[key]||0)+(c===3?2:1);
else if(tab[key]&&c>=2)tab[key]=Math.max(0,tab[key]-1);
}

/* concept quiz */
function allQ(scope){
var out=[];
WG.chapters.forEach(function(c){
if(scope!=='all'&&scope!=='weak'&&String(c.id)!==String(scope))return;
c.quiz.forEach(function(q,i){out.push({id:'q:'+c.id+':'+i,ch:c.id,qi:i})});
});return out;
}
function getQ(ch,qi){var k=CH[ch].quiz[qi];return {q:L(k.q),o:k.o.map(L),a:k.a,w:L(k.w)}}
function quiz(arg){
if(!QS){
var opts='<option value="all">'+T('전체 섞어 풀기 (인터리빙)','All chapters mixed (interleaving)')+'</option><option value="weak">'+T('약점 우선 (오답·착각 문항)','Weak spots first')+'</option>';
WG.chapters.forEach(function(c){opts+='<option value="'+c.id+'">'+esc(chTitle(c.id))+'</option>'});
var wn=Object.keys(S.wrong).filter(function(k){return S.wrong[k]>0}).length;
app.innerHTML='<h1>'+T('개념 퀴즈 (객관식)','Concept quiz (multiple choice)')+'</h1><p class="sub">'+T('개념과 함정 위주입니다. 답을 고른 뒤 <b>얼마나 확신하는지</b>를 함께 표시합니다.','Concepts and traps. Pick an answer and rate your confidence.')+'</p>'+
'<div class="card"><div class="row"><label>'+T('범위','Scope')+' <select id="scope">'+opts+'</select></label><label>'+T('문항 수','Items')+' <select id="cnt"><option>5</option><option selected>10</option><option>20</option></select></label></div>'+
'<p class="small">'+T('착각 노트에 쌓인 문항: '+wn+'개','Items in your illusion notes: '+wn)+'</p><button class="btn pri" data-act="startQuiz">'+T('시작','Start')+'</button></div>';
$('#scope').value=arg||'all';return;
}
if(QS.i>=QS.q.length)return quizDone();
var it=QS.q[QS.i],q=getQ(it.ch,it.qi);
var head='<div class="row"><span class="pill">'+(QS.i+1)+' / '+QS.q.length+'</span><span class="pill b">'+esc(chTitle(it.ch))+'</span></div><div class="bar" style="margin:8px 0"><i style="width:'+pct(QS.i/QS.q.length)+'%"></i></div>';
app.innerHTML=mcCard(head,q.q,'',it.idx.map(function(oi){return q.o[oi]}),QS.sel,it.right,QS.done,QS.conf,q.w,QS.i+1>=QS.q.length?T('결과 보기','See results'):T('다음','Next'),'nextQ','conf');
}
function quizDone(){
var o=resultsHtml(QS.res,T('퀴즈 결과','Quiz results'),function(x){var q=getQ(x.ch,x.qi);return '<div class="callout bad"><b>'+esc(q.q)+'</b><br>'+T('정답: ','Answer: ')+esc(q.o[q.a])+'<br><span class="small">'+esc(q.w)+'</span></div>'},'#/quiz');
app.innerHTML=finishHtml(o);QS=null;
}

/* edit lab */
function edit(arg){
if(!ES){
var opts='<option value="all">'+T('전체 섞어 풀기 (인터리빙)','All types mixed (interleaving)')+'</option><option value="weak">'+T('약점 우선 (틀렸던 유형)','Weak spots first')+'</option>';
Object.keys(TAGS).forEach(function(t){opts+='<option value="'+t+'">'+esc(tagName(t))+'</option>'});
var wn=Object.keys(S.gw).filter(function(k){return S.gw[k]>0&&TAGS[k]}).length;
app.innerHTML='<h1>'+T('문장교정 랩','Edit lab')+'</h1><p class="sub">'+T('문장을 읽고 <b>오류를 진단</b>한 뒤 확신도를 표시합니다. 규칙 이름이 아니라 “이 문장이 왜 틀렸나”를 말할 수 있어야 진짜 아는 것입니다.','Read the sentence and <b>diagnose the error</b>, then rate your confidence. Knowing why a sentence fails matters more than naming the rule.')+'</p>'+
'<div class="card"><div class="row"><label>'+T('유형','Type')+' <select id="scope">'+opts+'</select></label><label>'+T('문항 수','Items')+' <select id="cnt"><option>5</option><option selected>10</option><option>20</option></select></label></div>'+
'<p class="small">'+T('약점으로 표시된 유형: '+wn+'개 · 문제은행 '+EI.length+'문항','Weak types: '+wn+' · bank of '+EI.length+' items')+'</p><button class="btn pri" data-act="startEdit">'+T('시작','Start')+'</button></div>';
$('#scope').value=arg||'all';return;
}
if(ES.i>=ES.q.length)return editDone();
var it=ES.q[ES.i],x=EI[it.id];
var head='<div class="row"><span class="pill">'+(ES.i+1)+' / '+ES.q.length+'</span><span class="pill b">'+esc(tagName(x.t))+'</span></div><div class="bar" style="margin:8px 0"><i style="width:'+pct(ES.i/ES.q.length)+'%"></i></div>';
app.innerHTML=mcCard(head,L(x.q),x.s,it.idx.map(function(oi){return x.o[oi]}),ES.sel,it.right,ES.done,ES.conf,L(x.w),ES.i+1>=ES.q.length?T('결과 보기','See results'):T('다음','Next'),'nextE','econf');
}
function editDone(){
var o=resultsHtml(ES.res,T('문장교정 결과','Edit lab results'),function(x){var e=EI[x.id];return '<div class="callout bad"><span class="pill">'+esc(tagName(e.t))+'</span> <b>'+esc(e.s||e.o[e.a])+'</b><br>'+T('정답: ','Answer: ')+esc(e.o[e.a])+'<br><span class="small">'+esc(L(e.w))+'</span></div>'},'#/edit');
app.innerHTML=finishHtml(o);ES=null;
}

/* reading lab */
function read(arg){
if(!RS){
var rl=S.rlog,avg=rl.length?Math.round(rl.reduce(function(s,e){return s+e.wpm},0)/rl.length):0;
var list=WG.read.map(function(p){var done=rl.filter(function(e){return e.p===p.id}).length;return '<div class="card"><div class="row" style="justify-content:space-between"><div><b>'+esc(L(p.t))+'</b><div class="small">'+words(p.text)+T('단어',' words')+(done?' · '+T('완료 '+done+'회',done+' done'):'')+'</div></div><button class="btn pri sm" data-act="startRead" data-v="'+p.id+'">'+T('시작','Start')+'</button></div></div>'}).join('');
app.innerHTML='<h1>'+T('독해 랩 — 속도와 이해를 함께','Reading lab: speed and comprehension together')+'</h1><p class="sub">'+T('먼저 <b>몇 문제를 맞힐지 예측</b>하고 지문을 읽습니다. 다 읽으면 시간이 기록되고, 지문을 가린 채 문제를 풉니다. 속도(WPM)가 올라도 정답률이 떨어지면 안 됩니다.','First <b>predict your score</b>, then read. Reading time is recorded, and you answer without the passage. A higher WPM only counts if accuracy holds.')+'</p>'+
'<div class="card small">'+T('지금까지 평균 읽기 속도: ','Average reading speed so far: ')+(avg?avg+' WPM':'—')+'</div>'+list;
return;
}
var p=RS.p;
if(RS.step==='pred'){
app.innerHTML='<div class="card"><h3>'+esc(L(p.t))+'</h3><p class="small">'+T('지문 '+words(p.text)+'단어, 문제 '+p.q.length+'개. 이 지문을 읽고 몇 문제를 맞힐 것 같나요?','Passage of '+words(p.text)+' words with '+p.q.length+' questions. How many do you expect to get right?')+'</p><input type="range" id="pr" min="0" max="'+p.q.length+'" step="1" value="'+Math.ceil(p.q.length*.6)+'"><div class="row"><b id="prv">'+Math.ceil(p.q.length*.6)+' / '+p.q.length+'</b></div>'+
'<details style="margin:8px 0"><summary class="small">'+T('어려운 단어 미리 보기 (선택)','Preview hard words (optional)')+'</summary><ul class="pts">'+p.gl.map(function(g){return '<li><b>'+esc(g[0])+'</b> — '+esc(g[1])+'</li>'}).join('')+'</ul></details>'+
'<button class="btn pri" data-act="readGo">'+T('읽기 시작 (타이머 시작)','Start reading (timer starts)')+'</button></div>';
$('#pr').addEventListener('input',function(){$('#prv').textContent=this.value+' / '+p.q.length});
return;
}
if(RS.step==='text'){
app.innerHTML='<div class="card"><h3>'+esc(L(p.t))+'</h3><p class="passage">'+esc(p.text)+'</p><button class="btn pri" data-act="readDone">'+T('다 읽었다 → 문제 풀기','Finished reading: go to questions')+'</button></div>';
return;
}
if(RS.qi>=p.q.length)return readDone2();
var q=p.q[RS.qi],it=RS.q[RS.qi];
var head='<div class="row"><span class="pill">'+(RS.qi+1)+' / '+p.q.length+'</span><span class="pill b">'+esc(L(p.t))+'</span><span class="pill">'+RS.wpm+' WPM</span></div><div class="bar" style="margin:8px 0"><i style="width:'+pct(RS.qi/p.q.length)+'%"></i></div>';
app.innerHTML=mcCard(head,L(q.q),'',it.idx.map(function(oi){return L(q.o[oi])}),RS.sel,it.right,RS.done,RS.conf,L(q.w),RS.qi+1>=p.q.length?T('결과 보기','See results'):T('다음','Next'),'nextR','rconf');
}
function readDone2(){
var p=RS.p,r=RS.res,ok=r.filter(function(x){return x.ok}).length;
S.rlog.push({p:p.id,wpm:RS.wpm,score:ok,total:p.q.length,pred:RS.pred,t:Date.now()});if(S.rlog.length>300)S.rlog.shift();touch();
var o=resultsHtml(r,T('독해 결과','Reading results'),function(x){var q=p.q[x.qi];return '<div class="callout bad"><b>'+esc(L(q.q))+'</b><br>'+T('정답: ','Answer: ')+esc(L(q.o[q.a]))+'<br><span class="small">'+esc(L(q.w))+'</span></div>'},'#/read');
var gap=RS.pred-ok;
var extra='<div class="callout '+(gap>0?'warn':'ok')+'"><b>'+T('예측 ','Prediction ')+RS.pred+' → '+T('실제 ','actual ')+ok+'</b> · '+RS.wpm+' WPM · '+(gap>0?T('예상보다 낮았습니다. 놓친 문장을 다시 읽어 보세요.','Lower than expected. Reread the sentences you missed.'):T('예상 이상이거나 같았습니다.','At or above your expectation.'))+'</div>';
app.innerHTML=finishHtml(o,extra);RS=null;
}

/* writing lab */
function write(arg){
if(!WS){
var opts='';WG.chapters.forEach(function(c){opts+='<option value="'+c.id+'">'+esc(chTitle(c.id))+'</option>'});
app.innerHTML='<h1>'+T('작문랩','Writing lab')+'</h1><p class="sub">'+T('<b>개념 백지복습</b>은 장르 체크리스트를 책 없이 떠올리는 연습, <b>작문</b>은 짧은 글을 직접 써서 체크리스트로 자기 채점하는 연습입니다. 두 경우 모두 <b>예측 점수 → 실제 점수</b> 차이를 기록합니다.','<b>Concept recall</b> means listing the genre checklist without the book. <b>Writing</b> means drafting a short piece and scoring it against the checklist. Both log the gap between predicted and actual score.')+'</p>'+
'<div class="card"><label>'+T('챕터','Chapter')+' <select id="wc">'+opts+'</select></label> <label>'+T('모드','Mode')+' <select id="wm"><option value="write">'+T('작문 (직접 쓰기)','Writing (draft it)')+'</option><option value="recall">'+T('개념 백지복습','Concept recall')+'</option></select></label><div style="margin-top:10px"><button class="btn pri" data-act="startWrite">'+T('시작','Start')+'</button></div></div>'+
'<div class="callout">💡 '+T('<b>팁:</b> 쓰기 전에 체크리스트를 보지 마세요. 기억에서 먼저 꺼낸 뒤 채점해야 진짜 실력이 보입니다.','<b>Tip:</b> do not look at the checklist before writing. Retrieve first, then score, to see your real level.')+'</div>';
$('#wc').value=arg||S.last||1;return;
}
var c=CH[WS.ch];
var h='<div class="row"><span class="pill">Ch.'+c.id+'</span><b>'+esc(cTitle(c))+'</b> <span class="pill b">'+(WS.mode==='write'?T('작문','Writing'):T('개념 복습','Recall'))+'</span></div>';
if(WS.step===1){
h+='<div class="card"><h3>'+T('① 예측: 체크리스트 중 몇 %를 충족할 수 있을까요?','① Predict: what % of the checklist can you meet?')+'</h3><input type="range" id="pr" min="0" max="100" step="5" value="50"><div class="row"><b id="prv">50%</b></div>'+(WS.mode==='write'?'<p class="small">'+T('과제: ','Prompt: ')+esc(L(c.prompt))+'</p>':'')+'<button class="btn pri" data-act="w2" style="margin-top:8px">'+T('예측 확정','Lock in')+'</button></div>';
}else if(WS.step===2){
h+='<div class="card"><h3>'+(WS.mode==='write'?T('② 직접 쓰기','② Write it'):T('② 백지에 쓰기','② Write what you remember'))+'</h3><p class="small">'+(WS.mode==='write'?esc(L(c.prompt)):T('이 장르의 특징을 모두 적어 보세요.','List every feature of this genre.'))+' ('+T('예측 ','predicted ')+WS.pred+'%)</p><textarea id="ta" placeholder="'+T('여기에 씁니다. 저장되지 않습니다.','Write here. Nothing is saved.')+'">'+esc(WS.text||'')+'</textarea><div class="small" id="wc2">'+words(WS.text||'')+T(' 단어',' words')+'</div><button class="btn pri" data-act="w3" style="margin-top:8px">'+T('다 썼다 → 채점','Done: score it')+'</button></div>';
}else{
h+='<div class="card"><h3>'+T('③ 채점: 충족한 항목을 체크하세요','③ Score: tick what you met')+'</h3>'+c.feat.map(function(p){return '<label class="cb"><input type="checkbox" class="ck"><span>'+esc(L(p))+'</span></label>'}).join('')+'<button class="btn pri" data-act="w4" style="margin-top:8px">'+T('결과 보기','See result')+'</button></div>';
}
app.innerHTML=h;
if(WS.step===1)$('#pr').addEventListener('input',function(){$('#prv').textContent=this.value+'%'});
if(WS.step===2){var ta=$('#ta');ta.addEventListener('input',function(){WS.text=ta.value;$('#wc2').textContent=words(ta.value)+T(' 단어',' words')})}
}

function mnem(){
var h='<h1>'+T('암기법 모음','Mnemonics')+'</h1><p class="sub">'+T('작문의 암기는 “공식”이 아니라 <b>순서 틀</b>입니다. 한 줄 틀을 외워 두면 어떤 주제에도 적용됩니다.','In writing, you memorize order frames, not formulas. A one-line frame fits any topic.')+'</p>';
WG.chapters.forEach(function(c){c.mn.forEach(function(m){h+='<div class="callout"><span class="pill">Ch.'+c.id+'</span> <b>'+esc(isEn()?m[1]:m[0])+'</b><br>'+esc(isEn()?m[3]:m[2])+'</div>'})});
h+='<h2>'+T('나만의 틀 만들기 4단계','Make your own frame in 4 steps')+'</h2><div class="card"><ol>'+
'<li>'+T('<b>요소 세기</b>: 꼭 들어갈 요소가 몇 개인지 센다.','<b>Count</b> the required parts.')+'</li>'+
'<li>'+T('<b>머리글자</b>: 첫 글자로 단어를 만든다(예: CEV).','<b>Initials</b>: build a word from first letters (for example CEV).')+'</li>'+
'<li>'+T('<b>예문 하나</b>: 틀에 맞춘 문장 하나를 실제로 쓴다.','<b>One example</b>: write a real sentence that fits the frame.')+'</li>'+
'<li>'+T('<b>인출</b>: 내일 백지에 틀을 써 보고 틀린 부분만 고친다.','<b>Retrieve</b>: write the frame from memory tomorrow and fix only the misses.')+'</li></ol></div>';
app.innerHTML=h;
}

function stats(){
var all=S.qlog.map(function(e){return {c:e.c,ok:e.ok}});
var jolLog=S.jol.map(function(e){return {c:e.p,ok:e.ok>=1}});
var h='<h1>'+T('내 기록','My stats')+'</h1><p class="sub">'+T('모든 기록은 이 브라우저(localStorage)에만 저장됩니다. 기기를 바꿀 땐 아래에서 내보내기/가져오기를 하세요.','All records stay in this browser (localStorage). Use export/import below to move devices.')+'</p>';
h+='<h2>🧭 '+T('카드 예측 보정 (JOL)','Card prediction calibration (JOL)')+'</h2><div class="card">'+(jolLog.length?calibHtml(calibRows(jolLog,jolL())):'<span class="small">'+T('카드를 학습하면 표시됩니다.','Appears after you study cards.')+'</span>')+'</div>';
h+='<h2>🧭 '+T('문항 확신도 보정 (퀴즈·문장교정·독해)','Confidence calibration (quiz, edit lab, reading)')+'</h2><div class="card">'+(all.length?calibHtml(calibRows(all,conf())):'<span class="small">'+T('문제를 풀면 표시됩니다.','Appears after you answer items.')+'</span>')+'</div>';
if(S.rlog.length){
var last=S.rlog.slice(-8);
h+='<h2>⏱ '+T('독해 기록','Reading log')+'</h2><div class="card"><table><tr><th>'+T('지문','Passage')+'</th><th>WPM</th><th>'+T('예측','Pred.')+'</th><th>'+T('실제','Actual')+'</th></tr>'+last.slice().reverse().map(function(e){var p=WG.read.filter(function(x){return x.id===e.p})[0];return '<tr><td>'+esc(p?L(p.t):e.p)+'</td><td>'+e.wpm+'</td><td>'+e.pred+'/'+e.total+'</td><td>'+e.score+'/'+e.total+'</td></tr>'}).join('')+'</table></div>';
}
if(S.recall.length){
var lr=S.recall.slice(-10),gap=lr.reduce(function(s,e){return s+(e.pred-e.score)},0)/lr.length;
h+='<h2>🧭 '+T('작문랩: 예측 vs 실제','Writing lab: predicted vs actual')+'</h2><div class="card">'+T('최근 '+lr.length+'회 평균 예측-실제 차이 ','Average predicted minus actual, last '+lr.length+': ')+'<b>'+(gap>0?'+':'')+Math.round(gap)+T('%p','pp')+'</b> '+(gap>10?T('(과신 경향)','(overconfident)'):gap<-10?T('(과소평가 경향)','(underconfident)'):T('(비교적 정확)','(fairly accurate)'))+'</div>';
}
h+='<h2>'+T('챕터별 현황','Progress by chapter')+'</h2><div class="card"><table><tr><th>'+T('챕터','Chapter')+'</th><th>'+T('카드 숙달','Card mastery')+'</th><th>'+T('퀴즈 정답률','Quiz accuracy')+'</th><th>'+T('착각','Illusions')+'</th></tr>';
WG.chapters.forEach(function(c){
var qs=S.qlog.filter(function(e){return e.k==='q'&&e.ch===c.id}),ok=qs.filter(function(e){return e.ok}).length,bad=qs.filter(function(e){return !e.ok&&e.c===3}).length;
h+='<tr><td><a href="#/learn/'+c.id+'">'+esc(chTitle(c.id))+'</a></td><td>'+pct(chMastery(c.id))+'%</td><td>'+(qs.length?pct(ok/qs.length)+'% ('+qs.length+')':'—')+'</td><td>'+(bad?'<span class="pill r">'+bad+'</span>':'')+'</td></tr>';
});
h+='</table></div>';
var tk=Object.keys(S.gw).filter(function(k){return S.gw[k]>0&&TAGS[k]}).sort(function(a,b){return S.gw[b]-S.gw[a]});
h+='<h2>'+T('약점 문장교정 유형','Weak edit-lab types')+'</h2>';
if(!tk.length)h+='<div class="card small">'+T('아직 없습니다.','None yet.')+'</div>';
else h+='<div class="card">'+tk.map(function(k){return '<div class="row" style="justify-content:space-between;padding:4px 0"><span>'+esc(tagName(k))+' <span class="pill r">'+S.gw[k]+'</span></span><button class="btn sm" data-act="goEdit" data-v="'+k+'">'+T('연습','Practice')+'</button></div>'}).join('')+'</div>';
var wk=Object.keys(S.wrong).filter(function(k){return S.wrong[k]>0});
h+='<h2>'+T('착각 노트 (퀴즈 오답)','Illusion notes (quiz misses)')+'</h2>';
if(!wk.length)h+='<div class="card small">'+T('아직 없습니다.','None yet.')+'</div>';
else wk.slice(0,30).forEach(function(k){var p=k.split(':'),ch=+p[1],qi=+p[2];if(!CH[ch]||!CH[ch].quiz[qi])return;var q=getQ(ch,qi);h+='<div class="callout bad"><span class="pill">Ch.'+ch+'</span> <b>'+esc(q.q)+'</b><br>'+T('정답: ','Answer: ')+esc(q.o[q.a])+'<br><span class="small">'+esc(q.w)+'</span></div>'});
h+='<h2>'+T('데이터','Data')+'</h2><div class="row"><button class="btn" data-act="export">'+T('내보내기(JSON)','Export (JSON)')+'</button><label class="btn">'+T('가져오기','Import')+'<input type="file" id="imp" accept="application/json" hidden></label><button class="btn bad" data-act="reset">'+T('모두 초기화','Reset everything')+'</button></div>';
app.innerHTML=h;
$('#imp').addEventListener('change',function(e){var f=e.target.files[0];if(!f)return;var r=new FileReader();r.onload=function(){try{var o=JSON.parse(r.result);if(!o||typeof o!=='object'||!o.cards)throw 0;var keep=S.lang;S=Object.assign(def(),o);S.lang=keep;save();alert(T('가져왔습니다.','Imported.'));stats()}catch(x){alert(T('올바른 기록 파일이 아닙니다.','Not a valid records file.'))}};r.readAsText(f)});
}

var A={
goCards:function(t){CS=null;S._scope=t.dataset.v;go('#/cards/'+t.dataset.v)},
goQuiz:function(t){QS=null;go('#/quiz/'+t.dataset.v)},
goWrite:function(t){WS=null;go('#/write/'+t.dataset.v)},
goEdit:function(t){ES=null;go('#/edit/'+t.dataset.v)},
markRead:function(t){var id=t.dataset.v;if(S.read[id])delete S.read[id];else S.read[id]=1;touch();chapter(+id)},
again:function(){CS=null;QS=null;RS=null;ES=null;WS=null;route()},
startCards:function(){
var scope=$('#scope').value,cram=$('#cram').checked;S._scope=scope;S.dir=$('#dir').value;
var pool=deckCards(scope==='due'?'all':scope);
var due=pool.filter(isDue).sort(function(a,b){return S.cards[a.id].due-S.cards[b.id].due});
var nw=pool.filter(isNew).slice(0,10);
var q=scope==='due'?due.slice(0,30):due.concat(nw).slice(0,30);
if(cram){var rest=pool.filter(function(c){return !isDue(c)&&!isNew(c)});q=shuffle(q.concat(shuffle(rest).slice(0,Math.max(0,20-q.length))))}
if(!q.length){alert(T('지금 학습할 카드가 없습니다. “벼락치기”를 켜거나 다른 덱을 고르세요.','No cards to study right now. Turn on cramming or choose another deck.'));return}
CS={q:q,i:0,step:'pred',pred:0,res:[],re:{}};save();cards();
},
endCards:function(){CS.i=CS.q.length;cards()},
pred:function(t){CS.pred=+t.dataset.v;CS.step='grade';cards()},
grade:function(t){
var g=t.dataset.v,c=CS.q[CS.i],s=S.cards[c.id]||{box:0,due:0,n:0,lapses:0};
s.n++;
if(g==='right'){s.box=Math.min(5,s.box+1);s.due=dueTs(INTERVALS[s.box]||1)}
else if(g==='hard'){s.box=Math.max(1,s.box);s.due=dueTs(1)}
else{s.box=0;s.lapses++;s.due=dueTs(0);if(!CS.re[c.id]){CS.re[c.id]=1;CS.q.push(c)}}
S.cards[c.id]=s;
S.jol.push({p:CS.pred,ok:g==='right'?1:g==='hard'?.5:0,t:Date.now()});if(S.jol.length>2000)S.jol.shift();
CS.res.push({pred:CS.pred,g:g});CS.i++;CS.step='pred';touch();cards();
},
pick:function(t){var s=QS||ES||RS;if(!s||s.done)return;s.sel=+t.dataset.v;route()},
startQuiz:function(){
var scope=$('#scope').value,cnt=+$('#cnt').value,pool=allQ(scope==='weak'?'all':scope);
if(scope==='weak'){
var seen={};S.qlog.forEach(function(e){seen[e.id]=1});
var wk=pool.filter(function(q){return S.wrong[q.id]>0}),un=pool.filter(function(q){return !seen[q.id]&&!(S.wrong[q.id]>0)}),rest=pool.filter(function(q){return seen[q.id]&&!(S.wrong[q.id]>0)});
pool=shuffle(wk).concat(shuffle(un)).concat(shuffle(rest));
}else pool=shuffle(pool);
pool=pool.slice(0,cnt).map(function(q){var idx=shuffle([0,1,2,3]);return {id:q.id,ch:q.ch,qi:q.qi,idx:idx,right:idx.indexOf(CH[q.ch].quiz[q.qi].a)}});
QS={q:pool,i:0,sel:null,done:false,conf:0,res:[]};quiz();
},
conf:function(t){
var q=QS.q[QS.i],ok=QS.sel===q.right,c=+t.dataset.v;QS.conf=c;QS.done=true;
QS.res.push({ok:ok,c:c,ch:q.ch,qi:q.qi});logAns(q.id,'q',q.ch,ok,c,null);touch();quiz();
},
nextQ:function(){QS.i++;QS.sel=null;QS.done=false;QS.conf=0;quiz()},
startEdit:function(){
var scope=$('#scope').value,cnt=+$('#cnt').value,pool;
if(scope==='all')pool=EI.map(function(x){return x.id});
else if(scope==='weak'){
var ids=EI.map(function(x){return x.id});
var wkids=shuffle(ids.filter(function(i){return S.gw[EI[i].t]>0})).sort(function(a,b){return S.gw[EI[b].t]-S.gw[EI[a].t]});
pool=wkids.concat(shuffle(ids.filter(function(i){return !(S.gw[EI[i].t]>0)})));
}else pool=EI.filter(function(x){return x.t===scope}).map(function(x){return x.id});
pool=(scope==='weak'?pool:shuffle(pool)).slice(0,cnt);
ES={q:pool.map(function(id){var x=EI[id],idx=x.cls?[0,1,2,3]:shuffle([0,1,2,3]);return {id:id,idx:idx,right:idx.indexOf(x.a)}}),i:0,sel:null,done:false,conf:0,res:[]};edit();
},
econf:function(t){
var it=ES.q[ES.i],x=EI[it.id],ok=ES.sel===it.right,c=+t.dataset.v;ES.conf=c;ES.done=true;
ES.res.push({ok:ok,c:c,id:it.id});logAns('e:'+it.id,'e',21,ok,c,x.t);touch();edit();
},
nextE:function(){ES.i++;ES.sel=null;ES.done=false;ES.conf=0;edit()},
startRead:function(t){
var p=WG.read.filter(function(x){return x.id===+t.dataset.v})[0];
RS={p:p,step:'pred',pred:0,wpm:0,qi:0,sel:null,done:false,conf:0,res:[],q:p.q.map(function(q){var idx=shuffle([0,1,2,3]);return {idx:idx,right:idx.indexOf(q.a)}})};read();
},
readGo:function(){RS.pred=+$('#pr').value;RS.t0=Date.now();RS.step='text';read()},
readDone:function(){var sec=Math.max(1,(Date.now()-RS.t0)/1000);RS.wpm=Math.round(words(RS.p.text)/(sec/60));RS.step='q';read()},
rconf:function(t){
var q=RS.p.q[RS.qi],it=RS.q[RS.qi],ok=RS.sel===it.right,c=+t.dataset.v;RS.conf=c;RS.done=true;
RS.res.push({ok:ok,c:c,qi:RS.qi});logAns('r:'+RS.p.id+':'+RS.qi,'r',1,ok,c,'read');touch();read();
},
nextR:function(){RS.qi++;RS.sel=null;RS.done=false;RS.conf=0;read()},
startWrite:function(){WS={ch:+$('#wc').value,mode:$('#wm').value,step:1,text:''};write()},
w2:function(){WS.pred=+$('#pr').value;WS.step=2;write()},
w3:function(){WS.step=3;write()},
w4:function(){
var cks=document.querySelectorAll('.ck'),n=cks.length,k=0;cks.forEach(function(c){if(c.checked)k++});
var score=Math.round(k/n*100),c=CH[WS.ch],gap=WS.pred-score;
S.recall.push({sec:'Ch.'+c.id+' '+(WS.mode==='write'?'W':'R'),pred:WS.pred,score:score,t:Date.now()});touch();
var miss=[];cks.forEach(function(x,i){if(!x.checked)miss.push(L(c.feat[i]))});
app.innerHTML='<h1>'+T('결과','Result')+'</h1><div class="grid"><div class="card stat"><div class="big">'+WS.pred+'%</div>'+T('예측','Predicted')+'</div><div class="card stat"><div class="big">'+score+'%</div>'+T('실제','Actual')+'</div><div class="card stat"><div class="big">'+(gap>0?'+':'')+gap+T('%p','pp')+'</div>'+T('차이','Gap')+'</div></div>'+
'<div class="callout '+(gap>15?'warn':'ok')+'">'+(gap>15?T('<b>과신:</b> 읽을 땐 익숙하지만 직접 쓰면 빠지는 요소가 있었습니다. 내일 이 장르를 한 번 더 써 보세요.','<b>Overconfident:</b> familiar when reading, but parts went missing when you wrote. Try this genre again tomorrow.'):gap<-15?T('<b>과소평가:</b> 생각보다 잘 썼습니다.','<b>Underconfident:</b> you did better than you thought.'):T('<b>예측이 정확합니다.</b>','<b>Accurate prediction.</b>'))+'</div>'+
(miss.length?'<h2>'+T('빠뜨린 것 (내일 다시)','Missed (review tomorrow)')+'</h2><ul class="pts">'+miss.map(function(m){return '<li>'+esc(m)+'</li>'}).join('')+'</ul>':'<div class="callout ok">'+T('모두 충족했습니다!','You met every item!')+'</div>')+
'<div class="row"><a class="btn pri" href="#/write" data-act="again">'+T('다른 챕터','Another chapter')+'</a><a class="btn" href="#/learn/'+WS.ch+'">'+T('챕터로','Back to chapter')+'</a></div>';
WS=null;
},
export:function(){var b=new Blob([JSON.stringify(S)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='wg-study-'+dayStr()+'.json';a.click()},
reset:function(){if(confirm(T('모든 학습 기록을 삭제할까요? 되돌릴 수 없습니다.','Delete all study records? This cannot be undone.'))){var keep=S.lang;S=def();S.lang=keep;save();stats()}}
};
document.addEventListener('click',function(e){
var t=e.target.closest('[data-act]');if(!t||t.disabled)return;
var f=A[t.dataset.act];if(f){f(t,e)}
});
$('#lang').addEventListener('click',function(){S.lang=isEn()?'ko':'en';save();route()});
document.addEventListener('keydown',function(e){
if(!CS||/INPUT|TEXTAREA|SELECT/.test((e.target.tagName||'')))return;
var b=document.querySelector('[data-key="'+e.key+'"]');if(b)b.click();
});
route();
})();
