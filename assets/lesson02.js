const $ = s => document.querySelector(s);

// 뼈대 -> 옷 -> 움직임: 보이는 코드를 그대로 실행한다
const layers = [
`<h1>우리 반 칭찬 게시판</h1>
<p>학생01 스티커 <b>0</b>개 <button>칭찬하기</button></p>
<p>학생02 스티커 <b>0</b>개 <button>칭찬하기</button></p>
<p>학생03 스티커 <b>0</b>개 <button>칭찬하기</button></p>`,
`h1 { background: #0f5a3c; color: white; }
p { background: #eef6f1; padding: 10px; }
button { font-size: 18px; padding: 6px 14px; }`,
`const 버튼들 = document.querySelectorAll('button');
버튼들.forEach(b => b.onclick = () =>
  b.previousElementSibling.textContent++);`];
const codes = document.querySelectorAll('#layers .code');
codes.forEach((c, i) => c.textContent = layers[i]);
const forwardKeys = `<script>addEventListener('keydown',e=>{if(['ArrowRight','ArrowLeft','PageUp','PageDown'].includes(e.key))parent.postMessage({lessonKey:e.key},'*')})</script>`;
$('#layers').addEventListener('steps', e => {
  const n = e.detail;
  $('#layerRun').srcdoc = `<style>html{zoom:${Math.max(1, $('#layerRun').clientWidth / 430)}}${n > 0 ? layers[1] : ''}</style>${layers[0]}${n > 1 ? `<script>${layers[2]}</script>` : ''}${forwardKeys}`;
  $('#layerName').textContent = ['HTML만 있을 때: 눌러도 아무 일이 없다', 'CSS를 더하면: 보기 좋지만 아직 반응이 없다', 'JS까지 더하면: 스티커가 올라간다'][n];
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
