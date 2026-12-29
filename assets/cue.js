// 누르는 곳 표시: 먼저 누를 곳에는 손가락, 직접 해 보는 칸에는 노란 이름표
const cuePic = name => `<svg class="pic" viewBox="0 0 120 120" aria-hidden="true"><use href="#p-${name}"/></svg>`;
function addTag(box, text, name = 'hand') {
  const tag = document.createElement('span');
  tag.className = 'tap';
  tag.innerHTML = cuePic(name);
  tag.append(text);
  box.append(tag);
}
document.querySelectorAll('.sort .card').forEach(x => addTag(x, '알맞은 칸을 누르세요'));
document.querySelectorAll('.letter:has(.pick)').forEach(x => addTag(x, '찾아서 누르세요'));
document.querySelectorAll('.window:has([data-tap]), .window:has(.spots)').forEach(w => {
  w.classList.add('live');
  addTag(w.querySelector('b'), w.querySelector('b').textContent.includes('눌러') ? '' : '눌러 보세요');
});
document.querySelectorAll('.window:has(textarea)').forEach(w => {
  if (w.closest('.patch')) return;
  w.classList.add('live');
  addTag(w.querySelector('b'), w.querySelector('b').textContent.includes('고쳐') ? '' : '고쳐 보세요', 'pencil');
});

const hand = document.createElement('div');
hand.className = 'hand';
hand.innerHTML = cuePic('hand');
document.body.append(hand);

const order = ['input:placeholder-shown, #who', 'button.go, a.go, #file', '.seg button[aria-pressed="false"]', '.check .pick:not(.on)', '.reset[data-copy]'];
const inOrder = '.acts, #first, #forms, #version, .check'; // 차례대로 눌러야 하는 화면
let used = new Set();
let cueScene = null;
const canClick = x => !x.disabled && !used.has(x) && x.checkVisibility({ visibilityProperty: true });
function cueTarget() {
  const scene = scenes[now];
  if (scene !== cueScene) { cueScene = scene; used = new Set(); }
  if (scene.classList.contains('full')) return;
  if (used.size && !scene.matches(inOrder) && !scene.querySelector(inOrder)) return;
  if (scene.querySelector('#syncState.good')) return;
  if (scene.querySelector('#version')) return versionCue();
  for (const kind of order) {
    if (used.size && kind.startsWith('.seg')) continue;
    const found = [...scene.querySelectorAll(kind)].find(canClick);
    if (found) return found;
  }
}
// 6차시: 고치기, 새로고침, 새 버전 배포, 새로고침 차례로 가리킨다
function versionCue() {
  const { code, live, seen } = ver;
  if (!code) return $('#verEdit');
  if (live !== seen) return $('#verReload');
  if (!live) return $('#verSay').textContent === says.old ? $('#verDeploy') : $('#verReload');
}
function moveHand() {
  const target = cueTarget();
  hand.hidden = !target;
  if (target) {
    const r = target.getBoundingClientRect();
    const x = target.matches('.check .pick') ? r.left + Math.min(r.height * .5, r.width * .06) : r.left + Math.min(r.width * .78, r.width - 8);
    hand.style.transform = `translate(${x}px, ${r.top + r.height * .45}px)`;
  }
  requestAnimationFrame(moveHand);
}
document.querySelector('main').addEventListener('click', e => {
  const hit = e.target.closest('button, input, textarea, .go');
  if (hit) used.add(hit);
}, true);
addEventListener('DOMContentLoaded', moveHand);
