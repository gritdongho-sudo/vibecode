// 7쪽 적는 대로 미리보기가 바뀐다
[['iN', 'hN'], ['iG', 'hG'], ['iI', 'hI'], ['iL0', 'hL0'], ['iL1', 'hL1'], ['iL2', 'hL2']].forEach(([from, to]) =>
  $('#' + from).addEventListener('input', e => { $('#' + to).textContent = e.target.value; }));
