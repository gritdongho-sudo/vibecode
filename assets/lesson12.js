// 연습용 AI: 고른 기록에 맞춰 준비한 답을 준다
const fakeAI = `
let asked = 0;
const UrlFetchApp = { fetch: (url, o) => {
  const text = JSON.parse(o.payload).input.split('[관찰 기록]')[1].trim();
  const notes = text.split('\\n').map(x => x.split('): ')[1]);
  const last = notes.at(-1);
  asked += 1;
  const grown = text.includes('팔꿈치가 낮음') && text.includes('높은 타점');
  const answer = grown ? {
    good: '친구의 시범을 보고 자세를 반복해서 연습한 점이 좋습니다.',
    growth: '처음에는 팔꿈치가 낮았는데, 지난 시간보다 높은 타점에서 치게 되었습니다.',
    next: '경기 중에도 높은 타점을 지키며 쳐 보세요.',
    summary: (asked % 2 ? '처음에는 팔꿈치가 낮았지만 친구의 시범을 보고 반복해서 연습하면서 타점이 높아졌습니다.' : '친구의 시범을 보고 꾸준히 연습하여 낮았던 팔꿈치를 고치고 더 높은 곳에서 치게 되었습니다.') + ' 다음에는 경기 중에도 높은 타점을 지켜 보세요.'
  } : {
    good: "'" + last + "' 이 모습을 관찰 기록에서 찾았습니다.",
    growth: notes.length > 1 ? '기록이 ' + notes.length + '개 쌓였습니다. 처음과 지금을 견주어 보세요.' : '기록이 더 필요합니다.',
    next: '다음 활동에서도 이어서 해 보세요.',
    summary: '이번 활동에서 "' + last + '" 모습을 보였습니다. 다음 활동에서도 이어서 해 보세요.'
  };
  return { getResponseCode: () => 200, getContentText: () => JSON.stringify({ steps: [{ type: 'model_output', content: [{ type: 'text', text: JSON.stringify(answer) }] }] }) };
} };
`;
const server = startServer('addSamples', fakeAI);
let onSaved = () => {};
window.callServer = async (name, args) => {
  await new Promise(ok => setTimeout(ok, name === 'makeFeedback' ? 1800 : name === 'loadAll' ? 0 : 400));
  const result = await server.run(name, args);
  onSaved(name);
  return result;
};

// 단계마다 아직 만들지 않은 메뉴는 빈 화면으로 보인다
const stages = { 1: ['home'], 2: ['home', 'lesson'], 3: ['home', 'lesson', 'record'], 4: ['home', 'lesson', 'record', 'find'], 5: ['home', 'lesson', 'record', 'find', 'ai'], 6: ['home', 'lesson', 'record', 'find', 'ai'] };
const startAt = { 1: 'home', 2: 'lesson', 3: 'record', 4: 'find', 5: 'ai', 6: 'ai' };
document.querySelectorAll('iframe[data-app]').forEach(frame => {
  const stage = +frame.dataset.app;
  const later = ['lesson', 'record', 'ai', 'find'].filter(id => !stages[stage].includes(id));
  const css = later.map(id => `#${id}>*{display:none!important}#${id}::after{content:"아직 빈 화면입니다. 다음 요청에서 만듭니다.";display:block;padding:60px 10px;text-align:center;color:#55625b}`).join('')
    + (stage === 5 ? '#aFinal{display:none!important}' : '');
  const tab = frame.dataset.tab || startAt[stage];
  const student = tab === 'ai' ? 'S001' : '';
  const google = `<script>window.google={script:{run:new Proxy({},{get:(_,k)=>k==='withSuccessHandler'?ok=>({withFailureHandler:no=>new Proxy({},{get:(_,name)=>(...a)=>parent.callServer(name,a).then(r=>{ok(r);if(name==='loadAll')setTimeout(()=>choose({tab:'${tab}',student:'${student}'}))},no)})}):undefined})}}<\/script>`;
  frame.closest('.scene').addEventListener('steps', e => {
    if (e.detail && frame.srcdoc) return;
    frame.srcdoc = $('#page').textContent.replace('<head>', `<head><style>${zoom(frame, +frame.dataset.wide || 560)}</style>${google}${forwardKeys}`).replace('</head>', `<style>${css}</style></head>`);
  });
});
document.querySelectorAll('[data-copy]').forEach(b => b.addEventListener('click', () => copyTo(b, $(`#${b.dataset.copy}`).textContent)));

