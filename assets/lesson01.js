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
