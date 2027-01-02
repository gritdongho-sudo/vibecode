// 연습 화면에 쓰는 짧은 안내문
const sample = `■ 이번 주 일정
월요일: 1교시에 새 교과서를 나누어 줍니다.
수요일: 체육복을 입고 등교합니다.
금요일: 5, 6교시는 동아리 활동 시간입니다.

■ 준비물
필기도구, 학생증, 농구공`;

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
  $('#docId').textContent = id ?? (e.target.value ? '파일 번호를 찾지 못했습니다. 주소 전체를 붙여 넣으세요.' : '주소를 넣으면 여기에 나옵니다.');
  drawAddress(id ?? sampleId);
  useId(id);
});
$('#idfind').closest('.scene').addEventListener('steps', e => $('#address').classList.toggle('on', e.detail > 0));

// 8쪽에 넣은 번호를 13쪽 프롬프트에도 넣는다
const askText = $('#ask8').textContent;
function useId(id) {
  $('#ask8').textContent = id ? askText.replace('[파일 번호]', id) : askText;
}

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