// 12-1 불편함을 기능으로
const needs = [
  ['gauge', '학급별 진도 카드', '학급마다 최근 수업과 진도율을 카드로 보여 줘.'],
  ['refresh', '직전 수업 불러오기', '학급을 고르면 직전 수업을 보여 주고 다음 차시를 추천해 줘.'],
  ['button', '눌러서 고르는 관찰 항목', '관찰 항목을 버튼으로 만들고 여러 개 고를 수 있게 해 줘.'],
  ['eye', '학생별 기록 횟수', '학생 버튼에 기록 횟수를 쓰고, 없는 학생은 점선으로 보여 줘.'],
  ['robot', 'AI 피드백 초안', '쌓인 기록으로 피드백 초안을 만들고 내가 고칠 수 있게 해 줘.']
];
const drawNeed = v => {
  segment($('#nPick'), v);
  $('#nPic').replaceChildren(picture(needs[v][0]));
  $('#nName').textContent = needs[v][1];
  $('#nAsk').textContent = needs[v][2];
};
onSegment('#nPick', drawNeed);
$('#need12').closest('.scene').addEventListener('steps', e => drawNeed(e.detail));

// 12-1 메뉴 다섯 개 그리기: [칸 이름, 모양]
const menus = [
  ['수업 전에 엽니다.', '어느 반이 어디까지 했는지 한눈에 봅니다.', [['오늘 날짜와 학생 수', 'line'], ['2-1 진도 막대', 'third'], ['2-2 진도 막대', 'third'], ['2-3 진도 막대', 'third'], ['최근 학생 기록 3개', 'tall']]],
  ['수업 뒤에 엽니다.', '지난 수업이 미리 채워져서 고칠 것만 고칩니다.', [['지난 수업 안내', 'line'], ['날짜', 'half'], ['차시', 'half'], ['오늘 수업 내용', 'line'], ['다음 수업', 'line'], ['저장', 'key']]],
  ['수업 중에 엽니다.', '학생, 항목, 한 문장, 저장까지 서서 끝냅니다.', [['학생 이름 버튼 10개', 'tall'], ['관찰 항목 버튼 8개', 'tall'], ['한 문장 쓰는 칸', 'line'], ['저장', 'key']]],
  ['수업 뒤에 엽니다.', 'AI 초안과 내가 고친 글을 따로 봅니다.', [['학생 고르기', 'line'], ['쌓인 기록 고르기', 'line'], ['AI 초안 네 항목', 'tall'], ['최종 피드백 쓰는 칸', 'line'], ['검토 완료', 'key']]],
  ['학기 말에 엽니다.', '찾아서 고치고, 지운 것도 되돌립니다.', [['날짜', 'half'], ['이름이나 내용', 'half'], ['찾은 기록 목록', 'tall'], ['고치기, 지우기, 되돌리기', 'line']]]
];
function drawMenu(v) {
  segment($('#mPick'), v);
  $('#mWhen').textContent = menus[v][0];
  $('#mWhy').textContent = menus[v][1];
  $('#mWire').replaceChildren(...menus[v][2].map(([text, kind]) => {
    const p = document.createElement('p');
    p.className = kind;
    p.textContent = text;
    return p;
  }));
}
onSegment('#mPick', drawMenu);
$('#menus12').closest('.scene').addEventListener('steps', e => drawMenu(e.detail));

// 12-1 이름으로 찾기와 ID로 찾기
const mixed = [['기록ID', '학생ID', '이름', '활동내용'], ['R001', 'S001', '김하늘', '타점이 높아짐'], ['R002', 'S021', '김하늘', '서비스를 연습함'], ['R003', 'S001', '김하늘', '친구를 도움']];
function drawSame(v) {
  segment($('#idPick'), v);
  drawSheet($('#idSheet'), mixed);
  const hits = mixed.slice(1).filter(r => v ? r[1] === 'S001' : r[2] === '김하늘');
  [...$('#idSheet').rows].forEach((tr, i) => tr.classList.toggle('here', hits.includes(mixed[i - 1])));
  $('#idList').replaceChildren(...hits.map(r => {
    const li = document.createElement('li');
    li.textContent = r[3];
    li.className = r[1] === 'S001' ? 'yes' : 'no';
    return li;
  }));
  $('#idSay').textContent = v ? 'S001만 찾아서 2-1 김하늘의 기록만 나옵니다.' : '2-3 김하늘의 기록까지 섞여 나옵니다.';
  $('#idSay').className = `both state ${v ? 'good' : ''}`;
}
onSegment('#idPick', drawSame);
$('#same12').closest('.scene').addEventListener('steps', e => drawSame(e.detail));

