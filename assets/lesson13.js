// 연습 화면은 모두 이 서버 하나를 함께 쓴다
const server = startServer('addSamples');
let onSaved = () => {};
window.callServer = async (name, args) => {
  await new Promise(ok => setTimeout(ok, name === 'submitForm' ? 700 : 0));
  const result = await server.run(name, args);
  onSaved(name, result);
  return result;
};
const fakeRun = `<script>window.google={script:{run:new Proxy({},{get:()=>ok=>({withFailureHandler:no=>new Proxy({},{get:(_,name)=>(...a)=>parent.callServer(name,a).then(ok,no)})})})}}<\/script>`;
const filler = `<script>addEventListener('message',e=>{const f=e.data.fill;if(!f)return;const go=()=>{if(!data)return setTimeout(go,50);if(data.state!=='open')return;const g=id=>document.getElementById(id);g('room').value=f.room;g('room').onchange();g('number').value=f.number;g('code').value=f.code;choose('join',f.join);choose('place',f.place);g('message').textContent='';g('note').value=f.note||'';g('message').scrollIntoView({block:'end'})};go()})<\/script>`;
const pages = { form: '#page', admin: '#admin' };
// 요청 단계: 1은 조건이 없는 화면, 2부터 완성 화면
const early = '<style>#placeBox{display:block!important}</style>';
function openApp(frame) {
  const kind = frame.dataset.app;
  frame.srcdoc = $(pages[kind]).textContent
    .replace('<head>', `<head><style>${zoom(frame, +frame.dataset.wide || (kind === 'form' ? 440 : 640))}</style>${fakeRun}${forwardKeys}`)
    .replace('</head>', `${frame.dataset.early ? early : ''}</head>`)
    .replace('</body>', `${kind === 'form' ? filler : ''}</body>`);
}
document.querySelectorAll('iframe[data-app]').forEach(frame => {
  if (frame.closest('[data-self]')) return;
  frame.closest('.scene').addEventListener('steps', e => { if (!e.detail || !frame.srcdoc) openApp(frame); });
});
const frameIn = (id, kind) => document.querySelector(`${id} iframe[data-app="${kind}"]`);
document.querySelectorAll('[data-copy]').forEach(b => b.addEventListener('click', () => copyTo(b, $(`#${b.dataset.copy}`).textContent)));

// 아직 안 낸 학생 한 명의 답을 대신 채운다
const waiting = () => {
  const done = server.rows('설문응답').map(r => r[2]);
  return server.rows('대상자명단').slice(1).filter(s => !done.includes(s[0]));
};
const fill = (id, change = {}) => {
  const s = waiting()[0];
  if (!s) return;
  frameIn(id, 'form').contentWindow.postMessage({ fill: { room: `${s[1]}-${s[2]}`, number: s[3], code: s[5], join: '참가', place: '놀이공원', ...change } }, '*');
};
// 새로 냄: 설문을 다시 열고 채운다
const freshFill = (id, change) => {
  const frame = frameIn(id, 'form');
  frame.addEventListener('load', () => setTimeout(() => fill(id, change), 80), { once: true });
  openApp(frame);
};
document.querySelectorAll('[data-fill]').forEach(b => b.addEventListener('click', () => freshFill(b.dataset.fill, { note: '자유시간이 충분하면 좋겠습니다.' })));

// 13-1 명단에서 응답한 사람 지우기
function drawMinus(v) {
  segment($('#mnPick'), v);
  $('#minus13').dataset.at = v;
  $('#mnSay').textContent = ['2학년 2반 전체 명단은 10명입니다.', '응답 시트에는 8명이 있습니다. 여기까지만 보면 누가 빠졌는지 모릅니다.', '명단에서 응답한 사람을 지우면 9번과 10번이 남습니다.'][v];
}
onSegment('#mnPick', drawMinus);
$('#minus13').closest('.scene').addEventListener('steps', e => drawMinus(e.detail));

// 13-2 시트 메뉴
sheetMenu('#sheet13', ['makeSheets', 'addStudents', 'addSamples'],
  ['시트 네 장과 설문설정 값이 생겼습니다.', '가상 학생 30명과 응답 코드가 들어왔습니다.', '가상 응답 24건이 들어왔습니다.'],
  ['설문설정', '대상자명단', '설문응답', '응답현황'], [0, 1, 2]);

