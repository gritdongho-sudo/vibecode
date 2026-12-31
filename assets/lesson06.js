// 6-2 무엇을 저장할지 고르기
const columns = ['제출 시각', '이름', '학번', '점수', '틀린 문제', '걸린 시간'];
const samples = [['오전 9:12', '학생01', '30101', '4', '2', '83초'], ['오전 9:13', '학생02', '30102', '5', '없음', '71초']];
let picked = [];
function drawColumns() {
  $('#cols').querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-pressed', picked.includes(i)));
  const on = columns.map((_, i) => i).filter(i => picked.includes(i));
  drawSheet($('#colSheet'), on.length ? [columns, ...samples].map(row => on.map(i => row[i])) : [['저장할 것을 골라 주세요']]);
  $('#colAsk').textContent = `기록 항목: ${on.map(i => columns[i]).join(', ') || '아직 없음'}`;
}
onSegment('#cols', v => {
  picked = picked.includes(v) ? picked.filter(x => x !== v) : [...picked, v];
  drawColumns();
});
$('#pickcols').addEventListener('steps', e => { picked = [0, 1, 3, 4, 5].slice(0, 2 + e.detail); drawColumns(); });

// 6-2 요청문
const appName = $('#appName').textContent;
$('#appInput').addEventListener('input', e => { $('#appName').textContent = e.target.value.trim() || appName; });
$('#copyPrompt').addEventListener('click', e => copyTo(e.currentTarget, $('#ptext').textContent));
$('#prompt').addEventListener('steps', e => $('#ptext').querySelectorAll('span').forEach((part, i) => {
  part.classList.toggle('here', i === e.detail - 1);
  if (i === Math.max(0, e.detail - 1)) $('#ptext').scrollTop = part.offsetTop - $('#ptext').offsetTop - 12;
}));

// 6-2 코드에 적힌 이름과 파일 이름 맞추기
const fileNames = ['index', 'quiz'];
let naming = [0, 0];
function drawNaming() {
  const [code, file] = naming.map(i => fileNames[i]);
  segment($('#nameA'), naming[0]);
  segment($('#nameB'), naming[1]);
  const mark = document.createElement('mark');
  mark.textContent = code;
  $('#nameCode').replaceChildren("HtmlService\n  .createHtmlOutputFromFile('", mark, "')");
  $('#nameFile').textContent = `${file}.html`;
  const same = code === file;
  $('#nameFile').classList.toggle('miss', !same);
  $('#nameSay').textContent = !same ? `화면이 열리지 않습니다. 코드는 ${code} 파일을 찾는데 ${file} 파일만 있습니다.`
    : code === 'index' ? '화면이 열립니다. 두 이름이 같습니다.' : '화면이 열립니다. index가 아니어도 두 이름이 같으면 됩니다.';
  $('#nameSay').className = `both state ${same ? 'good' : ''}`;
}
onSegment('#nameA', v => { naming[0] = v; drawNaming(); });
onSegment('#nameB', v => { naming[1] = v; drawNaming(); });
$('#naming').closest('.scene').addEventListener('steps', e => { naming = [[0, 0], [0, 1], [1, 1], [0, 0]][e.detail]; drawNaming(); });

document.querySelectorAll('[data-copy]').forEach(b => b.addEventListener('click', () => copyTo(b, $(`#${b.dataset.copy}`).textContent)));
document.querySelectorAll('.asks .go').forEach(b => b.addEventListener('click', () => copyTo(b, b.previousElementSibling.textContent)));

// 6-2 완성 코드를 그대로 돌려 보기: 구글 대신 강의 화면이 결과를 받는다
const fakeGoogle = `<script>window.google={script:{run:{withSuccessHandler(f){this.ok=f;return this},withFailureHandler(){return this},saveResult(r){parent.postMessage({saved:r},'*');setTimeout(()=>this.ok('기록이 저장되었습니다'),600)}}}}</script>`;
$('#trialApp').srcdoc = $('#page').textContent.replace('<head>', `<head>${fakeGoogle}${forwardKeys}`);
const heads = ['제출 시각', '이름', '점수', '틀린 문제', '걸린 시간'];
let records = [['오전 9:12', '학생01', 4, '2', '83초']];
const drawRecords = fresh => drawSheet($('#trialSheet'), [heads, ...records.slice(-5)], fresh);
drawRecords(false);
addEventListener('message', e => {
  if (e.source !== $('#trialApp').contentWindow || !e.data.saved) return;
  const { name, score, wrong, seconds } = e.data.saved;
  const time = new Date().toLocaleTimeString('ko-KR', { hour: 'numeric', minute: '2-digit' });
  records.push([time, name, score, wrong, `${seconds}초`]);
  drawRecords(true);
  $('#trialSay').textContent = `${name}의 결과가 맨 아래에 쌓였습니다. 앞의 기록은 그대로입니다.`;
});

