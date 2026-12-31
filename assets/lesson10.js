// 10-1 주문서
const orders = [
  ['쉬운 말로 바꿔 줘', '내일 체육은 체육관에서 합니다. 실내화를 가져오세요.'],
  ['제목을 지어 줘', '내일 체육 수업 장소와 준비물 안내'],
  ['영어로 바꿔 줘', 'PE class will be in the gym tomorrow. Please bring your indoor shoes.']
];
function drawOrder(v) {
  segment($('#orderPick'), v);
  [$('#orderAsk').textContent, $('#orderGot').textContent] = orders[v];
}
onSegment('#orderPick', drawOrder);
$('#order').closest('.scene').addEventListener('steps', e => drawOrder(e.detail));

// 10-1 사용량: 한 문장을 하루 10번 보낼 때를 1배로 본다
let use = [0, 0];
function drawUse() {
  segment($('#uLen'), use[0]);
  segment($('#uCount'), use[1]);
  const times = [1, 20][use[0]] * 10 ** use[1];
  $('#uBar').style.width = `${4 + Math.log10(times) / Math.log10(2000) * 96}%`;
  $('#uBar').className = times >= 1000 ? 'high' : '';
  $('#uSay').textContent = times === 1 ? '처음 사용량' : `약 ${times.toLocaleString('ko-KR')}배`;
}
onSegment('#uLen', v => { use[0] = v; drawUse(); });
onSegment('#uCount', v => { use[1] = v; drawUse(); });
$('#usage').closest('.scene').addEventListener('steps', e => { use = [[0, 0], [0, 1], [1, 1], [1, 2]][e.detail]; drawUse(); });

// 10-2 키 만들기, 10-3 보관함에 넣기 (설명용 그림)
const line = (name, value, on) => `<p class="row${on ? ' here' : ''}"><span>${name}</span><b>${value}</b></p>`;
$('#keymake').addEventListener('steps', e => {
  const at = e.detail;
  $('#keyMock').innerHTML = `<p class="tools"><span>채팅</span><span class="${at === 1 ? 'here' : ''}">API 키</span>${at > 0 ? `<span class="main${at === 2 ? ' here' : ''}">API 키 만들기</span>` : ''}</p>`
    + (at < 3 ? `<div class="dialog"><h3>${at ? 'API 키' : '로그인했습니다.'}</h3><p>${at ? '아직 만든 키가 없습니다.' : '내 구글 계정으로 들어왔습니다.'}</p></div>`
      : `<div class="dialog"><h3>키를 만들었습니다.</h3>${line('내 키', '진짜-키-1234 (예시)', at === 3)}${line('복사', at === 3 ? '누르세요.' : '복사했습니다.', false)}${at === 4 ? '<p class="here">붙여 넣을 곳: 스크립트 속성</p>' : ''}</div>`);
});
$('#propmake').addEventListener('steps', e => {
  const at = e.detail;
  $('#propMock').innerHTML = `<p class="tools"><span>편집기</span><span>실행</span><span class="${at ? '' : 'here'}">프로젝트 설정</span></p><div class="dialog${at === 1 ? ' here' : ''}"><h3>스크립트 속성</h3>${line('속성', at > 1 ? 'GEMINI_API_KEY' : '', at === 2)}${line('값', at > 2 ? '●●●●●●●●●●' : '', at === 3)}<p class="${at === 4 ? 'here' : ''}">${at === 4 ? '저장했습니다.' : '스크립트 속성 저장'}</p></div>`;
});

// 10-3 실행이 끝나도 남는 값
let keepRuns = 0;
function drawKeep() {
  $('#keepCount').textContent = keepRuns ? `${keepRuns}번 실행했습니다.` : '아직 실행하지 않았습니다.';
  $('#keepVar').textContent = keepRuns ? 1 : 0;
  $('#keepProp').textContent = keepRuns;
  $('#keepVarSay').textContent = keepRuns ? '끝나면 사라져서 늘 0부터 시작합니다.' : '';
  $('#keepPropSay').textContent = keepRuns ? '지난번 값에 이어서 더합니다.' : '';
  $('#keepSay').textContent = keepRuns > 1 ? '스크립트 속성만 지난 값을 기억합니다. 그래서 키도 한 번만 넣으면 됩니다.' : keepRuns ? '한 번 더 실행해 보세요.' : '명령을 여러 번 실행해 보세요.';
  $('#keepSay').className = 'state good';
}
$('#keepRun').addEventListener('click', () => { keepRuns++; drawKeep(); });
$('#keepval').closest('.scene').addEventListener('steps', e => { keepRuns = e.detail; drawKeep(); });

