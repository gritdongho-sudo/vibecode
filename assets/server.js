// 완성 코드(code.gs)를 가짜 구글 시트와 함께 돌린다 (12, 13차시)
const fakeSheets = `<script>
var book = {};
const paperOf = () => {
  const rows = [];
  const range = r => ({ setValues(v) { v.forEach((x, i) => { rows[r - 1 + i] = x.map(v => String(v).replace(/^'/, '')); }); return this; }, setNumberFormat() { return this; }, setBackground() { return this; }, setFontColor() { return this; } });
  return { rows, getRange: range, setFrozenRows() {}, getLastRow: () => rows.length, getDataRange: () => ({ getValues: () => rows.map(r => [...r]) }) };
};
const Session = { getActiveUser: () => ({ getEmail: () => 'me' }), getEffectiveUser: () => ({ getEmail: () => 'me' }) };
const file = { getId: () => 'demo', getSheetByName: n => book[n] || null, insertSheet: n => book[n] = paperOf() };
const props = { GEMINI_API_KEY: 'demo' };
const SpreadsheetApp = { getActiveSpreadsheet: () => file, openById: () => file };
const PropertiesService = { getScriptProperties: () => ({ getProperty: k => props[k] || null, setProperty: (k, v) => { props[k] = v; } }) };
function makeId() { return 1; }
const LockService = { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) };
const Utilities = { formatDate: (d, zone, form) => d.toLocaleString('sv-SE', { timeZone: 'Asia/Seoul' }).slice(0, form.length) };
</script>`;
function startServer(first, extra = '') {
  const frame = document.createElement('iframe');
  frame.hidden = true;
  frame.title = '연습용 서버';
  const ready = new Promise(ok => frame.addEventListener('load', () => {
    if (first) frame.contentWindow[first]();
    ok();
  }));
  frame.srcdoc = `${fakeSheets}<script>${extra}<\/script><script>${$('#gs').textContent}<\/script>`;
  document.body.append(frame);
  return {
    run: async (name, args = []) => { await ready; return JSON.parse(JSON.stringify(frame.contentWindow[name](...args) ?? null)); },
    rows: name => frame.contentWindow.book?.[name]?.rows || []
  };
}

// 시트 메뉴를 눌러 시트를 만드는 화면: 빈 파일에서 시작하므로 서버를 따로 쓴다
function sheetMenu(id, jobs, said, names, openTab) {
  let blank;
  let tab = '';
  const draw = () => {
    const made = names.filter(n => blank.rows(n).length);
    $('#bookTabs').replaceChildren(...(made.length ? made : ['시트1']).map(n => {
      const b = document.createElement('button');
      b.textContent = n;
      b.setAttribute('aria-pressed', n === tab || !made.length);
      b.addEventListener('click', () => { tab = n; draw(); });
      return b;
    }));
    const rows = made.length ? blank.rows(tab) : [];
    drawSheet($('#bookSheet'), (rows.length ? rows.slice(0, 7) : [['', '', '', '', '']]).map(r => r.slice(0, 7)));
  };
  const count = () => names.map(n => blank.rows(n).length).join();
  const press = async (v, quiet) => {
    const before = count();
    await blank.run(jobs[v]);
    tab = names[openTab[v]];
    draw();
    $('#bookSay').textContent = before === count() && !quiet ? '이미 있어서 아무것도 바꾸지 않았습니다.' : said[v];
  };
  $('#bookMenu').addEventListener('click', e => { if (e.target.dataset.v) press(+e.target.dataset.v); });
  $(id).closest('.scene').addEventListener('steps', async e => {
    if (!e.detail || !blank) blank = startServer();
    await blank.run('makeId');
    if (e.detail) return press(e.detail - 1, true);
    $('#bookSay').textContent = '새 구글 시트입니다. 메뉴를 차례로 눌러 보세요.';
    draw();
  });
}
