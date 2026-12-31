// 오류를 일부러 넣은 작은 앱
const apps = {
  dead: `<h1>출석 확인</h1><p>버튼을 누르면 '출석했습니다'가 나와야 합니다.</p><button id="출석">출석하기</button><p id="알림"></p>`,
  timer: `<h1>10초 타이머</h1><p id="초" style="font-size:52px;font-weight:700;margin:6px 0">0</p><button onclick="this.disabled=true;setInterval(()=>{if(초.textContent<10)초.textContent++},1000)">시작</button>`,
  sort: `<h1>점수 정렬</h1><p id="점수" style="font-size:30px;font-weight:700">100, 95, 9, 80</p><button onclick="점수.textContent=[100,95,9,80].sort().reverse().join(', ')">높은 순서로 정렬</button>`
};
const appStyle = (frame, width = 380) => `<style>${zoom(frame, width)}${base}body{padding:10px 14px}h1{font-size:24px}button{font:inherit;font-size:17px;padding:9px 18px;border:0;border-radius:8px;background:#17211c;color:white}button:disabled{opacity:.4}</style>`;
document.querySelectorAll('[data-app]').forEach(frame => frame.closest('.scene').addEventListener('steps', () => {
  if (frame.clientWidth && !frame.srcdoc) frame.srcdoc = appStyle(frame) + apps[frame.dataset.app] + forwardKeys;
}));

const copyText = (button, text) => button.addEventListener('click', async () => {
  const label = button.textContent;
  try {
    await navigator.clipboard.writeText(text().textContent);
    button.textContent = '복사됨';
  } catch {
    getSelection().selectAllChildren(text());
    button.textContent = 'Ctrl+C를 누르세요';
  }
  setTimeout(() => button.textContent = label, 2000);
});
copyText($('#copy'), () => $('#message'));
copyText($('#copy2'), () => $('#full-report'));

const writeMessage = () => $('#message').textContent =
  `내가 한 일: ${$('#did').value}\n기대한 결과: ${$('#hoped').value}\n실제 결과: ${$('#got').value}\n다른 기능은 그대로 두고 이 부분만 고쳐 줘.`;
['#did', '#hoped', '#got'].forEach(id => $(id).addEventListener('input', writeMessage));
writeMessage();

$('#puzzle').addEventListener('steps', e => {
  $('.slot').classList.toggle('out', e.detail > 0);
  $('.slot').classList.toggle('in', e.detail > 1);
});

// 바꿔 끼우기 실습: 방향키를 누르거나 버튼을 누르거나 코드를 직접 고친다
const board = (more = '', click = 'onclick') => `<h1>점수판</h1>
<p>점수: <b id="점수">0</b></p>
<button id="더하기">1점 더하기</button>
<button id="지우기">처음으로</button>
${more}<script>
더하기.${click} = () => 점수.textContent++;
지우기.onclick = () => 점수.textContent = 0;
</script>`;
const patches = {
  swap: { start: board('', 'onclik'), was: '더하기.onclik =', to: '더하기.onclick =', line: '더하기.onclik = () => 점수.textContent++;', bad: '1점 더하기를 눌러도 반응이 없습니다.', good: '고쳐졌습니다. 1점 더하기를 눌러 보세요.' },
  cut: { start: board('<button>처음으로</button>\n'), was: '<button>처음으로</button>\n', to: '', line: '<button>처음으로</button>', bad: '처음으로 버튼이 두 개입니다.', good: '고쳐졌습니다. 버튼이 하나만 남았습니다.' },
  add: { start: board(), was: '1점 더하기</button>\n', to: '1점 더하기</button>\n<button onclick="점수.textContent--">1점 빼기</button>\n', line: '<button id="더하기">1점 더하기</button>', bad: '점수를 뺄 수 없습니다.', good: '새 기능이 들어갔습니다. 1점 빼기를 눌러 보세요.' }
};
document.querySelectorAll('.patch').forEach(box => {
  const kind = box.dataset.kind;
  const patch = patches[kind];
  const area = box.querySelector('textarea');
  const frame = box.querySelector('iframe');
  const state = box.querySelector('.state');
  const fixed = () => kind === 'add' ? area.value.includes('점수.textContent--') : !area.value.includes(patch.line);
  const draw = () => {
    frame.srcdoc = appStyle(frame, 470) + '<style>body{margin:0;padding:5px 12px}h1{font-size:19px;margin:0}p{margin:5px 0 8px}</style>' + area.value + forwardKeys;
    state.textContent = fixed() ? patch.good : patch.bad;
    state.classList.toggle('good', fixed());
  };
  const apply = () => { if (!fixed()) area.value = area.value.replace(patch.was, patch.to); };
  area.value = patch.start;
  area.addEventListener('input', draw);
  box.querySelector('.reset').addEventListener('click', resetSteps);
  box.querySelector('.find').addEventListener('click', () => {
    const at = area.value.indexOf(patch.line);
    if (at < 0) return;
    area.focus();
    area.setSelectionRange(at, at + patch.line.length);
  });
  box.querySelector('.apply').addEventListener('click', () => {
    if (!box.querySelector('[data-step].on')) next();
    else { apply(); draw(); }
  });
  box.closest('.scene').addEventListener('steps', e => {
    if (e.detail) apply(); else area.value = patch.start;
    draw();
  });
});

// 연습용 앱에서 실제로 난 오류를 받아 적는다
const logs = $('#console');
$('#watch').addEventListener('steps', () => {
  $('#broken').src = '../demo/04/broken.html';
  logs.innerHTML = '<li class="empty">아직 오류가 없습니다. 왼쪽에서 제출하기를 눌러 보세요.</li>';
});
addEventListener('message', e => {
  if (e.source !== $('#broken').contentWindow || typeof e.data?.appError !== 'string') return;
  logs.querySelector('.empty')?.remove();
  const li = document.createElement('li');
  li.textContent = e.data.appError;
  const at = document.createElement('small');
  at.textContent = `broken.html, ${Number(e.data.line)}번째 줄`;
  li.append(at);
  logs.append(li);
});
