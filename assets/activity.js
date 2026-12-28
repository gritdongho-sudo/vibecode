// 여러 차시가 함께 쓰는 활동
const $ = s => document.querySelector(s);
const forwardKeys = `<script>addEventListener('keydown',e=>{if(['ArrowRight','ArrowLeft','PageUp','PageDown'].includes(e.key))parent.postMessage({lessonKey:e.key},'*')})</script>`;
const base = 'body{font-family:"Malgun Gothic","Apple SD Gothic Neo",sans-serif}';
const zoom = (frame, width) => `html{zoom:${Math.max(1, frame.clientWidth / width)}}`;

const picture = name => {
  const box = document.createElement('template');
  box.innerHTML = name ? `<svg class="pic" viewBox="0 0 120 120" aria-hidden="true"><use href="#p-${name}"/></svg>` : '';
  return box.content;
};

// 찾기 놀이: 맞는 칸을 누르거나 방향키를 누르면 다음 문제로 간다
document.querySelectorAll('.sort').forEach(sort => {
  const items = sort.dataset.items.split('|').map(x => x.split('~'));
  const card = sort.querySelector('.card');
  const bins = [...sort.querySelectorAll('[data-bin]')];
  let done = 0;
  sort.closest('.scene').addEventListener('steps', e => {
    done = e.detail;
    bins.forEach(bin => bin.nextElementSibling.replaceChildren(...items.slice(0, done)
      .filter(([kind]) => kind === bin.dataset.bin)
      .map(([, text, pic]) => {
        const li = document.createElement('li');
        li.append(picture(pic), text);
        if (text === items[done - 1][1]) li.className = 'new';
        return li;
      })));
    card.querySelector('p').textContent = done < items.length ? items[done][1] : '모두 찾았습니다!';
    card.querySelector(':scope > .pic')?.remove();
    card.prepend(picture(done < items.length ? items[done][2] : items[0][2] && 'check'));
    card.querySelector('.left').textContent = `${Math.min(done + 1, items.length)} / ${items.length}`;
    card.classList.remove('miss');
    card.classList.toggle('finish', done === items.length);
  });
  bins.forEach(bin => bin.addEventListener('click', () => {
    if (done === items.length) return;
    if (items[done][0] === bin.dataset.bin) return next();
    card.classList.remove('miss');
    void card.offsetWidth;
    card.classList.add('miss');
  }));
});

document.querySelectorAll('.asks .go').forEach(button => button.addEventListener('click', async () => {
  const q = button.previousElementSibling;
  try {
    await navigator.clipboard.writeText(q.textContent);
    button.textContent = '복사됨';
  } catch {
    getSelection().selectAllChildren(q);
    button.textContent = 'Ctrl+C';
  }
  setTimeout(() => button.textContent = '복사', 2000);
}));