// 12-1 ID가 시트를 잇는다
const seek = [['S001'], ['L004'], ['F001', 'R001', 'R003', 'S001']];
const drawLink = v => {
  segment($('#lPick'), v);
  document.querySelectorAll('#link12 td').forEach(td => td.classList.toggle('here', td.textContent.split(', ').some(x => seek[v].includes(x))));
};
onSegment('#lPick', drawLink);
$('#link12').closest('.scene').addEventListener('steps', e => drawLink(e.detail));

// 12-2 시트 메뉴를 눌러 시트 네 장 만들기
sheetMenu('#sheet12', ['makeSheets', 'addStudents', 'addSamples'],
  ['시트 네 장과 제목 줄이 생겼습니다.', '가상 학생 30명이 들어왔습니다.', '가상 수업과 관찰 기록이 들어왔습니다.'],
  ['학생명단', '수업진도', '활동기록', 'AI피드백'], [0, 0, 2]);

// 12-2 본 것을 그대로 적기
const notes12 = [
  ['열심히 참여함', '정해진 연습을 마친 뒤', '스스로 열 번을 더 연습하여', '여덟 번을 목표 지점에 보냄'],
  ['협동심이 좋음', '모둠 연습에서', '친구에게 연습 순서를 안내하여', '모두가 차례를 지켜 연습을 마침'],
  ['자세가 좋아짐', '하이클리어 연습에서', '팔꿈치를 높이 들고 쳐서', '지난 시간보다 타점이 높아짐'],
  ['적극성이 부족함', '모둠 활동에서', '첫 두 차례는 참여하지 않았고', '세 번째부터 친구와 함께 연습함']
];
const drawNote = v => {
  segment($('#oPick'), v);
  $('#oPlain').textContent = notes12[v][0];
  [1, 2, 3].forEach(i => { $(`#o${i}`).textContent = notes12[v][i]; });
};
onSegment('#oPick', drawNote);
$('#notes12').closest('.scene').addEventListener('steps', e => drawNote(e.detail));

// 12-2 저장하면 시트에 쌓이는 모습
const drawSaved = fresh => {
  const rows = server.rows('활동기록');
  drawSheet($('#liveSheet'), [rows[0], ...rows.slice(1).slice(-4)].map(r => [r[0], r[1], r[2], r[5]]), fresh);
  $('#liveSheet').parentElement.scrollTop = 9999;
};
$('#both12').closest('.scene').addEventListener('steps', async () => {
  await server.run('makeId');
  drawSaved(false);
});
onSaved = name => { if (name === 'saveRecord') drawSaved(true); };

// 12-3 기록이 쌓이면 달라지는 피드백
const pile = [
  ['팔꿈치가 낮음', '팔꿈치를 조금 더 높이 들어 보세요.', '지금 모습만 말합니다.'],
  ['친구의 시범을 보고 반복해서 연습함', '친구의 시범을 보고 반복해서 연습한 점이 좋습니다. 팔꿈치를 조금 더 높이 들어 보세요.', '노력이 보입니다.'],
  ['지난 시간보다 높은 타점에서 침', '처음에는 팔꿈치가 낮았지만 친구의 시범을 보고 반복해서 연습하면서 타점이 높아졌습니다.', '달라진 과정이 보입니다.'],
  ['친구에게 타격 자세를 설명함', '처음에는 팔꿈치가 낮았지만 반복해서 연습하면서 타점이 높아졌습니다. 익힌 방법을 친구에게 설명한 점도 좋습니다. 다음에는 경기 중에도 높은 타점을 지켜 보세요.', '성장과 협력, 다음 할 일까지 보입니다.']
];
function drawPile(v) {
  segment($('#pPick'), v);
  $('#pList').replaceChildren(...pile.slice(0, v + 1).map(([text]) => {
    const li = document.createElement('li');
    li.append(picture('doc'), text);
    return li;
  }));
  $('#pText').textContent = pile[v][1];
  $('#pSay').textContent = pile[v][2];
}
onSegment('#pPick', drawPile);
$('#pile12').closest('.scene').addEventListener('steps', e => drawPile(e.detail));

