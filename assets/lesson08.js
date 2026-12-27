const copyTo = async (button, text) => {
  const label = button.textContent;
  try {
    await navigator.clipboard.writeText(text);
    button.textContent = '복사됨';
  } catch {
    button.textContent = '직접 골라 복사하세요';
  }
  setTimeout(() => button.textContent = label, 2000);
};
const segment = (box, value) => box.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === String(value)));

// 8-1 안내문 예시
const sample = `이번 주 안내입니다.

월요일: 교과서 나누어 주기
수요일: 체육복 입고 등교
금요일: 동아리 활동

준비물: 필기도구, 실내화`;
$('#sampleBody').textContent = sample;
$('#copySample').addEventListener('click', e => copyTo(e.currentTarget, sample));

// 8-1 파일 번호 찾기
const sampleId = '1a2B3c4D5e6F7g8H9i0JkLmNoPqRsTuVwXyZ-EXAMPLE';
const findId = text => text.match(/\/d\/([-\w]{20,})/)?.[1] ?? text.trim().match(/^[-\w]{20,}$/)?.[0];
const drawAddress = id => {
  const mark = document.createElement('mark');
  mark.textContent = id;
  $('#address').replaceChildren('https://docs.google.com/document/d/', mark, '/edit');
};
drawAddress(sampleId);
$('#docUrl').addEventListener('input', e => {
  const id = findId(e.target.value);
  $('#docId').textContent = id ?? (e.target.value ? '파일 번호를 찾지 못했습니다. 주소 전체를 붙여 넣으세요' : '주소를 넣으면 여기에 나옵니다');
  drawAddress(id ?? sampleId);
});
$('#idfind').closest('.scene').addEventListener('steps', e => $('#address').classList.toggle('on', e.detail > 0));

// 8-1 공유 범위
const share = { scope: 0, role: 0 };
function drawShare() {
  const { scope, role } = share;
  segment($('#scope'), scope);
  segment($('#role'), role);
  $('#role').querySelectorAll('button').forEach(b => b.disabled = !scope);
  [scope, scope && role > 0, scope && role > 1].forEach((ok, i) => $('#can').children[i].className = ok ? 'yes' : 'no');
  $('#verdict').textContent = !scope ? '내가 초대한 사람만 문서를 열 수 있습니다.'
    : ['누구나 볼 수 있지만 고치지는 못합니다.', '누구나 보고 댓글을 달 수 있습니다. 글은 그대로입니다.', '위험합니다. 링크를 가진 아무나 안내문을 고칠 수 있고, 고친 글이 웹앱에 그대로 나옵니다.'][role];
  $('#verdict').classList.toggle('bad', !!scope && role === 2);
}
$('#scope').addEventListener('click', e => { if (e.target.dataset.v) { share.scope = +e.target.dataset.v; drawShare(); } });
$('#role').addEventListener('click', e => { if (e.target.dataset.v) { share.role = +e.target.dataset.v; drawShare(); } });
$('#share').addEventListener('steps', e => {
  share.scope = e.detail ? 1 : 0;
  share.role = Math.max(0, e.detail - 1);
  drawShare();
});

// 8-2 실제로 쓰는 코드
const gsCode = id => `const DOC_ID = '${id}';

function doGet() {
  return HtmlService.createHtmlOutputFromFile('index')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

function readDoc() {
  const doc = DocumentApp.openById(DOC_ID);
  return {
    title: doc.getName(),
    text: doc.getBody().getText()
  };
}`;
const pageCode = `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8">
<style>
  body { font-family: sans-serif; font-size: 18px;
         line-height: 1.7; max-width: 640px;
         margin: auto; padding: 20px; }
  #text { white-space: pre-wrap; }
</style>
</head>
<body>
<h1 id="title">불러오는 중입니다</h1>
<div id="text"></div>
<script>
  const title = document.getElementById('title');
  const text = document.getElementById('text');
  google.script.run
    .withSuccessHandler(doc => {
      title.textContent = doc.title;
      text.textContent = doc.text;
    })
    .withFailureHandler(error => {
      title.textContent = '문서를 불러오지 못했습니다';
      text.textContent = error.message;
    })
    .readDoc();
</script>
</body>
</html>`;
$('#gs').textContent = gsCode('여기에 파일 번호');
$('#page').textContent = pageCode;
$('#myId').addEventListener('input', e => {
  const id = findId(e.target.value);
  $('#gs').textContent = gsCode(id ?? '여기에 파일 번호');
  $('#idState').textContent = id ? '코드에 넣었습니다' : e.target.value ? '번호를 찾지 못했습니다' : '';
});
document.querySelectorAll('[data-copy]').forEach(b => b.addEventListener('click', () => copyTo(b, $(`#${b.dataset.copy}`).textContent)));

$('#diff').addEventListener('steps', e => $('#spots').textContent = e.detail);
$('#leak').addEventListener('steps', () => $('#leaks').textContent = document.querySelectorAll('#leak .pick.on').length);

// 8-2 틀린 번호 넣어 보기
function tryId(wrong) {
  segment($('#tryId'), wrong ? 1 : 0);
  $('#tryCode').textContent = `const DOC_ID =\n  '${wrong ? sampleId.replace('1a2B', '1a2X') : sampleId}';`;
  const title = document.createElement('h3');
  const body = document.createElement('p');
  body.className = 'lines';
  title.textContent = wrong ? '문서를 불러오지 못했습니다' : '1학년 주간 안내';
  title.className = wrong ? 'no' : '';
  body.textContent = wrong ? '이 번호의 문서를 찾을 수 없습니다.' : sample;
  $('#tryApp').replaceChildren(title, body);
}
$('#tryId').addEventListener('click', e => { if (e.target.dataset.v) tryId(e.target.dataset.v === '1'); });
$('#wrong').addEventListener('steps', e => tryId(e.detail === 1));

// 8-3 문서를 고치고 새로고침하기
const docs = [
  ['1학년 주간 안내', sample],
  ['1학년 주간 안내', `${sample}, 물통`],
  ['1학년 주간 안내', `${sample.replace('월요일: 교과서 나누어 주기\n', '')}, 물통`],
  ['1학년 3월 둘째 주 안내', `${sample.replace('월요일: 교과서 나누어 주기\n', '')}, 물통`]
];
const setDoc = ([title, body]) => { $('#docTitle').value = title; $('#docBody').value = body; };
const setApp = ([title, body]) => { $('#appTitle').textContent = title; $('#appBody').textContent = body; };
function drawState(fresh) {
  const same = $('#docTitle').value === $('#appTitle').textContent && $('#docBody').value === $('#appBody').textContent;
  $('#syncState').textContent = !same ? '문서가 바뀌었습니다. 웹앱은 아직 그대로입니다. 새로고침을 눌러 보세요.'
    : fresh ? '웹앱이 문서를 새로 읽어 왔습니다. 두 내용이 같습니다.' : '두 내용이 같습니다. 왼쪽 문서를 고쳐 보세요.';
  $('#syncState').className = `both state ${same ? 'good' : ''}`;
}
$('#sync').addEventListener('steps', e => {
  setDoc(docs[Math.ceil(e.detail / 2)]);
  setApp(docs[Math.floor(e.detail / 2)]);
  drawState(e.detail > 0);
});
['#docTitle', '#docBody'].forEach(id => $(id).addEventListener('input', () => drawState(false)));
$('#refresh').addEventListener('click', () => { setApp([$('#docTitle').value, $('#docBody').value]); drawState(true); });
