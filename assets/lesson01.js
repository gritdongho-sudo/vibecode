const $ = s => document.querySelector(s);

// 말 -> 코드 -> 화면: 보이는 코드를 그대로 실행한다
const talks = [
`<button onclick="칭찬.textContent = '참 잘했어요'">
  눌러 보세요
</button>
<p id="칭찬"></p>`,
`<p id="초">10</p>
<button onclick="
  this.disabled = true;
  setInterval(() => {
    if (초.textContent > 0) 초.textContent--;
  }, 1000)">시작</button>`,
`<p id="날짜"></p>
<script>
  날짜.textContent =
    new Date().toLocaleDateString('ko-KR');
</script>`];
const frameStyle = `<style>body{margin:0;height:100vh;display:flex;flex-direction:column;gap:min(5vw,6vh);align-items:center;justify-content:center;font:700 max(18px,min(8vw,16vh)) "Malgun Gothic",sans-serif;color:#17211c}p{margin:0;min-height:1.4em}button{font:inherit;font-size:.8em;padding:.5em 1em;border:0;border-radius:.4em;background:#17211c;color:#fff}button:disabled{opacity:.4}</style>`;
const forwardKeys = `<script>addEventListener('keydown',e=>{if(['ArrowRight','ArrowLeft','PageUp','PageDown'].includes(e.key))parent.postMessage({lessonKey:e.key},'*')})</script>`;
let talk = 0;
const talkButtons = [...document.querySelectorAll('.say button')];
$('#trans').addEventListener('steps', e => {
  $('#code').textContent = talks[talk];
  $('#run').srcdoc = e.detail > 1 ? frameStyle + talks[talk] + forwardKeys : '';
  $('#translate').textContent = ['통역하기', '화면 보기', '통역 완료'][e.detail];
  $('#translate').disabled = e.detail > 1;
});
talkButtons.forEach((b, i) => b.addEventListener('click', () => {
  talk = i;
  talkButtons.forEach(x => x.setAttribute('aria-pressed', x === b));
  resetSteps();
}));
$('#translate').addEventListener('click', next);

// 대화로 앱 고치기
const requests = [...document.querySelectorAll('.turn .me')].map(m => m.textContent);
$('#chat').addEventListener('steps', e => {
  const n = e.detail;
  $('#draft').textContent = requests[n] ?? '세 번의 요청으로 앱이 완성되었습니다.';
  $('#send').hidden = n === requests.length;
  $('#blank').hidden = n > 0;
  $('#pick').hidden = n === 0;
  if (n) $('#pick').src = `../demo/01/pick-${n}.html`;
  $('.log').scrollTop = 1e6;
});
$('#send').addEventListener('click', next);

$('#copy').addEventListener('click', async e => {
  const button = e.currentTarget;
  try {
    await navigator.clipboard.writeText($('#prompt').textContent.trim());
    button.textContent = '복사됨';
  } catch {
    getSelection().selectAllChildren($('#prompt'));
    button.textContent = 'Ctrl+C를 누르세요';
  }
  setTimeout(() => button.textContent = '요청 문장 복사', 2000);
});

$('#privacy').addEventListener('steps', () => {
  $('#found').textContent = document.querySelectorAll('.letter .pick.on').length;
});

function roster() {
  $('#roster').innerHTML = [1, 2, 3, 4, 5].map(n =>
    `<tr><td>${n}</td><td>학생0${n}</td><td>000-0000-000${n}</td><td>${60 + Math.floor(Math.random() * 41)}</td></tr>`).join('');
}
roster();
$('#again').addEventListener('click', roster);

const press = (box, v) => box.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.v === v));

// 모델 고르기
const models = [
  ['refresh', 'Gemini가 알아서 고릅니다.', '처음 시작할 때 알맞습니다.', '무료 계정은 자동만 쓸 수 있습니다.'],
  ['play', '속도와 성능이 고르게 좋습니다.', '뽑기, 타이머처럼 간단한 앱에 알맞습니다.', 'Google AI Plus부터 고를 수 있습니다.'],
  ['eye', '더 깊이 따져 봅니다.', '화면이 여러 개인 앱이나 까다로운 오류에 알맞습니다.', 'Google AI Pro부터 고를 수 있습니다.'],
  ['star', '가장 어려운 코딩을 맡습니다.', '여러 기능이 얽힌 큰 앱에 알맞습니다.', 'Google AI Ultra에서 고를 수 있습니다.']
];
function drawModel(v) {
  press($('#mdPick'), v);
  $('#mdPic').innerHTML = `<svg class="pic" viewBox="0 0 120 120" aria-hidden="true"><use href="#p-${models[v][0]}"/></svg>`;
  $('#mdWhat').textContent = models[v][1];
  $('#mdFit').textContent = models[v][2];
  $('#mdPlan').textContent = models[v][3];
}
$('#mdPick').addEventListener('click', e => { if (e.target.dataset.v) drawModel(+e.target.dataset.v); });
$('#model01').closest('.scene').addEventListener('steps', e => drawModel(e.detail));

// Canvas를 켜기 전과 켠 뒤: 보이는 코드를 그대로 실행한다
const pickCode = `<p id="번호">?</p>
<button onclick="
  번호.textContent =
    Math.ceil(Math.random() * 25)
">뽑기</button>`;
$('#cvCode').textContent = pickCode;
function showCanvas(v) {
  press($('#cvTabs'), v);
  $('#cvRun').hidden = v !== 0;
  $('#cvCode').hidden = v === 0;
}
$('#canvas01').closest('.scene').addEventListener('steps', e => {
  const n = e.detail;
  $('#cvChip').hidden = n === 0;
  $('#cvGo').textContent = ['+ 눌러서 Canvas 켜기', '다시 보내기', '앱이 나왔습니다.'][n];
  $('#cvGo').disabled = n > 1;
  $('#cvTitle').textContent = n > 1 ? 'Canvas' : '대화창: 코드만 나올 수 있습니다.';
  $('#cvTabs').hidden = n < 2;
  $('#cvRun').srcdoc = n > 1 ? frameStyle + pickCode + forwardKeys : '';
  showCanvas(n > 1 ? 0 : 1);
});
$('#cvGo').addEventListener('click', next);
$('#cvTabs').addEventListener('click', e => { if (e.target.dataset.v) showCanvas(+e.target.dataset.v); });