// 13-2 제출하면 시트에 한 줄
const drawAnswers = fresh => {
  const rows = server.rows('설문응답');
  drawSheet($('#liveSheet'), [rows[0], ...rows.slice(1).slice(-4)].map(r => [r[0], r[3], r[4], r[5], r[6]]), fresh);
  $('#liveSheet').parentElement.scrollTop = 9999;
  $('#liveCount').textContent = `응답 ${rows.length - 1}건`;
};
const missions = [
  ['그대로 제출해 보세요.', '무엇이 비었는지 알려 줍니다.', { room: '', number: '', code: '', join: '', place: '' }],
  ['응답 코드가 틀렸습니다.', '저장하지 않고 다시 확인하라고 합니다.', { code: 'AAAAAA' }],
  ['장소를 고르지 않았습니다.', '장소를 고르라고 안내합니다.', { place: '' }],
  ['이미 낸 학생입니다.', '두 번째 제출을 막습니다.', 'again'],
  ['참가하지 않는 학생입니다.', '장소가 없어도 저장됩니다.', { join: '불참', place: '' }]
];
function drawMission(v) {
  segment($('#wrPick'), v);
  $('#wrDo').textContent = missions[v][0];
  $('#wrWant').textContent = missions[v][1];
  $('#wrCount').textContent = `지금 응답 ${server.rows('설문응답').length - 1}건`;
  const s = server.rows('대상자명단')[1];
  freshFill('#wrong13', missions[v][2] === 'again' ? { room: '2-1', number: s[3], code: s[5] } : missions[v][2]);
}
onSegment('#wrPick', drawMission);
$('#wrong13').closest('.scene').addEventListener('steps', async e => { await server.run('makeId'); drawMission(e.detail); });
$('#both13').closest('.scene').addEventListener('steps', async () => { await server.run('makeId'); drawAnswers(false); });

onSaved = (name, result) => {
  if (name !== 'submitForm') return;
  drawAnswers(!!result.ok);
  $('#wrCount').textContent = `지금 응답 ${server.rows('설문응답').length - 1}건`;
  document.querySelectorAll('.scene.on iframe[data-app="admin"]').forEach(f => f.contentWindow.document.getElementById('again').click());
};

// 13-3 현황 화면 설계
$('#plan13').closest('.scene').addEventListener('steps', e => document.querySelectorAll('#plan13 [data-z]').forEach(z => {
  z.classList.toggle('drawn', +z.dataset.z <= e.detail);
  z.classList.toggle('here', +z.dataset.z === e.detail);
}));

// 13-3 설정 시트를 고치면 앱이 바뀐다
const setBoxes = [...document.querySelectorAll('#set13 [data-set]')];
const setValue = (name, value) => {
  const row = server.rows('설문설정').find(r => r[0] === name);
  if (row) row[1] = value;
};
const getValue = name => server.rows('설문설정').find(r => r[0] === name)?.[1] || '';
const showSettings = () => setBoxes.forEach(x => { x.value = getValue(x.dataset.set); });
$('#set13').closest('.scene').addEventListener('steps', async () => { await server.run('makeId'); showSettings(); });
$('#setGo').addEventListener('click', () => {
  setBoxes.forEach(x => setValue(x.dataset.set, x.value));
  openApp(frameIn('#set13', 'form'));
});