// 10-3 코드를 보여 주면 키도 보이는지
let hard = [0, 0];
function drawHard() {
  const [place, who] = hard;
  segment($('#hPlace'), place);
  segment($('#hWho'), who);
  $('#hCode').textContent = place ? "const key = 보관함\n  .getProperty('GEMINI_API_KEY');" : "const key =\n  '진짜-키-1234';";
  $('#hTag').textContent = place ? '이름만 보입니다.' : '키가 보입니다.';
  $('#hTag').className = `fileTag ${place ? '' : 'miss'}`;
  $('#hSay').textContent = place ? '코드를 보여 주어도 키는 보관함에 남아 있습니다.'
    : ['지금은 나만 보지만, 코드를 보내는 순간 키도 함께 갑니다.', '코드를 도와 달라고 보냈는데 키까지 보냈습니다. 새 키로 바꿔야 합니다.', '오류를 물으려고 코드를 붙여 넣었는데 키까지 들어갔습니다. 새 키로 바꿔야 합니다.'][who];
  $('#hSay').className = `both state ${place ? 'good' : ''}`;
}
onSegment('#hPlace', v => { hard[0] = v; drawHard(); });
onSegment('#hWho', v => { hard[1] = v; drawHard(); });
$('#hard').closest('.scene').addEventListener('steps', e => { hard = [[0, 0], [0, 1], [0, 2], [1, 2], [1, 1]][e.detail]; drawHard(); });

document.querySelectorAll('[data-copy]').forEach(b => b.addEventListener('click', () => copyTo(b, $(`#${b.dataset.copy}`).textContent)));
document.querySelectorAll('.asks .go').forEach(b => b.addEventListener('click', () => copyTo(b, b.previousElementSibling.textContent)));

// 10-3 완성 코드의 화면을 그대로 돌려 보기: AI 대신 미리 준비한 답을 준다
const readyAnswer = '내일 체육 수업은 체육관에서 합니다.\n실내화를 꼭 챙겨 오세요.';
const fakeGoogle = `<script>window.google={script:{run:{withSuccessHandler(f){this.ok=f;return this},withFailureHandler(){return this},askAI(q){[0,1,2,3].forEach(i=>setTimeout(()=>parent.postMessage({askStep:i+1},'*'),i*700));setTimeout(()=>this.ok(q.includes('체육관')?${JSON.stringify(readyAnswer)}:'(연습 화면이라 준비한 답이 없습니다. 실제 웹앱에서는 AI가 답합니다.)'),2400)}}}}</script>`;
// 화면이 보일 때 너비에 맞추어 글자 크기를 정한다
$('#trial').closest('.scene').addEventListener('steps', () => {
  if ($('#trialApp').srcdoc) return;
  $('#trialApp').srcdoc = $('#page').textContent.replace('<head>', `<head><style>${zoom($("#trialApp"), 540)}</style>${fakeGoogle}${forwardKeys}`);
});
addEventListener('message', e => {
  if (e.source !== $('#trialApp').contentWindow || !e.data.askStep) return;
  [...$('#trialLog').children].forEach((li, i) => { li.className = i === e.data.askStep - 1 ? 'now' : i < e.data.askStep ? 'done' : ''; });
});

// 10-3 역할
const roles = [
  ["const ROLE = '';", '내일 체육 수업은 체육관에서 진행될 예정입니다. 원활한 수업 참여를 위해 실내화를 반드시 지참해 주시기 바랍니다. 추가로 편한 복장을 권장하며, 물병을 준비하면 좋습니다. 궁금한 점이 있으면 말씀해 주세요.'],
  ["const ROLE = '너는 학교 안내문을 쉬운 말로 다듬는 편집자야. 세 문장 안으로 답해 줘.';", '내일 체육 수업은 체육관에서 합니다. 실내화를 꼭 챙겨 오세요.'],
  ["const ROLE = '너는 초등학교 1학년 담임이야. 다정하게 한 문장으로 답해 줘.';", '내일은 체육관에서 신나게 뛰어놀 거예요. 실내화를 꼭 가져와요!']
];
function drawRole(v) {
  segment($('#rPick'), v);
  [$('#rCode').textContent, $('#rGot').textContent] = roles[v];
}
onSegment('#rPick', drawRole);
$('#roles10').closest('.scene').addEventListener('steps', e => drawRole(e.detail));
