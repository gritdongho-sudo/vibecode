const $ = s => document.querySelector(s);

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

const drawStyle = '<style>html{zoom:1.8}@media(max-width:400px){html{zoom:1}}body{font-family:"Malgun Gothic",sans-serif;padding:8px}</style>';
const drawPage = () => $('#drawn').srcdoc = drawStyle + $('#source').value;
$('#source').addEventListener('input', drawPage);
drawPage();