// 13-3 마감
const stamp = seconds => new Date(Date.now() + seconds * 1000).toLocaleString('sv-SE', { timeZone: 'Asia/Seoul' });
const later = [
  () => { setValue('마감 일시', stamp(7 * 86400).slice(0, 16)); setValue('설문 열기', '켬'); },
  () => { setValue('마감 일시', stamp(15)); setValue('설문 열기', '켬'); },
  () => { setValue('설문 열기', '끔'); }
];
function drawClose(v) {
  segment($('#clPick'), v);
  later[v]();
  $('#clEnd').textContent = getValue('마감 일시');
  $('#clOn').textContent = getValue('설문 열기');
  $('#clSay').textContent = ['마감이 일주일 뒤입니다.', '15초 뒤에 저절로 닫힙니다. 미리 열어 둔 화면도 닫힙니다.', '마감 일시와 상관없이 바로 닫힙니다.'][v];
  openApp(frameIn('#close13', 'form'));
}
onSegment('#clPick', drawClose);
$('#close13').closest('.scene').addEventListener('steps', async e => { await server.run('makeId'); drawClose(e.detail); });
// 닫아 둔 채 다른 화면으로 가면 다시 연다
document.querySelectorAll('.scene').forEach(s => { if (!s.contains($('#close13'))) s.addEventListener('steps', () => { if (server.rows('설문설정').length) later[0](); }); });

// 13-3 정원이 있는 신청
let seats = [];
function drawSeats(message) {
  $('#seatList').replaceChildren(...seats.map(([name, used], i) => {
    const b = document.createElement('button');
    b.className = 'go blue';
    b.disabled = used >= 20;
    b.dataset.i = i;
    b.textContent = used >= 20 ? `${name} 마감` : `${name} ${20 - used}자리`;
    return b;
  }));
  $('#seatSay').textContent = message;
}
$('#seatList').addEventListener('click', e => {
  const seat = seats[e.target.dataset.i];
  if (!seat) return;
  seat[1] += 1;
  drawSeats(seat[1] >= 20 ? `${seat[0]} 정원이 찼습니다. 더 고를 수 없습니다.` : `${seat[0]}에 신청했습니다. 한 자리 줄었습니다.`);
});
$('#seat13').closest('.scene').addEventListener('steps', () => {
  seats = [['배드민턴', 18], ['농구', 20], ['축구', 15], ['티볼', 12]];
  drawSeats('배드민턴을 두 번 눌러 보세요.');
});

// 13-3 내 업무 설문 설계하기
const mine = [
  ['방과후학교 신청', '희망 프로그램', '프로그램마다 정원 20명', '프로그램별 신청자와 남은 자리'],
  ['교직원 연수', '1교시 강좌, 2교시 강좌', '같은 강좌를 두 번 고르지 못하게', '강좌별 인원, 아직 신청하지 않은 선생님'],
  ['가정통신문 회신', '확인했습니다, 동의 여부', '학생마다 한 번만', '학급별 회신율, 아직 회신하지 않은 학생'],
  ['급식 수요조사', '날짜별 신청 여부', '전날 16시에 마감', '날짜별 먹을 인원'],
  ['축제 부스', '희망 부스, 희망 시간', '시간마다 정원 10명', '부스와 시간별 신청자'],
  ['체육대회', '출전 종목', '한 사람이 두 종목까지', '종목별 선수 명단, 선수가 모자란 학급']
];
const fields = ['#d1', '#d2', '#d3'].map($);
let job = 0;
const drawMine = () => {
  const [ask, rule, see] = fields.map(f => f.value.trim() || '(        )');
  const list = text => text.split(',').map(x => `- ${x.trim()}`).join('\n');
  $('#dText').textContent = `'${mine[job][0]}' 설문 웹앱을 만들고 싶어.\n휴대폰으로 답하고 구글 시트에 저장할 거야.\nGoogle Apps Script로 만들어 줘.\n\n[문항]\n${list(ask)}\n\n[제출 조건]\n${list(rule)}\n- 동시에 내도 조건을 지키게 서버에서 확인\n\n[선생님 화면]\n${list(see)}\n- 선생님만 볼 수 있게\n\n[설정]\n- 제목, 기간, 문항은 시트에서 바꿀 수 있게\n- 마감이 지나면 자동으로 닫기\n\n코드를 쓰기 전에 전체 설계안을 먼저 보여 줘.`;
};
const pickMine = v => {
  job = v;
  segment($('#dPick'), v);
  fields.forEach((f, i) => { f.value = mine[v][i + 1]; });
  drawMine();
};
onSegment('#dPick', pickMine);
fields.forEach(f => f.addEventListener('input', drawMine));
$('#design13').closest('.scene').addEventListener('steps', () => { if (!$('#dText').textContent) pickMine(0); });
