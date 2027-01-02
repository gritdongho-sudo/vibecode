const names = '가온 나래 다온 가람 누리 다솜 도담 두리 라미 미르 바다 보람 산들 새롬 슬기 아라 여울 이든 초롱 하늘'.split(' ');
const roster = names.map((name, i) => [i + 1, name]);
// 모둠은 1모둠부터 5모둠까지 다섯 명씩 건너뛰며 나눈다
const groups = [1, 2, 3, 4, 5].flatMap(g => names.filter((_, i) => i % 5 === g - 1).map(name => [g, name]));
const headings = { 명단: ['번호', '이름'], 기록: ['시각', '이름', '내용'], 모둠: ['모둠', '이름'] };
const note = '모둠 발표를 맡아 실험 결과를 설명함';

document.querySelectorAll('[data-next]').forEach(button => {
  button.addEventListener('click', () => next());
  button.closest('.scene').addEventListener('steps', e => button.classList.toggle('gone', e.detail > 0));
});

// 긴 표는 가운데 줄을 줄여 첫 줄과 마지막 줄이 함께 보이게 한다
function drawTab(table, tab, rows, fresh, top = 4) {
  const all = [headings[tab], ...rows].map((cells, i) => [i + 1, ...cells]);
  const shown = all.length > top + 2 ? [...all.slice(0, top), null, ...all.slice(-2)] : all;
  table.replaceChildren(...[['', ...'ABC'.slice(0, headings[tab].length)], ...shown].map((cells, i) => {
    const tr = document.createElement('tr');
    if (fresh && i === shown.length) tr.className = 'new';
    if (!cells) {
      tr.className = 'skip';
      const td = document.createElement('td');
      td.colSpan = headings[tab].length + 1;
      td.textContent = '⋮';
      tr.append(td);
      return tr;
    }
    tr.append(...cells.map((c, n) => {
      const td = document.createElement('td');
      td.textContent = c;
      if (n === 3) td.className = 'wrap7';
      return td;
    }));
    return tr;
  }));
}
function book(scene, rowsOf, top) {
  let tab = '명단';
  const tabs = scene.querySelector('.tabs7');
  const open = tabs.matches('.seg');
  const draw = (name = tab, fresh = false) => {
    tab = name;
    tabs.replaceChildren(...Object.keys(headings).map(n => {
      const b = document.createElement(open ? 'button' : 'span');
      b.textContent = n;
      if (open) b.setAttribute('aria-pressed', n === tab);
      else if (n === tab) b.setAttribute('aria-current', 'true');
      if (open) b.addEventListener('click', () => draw(n));
      return b;
    }));
    drawTab(scene.querySelector('.book7 table'), tab, rowsOf(tab), fresh, top);
    const box = scene.querySelector('.book7 > div');
    box.scrollTop = fresh ? box.scrollHeight : 0;
  };
  return draw;
}

// 1. 주소에서 번호 찾기, 사본 만들기
$('#find7').addEventListener('steps', e => $('#link7').classList.toggle('on', e.detail > 0));
const copyBook = book($('#copy7'), tab => ({ 명단: roster, 기록: [], 모둠: groups })[tab]);
$('#copy7').addEventListener('steps', e => {
  $('#copy7 .ask7').hidden = e.detail > 0;
  $('#copy7 .title7').innerHTML = e.detail > 1 ? '우리 반 기록' : '우리 반 기록<mark>의 사본</mark>';
  copyBook('명단');
});

// 1, 2. 내 파일 번호: 한 번 넣으면 요청문까지 이어진다
const original = '1_RE9BrXEwGrXDe4Z9bQIscZ6hM9B9DmbBqO10FgmtOQ';
const practice = '1a2B3c4D5e6F7g8H9i0JkLmNoPqRsTuVwXyZ-EXAMPLE';
const findId = text => text.match(/\/d\/([-\w]{20,})/)?.[1] ?? text.trim().match(/^[-\w]{20,}$/)?.[0] ?? '';
let mine = '';
const problem = text => findId(text) === original ? '원본 시트의 번호입니다. 내 사본의 주소를 넣으세요.'
  : text && !findId(text) ? '번호를 찾지 못했습니다. 주소 전체를 붙여 넣으세요.' : '';
function drawMine(demo) {
  const text = $('#url7').value;
  const bad = problem(text);
  const id = bad ? '' : findId(text) || (demo ? practice : '');
  $('#id7').textContent = id;
  $('#idCopy').disabled = !id || id === practice;
  $('#idSay').textContent = bad || (!id ? '주소를 넣으면 파일 번호만 나옵니다.' : id === practice ? '파일 번호 (연습용 번호입니다)' : '파일 번호');
}
function drawPrompt(demo) {
  const text = $('#num7').value;
  const bad = problem(text);
  const id = bad ? '' : findId(text) || (demo ? practice : '');
  $('#inPrompt').textContent = id || '[파일 번호]';
  $('#numSay').textContent = bad || (id === practice ? '연습용 번호입니다.' : id ? '프롬프트에 넣었습니다.' : '');
}
$('#url7').addEventListener('input', async () => {
  drawMine();
  mine = problem($('#url7').value) ? '' : findId($('#url7').value);
  $('#num7').value = mine;
  if (!mine) return;
  try {
    await navigator.clipboard.writeText(mine);
    $('#idSay').textContent = '파일 번호를 복사했습니다.';
  } catch { /* 브라우저가 막으면 번호 복사 단추를 누른다 */ }
});
$('#idCopy').addEventListener('click', e => copyTo(e.currentTarget, $('#id7').textContent));
$('#num7').addEventListener('input', () => drawPrompt());
$('#mine7').addEventListener('steps', e => drawMine(e.detail > 0));
$('#ask7').addEventListener('steps', e => drawPrompt(e.detail > 0));
$('#copy1').addEventListener('click', e => copyTo(e.currentTarget, $('#prompt1').textContent.replace(practice, '[파일 번호]')));
$('#copy2').addEventListener('click', e => copyTo(e.currentTarget, $('#prompt2').textContent));

