// 6쪽 네 칸에 적는 대로 프롬프트가 바뀐다
[0, 1, 2, 3].forEach(i => $('#v' + i).addEventListener('input', e => { $('#o' + i).textContent = e.target.value; }));
// 17쪽 점검표: 줄 빼기와 복사
$('#cl').addEventListener('click', e => {
  if (e.target.tagName !== 'BUTTON') return;
  const out = e.target.parentElement.classList.toggle('out');
  e.target.textContent = out ? '넣기' : '빼기';
});
$('#clcopy').addEventListener('click', e => copyTo(e.currentTarget, [
  ...[...document.querySelectorAll('#cl li:not(.out) span')].map(x => x.textContent),
  ...[...document.querySelectorAll('.own')].map(x => x.value.trim()).filter(Boolean)
].map(x => '□ ' + x).join('\n')));
