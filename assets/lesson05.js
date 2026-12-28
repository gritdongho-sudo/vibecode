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
  table.replaceChildren(...[['', 'A', 'B', 'C'].slice(0, rows[0].length + 1), ...rows.map((r, i) => [i + 1, ...r])].map((cells, i) => {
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

// 5-1 파일이 있는 곳
const where = { place: 0, power: 0 };
function drawNode(id, pic, hasFile, text, good) {
  $(id).querySelector('use').setAttribute('href', `#p-${pic}`);
  $(id).classList.toggle('file', !!hasFile);
  $(id).querySelector('span').textContent = text;
  $(id).querySelector('span').className = good ? 'yes' : 'no';
}
function drawWhere() {
  segment($('#place'), where.place);
  segment($('#power'), where.power);
  const { place, power } = where;
  drawNode('#nLaptop', power ? 'laptopoff' : 'laptop', !place, power ? '안 열립니다' : '열립니다', !power);
  drawNode('#nServer', 'server', place, place ? '항상 켜짐' : '비어 있음', place);
  drawNode('#nPhone', place ? 'phoneok' : 'phoneno', false, place ? '열립니다' : '안 열립니다', place);
  $('#nServer').classList.toggle('dim', !place);
  $('#w1').classList.toggle('on', !!place && !power);
  $('#w2').classList.toggle('on', !!place);
  $('#whereSay').textContent = where.place
    ? (where.power ? '내 노트북이 꺼져 있어도 학생은 엽니다. 서버가 켜져 있기 때문입니다.' : '서버는 인터넷에 이어져 있어 학생도 주소로 찾아옵니다.')
    : (where.power ? '노트북을 끄면 나도 열 수 없습니다.' : '노트북이 켜져 있어도 학생은 내 컴퓨터 안의 파일을 찾아올 수 없습니다.');
}
onSegment('#place', v => { where.place = v; drawWhere(); });
onSegment('#power', v => { where.power = v; drawWhere(); });
$('#where').addEventListener('steps', e => {
  where.place = e.detail > 1 ? 1 : 0;
  where.power = e.detail % 2;
  drawWhere();
});

// 5-1 같은 결과를 보는지
const votes = { server: 0, A: 0, B: 0 };
function drawVotes() {
  segment($('#keeper'), votes.server);
  const total = votes.A + votes.B;
  const a = votes.server ? total : votes.A;
  const b = votes.server ? total : votes.B;
  $('#voteA').textContent = a;
  $('#voteB').textContent = b;
  $('#voteSay').textContent = a !== b ? 'A와 B가 서로 다른 숫자를 봅니다. 투표 결과로 쓸 수 없습니다.'
    : !total ? '한 표 주기를 눌러 보세요.'
    : votes.server ? '서버 한 곳에서 세므로 모두 같은 숫자를 봅니다.' : '숫자는 같지만 각자 따로 센 표입니다. 두 사람의 표가 합쳐지지 않았습니다.';
  $('#voteSay').className = `state ${votes.server ? 'good' : ''}`;
}
const setVotes = (server, A, B) => { Object.assign(votes, { server, A, B }); drawVotes(); };
onSegment('#keeper', v => setVotes(v, 0, 0));
document.querySelectorAll('[data-vote]').forEach(b => b.addEventListener('click', () => { votes[b.dataset.vote]++; drawVotes(); }));
$('#votes').addEventListener('steps', e => setVotes(...[[0, 0, 0], [0, 1, 0], [1, 0, 0], [1, 1, 0], [1, 1, 1]][e.detail]));

// 5-2 대본
$('#play').addEventListener('steps', e => {
  [...$('#script').children].forEach((li, i) => li.className = i === e.detail - 1 ? 'now' : i < e.detail ? 'done' : '');
  $('#playSheet').hidden = e.detail < 1;
  drawSheet($('#playSheet'), e.detail < 2 ? [['시각', '이름']] : [['시각', '이름'], ['3월 9일', e.detail > 2 ? '학생01' : '']], e.detail > 1);
  $('#playToast').hidden = e.detail < 4;
});

// 5-2 한 바퀴
const draw = name => `<svg class="pic" viewBox="0 0 120 120" aria-hidden="true"><use href="#p-${name}"/></svg>`;
const loopForm = '<h3>이름 적기</h3><p class="blank">학생01</p><p><span class="go">저장</span></p>';
const loop = [
  ['', '', "학생이 웹앱 주소를 누릅니다. 아직 화면이 비어 있습니다.", -1],
  ['', draw('guide') + '<pre class="code">doGet()</pre><p>화면을 보내 줍니다</p>', "1단계. 안내원 doGet이 깨어나 index.html을 보내 줍니다.", 1],
  [loopForm, '', "2단계. 학생이 이름을 쓰고 저장을 누릅니다. 무전기 google.script.run이 code.gs를 부릅니다.", 0],
  [loopForm, draw('radio') + '<pre class="code">saveName(\'학생01\')</pre><p>이름을 받았습니다</p>', "3단계. code.gs가 무전을 받고 내 허락을 받은 권한으로 시트를 엽니다.", 1],
  [loopForm, draw('pencil') + '<pre class="code">appendRow([...])</pre><p>한 줄을 적습니다</p>', "3단계. 시트 맨 아래에 이름이 적힙니다.", 2],
  [loopForm + '<p class="toast">저장했습니다</p>', draw('bell') + '<p>끝났다고 알렸습니다</p>', "4단계. 끝났다는 무전이 돌아오고 화면에 '저장했습니다'가 나옵니다.", 0]
];
$('#loop').addEventListener('steps', e => {
  const [screen, code, say, active] = loop[e.detail];
  $('#st0 .paper').innerHTML = screen;
  $('#st1 .paper').innerHTML = code;
  drawSheet($('#loopSheet'), e.detail > 3 ? [['이름'], ['학생01']] : [['이름']], e.detail === 4);
  [0, 1, 2].forEach(i => $(`#st${i}`).classList.toggle('active', i === active));
  $('#loopSay').textContent = say;
});

// 5-3 설문지
const clubs = ['축구', '배구', '연극'];
let answers = [];
let club = 0;
const pickClub = v => { club = v; segment($('#club'), v); };
function drawAnswers() {
  drawSheet($('#surveySheet'), [['이름', '동아리'], ...answers], answers.length > 0);
  $('#surveyToast').hidden = !answers.length;
  $('#surveyToast').className = 'toast';
  $('#surveyToast').textContent = '시트에 한 줄을 적었습니다';
}
onSegment('#club', pickClub);
$('#survey5').addEventListener('submit', e => {
  e.preventDefault();
  const name = $('#who').value.trim();
  if (!name) {
    $('#surveyToast').hidden = false;
    $('#surveyToast').className = 'toast miss5';
    $('#surveyToast').textContent = '이름을 써야 제출할 수 있습니다';
    return;
  }
  answers = [...answers, [name, clubs[club]]].slice(-4);
  $('#who').value = '';
  drawAnswers();
});
$('#forms').addEventListener('steps', e => {
  answers = [['학생01', '축구'], ['학생02', '연극']].slice(0, e.detail);
  $('#who').value = ['학생01', '학생02', ''][e.detail];
  pickClub([0, 2, 0][e.detail]);
  drawAnswers();
});

const mock = $('#menuMock');
mock.closest('.scene').addEventListener('steps', e => { mock.dataset.at = e.detail; });

$('#places').addEventListener('steps', e => document.querySelectorAll('#editor [data-n]').forEach(x => {
  x.classList.toggle('seen', +x.dataset.n <= e.detail);
  x.classList.toggle('here', +x.dataset.n === e.detail);
}));

// 5-3 실제로 쓰는 코드
const firstCode = `function firstCommand() {
  const file = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = file.getSheets()[0];
  sheet.appendRow([new Date(), '학생01']);
}`;
const gsCode = `// 시트 위에 신청 창을 띄웁니다
function openForm() {
  const page = HtmlService
    .createHtmlOutputFromFile('index');
  SpreadsheetApp.getUi()
    .showModalDialog(page, '동아리 신청');
}

// 받은 이름을 시트에 적습니다
function saveName(name) {
  const file = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = file.getSheets()[0];
  sheet.appendRow([new Date(), name]);
  return '저장했습니다';
}`;
const pageCode = `<!DOCTYPE html>
<html lang="ko">
<body>
  <label>이름 <input id="name"></label>
  <button id="save">저장</button>
  <p id="result"></p>
  <script>
    const name = document.getElementById('name');
    const save = document.getElementById('save');
    const result = document.getElementById('result');
    save.onclick = () => {
      if (!name.value.trim()) {
        result.textContent = '이름을 써 주세요';
        return;
      }
      save.disabled = true;
      result.textContent = '저장하는 중입니다';
      google.script.run
        .withSuccessHandler(message => {
          result.textContent = message;
          name.value = '';
          save.disabled = false;
        })
        .withFailureHandler(error => {
          result.textContent = '오류: ' + error.message;
          save.disabled = false;
        })
        .saveName(name.value.trim());
    };
</script>
</body>
</html>`.replace('\n</script>', '\n  </script>');
$('#runCode').textContent = firstCode;
$('#gs').textContent = gsCode;
$('#page').textContent = pageCode;
$('#copyFirst').addEventListener('click', e => copyTo(e.currentTarget, firstCode));
document.querySelectorAll('[data-copy]').forEach(b => b.addEventListener('click', () => copyTo(b, $(`#${b.dataset.copy}`).textContent)));
// 코드에서 짝이 되는 줄을 차례로 강조한다
const pairs = [["createHtmlOutputFromFile('index')", '<html lang="ko">'], ['function saveName(name)', '.saveName(name.value.trim())'], ["return '저장했습니다'", '.withSuccessHandler(message']];
$('#maker').addEventListener('steps', e => [['#gs', gsCode, 0], ['#page', pageCode, 1]].forEach(([id, code, side]) => {
  const key = pairs[e.detail - 1]?.[side];
  if (!key) return $(id).replaceChildren(code);
  const mark = document.createElement('mark');
  mark.textContent = key;
  const [before, after] = code.split(key);
  $(id).replaceChildren(before, mark, after);
  $(id).scrollTop = mark.offsetTop - $(id).offsetTop - $(id).clientHeight / 2;
}));

// 5-3 첫 명령 연습
let allowed = false;
let runs = 0;
function drawRun(asking = false) {
  $('#ask').hidden = !asking;
  $('#log').textContent = asking ? '' : runs ? `실행 완료: 시트에 ${runs}줄을 적었습니다` : '실행을 눌러 보세요.';
  drawSheet($('#runSheet'), [['시각', '이름'], ...Array.from({ length: Math.min(runs, 5) }, (_, i) => [`오전 9:0${i + 1}`, '학생01'])], runs > 0);
}
$('#run').addEventListener('click', () => {
  if (!allowed) return drawRun(true);
  runs = Math.min(runs + 1, 5);
  drawRun();
});
$('#allow').addEventListener('click', () => { allowed = true; runs = 1; drawRun(); });
$('#first').addEventListener('steps', e => {
  allowed = e.detail > 1;
  runs = Math.max(0, e.detail - 1);
  drawRun(e.detail === 1);
});