// 2. 앱스크립트 연습 화면
const gs = `const FILE_ID = '내 파일 번호';

function readStudents() {
  return SpreadsheetApp.openById(FILE_ID)
    .getSheetByName('명단')
    .getDataRange().getValues().slice(1);
}`;
$('#ide7').addEventListener('steps', ({ detail: at }) => {
  $('#ide7 .blank7').hidden = at > 0;
  $('#ide7 .allow7').hidden = at !== 5;
  $('#ide7').querySelectorAll('[data-from]').forEach(x => x.hidden = at < x.dataset.from);
  $('#ide7').querySelectorAll('[data-at]').forEach(x => x.classList.toggle('here', at === +x.dataset.at));
  $('#fn7').textContent = at > 3 ? 'readStudents' : at > 1 ? 'doGet' : 'myFunction';
  $('#code7').textContent = at > 1 ? gs : 'function myFunction() {\n\n}';
  $('#code7').classList.toggle('here', at === 2);
});

// 2, 3. 휴대폰 앱: 번호순 이름 버튼, 새 학생, 활동 기록
function classApp(scene, changed = () => {}) {
  const box = scene.querySelector('.names7');
  const say = scene.querySelector('.said7');
  const [add, rec] = [scene.querySelector('.new7'), scene.querySelector('.rec7')];
  const app = { students: [], records: [], chosen: '', fresh: '' };
  app.draw = () => box.replaceChildren(...[...app.students].sort((a, b) => a[0] - b[0]).map(([n, name]) => {
    const b = document.createElement(add || rec ? 'button' : 'span');
    b.textContent = `${n} ${name}`;
    if (name === app.fresh) b.className = 'new';
    if (rec) {
      b.setAttribute('aria-pressed', name === app.chosen);
      b.addEventListener('click', () => { app.chosen = name; app.draw(); });
    }
    return b;
  }));
  app.say = text => say.textContent = text;
  app.reset = students => {
    Object.assign(app, { students: [...students], records: [], chosen: '', fresh: '' });
    add?.reset();
    rec?.reset();
    app.say('');
    app.draw();
  };
  app.add = () => {
    const [n, name] = [+add.n.value, add.who.value.trim()];
    if (!n || !name) return app.say('번호와 이름을 적어 주세요.');
    if (app.students.some(s => s[0] === n)) return app.say('이미 있는 번호입니다.');
    app.students.push([n, name]);
    app.fresh = name;
    add.reset();
    app.say('');
    app.draw();
    changed('명단');
  };
  app.save = time => {
    const what = rec.what.value.trim();
    if (!app.chosen || !what) return app.say(app.chosen ? '활동 내용을 적어 주세요.' : '학생을 먼저 고르세요.');
    app.records.push([time ?? new Date().toTimeString().slice(0, 5), app.chosen, what]);
    rec.reset();
    app.say('저장했습니다');
    changed('기록');
  };
  add?.addEventListener('submit', e => { e.preventDefault(); app.add(); });
  rec?.addEventListener('submit', e => { e.preventDefault(); app.save(); });
  return app;
}
const typeNew = form => { form.n.value = 21; form.who.value = '라온'; };

const listApp = classApp($('#list7'));
const listBook = book($('#list7'), tab => ({ 명단: roster, 기록: [], 모둠: groups })[tab], 3);
$('#list7').addEventListener('steps', e => {
  listBook('명단');
  listApp.reset(e.detail > 1 ? roster : []);
  listApp.say(e.detail > 1 ? '' : '아직 배포하기 전입니다.');
});

const addApp = classApp($('#add7'));
$('#add7').addEventListener('steps', e => {
  addApp.reset(roster);
  if (e.detail) typeNew($('#add7 .new7'));
  if (e.detail > 1) addApp.add();
});

const drawLast = () => drawTab($('#write7 .last7'), '기록', writeApp.records, writeApp.records.length > 0);
// 직접 저장해도 시트에 생긴 줄이 바로 보이게 한다
const writeApp = classApp($('#write7'), () => {
  if (!stepping) $('#write7').querySelectorAll('[data-step]').forEach(x => x.classList.add('on'));
  drawLast();
});
let stepping = false;
$('#write7').addEventListener('steps', e => {
  writeApp.reset(roster);
  if (e.detail) writeApp.chosen = '나래';
  if (e.detail > 1) $('#write7 .rec7').what.value = note;
  writeApp.draw();
  stepping = true;
  if (e.detail > 2) writeApp.save('10:20');
  stepping = false;
  drawLast();
});

const bothApp = classApp($('#both7'), tab => bothBook(tab, true));
const bothBook = book($('#both7'), tab => ({ 명단: bothApp.students, 기록: bothApp.records, 모둠: groups })[tab], 1);
function showBoth(at) {
  bothApp.reset(roster);
  $('#both7 .new7').hidden = at > 1;
  $('#both7 .rec7').hidden = at < 2;
  bothBook('명단');
  if (at) { typeNew($('#both7 .new7')); bothApp.add(); }
  if (at > 1) {
    bothApp.fresh = '';
    bothApp.chosen = '나래';
    $('#both7 .rec7').what.value = note;
    bothApp.draw();
    bothApp.save('10:20');
  }
  segment($('#both7 .seg'), Math.min(at, 2));
}
$('#both7 .seg').addEventListener('click', e => { if (e.target.dataset.v) showBoth(+e.target.dataset.v); });
$('#both7').addEventListener('steps', e => showBoth(e.detail));
