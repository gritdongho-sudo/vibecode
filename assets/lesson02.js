const $ = s => document.querySelector(s);

// 뼈대 -> 옷 -> 움직임: 보이는 코드를 그대로 실행한다
const layers = [
`<h1>오늘의 퀴즈</h1>
<p>6인제 배구에서 한 팀은 몇 명이 뛸까요?</p>
<button>5명</button> <button>6명</button>
<p id="답"></p>`,
`body { text-align: center; background: #eef6f1; }
h1 { color: #0f5a3c; }
button { font-size: 24px; padding: 8px 24px; }`,
`document.querySelectorAll('button').forEach(b =>
  b.onclick = () => 답.textContent =
    b.textContent === '6명' ? '정답!' : '다시 생각!'
);`];
const codes = document.querySelectorAll('#layers .code');
codes.forEach((c, i) => c.textContent = layers[i]);
const forwardKeys = `<script>addEventListener('keydown',e=>{if(['ArrowRight','ArrowLeft','PageUp','PageDown'].includes(e.key))parent.postMessage({lessonKey:e.key},'*')})</script>`;
$('#layers').addEventListener('steps', e => {
  const n = e.detail;
  $('#layerRun').srcdoc = `<style>html{zoom:${Math.max(1, $('#layerRun').clientWidth / 430)}}${n > 0 ? layers[1] : ''}</style>${layers[0]}${n > 1 ? `<script>${layers[2]}</script>` : ''}${forwardKeys}`;
  $('#layerName').textContent = ['HTML만 있을 때: 내용은 있지만 밋밋하다', 'CSS를 더하면: 보기 좋아진다', 'JS까지 더하면: 버튼이 반응한다'][n];
});

const blank = $('#subject').textContent;
$('#subjectInput').addEventListener('input', e => $('#subject').textContent = e.target.value.trim() || blank);

$('#copy').addEventListener('click', async e => {
  const button = e.currentTarget;
  const text = [...document.querySelectorAll('.ask q')].map(q => q.textContent.trim()).join('\n');
  try {
    await navigator.clipboard.writeText(text);
    button.textContent = '복사됨';
  } catch {
    button.textContent = '복사가 막혀 있습니다. 직접 선택해 복사하세요';
  }
  setTimeout(() => button.textContent = '요청서 복사', 2500);
});

const openFile = () => { if (!$('#opened').classList.contains('on')) next(); };
$('#file').addEventListener('dblclick', openFile);
$('#file').addEventListener('keydown', e => { if (e.key === 'Enter') openFile(); });
$('#desk').addEventListener('steps', e => { if (e.detail && !$('#openedRun').src) $('#openedRun').src = '../demo/02/quiz.html'; });
