// <p class="genko" data-cols="9">글</p> : 줄을 나눌 곳에는 | 를 넣는다
document.querySelectorAll('.genko').forEach(el => {
  const text = el.textContent.trim();
  const rows = text.split('|').map(row => [...row.trim()]);
  const cols = Math.max(+el.dataset.cols || 0, ...rows.map(r => r.length));
  el.style.setProperty('--n', cols);
  el.setAttribute('role', 'img');
  el.setAttribute('aria-label', text.replaceAll('|', ' '));
  el.replaceChildren(...rows.map(row => {
    const line = document.createElement('span');
    for (let i = 0; i < cols; i++) {
      const cell = document.createElement('i');
      cell.textContent = row[i] ?? '';
      line.append(cell);
    }
    return line;
  }));
});
