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
    done = Math.min(e.detail, items.length);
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

// 복사 단추, 고르는 단추, 시트 모양 표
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
const onSegment = (id, act) => $(id).addEventListener('click', e => { if (e.target.dataset.v) act(+e.target.dataset.v); });
// 시트 모양 표: 마지막에 더한 줄을 강조한다
function drawSheet(table, rows, fresh = false) {
  table.replaceChildren(...[['', ...'ABCDEFG'].slice(0, rows[0].length + 1), ...rows.map((r, i) => [i + 1, ...r])].map((cells, i) => {
    const tr = document.createElement('tr');
    if (fresh && i === rows.length) tr.className = 'new';
    tr.append(...cells.map(c => {
      const td = document.createElement('td');
      td.textContent = c;
      return td;
    }));
    return tr;
  }));
}

// 설계 카드: 카드를 고르면 요청문에 그 부분이 들어간다
document.querySelectorAll('.deal').forEach(deal => {
  const cards = [...deal.querySelectorAll('[data-d]')];
  const parts = [...deal.querySelectorAll('.ptext span')];
  let on = new Set();
  const draw = last => {
    cards.forEach((c, i) => c.setAttribute('aria-pressed', on.has(i)));
    parts.forEach((p, i) => { p.hidden = !on.has(i); p.classList.toggle('here', i === last); });
    deal.querySelector('.empty').hidden = on.size > 0;
    const box = deal.querySelector('.ptext');
    if (on.has(last)) box.scrollTop = parts[last].offsetTop - box.offsetTop - 12;
  };
  cards.forEach((c, i) => c.addEventListener('click', () => {
    if (!on.delete(i)) on.add(i);
    draw(i);
  }));
  deal.querySelector('[data-dealcopy]').addEventListener('click', e => copyTo(e.currentTarget, parts.filter(p => !p.hidden).map(p => p.textContent).join('')));
  deal.closest('.scene').addEventListener('steps', e => {
    on = new Set(cards.map((_, i) => i).filter(i => i < e.detail));
    draw(e.detail - 1);
  });
});
