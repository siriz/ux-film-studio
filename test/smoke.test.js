// Smoke test: drives the real index.html in jsdom through home → 6 steps → persistence.
const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');
const html=fs.readFileSync(__dirname+'/../index.html','utf8');
const jsdomErr=[];const vc=new VirtualConsole();vc.on('jsdomError',e=>jsdomErr.push(String(e&&e.message||e)));vc.sendTo(console,{omitJSDOMErrors:true});
const mk=(storage={})=>new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:true,url:'https://x.test',virtualConsole:vc,
 beforeParse(win){win.scrollTo=()=>{};win.confirm=()=>true;for(const [k,v] of Object.entries(storage))win.localStorage.setItem(k,v);}});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const R=[];const ok=(n,c,info='')=>R.push((c?'PASS ':'FAIL ')+n+(info?' — '+info:''));
const bind=w=>{const q=s=>w.document.querySelector(s),qa=s=>[...w.document.querySelectorAll(s)];
 return{q,qa,P:()=>q('#prompt').textContent,btn:t=>qa('button').find(b=>b.textContent.trim()===t),chip:t=>qa('.chip').find(b=>b.textContent.trim()===t),
  step:i=>qa('.step')[i].click(),inp:(n,v)=>{n.value=v;n.dispatchEvent(new w.Event('input'));},sel:(s,v)=>{s.value=v;s.dispatchEvent(new w.Event('change'));},tool:()=>q('#tool select')};};