// 12-3 초안과 최종본은 다른 칸
const draftA = '뛰어난 실력으로 모둠을 이끌었습니다.';
const draftB = '친구에게 자세를 설명하며 함께 연습했습니다.';
const mineA = '친구에게 타격 자세를 설명하며 함께 연습했습니다.';
const mineB = `${mineA} 다음에는 친구의 자세를 보고 고칠 점도 말해 보세요.`;
const states12 = [
  ['', '', '아직 AI에게 묻지 않았습니다.'],
  [draftA, '', 'AI가 초안을 썼습니다. 아직 학생에게 전하지 않습니다.'],
  [draftA, mineA, '선생님이 기록과 견주어 고치고 있습니다.'],
  [draftB, mineA, '초안만 바뀌었습니다. 선생님이 쓴 글은 그대로입니다.'],
  [draftB, mineB, '선생님이 버튼을 눌러야 끝납니다.']
];
function drawState(v) {
  segment($('#stPick'), v);
  $('#stDraft').textContent = states12[v][0] || '(비어 있음)';
  $('#stMine').textContent = states12[v][1] || '(비어 있음)';
  $('#stSay').textContent = states12[v][2];
}
onSegment('#stPick', drawState);
$('#state12').closest('.scene').addEventListener('steps', e => drawState(e.detail));

// 12-3 내 교과 앱 설계하기: 고르고 고쳐 쓰면 요청문이 바로 바뀐다
const mine = [
  ['국어', '모둠마다 읽은 책과 쓴 글이 흩어져 있다', '독서 기록, 글쓰기 기록, 지난 글 조회', '주장, 근거, 문장의 흐름'],
  ['수학', '학생마다 어디서 틀리는지 기억하기 어렵다', '풀이 과정 기록, 오답 기록, 학생별 조회', '개념 이해, 풀이 과정, 오류 원인'],
  ['영어', '말하기 활동을 듣고 바로 적기 어렵다', '말하기 기록, 표현 버튼, 지난 활동 조회', '의사 전달, 표현, 어휘'],
  ['과학', '실험 중에 모둠별 과정을 적기 어렵다', '모둠별 실험 기록, 단계 버튼, 진도 관리', '가설, 변인 통제, 결과 해석'],
  ['사회', '토론에서 누가 어떤 말을 했는지 놓친다', '발언 기록, 근거 버튼, 학생별 조회', '주장, 근거, 다른 의견 존중'],
  ['체육', '반마다 진도가 다르고 관찰을 놓친다', '진도 관리, 관찰 기록, 지난 기록 조회', '구체적인 행동, 달라진 점, 협력'],
  ['음악', '연주 연습 과정을 남기기 어렵다', '연습 기록, 표현 버튼, 지난 연습 조회', '리듬, 셈여림, 표현 의도'],
  ['미술', '작품이 바뀌어 온 과정을 잊는다', '제작 단계 기록, 작품 의도 기록, 조회', '표현 의도, 재료 활용, 달라진 점'],
  ['담임', '상담 전에 지난 일을 찾느라 오래 걸린다', '학급 활동 기록, 날짜별 조회, 상담 준비 요약', '관찰한 사실, 잘하는 점, 더 볼 점']
];
const fields = ['#d1', '#d2', '#d3'].map($);
let job12 = 5;
const drawMine = () => {
  const [pain, tools, rule] = fields.map(f => f.value.trim() || '(        )');
  const who = mine[job12][0] === '담임' ? '학급 담임을 맡은' : `${mine[job12][0]} 교과를 담당하는`;
  $('#dText').textContent = `나는 ${who} 교사야.\n'${pain}'라는\n불편함을 해결하는 웹앱을 만들고 싶어.\n\n사용자는 나 혼자이고, 휴대폰과 태블릿으로 쓸 거야.\n\n[꼭 필요한 기능]\n${tools.split(',').map((x, i) => `${i + 1}. ${x.trim()}`).join('\n')}\n\n[데이터]\n구글 시트에 저장하고, 학생과 기록마다 고유 ID를 붙여 줘.\n\n[AI가 할 일]\n- 기록을 읽고 피드백 초안 쓰기\n- 보는 기준: ${rule}\n- 학생 이름은 보내지 않기\n내가 고친 뒤 최종본으로 저장할 수 있게 해 줘.\n\nGoogle Apps Script로 만들 거야.\n코드를 쓰기 전에 전체 설계안을 먼저 보여 줘.`;
};
const pickMine = v => {
  job12 = v;
  segment($('#dPick'), v);
  fields.forEach((f, i) => { f.value = mine[v][i + 1]; });
  drawMine();
};
onSegment('#dPick', pickMine);
fields.forEach(f => f.addEventListener('input', drawMine));
$('#design12').closest('.scene').addEventListener('steps', () => { if (!$('#dText').textContent) pickMine(5); });
