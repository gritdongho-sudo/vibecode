// 설문지: HTML만, CSS 추가, JS 추가
const survey = {
  html: `<h1>체험 활동 신청</h1>
<p>하고 싶은 활동을 고르세요.</p>
<p><label><input type="radio" name="활동"> 책갈피 만들기</label></p>
<p><label><input type="radio" name="활동"> 과학 체험</label></p>
<p><label><input type="radio" name="활동"> 보드게임</label></p>
<button id="제출">제출</button>
<p id="알림"></p>`,
  css: `body{margin:0;padding:14px;background:#eef6f1}h1{margin:0 -14px 14px;padding:14px;background:#0f5a3c;color:white;font-size:22px}label{display:block;background:white;border-radius:8px;padding:9px}p{margin:8px 0}button{background:#0f5a3c;color:white;border:0;border-radius:8px;padding:9px 22px;font-size:15px}#알림{font-weight:700}`,
  js: `제출.onclick = () => {
  알림.textContent = document.querySelector('input:checked') ? '제출했습니다. 고맙습니다!' : '활동을 하나 골라 주세요.';
};`
};
$('#survey').addEventListener('steps', () => document.querySelectorAll('#survey iframe').forEach((frame, i) => {
  if (!frame.srcdoc) frame.srcdoc = `<style>${zoom(frame, 330)}${base}${i > 0 ? survey.css : ''}</style>${survey.html}${i > 1 ? `<script>${survey.js}</script>` : ''}${forwardKeys}`;
}));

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
$('#layers').addEventListener('steps', e => {
  const n = e.detail;
  $('#layerRun').srcdoc = `<style>html{zoom:${Math.max(1, $('#layerRun').clientWidth / 430)}}${n > 0 ? layers[1] : ''}</style>${layers[0]}${n > 1 ? `<script>${layers[2]}</script>` : ''}${forwardKeys}`;
  $('#layerName').textContent = ['HTML만 있을 때: 눌러도 아무 일이 없습니다.', 'CSS를 더하면: 보기 좋지만 아직 반응이 없습니다.', 'JS까지 더하면: 스티커가 올라갑니다.'][n];
});

// 직접 바꿔 보기: 한 부분만 고치고 나머지는 그대로 둔다
const parts = {
  h: `<h1>배드민턴 규칙 퀴즈</h1>
<p>다 풀었으면 제출하세요.</p>
<button id="버튼">제출하기</button>
<p id="안내"></p>`,
  c: `button {
  background: green;
  color: white;
  padding: 10px;
  margin-top: 10px;
}`,
  j: `버튼.onclick = () => {
  안내.textContent = '수고했어요!';
};`
};
document.querySelectorAll('.lab').forEach(lab => {
  const layer = lab.dataset.layer;
  const area = lab.querySelector('textarea');
  const frame = lab.querySelector('iframe');
  const draw = () => {
    const now = { ...parts, [layer]: area.value };
    frame.srcdoc = `<style>${zoom(frame, 330)}${base}button{border:0;border-radius:8px;font-size:18px}${now.c}</style>${now.h}<script>${now.j}</script>${forwardKeys}`;
  };
  area.value = parts[layer];
  area.addEventListener('input', draw);
  lab.querySelector('.reset').addEventListener('click', () => { area.value = parts[layer]; draw(); });
  lab.closest('.scene').addEventListener('steps', draw);
});