(async()=>{
const d=mk();const w=d.window;const {q,qa,P,btn,chip,step,inp,sel,tool}=bind(w);await sleep(300);
try{
// ---------- HOME ----------
ok('home visible on first load',!q('#home').classList.contains('hidden')&&q('#work').classList.contains('hidden'));
ok('home intro page first',qa('.tl li').length===6&&qa('.pbox').length===2&&!q('#home input[type=text]'));
btn('시작하기 →').click();
ok('home empty state',q('#home').textContent.includes('저장된 프로젝트가 없습니다')&&!q('.tl'));
inp(q('#home input[type=text]'),'테스트');btn('빈 프로젝트로 시작').click();
ok('work view after create',!q('#work').classList.contains('hidden')&&q('#home').classList.contains('hidden'));
ok('project name in header',q('#pname').value==='테스트');
ok('6 steps, story current',qa('.step').length===6&&q('.step[aria-current]').textContent.includes('스토리'));
// ---------- STEP 1 STORY ----------
ok('S1 story prompt',P().includes('senior film director'));
inp(q('#content textarea'),'비 오는 아침 엄마가 아이를 학교에');ok('S1 draft into prompt',P().includes('비 오는 아침'));
chip('90초').click();ok('S1 duration→shots',P().includes('90-second')&&P().includes('13 to 15 scenes'));
qa('.card').find(c=>c.textContent.includes('단계별')).click();ok('S1 type explainer',P().includes('Step-by-step'));
inp(qa('#content input[type=text]')[0],'차가 먼저 알아준다');ok('S1 UX msg',P().includes('차가 먼저'));
ok('S1 tool select is LLM',tool()&&tool().value==='gemma');
ok('S1 ollama tip',q('#tips').textContent.includes('ollama run'));
sel(tool(),'copilot');ok('S1 switch LLM → tips change',q('#tips').textContent.includes('Teams'));
chip('일본어').click();ok('S1 answer lang',P().includes('Answer in Japanese'));
ok('S1 how-to shown',qa('#howto li').length===3);
const korean=`씬 1\n길이: 5s\n장소: 주택가 골목\n인물: 유이, 렌\n행동: 유이가 차로 걸어간다\n화면: 없음\n감정: 차분\n카피: —\n\nシーン 2\n尺: 8s\n場所: 高速道路\n人物: 유이\nアクション: 運転\n画面: navigation with route\n感情: focused\n\nScene 3\nDuration: 7s\nLocation: school gate\nCharacters: 유이, 렌\nAction: drop off\nHMI: arrival summary\nEmotion: relieved\nCopy: 먼저 알아주는 차`;
inp(qa('#content textarea')[1],korean);btn('씬 읽어오기').click();
ok('S1 parse ko/ja/en headers',q('#toast').textContent==='씬 3개를 읽었습니다',q('#toast').textContent);
ok('S1 ready badge',q('#content').textContent.includes('씬 3개 준비됨'));
ok('S1 step badge shows scenes',qa('.step')[0].textContent.includes('씬 3개'));
// ---------- STEP 2 ASSETS ----------
btn('다음 단계로 →').click();ok('S2 nav',q('.step[aria-current]').textContent.includes('아셋'));
const names=()=>qa('.item .hd input').map(i=>i.value);
ok('S2 chars auto-created',names().includes('유이')&&names().includes('렌'));
ok('S2 locations created',names().includes('school gate'));
ok('S2 prompt includes story',P().includes('school gate'));
ok('S2 no answer-language chips',!chip('일본어'));
inp(q('#content textarea'),'CHARACTER: 유이 | parent | 36 | woman | korean | bob cut | beige trench | average | -\nCHARACTER: 렌 | child | 7 | man | korean | - | - | - | -\nVEHICLE: minivan | metallic dark grey | flush door handles, no visible brand logo | light grey fabric, single large center tablet display\nLOCATION: school gate | mid-morning | after rain\nHMI: school drop-off checklist\nPROP: yellow umbrella');
btn('아셋 등록').click();
ok('S2 register counts',q('#toast').textContent==='등록됨 — 인물 2, 차량 1, 장소 1, 화면 1, 소품 1',q('#toast').textContent);
ok('S2 no duplicate chars',names().filter(v=>v==='유이').length===1);
const ageLbl=qa('label.t').find(l=>l.textContent.startsWith('나이'));ok('S2 age applied',ageLbl&&ageLbl.textContent.includes('36'));
ok('S2 custom mode for detailed char',qa('.toggle')[0].querySelectorAll('button')[1].getAttribute('aria-pressed')==='true');
ok('S2 auto mode for child',qa('.toggle')[1].querySelectorAll('button')[0].getAttribute('aria-pressed')==='true');
const rng=q('input[type=range]');rng.value=62;rng.dispatchEvent(new w.Event('input'));rng.dispatchEvent(new w.Event('change'));
ok('S2 step badge shows chars',qa('.step')[1].textContent.includes('인물 2명'));
// ---------- STEP 3 LOOK & SHEETS ----------
step(2);ok('S3 default look sheet',P().includes('look sheet'));
ok('S3 image tool select',tool()&&tool().value==='nano'&&P().startsWith('Generate an image.'));
chip('인물').click();ok('S3 char sheet',P().includes('Character reference sheet')&&P().includes('early 60s')&&P().includes('bob cut'),P().slice(0,200));
ok('S3 props panel',P().includes('yellow umbrella'));
sel(tool(),'midjourney');ok('S3 MJ params',/--ar 16:9 --style raw/.test(P()));
ok('S3 MJ negative shown',!q('#negWrap').classList.contains('hidden')&&q('#neg').textContent.startsWith('--no'));
ok('S3 MJ seed lives in tool panel',!!q('#tool input[type=text]'));
inp(q('#tool input[type=text]'),'777');ok('S3 MJ seed applied',P().includes('--seed 777'));
chip('첨부').click();ok('S3 MJ cref',P().includes('--cref'));
sel(tool(),'nano');ok('S3 nano ref',P().startsWith('Generate an image. Use the attached'));
chip('차량').click();ok('S3 vehicle from register',P().includes('minivan')&&P().includes('no visible brand logo'));
chip('HMI 화면').click();ok('S3 HMI states merged',P().includes('school drop-off checklist')&&P().includes('navigation with route')&&P().includes('arrival summary'));
chip('장소').click();ok('S3 loc sheet',P().includes('(1)')&&P().includes('after rain'));
chip('와이드 1장').click();ok('S3 loc picker chips',!!chip('school gate'));
// ---------- STEP 4 SCENES ----------
step(3);ok('S4 scene rows',qa('.srow').length===3&&P().includes('Scene 1 keyframe')&&P().includes('유이'));
ok('S4 reference still applied',P().includes('Use the attached'));
qa('.srow')[1].click();ok('S4 scene2 hmi',P().includes('navigation with route'));
ok('S4 custom hmi chip present',!!chip('school drop-off checklist'));
chip('school drop-off checklist').click();ok('S4 custom hmi applied',P().includes('school drop-off checklist'));
inp(qa('#content input[type=text]').find(i=>i.placeholder==='또는 화면 상태를 직접 입력'),'seat massage menu');ok('S4 typed hmi applied',P().includes('seat massage menu'));
chip('숨김').click();ok('S4 hide vehicle',!P().includes('Vehicle:'));
btn('+ 씬 추가').click();ok('S4 add scene',qa('.srow').length===4&&qa('.srow')[3].getAttribute('aria-pressed')==='true');
btn('↑ 위로').click();ok('S4 move up',qa('.srow')[2].getAttribute('aria-pressed')==='true'&&P().includes('Scene 3 keyframe'));
btn('삭제').click();ok('S4 delete scene',qa('.srow').length===3);
// ---------- STEP 5 VIDEO ----------
step(4);ok('S5 default veo',tool().value==='veo'&&P().includes('Veo')&&P().includes('Ambient sound'));
ok('S5 total duration',q('#content').textContent.includes('총 20초 / 목표 90초'));
sel(tool(),'comfy');ok('S5 comfy blocks',P().includes('POSITIVE:')&&P().includes('NEGATIVE:')&&P().includes('frames @16fps'));
ok('S5 comfy seed shared with images',P().includes('seed 777'));
chip('전체 씬 + 편집 메모').click();ok('S5 assembly',P().includes('ASSEMBLY NOTE')&&P().includes('Total 20s (target 90s)')&&P().includes('먼저 알아주는 차'));
sel(tool(),'vizcom');ok('S5 vizcom tags',P().includes('keyframe attached'));
// ---------- STEP 6 REVIEW ----------
step(5);ok('S6 eval prompt',P().includes('Score each criterion')&&P().includes('Scene 3: drop off'));
ok('S6 eval tool + answer lang',tool().value==='gemma'&&!!chip('일본어'));
const r=q('#content input[type=range]');r.value=2;r.dispatchEvent(new w.Event('input'));
ok('S6 flag with jump link',q('#sum').textContent.includes('▲')&&!!q('#sum [data-go]'));
q('#sum [data-go]').click();ok('S6 jump to sheets',q('.step[aria-current]').textContent.includes('시트'));
step(5);
// ---------- LANGUAGE / RENAME ----------
sel(q('#lang'),'en');ok('lang en',q('.step').textContent.includes('Story')&&q('#homeBtn').textContent.includes('Home'));
sel(q('#lang'),'ja');ok('lang ja',q('.step').textContent.includes('ストーリー'));
sel(q('#lang'),'ko');
inp(q('#pname'),'테스트 프로젝트');
}catch(e){R.push('EXC '+e.stack);}

await sleep(700);
try{
// ---------- AUTOSAVE / HOME / SAMPLE ----------
const saved=w.localStorage.getItem('uxfs-projects');ok('autosave wrote projects',!!saved&&saved.includes('테스트 프로젝트')&&saved.includes('유이'));
ok('status shows saved',q('#status').textContent.startsWith('저장됨'),q('#status').textContent);
btn('← 홈').click();ok('home lists project',qa('.proj').length===1&&q('.proj b').textContent==='테스트 프로젝트');
ok('home resume button',!!qa('.hero button').find(b=>b.textContent.includes('이어서 작업')));
ok('home summary',q('.proj span').textContent.includes('단계 6')&&q('.proj span').textContent.includes('씬 3개'),q('.proj span').textContent);
btn('예시로 시작').click();
ok('sample opened',q('#pname').value==='예시: 비 오는 아침 등교'&&q('.step[aria-current]').textContent.includes('스토리'));
ok('sample scenes',qa('.step')[0].textContent.includes('씬 8개')&&q('#content').textContent.includes('씬 8개 준비됨'));
ok('sample chars',qa('.step')[1].textContent.includes('인물 2명'));
step(3);ok('sample scene1 keyframe',P().includes('Yui')&&P().includes('Ren')&&P().includes('quiet residential street')&&P().includes('sage green'));
qa('.srow')[2].click();ok('sample scene3 no car',!P().includes('Vehicle:')&&P().includes('adaptive suggestion card'));
step(4);ok('sample total',q('#content').textContent.includes('총 56초 / 목표 60초'));
// ---------- DUPLICATE / DELETE / IMPORT ----------
btn('← 홈').click();ok('home two projects',qa('.proj').length===2);
qa('.proj')[0].querySelectorAll('button')[1].click();ok('duplicate',qa('.proj').length===3&&q('.proj b').textContent.startsWith('복사본 -'));
qa('.proj')[0].querySelectorAll('button')[2].click();ok('delete',qa('.proj').length===2);
const store1=JSON.parse(w.localStorage.getItem('uxfs-projects'));
inp(q('#home textarea'),JSON.stringify({name:'가져온 것',S:store1[1].S,uid:50}));btn('가져오기').click();
ok('import opens project',q('#pname').value==='가져온 것'&&!q('#work').classList.contains('hidden'));
btn('← 홈').click();inp(q('#home textarea'),'{nope');btn('가져오기').click();ok('bad json toast',q('#toast').textContent.includes('올바른'));
}catch(e){R.push('EXC '+e.stack);}

await sleep(700);
try{
// ---------- RELOAD ----------
const store=w.localStorage.getItem('uxfs-projects');
const d2=mk({'uxfs-projects':store,'uxfs-lang':'ko','uxfs-last':JSON.parse(store)[0].id});await sleep(300);
const b2=bind(d2.window);
ok('reload shows home with projects',b2.qa('.proj').length===3);
b2.qa('.proj').find(r=>r.querySelector('b').textContent==='테스트 프로젝트').querySelector('button').click();
ok('reload restores step & data',b2.q('.step[aria-current]').textContent.includes('평가')&&b2.P().includes('Score each criterion')&&b2.P().includes('drop off'));
// ---------- LEGACY MIGRATION (single-project format) ----------
const legS={...JSON.parse(store)[0].S,step:4};
const d3=mk({'uxfs-project':JSON.stringify({S:legS,uid:9}),'uxfs-lang':'ko'});await sleep(300);
const b3=bind(d3.window);
ok('legacy migrated',b3.qa('.proj').length===1&&b3.q('.proj b').textContent==='이전 프로젝트'&&!d3.window.localStorage.getItem('uxfs-project'));
b3.q('.proj button').click();ok('legacy step remapped',b3.q('.step[aria-current]').textContent.includes('씬'));
}catch(e){R.push('EXC '+e.stack);}

console.log(R.join('\n'));
if(jsdomErr.length)console.log('jsdom errors:\n'+jsdomErr.join('\n'));
const fails=R.filter(r=>!r.startsWith('PASS'));
console.log(`\n${R.length-fails.length}/${R.length} passed`);
process.exit(fails.length||jsdomErr.length?1:0);
})();