// 6-3 배포 순서
const row = (name, value, on) => `<p class="row${on ? ' here' : ''}"><span>${name}</span><b>${value}</b></p>`;
const dialog = (at) => `<div class="dialog"><h3>새 배포</h3>${row('유형', at < 2 ? '고르세요' : '웹 앱', at === 2)}${at > 2 ? row('실행하는 사람', '나', at === 3) : ''}${at > 3 ? row('볼 수 있는 사람', '모든 사용자', at === 4) : ''}</div>`;
$('#deploy').addEventListener('steps', e => {
  const at = e.detail;
  $('#deployMock').innerHTML = `<p class="tools"><span>저장</span><span>실행</span><span class="main${at < 2 ? ' here' : ''}">배포</span></p>`
    + (at === 1 ? '<ul class="menu"><li class="here">새 배포</li><li>배포 관리</li><li>배포 테스트</li></ul>' : '')
    + (at > 1 && at < 5 ? dialog(at) : '')
    + (at === 5 ? '<div class="dialog"><h3>배포했습니다.</h3><p>웹 앱 주소</p><p class="address">https://script.google.com/macros/s/.../exec</p></div>' : '');
});

// 6-3 볼 수 있는 사람
function drawAccess(v) {
  segment($('#who'), v);
  [['#aMe', true], ['#aLogin', v > 0], ['#aPhone', v > 1]].forEach(([id, ok]) => {
    $(id).classList.toggle('dim', !ok);
    $(`${id} span`).textContent = ok ? '열립니다.' : '안 열립니다.';
    $(`${id} span`).className = ok ? 'yes' : 'no';
  });
  $('#whoSay').textContent = ['만든 사람만 엽니다. 혼자 시험할 때 고릅니다.', '로그인해야 열립니다. 로그인하지 않은 학생은 막힙니다.', '주소를 아는 사람은 누구나 엽니다. 그래서 화면에 개인정보를 띄우지 않습니다.'][v];
}
onSegment('#who', drawAccess);
$('#access').addEventListener('steps', e => drawAccess(e.detail));

// 6-3 새 버전
const names = ['배드민턴 규칙 퀴즈', '배드민턴 규칙 퀴즈 2탄'];
let ver = { code: 0, live: 0, seen: 0 };
function drawVersion(say) {
  $('#verCode').textContent = `<h1>${names[ver.code]}</h1>`;
  $('#verApp').textContent = names[ver.seen];
  $('#verEdit').disabled = ver.code === 1;
  $('#verDeploy').disabled = ver.live === ver.code;
  $('#verSay').textContent = say;
  $('#verSay').className = `both state ${ver.seen === ver.code ? 'good' : ''}`;
}
const says = {
  start: '제목을 고치고 저장해 보세요.',
  edit: '저장했습니다. 학생이 새로고침하면 바뀔까요?',
  old: '그대로입니다. 저장만 해서는 학생 화면이 바뀌지 않습니다.',
  deploy: '새 버전으로 배포했습니다. 이제 학생 화면을 새로고침해 보세요.',
  fresh: '바뀌었습니다. 주소는 그대로입니다.'
};
$('#verEdit').addEventListener('click', () => { ver.code = 1; drawVersion(says.edit); });
$('#verDeploy').addEventListener('click', () => { ver.live = ver.code; drawVersion(says.deploy); });
$('#verReload').addEventListener('click', () => {
  ver.seen = ver.live;
  drawVersion(!ver.code ? says.start : ver.live ? says.fresh : says.old);
});
$('#version').closest('.scene').addEventListener('steps', e => {
  const [code, live, seen, say] = [[0, 0, 0, 'start'], [1, 0, 0, 'edit'], [1, 0, 0, 'old'], [1, 1, 0, 'deploy'], [1, 1, 1, 'fresh']][e.detail];
  ver = { code, live, seen };
  drawVersion(says[say]);
});
