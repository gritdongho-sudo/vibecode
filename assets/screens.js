// 7, 9, 14, 15차시가 함께 쓰는 움직임
// data-at="2": 두 번째 단계부터 보인다. data-at="0-1": 그 사이에만 보인다. class="sw"면 자리까지 없앤다
const within = (rule, n) => { const [a, b] = rule.split('-').map(Number); return n >= a && (b === undefined || n <= b); };
scenes.forEach(scene => scene.addEventListener('steps', e => {
  const n = e.detail;
  scene.querySelectorAll('[data-at]').forEach(x => {
    const ok = within(x.dataset.at, n);
    if (x.classList.contains('sw')) x.hidden = !ok; else x.classList.toggle('off', !ok);
  });
  scene.querySelectorAll('[data-cls]').forEach(x => x.dataset.cls.split(' ').filter(Boolean).forEach(rule => {
    const [name, at] = rule.split('@');
    x.classList.toggle(name, within(at, n));
  }));
  scene.querySelectorAll('[data-down]').forEach(x => { x.scrollTop = n >= +x.dataset.down ? x.scrollHeight : 0; });
  scene.querySelectorAll('.kprompt').forEach(box => {
    const lit = box.querySelector('.lit');
    box.scrollTop = lit ? lit.offsetTop - 12 : 0;
  });
}));
// 화면 속 단추: 제 차례일 때 누르면 다음 단계로 간다
const stepNow = scene => scene.querySelectorAll('[data-step].on').length;
document.querySelectorAll('[data-next]').forEach(b => b.addEventListener('click', () => {
  if (stepNow(b.closest('.scene')) === +b.dataset.next - 1) next();
}));
// 아무 때나 눌러서 그 단계로 간다
document.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => {
  const all = [...b.closest('.scene').querySelectorAll('[data-step]')];
  all.forEach((s, i) => s.classList.toggle('on', i < +b.dataset.go));
  changed();
}));
// 알맞은 칸에 놓기
document.querySelectorAll('.kmatch').forEach(box => {
  const labels = [...box.querySelectorAll('.klabels span')], bins = [...box.querySelectorAll('.kbins button')];
  let n = 0;
  box.closest('.scene').addEventListener('steps', e => {
    n = e.detail;
    labels.forEach((l, i) => { l.classList.toggle('done', i < n); l.classList.toggle('cur', i === n); l.classList.remove('miss'); });
    bins.forEach(b => b.querySelector('ul').replaceChildren(...labels.slice(0, n).filter(l => l.dataset.k === b.dataset.k).map(l => {
      const li = document.createElement('li');
      li.textContent = l.textContent;
      if (l.dataset.why) { const s = document.createElement('small'); s.textContent = l.dataset.why; li.append(s); }
      return li;
    })));
  });
  bins.forEach(b => b.addEventListener('click', () => {
    if (n >= labels.length) return;
    if (labels[n].dataset.k === b.dataset.k) return next();
    labels[n].classList.remove('miss'); void labels[n].offsetWidth; labels[n].classList.add('miss');
  }));
});
// 복사 단추
document.querySelectorAll('[data-copy]').forEach(b => b.addEventListener('click', () => copyTo(b, $(b.dataset.copy).textContent.trim())));
